import { UserModel } from '../users/user.model.js';
import { ResumeModel } from '../resumes/resume.model.js';
import { ApplicationModel } from '../applications/application.model.js';
import { JobModel } from '../jobs/job.model.js';
import { InterviewPrepModel } from '../interviewPrep/interviewPrep.model.js';
import { claudeClient } from '../../services/ai/claudeClient.js';
import { env } from '../../config/env.js';
import { AssistantChatInput } from './assistant.schema.js';

interface AssistantReply {
  reply: string;
  suggestedAction?: {
    label: string;
    route: string;
  };
}

export class AssistantService {
  async chat(
    userId: string,
    input: AssistantChatInput
  ): Promise<{
    reply: string;
    suggestedAction?: { label: string; route: string };
    tokensUsed: number;
    modelVersion: string;
    aiUsage: { monthlyTokensUsed: number; monthlyBudget: number };
  }> {
    const [user, resumes, applications, jobs, sessions] = await Promise.all([
      UserModel.findById(userId).select('name role skills targetRoles targetLocations aiUsage'),
      ResumeModel.find({ userId, isDeleted: false }).sort({ createdAt: -1 }).limit(1),
      ApplicationModel.find({ userId, isDeleted: false }).sort({ updatedAt: -1 }).limit(10),
      JobModel.find({}).sort({ createdAt: -1 }).limit(10),
      InterviewPrepModel.find({ userId }).sort({ createdAt: -1 }).limit(5),
    ]);

    const activeResume = resumes[0];
    const userSkills = Array.from(
      new Set([...(user?.skills || []), ...(activeResume?.parsedData?.skills || [])])
    );

    const hasLiveClaude = Boolean(env.ANTHROPIC_API_KEY && env.ANTHROPIC_API_KEY !== 'mock_dev_key');

    let replyData: AssistantReply;
    let tokensUsed = 850;
    let modelVersion = `${env.AI_MODEL_DEFAULT}-dev-mock`;

    if (hasLiveClaude) {
      const systemPrompt = `You are JobWise's AI Career Assistant.
Give concise, actionable, grounded career advice using ONLY the user's real workspace data below.
Never fabricate jobs or scores. Return JSON with { "reply": string, "suggestedAction"?: { "label": string, "route": string } }.
Valid routes: /dashboard, /jobs, /applications, /resume, /skill-gaps, /interview-prep, /profile, /settings.`;

      const contextPrompt = `Career Assistant Query:
User: ${user?.name || 'Candidate'} (${user?.role || 'student'})
Target Roles: ${(user?.targetRoles || []).join(', ') || 'Not specified'}
Verified Skills: ${userSkills.join(', ') || 'None yet'}
Resume: ${
        activeResume
          ? `${activeResume.fileName} (ATS ${activeResume.score?.overall || 0}/100, Feedback: ${(activeResume.score?.actionableFeedback || []).join('; ')})`
          : 'None uploaded'
      }
Applications (${applications.length}): ${applications.map((a) => `${a.jobTitle} @ ${a.company} [${a.status}]`).join('; ') || 'None'}
Available Jobs (${jobs.length}): ${jobs.slice(0, 5).map((j) => `${j.title} @ ${j.company} (${j.skills.slice(0, 4).join(', ')})`).join('; ')}
Mock Interview Sessions: ${sessions.length}
Recent Conversation: ${(input.history || []).slice(-4).map((h) => `${h.role}: ${h.text}`).join(' | ')}
Current Question: "${input.message}"`;

      const aiRes = await claudeClient.generateStructuredResponse<AssistantReply>(
        contextPrompt,
        systemPrompt,
        userId
      );
      replyData = aiRes.data;
      tokensUsed = aiRes.tokensUsed || tokensUsed;
      modelVersion = aiRes.modelVersion;
    } else {
      replyData = this.buildContextReply(input.message, {
        userName: user?.name || 'there',
        userSkills,
        targetRoles: user?.targetRoles || [],
        activeResume,
        applications,
        jobs,
        sessions,
      });

      await UserModel.findByIdAndUpdate(userId, {
        $inc: { 'aiUsage.monthlyTokensUsed': tokensUsed },
      });
    }

    const updatedUser = await UserModel.findById(userId).select('aiUsage');
    const monthlyTokensUsed = updatedUser?.aiUsage?.monthlyTokensUsed || 0;
    const monthlyBudget =
      updatedUser?.aiUsage?.monthlyBudget || env.AI_MONTHLY_TOKEN_BUDGET_PER_USER;

    return {
      reply: replyData.reply,
      suggestedAction: replyData.suggestedAction,
      tokensUsed,
      modelVersion,
      aiUsage: {
        monthlyTokensUsed,
        monthlyBudget,
      },
    };
  }

