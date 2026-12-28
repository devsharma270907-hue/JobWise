import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Briefcase,
  CalendarCheck2,
  CheckCircle2,
  Compass,
  FileText,
  Layers,
  MessageSquare,
  Sparkles,
  TrendingUp,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';
import { useApplications } from '../../lib/api/applications';
import { useJobs } from '../../lib/api/jobs';
import { useResumes } from '../../lib/api/resumes';
import { useInterviewSessions } from '../../lib/api/interviewPrep';
import {
  AnimatedNumber,
  PageTransition,
  ReadinessGauge,
  SkeletonBlock,
  SpotlightCard,
} from '../../components/ui/MotionPrimitives';

const POP_SPRING = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 26,
  mass: 0.85,
};
import { CompanyAvatar } from '../../components/ui/CompanyAvatar';

const STAGE_STYLE: Record<string, { label: string; color: string }> = {
  applied: { label: 'Applied', color: '#38BDF8' },
  saved: { label: 'Under Review', color: '#92939B' },
  interviewing: { label: 'Interview', color: '#FF7043' },
  offer: { label: 'Selected', color: '#22C55E' },
  rejected: { label: 'Rejected', color: '#EF4444' },
};

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  const { data: appData, isLoading: appsLoading } = useApplications();

  const popIn = (delay: number) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, scale: 0.94, y: 14 },
          animate: { opacity: 1, scale: 1, y: 0 },
          transition: { ...POP_SPRING, delay },
        };
  const { data: jobsResponse, isLoading: jobsLoading } = useJobs({ limit: 4 });
  const { data: resumes = [], isLoading: resumesLoading } = useResumes();
  const { data: interviewSessions = [] } = useInterviewSessions();

  const [hoveredStage, setHoveredStage] = useState<string | null>(null);
  const [readinessOpen, setReadinessOpen] = useState(false);

  const applications = appData?.data || [];
  const counts = appData?.countsByStatus || {
    saved: 0,
    applied: 0,
    interviewing: 0,
    offer: 0,
    rejected: 0,
    withdrawn: 0,
  };

  const totalApplications =
    (counts.saved || 0) +
    (counts.applied || 0) +
    (counts.interviewing || 0) +
    (counts.offer || 0) +
    (counts.rejected || 0);

  const submittedApplications =
    (counts.applied || 0) + (counts.interviewing || 0) + (counts.offer || 0);
  const interviewsScheduled = counts.interviewing || 0;
  const activeResume = resumes[0];
  const resumeScore = activeResume?.score?.overall || 0;
  const skillsCount = user?.skills?.length || 0;
  const completedEvaluations = interviewSessions.reduce(
    (sum, s) => sum + s.questions.filter((q) => q.userAnswers.length > 0).length,
    0
  );

  const profileChecks = [
    Boolean(user?.name),
    Boolean(user?.email),
    skillsCount > 0,
    (user?.targetRoles?.length || 0) > 0,
    (user?.targetLocations?.length || 0) > 0,
    resumes.length > 0,
  ];
  const profileCompletion = Math.round(
    (profileChecks.filter(Boolean).length / profileChecks.length) * 100
  );

  // Career Readiness derived from real user progress
  const readinessComponents = [
    profileCompletion >= 80 ? 25 : Math.round((profileCompletion / 100) * 25),
    activeResume ? Math.round((resumeScore / 100) * 30) : 0,
    skillsCount >= 5 ? 20 : Math.round((skillsCount / 5) * 20),
    submittedApplications > 0 ? 15 : 0,
    completedEvaluations > 0 ? 10 : 0,
  ];
  const careerReadiness = Math.min(
    100,
    readinessComponents.reduce((a, b) => a + b, 0)
  );

  const readinessBreakdown = [
    {
      label: 'Profile Completion',
      earned: readinessComponents[0],
      max: 25,
      detail: `${profileCompletion}% profile fields complete`,
      color: '#FF7043',
      to: '/profile',
    },
    {
      label: 'Resume ATS Audit',
      earned: readinessComponents[1],
      max: 30,
      detail: activeResume ? `${resumeScore}/100 ATS score` : 'No resume uploaded yet',
      color: '#22C55E',
      to: '/resume',
    },
    {
      label: 'Verified Skills',
      earned: readinessComponents[2],
      max: 20,
      detail: `${skillsCount} skills indexed (5+ for full score)`,
      color: '#38BDF8',
      to: '/skill-gaps',
    },
    {
      label: 'Active Applications',
      earned: readinessComponents[3],
      max: 15,
      detail: `${submittedApplications} submitted applications`,
      color: '#A855F7',
      to: '/applications',
    },
    {
      label: 'Mock Interview Practice',
      earned: readinessComponents[4],
      max: 10,
      detail: `${completedEvaluations} evaluated answers`,
      color: '#F59E0B',
      to: '/interview-prep',
    },
  ];

  const nextSteps = [
    !activeResume && {
      title: 'Upload your resume for ATS audit',
      action: 'Go to Resume Analysis',
      to: '/resume',
    },
    (user?.targetRoles?.length || 0) === 0 && {
      title: 'Add target roles to sharpen job matching',
      action: 'Complete Profile',
      to: '/profile',
    },
    submittedApplications === 0 && {
      title: 'Apply to your first matched role',
      action: 'Find Jobs',
      to: '/jobs',
    },
    completedEvaluations === 0 && {
      title: 'Run a mock interview practice session',
      action: 'Open Mock Interviews',
      to: '/interview-prep',
    },
  ].filter(Boolean) as Array<{ title: string; action: string; to: string }>;

  const progressStages = [
    { label: 'Applied', count: counts.applied || 0, color: '#38BDF8' },
    { label: 'Under Review', count: counts.saved || 0, color: '#92939B' },
    { label: 'Interview', count: counts.interviewing || 0, color: '#FF7043' },
    { label: 'Selected', count: counts.offer || 0, color: '#22C55E' },
    { label: 'Rejected', count: counts.rejected || 0, color: '#EF4444' },
  ];
  const maxStageCount = Math.max(1, ...progressStages.map((s) => s.count));

  const recommendedJobs = (jobsResponse?.data || []).slice(0, 4);
  const recentActivity = applications.slice(0, 5);
  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <PageTransition className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <motion.button
            {...popIn(0.03)}
            type="button"
            onClick={() => setReadinessOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--primary)]/50 hover:text-[var(--text-main)]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
            <span>Career Readiness: {careerReadiness}%</span>
            <span className="text-[10px] text-[var(--primary)]">Inspect</span>
          </motion.button>
          <motion.h1
            {...popIn(0.07)}
            className="mt-2.5 text-2xl font-semibold tracking-tight text-[var(--text-main)] sm:text-3xl"
          >
            Good to see you, {firstName}
          </motion.h1>
          <motion.p {...popIn(0.1)} className="mt-1 text-sm text-[var(--text-muted)]">
            {totalApplications > 0
              ? `You are tracking ${totalApplications} applications across your active search.`
              : 'Your workspace is fresh. Browse available openings or upload your resume to unlock personalized match scores.'}
          </motion.p>
        </div>

        <motion.div {...popIn(0.12)} className="flex flex-wrap items-center gap-2.5">
          <motion.button
            whileHover={prefersReduced ? undefined : { y: -1 }}
            whileTap={prefersReduced ? undefined : { scale: 0.98 }}
            type="button"
            onClick={() => navigate('/resume')}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--border-strong)]"
          >
            <FileText size={14} className="text-[var(--text-muted)]" />
            <span>{activeResume ? 'Update Resume' : 'Upload Resume'}</span>
          </motion.button>
          <motion.button
            whileHover={prefersReduced ? undefined : { y: -1 }}
            whileTap={prefersReduced ? undefined : { scale: 0.98 }}
            type="button"
            onClick={() => navigate('/jobs')}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)]"
          >
            <Briefcase size={14} />
            <span>Find Jobs</span>
          </motion.button>
        </motion.div>
      </div>

      {/* KPI Grid */}
      {appsLoading || resumesLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <motion.div {...popIn(0.14)}>
            <SpotlightCard
              onClick={() => navigate('/profile')}
              className="group p-3.5 sm:p-5"
            >
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#FF7043] to-transparent" />
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-[var(--text-muted)] sm:text-xs">
                <span className="truncate">Profile Completion</span>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] text-[var(--primary)] transition-transform duration-200 group-hover:scale-110 sm:h-7 sm:w-7">
                  <UserCheck size={14} />
                </span>
              </div>
              <div className="mt-2.5 text-2xl font-semibold tracking-tight text-[var(--text-main)] sm:mt-3 sm:text-3xl">
                <AnimatedNumber value={profileCompletion} suffix="%" />
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--border-subtle)]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${profileCompletion}%` }}
                  transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-[var(--primary)]"
                />
              </div>
            </SpotlightCard>
          </motion.div>

          <motion.div {...popIn(0.18)}>
            <SpotlightCard
              onClick={() => navigate('/resume')}
              className="group p-3.5 sm:p-5"
            >
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#22C55E] to-transparent" />
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-[var(--text-muted)] sm:text-xs">
                <span className="truncate">Resume ATS Score</span>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] text-[#22C55E] transition-transform duration-200 group-hover:scale-110 sm:h-7 sm:w-7">
                  <FileText size={14} />
                </span>
              </div>
              <div className="mt-2.5 text-2xl font-semibold tracking-tight text-[var(--text-main)] sm:mt-3 sm:text-3xl">
                {activeResume ? <AnimatedNumber value={resumeScore} suffix="/100" /> : '—'}
              </div>
              <p className="mt-2 truncate text-[11px] text-[var(--text-muted)] sm:mt-2.5 sm:text-xs">
                {activeResume ? activeResume.fileName : 'Upload PDF or DOCX'}
              </p>
            </SpotlightCard>
          </motion.div>

          <motion.div {...popIn(0.22)}>
            <SpotlightCard
              onClick={() => navigate('/applications')}
              className="group p-3.5 sm:p-5"
            >
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#38BDF8] to-transparent" />
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-[var(--text-muted)] sm:text-xs">
                <span className="truncate">Total Applications</span>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] text-[#38BDF8] transition-transform duration-200 group-hover:scale-110 sm:h-7 sm:w-7">
                  <TrendingUp size={14} />
                </span>
              </div>
              <div className="mt-2.5 text-2xl font-semibold tracking-tight text-[var(--text-main)] sm:mt-3 sm:text-3xl">
                <AnimatedNumber value={totalApplications} />
              </div>
              <p className="mt-2 truncate text-[11px] text-[var(--text-muted)] sm:mt-2.5 sm:text-xs">
                {counts.applied || 0} applied · {counts.offer || 0} selected
              </p>
            </SpotlightCard>
          </motion.div>

          <motion.div {...popIn(0.26)}>
            <SpotlightCard
              onClick={() => navigate('/applications')}
              className="group p-3.5 sm:p-5"
            >
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#F59E0B] to-transparent" />
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-[var(--text-muted)] sm:text-xs">
                <span className="truncate">Interviews</span>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] text-[#F59E0B] transition-transform duration-200 group-hover:scale-110 sm:h-7 sm:w-7">
                  <CalendarCheck2 size={14} />
                </span>
              </div>
              <div className="mt-2.5 text-2xl font-semibold tracking-tight text-[var(--text-main)] sm:mt-3 sm:text-3xl">
                <AnimatedNumber value={interviewsScheduled} />
              </div>
              <p className="mt-2 truncate text-[11px] text-[var(--text-muted)] sm:mt-2.5 sm:text-xs">
                {interviewsScheduled > 0 ? 'Practice in Mock Interviews' : 'No active loops yet'}
              </p>
            </SpotlightCard>
          </motion.div>
        </div>
      )}

      {/* Middle Row: Interactive Application Progress + Activity Timeline */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <motion.div {...popIn(0.3)} className="card-surface p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                Application Progress
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Hover a stage to inspect pipeline conversion
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/applications')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:underline"
            >
              <span>Open board</span>
              <ArrowRight size={13} />
            </button>
          </div>

          <div className="mt-7 grid grid-cols-5 items-end gap-3 pt-4">
            {progressStages.map((stage, idx) => {
              const heightPct =
                stage.count === 0 ? 8 : Math.max(18, Math.round((stage.count / maxStageCount) * 100));
              const sharePct =
                totalApplications > 0 ? Math.round((stage.count / totalApplications) * 100) : 0;
              const isHovered = hoveredStage === stage.label;

              return (
                <div
                  key={stage.label}
                  onClick={() => setHoveredStage(isHovered ? null : stage.label)}
                  onMouseEnter={() => setHoveredStage(stage.label)}
                  onMouseLeave={() => setHoveredStage(null)}
                  className="relative flex cursor-pointer flex-col items-center gap-2 sm:gap-2.5"
                >
                  <AnimatePresence>
                    {isHovered && (
                      <motion.div
                        initial={{ opacity: 0, y: 4, scale: 0.94 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.94 }}
                        transition={{ duration: 0.14 }}
                        className="absolute -top-9 z-10 whitespace-nowrap rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-[10px] font-medium text-[var(--text-main)] shadow-lg"
                      >
                        {stage.count} ({sharePct}%)
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <motion.span
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.36 + idx * 0.05 }}
                    className="font-mono text-xs font-semibold tabular-nums text-[var(--text-main)]"
                  >
                    {stage.count}
                  </motion.span>

                  <div
                    className={`flex h-36 w-full items-end justify-center rounded-md border bg-[var(--bg-app)] p-2 transition-colors duration-200 ${
                      isHovered ? 'border-[var(--primary)]/45' : 'border-[var(--border-subtle)]'
                    }`}
                  >
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${heightPct}%` }}
                      transition={{
                        duration: 0.58,
                        delay: 0.32 + idx * 0.05,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="w-full max-w-[38px] rounded-sm transition-transform duration-200"
                      style={{
                        transform: isHovered ? 'scaleY(1.03)' : 'scaleY(1)',
                        transformOrigin: 'bottom',
                        background:
                          stage.count === 0
                            ? 'var(--border-subtle)'
                            : `linear-gradient(180deg, ${stage.color} 0%, ${stage.color}66 100%)`,
                      }}
                    />
                  </div>

                  <motion.span
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3, delay: 0.38 + idx * 0.05 }}
                    className={`text-center text-[11px] font-medium transition-colors ${
                      isHovered ? 'text-[var(--text-main)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {stage.label}
                  </motion.span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Activity Timeline */}
        <motion.div {...popIn(0.34)} className="card-surface flex flex-col p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">Recent Activity</h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Application lifecycle timeline
              </p>
            </div>
          </div>

          {recentActivity.length > 0 ? (
            <div className="relative mt-5 space-y-4 pl-5 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-px before:bg-[var(--border-subtle)]">
              {recentActivity.map((app, idx) => {
                const meta = STAGE_STYLE[app.status] || { label: app.status, color: '#92939B' };
                return (
                  <motion.div
                    key={app._id}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: 0.36 + idx * 0.05,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={prefersReduced ? undefined : { x: 2, y: -1 }}
                    onClick={() => navigate('/applications')}
                    className="group relative flex cursor-pointer items-center justify-between gap-3 rounded-lg p-1.5 transition-colors hover:bg-[var(--bg-app)]"
                  >
                    <motion.span
                      initial={prefersReduced ? { scale: 1 } : { scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.25, delay: 0.38 + idx * 0.05 }}
                      className="absolute -left-[17px] h-2.5 w-2.5 rounded-full ring-4 ring-[var(--bg-surface-card)]"
                      style={{ backgroundColor: meta.color }}
                    />
                    <div className="flex min-w-0 items-center gap-2.5">
                      <CompanyAvatar company={app.company} size="sm" />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-[var(--text-main)] transition-colors group-hover:text-[var(--primary)]">
                          {app.jobTitle}
                        </div>
                        <div className="truncate text-[11px] text-[var(--text-muted)]">
                          {app.company}
                        </div>
                      </div>
                    </div>
                    <motion.span
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.25, delay: 0.4 + idx * 0.05 }}
                      className="shrink-0 rounded border px-2 py-0.5 text-[10px] font-medium"
                      style={{
                        color: meta.color,
                        borderColor: `${meta.color}44`,
                        backgroundColor: `${meta.color}14`,
                      }}
                    >
                      {meta.label}
                    </motion.span>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--bg-app)] px-4 py-8 text-center">
              <CheckCircle2 size={22} className="text-[var(--text-subtle)]" />
              <p className="mt-2.5 text-xs font-medium text-[var(--text-main)]">
                No recent activity yet
              </p>
              <p className="mt-1 max-w-xs text-[11px] text-[var(--text-muted)]">
                Apply to a role or save an opening from Find Jobs to start your activity timeline.
              </p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Career Progress Overview */}
      <motion.div {...popIn(0.38)} className="card-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Compass size={16} className="text-[var(--primary)]" />
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                Career Progress Overview
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Live readiness indicators computed from your resume, skills, applications, and interview practice
            </p>
          </div>
          <button
            type="button"
            onClick={() => setReadinessOpen(true)}
            className="flex items-center gap-3 rounded-lg p-1 text-left transition-colors hover:bg-[var(--bg-app)]"
          >
            <div className="text-right">
              <div className="text-xs font-medium text-[var(--text-main)]">Overall Readiness</div>
              <div className="text-[11px] text-[var(--primary)]">Click for breakdown</div>
            </div>
            <ReadinessGauge value={careerReadiness} size={62} strokeWidth={5} />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Resume Score</span>
              <FileText size={14} className="text-[var(--primary)]" />
            </div>
            <div className="mt-2 font-mono text-xl font-semibold text-[var(--text-main)]">
              {activeResume ? `${resumeScore}/100` : 'Not uploaded'}
            </div>
            <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[var(--border-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--primary)] transition-all duration-500"
                style={{ width: `${activeResume ? resumeScore : 0}%` }}
              />
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Skills Recorded</span>
              <Layers size={14} className="text-[#38BDF8]" />
            </div>
            <div className="mt-2 font-mono text-xl font-semibold text-[var(--text-main)]">
              {skillsCount}
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
              {skillsCount > 0 ? 'Indexed for job matching' : 'Add skills in Profile or Resume'}
            </p>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Applications Submitted</span>
              <Briefcase size={14} className="text-[#22C55E]" />
            </div>
            <div className="mt-2 font-mono text-xl font-semibold text-[var(--text-main)]">
              {submittedApplications}
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
              {counts.saved || 0} saved under review
            </p>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Mock Interviews</span>
              <MessageSquare size={14} className="text-[#F59E0B]" />
            </div>
            <div className="mt-2 font-mono text-xl font-semibold text-[var(--text-main)]">
              {completedEvaluations} answered
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
              Across {interviewSessions.length} practice {interviewSessions.length === 1 ? 'session' : 'sessions'}
            </p>
          </div>
        </div>

        {nextSteps.length > 0 && (
          <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
            <div className="mb-2.5 text-xs font-semibold text-[var(--text-main)]">
              Recommended Next Steps
            </div>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {nextSteps.slice(0, 2).map((step) => (
                <button
                  key={step.title}
                  type="button"
                  onClick={() => navigate(step.to)}
                  className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3.5 py-2.5 text-left text-xs transition-colors hover:border-[var(--primary)]/50"
                >
                  <span className="text-[var(--text-main)]">{step.title}</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[var(--primary)]">
                    {step.action}
                    <ArrowRight size={12} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>

      {/* Recommended Jobs */}
      <motion.div {...popIn(0.42)} className="card-surface p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-main)]">Recommended Jobs</h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Curated openings matched against your profile and skills
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/jobs')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:underline"
          >
            <span>Explore all jobs</span>
            <ArrowRight size={13} />
          </button>
        </div>

        {jobsLoading ? (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <SkeletonBlock className="h-32" />
            <SkeletonBlock className="h-32" />
          </div>
        ) : recommendedJobs.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {recommendedJobs.map(({ job, match }) => (
              <motion.div
                key={job._id}
                whileHover={{ y: -2 }}
                onClick={() => navigate(`/jobs/${job._id}`, { state: { job, match } })}
                className="flex cursor-pointer flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <CompanyAvatar company={job.company} />
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-[var(--text-main)]">
                        {job.title}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                        {job.company} · {job.location}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded border border-[var(--primary)]/30 bg-[var(--primary-light)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--primary)]">
                    {match?.fitScore ?? 85}% match
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--text-muted)]">
                  <span>{job.salaryRange || 'Competitive'}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {job.skills.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="mt-5 flex flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--bg-app)] py-10 text-center">
            <Sparkles size={22} className="text-[var(--text-subtle)]" />
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              No job listings available right now. Check back shortly.
            </p>
          </div>
        )}
      </motion.div>

      {/* Career Readiness Breakdown Modal */}
      <AnimatePresence>
        {readinessOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setReadinessOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-card)] p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                <div className="flex items-center gap-3">
                  <ReadinessGauge value={careerReadiness} size={56} strokeWidth={5} />
                  <div>
                    <h2 className="text-base font-semibold text-[var(--text-main)]">
                      Career Readiness Breakdown
                    </h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      Weighted score across your profile, resume, skills, applications, and mock interviews.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setReadinessOpen(false)}
                  aria-label="Close readiness breakdown"
                  className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-main)]"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="mt-4 space-y-3.5">
                {readinessBreakdown.map((item, idx) => {
                  const pct = Math.round((item.earned / item.max) * 100);
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setReadinessOpen(false);
                        navigate(item.to);
                      }}
                      className="block w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3 text-left transition-colors hover:border-[var(--primary)]/45"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[var(--text-main)]">{item.label}</span>
                        <span className="font-mono font-semibold text-[var(--text-main)]">
                          {item.earned} / {item.max} pts
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--border-subtle)]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.55, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                      </div>
                      <div className="mt-1.5 text-[11px] text-[var(--text-muted)]">{item.detail}</div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
};
