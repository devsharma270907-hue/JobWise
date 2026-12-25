import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  FileSearch,
  Briefcase,
  TrendingUp,
  MessageSquare,
  Kanban,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';
import { JobWiseLogo } from '../../components/ui/JobWiseLogo';

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
};

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Parse & audit your resume',
    description:
      'Upload PDF or DOCX once. JobWise extracts verified skills, work history, and runs an ATS parseability audit with concrete fixes.',
  },
  {
    step: '02',
    title: 'Discover high-fit roles',
    description:
      'Roles are ranked against your actual skill graph—showing matched skills, missing requirements, and compensation upfront.',
  },
  {
    step: '03',
    title: 'Track, prep, and close',
    description:
      'Move opportunities from Applied to Selected in one board while rehearsing role-specific mock interviews with structured feedback.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'JobWise replaced four messy spreadsheets and a generic resume checker. Knowing which exact skills blocked my match score cut my search in half.',
    name: 'Nadia Chen',
    role: 'Staff Frontend Engineer, Linear',
  },
  {
    quote:
      'The mock interview studio forced me to tighten my STAR stories around measurable outcomes before my final loop.',
    name: 'Marcus Vance',
    role: 'Senior Backend Engineer, Stripe',
  },
  {
    quote:
      'Cleanest career tool I have ever used. Zero fluff—just signal on ATS parseability, pipeline velocity, and role fit.',
    name: 'Priya Nair',
    role: 'Product Manager, Figma',
  },
];

type PreviewTab = 'Overview' | 'Find Jobs' | 'Resume Analysis' | 'Mock Interviews';

