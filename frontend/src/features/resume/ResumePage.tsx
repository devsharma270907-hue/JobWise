import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Loader2,
  Trash2,
  Plus,
  AlertCircle,
  Search,
  Sparkles,
  Code2,
  Layout,
  Server,
  Database,
  Cloud,
  Wrench,
  Compass,
  Tag,
  Briefcase,
  X,
} from 'lucide-react';
import { useResumes, useUploadResume, useDeleteResume } from '../../lib/api/resumes';
import { useSkillGaps } from '../../lib/api/skillGaps';
import { escapeRegex, groupSkills, type SkillCategoryId } from './skillCategories';
import { PageTransition, ReadinessGauge, SkeletonBlock, SpotlightCard } from '../../components/ui/MotionPrimitives';

const CATEGORY_ICONS: Record<SkillCategoryId, React.ReactNode> = {
  languages: <Code2 size={14} />,
  frontend: <Layout size={14} />,
  backend: <Server size={14} />,
  data: <Database size={14} />,
  cloud: <Cloud size={14} />,
  tools: <Wrench size={14} />,
  core: <Compass size={14} />,
  other: <Tag size={14} />,
};

function cleanPdfText(value: string): string {
  return value
    .replace(/\\177|\\225/g, '•')
    .replace(/\\226/g, '–')
    .replace(/\\227/g, '—')
    .replace(/\\22[12]/g, "'")
    .replace(/\\22[34]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeExperienceEntry(exp: any): {
  title: string;
  company: string;
  dateLabel: string;
  bullets: string[];
} {
  const rawTitle = cleanPdfText(String(exp?.title || exp?.role || 'Role / Position'));
  const rawCompany = cleanPdfText(String(exp?.company || ''));
  const rawBullets: string[] = Array.isArray(exp?.bullets)
    ? exp.bullets.map((b: unknown) => cleanPdfText(String(b)))
    : exp?.description
    ? [cleanPdfText(String(exp.description))]
    : [];

  let title = rawTitle;
  let company = rawCompany;
  let bullets = rawBullets;

  if (rawTitle.length > 120) {
    const expSectionMatch = rawTitle.match(
      /(?:PROFESSIONAL |WORK )?EXPERIENCE\s+([\s\S]*?)(?:EDUCATION|SKILLS|CERTIFICATIONS|$)/i
    );
    const body = expSectionMatch?.[1]?.trim() || rawTitle;
    const roleHeader = body.match(
      /^([A-Z][A-Za-z0-9 &/,-]{2,55}?(?:Manager|Engineer|Developer|Architect|Designer|Lead|Analyst|Specialist|Director|Consultant))/
    );
    title = roleHeader?.[1]?.trim() || 'Experience Highlights';
    if (company.length > 120 || company === rawTitle) {
      const compMatch = body.match(
        /(?:Present|\d{4})\s+([A-Z][A-Za-z0-9 .,&-]{2,45}?)(?:\s*•|\s+[A-Z][a-z]+,\s*[A-Z]{2})/
      );
      company = compMatch?.[1]?.trim() || '';
    }
    const splitBullets = body
      .split(/\s*•\s*/)
      .map((s) => s.trim())
      .filter((s) => s.length > 20 && s.length <= 280);
    if (splitBullets.length > 0) {
      bullets = splitBullets;
    }
  } else if (company.length > 120) {
    company = '';
  }

  const start = exp?.startDate ? cleanPdfText(String(exp.startDate)) : '';
  const end = exp?.endDate ? cleanPdfText(String(exp.endDate)) : '';
  const dateLabel = start ? (end ? `${start} – ${end}` : start) : '';

  const seenBullets = new Set<string>();
  const cleanBullets = bullets
    .flatMap((b) => b.split(/\s*•\s*/))
    .map((b) => b.trim())
    .filter((b) => {
      if (b.length < 12) return false;
      const key = b.toLowerCase();
      if (seenBullets.has(key)) return false;
      seenBullets.add(key);
      return true;
    })
    .slice(0, 8);

  return { title, company, dateLabel, bullets: cleanBullets };
}

function highlightSkillsInText(text: string, skills: string[]): React.ReactNode {
  if (!text || skills.length === 0) return text;
  const sorted = [...skills].sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`(${sorted.map(escapeRegex).join('|')})`, 'gi');
  const skillSet = new Set(skills.map((s) => s.toLowerCase()));
  const parts = text.split(pattern);

  return parts.map((part, idx) => {
    if (skillSet.has(part.toLowerCase())) {
      return (
        <mark
          key={idx}
          className="rounded bg-[var(--primary-light)] px-1 py-0.5 font-medium text-[var(--primary)]"
        >
          {part}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const ResumePage: React.FC = () => {
  const { data: resumes = [], isLoading } = useResumes();
  const { data: skillGapData } = useSkillGaps();
  const uploadMutation = useUploadResume();
  const deleteMutation = useDeleteResume();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [skillQuery, setSkillQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<SkillCategoryId | 'all'>('all');

  const activeResume = resumes[0];

  const processFile = async (file: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File size exceeds the 5MB limit. Please upload a smaller file.');
      return;
    }

    setUploadError(null);
    setUploadSuccess(null);

    try {
      await uploadMutation.mutateAsync(file);
      setUploadSuccess(`Analyzed "${file.name}" successfully.`);
      setTimeout(() => setUploadSuccess(null), 5000);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: any) {
      setUploadError(
        err.response?.data?.error?.message ||
          'Failed to parse resume document. Please ensure your PDF contains readable text.'
      );
    }
  };

  const atsScore = activeResume?.score?.overall || 0;
  const impactScore = activeResume?.score?.impact || 0;
  const brevityScore = activeResume?.score?.brevity || 0;
  const parseScore = activeResume?.score?.atsParseability || 0;
  const recommendations = Array.isArray(activeResume?.score?.actionableFeedback)
    ? activeResume.score.actionableFeedback
    : [];

  const experience = useMemo(
    () => (Array.isArray(activeResume?.parsedData?.experience) ? activeResume.parsedData.experience : []),
    [activeResume]
  );
  const skills = useMemo(
    () => (Array.isArray(activeResume?.parsedData?.skills) ? activeResume.parsedData.skills : []),
    [activeResume]
  );

  const experienceText = useMemo(
    () =>
      experience
        .map((exp: any) => {
          const bullets = Array.isArray(exp.bullets)
            ? exp.bullets.join(' ')
            : exp.description || '';
          return `${exp.title || exp.role || ''} ${exp.company || ''} ${bullets}`;
        })
        .join(' '),
    [experience]
  );

  const skillGroups = useMemo(() => groupSkills(skills, experienceText), [skills, experienceText]);
  const uniqueSkillList = useMemo(
    () => skillGroups.flatMap((g) => g.skills.map((s) => s.name)),
    [skillGroups]
  );
  const backedSkillCount = useMemo(
    () => skillGroups.reduce((acc, g) => acc + g.skills.filter((s) => s.inExperience).length, 0),
    [skillGroups]
  );

  const visibleGroups = useMemo(() => {
    const q = skillQuery.trim().toLowerCase();
    return skillGroups
      .filter((g) => activeCategory === 'all' || g.meta.id === activeCategory)
      .map((g) => ({
        ...g,
        skills: q ? g.skills.filter((s) => s.name.toLowerCase().includes(q)) : g.skills,
      }))
      .filter((g) => g.skills.length > 0);
  }, [skillGroups, activeCategory, skillQuery]);

  const strengths = useMemo(() => {
    const items: string[] = [];
    if (parseScore >= 75 || atsScore >= 75) items.push('Clean ATS-readable section structure');
    if (backedSkillCount > 0)
      items.push(`${backedSkillCount} skills directly verified inside experience bullets`);
    if (impactScore >= 70) items.push('Strong measurable impact phrasing');
    if (items.length === 0 && activeResume) items.push('Resume parsed and indexed for matching');
    return items;
  }, [parseScore, atsScore, backedSkillCount, impactScore, activeResume]);

  const missingSkills = (skillGapData?.missingSkills || []).slice(0, 6);

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--primary)]">
            Resume Intelligence
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-main)]">
            Resume Analysis
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Upload your resume for ATS parseability scoring, strength detection, and improvement guidance.
          </p>
        </div>

        {activeResume && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)]"
          >
            <Plus size={14} />
            <span>Upload New Version</span>
          </button>
        )}
      </div>

      {uploadError && (
        <div className="flex items-center gap-2 rounded-lg border border-[var(--danger)]/40 bg-[var(--danger-light)] px-4 py-3 text-xs text-[var(--danger)]">
          <AlertCircle size={15} className="shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {uploadSuccess && (
        <div className="flex items-center gap-2 rounded-lg border border-[var(--success)]/40 bg-[var(--success-light)] px-4 py-3 text-xs text-[var(--success)]">
          <CheckCircle2 size={15} className="shrink-0" />
          <span>{uploadSuccess}</span>
        </div>
      )}

      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) processFile(file);
        }}
        accept=".pdf,.docx,.txt"
        className="hidden"
      />

      {/* Upload + ATS Score Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) processFile(file);
          }}
          className={`relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed p-8 text-center transition-colors lg:col-span-5 ${
            isDragging
              ? 'border-[var(--primary)] bg-[var(--primary-light)]'
              : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--primary)]/60'
          }`}
        >
          {uploadMutation.isPending && (
            <motion.div
              aria-hidden="true"
              initial={{ top: '0%' }}
              animate={{ top: ['0%', '96%', '0%'] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-[var(--primary)] to-transparent shadow-[0_0_12px_var(--primary)]"
            />
          )}
          <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] text-[var(--primary)]">
            {uploadMutation.isPending ? (
              <Loader2 size={22} className="animate-spin" />
            ) : (
              <Upload size={22} />
            )}
          </div>
          <h2 className="mt-4 text-base font-semibold text-[var(--text-main)]">
            {uploadMutation.isPending
              ? 'Scanning & Auditing Resume...'
              : activeResume
              ? 'Replace Resume'
              : 'Upload Master Resume'}
          </h2>
          {uploadMutation.isPending ? (
            <div className="mt-2.5 space-y-1 text-[11px] text-[var(--text-muted)]">
              <div className="text-[var(--primary)]">1. Parsing PDF/DOCX structure</div>
              <div>2. Extracting verified skills &amp; experience</div>
              <div>3. Computing ATS parseability &amp; impact</div>
            </div>
          ) : (
            <p className="mt-1 max-w-xs text-xs text-[var(--text-muted)]">
              Click or drop your PDF, DOCX, or TXT file here. Encrypted at rest. Max 5MB.
            </p>
          )}
        </div>

        {/* ATS Audit & Breakdown */}
        <SpotlightCard className="flex flex-col justify-between p-6 lg:col-span-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                ATS Score & Audit
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                {activeResume ? `Active file: ${activeResume.fileName}` : 'No resume uploaded yet'}
              </p>
            </div>
            {activeResume ? (
              <ReadinessGauge value={atsScore} size={64} strokeWidth={5} label="ATS" />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] font-mono text-xl font-bold text-[var(--text-muted)]">
                —
              </div>
            )}
          </div>

          {isLoading ? (
            <SkeletonBlock className="mt-4 h-28" />
          ) : activeResume ? (
            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Parseability', val: parseScore, color: '#22C55E' },
                  { label: 'Impact', val: impactScore, color: '#FF7043' },
                  { label: 'Brevity', val: brevityScore, color: '#38BDF8' },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3"
                  >
                    <div className="text-[11px] text-[var(--text-muted)]">{m.label}</div>
                    <div className="mt-1 font-mono text-lg font-semibold text-[var(--text-main)]">
                      {m.val}
                      <span className="text-xs text-[var(--text-subtle)]">/100</span>
                    </div>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-[var(--border-subtle)]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${m.val}%` }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: m.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[var(--text-main)]">Strengths</div>
                  {strengths.map((s) => (
                    <div key={s} className="flex items-start gap-2 text-xs text-[var(--text-muted)]">
                      <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[var(--success)]" />
                      <span>{s}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[var(--text-main)]">
                    Recommendations
                  </div>
                  {recommendations.length > 0 ? (
                    recommendations.slice(0, 3).map((rec, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2 text-xs text-[var(--text-muted)]"
                      >
                        <AlertTriangle
                          size={14}
                          className="mt-0.5 shrink-0 text-[var(--warning)]"
                        />
                        <span>{rec}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-[var(--text-muted)]">
                      No critical formatting issues detected.
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-[var(--text-muted)]">
              Upload your resume to generate ATS parseability scores, strengths, and recommendations.
            </div>
          )}
        </SpotlightCard>
      </div>

      {/* Missing Skills Signal */}
      {activeResume && missingSkills.length > 0 && (
        <div className="card-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-main)]">
                Missing Skills for Target Roles
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                High-frequency skills appearing in target openings not yet found on your resume
              </p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {missingSkills.map((m) => (
              <span
                key={m.skill}
                className="rounded-md border border-[var(--warning)]/35 bg-[var(--warning-light)] px-2.5 py-1 text-xs font-medium text-[var(--warning)]"
              >
                {m.skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Structured Resume Content */}
      {activeResume ? (
        <div className="card-surface space-y-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                Parsed Resume Profile
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Verified skills and work history used for semantic job matching
              </p>
            </div>
            <button
              type="button"
              onClick={() => deleteMutation.mutate(activeResume._id)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--danger)]/40 bg-[var(--danger-light)] px-3 py-1.5 text-xs font-semibold text-[var(--danger)]"
            >
              <Trash2 size={13} />
              <span>Delete Resume</span>
            </button>
          </div>

          {uniqueSkillList.length > 0 && (
            <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Sparkles size={16} className="text-[var(--primary)]" />
                  <h3 className="text-sm font-semibold text-[var(--text-main)]">Extracted Skills</h3>
                  <span className="rounded-full bg-[var(--primary-light)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--primary)]">
                    {uniqueSkillList.length} detected
                  </span>
                  {backedSkillCount > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success-light)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--success)]">
                      <CheckCircle2 size={11} />
                      {backedSkillCount} verified in experience
                    </span>
                  )}
                </div>

                <div className="relative min-w-[200px]">
                  <Search
                    size={13}
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--text-subtle)]"
                  />
                  <input
                    type="text"
                    value={skillQuery}
                    onChange={(e) => setSkillQuery(e.target.value)}
                    placeholder="Filter skills..."
                    aria-label="Filter extracted skills"
                    className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1.5 pr-7 pl-8 text-xs text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
                  />
                  {skillQuery && (
                    <button
                      type="button"
                      onClick={() => setSkillQuery('')}
                      aria-label="Clear skill filter"
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--text-subtle)] hover:text-[var(--text-main)]"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>

              {skillGroups.length > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveCategory('all')}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      activeCategory === 'all'
                        ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                    }`}
                  >
                    All ({uniqueSkillList.length})
                  </button>
                  {skillGroups.map((group) => {
                    const isActive = activeCategory === group.meta.id;
                    return (
                      <button
                        key={group.meta.id}
                        type="button"
                        onClick={() => setActiveCategory(isActive ? 'all' : group.meta.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors"
                        style={{
                          borderColor: isActive ? group.meta.accent : 'var(--border-subtle)',
                          backgroundColor: isActive ? group.meta.tint : 'var(--bg-surface)',
                          color: isActive ? group.meta.accent : 'var(--text-muted)',
                        }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: group.meta.accent }}
                        />
                        {group.meta.label} ({group.skills.length})
                      </button>
                    );
                  })}
                </div>
              )}

              {visibleGroups.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                  <AnimatePresence mode="popLayout">
                    {visibleGroups.map((group) => (
                      <motion.div
                        layout
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.18 }}
                        key={group.meta.id}
                        className="flex flex-col gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-card)] p-4"
                        style={{ borderTop: `2px solid ${group.meta.accent}` }}
                      >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5" style={{ color: group.meta.accent }}>
                          {CATEGORY_ICONS[group.meta.id]}
                          <span className="text-xs font-semibold text-[var(--text-main)]">
                            {group.meta.label}
                          </span>
                        </div>
                        <span
                          className="rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold"
                          style={{
                            color: group.meta.accent,
                            backgroundColor: group.meta.tint,
                          }}
                        >
                          {group.skills.length}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {group.skills.map((skill) => {
                          const isQueryMatch =
                            skillQuery.trim().length > 0 &&
                            skill.name.toLowerCase().includes(skillQuery.trim().toLowerCase());
                          const highlighted = skill.inExperience || isQueryMatch;
                          return (
                            <span
                              key={skill.name}
                              className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs"
                              style={{
                                backgroundColor: highlighted ? group.meta.tint : 'var(--bg-app)',
                                borderColor: highlighted
                                  ? group.meta.border
                                  : 'var(--border-subtle)',
                                color: highlighted ? group.meta.accent : 'var(--text-main)',
                                fontWeight: highlighted ? 600 : 400,
                              }}
                            >
                              {skill.inExperience && <CheckCircle2 size={11} />}
                              <span>{skill.name}</span>
                            </span>
                          );
                        })}
                      </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="py-4 text-center text-xs text-[var(--text-muted)]">
                  No skills match "{skillQuery}".
                </div>
              )}
            </div>
          )}

          {experience.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Briefcase size={15} className="text-[var(--primary)]" />
                <h3 className="text-sm font-semibold text-[var(--text-main)]">
                  Work Experience ({experience.length})
                </h3>
              </div>

              {experience.map((exp: any, i: number) => {
                const { title, company, dateLabel, bullets } = normalizeExperienceEntry(exp);
                return (
                  <div
                    key={i}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--text-main)]">{title}</span>
                      {dateLabel && (
                        <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                          {dateLabel}
                        </span>
                      )}
                    </div>
                    {company && (
                      <div className="mt-0.5 text-xs font-medium text-[var(--primary)]">
                        {company}
                      </div>
                    )}
                    {bullets.length > 0 && (
                      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[var(--text-muted)]">
                        {bullets.map((b, idx) => (
                          <li key={idx}>{highlightSkillsInText(b, uniqueSkillList)}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="card-surface flex flex-col items-center justify-center border-dashed py-12 text-center">
          <FileText size={28} className="text-[var(--text-subtle)]" />
          <h3 className="mt-3 text-base font-semibold text-[var(--text-main)]">
            No resume uploaded yet
          </h3>
          <p className="mt-1 max-w-sm text-xs text-[var(--text-muted)]">
            Upload your PDF or DOCX above to inspect extracted skills, experience bullets, and your
            ATS score.
          </p>
        </div>
      )}
    </PageTransition>
  );
};
