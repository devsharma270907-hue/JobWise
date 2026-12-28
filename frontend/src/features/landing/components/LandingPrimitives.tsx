import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { AnimatedNumber } from '../../../components/ui/MotionPrimitives';
import { JobWiseLogo } from '../../../components/ui/JobWiseLogo';
import heroPoster from '../../../assets/login-skyline.jpg';

export type PreviewTab = 'Overview' | 'Find Jobs' | 'Resume Analysis' | 'Mock Interviews';

interface AnimatedPillProps {
  code?: string;
  label: string;
  float?: boolean;
  delay?: number;
  className?: string;
}

export const AnimatedPill: React.FC<AnimatedPillProps> = ({
  code,
  label,
  float = false,
  delay = 0,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.9, y: 12 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{
        type: 'spring',
        stiffness: 340,
        damping: 26,
        delay,
      }}
      whileHover={prefersReduced ? undefined : { y: -2 }}
      className={`group inline-flex items-center gap-2 rounded-full border border-[#2B2C32] bg-[#17181C]/90 px-3.5 py-1.5 text-[11px] font-medium tracking-wider text-[#92939B] backdrop-blur-md transition-colors duration-200 hover:border-[#FF7043]/45 hover:bg-[#1E1F26] hover:text-[#F5F3EF] ${
        float && !prefersReduced ? 'animate-float-gentle' : ''
      } ${className}`}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF7043] transition-transform duration-200 group-hover:scale-125" />
      {code && (
        <span className="font-mono text-[10px] font-semibold text-[#FF7043]">{code}</span>
      )}
      {code && <span className="text-[#3A3B43]">—</span>}
      <span className="uppercase">{label}</span>
    </motion.div>
  );
};

export const HeroBackgroundVideo: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [isDesktopViewport, setIsDesktopViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktopViewport(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const showVideo = !prefersReduced && !videoFailed && isDesktopViewport;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#101114]"
    >
      {/* Static / Animated Fallback Backdrop (always rendered beneath video) */}
      <div
        className={`absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-700 ${
          !prefersReduced ? 'animate-skyline' : ''
        } ${showVideo && videoReady ? 'opacity-25' : 'opacity-55'}`}
        style={{
          backgroundImage: `url(${heroPoster})`,
          filter: 'brightness(0.45) contrast(1.1) saturate(0.7)',
        }}
      />

      {/* Architectural SVG Grid Fallback Accent */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.07]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="hero-arch-grid" width="64" height="64" patternUnits="userSpaceOnUse">
            <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#F5F3EF" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hero-arch-grid)" />
      </svg>

      {/* Locally Hosted Optimized Looping Video */}
      {showVideo && (
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={heroPoster}
          onCanPlay={() => setVideoReady(true)}
          onError={() => setVideoFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            filter: 'brightness(0.42) contrast(1.1) saturate(0.72)',
          }}
        >
          <source src="/hero-bg.mp4" type="video/mp4" />
        </video>
      )}

      {/* Cinematic Warm Orange Ambient Highlight & Deep Charcoal Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 72% 24%, rgba(255, 112, 67, 0.14), transparent 65%), radial-gradient(ellipse 65% 60% at 18% 35%, rgba(16, 17, 20, 0.78), transparent 72%)',
        }}
      />

      {/* Readability Gradient Overlay & Seamless #101114 Bottom Blend */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(16,17,20,0.68) 0%, rgba(16,17,20,0.48) 38%, rgba(16,17,20,0.88) 78%, #101114 100%)',
        }}
      />

      {/* Fine Editorial Grain */}
      <div className="noise-overlay absolute inset-0" />
    </div>
  );
};