export const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [previewTab, setPreviewTab] = useState<PreviewTab>('Overview');

  return (
    <div className="min-h-screen bg-[#101114] text-[#F5F3EF] selection:bg-[#FF7043]/25 selection:text-[#F5F3EF]">
      {/* Minimal Navigation Bar */}
      <header className="sticky top-0 z-50 border-b border-[#2B2C32] bg-[#101114]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/" className="flex items-center text-[#F5F3EF] no-underline">
            <JobWiseLogo variant="horizontal" tone="light" size="md" />
          </Link>

          <nav className="hidden items-center gap-7 text-sm text-[#92939B] md:flex">
            <a href="#workflow" className="transition-colors hover:text-[#F5F3EF]">
              How it works
            </a>
            <a href="#features" className="transition-colors hover:text-[#F5F3EF]">
              Features
            </a>
            <a href="#testimonials" className="transition-colors hover:text-[#F5F3EF]">
              Stories
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#FF7043] px-3.5 py-2 text-xs font-semibold text-[#101114] transition-colors hover:bg-[#F45B2A]"
              >
                <span>Open Dashboard</span>
                <ArrowRight size={14} />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-md px-3 py-1.5 text-sm font-medium text-[#92939B] transition-colors hover:text-[#F5F3EF]"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#FF7043] px-3.5 py-2 text-xs font-semibold text-[#101114] transition-colors hover:bg-[#F45B2A]"
                >
                  <span>Get Started</span>
                  <ArrowRight size={14} />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Editorial Hero */}
      <section className="mx-auto max-w-6xl px-6 pt-20 pb-16 md:pt-28 md:pb-20">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#2B2C32] bg-[#17181C] px-3 py-1 text-xs font-medium text-[#92939B]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF7043]" />
            <span>Built for engineers, PMs, and career switchers</span>
          </div>

          <h1 className="text-4xl font-semibold tracking-[-0.035em] text-[#F5F3EF] sm:text-6xl sm:leading-[1.05]">
            Your next opportunity starts here.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#92939B] sm:text-lg">
            JobWise is a focused career operating system. Audit your resume for ATS parseability,
            match against curated roles with transparent skill scoring, close technical gaps, and
            rehearse interviews—without noisy feeds or guesswork.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="inline-flex items-center gap-2 rounded-md bg-[#FF7043] px-5 py-2.5 text-sm font-semibold text-[#101114] transition-colors hover:bg-[#F45B2A]"
            >
              <span>{isAuthenticated ? 'Go to Dashboard' : 'Get Started'}</span>
              <ArrowRight size={16} />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-md border border-[#2B2C32] bg-[#17181C] px-5 py-2.5 text-sm font-medium text-[#F5F3EF] transition-colors hover:border-[#3A3B43] hover:bg-[#1C1D22]"
            >
              <span>Explore Features</span>
              <ChevronRight size={15} className="text-[#92939B]" />
            </a>
          </div>
        </motion.div>

        {/* Realistic Product Dashboard Preview */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mt-16 overflow-hidden rounded-xl border border-[#2B2C32] bg-[#17181C] shadow-2xl"
        >
          {/* Window Chrome */}
          <div className="flex items-center justify-between border-b border-[#2B2C32] bg-[#101114] px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#2B2C32]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#2B2C32]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#2B2C32]" />
            </div>
            <div className="rounded border border-[#2B2C32] bg-[#17181C] px-3 py-0.5 font-mono text-[11px] text-[#92939B]">
              app.jobwise.ai/dashboard
            </div>
            <div className="text-[11px] font-medium text-[#92939B]">v2.4</div>
          </div>

          {/* Preview Body */}
          <div className="grid grid-cols-1 md:grid-cols-[210px_1fr]">
            {/* Preview Sidebar */}
            <div className="hidden border-r border-[#2B2C32] bg-[#141519] p-4 md:block">
              <div className="mb-5 flex items-center gap-2 px-2">
                <JobWiseLogo variant="symbol" size="xs" />
                <span className="text-xs font-semibold text-[#F5F3EF]">Workspace</span>
              </div>
              <div className="space-y-1 text-xs">
                {(['Overview', 'Find Jobs', 'Resume Analysis', 'Mock Interviews'] as PreviewTab[]).map(
                  (tab) => {
                    const active = previewTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setPreviewTab(tab)}
                        className={`relative flex w-full items-center rounded-md px-2.5 py-1.5 text-left font-medium transition-colors ${
                          active ? 'text-[#F5F3EF]' : 'text-[#92939B] hover:text-[#F5F3EF]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="landing-preview-tab"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-md bg-[#1C1D22] ring-1 ring-[#2B2C32]"
                          />
                        )}
                        <span className="relative z-10">{tab}</span>
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {/* Preview Main Canvas */}
            <div className="min-h-[340px] space-y-5 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-[#92939B]">Interactive Preview</div>
                  <div className="text-lg font-semibold text-[#F5F3EF]">{previewTab}</div>
                </div>
                <div className="inline-flex items-center gap-2 rounded-md border border-[#2B2C32] bg-[#1C1D22] px-3 py-1.5 text-xs text-[#F5F3EF]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                  <span>ATS Parseability: 92 / 100</span>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {previewTab === 'Overview' && (
                  <motion.div
                    key="Overview"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-5"
                  >
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                      {[
                        { label: 'Profile Completion', value: '94%', note: 'Verified skills' },
                        { label: 'Resume Score', value: '92', note: '+8 this week' },
                        { label: 'Applications', value: '14', note: '5 active loops' },
                        { label: 'Interviews', value: '3', note: '2 technical rounds' },
                      ].map((kpi) => (
                        <div
                          key={kpi.label}
                          className="rounded-lg border border-[#2B2C32] bg-[#1C1D22] p-3.5"
                        >
                          <div className="text-[11px] font-medium text-[#92939B]">{kpi.label}</div>
                          <div className="mt-1 text-xl font-semibold tabular-nums text-[#F5F3EF]">
                            {kpi.value}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#92939B]">{kpi.note}</div>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-lg border border-[#2B2C32] bg-[#1C1D22]">
                      <div className="flex items-center justify-between border-b border-[#2B2C32] px-4 py-2.5 text-xs font-medium text-[#92939B]">
                        <span>Top Matched Opportunities</span>
                        <span>Skill Alignment</span>
                      </div>
                      <div className="divide-y divide-[#2B2C32]">
                        {[
                          { role: 'Senior Frontend Engineer', company: 'Linear', loc: 'Remote', fit: '94%' },
                          { role: 'Staff Systems Engineer', company: 'Stripe', loc: 'San Francisco, CA', fit: '91%' },
                          { role: 'Product Engineer', company: 'Raycast', loc: 'London / Remote', fit: '88%' },
                        ].map((row) => (
                          <div
                            key={row.role}
                            className="flex items-center justify-between px-4 py-2.5 text-xs"
                          >
                            <div>
                              <span className="font-medium text-[#F5F3EF]">{row.role}</span>
                              <span className="mx-2 text-[#2B2C32]">•</span>
                              <span className="text-[#92939B]">
                                {row.company} · {row.loc}
                              </span>
                            </div>
                            <span className="rounded border border-[#FF7043]/30 bg-[#FF7043]/12 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#FF7043]">
                              {row.fit}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {previewTab === 'Find Jobs' && (
                  <motion.div
                    key="Find Jobs"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-3"
                  >
                    {[
                      { role: 'Senior Frontend Engineer', company: 'Linear', comp: '$165k - $195k', fit: '94%', tags: ['React', 'TypeScript', 'Design Systems'] },
                      { role: 'Full Stack Product Engineer', company: 'Vercel', comp: '$155k - $185k', fit: '91%', tags: ['Next.js', 'Node.js', 'Edge'] },
                      { role: 'Backend API Engineer', company: 'Stripe', comp: '$170k - $205k', fit: '89%', tags: ['TypeScript', 'PostgreSQL', 'Distributed Systems'] },
                    ].map((j) => (
                      <div key={j.role} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#2B2C32] bg-[#1C1D22] p-4 text-xs">
                        <div>
                          <div className="font-semibold text-[#F5F3EF]">{j.role}</div>
                          <div className="mt-0.5 text-[#92939B]">{j.company} · {j.comp}</div>
                          <div className="mt-2 flex gap-1.5">
                            {j.tags.map((t) => (
                              <span key={t} className="rounded border border-[#2B2C32] bg-[#101114] px-2 py-0.5 text-[10px] text-[#92939B]">{t}</span>
                            ))}
                          </div>
                        </div>
                        <span className="rounded border border-[#FF7043]/35 bg-[#FF7043]/12 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#FF7043]">
                          {j.fit} match
                        </span>
                      </div>
                    ))}
                  </motion.div>
                )}

                {previewTab === 'Resume Analysis' && (
                  <motion.div
                    key="Resume Analysis"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                  >
                    <div className="rounded-lg border border-[#2B2C32] bg-[#1C1D22] p-4 text-xs">
                      <div className="text-[#92939B]">Categorized Skills Verified</div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker', 'System Design'].map((s) => (
                          <span key={s} className="rounded border border-[#22C55E]/30 bg-[#22C55E]/10 px-2 py-0.5 text-[11px] font-medium text-[#22C55E]">
                            ✓ {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-lg border border-[#2B2C32] bg-[#1C1D22] p-4 text-xs">
                      <div className="text-[#92939B]">ATS Audit Breakdown</div>
                      <div className="mt-3 space-y-2">
                        {[
                          { label: 'Parseability', val: '94/100' },
                          { label: 'Quantified Impact', val: '89/100' },
                          { label: 'Brevity', val: '91/100' },
                        ].map((m) => (
                          <div key={m.label} className="flex justify-between font-mono">
                            <span className="text-[#92939B]">{m.label}</span>
                            <span className="text-[#F5F3EF]">{m.val}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {previewTab === 'Mock Interviews' && (
                  <motion.div
                    key="Mock Interviews"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-3 text-xs"
                  >
                    <div className="rounded-lg border border-[#2B2C32] bg-[#1C1D22] p-4">
                      <div className="font-mono text-[10px] uppercase text-[#FF7043]">Expected Question</div>
                      <div className="mt-1.5 font-medium text-[#F5F3EF]">
                        How do you diagnose and eliminate unnecessary re-renders in a large React app?
                      </div>
                    </div>
                    <div className="rounded-lg border border-[#22C55E]/30 bg-[#1C1D22] p-4">
                      <div className="font-mono text-[10px] uppercase text-[#22C55E]">Model Answer & Key Points</div>
                      <div className="mt-1.5 leading-relaxed text-[#92939B]">
                        Profile first with React DevTools Profiler, co-locate state closer to leaf nodes, split fast-changing contexts, and virtualize long lists.
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </section>

      {/* How JobWise Works */}
      <section id="workflow" className="border-t border-[#2B2C32] bg-[#17181C]/60 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <motion.div {...fadeUp} className="max-w-xl">
            <p className="font-mono text-xs uppercase tracking-widest text-[#FF7043]">Workflow</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F5F3EF] sm:text-3xl">
              Built like an engineering workflow, not a job board.
            </h2>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <motion.div
                key={item.step}
                {...fadeUp}
                className="flex flex-col justify-between rounded-lg border border-[#2B2C32] bg-[#1C1D22] p-6"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-[#FF7043]">
                    {item.step}
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-[#F5F3EF]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#92939B]">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Showcase — Varied Asymmetric Grid */}
      <section id="features" className="border-t border-[#2B2C32] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <motion.div {...fadeUp} className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="font-mono text-xs uppercase tracking-widest text-[#FF7043]">
                Capabilities
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F5F3EF] sm:text-3xl">
                Five focused tools. One shared career graph.
              </h2>
            </div>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F5F3EF] transition-colors hover:text-[#FF7043]"
            >
              <span>Create a free account</span>
              <ArrowUpRight size={15} />
            </Link>
          </motion.div>

          {/* Row 1: Two wide editorial panels */}
          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
            <motion.div
              {...fadeUp}
              className="rounded-lg border border-[#2B2C32] bg-[#17181C] p-7"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#2B2C32] bg-[#1C1D22] text-[#FF7043]">
                <FileSearch size={18} />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-[#F5F3EF]">AI Resume Analysis</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#92939B]">
                Structured PDF & DOCX extraction, categorized skill verification against your
                experience bullets, and an objective ATS parseability audit.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 border-t border-[#2B2C32] pt-4 text-xs text-[#92939B]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-[#22C55E]" /> Impact scoring
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-[#22C55E]" /> Missing keyword checks
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-[#22C55E]" /> Encrypted upload storage
                </span>
              </div>
            </motion.div>

            <motion.div
              {...fadeUp}
              className="rounded-lg border border-[#2B2C32] bg-[#17181C] p-7"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#2B2C32] bg-[#1C1D22] text-[#FF7043]">
                <Briefcase size={18} />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-[#F5F3EF]">
                Intelligent Job Matching
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#92939B]">
                Filter by location, experience level, salary band, and job type. Every listing shows
                a transparent match percentage and recruiter context before you apply.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 border-t border-[#2B2C32] pt-4 text-xs text-[#92939B]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-[#22C55E]" /> Match percentage
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-[#22C55E]" /> 1-click Save & Apply
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-[#22C55E]" /> Full job details view
                </span>
              </div>
            </motion.div>
          </div>

          {/* Row 2: Three compact vertical cards */}
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
            <motion.div
              {...fadeUp}
              className="rounded-lg border border-[#2B2C32] bg-[#1C1D22] p-6"
            >
              <TrendingUp size={18} className="text-[#FF7043]" />
              <h3 className="mt-4 text-base font-semibold text-[#F5F3EF]">Skill Gap Analysis</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#92939B]">
                Compare your verified skills against target roles and follow a prioritized learning
                roadmap.
              </p>
            </motion.div>

            <motion.div
              {...fadeUp}
              className="rounded-lg border border-[#2B2C32] bg-[#1C1D22] p-6"
            >
              <MessageSquare size={18} className="text-[#FF7043]" />
              <h3 className="mt-4 text-base font-semibold text-[#F5F3EF]">AI Mock Interviews</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#92939B]">
                Generate role-specific questions, practice in a chat-based studio, and review
                structured STAR evaluations.
              </p>
            </motion.div>

            <motion.div
              {...fadeUp}
              className="rounded-lg border border-[#2B2C32] bg-[#1C1D22] p-6"
            >
              <Kanban size={18} className="text-[#FF7043]" />
              <h3 className="mt-4 text-base font-semibold text-[#F5F3EF]">Application Tracking</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#92939B]">
                Track every opportunity across Applied, Under Review, Interview, Selected, and
                Rejected stages with timeline notes.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="border-t border-[#2B2C32] bg-[#17181C]/50 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <motion.div {...fadeUp} className="max-w-xl">
            <p className="font-mono text-xs uppercase tracking-widest text-[#FF7043]">
              Testimonials
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F5F3EF] sm:text-3xl">
              Trusted by candidates who treat job search seriously.
            </h2>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <motion.blockquote
                key={t.name}
                {...fadeUp}
                className="flex flex-col justify-between rounded-lg border border-[#2B2C32] bg-[#1C1D22] p-6"
              >
                <p className="text-sm leading-relaxed text-[#F5F3EF]">“{t.quote}”</p>
                <footer className="mt-6 border-t border-[#2B2C32] pt-4">
                  <div className="text-sm font-semibold text-[#F5F3EF]">{t.name}</div>
                  <div className="text-xs text-[#92939B]">{t.role}</div>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-[#2B2C32] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <motion.div
            {...fadeUp}
            className="flex flex-col items-start justify-between gap-8 rounded-xl border border-[#2B2C32] bg-[#17181C] p-8 md:flex-row md:items-center md:p-12"
          >
            <div className="max-w-xl">
              <h2 className="text-2xl font-semibold tracking-tight text-[#F5F3EF] sm:text-3xl">
                Ready to run a sharper job search?
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#92939B]">
                Start with a clean workspace, upload your resume, and see your real match scores in
                under a minute.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-md bg-[#FF7043] px-5 py-2.5 text-sm font-semibold text-[#101114] transition-colors hover:bg-[#F45B2A]"
              >
                <span>Get Started Free</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                to="/login"
                className="rounded-md border border-[#2B2C32] bg-[#1C1D22] px-5 py-2.5 text-sm font-medium text-[#F5F3EF] transition-colors hover:border-[#3A3B43]"
              >
                Sign in
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Premium Footer */}
      <footer className="border-t border-[#2B2C32] bg-[#101114] py-12">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-6 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <JobWiseLogo variant="symbol" size="sm" />
            <div>
              <div className="text-sm font-semibold text-[#F5F3EF]">JobWise</div>
              <div className="text-xs text-[#92939B]">
                Precision career intelligence & application CRM.
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#92939B]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-[#22C55E]" /> AES-256 encrypted uploads
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Terminal size={14} className="text-[#FF7043]" /> GDPR export ready
            </span>
            <Link to="/login" className="hover:text-[#F5F3EF]">
              Sign in
            </Link>
            <Link to="/register" className="hover:text-[#F5F3EF]">
              Create account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
