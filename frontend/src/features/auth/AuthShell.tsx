import React, { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { JobWiseLogo } from '../../components/ui/JobWiseLogo';
import skylineImg from '../../assets/login-skyline.jpg';

const ROTATING_PHRASES = [
  'Discover your next opportunity.',
  'Turn your skills into possibilities.',
  'Build a career worth pursuing.',
  'Make your next move count.',
];

const TICKER_STEPS = ['DISCOVER', 'PREPARE', 'APPLY', 'GROW', 'SUCCEED'];
const HEADLINE_WORDS = ['Your', 'potential', 'deserves', 'a', 'direction.'];

export const AuthShell: React.FC = () => {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [isDesktopViewport, setIsDesktopViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const prefersReduced = useReducedMotion();
  const location = useLocation();

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktopViewport(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const showVideo = !prefersReduced && !videoFailed && isDesktopViewport;

  useEffect(() => {
    const id = window.setInterval(() => {
      setPhraseIdx((prev) => (prev + 1) % ROTATING_PHRASES.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex min-h-[100dvh] flex-col overflow-x-clip bg-[#101114] text-[#F5F3EF] lg:flex-row">
      {/* LEFT PANEL: Cinematic Experience (~58% width on desktop) */}
      <section className="relative flex min-h-[175px] w-full flex-col justify-between overflow-hidden border-b border-[#2B2C32] bg-[#101114] sm:min-h-[220px] lg:min-h-[100dvh] lg:w-[58%] lg:border-r lg:border-b-0">
        {/* Static / Animated Poster Fallback Layer */}
        <img
          src={skylineImg}
          alt=""
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 select-none ${
            !prefersReduced ? 'animate-skyline' : ''
          } ${showVideo && videoReady ? 'opacity-20' : 'opacity-55'}`}
          style={{
            filter: 'brightness(0.55) contrast(1.08) saturate(0.78)',
          }}
        />

        {/* Locally Hosted Cinematic Looping Skyline Video */}
        {showVideo && (
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={skylineImg}
            onCanPlay={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 select-none ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              filter: 'brightness(0.46) contrast(1.1) saturate(0.76)',
            }}
          >
            <source src="/login-bg.mp4" type="video/mp4" />
          </video>
        )}

        {/* Atmospheric Charcoal + Warm Orange Gradient Overlays */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, rgba(16,17,20,0.92) 0%, rgba(16,17,20,0.52) 50%, rgba(16,17,20,0.92) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 55% at 20% 80%, rgba(255, 112, 67, 0.22), transparent 70%), radial-gradient(ellipse 50% 40% at 85% 15%, rgba(255, 112, 67, 0.12), transparent 65%)',
          }}
        />
        <div aria-hidden="true" className="noise-overlay pointer-events-none absolute inset-0" />

        {/* Subtle Architectural Forward-Path Lines */}
        <svg
          aria-hidden="true"
          viewBox="0 0 800 600"
          fill="none"
          className="pointer-events-none absolute right-0 bottom-12 hidden h-[360px] w-[480px] opacity-25 lg:block"
        >
          <path d="M120 520L360 280H620" stroke="#FF7043" strokeWidth="1" strokeOpacity="0.45" />
          <path d="M220 560L440 340H740" stroke="#F5F3EF" strokeWidth="1" strokeOpacity="0.2" />
        </svg>

        {/* Top Left Brand */}
        <div className="relative z-10 flex items-center justify-between px-6 pt-6 sm:px-10 sm:pt-8">
          <Link to="/" className="no-underline">
            <JobWiseLogo variant="horizontal" tone="light" size="md" />
          </Link>
        </div>

        {/* Center Hero Typography */}
        <div className="relative z-10 my-auto px-5 py-6 sm:px-10 sm:py-10 lg:px-14">
          <div className="max-w-xl">
            <h1 className="text-3xl font-semibold tracking-[-0.035em] text-[#F5F3EF] sm:text-5xl sm:leading-[1.06]">
              {HEADLINE_WORDS.map((word, idx) => (
                <motion.span
                  key={word + idx}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.42,
                    delay: 0.06 * idx,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`mr-[0.26em] inline-block ${
                    word === 'direction.' ? 'text-[#FF7043]' : ''
                  }`}
                >
                  {word}
                </motion.span>
              ))}
            </h1>

            <motion.p
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 max-w-md text-sm leading-relaxed text-[#B4B5BD] sm:text-base"
            >
              Discover opportunities. Build your skills. Make your next move count.
            </motion.p>

            {/* Rotating Career Phrases */}
            <div className="mt-7 hidden h-8 items-center overflow-hidden sm:flex">
              <span className="mr-3 h-px w-6 bg-[#FF7043]" />
              <AnimatePresence mode="wait">
                <motion.span
                  key={phraseIdx}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="text-sm font-medium tracking-tight text-[#F5F3EF]"
                >
                  {ROTATING_PHRASES[phraseIdx]}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Bottom Career Journey Ticker */}
        <div className="relative z-10 hidden overflow-hidden border-t border-[#2B2C32]/80 bg-[#101114]/75 py-3.5 backdrop-blur-xs sm:block">
          <div className="animate-marquee items-center">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-center">
                {TICKER_STEPS.map((word) => (
                  <div key={`${dup}-${word}`} className="flex items-center">
                    <span className="px-5 font-mono text-xs font-semibold tracking-[0.22em] text-[#F5F3EF]/85 sm:text-sm">
                      {word}
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF7043]" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RIGHT PANEL: Authentication Card (~42% width on desktop) */}
      <section className="flex w-full flex-1 flex-col justify-center bg-[#101114] px-4 py-6 sm:px-10 sm:py-10 lg:w-[42%] lg:px-12">
        <motion.div
          layout
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            type: 'spring',
            stiffness: 320,
            damping: 26,
            mass: 0.9,
          }}
          className="mx-auto w-full max-w-[420px] overflow-hidden rounded-xl border border-[#2B2C32] bg-[#17181C] p-7 shadow-[0_24px_70px_-18px_rgba(0,0,0,0.85)] sm:p-8"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -10 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </section>
    </div>
  );
};
