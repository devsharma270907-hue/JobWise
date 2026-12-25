import React, { useState } from 'react';
import {
  MessageSquare,
  Send,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Loader2,
} from 'lucide-react';
import {
  useInterviewSessions,
  useGenerateInterview,
  useEvaluateAnswer,
  type InterviewSession,
} from '../../lib/api/interviewPrep';
import { PageTransition, SkeletonBlock } from '../../components/ui/MotionPrimitives';

export const InterviewStudioPage: React.FC = () => {
  const { data: sessions = [], isLoading } = useInterviewSessions();
  const generateMutation = useGenerateInterview();
  const evaluateMutation = useEvaluateAnswer();

  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [answerDraft, setAnswerDraft] = useState('');

  const activeSession: InterviewSession | undefined =
    sessions.find((s) => s._id === selectedSessionId) || sessions[0];

  const activeQuestion = activeSession?.questions?.[activeQuestionIdx];
  const latestEvaluation =
    activeQuestion?.userAnswers?.[activeQuestion.userAnswers.length - 1];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim() || !company.trim()) return;
    const res = await generateMutation.mutateAsync({
      jobTitle: jobTitle.trim(),
      company: company.trim(),
      description: description.trim() || undefined,
    });
    setSelectedSessionId(res.session._id);
    setActiveQuestionIdx(0);
    setJobTitle('');
    setCompany('');
    setDescription('');
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession || !activeQuestion || !answerDraft.trim()) return;
    await evaluateMutation.mutateAsync({
      sessionId: activeSession._id,
      questionId: activeQuestion.id,
      answer: answerDraft.trim(),
    });
    setAnswerDraft('');
  };

  return (
    <PageTransition className="space-y-6">
      <div className="border-b border-[var(--border-subtle)] pb-5">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--primary)]">
          Practice Studio
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-main)]">
          Mock Interviews
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Generate role-specific questions, practice in a chat-based loop, and review structured feedback.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Setup & Session History */}
        <div className="space-y-5 lg:col-span-4">
          <form onSubmit={handleGenerate} className="card-surface space-y-3.5 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-main)]">
              <Plus size={15} className="text-[var(--primary)]" />
              <span>New Interview Setup</span>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-muted)]">
                Target Role
              </label>
              <input
                type="text"
                required
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Senior Frontend Engineer"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-xs text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-muted)]">
                Company
              </label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Linear"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-xs text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-muted)]">
                Focus / Context (Optional)
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="System design, React performance, STAR behavioral..."
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-xs text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
              />
            </div>

            <button
              type="submit"
              disabled={generateMutation.isPending}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-60"
            >
              {generateMutation.isPending ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Sparkles size={14} />
              )}
              <span>{generateMutation.isPending ? 'Generating...' : 'Generate Questions'}</span>
            </button>
          </form>

          {/* Past Sessions */}
          <div className="card-surface p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Sessions ({sessions.length})
            </h3>
            {isLoading ? (
              <SkeletonBlock className="mt-3 h-20" />
            ) : sessions.length > 0 ? (
              <div className="mt-3 space-y-1.5">
                {sessions.map((s) => {
                  const selected = activeSession?._id === s._id;
                  return (
                    <button
                      key={s._id}
                      type="button"
                      onClick={() => {
                        setSelectedSessionId(s._id);
                        setActiveQuestionIdx(0);
                      }}
                      className={`w-full rounded-lg border px-3 py-2.5 text-left transition-colors ${
                        selected
                          ? 'border-[var(--primary)] bg-[var(--primary-light)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-app)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="truncate text-xs font-semibold text-[var(--text-main)]">
                        {s.jobTitle}
                      </div>
                      <div className="truncate text-[11px] text-[var(--text-muted)]">
                        {s.company} · {s.questions.length} questions
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="mt-3 text-xs text-[var(--text-subtle)]">
                No sessions yet. Create one above to begin.
              </p>
            )}
          </div>
        </div>

        {/* Right: Chat-Based Interview Workspace */}
        <div className="lg:col-span-8">
          {activeSession && activeQuestion ? (
            <div className="card-surface flex flex-col p-6">
              {/* Question Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <div className="text-xs font-medium text-[var(--primary)]">
                    {activeSession.company} · {activeSession.jobTitle}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">{activeQuestion.type}</div>
                </div>
                <div className="flex gap-1.5">
                  {activeSession.questions.map((q, idx) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setActiveQuestionIdx(idx)}
                      className={`rounded-md border px-2.5 py-1 font-mono text-xs font-medium ${
                        idx === activeQuestionIdx
                          ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-app)] text-[var(--text-muted)]'
                      }`}
                    >
                      Q{idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              {/* Conversation Thread */}
              <div className="my-5 space-y-4">
                {/* Interviewer Prompt */}
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4">
                  <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--primary)]">
                    Interviewer
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-main)]">
                    {activeQuestion.question}
                  </p>
                  {activeQuestion.context && (
                    <p className="mt-2 text-xs text-[var(--text-muted)]">
                      Focus: {activeQuestion.context}
                    </p>
                  )}
                </div>

                {/* Candidate Answers + Evaluations */}
                {activeQuestion.userAnswers.map((ans, idx) => (
                  <div key={idx} className="space-y-3">
                    <div className="ml-6 rounded-lg border border-[var(--primary)]/30 bg-[var(--primary-light)] p-4">
                      <div className="mb-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--primary)]">
                        Your Response
                      </div>
                      <p className="whitespace-pre-line text-xs leading-relaxed text-[var(--text-main)]">
                        {ans.answer}
                      </p>
                    </div>

                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[var(--text-main)]">
                          Performance Summary
                        </span>
                        <span className="rounded border border-[var(--success)]/35 bg-[var(--success-light)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--success)]">
                          {ans.score} / 100
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div className="space-y-1">
                          <div className="text-[11px] font-semibold text-[var(--success)]">
                            Strengths
                          </div>
                          {ans.strengths.map((s, i) => (
                            <div
                              key={i}
                              className="flex items-start gap-1.5 text-xs text-[var(--text-muted)]"
                            >
                              <CheckCircle2
                                size={12}
                                className="mt-0.5 shrink-0 text-[var(--success)]"
                              />
                              <span>{s}</span>
                            </div>
                          ))}
                        </div>

                        <div className="space-y-1">
                          <div className="text-[11px] font-semibold text-[var(--warning)]">
                            Improvements
                          </div>
                          {ans.improvements.map((imp, i) => (
                            <div
                              key={i}
                              className="flex items-start gap-1.5 text-xs text-[var(--text-muted)]"
                            >
                              <AlertTriangle
                                size={12}
                                className="mt-0.5 shrink-0 text-[var(--warning)]"
                              />
                              <span>{imp}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {!latestEvaluation && (
                  <p className="text-xs text-[var(--text-subtle)]">
                    Type your response below using the STAR framework (Situation, Task, Action,
                    Result) to receive an evaluation.
                  </p>
                )}
              </div>

              {/* Composer */}
              <form
                onSubmit={handleSubmitAnswer}
                className="mt-auto space-y-3 border-t border-[var(--border-subtle)] pt-4"
              >
                <textarea
                  rows={4}
                  required
                  value={answerDraft}
                  onChange={(e) => setAnswerDraft(e.target.value)}
                  placeholder="Write your interview answer here..."
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3 text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-subtle)] focus:border-[var(--primary)]"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={evaluateMutation.isPending}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-60"
                  >
                    {evaluateMutation.isPending ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Send size={14} />
                    )}
                    <span>
                      {evaluateMutation.isPending ? 'Evaluating...' : 'Submit for Feedback'}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="card-surface flex flex-col items-center justify-center border-dashed py-16 text-center">
              <MessageSquare size={26} className="text-[var(--text-subtle)]" />
              <h2 className="mt-3 text-base font-semibold text-[var(--text-main)]">
                Start a Mock Interview
              </h2>
              <p className="mt-1 max-w-sm text-xs text-[var(--text-muted)]">
                Enter your target role and company on the left to generate tailored interview
                questions.
              </p>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
};
