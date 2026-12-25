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

    // 3. Realistic Multi-Dimensional Interview Evaluation
    if (lower.includes('candidate\'s answer') || lower.includes('evaluate') || lower.includes('score": number')) {
      const qMatch = prompt.match(/Question(?:\s*\([^)]*\))?:\s*"([\s\S]*?)"\s*\n/i);
      const kpMatch = prompt.match(/Key Talking Points:\s*"([\s\S]*?)"\s*\n/i);
      const expMatch = prompt.match(/Expected Model Answer Reference:\s*"([\s\S]*?)"\s*\n/i);
      const ansMatch = prompt.match(/Candidate's Answer:\s*"([\s\S]*?)"\s*(?:\n|Return JSON)/i);

      const questionText = qMatch?.[1]?.trim() || '';
      const keyPointsRaw = kpMatch?.[1]?.trim() || '';
      const expectedRef = expMatch?.[1]?.trim() || '';
      const candidateAnswer = (ansMatch?.[1] || '').trim();
      const ansLower = candidateAnswer.toLowerCase();

      const stopWords = new Set([
        'about', 'above', 'after', 'again', 'against', 'among', 'answer', 'because', 'before',
        'being', 'below', 'between', 'could', 'doing', 'during', 'every', 'first', 'found',
        'great', 'having', 'interview', 'large', 'might', 'other', 'should', 'since', 'small',
        'still', 'their', 'there', 'these', 'thing', 'think', 'those', 'through', 'under',
        'using', 'where', 'which', 'while', 'would', 'your', 'with', 'from', 'that', 'this',
        'have', 'they', 'what', 'when', 'were', 'been', 'will', 'more', 'than', 'into', 'such',
      ]);

      const extractKeywords = (txt: string): string[] =>
        Array.from(
          new Set(
            txt
              .toLowerCase()
              .replace(/[^a-z0-9+#./\s-]/g, ' ')
              .split(/\s+/)
              .filter((w) => w.length >= 4 && !stopWords.has(w))
          )
        );

      const words = candidateAnswer
        .replace(/[^a-zA-Z0-9\s'-]/g, ' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      const wordCount = words.length;
      const uniqueWords = new Set(words.map((w) => w.toLowerCase()));
      const uniqueRatio = wordCount > 0 ? uniqueWords.size / wordCount : 0;

      // Detect non-answers, uncertainty, or random/gibberish text
      const isNonAnswerPhrase =
        /^(?:i\s*don'?t\s*know|idk|no\s*idea|not\s*sure|skip|pass|none|nothing|n\/a|na|test(?:ing)?|hello|hi|asdf+|qwerty+|random)[\s.!?]*$/i.test(
          ansLower
        ) || /\b(?:i\s*don'?t\s*know|have\s*no\s*idea|no\s*clue)\b/i.test(ansLower);

      const vowelWords = words.filter((w) => /[aeiouy]/i.test(w)).length;
      const isGibberish =
        wordCount >= 3 &&
        (vowelWords / wordCount < 0.55 || (wordCount >= 6 && uniqueRatio < 0.4));

      if (isNonAnswerPhrase || isGibberish || wordCount < 5) {
        const keyPoints = keyPointsRaw
          .split('|')
          .map((s) => s.trim())
          .filter((s) => s && s !== 'N/A');

        return {
          score: isNonAnswerPhrase ? 8 : Math.min(18, Math.max(5, wordCount * 3)),
          strengths: [
            isNonAnswerPhrase
              ? 'Honest acknowledgment rather than guessing blindly'
              : 'Submitted a response attempt',
          ],
          improvements: [
            'Your answer does not address the core question yet—avoid one-line or placeholder responses.',
            keyPoints[0]
              ? `Start by addressing: ${keyPoints[0]}`
              : 'Explain the concrete approach, architecture, or STAR example you would use.',
            'Review the Expected Model Answer above and try rewriting your answer in 3–5 clear sentences with a specific example.',
          ],
        } as unknown as T;
      }

      // Multi-dimensional rubric scoring (0-100)
      // 1. Relevance & Key-point / Question concept overlap (0-45)
      const refPool = extractKeywords(`${questionText} ${keyPointsRaw} ${expectedRef}`);
      const ansTokens = new Set(extractKeywords(candidateAnswer));
      const matchedConcepts = refPool.filter((kw) => ansTokens.has(kw));
      const coverageRatio =
        refPool.length > 0 ? Math.min(1, matchedConcepts.length / Math.min(10, refPool.length)) : 0.4;
      const relevanceScore = Math.round(coverageRatio * 45);

      // 2. Depth & Clarity by substantive word count (0-22)
      const depthScore =
        wordCount >= 60
          ? 22
          : wordCount >= 35
          ? 18
          : wordCount >= 20
          ? 13
          : wordCount >= 12
          ? 8
          : 4;

      // 3. Evidence, Metrics & Tradeoff Reasoning (0-20)
      const hasMetrics = /\b\d+(?:\.\d+)?%|\b\d+\s*(?:ms|s|sec|seconds|minutes|days|weeks|users|requests|x)\b/i.test(
        candidateAnswer
      );
      const hasReasoning = /\b(?:because|instead|tradeoff|trade-off|chose|decided|reduced|improved|increased|prevented|ensured|result|impact|latency|cache|cached|optimistic|fallback|index|metric)\b/i.test(
        candidateAnswer
      );
      const evidenceScore = (hasMetrics ? 10 : 0) + (hasReasoning ? 10 : 2);

      // 4. Structure / STAR framing (0-13)
      const sentenceCount = candidateAnswer.split(/[.!?]+/).filter((s) => s.trim().length > 5).length;
      const structureScore = sentenceCount >= 3 ? 13 : sentenceCount === 2 ? 9 : 4;

      const rawTotal = relevanceScore + depthScore + evidenceScore + structureScore;
      // Cap off-topic answers that have zero concept overlap with the question/model answer
      const finalScore =
        matchedConcepts.length === 0
          ? Math.min(32, rawTotal)
          : Math.min(97, Math.max(15, rawTotal));

      const strengths: string[] = [];
      const improvements: string[] = [];

      if (matchedConcepts.length >= 3) {
        strengths.push(
          `Relevant terminology covered (${matchedConcepts.slice(0, 4).join(', ')})`
        );
      } else if (matchedConcepts.length > 0) {
        strengths.push(`Touched on relevant concept(s): ${matchedConcepts.join(', ')}`);
      }

      if (hasMetrics) {
        strengths.push('Included concrete, measurable metrics or timeframes');
      } else {
        improvements.push(
          'Quantify your impact with concrete numbers (e.g., latency reduced, % improvement, scale, or delivery time)'
        );
      }

      if (hasReasoning) {
        strengths.push('Clear cause-and-effect or technical tradeoff reasoning');
      } else {
        improvements.push(
          'Explain the tradeoff behind your decision (why you chose this approach over alternatives)'
        );
      }

      if (wordCount < 25) {
        improvements.push(
          `Answer is too brief (${wordCount} words). Aim for 40–80 words covering context, action, and outcome.`
        );
      } else if (sentenceCount >= 3) {
        strengths.push('Well-structured multi-part explanation');
      }

      const keyPoints = keyPointsRaw
        .split('|')
        .map((s) => s.trim())
        .filter((s) => s && s !== 'N/A');
      for (const kp of keyPoints) {
        const kpWords = extractKeywords(kp);
        const covered = kpWords.some((w) => ansTokens.has(w));
        if (!covered && improvements.length < 3) {
          improvements.push(`Consider addressing: ${kp}`);
        }
      }

      if (strengths.length === 0) {
        strengths.push('Attempted to respond in your own words');
      }
      if (improvements.length === 0) {
        improvements.push('Consider mentioning edge cases, monitoring, or follow-up validation.');
      }

      return {
        score: finalScore,
        strengths: strengths.slice(0, 3),
        improvements: improvements.slice(0, 3),
      } as unknown as T;
    }

    // 4. Interview Questions Generation (Role-aware 7-question bank with expected answers)
    if (lower.includes('interview') || lower.includes('generate interview questions')) {
      const roleMatch = prompt.match(/Role:\s*(.+)/i);
      const companyMatch = prompt.match(/Company:\s*(.+)/i);
      const descMatch = prompt.match(/"""([\s\S]*?)"""/);
      const role = roleMatch?.[1]?.trim() || 'Software Engineer';
      const company = companyMatch?.[1]?.trim() || 'the company';
      const desc = descMatch?.[1]?.trim() || '';
      const combined = `${role} ${desc}`.toLowerCase();

      const isFrontend = /frontend|front-end|react|ui|next|vue|angular|css|web/i.test(combined);
      const isBackend = /backend|back-end|node|express|python|django|fastapi|java|go|api|database|sql|mongo/i.test(combined);
      const isProduct = /product manager|pm\b|roadmap|growth|strategy/i.test(combined);
      const isData = /data|ml|machine learning|ai\b|analytics|scientist|python|pandas/i.test(combined);
      const isDevops = /devops|sre|cloud|aws|docker|kubernetes|ci\/cd|infra/i.test(combined);

      const questions: Array<{
        id: string;
        type: 'technical' | 'system-design' | 'behavioral';
        question: string;
        context: string;
        expectedAnswer: string;
        keyPoints: string[];
      }> = [];

      if (isFrontend) {
        questions.push(
          {
            id: 'q1',
            type: 'technical',
            question: `How do you diagnose and eliminate unnecessary re-renders and layout thrashing in a large React application for ${company}?`,
            context: 'Evaluates React rendering lifecycle, memoization tradeoffs, and browser performance profiling.',
            expectedAnswer:
              'Start by recording a React DevTools Profiler trace and Chrome Performance flamegraph to locate slow commits rather than guessing. Common fixes include co-locating state closer to leaf components, splitting context providers so frequent updates do not re-render unrelated trees, memoizing expensive derived computations with useMemo, and stabilizing callback references only when passing to memoized children or effect dependencies. For large lists, use windowing/virtualization and defer non-urgent updates with startTransition.',
            keyPoints: [
              'Profile first with React DevTools Profiler & Chrome Performance tab',
              'Co-locate state and split fast-changing context from static context',
              'Virtualize long lists and avoid premature memoization overhead',
            ],
          },
          {
            id: 'q2',
            type: 'technical',
            question: 'How would you implement resilient token refresh and race-condition-free API caching on the frontend?',
            context: 'Tests HTTP client architecture, single-flight refresh queues, and state synchronization.',
            expectedAnswer:
              'Use an isolated refresh client without response interceptors to avoid infinite retry loops. When multiple concurrent requests fail with 401 TOKEN_EXPIRED, hold a single isRefreshing boolean and queue pending requests in a Promise array. Once the refresh call succeeds, resolve all queued promises with the new access token and replay them once. Store the short-lived access token in memory and keep the refresh token in an HttpOnly SameSite cookie.',
            keyPoints: [
              'Single-flight refresh queue prevents parallel /auth/refresh storms',
              'In-memory access token + HttpOnly refresh cookie protects against XSS',
              'Invalidate or clear client query cache on logout and account switch',
            ],
          },
          {
            id: 'q3',
            type: 'system-design',
            question: `Design an accessible, keyboard-first Command Palette and filterable job board for ${role} candidates.`,
            context: 'Assesses UI architecture, accessibility (ARIA), and latency targets.',
            expectedAnswer:
              'Separate keyboard event handling (Ctrl/Cmd+K, ArrowUp/Down, Enter, Escape) from rendering. Use debounced client filtering for cached items or server-side query params for large datasets, maintain an activeIndex state clamped to filtered length, and apply ARIA listbox/option attributes with focus trapping inside the modal. Keep visual transitions under 180ms and respect prefers-reduced-motion.',
            keyPoints: [
              'Keyboard navigation with clamped activeIndex and Escape/Enter support',
              'Focus management, ARIA roles, and reduced-motion compliance',
              'Debounced search with clear loading and empty states',
            ],
          }
        );
      } else if (isProduct) {
        questions.push(
          {
            id: 'q1',
            type: 'technical',
            question: `How would you prioritize three competing roadmap initiatives at ${company} when engineering capacity only covers one?`,
            context: 'Tests structured prioritization frameworks (RICE/ICE), impact estimation, and stakeholder alignment.',
            expectedAnswer:
              'Start by anchoring on the quarterly north-star metric (e.g. activation, retention, or ARR expansion). Score each initiative using RICE (Reach, Impact, Confidence, Effort) with engineering sizing, then explicitly surface strategic dependencies or risk-reduction items that pure scoring misses. Share the trade-off matrix transparently with design, engineering, and GTM leads so everyone sees what is deferred and why.',
            keyPoints: [
              'Tie prioritization directly to the company north-star metric',
              'Combine RICE quantitative scoring with qualitative risk/dependency checks',
              'Document what is explicitly de-scoped and the trigger to revisit it',
            ],
          },
          {
            id: 'q2',
            type: 'system-design',
            question: `You notice a 18% drop-off between onboarding step 2 and activation for ${company}'s core product. How do you investigate and fix it?`,
            context: 'Assesses funnel analytics, hypothesis generation, and A/B experimentation.',
            expectedAnswer:
              'First segment the funnel by acquisition channel, device, and user persona to rule out tracking regressions or a single broken flow. Pair quantitative funnel/cohort drop-off data with 5–8 session replays and user interviews to identify the friction point. Form a clear hypothesis, ship a scoped experiment (e.g., progressive disclosure or pre-filled templates) with primary activation and guardrail metrics, and run until statistical significance.',
            keyPoints: [
              'Verify telemetry integrity and segment by cohort/device first',
              'Combine quantitative funnel metrics with qualitative session replays',
              'Define success metrics and guardrail metrics before launching an A/B test',
            ],
          },
          {
            id: 'q3',
            type: 'technical',
            question: 'How do you write product requirements so engineering and design move fast without ambiguity?',
            context: 'Evaluates PRD clarity, edge-case thinking, and cross-functional execution.',
            expectedAnswer:
              'Keep PRDs concise and problem-first: state the user problem, measurable success criteria, non-goals, user flows, and edge/error/empty states. Bring engineering and design in during discovery before locking solutions, and break delivery into shippable vertical slices with feature flags.',
            keyPoints: [
              'Lead with problem statement, success metrics, and explicit non-goals',
              'Specify loading, empty, permission, and error states upfront',
              'Co-author technical feasibility early with engineering leads',
            ],
          }
        );
      } else if (isData) {
        questions.push(
          {
            id: 'q1',
            type: 'technical',
            question: `How do you prevent data leakage and handle class imbalance when building a predictive model for ${company}?`,
            context: 'Tests ML pipeline hygiene, cross-validation discipline, and evaluation metrics.',
            expectedAnswer:
              'Split train, validation, and test sets before any normalization, imputation, or feature selection so statistics never leak across splits. For time-series data, use time-based splits rather than random shuffling. For class imbalance, evaluate with PR-AUC, F1, or calibration curves instead of raw accuracy, and apply class weights or threshold tuning rather than blindly oversampling before splitting.',
            keyPoints: [
              'Fit scalers/encoders strictly inside training folds (Pipeline/ColumnTransformer)',
              'Use Precision-Recall AUC and F1 instead of accuracy on imbalanced targets',
              'Respect temporal ordering when splitting time-dependent data',
            ],
          },
          {
            id: 'q2',
            type: 'system-design',
            question: `Design an evaluation and monitoring pipeline for an LLM/ML feature in production at ${company}.`,
            context: 'Evaluates offline/online evals, latency/cost budgets, and drift detection.',
            expectedAnswer:
              'Build a golden evaluation dataset covering edge cases and run automated regression checks on every prompt or model change. In production, log latency (p95), token cost per request, schema-validation failure rates, and user feedback signals. Set automated alerts for input feature drift or output quality degradation, and keep a deterministic fallback path.',
            keyPoints: [
              'Golden eval set for automated pre-deploy regression checks',
              'Track p95 latency, token cost, and schema parse failures',
              'Graceful fallback when model confidence or availability drops',
            ],
          },
          {
            id: 'q3',
            type: 'technical',
            question: 'Explain the tradeoff between precision and recall in a real-world ranking or recommendation system.',
            context: 'Tests metric selection tied to product cost of false positives vs false negatives.',
            expectedAnswer:
              'High precision minimizes false positives (good when surfacing a small top-K list where bad recommendations erode trust). High recall minimizes false negatives (critical in fraud, safety, or first-stage candidate retrieval). In two-stage ranking, optimize recall in candidate generation and precision/NDCG in the final re-ranker.',
            keyPoints: [
              'Connect precision vs recall directly to user/business cost of errors',
              'Use high-recall retrieval followed by high-precision re-ranking',
            ],
          }
        );
      } else if (isDevops) {
        questions.push(
          {
            id: 'q1',
            type: 'technical',
            question: `How do you design a zero-downtime CI/CD deployment and rollback strategy for ${company}'s production services?`,
            context: 'Evaluates deployment safety, health probes, and database migration discipline.',
            expectedAnswer:
              'Use immutable container images with automated build, lint, typecheck, and integration gates in CI. Deploy via rolling updates or blue/green swaps gated by /health (liveness) and /ready (database/dependency readiness) probes. Keep database schema changes backward-compatible (expand-and-contract) so an instant rollback to the previous image never breaks on new columns.',
            keyPoints: [
              'Gate traffic cutover on /ready dependency checks',
              'Keep DB migrations backward-compatible for safe instant rollbacks',
              'Use immutable versioned artifacts and automated smoke checks',
            ],
          },
          {
            id: 'q2',
            type: 'system-design',
            question: 'How would you isolate and debug a sudden p99 latency spike in a containerized API cluster?',
            context: 'Assesses observability (metrics, logs, traces) and systematic triage.',
            expectedAnswer:
              'Correlate deployment events and traffic spikes against CPU/memory saturation, connection pool exhaustion, and downstream DB/API latency using distributed traces and structured logs. Check whether retries from clients or upstream services are amplifying load (retry storms), apply circuit breakers or rate limiting to shed excess load, and verify slow queries with EXPLAIN.',
            keyPoints: [
              'Check recent deploys, connection pools, and downstream dependency p99',
              'Watch for retry amplification and missing timeouts',
              'Use structured correlation IDs across services',
            ],
          },
          {
            id: 'q3',
            type: 'technical',
            question: 'How do you manage secrets, least-privilege IAM, and environment configuration across staging and production?',
            context: 'Tests cloud security hygiene and secret rotation.',
            expectedAnswer:
              'Never commit secrets to Git; inject them via platform secret managers or environment stores with strict schema validation on startup (fail fast if missing). Scope IAM roles and DB users to least privilege per service, rotate keys periodically, and separate staging and production credentials.',
            keyPoints: [
              'Fail-fast startup validation (e.g. Zod) on required secrets',
              'Least-privilege IAM and strict staging/production isolation',
            ],
          }
        );
      } else {
        // Backend / Full-Stack / General Software Engineering (default)
        questions.push(
          {
            id: 'q1',
            type: 'technical',
            question: `How do you handle race conditions, idempotency, and concurrent writes in a Node.js + MongoDB backend for ${company}?`,
            context: 'Assesses backend concurrency control, atomic database operations, and API idempotency.',
            expectedAnswer:
              'Avoid read-modify-write races by using atomic MongoDB operators ($inc, $set, findOneAndUpdate with conditions) or optimistic concurrency control via document version keys (__v). For mutating API endpoints such as payments or application creation, enforce unique compound indexes (e.g., userId + jobId) and idempotency keys so duplicate retries return the existing record or a clean 409 Conflict instead of creating duplicates.',
            keyPoints: [
              'Use atomic updates ($inc, findOneAndUpdate) instead of read-then-save',
              'Enforce unique compound indexes and idempotency keys on writes',
              'Handle VersionError or duplicate key error (11000) gracefully',
            ],
          },
          {
            id: 'q2',
            type: 'technical',
            question: `How do you design REST API validation, authentication, and rate limiting for a multi-tenant ${role} platform?`,
            context: 'Tests Express/API security middleware ordering, Zod validation, and JWT lifecycle.',
            expectedAnswer:
              'Validate all incoming req.body, req.query, and req.params at the route boundary with strict schemas (e.g., Zod) before controllers run. Enforce ownership checks on every resource query (filtering by userId from the verified JWT, never trusting client-supplied IDs). Use short-lived access tokens with rotating HttpOnly refresh cookies, and mount /health and /ready probes before global and strict auth rate limiters.',
            keyPoints: [
              'Strict schema validation at route boundaries + NoSQL sanitization',
              'Derive userId from verified JWT and enforce resource ownership',
              'Short-lived access tokens + refresh rotation + tiered rate limiting',
            ],
          },
          {
            id: 'q3',
            type: 'system-design',
            question: `Design a scalable job-matching and application-tracking service for ${company} that stays fast as data grows.`,
            context: 'Evaluates indexing strategy, pagination, caching, and separation of concerns.',
            expectedAnswer:
              'Index high-frequency filter fields (userId, status, skills, createdAt) and enforce cursor or bounded page/limit pagination on list endpoints. Compute skill-fit scores deterministically from normalized skill sets with optional async semantic enrichment so feed responses stay under 100ms. Isolate AI calls behind a budget/rate-limit middleware with deterministic fallbacks when external LLM quotas or latencies degrade.',
            keyPoints: [
              'Compound indexes on (userId, isDeleted, status) and bounded pagination',
              'Fast deterministic scoring with async/fallback AI enrichment',
              'Per-user AI token budget enforcement and graceful degradation',
            ],
          }
        );
      }

      // Add shared backend/engineering + behavioral questions so every session has 7 rich questions
      if (isBackend && !isFrontend) {
        questions.push({
          id: 'q4',
          type: 'technical',
          question: 'How do you diagnose and fix slow database queries and N+1 query patterns in production?',
          context: 'Tests query profiling, indexing, and batching.',
          expectedAnswer:
            'Inspect query execution plans with explain("executionStats") to verify index usage (IXSCAN vs COLLSCAN) and examine docsExamined vs nReturned. Replace per-item loops with single $in queries, aggregation pipelines, or Promise.all batches, and add compound indexes matching equality-sort-range order.',
          keyPoints: [
            'Check explain() for COLLSCAN and high docsExamined ratios',
            'Eliminate N+1 loops using $in / aggregation / Promise.all',
            'Design compound indexes following Equality-Sort-Range',
          ],
        });
      } else {
        questions.push({
          id: 'q4',
          type: 'technical',
          question: `What are the key engineering quality gates you enforce before shipping a feature for ${role} at ${company}?`,
          context: 'Assesses testing strategy, type safety, observability, and error handling.',
          expectedAnswer:
            'Enforce strict TypeScript compilation and linting in CI, automated integration tests covering happy paths and error/auth edge cases (400, 401, 404, 409), structured logging with sensitive-field redaction, and explicit loading/empty/error states in the UI.',
          keyPoints: [
            'Zero-warning lint + strict TypeScript + integration tests for edge cases',
            'Structured error handling with redacted logs',
            'Complete UI coverage for loading, empty, and failure states',
          ],
        });
      }

      questions.push(
        {
          id: 'q5',
          type: 'behavioral',
          question: `Tell me about a time you handled a difficult technical or product tradeoff under tight deadlines.`,
          context: 'STAR-method question assessing pragmatic judgment, scope negotiation, and ownership.',
          expectedAnswer:
            'Situation: Two weeks before a major customer demo, our team had to deliver real-time dashboard updates. Task: Ship reliably on time without introducing brittle infrastructure. Action: I proposed shipping optimistic UI updates with a clean polling fallback behind a feature flag instead of building full WebSocket clustering from scratch, and documented the follow-up migration path. Result: We hit the launch deadline with 0 P1 bugs and cut implementation time by 65%.',
          keyPoints: [
            'Structure clearly with Situation, Task, Action, and Result (STAR)',
            'Explain why you rejected the alternative and how you managed risk',
            'Quantify the outcome (time saved, latency, reliability, or adoption)',
          ],
        },
        {
          id: 'q6',
          type: 'behavioral',
          question: 'Describe a critical production bug or performance bottleneck you diagnosed. How did you resolve it and prevent recurrence?',
          context: 'Tests root-cause debugging methodology, composure under pressure, and post-mortem rigor.',
          expectedAnswer:
            'Situation: Production users experienced intermittent 500s after a deployment. Task: Restore service quickly and find the root cause. Action: I checked structured logs and reproduced the issue locally, discovering an unawaited async edge case under concurrent requests. I shipped a targeted fix with a regression test, verified recovery via /ready and error metrics, and added a CI check. Result: Error rate dropped back to 0% within 20 minutes and never recurred.',
          keyPoints: [
            'Focus on telemetry/reproduction steps rather than guessing',
            'State the immediate mitigation and the long-term regression test',
            'Highlight blameless post-mortem improvements',
          ],
        },
        {
          id: 'q7',
          type: 'behavioral',
          question: `Why ${company}, and how does your experience prepare you to succeed as a ${role} in the first 90 days?`,
          context: 'Assesses role motivation, domain preparation, and 30-60-90 day clarity.',
          expectedAnswer:
            `Connect two specific strengths from your past work directly to ${company}'s product challenges. Outline a crisp 30-60-90 day plan: first 30 days learning the codebase, telemetry, and customer pain points while shipping small fixes; days 31–60 owning an end-to-end feature or reliability improvement; days 61–90 driving measurable impact and mentoring or improving team tooling.`,
          keyPoints: [
            'Tie your concrete past achievements to the role requirements',
            'Present a realistic 30-60-90 day ramp-up plan',
            'Show genuine familiarity with the company product and users',
          ],
        }
      );

      return { questions } as unknown as T;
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
