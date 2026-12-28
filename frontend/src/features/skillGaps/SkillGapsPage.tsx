import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, CheckCircle2, Plus, Target, TrendingUp } from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';
import { useSkillGaps } from '../../lib/api/skillGaps';
import { useUpdateProfile } from '../../lib/api/profile';
import { PageTransition, ReadinessGauge, SkeletonBlock, SpotlightCard } from '../../components/ui/MotionPrimitives';

export const SkillGapsPage: React.FC = () => {
  const { user } = useAuth();
  const { data: gapData, isLoading } = useSkillGaps();
  const updateProfile = useUpdateProfile();

  const [newSkill, setNewSkill] = useState('');
  const [completedRoadmap, setCompletedRoadmap] = useState<Record<string, boolean>>({});

  const currentSkills = useMemo(() => {
    const fromApi = gapData?.userSkills || [];
    const fromProfile = user?.skills || [];
    return Array.from(new Set([...fromProfile, ...fromApi]));
  }, [gapData, user]);

  const missingSkills = useMemo(() => gapData?.missingSkills || [], [gapData]);

  const requiredSkills = useMemo(() => {
    const set = new Set([
      ...currentSkills,
      ...missingSkills.map((m) => m.skill),
    ]);
    return Array.from(set);
  }, [currentSkills, missingSkills]);

  const coveragePercent = useMemo(() => {
    if (typeof gapData?.coveragePercent === 'number') return gapData.coveragePercent;
    if (requiredSkills.length === 0) return 0;
    return Math.round((currentSkills.length / requiredSkills.length) * 100);
  }, [gapData, currentSkills.length, requiredSkills.length]);

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSkill.trim();
    if (!clean) return;
    const next = Array.from(new Set([...currentSkills, clean]));
    await updateProfile.mutateAsync({ skills: next });
    setNewSkill('');
  };

  const handleAcquireMissing = async (skillName: string) => {
    const next = Array.from(new Set([...currentSkills, skillName]));
    await updateProfile.mutateAsync({ skills: next });
    setCompletedRoadmap((prev) => ({ ...prev, [skillName]: true }));
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--primary)]">
            Competency Matrix
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-main)]">
            Skill Development
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Compare your current skill set against target roles and close high-impact gaps.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2">
          <div className="text-right">
            <div className="text-[11px] text-[var(--text-muted)]">Role Coverage</div>
            <div className="text-xs font-medium text-[var(--text-main)]">Skill Match</div>
          </div>
          <ReadinessGauge value={coveragePercent} size={52} strokeWidth={5} />
        </div>
      </div>

      {/* Add Skill to Profile */}
      <form onSubmit={handleAddSkill} className="card-surface flex flex-wrap gap-3 p-4">
        <input
          type="text"
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          placeholder="Add a skill to your profile (e.g. TypeScript, Docker, System Design)..."
          className="min-w-[220px] flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3.5 py-2 text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-subtle)] focus:border-[var(--primary)]"
        />
        <button
          type="submit"
          disabled={updateProfile.isPending}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-60"
        >
          <Plus size={14} />
          <span>{updateProfile.isPending ? 'Saving...' : 'Add Skill'}</span>
        </button>
      </form>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <SkeletonBlock className="h-56" />
          <SkeletonBlock className="h-56" />
        </div>
      ) : (
        <>
          {/* Current vs Required Visual Comparison */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <SpotlightCard className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-[var(--success)]" />
                  <h2 className="text-base font-semibold text-[var(--text-main)]">
                    Current Skills ({currentSkills.length})
                  </h2>
                </div>
              </div>

              {currentSkills.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {currentSkills.map((skill) => (
                    <motion.span
                      layout
                      key={skill}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[var(--success)]/35 bg-[var(--success-light)] px-2.5 py-1 text-xs font-medium text-[var(--success)]"
                    >
                      <CheckCircle2 size={12} />
                      {skill}
                    </motion.span>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-xs text-[var(--text-muted)]">
                  No skills saved yet. Add skills above or upload your resume to auto-populate.
                </p>
              )}
            </SpotlightCard>

            <SpotlightCard className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Target size={16} className="text-[var(--primary)]" />
                  <h2 className="text-base font-semibold text-[var(--text-main)]">
                    Required by Target Roles ({requiredSkills.length})
                  </h2>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>Skill Match Progress</span>
                  <span className="font-mono font-semibold text-[var(--text-main)]">
                    {currentSkills.length} / {requiredSkills.length}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--border-subtle)]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, coveragePercent)}%` }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-[var(--primary)]"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {missingSkills.length > 0 ? (
                  missingSkills.map((m) => (
                    <span
                      key={m.skill}
                      className="rounded-md border border-[var(--warning)]/35 bg-[var(--warning-light)] px-2.5 py-1 text-xs font-medium text-[var(--warning)]"
                    >
                      Missing: {m.skill}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-[var(--text-muted)]">
                    Set target roles in Profile or apply to jobs to benchmark missing skills.
                  </p>
                )}
              </div>
            </SpotlightCard>
          </div>

          {/* Suggested Learning Roadmap */}
          <div className="card-surface p-6">
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-[var(--primary)]" />
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                Suggested Learning Roadmap
              </h2>
            </div>

            {missingSkills.length > 0 ? (
              <div className="relative mt-5 space-y-4 pl-7 before:absolute before:top-3 before:bottom-3 before:left-[11px] before:w-px before:bg-[var(--border-subtle)]">
                {missingSkills.map((gap, idx) => {
                  const done = completedRoadmap[gap.skill];
                  return (
                    <motion.div
                      key={gap.skill}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.3, delay: idx * 0.04 }}
                      className="relative flex flex-col justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4 transition-colors hover:border-[var(--border-strong)] sm:flex-row sm:items-center"
                    >
                      <span
                        className={`absolute top-5 -left-[25px] flex h-5 w-5 items-center justify-center rounded-full border font-mono text-[9px] font-semibold ${
                          done
                            ? 'border-[var(--success)] bg-[var(--success)] text-white'
                            : 'border-[var(--primary)]/50 bg-[var(--bg-surface)] text-[var(--primary)]'
                        }`}
                      >
                        {done ? '✓' : idx + 1}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[var(--text-main)]">
                            {gap.skill}
                          </span>
                          {gap.priority && (
                            <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-medium uppercase text-[var(--text-muted)]">
                              {gap.priority}
                            </span>
                          )}
                          {typeof gap.frequency === 'number' && gap.frequency > 0 && (
                            <span className="rounded bg-[var(--primary-light)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--primary)]">
                              {gap.frequency}% role demand
                            </span>
                          )}
                        </div>
                        {typeof gap.frequency === 'number' && gap.frequency > 0 && (
                          <div className="mt-2 h-1 w-full max-w-xs overflow-hidden rounded-full bg-[var(--border-subtle)]">
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: `${Math.min(100, gap.frequency)}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.55, delay: 0.1 + idx * 0.03 }}
                              className="h-full rounded-full bg-[var(--primary)]"
                            />
                          </div>
                        )}
                        <p className="mt-2 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                          <BookOpen size={12} className="shrink-0" />
                          {gap.resources?.[0]?.url ? (
                            <a
                              href={gap.resources[0].url}
                              target="_blank"
                              rel="noreferrer"
                              className="hover:text-[var(--primary)] hover:underline"
                            >
                              {gap.resources[0].title}
                            </a>
                          ) : (
                            <span>
                              {gap.resources?.[0]?.title ||
                                gap.impact ||
                                'Recommended for your target job matches'}
                            </span>
                          )}
                        </p>
                        {gap.impact && gap.resources?.[0]?.title && (
                          <p className="mt-1 text-[11px] text-[var(--text-subtle)]">
                            Project idea: {gap.impact}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={done || updateProfile.isPending}
                        onClick={() => handleAcquireMissing(gap.skill)}
                        className="shrink-0 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)] disabled:opacity-60"
                      >
                        {done ? 'Added to Profile' : 'Mark Acquired'}
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-3 text-xs text-[var(--text-muted)]">
                No pending skill gaps detected right now. Add target roles in your Profile to
                generate personalized recommendations.
              </p>
            )}
          </div>
        </>
      )}
    </PageTransition>
  );
};
