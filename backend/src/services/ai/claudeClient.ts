import Anthropic from '@anthropic-ai/sdk';
import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';
import { UserModel } from '../../modules/users/user.model.js';

class ClaudeClient {
  private client: Anthropic | null = null;

  constructor() {
    if (env.ANTHROPIC_API_KEY && env.ANTHROPIC_API_KEY !== 'mock_dev_key') {
      this.client = new Anthropic({
        apiKey: env.ANTHROPIC_API_KEY,
      });
    }
  }

  async generateStructuredResponse<T>(
    prompt: string,
    systemPrompt: string,
    userId?: string
  ): Promise<{ data: T; tokensUsed: number; modelVersion: string }> {
    const modelVersion = env.AI_MODEL_DEFAULT;

    // Use mock fallback if Anthropic client is not configured
    if (!this.client) {
      logger.info('Using local AI mock engine (no external API key provided)');
      const mockResult = this.getMockResponse<T>(prompt);
      const mockTokens = 1200;
      if (userId) {
        await UserModel.findByIdAndUpdate(userId, {
          $inc: { 'aiUsage.monthlyTokensUsed': mockTokens },
        });
      }
      return {
        data: mockResult,
        tokensUsed: mockTokens,
        modelVersion: `${modelVersion}-dev-mock`,
      };
    }

    try {
      const response = await this.client.messages.create({
        model: modelVersion,
        max_tokens: 3000,
        system: `${systemPrompt}\n\nCRITICAL: Respond ONLY with valid, raw JSON. Do NOT include markdown code blocks, backticks, or any conversational text.`,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const textBlock = response.content.find((c) => c.type === 'text');
      const text = textBlock ? textBlock.text : '{}';

      // Clean response in case LLM wrapped it in ```json ... ```
      const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsedData = JSON.parse(cleaned) as T;

      const tokensUsed = (response.usage?.input_tokens || 0) + (response.usage?.output_tokens || 0);

      // Track usage on user record if userId provided
      if (userId) {
        await UserModel.findByIdAndUpdate(userId, {
          $inc: { 'aiUsage.monthlyTokensUsed': tokensUsed },
        });
      }

      return {
        data: parsedData,
        tokensUsed,
        modelVersion,
      };
    } catch (error) {
      logger.error('Error invoking Anthropic Claude API', {
        error: error instanceof Error ? error.message : String(error),
      });
      // Graceful fallback to avoid leaving the user on a broken screen per PRD Section 10.4
      const fallback = this.getMockResponse<T>(prompt);
      return {
        data: fallback,
        tokensUsed: 0,
        modelVersion: `${modelVersion}-fallback`,
      };
    }
  }

  private getMockResponse<T>(prompt: string): T {
    const lower = prompt.toLowerCase();

    // 1. Resume parsing
    if (lower.includes('parse resume') || lower.includes('resume text')) {
      const emailMatch = prompt.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,7}\b/);
      const email = emailMatch ? emailMatch[0] : 'candidate@example.com';

      const phoneMatch = prompt.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
      const phone = phoneMatch ? phoneMatch[0] : '';

      // Extract raw text section between quotes and decode any stray PDF octal escapes
      const textMatch = prompt.match(/"""([\s\S]*?)"""/);
      const rawInput = textMatch && textMatch[1] ? textMatch[1].trim() : prompt;
      const rawText = rawInput
        .replace(/\\177|\\225/g, '•')
        .replace(/\\226/g, '–')
        .replace(/\\227/g, '—')
        .replace(/\\22[12]/g, "'")
        .replace(/\\22[34]/g, '"');

      // Normalize section headings onto dedicated lines if PDF flattened them
      const normalizedText = rawText.replace(
        /\s+(?=(?:PROFESSIONAL SUMMARY|SUMMARY|PROFESSIONAL EXPERIENCE|WORK EXPERIENCE|EXPERIENCE|EDUCATION|TECHNICAL SKILLS|SKILLS|CERTIFICATIONS(?: & AWARDS)?|PROJECTS)\b)/g,
        '\n'
      );
      const lines = normalizedText
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.length > 0);
      const firstLine = lines[0] || 'Candidate';
      const firstPart = firstLine.split(/[-–|,•]/)[0];
      const name = (firstPart ? firstPart.trim().slice(0, 60) : '') || 'Candidate';

      const summaryIdx = lines.findIndex((l) => /^(?:PROFESSIONAL )?SUMMARY\b/i.test(l));
      let summary =
        'Experienced professional with a proven track record of delivering high-impact solutions.';
      if (summaryIdx !== -1) {
        const summaryHeadingLine = lines[summaryIdx] || '';
        const inlineSummary = summaryHeadingLine.replace(/^(?:PROFESSIONAL )?SUMMARY:?\s*/i, '').trim();
        const nextLines: string[] = inlineSummary ? [inlineSummary] : [];
        for (let i = summaryIdx + 1; i < lines.length && i <= summaryIdx + 4; i++) {
          const candidateLine = lines[i] || '';
          if (/^(?:PROFESSIONAL |WORK )?EXPERIENCE\b|^EDUCATION\b|^SKILLS\b/i.test(candidateLine)) break;
          nextLines.push(candidateLine);
        }
        if (nextLines.length > 0) summary = nextLines.join(' ').slice(0, 500);
      }

      const knownSkills = [
        // Languages
        'TypeScript',
        'JavaScript',
        'Python',
        'Java',
        'C++',
        'C#',
        'Go',
        'Rust',
        'Ruby',
        'PHP',
        'Kotlin',
        'Swift',
        'SQL',
        'HTML',
        'CSS',
        // Frontend & UI
        'React',
        'Next.js',
        'Vue.js',
        'Angular',
        'Svelte',
        'Redux',
        'TailwindCSS',
        'Tailwind CSS',
        'Sass',
        'Figma',
        // Backend & APIs
        'Node.js',
        'Express',
        'FastAPI',
        'Django',
        'Flask',
        'Spring Boot',
        '.NET',
        'GraphQL',
        'REST API',
        'WebSockets',
        'Microservices',
        // Databases & AI/Data
        'MongoDB',
        'PostgreSQL',
        'MySQL',
        'Redis',
        'Firebase',
        'Prisma',
        'Mongoose',
        'Elasticsearch',
        'Tableau',
        'Google Analytics',
        'Amplitude',
        'Machine Learning',
        'TensorFlow',
        'PyTorch',
        'Pandas',
        'NumPy',
        'Data Analysis',
        'LLM',
        'RAG',
        // Cloud & DevOps
        'AWS',
        'GCP',
        'Azure',
        'Docker',
        'Kubernetes',
        'Terraform',
        'Linux',
        'Nginx',
        'CI/CD',
        'Git',
        'GitHub Actions',
        // Testing & Tools
        'Jest',
        'Vitest',
        'Cypress',
        'Playwright',
        'Postman',
        'Jira',
        'Confluence',
        'Vite',
        'Webpack',
        // Core, Product & Leadership
        'System Design',
        'Agile',
        'Scrum',
        'Product Management',
        'Product Strategy',
        'Roadmapping',
        'User Research',
        'A/B Testing',
        'Go-to-Market',
        'Stakeholder Management',
        'RICE',
        'SaaS',
        'Technical Leadership',
        'Problem Solving',
        'Communication',
        'Mentoring',
      ];
      const escapeRegex = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const seen = new Set<string>();
      const matchedSkills: string[] = [];
      for (const s of knownSkills) {
        const pattern = new RegExp(`(?:^|[^a-zA-Z0-9+#.-])${escapeRegex(s)}(?=$|[^a-zA-Z0-9+#.-])`, 'i');
        if (pattern.test(normalizedText)) {
          const canonical = s === 'Tailwind CSS' ? 'TailwindCSS' : s;
          const key = canonical.toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            matchedSkills.push(canonical);
          }
        }
      }
      const skills =
        matchedSkills.length > 0
          ? matchedSkills
          : ['Problem Solving', 'Communication', 'Technical Leadership', 'Git'];