  private buildContextReply(
    message: string,
    ctx: {
      userName: string;
      userSkills: string[];
      targetRoles: string[];
      activeResume: any;
      applications: any[];
      jobs: any[];
      sessions: any[];
    }
  ): AssistantReply {
    const q = message.toLowerCase();

    if (q.includes('improve') && q.includes('resume')) {
      if (!ctx.activeResume) {
        return {
          reply:
            'No resume is uploaded yet. Upload your PDF or DOCX in Resume Analysis to run an ATS parseability audit and get tailored improvement bullets.',
          suggestedAction: { label: 'Open Resume Analysis', route: '/resume' },
        };
      }
      const tips: string[] = ctx.activeResume.score?.actionableFeedback || [];
      return {
        reply:
          tips.length > 0
            ? `Top improvements for "${ctx.activeResume.fileName}" (ATS ${ctx.activeResume.score?.overall || 0}/100):\n• ${tips.slice(0, 3).join('\n• ')}`
            : `"${ctx.activeResume.fileName}" scored ${ctx.activeResume.score?.overall || 0}/100. Adding quantified metrics (latency, ARR, users) to older bullets can raise your Impact score.`,
        suggestedAction: { label: 'Review Resume Audit', route: '/resume' },
      };
    }

    if (q.includes('resume') || q.includes('ats')) {
      if (!ctx.activeResume) {
        return {
          reply:
            'You have not uploaded a resume yet. Upload a PDF or DOCX to extract verified skills and calculate your ATS score.',
          suggestedAction: { label: 'Upload Resume', route: '/resume' },
        };
      }
      const extracted = ctx.activeResume.parsedData?.skills?.length || 0;
      return {
        reply: `Resume "${ctx.activeResume.fileName}" has an overall ATS score of ${ctx.activeResume.score?.overall || 0}/100 (Parseability: ${ctx.activeResume.score?.atsParseability || 0}, Impact: ${ctx.activeResume.score?.impact || 0}) with ${extracted} extracted skills.`,
        suggestedAction: { label: 'Open Resume Analysis', route: '/resume' },
      };
    }

    if (q.includes('job') || q.includes('match') || q.includes('apply') || q.includes('role')) {
      if (ctx.jobs.length === 0) {
        return {
          reply: 'No jobs are currently available in the feed.',
          suggestedAction: { label: 'Find Jobs', route: '/jobs' },
        };
      }
      const userSet = new Set(ctx.userSkills.map((s) => s.toLowerCase()));
      const ranked = ctx.jobs
        .map((j) => {
          const reqSkills: string[] = j.skills || [];
          const matched = reqSkills.filter((s) => userSet.has(s.toLowerCase()));
          const fit =
            reqSkills.length > 0 && userSet.size > 0
              ? Math.min(98, Math.max(45, Math.round((matched.length / reqSkills.length) * 100)))
              : 85;
          return { job: j, fit, matched };
        })
        .sort((a, b) => b.fit - a.fit)
        .slice(0, 3);

      return {
        reply: `Top live roles for your profile:\n${ranked
          .map((r) => `• ${r.job.title} @ ${r.job.company} — ${r.fit}% match (${r.job.location})`)
          .join('\n')}`,
        suggestedAction: { label: 'Explore Find Jobs', route: '/jobs' },
      };
    }

    if (q.includes('skill') || q.includes('gap') || q.includes('learn')) {
      const userSet = new Set(ctx.userSkills.map((s) => s.toLowerCase()));
      const freq = new Map<string, number>();
      for (const j of ctx.jobs) {
        for (const s of j.skills || []) {
          if (!userSet.has(s.toLowerCase())) {
            freq.set(s, (freq.get(s) || 0) + 1);
          }
        }
      }
      const topMissing = Array.from(freq.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([skill]) => skill);

      return {
        reply:
          topMissing.length > 0
            ? `You have ${ctx.userSkills.length} recorded skills. High-demand skills missing from your profile across current openings:\n• ${topMissing.join('\n• ')}`
            : `Your ${ctx.userSkills.length} recorded skills cover the core requirements of current job listings.`,
        suggestedAction: { label: 'Open Skill Development', route: '/skill-gaps' },
      };
    }

    if (q.includes('interview') || q.includes('prepare') || q.includes('mock')) {
      return {
        reply:
          ctx.sessions.length > 0
            ? `You have ${ctx.sessions.length} mock interview ${ctx.sessions.length === 1 ? 'session' : 'sessions'} saved (latest: ${ctx.sessions[0].jobTitle} @ ${ctx.sessions[0].company}). Continue practicing or generate new role-specific questions.`
            : 'No mock interview sessions started yet. Enter any target role and company in Mock Interviews to generate tailored technical and behavioral questions.',
        suggestedAction: { label: 'Open Mock Interviews', route: '/interview-prep' },
      };
    }

    if (q.includes('application') || q.includes('track') || q.includes('status')) {
      return {
        reply:
          ctx.applications.length > 0
            ? `You are tracking ${ctx.applications.length} applications (latest: ${ctx.applications[0].jobTitle} @ ${ctx.applications[0].company} — ${ctx.applications[0].status}).`
            : 'You have 0 tracked applications right now. Browse Find Jobs to save or apply to your first role.',
        suggestedAction: { label: 'Open My Applications', route: '/applications' },
      };
    }

    return {
      reply: `Hi ${ctx.userName.split(' ')[0]}! Right now you have ${ctx.userSkills.length} skills, ${ctx.applications.length} tracked applications, ${ctx.sessions.length} interview prep sessions, and ${ctx.jobs.length} live job listings ready to explore. Ask me about your resume, skill gaps, job matches, or interview prep.`,
      suggestedAction: { label: 'Find Jobs', route: '/jobs' },
    };
  }
}

export const assistantService = new AssistantService();