export const InteractiveDashboardPreview: React.FC = () => {
  const [previewTab, setPreviewTab] = useState<PreviewTab>('Overview');
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-xl border border-[#2B2C32] bg-[#17181C]/95 shadow-[0_28px_90px_-20px_rgba(0,0,0,0.85)] backdrop-blur-md"
    >
      {/* Subtle Top Orange Edge Highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FF7043]/50 to-transparent"
      />

      {/* Window Chrome */}
      <div className="flex items-center justify-between border-b border-[#2B2C32] bg-[#101114]/90 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#2B2C32]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#2B2C32]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#2B2C32]" />
        </div>
        <div className="rounded border border-[#2B2C32] bg-[#17181C] px-3 py-0.5 font-mono text-[11px] text-[#92939B]">
          app.jobwise.ai/dashboard
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#92939B]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
          <span>Live</span>
        </div>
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

        {/* Mobile Preview Tabs */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-[#2B2C32] bg-[#141519] px-4 py-2.5 md:hidden">
          {(['Overview', 'Find Jobs', 'Resume Analysis', 'Mock Interviews'] as PreviewTab[]).map(
            (tab) => {
              const active = previewTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPreviewTab(tab)}
                  className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#1C1D22] text-[#F5F3EF] ring-1 ring-[#2B2C32]'
                      : 'text-[#92939B]'
                  }`}
                >
                  {tab}
                </button>
              );
            }
          )}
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
                    { label: 'Profile Completion', num: 94, suffix: '%', note: 'Verified skills' },
                    { label: 'Resume Score', num: 92, suffix: '', note: '+8 this week' },
                    { label: 'Applications', num: 14, suffix: '', note: '5 active loops' },
                    { label: 'Interviews', num: 3, suffix: '', note: '2 technical rounds' },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="rounded-lg border border-[#2B2C32] bg-[#1C1D22] p-3.5 transition-colors hover:border-[#3A3B43]"
                    >
                      <div className="text-[11px] font-medium text-[#92939B]">{kpi.label}</div>
                      <div className="mt-1 text-xl font-semibold tabular-nums text-[#F5F3EF]">
                        <AnimatedNumber value={kpi.num} suffix={kpi.suffix} />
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
                      { role: 'Senior Frontend Engineer', company: 'Linear', loc: 'Remote', fit: 94 },
                      { role: 'Staff Systems Engineer', company: 'Stripe', loc: 'San Francisco, CA', fit: 91 },
                      { role: 'Product Engineer', company: 'Raycast', loc: 'London / Remote', fit: 88 },
                    ].map((row, idx) => (
                      <div
                        key={row.role}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs transition-colors hover:bg-[#23242B]/60"
                      >
                        <div className="min-w-0 truncate">
                          <span className="font-medium text-[#F5F3EF]">{row.role}</span>
                          <span className="mx-2 text-[#2B2C32]">•</span>
                          <span className="text-[#92939B]">
                            {row.company} · {row.loc}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2.5">
                          <div className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-[#101114] sm:block">
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: `${row.fit}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.7, delay: 0.15 + idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                              className="h-full rounded-full bg-[#FF7043]"
                            />
                          </div>
                          <span className="rounded border border-[#FF7043]/30 bg-[#FF7043]/12 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#FF7043]">
                            {row.fit}%
                          </span>
                        </div>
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
                  <div
                    key={j.role}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#2B2C32] bg-[#1C1D22] p-4 text-xs transition-colors hover:border-[#3A3B43]"
                  >
                    <div>
                      <div className="font-semibold text-[#F5F3EF]">{j.role}</div>
                      <div className="mt-0.5 text-[#92939B]">{j.company} · {j.comp}</div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {j.tags.map((t) => (
                          <span key={t} className="rounded border border-[#2B2C32] bg-[#101114] px-2 py-0.5 text-[10px] text-[#92939B]">
                            {t}
                          </span>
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
                  <div className="mt-3 space-y-2.5">
                    {[
                      { label: 'Parseability', val: 94 },
                      { label: 'Quantified Impact', val: 89 },
                      { label: 'Brevity', val: 91 },
                    ].map((m) => (
                      <div key={m.label} className="space-y-1 font-mono">
                        <div className="flex justify-between">
                          <span className="text-[#92939B]">{m.label}</span>
                          <span className="text-[#F5F3EF]">{m.val}/100</span>
                        </div>
                        <div className="h-1 overflow-hidden rounded-full bg-[#101114]">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${m.val}%` }}
                            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                            className="h-full rounded-full bg-[#22C55E]"
                          />
                        </div>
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
  );
};
