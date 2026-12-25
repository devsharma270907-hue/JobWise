import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CalendarCheck2,
  CheckCircle2,
  FileText,
  Sparkles,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';
import { useApplications } from '../../lib/api/applications';
import { useJobs } from '../../lib/api/jobs';
import { useResumes } from '../../lib/api/resumes';
import {
  AnimatedNumber,
  PageTransition,
  SkeletonBlock,
} from '../../components/ui/MotionPrimitives';
import { CompanyAvatar } from '../../components/ui/CompanyAvatar';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: appData, isLoading: appsLoading } = useApplications();
  const { data: jobsResponse, isLoading: jobsLoading } = useJobs({ limit: 4 });
  const { data: resumes = [], isLoading: resumesLoading } = useResumes();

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

  const interviewsScheduled = counts.interviewing || 0;
  const activeResume = resumes[0];
  const resumeScore = activeResume?.score?.overall || 0;

  // Calculate realistic profile completion from user & resume fields
  const profileChecks = [
    Boolean(user?.name),
    Boolean(user?.email),
    (user?.skills?.length || 0) > 0,
    (user?.targetRoles?.length || 0) > 0,
    (user?.targetLocations?.length || 0) > 0,
    resumes.length > 0,
  ];
  const profileCompletion = Math.round(
    (profileChecks.filter(Boolean).length / profileChecks.length) * 100
  );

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
      {/* Greeting Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--primary)]">
            Overview
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-main)] sm:text-3xl">
            Good to see you, {firstName}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {totalApplications > 0
              ? `You are tracking ${totalApplications} applications across your active search.`
              : 'Your workspace is fresh. Browse available openings or upload your resume to unlock personalized match scores.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/resume')}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--border-strong)]"
          >
            <FileText size={14} className="text-[var(--text-muted)]" />
            <span>{activeResume ? 'Update Resume' : 'Upload Resume'}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/jobs')}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)]"
          >
            <Briefcase size={14} />
            <span>Find Jobs</span>
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      {appsLoading || resumesLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SkeletonBlock className="h-28" />
          <SkeletonBlock className="h-28" />
          <SkeletonBlock className="h-28" />
          <SkeletonBlock className="h-28" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div
            onClick={() => navigate('/profile')}
            className="card-surface card-interactive p-5"
          >
            <div className="flex items-center justify-between text-xs font-medium text-[var(--text-muted)]">
              <span>Profile Completion</span>
              <UserCheck size={15} className="text-[var(--primary)]" />
            </div>
            <div className="mt-3 text-3xl font-semibold tracking-tight text-[var(--text-main)]">
              <AnimatedNumber value={profileCompletion} suffix="%" />
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--border-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--primary)] transition-all duration-500"
                style={{ width: `${profileCompletion}%` }}
              />
            </div>
          </div>

          <div
            onClick={() => navigate('/resume')}
            className="card-surface card-interactive p-5"
          >
            <div className="flex items-center justify-between text-xs font-medium text-[var(--text-muted)]">
              <span>Resume ATS Score</span>
              <FileText size={15} className="text-[var(--primary)]" />
            </div>
            <div className="mt-3 text-3xl font-semibold tracking-tight text-[var(--text-main)]">
              {activeResume ? <AnimatedNumber value={resumeScore} suffix="/100" /> : '—'}
            </div>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              {activeResume ? activeResume.fileName : 'Upload PDF or DOCX to audit'}
            </p>
          </div>

          <div
            onClick={() => navigate('/applications')}
            className="card-surface card-interactive p-5"
          >
            <div className="flex items-center justify-between text-xs font-medium text-[var(--text-muted)]">
              <span>Total Applications</span>
              <TrendingUp size={15} className="text-[var(--primary)]" />
            </div>
            <div className="mt-3 text-3xl font-semibold tracking-tight text-[var(--text-main)]">
              <AnimatedNumber value={totalApplications} />
            </div>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              {counts.applied || 0} applied · {counts.offer || 0} selected
            </p>
          </div>

          <div
            onClick={() => navigate('/applications')}
            className="card-surface card-interactive p-5"
          >
            <div className="flex items-center justify-between text-xs font-medium text-[var(--text-muted)]">
              <span>Interviews Scheduled</span>
              <CalendarCheck2 size={15} className="text-[var(--primary)]" />
            </div>
            <div className="mt-3 text-3xl font-semibold tracking-tight text-[var(--text-main)]">
              <AnimatedNumber value={interviewsScheduled} />
            </div>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              {interviewsScheduled > 0 ? 'Practice in Mock Interviews' : 'No active loops yet'}
            </p>
          </div>
        </div>
      )}

      {/* Middle Row: Application Progress Chart + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Application Progress Chart */}
        <div className="card-surface p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                Application Progress
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Distribution across pipeline stages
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
            {progressStages.map((stage) => {
              const heightPct =
                stage.count === 0 ? 8 : Math.max(16, Math.round((stage.count / maxStageCount) * 100));
              return (
                <div key={stage.label} className="flex flex-col items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold tabular-nums text-[var(--text-main)]">
                    {stage.count}
                  </span>
                  <div className="flex h-36 w-full items-end justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] p-2">
                    <div
                      className="w-full max-w-[38px] rounded-sm transition-all duration-500"
                      style={{
                        height: `${heightPct}%`,
                        backgroundColor: stage.count === 0 ? 'var(--border-subtle)' : stage.color,
                      }}
                    />
                  </div>
                  <span className="text-center text-[11px] font-medium text-[var(--text-muted)]">
                    {stage.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card-surface flex flex-col p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">Recent Activity</h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Latest application milestones
              </p>
            </div>
          </div>

          {recentActivity.length > 0 ? (
            <div className="mt-5 divide-y divide-[var(--border-subtle)]">
              {recentActivity.map((app) => (
                <div
                  key={app._id}
                  onClick={() => navigate('/applications')}
                  className="flex cursor-pointer items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 hover:opacity-90"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <CompanyAvatar company={app.company} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[var(--text-main)]">
                        {app.jobTitle}
                      </div>
                      <div className="truncate text-[11px] text-[var(--text-muted)]">
                        {app.company}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 py-0.5 text-[11px] font-medium capitalize text-[var(--text-muted)]">
                    {app.status === 'saved'
                      ? 'Under Review'
                      : app.status === 'interviewing'
                      ? 'Interview'
                      : app.status === 'offer'
                      ? 'Selected'
                      : app.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--bg-app)] px-4 py-8 text-center">
              <CheckCircle2 size={22} className="text-[var(--text-subtle)]" />
              <p className="mt-2.5 text-xs font-medium text-[var(--text-main)]">
                No recent activity yet
              </p>
              <p className="mt-1 max-w-xs text-[11px] text-[var(--text-muted)]">
                Apply to a role or save an opening from Find Jobs to start tracking progress.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Recommended Jobs */}
      <div className="card-surface p-6">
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
              <div
                key={job._id}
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
              </div>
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
      </div>
    </PageTransition>
  );
};
