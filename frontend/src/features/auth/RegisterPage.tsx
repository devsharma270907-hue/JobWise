import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useAuth } from '../../auth/AuthProvider';
import { JobWiseLogo } from '../../components/ui/JobWiseLogo';
import {
  ArrowRight,
  Lock,
  Mail,
  User,
  AlertCircle,
  GraduationCap,
  Briefcase,
  Zap,
  Eye,
  EyeOff,
  CheckCircle2,
  CircleDot,
  Loader2,
} from 'lucide-react';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const RegisterPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<'student' | 'switcher' | 'freelancer'>('student');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();

  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isPasswordValid = hasMinLength && hasUppercase && hasNumber;

  const stepMotion = (delay: number) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 8 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.26, delay, ease: EASE_OUT },
        };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password && !isPasswordValid) {
      setError('Please ensure your password meets all 3 requirements below.');
      return;
    }

    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password, role);
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      const resp = err.response?.data?.error;
      if (resp?.fields) {
        const messages = Object.entries(resp.fields)
          .map(([, msgs]: [string, any]) => `${Array.isArray(msgs) ? msgs.join(', ') : msgs}`)
          .join('. ');
        setError(messages || resp.message || 'Validation failed');
      } else {
        setError(resp?.message || 'Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const roles: Array<{
    id: 'student' | 'switcher' | 'freelancer';
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'student', label: 'Student', icon: <GraduationCap size={14} /> },
    { id: 'switcher', label: 'Switcher', icon: <Briefcase size={14} /> },
    { id: 'freelancer', label: 'Freelancer', icon: <Zap size={14} /> },
  ];

  return (
    <div>
      <div className="mb-6">
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.28, delay: 0.03, ease: EASE_OUT }}
          className="inline-block"
        >
          <JobWiseLogo variant="horizontal" tone="light" size="md" />
        </motion.div>

        <motion.h2
          {...stepMotion(0.06)}
          className="mt-5 text-2xl font-semibold tracking-[-0.03em] text-[#F5F3EF]"
        >
          Create your workspace.
        </motion.h2>
        <motion.p {...stepMotion(0.1)} className="mt-1 text-sm text-[#92939B]">
          Start with a fresh account and browse open roles right away.
        </motion.p>
      </div>

      {error && (
        <div className="mb-5 flex items-start gap-2 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs text-[#EF4444]">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <motion.div {...stepMotion(0.14)}>
          <label htmlFor="reg-name" className="mb-1.5 block text-xs font-medium text-[#F5F3EF]">
            Full name
          </label>
          <div className="group relative">
            <User
              size={15}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#686973] transition-colors duration-200 group-focus-within:text-[#FF7043]"
            />
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              enterKeyHint="next"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Morgan"
              className="w-full rounded-lg border border-[#2B2C32] bg-[#101114] py-2.5 pr-3.5 pl-10 text-base text-[#F5F3EF] outline-none transition-all duration-200 placeholder:text-[#686973] focus:border-[#FF7043] focus:ring-2 focus:ring-[#FF7043]/15 sm:text-sm"
            />
          </div>
        </motion.div>

        <motion.div {...stepMotion(0.18)}>
          <label htmlFor="reg-email" className="mb-1.5 block text-xs font-medium text-[#F5F3EF]">
            Email address
          </label>
          <div className="group relative">
            <Mail
              size={15}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#686973] transition-colors duration-200 group-focus-within:text-[#FF7043]"
            />
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              enterKeyHint="next"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
              className="w-full rounded-lg border border-[#2B2C32] bg-[#101114] py-2.5 pr-3.5 pl-10 text-base text-[#F5F3EF] outline-none transition-all duration-200 placeholder:text-[#686973] focus:border-[#FF7043] focus:ring-2 focus:ring-[#FF7043]/15 sm:text-sm"
            />
          </div>
        </motion.div>

        <motion.div {...stepMotion(0.22)}>
          <label className="mb-1.5 block text-xs font-medium text-[#F5F3EF]">Career track</label>
          <div className="grid grid-cols-3 gap-2">
            {roles.map((r) => {
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-medium transition-all duration-150 ${
                    active
                      ? 'border-[#FF7043] bg-[#FF7043]/12 text-[#FF7043]'
                      : 'border-[#2B2C32] bg-[#101114] text-[#92939B] hover:border-[#3A3B43] hover:text-[#F5F3EF]'
                  }`}
                >
                  {r.icon}
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        <motion.div {...stepMotion(0.26)}>
          <label htmlFor="reg-password" className="mb-1.5 block text-xs font-medium text-[#F5F3EF]">
            Password
          </label>
          <div className="group relative">
            <Lock
              size={15}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#686973] transition-colors duration-200 group-focus-within:text-[#FF7043]"
            />
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              enterKeyHint="go"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 8 chars, 1 uppercase & 1 number"
              className="w-full rounded-lg border border-[#2B2C32] bg-[#101114] py-2.5 pr-10 pl-10 text-base text-[#F5F3EF] outline-none transition-all duration-200 placeholder:text-[#686973] focus:border-[#FF7043] focus:ring-2 focus:ring-[#FF7043]/15 sm:text-sm"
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

          <div className="mt-2.5 flex flex-wrap gap-3 text-[11px]">
            {[
              { ok: hasMinLength, label: '8+ chars' },
              { ok: hasUppercase, label: '1 uppercase' },
              { ok: hasNumber, label: '1 number' },
            ].map((req) => (
              <span
                key={req.label}
                className={`inline-flex items-center gap-1 transition-colors ${
                  req.ok ? 'text-[#22C55E]' : 'text-[#686973]'
                }`}
              >
                {req.ok ? <CheckCircle2 size={12} /> : <CircleDot size={12} />}
                {req.label}
              </span>
            ))}
          </div>
        </motion.div>

        <motion.div {...stepMotion(0.3)}>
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
                <span>Creating account...</span>
              </>
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight size={15} />
              </>
            )}
          </motion.button>
        </motion.div>
      </form>

      <motion.div
        {...stepMotion(0.34)}
        className="mt-6 border-t border-[#2B2C32] pt-4 text-center text-xs text-[#92939B]"
      >
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-[#FF7043] transition-colors hover:text-[#FF8A65] hover:underline"
        >
          Sign in
        </Link>
      </motion.div>
    </div>
  );
};
