import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useAuth } from '../../auth/AuthProvider';
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  Mail,
  AlertCircle,
  Sparkles,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { JobWiseLogo } from '../../components/ui/JobWiseLogo';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState(() => localStorage.getItem('jobwise_remember_email') || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() =>
    Boolean(localStorage.getItem('jobwise_remember_email'))
  );
  const [viewMode, setViewMode] = useState<'signin' | 'forgot'>('signin');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';

  const stepMotion = (delay: number, extraInitial?: Record<string, number>) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 8, ...extraInitial },
          animate: { opacity: 1, y: 0, scale: 1 },
          transition: { duration: 0.28, delay, ease: EASE_OUT },
        };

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

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setForgotSent(true);
  };

  const fillDemoAccount = () => {
    setError(null);
    setEmail('demo@jobwise.ai');
    setPassword('DemoPass123!');
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {viewMode === 'signin' ? (
        <motion.div
          key="signin-view"
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: EASE_OUT }}
        >
          <div className="mb-7">
            {/* 1. Logo fades & scales into view */}
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.04, ease: EASE_OUT }}
              className="inline-block"
            >
              <JobWiseLogo variant="horizontal" tone="light" size="md" />
            </motion.div>

            {/* 2. Welcome back heading slides upward & fades in */}
            <motion.h2
              {...stepMotion(0.08)}
              className="mt-6 text-2xl font-semibold tracking-[-0.03em] text-[#F5F3EF]"
            >
              Welcome back.
            </motion.h2>

            {/* 3. Supporting description */}
            <motion.p
              {...stepMotion(0.12)}
              className="mt-1.5 text-sm leading-relaxed text-[#92939B]"
            >
              Your next opportunity is waiting. Sign in to continue your journey.
            </motion.p>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="mb-5 flex items-start gap-2 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs text-[#EF4444]"
              >
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 4. Email address field */}
            <motion.div {...stepMotion(0.16)}>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-medium text-[#F5F3EF]"
              >
                Email address
              </label>
              <div className="group relative">
                <Mail
                  size={15}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#686973] transition-colors duration-200 group-focus-within:text-[#FF7043]"
                />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  enterKeyHint="next"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full rounded-lg border border-[#2B2C32] bg-[#101114] py-2.5 pr-3.5 pl-10 text-base text-[#F5F3EF] outline-none transition-all duration-200 placeholder:text-[#686973] focus:border-[#FF7043] focus:ring-2 focus:ring-[#FF7043]/15 sm:text-sm"
                />
              </div>
            </motion.div>

            {/* 5. Password field */}
            <motion.div {...stepMotion(0.2)}>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-medium text-[#F5F3EF]"
              >
                Password
              </label>
              <div className="group relative">
                <Lock
                  size={15}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#686973] transition-colors duration-200 group-focus-within:text-[#FF7043]"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  enterKeyHint="go"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-[#2B2C32] bg-[#101114] py-2.5 pr-10 pl-10 text-base text-[#F5F3EF] outline-none transition-all duration-200 placeholder:text-[#686973] focus:border-[#FF7043] focus:ring-2 focus:ring-[#FF7043]/15 sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-1 text-[#686973] transition-colors duration-150 hover:text-[#F5F3EF]"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </motion.div>

            {/* 6. Remember me & Forgot Password links */}
            <motion.div {...stepMotion(0.24)} className="flex items-center justify-between text-xs">
              <label className="inline-flex cursor-pointer items-center gap-2 text-[#92939B] transition-colors select-none hover:text-[#F5F3EF]">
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
                onClick={() => {
                  setForgotEmail(email);
                  setForgotSent(false);
                  setViewMode('forgot');
                }}
                className="font-medium text-[#92939B] transition-colors duration-150 hover:text-[#FF7043]"
              >
                Forgot password?
              </button>
            </motion.div>

            {/* 7. Sign In button with subtle scale transition */}
            <motion.div {...stepMotion(0.28, { scale: 0.96, y: 6 })}>
              <motion.button
                whileHover={loading || prefersReduced ? undefined : { y: -1 }}
                whileTap={loading || prefersReduced ? undefined : { scale: 0.985 }}
                type="submit"
                disabled={loading}
                style={{
                  background: 'linear-gradient(135deg, #FF7043 0%, #F45B2A 100%)',
                }}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-[#101114] shadow-lg transition-all duration-200 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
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
            </motion.div>
          </form>

          {/* 8. Demo credentials button */}
          <motion.div {...stepMotion(0.32)}>
            <button
              type="button"
              onClick={fillDemoAccount}
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#3A3B43] bg-[#1C1D22] px-3 py-2 text-xs font-medium text-[#92939B] transition-all duration-200 hover:border-[#FF7043] hover:bg-[#22232A] hover:text-[#FF7043]"
            >
              <Sparkles size={13} />
              <span>Fill Demo Credentials</span>
            </button>
          </motion.div>

          {/* 9. Create Account section fades in last */}
          <motion.div
            {...stepMotion(0.36)}
            className="mt-6 border-t border-[#2B2C32] pt-4 text-center text-xs text-[#92939B]"
          >
            Don’t have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#FF7043] transition-colors hover:text-[#FF8A65] hover:underline"
            >
              Create account
            </Link>
          </motion.div>
        </motion.div>
      ) : (
        <motion.div
          key="forgot-view"
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: EASE_OUT }}
        >
          <div className="mb-6">
            <JobWiseLogo variant="horizontal" tone="light" size="md" />
            <motion.h2
              {...stepMotion(0.05)}
              className="mt-6 text-2xl font-semibold tracking-[-0.03em] text-[#F5F3EF]"
            >
              Reset password.
            </motion.h2>
            <motion.p
              {...stepMotion(0.09)}
              className="mt-1.5 text-sm leading-relaxed text-[#92939B]"
            >
              Enter your account email and we’ll check recovery options for your workspace.
            </motion.p>
          </div>

          {forgotSent ? (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4 rounded-lg border border-[#22C55E]/35 bg-[#22C55E]/10 p-4 text-xs leading-relaxed text-[#F5F3EF]"
            >
              <div className="flex items-center gap-2 font-semibold text-[#22C55E]">
                <CheckCircle2 size={15} />
                <span>Recovery Guidance</span>
              </div>
              <p className="text-[#B4B5BD]">
                Self-service email reset is currently disabled in this demo environment. You can
                return to Sign In and use <span className="font-medium text-[#F5F3EF]">Fill Demo Credentials</span> or register a new workspace.
              </p>
            </motion.div>
          ) : (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <motion.div {...stepMotion(0.13)}>
                <label
                  htmlFor="forgot-email"
                  className="mb-1.5 block text-xs font-medium text-[#F5F3EF]"
                >
                  Email address
                </label>
                <div className="group relative">
                  <Mail
                    size={15}
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#686973] transition-colors duration-200 group-focus-within:text-[#FF7043]"
                  />
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full rounded-lg border border-[#2B2C32] bg-[#101114] py-2.5 pr-3.5 pl-10 text-sm text-[#F5F3EF] outline-none transition-all duration-200 placeholder:text-[#686973] focus:border-[#FF7043] focus:ring-2 focus:ring-[#FF7043]/15"
                  />
                </div>
              </motion.div>

              <motion.div {...stepMotion(0.17)}>
                <button
                  type="submit"
                  style={{
                    background: 'linear-gradient(135deg, #FF7043 0%, #F45B2A 100%)',
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-[#101114] shadow-lg transition-all duration-200 hover:brightness-105"
                >
                  <span>Check Recovery Options</span>
                  <ArrowRight size={15} />
                </button>
              </motion.div>
            </form>
          )}

          <motion.div
            {...stepMotion(0.2)}
            className="mt-6 border-t border-[#2B2C32] pt-4 text-center"
          >
            <button
              type="button"
              onClick={() => setViewMode('signin')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#92939B] transition-colors hover:text-[#FF7043]"
            >
              <ArrowLeft size={13} />
              <span>Back to Sign In</span>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
