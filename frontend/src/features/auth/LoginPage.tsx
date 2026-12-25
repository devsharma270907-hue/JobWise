import React, { useEffect, useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../auth/AuthProvider';
import {
  ArrowRight,
  Lock,
  Mail,
  AlertCircle,
  Sparkles,
  Eye,
  EyeOff,
  Loader2,
  Info,
} from 'lucide-react';
import { JobWiseLogo } from '../../components/ui/JobWiseLogo';
import skylineImg from '../../assets/login-skyline.jpg';

const ROTATING_PHRASES = [
  'Discover your next opportunity.',
  'Turn your skills into possibilities.',
  'Build a career worth pursuing.',
  'Make your next move count.',
];

const TICKER_STEPS = ['DISCOVER', 'PREPARE', 'APPLY', 'GROW', 'SUCCEED'];

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState(() => localStorage.getItem('jobwise_remember_email') || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() =>
    Boolean(localStorage.getItem('jobwise_remember_email'))
  );
  const [showForgotHint, setShowForgotHint] = useState(false);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';

  useEffect(() => {
    const id = window.setInterval(() => {
      setPhraseIdx((prev) => (prev + 1) % ROTATING_PHRASES.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (rememberMe) {
        localStorage.setItem('jobwise_remember_email', email.trim());
      } else {
        localStorage.removeItem('jobwise_remember_email');
      }
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err: any) {
      const resp = err.response?.data?.error;
      if (resp?.fields) {
        const messages = Object.entries(resp.fields)
          .map(([, msgs]: [string, any]) => `${Array.isArray(msgs) ? msgs.join(', ') : msgs}`)
          .join('. ');
        setError(messages || resp.message || 'Invalid email or password');
      } else {
        setError(resp?.message || 'Invalid email or password');
      }
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = () => {
    setEmail('demo@jobwise.ai');
    setPassword('DemoPass123!');
  };

  const headlineWords = ['Your', 'potential', 'deserves', 'a', 'direction.'];

  return (
    <div className="flex min-h-screen flex-col bg-[#101114] text-[#F5F3EF] lg:flex-row">
      {/* LEFT PANEL: Cinematic Experience (~58% width on desktop) */}
      <section className="relative flex min-h-[280px] w-full flex-col justify-between overflow-hidden border-b border-[#2B2C32] bg-[#101114] lg:min-h-screen lg:w-[58%] lg:border-r lg:border-b-0">
        {/* Background Skyline Image with Subtle Drift */}
        <img
          src={skylineImg}
          alt=""
          aria-hidden="true"
          className="animate-skyline pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-55 select-none"
        />

        {/* Atmospheric Charcoal + Warm Orange Gradient Overlays */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, rgba(16,17,20,0.92) 0%, rgba(16,17,20,0.58) 50%, rgba(16,17,20,0.92) 100%)',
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

        {/* Top Left Brand Pill */}
        <div className="relative z-10 flex items-center justify-between px-6 pt-6 sm:px-10 sm:pt-8">
          <Link to="/" className="no-underline">
            <JobWiseLogo variant="horizontal" tone="light" size="md" />
          </Link>
          <span className="hidden rounded-full border border-[#2B2C32] bg-[#17181C]/80 px-3 py-1 font-mono text-[11px] text-[#92939B] backdrop-blur-xs sm:inline-flex">
            CAREER OPERATING SYSTEM
          </span>
        </div>

        {/* Center Hero Typography */}
        <div className="relative z-10 my-auto px-6 py-10 sm:px-10 lg:px-14">
          <div className="max-w-xl">
            <h1 className="text-3xl font-semibold tracking-[-0.035em] text-[#F5F3EF] sm:text-5xl sm:leading-[1.06]">
              {headlineWords.map((word, idx) => (
                <motion.span
                  key={word + idx}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.38,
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
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 max-w-md text-sm leading-relaxed text-[#92939B] sm:text-base"
            >
              Discover opportunities. Build your skills. Make your next move count.
            </motion.p>

            {/* Rotating Phrases */}
            <div className="mt-7 hidden h-8 items-center overflow-hidden sm:flex">
              <span className="mr-3 h-px w-6 bg-[#FF7043]" />
              <AnimatePresence mode="wait">
                <motion.span
                  key={phraseIdx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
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
        <div className="relative z-10 overflow-hidden border-t border-[#2B2C32]/80 bg-[#101114]/70 py-3.5 backdrop-blur-xs">
          <div className="animate-marquee items-center">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center">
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

      {/* RIGHT PANEL: Authentication Experience (~42% width on desktop) */}
      <section className="flex w-full flex-1 flex-col justify-center bg-[#101114] px-5 py-10 sm:px-10 lg:w-[42%] lg:px-12">
        <motion.div
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-[410px] rounded-xl border border-[#2B2C32] bg-[#17181C] p-7 shadow-2xl sm:p-8"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.08 }}
            className="mb-7"
          >
            <JobWiseLogo variant="horizontal" tone="light" size="md" />
            <h2 className="mt-6 text-2xl font-semibold tracking-[-0.025em] text-[#F5F3EF]">
              Welcome back.
            </h2>
            <p className="mt-1.5 text-sm text-[#92939B]">
              Your next opportunity is waiting. Sign in to continue your journey.
            </p>
          </motion.div>

          {error && (
            <div className="mb-5 flex items-start gap-2 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs text-[#EF4444]">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {showForgotHint && (
            <div className="mb-5 flex items-start gap-2 rounded-lg border border-[#FF7043]/35 bg-[#FF7043]/10 px-3.5 py-2.5 text-xs text-[#F5F3EF]">
              <Info size={15} className="mt-0.5 shrink-0 text-[#FF7043]" />
              <span>
                Self-service email reset is not enabled on this server. You can sign in with the demo
                account below or create a new account.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#F5F3EF]">
                Email address
              </label>
              <div className="group relative">
                <Mail
                  size={15}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#686973] transition-colors group-focus-within:text-[#FF7043]"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full rounded-lg border border-[#2B2C32] bg-[#101114] py-2.5 pr-3.5 pl-10 text-sm text-[#F5F3EF] outline-none transition-all placeholder:text-[#686973] focus:border-[#FF7043] focus:ring-2 focus:ring-[#FF7043]/15"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#F5F3EF]">
                Password
              </label>
              <div className="group relative">
                <Lock
                  size={15}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#686973] transition-colors group-focus-within:text-[#FF7043]"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-[#2B2C32] bg-[#101114] py-2.5 pr-10 pl-10 text-sm text-[#F5F3EF] outline-none transition-all placeholder:text-[#686973] focus:border-[#FF7043] focus:ring-2 focus:ring-[#FF7043]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-1 text-[#686973] transition-colors hover:text-[#F5F3EF]"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex cursor-pointer items-center gap-2 text-[#92939B] select-none hover:text-[#F5F3EF]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-[#2B2C32] bg-[#101114] accent-[#FF7043]"
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                onClick={() => setShowForgotHint((prev) => !prev)}
                className="font-medium text-[#92939B] transition-colors hover:text-[#FF7043]"
              >
                Forgot password?
              </button>
            </div>

            <motion.button
              whileHover={loading ? undefined : { y: -1 }}
              whileTap={loading ? undefined : { scale: 0.985 }}
              type="submit"
              disabled={loading}
              style={{
                background: 'linear-gradient(135deg, #FF7043 0%, #F45B2A 100%)',
              }}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-[#101114] shadow-lg transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={15} />
                </>
              )}
            </motion.button>
          </form>

          <button
            type="button"
            onClick={fillDemoAccount}
            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#3A3B43] bg-[#1C1D22] px-3 py-2 text-xs font-medium text-[#92939B] transition-colors hover:border-[#FF7043] hover:text-[#FF7043]"
          >
            <Sparkles size={13} />
            <span>Fill Demo Credentials</span>
          </button>

          <div className="mt-6 border-t border-[#2B2C32] pt-4 text-center text-xs text-[#92939B]">
            Don’t have an account?{' '}
            <Link to="/register" className="font-semibold text-[#FF7043] hover:underline">
              Create account
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
};
