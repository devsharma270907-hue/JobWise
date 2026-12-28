import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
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
  Menu,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';
import { JobWiseLogo } from '../../components/ui/JobWiseLogo';
import {
  AnimatedPill,
  HeroBackgroundVideo,
  InteractiveDashboardPreview,
} from './components/LandingPrimitives';

type NavSectionId = 'workflow' | 'features' | 'testimonials';

const NAV_ITEMS: Array<{ id: NavSectionId; label: string }> = [
  { id: 'workflow', label: 'How it works' },
  { id: 'features', label: 'Features' },
  { id: 'testimonials', label: 'Stories' },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    pill: 'RESUME INTELLIGENCE',
    title: 'Parse & audit your resume',
    description:
      'Upload PDF or DOCX once. JobWise extracts verified skills, work history, and runs an ATS parseability audit with concrete fixes.',
  },
  {
    step: '02',
    pill: 'SMART JOB MATCHING',
    title: 'Discover high-fit roles',
    description:
      'Roles are ranked against your actual skill graph—showing matched skills, missing requirements, and compensation upfront.',
  },
  {
    step: '03',
    pill: 'CAREER PROGRESS',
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

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const prefersReduced = useReducedMotion();
  const [activeSection, setActiveSection] = useState<NavSectionId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const previewY = useTransform(heroScrollProgress, [0, 1], [0, prefersReduced ? 0 : -22]);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id as NavSectionId);
        } else if (window.scrollY < 260) {
          setActiveSection(null);
        }
      },
      {
        rootMargin: '-25% 0px -45% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: NavSectionId) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const target = document.getElementById(id);
    if (!target) return;
    setActiveSection(id);
    window.setTimeout(() => {
      target.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 60);
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#101114] text-[#F5F3EF] selection:bg-[#FF7043]/25 selection:text-[#F5F3EF]">
      {/* Sticky Navigation Bar with Animated Active Pill */}
      <header className="sticky top-0 z-50 border-b border-[#2B2C32]/80 bg-[#101114]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center text-[#F5F3EF] no-underline">
            <JobWiseLogo variant="horizontal" tone="light" size="md" />
          </Link>

          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-1 rounded-full border border-[#2B2C32]/80 bg-[#17181C]/75 p-1 text-sm md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => handleNavClick(e, item.id)}
                  className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors duration-200 ${
                    isActive ? 'text-[#F5F3EF]' : 'text-[#92939B] hover:text-[#F5F3EF]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="landing-active-nav"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full border border-[#FF7043]/35 bg-[#FF7043]/12"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#FF7043] px-3.5 py-2 text-xs font-semibold text-[#101114] transition-colors hover:bg-[#F45B2A]"
              >
                <span>Open Dashboard</span>
                <ArrowRight size={14} />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden rounded-md px-3 py-1.5 text-sm font-medium text-[#92939B] transition-colors hover:text-[#F5F3EF] sm:inline-flex"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#FF7043] px-3.5 py-2 text-xs font-semibold text-[#101114] transition-colors hover:bg-[#F45B2A]"
                >
                  <span>Get Started</span>
                  <ArrowRight size={14} />
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="flex h-9 w-9 items-center justify-center rounded-md border border-[#2B2C32] bg-[#17181C] text-[#F5F3EF] transition-colors hover:border-[#3A3B43] md:hidden"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Hamburger Slide-Down Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
              className="overflow-hidden border-t border-[#2B2C32] bg-[#101114]/98 backdrop-blur-xl md:hidden"
            >
              <div className="space-y-1 px-4 py-4">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={(e) => handleNavClick(e, item.id)}
                      className={`flex min-h-[44px] items-center justify-between rounded-lg px-3.5 text-sm font-medium transition-colors ${
                        isActive
                          ? 'border border-[#FF7043]/35 bg-[#FF7043]/12 text-[#F5F3EF]'
                          : 'text-[#92939B] hover:bg-[#17181C] hover:text-[#F5F3EF]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronRight size={15} className="text-[#686973]" />
                    </a>
                  );
                })}

                <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-[#2B2C32] pt-4">
                  {isAuthenticated ? (
                    <Link
                      to="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="col-span-2 flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#FF7043] px-4 text-sm font-semibold text-[#101114]"
                    >
                      <span>Open Dashboard</span>
                      <ArrowRight size={15} />
                    </Link>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex min-h-[44px] items-center justify-center rounded-lg border border-[#2B2C32] bg-[#17181C] px-4 text-sm font-medium text-[#F5F3EF]"
                      >
                        Sign in
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#FF7043] px-4 text-sm font-semibold text-[#101114]"
                      >
                        <span>Get Started</span>
                        <ArrowRight size={14} />
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Cinematic Hero Section with Looping Background Video */}
      <section ref={heroRef} className="relative overflow-hidden pb-20 pt-16 md:pb-24 md:pt-24">
        <HeroBackgroundVideo />

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-[1fr_auto]">
            <div className="max-w-3xl">
              {/* Introductory Badge */}
              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#2B2C32] bg-[#17181C]/90 px-3.5 py-1.5 text-xs font-medium text-[#92939B] backdrop-blur-md"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF7043]" />
                <span>Built for engineers, PMs, and career switchers</span>
              </motion.div>

              {/* Line-by-line Main Headline Reveal */}
              <h1 className="text-4xl font-semibold tracking-[-0.035em] text-[#F5F3EF] sm:text-6xl sm:leading-[1.06]">
                <span className="block overflow-hidden">
                  <motion.span
                    className="block"
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: '100%' }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT_EXPO }}
                  >
                    Your next opportunity
                  </motion.span>
                </span>
                <span className="block overflow-hidden">
                  <motion.span
                    className="block text-[#F5F3EF]"
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: '100%' }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.18, ease: EASE_OUT_EXPO }}
                  >
                    starts <span className="text-[#FF7043]">here.</span>
                  </motion.span>
                </span>
              </h1>

              {/* Description */}
              <motion.p
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.28, ease: EASE_OUT_EXPO }}
                className="mt-6 max-w-2xl text-base leading-relaxed text-[#B4B5BD] sm:text-lg"
              >
                JobWise is a focused career operating system. Audit your resume for ATS
                parseability, match against curated roles with transparent skill scoring, close
                technical gaps, and rehearse interviews—without noisy feeds or guesswork.
              </motion.p>

              {/* Staggered CTA Buttons */}
              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.36, ease: EASE_OUT_EXPO }}
                className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5"
              >
                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#FF7043] px-5 py-2.5 text-sm font-semibold text-[#101114] shadow-[0_8px_24px_-6px_rgba(255,112,67,0.5)] transition-all hover:bg-[#F45B2A] hover:shadow-[0_12px_28px_-6px_rgba(255,112,67,0.6)] sm:w-auto"
                >
                  <span>{isAuthenticated ? 'Go to Dashboard' : 'Get Started'}</span>
                  <ArrowRight size={16} />
                </Link>
                <a
                  href="#features"
                  onClick={(e) => handleNavClick(e, 'features')}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-[#2B2C32] bg-[#17181C]/90 px-5 py-2.5 text-sm font-medium text-[#F5F3EF] backdrop-blur-md transition-colors hover:border-[#3A3B43] hover:bg-[#1C1D22] sm:w-auto"
                >
                  <span>Explore Features</span>
                  <ChevronRight size={15} className="text-[#92939B]" />
                </a>
              </motion.div>
            </div>

            {/* Intentional Floating Micro-Pills */}
            <div className="hidden flex-col items-end gap-2.5 pb-1 lg:flex">
              <AnimatedPill label="AI-Powered Career Tools" float delay={0.32} />
              <AnimatedPill label="ATS Compatibility" delay={0.42} />
              <AnimatedPill label="Career Progress" float delay={0.52} />
            </div>
          </div>

          {/* Interactive Product Dashboard Preview with Scroll Depth */}
          <motion.div style={{ y: previewY }} className="mt-14 md:mt-16">
            <InteractiveDashboardPreview />
          </motion.div>
        </div>
      </section>

      {/* Subtle Ambient Divider */}
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-[#2B2C32] to-transparent"
      />

      {/* How JobWise Works */}
      <section
        id="workflow"
        className="relative scroll-mt-20 bg-gradient-to-b from-[#101114] via-[#15161B] to-[#17181C]/80 py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              className="max-w-xl"
            >
              <AnimatedPill code="01" label="Resume Intelligence" className="mb-4" />
              <h2 className="text-2xl font-semibold tracking-tight text-[#F5F3EF] sm:text-4xl">
                Built like an engineering workflow, not a job board.
              </h2>
            </motion.div>

            <AnimatedPill
              code="02"
              label="Smart Job Matching"
              delay={0.12}
              className="hidden sm:inline-flex"
            />
          </div>

          {/* Progressive Connecting Line (Desktop) */}
          <div className="relative mt-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-7 right-16 left-16 hidden h-px bg-[#2B2C32] md:block"
            >
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.85, ease: EASE_OUT_EXPO }}
                className="h-full origin-left bg-gradient-to-r from-[#FF7043]/60 via-[#FF7043] to-[#22C55E]/70"
              />
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {WORKFLOW_STEPS.map((item, index) => (
                <motion.div
                  key={item.step}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.98 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.1,
                    ease: EASE_OUT_EXPO,
                  }}
                  whileHover={prefersReduced ? undefined : { y: -3 }}
                  className="relative flex flex-col justify-between rounded-xl border border-[#2B2C32] bg-[#1C1D22]/90 p-6 transition-colors hover:border-[#3A3B43]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#FF7043]/35 bg-[#101114] font-mono text-xs font-semibold text-[#FF7043]">
                        {item.step}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#92939B]">
                        {item.pill}
                      </span>
                    </div>
                    <h3 className="mt-5 text-base font-semibold text-[#F5F3EF]">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#92939B]">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Feature Showcase — Varied Asymmetric Grid */}
      <section
        id="features"
        className="relative scroll-mt-20 border-t border-[#2B2C32] bg-[#101114] py-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-60"
          style={{
            background:
              'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(255, 112, 67, 0.06), transparent 70%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              className="max-w-xl"
            >
              <div className="mb-4 flex flex-wrap gap-2">
                <AnimatedPill code="03" label="Skill Gap Analysis" />
                <AnimatedPill code="04" label="Interview Preparation" delay={0.08} />
              </div>
              <h2 className="text-2xl font-semibold tracking-tight text-[#F5F3EF] sm:text-4xl">
                Five focused tools. One shared career graph.
              </h2>
            </motion.div>

            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            >
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F5F3EF] transition-colors hover:text-[#FF7043]"
              >
                <span>Create a free account</span>
                <ArrowUpRight size={15} />
              </Link>
            </motion.div>
          </div>

          {/* Row 1: Two wide editorial panels with distinct left/right entrances */}
          <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-2">
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -18 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.48, ease: EASE_OUT_EXPO }}
              whileHover={prefersReduced ? undefined : { y: -2 }}
              className="rounded-xl border border-[#2B2C32] bg-[#17181C] p-7 transition-colors hover:border-[#3A3B43]"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#2B2C32] bg-[#1C1D22] text-[#FF7043]">
                  <FileSearch size={18} />
                </div>
                <AnimatedPill label="ATS Compatibility" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-[#F5F3EF]">AI Resume Analysis</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#92939B]">
                Structured PDF & DOCX extraction, categorized skill verification against your
                experience bullets, and an objective ATS parseability audit.
              </p>

              {/* Animated Mini Metric Strip */}
              <div className="mt-5 space-y-2 rounded-lg border border-[#2B2C32] bg-[#101114]/70 p-3.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#92939B]">Sample ATS Parseability Score</span>
                  <span className="font-mono font-semibold text-[#22C55E]">92 / 100</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[#1C1D22]">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: '92%' }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.2, ease: EASE_OUT_EXPO }}
                    className="h-full rounded-full bg-gradient-to-r from-[#FF7043] to-[#22C55E]"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-[#2B2C32] pt-4 text-xs text-[#92939B]">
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
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 18 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.48, ease: EASE_OUT_EXPO }}
              whileHover={prefersReduced ? undefined : { y: -2 }}
              className="rounded-xl border border-[#2B2C32] bg-[#17181C] p-7 transition-colors hover:border-[#3A3B43]"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#2B2C32] bg-[#1C1D22] text-[#FF7043]">
                  <Briefcase size={18} />
                </div>
                <AnimatedPill label="Personalized Recommendations" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-[#F5F3EF]">
                Intelligent Job Matching
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#92939B]">
                Filter by location, experience level, salary band, and job type. Every listing shows
                a transparent match percentage and recruiter context before you apply.
              </p>

              {/* Animated Mini Match Strip */}
              <div className="mt-5 space-y-2 rounded-lg border border-[#2B2C32] bg-[#101114]/70 p-3.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#92939B]">Role Skill Graph Alignment</span>
                  <span className="font-mono font-semibold text-[#FF7043]">94% Match</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[#1C1D22]">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: '94%' }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.25, ease: EASE_OUT_EXPO }}
                    className="h-full rounded-full bg-[#FF7043]"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-[#2B2C32] pt-4 text-xs text-[#92939B]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-[#22C55E]" /> Match percentage
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-[#22C55E]" /> 1-click Save & Apply
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-[#22C55E]" /> AI Tailor & Cover Letter
                </span>
              </div>
            </motion.div>
          </div>

          {/* Row 2: Three compact vertical cards with staggered upward reveal */}
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                icon: TrendingUp,
                pill: 'Skill Development',
                title: 'Skill Gap Analysis',
                description:
                  'Compare your verified skills against target roles and follow a prioritized learning roadmap.',
              },
              {
                icon: MessageSquare,
                pill: 'Interview Prep',
                title: 'AI Mock Interviews',
                description:
                  'Generate role-specific questions, practice in a chat-based studio, and review structured STAR evaluations.',
              },
              {
                icon: Kanban,
                pill: 'Pipeline Velocity',
                title: 'Application Tracking',
                description:
                  'Track every opportunity across Applied, Under Review, Interview, Selected, and Rejected stages with timeline notes.',
              },
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.42,
                    delay: idx * 0.09,
                    ease: EASE_OUT_EXPO,
                  }}
                  whileHover={prefersReduced ? undefined : { y: -3 }}
                  className="rounded-xl border border-[#2B2C32] bg-[#1C1D22] p-6 transition-colors hover:border-[#3A3B43]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Icon size={18} className="text-[#FF7043]" />
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#92939B]">
                      {card.pill}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#F5F3EF]">{card.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#92939B]">
                    {card.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials / Stories */}
      <section
        id="testimonials"
        className="scroll-mt-20 border-t border-[#2B2C32] bg-gradient-to-b from-[#17181C]/65 to-[#101114] py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="max-w-xl"
          >
            <AnimatedPill label="Candidate Stories" className="mb-4" />
            <h2 className="text-2xl font-semibold tracking-tight text-[#F5F3EF] sm:text-4xl">
              Trusted by candidates who treat job search seriously.
            </h2>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t, idx) => (
              <motion.blockquote
                key={t.name}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.44,
                  delay: idx * 0.1,
                  ease: EASE_OUT_EXPO,
                }}
                whileHover={prefersReduced ? undefined : { y: -2 }}
                className="flex flex-col justify-between rounded-xl border border-[#2B2C32] bg-[#1C1D22] p-6 transition-colors hover:border-[#3A3B43]"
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
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
            className="relative flex flex-col items-start justify-between gap-8 overflow-hidden rounded-xl border border-[#2B2C32] bg-[#17181C] p-8 md:flex-row md:items-center md:p-12"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#FF7043]/10 blur-3xl"
            />
            <div className="relative z-10 max-w-xl">
              <h2 className="text-2xl font-semibold tracking-tight text-[#F5F3EF] sm:text-3xl">
                Ready to run a sharper job search?
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#92939B]">
                Start with a clean workspace, upload your resume, and see your real match scores in
                under a minute.
              </p>
            </div>
            <div className="relative z-10 flex flex-wrap items-center gap-3">
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="inline-flex items-center gap-2 rounded-md bg-[#FF7043] px-5 py-2.5 text-sm font-semibold text-[#101114] transition-colors hover:bg-[#F45B2A]"
              >
                <span>{isAuthenticated ? 'Open Dashboard' : 'Get Started Free'}</span>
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
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center">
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
