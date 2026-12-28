import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  MapPin,
  Briefcase,
  Bookmark,
  Check,
  ArrowUpRight,
  SlidersHorizontal,
  DollarSign,
  X,
} from 'lucide-react';
import { useJobs, type EnrichedJobItem } from '../../lib/api/jobs';
import { useApplications, useCreateApplication } from '../../lib/api/applications';
import { PageTransition, SkeletonBlock, SpotlightCard } from '../../components/ui/MotionPrimitives';
import { CompanyAvatar } from '../../components/ui/CompanyAvatar';

export const JobFeedPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [experienceFilter, setExperienceFilter] = useState('all');
  const [jobTypeFilter, setJobTypeFilter] = useState('all');
  const [salaryFilter, setSalaryFilter] = useState('all');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const { data: jobsResponse, isLoading, isError, refetch } = useJobs({ limit: 50 });
  const { data: appData } = useApplications();
  const createAppMutation = useCreateApplication();

  const allJobs: EnrichedJobItem[] = useMemo(() => jobsResponse?.data || [], [jobsResponse]);

  const savedOrAppliedKeys = useMemo(() => {
    const map = new Map<string, string>();
    for (const app of appData?.data || []) {
      if (app.jobId) map.set(app.jobId, app.status);
      map.set(`${app.company.toLowerCase()}::${app.jobTitle.toLowerCase()}`, app.status);
    }
    return map;
  }, [appData]);

  const getAppStatus = (item: EnrichedJobItem) =>
    savedOrAppliedKeys.get(item.job._id) ||
    savedOrAppliedKeys.get(`${item.job.company.toLowerCase()}::${item.job.title.toLowerCase()}`);

  const parseMinSalary = (salaryStr?: string): number => {
    if (!salaryStr) return 0;
    const match = salaryStr.replace(/,/g, '').match(/(\d{2,3})/);
    if (!match?.[1]) return 0;
    const num = parseInt(match[1], 10);
    return num < 1000 ? num * 1000 : num;
  };

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allJobs.filter(({ job }) => {
      const matchesSearch =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.description.toLowerCase().includes(q) ||
        job.skills.some((s) => s.toLowerCase().includes(q));

      const matchesLocation =
        locationFilter === 'all' ||
        (locationFilter === 'remote'
          ? job.remote || job.location.toLowerCase().includes('remote')
          : job.location.toLowerCase().includes(locationFilter.toLowerCase()));

      const matchesExperience =
        experienceFilter === 'all' ||
        job.experienceLevel.toLowerCase().includes(experienceFilter.toLowerCase());

      const matchesType =
        jobTypeFilter === 'all' ||
        job.jobType.toLowerCase().includes(jobTypeFilter.toLowerCase());

      const minSal = parseMinSalary(job.salaryRange);
      const matchesSalary =
        salaryFilter === 'all' ||
        (salaryFilter === '100k' && minSal >= 100000) ||
        (salaryFilter === '130k' && minSal >= 130000) ||
        (salaryFilter === '160k' && minSal >= 160000);

      return matchesSearch && matchesLocation && matchesExperience && matchesType && matchesSalary;
    });
  }, [allJobs, search, locationFilter, experienceFilter, jobTypeFilter, salaryFilter]);

  const hasActiveFilters =
    Boolean(search) ||
    locationFilter !== 'all' ||
    experienceFilter !== 'all' ||
    jobTypeFilter !== 'all' ||
    salaryFilter !== 'all';

  const clearFilters = () => {
    setSearch('');
    setLocationFilter('all');
    setExperienceFilter('all');
    setJobTypeFilter('all');
    setSalaryFilter('all');
  };

  const handleTrack = async (item: EnrichedJobItem, status: 'saved' | 'applied') => {
    try {
      await createAppMutation.mutateAsync({
        jobId: item.job._id,
        jobTitle: item.job.title,
        company: item.job.company,
        location: item.job.location,
        status,
      });
      setFeedbackBanner(
        status === 'applied'
          ? `Application submitted for ${item.job.title} at ${item.job.company}.`
          : `Saved ${item.job.title} at ${item.job.company}.`
      );
      setTimeout(() => setFeedbackBanner(null), 3500);
    } catch {
      setFeedbackBanner('This role is already in your applications.');
      setTimeout(() => setFeedbackBanner(null), 3000);
    }
  };

  return (
    <PageTransition className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--primary)]">
            Discovery
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-main)]">
            Find Jobs
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {filteredJobs.length} available {filteredJobs.length === 1 ? 'role' : 'roles'} ranked by
            skill alignment.
          </p>
        </div>
      </div>

      <AnimatePresence>
        {feedbackBanner && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="flex items-center justify-between rounded-lg border border-[var(--primary)]/35 bg-[var(--primary-light)] px-4 py-2.5 text-xs font-medium text-[var(--primary)]"
          >
            <span>{feedbackBanner}</span>
            <button type="button" onClick={() => setFeedbackBanner(null)}>
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search & Filters */}
      <div className="card-surface space-y-3 p-4">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--text-subtle)]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, company, or skill..."
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] py-2.5 pr-4 pl-10 text-base text-[var(--text-main)] outline-none transition-colors placeholder:text-[var(--text-subtle)] focus:border-[var(--primary)] sm:text-sm"
            />
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className={`inline-flex h-[44px] shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors md:hidden ${
              mobileFiltersOpen || hasActiveFilters
                ? 'border-[var(--primary)] bg-[var(--primary-light)] text-[var(--primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-app)] text-[var(--text-main)]'
            }`}
          >
            <SlidersHorizontal size={14} />
            <span>Filters</span>
          </button>
        </div>

        <div
          className={`flex-wrap items-center gap-2.5 ${
            mobileFiltersOpen ? 'flex' : 'hidden md:flex'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
            <SlidersHorizontal size={13} /> Filters:
          </span>

          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            aria-label="Location filter"
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 py-1.5 text-xs text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
          >
            <option value="all">All Locations</option>
            <option value="remote">Remote</option>
            <option value="san francisco">San Francisco</option>
            <option value="new york">New York</option>
            <option value="seattle">Seattle</option>
          </select>

          <select
            value={experienceFilter}
            onChange={(e) => setExperienceFilter(e.target.value)}
            aria-label="Experience filter"
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 py-1.5 text-xs text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
          >
            <option value="all">All Experience</option>
            <option value="intern">Intern</option>
            <option value="entry">Entry / New Grad</option>
            <option value="mid">Mid-Level</option>
            <option value="senior">Senior / Staff</option>
          </select>

          <select
            value={jobTypeFilter}
            onChange={(e) => setJobTypeFilter(e.target.value)}
            aria-label="Job type filter"
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 py-1.5 text-xs text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
          >
            <option value="all">All Job Types</option>
            <option value="full-time">Full-time</option>
            <option value="internship">Internship</option>
            <option value="contract">Contract</option>
          </select>

          <select
            value={salaryFilter}
            onChange={(e) => setSalaryFilter(e.target.value)}
            aria-label="Salary filter"
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 py-1.5 text-xs text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
          >
            <option value="all">Any Salary</option>
            <option value="100k">$100k+</option>
            <option value="130k">$130k+</option>
            <option value="160k">$160k+</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-auto text-xs font-medium text-[var(--primary)] hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="space-y-3">
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
        </div>
      ) : isError ? (
        <div className="card-surface p-8 text-center">
          <p className="text-sm text-[var(--text-muted)]">Could not load jobs right now.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 rounded-md bg-[var(--primary)] px-4 py-1.5 text-xs font-semibold text-[var(--primary-fg)]"
          >
            Retry
          </button>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="card-surface p-10 text-center">
          <Briefcase size={24} className="mx-auto text-[var(--text-subtle)]" />
          <h2 className="mt-3 text-base font-semibold text-[var(--text-main)]">
            No matching jobs found
          </h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Try clearing one or more filters to broaden your search.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-main)]"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredJobs.map((item) => {
            const { job, match } = item;
            const status = getAppStatus(item);
            const fit = match?.fitScore ?? 85;

            return (
              <SpotlightCard
                key={job._id}
                className="p-5"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div
                    onClick={() => navigate(`/jobs/${job._id}`, { state: item })}
                    className="flex min-w-0 flex-1 cursor-pointer items-start gap-4"
                  >
                    <CompanyAvatar company={job.company} size="lg" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-base font-semibold text-[var(--text-main)] hover:text-[var(--primary)]">
                          {job.title}
                        </h3>
                        <span className="rounded border border-[var(--primary)]/30 bg-[var(--primary-light)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--primary)]">
                          {fit}% match
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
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

                      <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
                        {job.description}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {job.skills.slice(0, 6).map((skill) => (
                          <span
                            key={skill}
                            className="rounded border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 lg:flex-col lg:items-end">
                    <div className="flex items-center gap-2">
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        type="button"
                        disabled={Boolean(status) || createAppMutation.isPending}
                        onClick={() => handleTrack(item, 'saved')}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--border-strong)] disabled:opacity-60"
                      >
                        {status ? <Check size={13} className="text-[var(--success)]" /> : <Bookmark size={13} />}
                        <span>{status ? 'Tracked' : 'Save'}</span>
                      </motion.button>

                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        type="button"
                        disabled={status === 'applied' || createAppMutation.isPending}
                        onClick={() => handleTrack(item, 'applied')}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[var(--primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-60"
                      >
                        <span>{status === 'applied' ? 'Applied' : 'Apply'}</span>
                        <ArrowUpRight size={13} />
                      </motion.button>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(`/jobs/${job._id}`, { state: item })}
                      className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    >
                      View details →
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      )}
    </PageTransition>
  );
};
