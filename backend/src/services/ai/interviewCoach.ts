import { claudeClient } from './claudeClient.js';

export interface GeneratedQuestion {
  id: string;
  type: 'behavioral' | 'technical' | 'system-design';
  question: string;
  context: string;
  expectedAnswer: string;
  keyPoints: string[];
}

export interface AnswerEvaluation {
  score: number;
  strengths: string[];
  improvements: string[];
}

export class InterviewCoachService {
  async generateQuestions(
    jobTitle: string,
    company: string,
    description: string,
    userId?: string
  ): Promise<{ questions: GeneratedQuestion[]; modelVersion: string }> {
    const systemPrompt = `You are JobWise's expert AI Technical and Behavioral Interview Coach.
Generate 6 to 8 focused, role-specific interview questions mapped strictly to the given role, company, and job description/focus.
Include technical deep-dives, system/architecture scenarios, and STAR-method behavioral questions.
For EVERY question, provide a clear, well-structured expectedAnswer (a strong model answer the candidate can study) and 3-4 concise keyPoints.`;

    const prompt = `Generate interview questions with expected answers for:
Role: ${jobTitle}
Company: ${company}
Job Description / Focus:
"""
${description}
"""

Return JSON format:
{
  "questions": [
    {
      "id": "q1",
      "type": "behavioral" | "technical" | "system-design",
      "question": string,
      "context": string,
      "expectedAnswer": string,
      "keyPoints": string[]
    }
  ]
}`;

    const { data, modelVersion } = await claudeClient.generateStructuredResponse<{
      questions: GeneratedQuestion[];
    }>(prompt, systemPrompt, userId);

    return {
      questions: data.questions || [],
      modelVersion,
    };
  }

  async evaluateAnswer(
    question: string,
    userAnswer: string,
    userId?: string,
    rubric?: {
      expectedAnswer?: string;
      keyPoints?: string[];
      questionType?: string;
    }
  ): Promise<{ evaluation: AnswerEvaluation; modelVersion: string }> {
    const systemPrompt = `You are JobWise's strict, realistic AI Interview Coach.
Evaluate the candidate's interview answer objectively on a 0-100 scale:
- 0-25: "I don't know", gibberish, off-topic, or fewer than 10 meaningful words.
- 26-54: Very brief or vague with missing core concepts.
- 55-74: Partially addresses the question but misses key talking points or measurable impact.
- 75-89: Strong, relevant, well-structured answer covering most key points.
- 90-100: Exceptional, specific, quantified, and complete answer.
Be honest: never inflate scores for weak or random answers.`;

    const keyPointsText =
      rubric?.keyPoints && rubric.keyPoints.length > 0
        ? rubric.keyPoints.join(' | ')
        : 'Clear structure, relevant technical/behavioral depth, and measurable outcome';

    const prompt = `Question (${rubric?.questionType || 'interview'}):
"${question}"

Key Talking Points:
"${keyPointsText}"

Expected Model Answer Reference:
"${rubric?.expectedAnswer || 'N/A'}"

Candidate's Answer:
"${userAnswer}"

Return JSON format:
{
  "score": number (0-100),
  "strengths": string[],
  "improvements": string[]
}`;

    const { data, modelVersion } = await claudeClient.generateStructuredResponse<AnswerEvaluation>(
      prompt,
      systemPrompt,
      userId
    );

    return {
      evaluation: data,
      modelVersion,
    };
  }
}

export const interviewCoachService = new InterviewCoachService();
