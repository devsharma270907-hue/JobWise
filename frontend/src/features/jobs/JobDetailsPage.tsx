import React, { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  CheckCircle2,
  DollarSign,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  XCircle,
} from 'lucide-react';
import { useJobs, type EnrichedJobItem } from '../../lib/api/jobs';
import { useApplications, useCreateApplication } from '../../lib/api/applications';
import { useGenerateInterview } from '../../lib/api/interviewPrep';
import { PageTransition, ReadinessGauge, SkeletonBlock } from '../../components/ui/MotionPrimitives';
import { CompanyAvatar } from '../../components/ui/CompanyAvatar';

export const JobDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const stateItem = location.state as EnrichedJobItem | undefined;

  const { data: jobsResponse, isLoading } = useJobs({ limit: 50 });
  const { data: appData } = useApplications();
  const createAppMutation = useCreateApplication();
  const generateInterviewMutation = useGenerateInterview();
  const [notice, setNotice] = useState<string | null>(null);

  const item =
    stateItem || (jobsResponse?.data || []).find((j) => j.job._id === id);

  const existingApp = (appData?.data || []).find(
    (a) =>
      a.jobId === id ||
      (item &&
        a.company.toLowerCase() === item.job.company.toLowerCase() &&
        a.jobTitle.toLowerCase() === item.job.title.toLowerCase())
  );

  const handleAction = async (status: 'saved' | 'applied') => {
    if (!item) return;
    try {
      await createAppMutation.mutateAsync({
        jobTitle: item.job.title,
        company: item.job.company,
        location: item.job.location,
        status,
      });
      setNotice(
        status === 'applied'
          ? 'Marked as Applied and added to My Applications.'
          : 'Saved to My Applications.'
      );
    } catch {
      setNotice('This role is already in your applications.');
    }
  };

  const handlePrepInterview = async () => {
    if (!item) return;
    await generateInterviewMutation.mutateAsync({
      jobId: item.job._id,
      jobTitle: item.job.title,
      company: item.job.company,
      description: item.job.description,
    });
    navigate('/interview-prep');
  };

  if (isLoading && !item) {
    return (
      <PageTransition className="space-y-4">
        <SkeletonBlock className="h-10 w-40" />
        <SkeletonBlock className="h-64" />
      </PageTransition>
    );
  }

  if (!item) {
    return (
      <PageTransition className="card-surface p-10 text-center">
        <h1 className="text-lg font-semibold text-[var(--text-main)]">Job not found</h1>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          This listing may have expired or been removed.
        </p>
        <button
          type="button"
          onClick={() => navigate('/jobs')}
          className="mt-4 rounded-md bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-fg)]"
        >
          Back to Find Jobs
        </button>
      </PageTransition>
    );
  }

  const { job, match } = item;
  const fitScore = match?.fitScore ?? 85;
  const matchedSkills = match?.matchedSkills || [];
  const missingSkills = match?.missingSkills || [];

  return (
    <PageTransition className="space-y-6">
      <button
        type="button"
        onClick={() => navigate('/jobs')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-main)]"
      >
        <ArrowLeft size={14} />
        <span>Back to Find Jobs</span>
      </button>

      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="rounded-lg border border-[var(--primary)]/35 bg-[var(--primary-light)] px-4 py-2.5 text-xs font-medium text-[var(--primary)]"
          >
            {notice}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Card */}
      <div className="card-surface flex flex-col justify-between gap-6 p-6 md:flex-row md:items-center">
        <div className="flex items-start gap-4">
          <CompanyAvatar company={job.company} size="lg" />
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-semibold text-[var(--text-main)] sm:text-2xl">
                {job.title}
              </h1>
              <span className="rounded border border-[var(--primary)]/30 bg-[var(--primary-light)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--primary)]">
                {fitScore}% match
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
              <span className="font-medium text-[var(--text-main)]">{job.company}</span>
              <span className="inline-flex items-center gap-1">
                <MapPin size={12} /> {job.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <DollarSign size={12} /> {job.salaryRange || 'Competitive'}
              </span>
              <span className="capitalize">{job.jobType}</span>
              <span className="capitalize">{job.experienceLevel}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={Boolean(existingApp) || createAppMutation.isPending}
            onClick={() => handleAction('saved')}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3.5 py-2 text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--border-strong)] disabled:opacity-60"
          >
            {existingApp ? <Check size={14} className="text-[var(--success)]" /> : <Bookmark size={14} />}
            <span>{existingApp ? 'Saved in Tracker' : 'Save Job'}</span>
          </button>

          <button
            type="button"
            disabled={existingApp?.status === 'applied' || createAppMutation.isPending}
            onClick={() => handleAction('applied')}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-60"
          >
            <span>{existingApp?.status === 'applied' ? 'Applied' : 'Apply & Track'}</span>
            <ArrowUpRight size={14} />
          </button>

          <button
            type="button"
            disabled={generateInterviewMutation.isPending}
            onClick={handlePrepInterview}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)] disabled:opacity-60"
          >
            <MessageSquare size={14} />
            <span>
              {generateInterviewMutation.isPending ? 'Generating...' : 'Prep Interview'}
            </span>
          </button>

          {job.externalUrl && (
            <a
              href={job.externalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-main)]"
            >
              <span>Source</span>
              <ExternalLink size={12} />
            </a>
          )}
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="card-surface p-6">
            <h2 className="text-base font-semibold text-[var(--text-main)]">Role Overview</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--text-muted)]">
              {job.description}
            </p>
          </div>

          {job.requirements?.length > 0 && (
            <div className="card-surface p-6">
              <h2 className="text-base font-semibold text-[var(--text-main)]">Requirements</h2>
              <ul className="mt-3 space-y-2 text-sm text-[var(--text-muted)]">
                {job.requirements.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--primary)]" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Sidebar: Match & Recruiter */}
        <div className="space-y-5 lg:col-span-4">
          <div className="card-surface p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-main)]">Skill Alignment</h3>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {match?.rationale || 'Matched against your profile skills and uploaded resume.'}
                </p>
              </div>
              <ReadinessGauge value={fitScore} size={58} strokeWidth={5} />
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <div className="mb-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                  Required Skills
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {job.skills.map((skill) => {
                    const isMatched = matchedSkills.some(
                      (m) => m.toLowerCase() === skill.toLowerCase()
                    );
                    const isMissing = missingSkills.some(
                      (m) => m.toLowerCase() === skill.toLowerCase()
                    );
                    return (
                      <span
                        key={skill}
                        className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium ${
                          isMatched
                            ? 'border-[var(--success)]/35 bg-[var(--success-light)] text-[var(--success)]'
                            : isMissing
                            ? 'border-[var(--warning)]/35 bg-[var(--warning-light)] text-[var(--warning)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-app)] text-[var(--text-muted)]'
                        }`}
                      >
                        {isMatched && <CheckCircle2 size={11} />}
                        {isMissing && <XCircle size={11} />}
                        {skill}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {job.recruiter && (
            <div className="card-surface p-5">
              <h3 className="text-sm font-semibold text-[var(--text-main)]">Recruiter Contact</h3>
              <div className="mt-3">
                <div className="text-sm font-medium text-[var(--text-main)]">
                  {job.recruiter.name}
                </div>
                <div className="text-xs text-[var(--text-muted)]">{job.recruiter.title}</div>
                {job.recruiter.email && (
                  <a
                    href={`mailto:${job.recruiter.email}`}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)] hover:underline"
                  >
                    <Mail size={13} />
                    <span>{job.recruiter.email}</span>
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
};
