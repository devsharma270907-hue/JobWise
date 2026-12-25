import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Send, ArrowRight, Loader2 } from 'lucide-react';
import { useResumes } from '../../lib/api/resumes';
import { useJobs } from '../../lib/api/jobs';
import { useSkillGaps } from '../../lib/api/skillGaps';
import { useInterviewSessions } from '../../lib/api/interviewPrep';

interface AssistantMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  action?: { label: string; to: string };
  isPlaceholder?: boolean;
}

interface AICareerAssistantProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SUGGESTED_PROMPTS = [
  'Analyze my resume',
  'Find jobs matching my skills',
  'Identify my skill gaps',
  'Prepare me for an interview',
  'Improve my resume',
];

export const AICareerAssistant: React.FC<AICareerAssistantProps> = ({
  open,
  onOpenChange,
}) => {
  const navigate = useNavigate();
  const { data: resumes = [] } = useResumes();
  const { data: jobsResponse } = useJobs({ limit: 5 });
  const { data: skillGapData } = useSkillGaps();
  const { data: interviewSessions = [] } = useInterviewSessions();

  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Ask about your resume ATS score, matched openings, skill gaps, or interview prep. Choose a prompt below or ask a question.',
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const nextIdRef = useRef(1);

  const buildReplyFromExistingData = (prompt: string): Omit<AssistantMessage, 'id' | 'role'> => {
    const q = prompt.toLowerCase();
    const activeResume = resumes[0];
    const jobs = jobsResponse?.data || [];
    const missing = skillGapData?.missingSkills || [];

    if (q.includes('improve') && q.includes('resume')) {
      if (!activeResume) {
        return {
          text: 'No resume is uploaded yet. Upload your PDF or DOCX in Resume Analysis to generate targeted improvement recommendations.',
          action: { label: 'Open Resume Analysis', to: '/resume' },
        };
      }
      const tips = activeResume.score?.actionableFeedback || [];
      return {
        text:
          tips.length > 0
            ? `Top improvements for "${activeResume.fileName}" (Score ${activeResume.score?.overall || 0}/100):\n• ${tips.slice(0, 3).join('\n• ')}`
            : `"${activeResume.fileName}" scored ${activeResume.score?.overall || 0}/100 with no critical formatting issues. Adding quantifiable metrics to older bullets can raise your Impact score.`,
        action: { label: 'Review Resume Audit', to: '/resume' },
      };
    }

    if (q.includes('resume')) {
      if (!activeResume) {
        return {
          text: 'You do not have an uploaded resume yet. Upload one to compute your ATS score and extract verified skills.',
          action: { label: 'Upload Resume', to: '/resume' },
        };
      }
      const skillCount = activeResume.parsedData?.skills?.length || 0;
      return {
        text: `Latest resume "${activeResume.fileName}": ATS Overall Score ${activeResume.score?.overall || 0}/100 (Parseability ${activeResume.score?.atsParseability || 0}, Impact ${activeResume.score?.impact || 0}). Extracted ${skillCount} skills.`,
        action: { label: 'Open Resume Analysis', to: '/resume' },
      };
    }

    if (q.includes('job') || q.includes('match')) {
      if (jobs.length === 0) {
        return {
          text: 'No jobs are currently loaded. Open Find Jobs to browse and filter open roles.',
          action: { label: 'Find Jobs', to: '/jobs' },
        };
      }
      const top = jobs
        .slice(0, 3)
        .map((j) => `• ${j.job.title} @ ${j.job.company} (${j.match?.fitScore ?? 85}% match)`)
        .join('\n');
      return {
        text: `Top matched roles from your live job feed:\n${top}`,
        action: { label: 'Explore All Jobs', to: '/jobs' },
      };
    }

    if (q.includes('skill') || q.includes('gap')) {
      const coverage = skillGapData?.coveragePercent;
      if (missing.length === 0) {
        return {
          text:
            typeof coverage === 'number'
              ? `Your current skill coverage is ${coverage}%. No high-priority missing skills were flagged.`
              : 'Set target roles in your Profile or upload a resume to run a skill gap comparison.',
          action: { label: 'Open Skill Development', to: '/skill-gaps' },
        };
      }
      return {
        text: `Skill coverage is ${coverage ?? 0}%. Priority skills to add:\n• ${missing
          .slice(0, 4)
          .map((m) => m.skill)
          .join('\n• ')}`,
        action: { label: 'Open Learning Roadmap', to: '/skill-gaps' },
      };
    }

    if (q.includes('interview') || q.includes('prepare')) {
      return {
        text:
          interviewSessions.length > 0
            ? `You have ${interviewSessions.length} mock interview ${interviewSessions.length === 1 ? 'session' : 'sessions'} saved (latest: ${interviewSessions[0]?.jobTitle} @ ${interviewSessions[0]?.company}). Jump back in or generate a new session.`
            : 'No mock interview sessions created yet. Enter a target role and company in Mock Interviews to generate tailored questions.',
        action: { label: 'Open Mock Interviews', to: '/interview-prep' },
      };
    }

    return {
      text: 'Placeholder notice: A general free-form AI chat endpoint is not configured on the backend. Use one of the suggested prompts above to inspect your live resume, job matches, skill gaps, or mock interviews.',
      isPlaceholder: true,
    };
  };

  const sendPrompt = (text: string) => {
    const clean = text.trim();
    if (!clean || typing) return;

    const userId = `u-${nextIdRef.current++}`;
    const assistantId = `a-${nextIdRef.current++}`;
    const userMsg: AssistantMessage = {
      id: userId,
      role: 'user',
      text: clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    setTimeout(() => {
      const reply = buildReplyFromExistingData(clean);
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: 'assistant',
          ...reply,
        },
      ]);
      setTyping(false);
    }, 260);
  };

  return (
    <>
      {/* Floating Trigger */}
      {!open && (
        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={() => onOpenChange(true)}
          className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2 rounded-full border border-[var(--primary)]/40 bg-[var(--bg-surface-card)] px-4 py-2.5 text-xs font-semibold text-[var(--text-main)] shadow-xl transition-colors hover:border-[var(--primary)]"
        >
          <Sparkles size={14} className="text-[var(--primary)]" />
          <span>AI Career Assistant</span>
        </motion.button>
      )}

      {/* Expandable Side Panel */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => onOpenChange(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: 400 }}
              animate={{ x: 0 }}
              exit={{ x: 400 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex h-full w-full max-w-[390px] flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl"
            >
              {/* Header */}
              <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-5">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--primary)]/35 bg-[var(--primary-light)] text-[var(--primary)]">
                    <Sparkles size={14} />
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-[var(--text-main)]">
                      AI Career Assistant
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      Connected to your live workspace data
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close AI Career Assistant"
                  className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-main)]"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-lg border p-3 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'ml-8 border-[var(--primary)]/35 bg-[var(--primary-light)] text-[var(--text-main)]'
                        : 'mr-4 border-[var(--border-subtle)] bg-[var(--bg-surface-card)] text-[var(--text-main)]'
                    }`}
                  >
                    {m.isPlaceholder && (
                      <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-[var(--warning)]">
                        Placeholder
                      </div>
                    )}
                    <p className="whitespace-pre-line">{m.text}</p>
                    {m.action && (
                      <button
                        type="button"
                        onClick={() => {
                          navigate(m.action!.to);
                          onOpenChange(false);
                        }}
                        className="mt-2.5 inline-flex items-center gap-1 font-semibold text-[var(--primary)] hover:underline"
                      >
                        <span>{m.action.label}</span>
                        <ArrowRight size={12} />
                      </button>
                    )}
                  </div>
                ))}

                {typing && (
                  <div className="mr-8 inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-card)] px-3 py-2 text-xs text-[var(--text-muted)]">
                    <Loader2 size={13} className="animate-spin text-[var(--primary)]" />
                    <span>Reading workspace data...</span>
                  </div>
                )}
              </div>

              {/* Suggested Prompts */}
              <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-app)] px-4 py-3">
                <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                  Suggested Prompts
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_PROMPTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => sendPrompt(p)}
                      className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--text-muted)] transition-colors hover:border-[var(--primary)]/50 hover:text-[var(--text-main)]"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendPrompt(input);
                }}
                className="flex items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about resume, jobs, or gaps..."
                  className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-xs text-[var(--text-main)] outline-none placeholder:text-[var(--text-subtle)] focus:border-[var(--primary)]"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || typing}
                  aria-label="Send message"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-50"
                >
                  <Send size={13} />
                </button>
              </form>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
