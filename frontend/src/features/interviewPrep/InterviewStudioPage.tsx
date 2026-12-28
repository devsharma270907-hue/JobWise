import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  Send,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Loader2,
  Eye,
  EyeOff,
  BookOpen,
  Trash2,
  AlertCircle,
  BarChart3,
} from 'lucide-react';
import {
  useInterviewSessions,
  useGenerateInterview,
  useEvaluateAnswer,
  useDeleteInterviewSession,
  type InterviewSession,
} from '../../lib/api/interviewPrep';
import { PageTransition, ReadinessGauge, SkeletonBlock } from '../../components/ui/MotionPrimitives';

export const InterviewStudioPage: React.FC = () => {
  const { data: sessions = [], isLoading } = useInterviewSessions();
  const generateMutation = useGenerateInterview();
  const evaluateMutation = useEvaluateAnswer();
  const deleteMutation = useDeleteInterviewSession();

  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [answerDraft, setAnswerDraft] = useState('');
  const [showExpectedByKey, setShowExpectedByKey] = useState<Record<string, boolean>>({});
  const [showResults, setShowResults] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const threadEndRef = useRef<HTMLDivElement>(null);

  const activeSession: InterviewSession | undefined =
    sessions.find((s) => s._id === selectedSessionId) || sessions[0];

  const activeQuestion = activeSession?.questions?.[activeQuestionIdx];
  const expectedKey = activeSession && activeQuestion ? `${activeSession._id}:${activeQuestion.id}` : '';
  const showExpected = expectedKey ? (showExpectedByKey[expectedKey] ?? true) : true;

  const sessionStats = useMemo(() => {
    if (!activeSession) {
      return { answeredCount: 0, total: 0, avgScore: 0, strengths: [] as string[], improvements: [] as string[] };
    }
    const total = activeSession.questions.length;
    const answered = activeSession.questions.filter((q) => q.userAnswers.length > 0);
    const scores = answered.map((q) => q.userAnswers[q.userAnswers.length - 1]?.score ?? 0);
    const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const strengths = Array.from(
      new Set(answered.flatMap((q) => q.userAnswers[q.userAnswers.length - 1]?.strengths || []))
    ).slice(0, 4);
    const improvements = Array.from(
      new Set(answered.flatMap((q) => q.userAnswers[q.userAnswers.length - 1]?.improvements || []))
    ).slice(0, 4);
    return { answeredCount: answered.length, total, avgScore, strengths, improvements };
  }, [activeSession]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim() || !company.trim()) return;
    setFormError(null);

    try {
      const created = await generateMutation.mutateAsync({
        jobTitle: jobTitle.trim(),
        company: company.trim(),
        description: description.trim() || undefined,
      });
      if (created?._id) {
        setSelectedSessionId(created._id);
      }
      setActiveQuestionIdx(0);
      setJobTitle('');
      setCompany('');
      setDescription('');
    } catch (err: any) {
      setFormError(
        err?.response?.data?.error?.message || 'Could not generate interview questions.'
      );
    }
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
    window.setTimeout(() => {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 120);
  };

  const handleDeleteSession = async (sessionId: string) => {
    await deleteMutation.mutateAsync(sessionId);
    if (selectedSessionId === sessionId) {
      setSelectedSessionId(null);
      setActiveQuestionIdx(0);
    }
  };

  return (
    <PageTransition className="space-y-6">
      <div className="border-b border-[var(--border-subtle)] pb-5">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--primary)]">
          Interview Prep
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-main)]">
          Mock Interviews & Expected Answers
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Generate tailored technical, system-design, and behavioral questions with model answers and optional practice evaluation.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Setup & Session History */}
        <div className="space-y-5 lg:col-span-4">
          <form onSubmit={handleGenerate} className="card-surface space-y-3.5 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-main)]">
              <Plus size={15} className="text-[var(--primary)]" />
              <span>Generate Question Set</span>
            </div>

            {formError && (
              <div className="flex items-center gap-2 rounded-md border border-[var(--danger)]/40 bg-[var(--danger-light)] px-3 py-2 text-xs text-[var(--danger)]">
                <AlertCircle size={14} className="shrink-0" />
                <span>{formError}</span>
              </div>
            )}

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
                Focus / Tech Stack (Optional)
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="React, Node.js, system design, product strategy..."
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
              <span>{generateMutation.isPending ? 'Generating...' : 'Generate 7 Questions'}</span>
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
                    <div
                      key={s._id}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 transition-colors ${
                        selected
                          ? 'border-[var(--primary)] bg-[var(--primary-light)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-app)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSessionId(s._id);
                          setActiveQuestionIdx(0);
                        }}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="truncate text-xs font-semibold text-[var(--text-main)]">
                          {s.jobTitle}
                        </div>
                        <div className="truncate text-[11px] text-[var(--text-muted)]">
                          {s.company} · {s.questions.length} questions
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSession(s._id)}
                        aria-label={`Delete ${s.jobTitle} session`}
                        className="rounded p-1 text-[var(--text-subtle)] hover:text-[var(--danger)]"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-3 text-xs text-[var(--text-subtle)]">
                No sessions yet. Generate your first question set above.
              </p>
            )}
          </div>
        </div>

        {/* Right: Questions, Expected Answers & Optional Practice */}
        <div className="lg:col-span-8">
          {activeSession && activeQuestion ? (
            <div className="card-surface flex flex-col p-6">
              {/* Question Tabs & Progress */}
              <div className="space-y-3 border-b border-[var(--border-subtle)] pb-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-[var(--primary)]">
                      {activeSession.company} · {activeSession.jobTitle}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-[var(--text-muted)]">
                      <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--text-main)]">
                        {activeQuestion.type}
                      </span>
                      <span>
                        Question {activeQuestionIdx + 1} of {activeSession.questions.length}
                      </span>
                      <span>·</span>
                      <span>
                        {sessionStats.answeredCount}/{sessionStats.total} answered
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {sessionStats.answeredCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowResults((prev) => !prev)}
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                          showResults
                            ? 'border-[var(--primary)] bg-[var(--primary-light)] text-[var(--primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-app)] text-[var(--text-main)] hover:border-[var(--primary)]'
                        }`}
                      >
                        <BarChart3 size={12} />
                        <span>{showResults ? 'Back to Questions' : 'Results Summary'}</span>
                      </button>
                    )}
                    {activeSession.questions.map((q, idx) => {
                      const isDone = q.userAnswers.length > 0;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => {
                            setShowResults(false);
                            setActiveQuestionIdx(idx);
                          }}
                          className={`rounded-md border px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                            !showResults && idx === activeQuestionIdx
                              ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)]'
                              : isDone
                              ? 'border-[var(--success)]/40 bg-[var(--success-light)] text-[var(--success)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-app)] text-[var(--text-muted)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          Q{idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Animated Interview Completion Progress Bar */}
                <div className="h-1.5 overflow-hidden rounded-full bg-[var(--border-subtle)]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${
                        sessionStats.total > 0
                          ? Math.max(8, Math.round((sessionStats.answeredCount / sessionStats.total) * 100))
                          : 0
                      }%`,
                    }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--success)]"
                  />
                </div>
              </div>

              <AnimatePresence mode="wait">
                {showResults && sessionStats.answeredCount > 0 ? (
                  <motion.div
                    key="results-summary"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="my-5 space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-5">
                      <div>
                        <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--primary)]">
                          Session Results
                        </div>
                        <h3 className="mt-1 text-lg font-semibold text-[var(--text-main)]">
                          {sessionStats.answeredCount} of {sessionStats.total} Questions Evaluated
                        </h3>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                          Average score across your submitted text responses in this session.
                        </p>
                      </div>
                      <ReadinessGauge value={sessionStats.avgScore} size={74} strokeWidth={6} label="Avg" />
                    </div>

                    <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4">
                      <div className="text-xs font-semibold text-[var(--text-main)]">
                        Per-Question Score Breakdown
                      </div>
                      {activeSession.questions.map((q, idx) => {
                        const latest = q.userAnswers[q.userAnswers.length - 1];
                        return (
                          <div key={q.id} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="truncate pr-3 text-[var(--text-muted)]">
                                Q{idx + 1}: {q.question}
                              </span>
                              <span className="shrink-0 font-mono font-semibold text-[var(--text-main)]">
                                {latest ? `${latest.score}/100` : 'Pending'}
                              </span>
                            </div>
                            <div className="h-1.5 overflow-hidden rounded-full bg-[var(--border-subtle)]">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${latest ? latest.score : 0}%` }}
                                transition={{ duration: 0.5, delay: idx * 0.04 }}
                                className="h-full rounded-full"
                                style={{
                                  backgroundColor:
                                    !latest
                                      ? 'transparent'
                                      : latest.score >= 75
                                      ? 'var(--success)'
                                      : latest.score >= 50
                                      ? 'var(--warning)'
                                      : 'var(--danger)',
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4">
                        <div className="mb-2 text-xs font-semibold text-[var(--success)]">
                          Key Strengths Observed
                        </div>
                        <ul className="space-y-1.5 text-xs text-[var(--text-muted)]">
                          {sessionStats.strengths.map((s, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <CheckCircle2 size={12} className="mt-0.5 shrink-0 text-[var(--success)]" />
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4">
                        <div className="mb-2 text-xs font-semibold text-[var(--warning)]">
                          Priority Improvements
                        </div>
                        <ul className="space-y-1.5 text-xs text-[var(--text-muted)]">
                          {sessionStats.improvements.map((imp, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <AlertTriangle size={12} className="mt-0.5 shrink-0 text-[var(--warning)]" />
                              <span>{imp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                <motion.div
                  key={`${activeSession._id}-${activeQuestion.id}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="my-5 space-y-4"
                >
                  {/* Expected Question */}
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4">
                    <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--primary)]">
                      Expected Interview Question
                    </div>
                    <p className="text-sm font-medium leading-relaxed text-[var(--text-main)]">
                      {activeQuestion.question}
                    </p>
                    {activeQuestion.context && (
                      <p className="mt-2 text-xs text-[var(--text-muted)]">
                        What interviewers look for: {activeQuestion.context}
                      </p>
                    )}
                  </div>

                  {/* Appropriate Expected Answer */}
                  {activeQuestion.expectedAnswer && (
                    <div className="rounded-lg border border-[var(--success)]/30 bg-[var(--bg-surface)] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--success)]">
                          <BookOpen size={13} />
                          Appropriate Model Answer
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setShowExpectedByKey((prev) => ({
                              ...prev,
                              [expectedKey]: !showExpected,
                            }))
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-main)]"
                        >
                          {showExpected ? <EyeOff size={12} /> : <Eye size={12} />}
                          <span>{showExpected ? 'Hide Answer' : 'Show Answer'}</span>
                        </button>
                      </div>

                      <AnimatePresence initial={false}>
                        {showExpected && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-3 space-y-3">
                              <p className="whitespace-pre-line text-xs leading-relaxed text-[var(--text-main)]">
                                {activeQuestion.expectedAnswer}
                              </p>

                              {activeQuestion.keyPoints && activeQuestion.keyPoints.length > 0 && (
                                <div className="border-t border-[var(--border-subtle)] pt-3">
                                  <div className="mb-1.5 text-[11px] font-semibold text-[var(--text-muted)]">
                                    Key Talking Points
                                  </div>
                                  <ul className="space-y-1">
                                    {activeQuestion.keyPoints.map((kp, idx) => (
                                      <li
                                        key={idx}
                                        className="flex items-start gap-1.5 text-xs text-[var(--text-muted)]"
                                      >
                                        <CheckCircle2
                                          size={12}
                                          className="mt-0.5 shrink-0 text-[var(--success)]"
                                        />
                                        <span>{kp}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* Candidate Practice Answers + Evaluations */}
                  {activeQuestion.userAnswers.map((ans, idx) => (
                    <div key={idx} className="space-y-3">
                      <div className="ml-6 rounded-lg border border-[var(--primary)]/30 bg-[var(--primary-light)] p-4">
                        <div className="mb-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--primary)]">
                          Your Practice Response
                        </div>
                        <p className="whitespace-pre-line text-xs leading-relaxed text-[var(--text-main)]">
                          {ans.answer}
                        </p>
                      </div>

                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[var(--text-main)]">
                            Evaluation Summary
                          </span>
                          <span
                            className={`rounded border px-2 py-0.5 font-mono text-xs font-semibold ${
                              ans.score >= 75
                                ? 'border-[var(--success)]/35 bg-[var(--success-light)] text-[var(--success)]'
                                : ans.score >= 50
                                ? 'border-[var(--warning)]/35 bg-[var(--warning-light)] text-[var(--warning)]'
                                : 'border-[var(--danger)]/35 bg-[var(--danger-light)] text-[var(--danger)]'
                            }`}
                          >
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

                  {evaluateMutation.isPending && (
                    <div className="flex items-center gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-4 py-3 text-xs text-[var(--text-muted)]">
                      <span className="flex items-center gap-1">
                        {[0, 1, 2].map((dot) => (
                          <motion.span
                            key={dot}
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 1, repeat: Infinity, delay: dot * 0.2 }}
                            className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]"
                          />
                        ))}
                      </span>
                      <span>AI interviewer is evaluating your response...</span>
                    </div>
                  )}
                  <div ref={threadEndRef} />
                </motion.div>
                )}
              </AnimatePresence>

              {/* Optional Text Practice Composer */}
              <form
                onSubmit={handleSubmitAnswer}
                className="mt-auto space-y-3 border-t border-[var(--border-subtle)] pt-4"
              >
                <div className="text-xs font-medium text-[var(--text-muted)]">
                  Want feedback on your own answer? (Optional)
                </div>
                <textarea
                  rows={3}
                  required
                  value={answerDraft}
                  onChange={(e) => setAnswerDraft(e.target.value)}
                  placeholder="Write your own answer here to compare and get a score..."
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3 text-base text-[var(--text-main)] outline-none placeholder:text-[var(--text-subtle)] focus:border-[var(--primary)] sm:text-sm"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={evaluateMutation.isPending}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-60 sm:min-h-0 sm:w-auto"
                  >
                    {evaluateMutation.isPending ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Send size={14} />
                    )}
                    <span>
                      {evaluateMutation.isPending ? 'Evaluating...' : 'Check My Answer'}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="card-surface flex flex-col items-center justify-center border-dashed py-16 text-center">
              <MessageSquare size={26} className="text-[var(--text-subtle)]" />
              <h2 className="mt-3 text-base font-semibold text-[var(--text-main)]">
                Generate Interview Questions & Answers
              </h2>
              <p className="mt-1 max-w-sm text-xs text-[var(--text-muted)]">
                Enter your target role and company on the left to get 7 expected interview questions along with appropriate model answers.
              </p>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
};