      // Parse structured experience section
      const expStartIdx = lines.findIndex((l) => /^(?:PROFESSIONAL |WORK )?EXPERIENCE\b/i.test(l));
      const expEndIdx = lines.findIndex(
        (l, idx) => idx > expStartIdx && /^(?:EDUCATION|TECHNICAL SKILLS|SKILLS|CERTIFICATIONS|PROJECTS)\b/i.test(l)
      );
      const expSlice =
        expStartIdx !== -1
          ? lines.slice(expStartIdx, expEndIdx !== -1 ? expEndIdx : lines.length).join('\n')
          : '';
      const expCleaned = expSlice.replace(/^(?:PROFESSIONAL |WORK )?EXPERIENCE:?\s*/i, '').trim();

      const bulletParts = (expCleaned || normalizedText)
        .split(/[•\n]+/)
        .map((b) => b.trim())
        .filter((b) => b.length > 25 && !/^(?:EDUCATION|SKILLS|CERTIFICATIONS)/i.test(b));

      const dateRangeMatch = expCleaned.match(
        /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}|\d{4})\s*[–-]\s*((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}|Present|\d{4})/i
      );
      const roleMatch = expCleaned.match(
        /^([A-Z][A-Za-z0-9 &/,-]{2,55}?(?:Manager|Engineer|Developer|Architect|Designer|Lead|Analyst|Specialist|Director|Consultant))/
      );
      const companyLine = lines.find(
        (l) => l.length <= 90 && /technologies|labs|solutions|inc|corp|software|digital|systems/i.test(l)
      );

      const extractedBullets = bulletParts
        .filter((b) => b !== roleMatch?.[0] && b.length <= 260)
        .slice(0, 6);

      return {
        contactInfo: {
          name,
          email,
          phone,
          location:
            prompt.match(
              /(?:San Francisco|New York|Seattle|Austin|Chicago|Boston|Los Angeles|Portland|Remote|London|Toronto|Bangalore|Mumbai|Delhi)/i
            )?.[0] || 'Remote',
          links: [
            prompt.match(/linkedin\.com\/in\/[\w-]+/i)?.[0]
              ? `https://${prompt.match(/linkedin\.com\/in\/[\w-]+/i)?.[0]}`
              : '',
          ].filter(Boolean),
        },
        summary,
        experience: [
          {
            company: companyLine ? companyLine.slice(0, 70) : 'Technology Organization',
            role: roleMatch?.[1] ? roleMatch[1].trim() : 'Technical Professional',
            location: 'Remote',
            startDate: dateRangeMatch?.[1] || '2023-01',
            endDate: dateRangeMatch?.[2] || 'Present',
            current: /present/i.test(dateRangeMatch?.[2] || 'Present'),
            bullets:
              extractedBullets.length > 0
                ? extractedBullets
                : [
                    'Led cross-functional initiatives improving system throughput and delivery metrics.',
                    'Engineered resilient architectural components with full test coverage.',
                  ],
            skills: skills.slice(0, 6),
          },
        ],
        education: [
          {
            institution:
              lines.find((l) => /university|college|institute|school|bachelor|master/i.test(l)) ||
              'Accredited University',
            degree: 'Bachelor of Science',
            fieldOfStudy: 'Computer Science / Engineering',
            graduationDate: '2023',
            gpa: '3.8',
          },
        ],
        skills,
        projects: [
          {
            title: 'Production Infrastructure & Product Architecture',
            description: 'Scalable system design and user-facing feature delivery.',
            technologies: skills.slice(0, 4),
            link: '',
          },
        ],
        score: {
          overall: 86,
          impact: 88,
          brevity: 84,
          atsParseability: 91,
          actionableFeedback: [
            'Strong keyword alignment across core technical competencies.',
            'Ensure all bullet points cite measurable business outcomes.',
            'Clean single-column layout maximizes automated ATS parseability.',
          ],
        },
      } as unknown as T;
    }

    // 2. Tailoring
    if (lower.includes('tailor') || lower.includes('cover letter')) {
      return {
        tailoredBullets: [
          'Engineered resilient, high-throughput Node.js/TypeScript backend services, exceeding 99.9% uptime SLA.',
          'Built modern, responsive React web components optimized for accessibility and core web vitals.',
          'Spearheaded MongoDB query optimizations, reducing p95 database query latency by 35%.',
        ],
        coverLetterDraft: `Dear Hiring Team,\n\nI am thrilled to submit my application for this role. With my background in TypeScript, React, and Node.js backend development, I have proven experience delivering performant, user-centric software solutions. In my previous role, I engineered microservices serving tens of thousands of users and optimized database latency by 35%.\n\nI am excited by your company's mission and would love the opportunity to contribute to your engineering team.\n\nSincerely,\nCandidate`,
      } as unknown as T;
    }

    // 3. Interview Evaluation
    if (lower.includes('candidate\'s answer') || lower.includes('evaluate') || lower.includes('score": number')) {
      return {
        score: 88,
        strengths: ['Clear explanation of the problem context', 'Strong technical rationale for chosen solution with optimistic locking'],
        improvements: ['Elaborate more on how you measured the business outcome', 'Mention monitoring tools like APM or logs used to verify resolution'],
      } as unknown as T;
    }

    // 4. Interview Questions Generation
    if (lower.includes('interview') || lower.includes('generate interview questions')) {
      return {
        questions: [
          {
            id: 'q1',
            type: 'technical',
            question: 'How do you handle race conditions or concurrent writes in a distributed MongoDB architecture?',
            context: 'Assesses backend concurrency control and database design capability.',
          },
          {
            id: 'q2',
            type: 'behavioral',
            question: 'Tell me about a time you identified a critical production performance bottleneck. How did you diagnose and resolve it?',
            context: 'STAR-method question assessing debugging methodology and composure under pressure.',
          },
        ],
      } as unknown as T;
    }

    // 5. Career Assistant Chat
    if (lower.includes('career assistant query')) {
      return {
        reply:
          'I have reviewed your workspace profile. Check your Resume Analysis for ATS feedback, Find Jobs for ranked openings, or Mock Interviews to practice role-specific questions.',
        suggestedAction: { label: 'Open Overview', route: '/dashboard' },
      } as unknown as T;
    }

    // 6. Freelance Pitch / Proposal
    if (lower.includes('proposal') || lower.includes('pitch') || lower.includes('freelance')) {
      return {
        proposalDraft: 'Dear Client,\n\nI reviewed your project requirements and would love to assist. With extensive hands-on experience in TypeScript, Node.js, and MongoDB, I have engineered multiple scalable analytics pipelines and high-performance microservices. I look forward to discussing the milestones and delivering exceptional results for your project.\n\nBest regards,\nFull-Stack Engineer',
      } as unknown as T;
    }

    // Fallback default
    return {
      result: 'Processed successfully',
      rationale: 'Matches role requirements based on skills and experience profile.',
    } as unknown as T;
  }
}

export const claudeClient = new ClaudeClient();
