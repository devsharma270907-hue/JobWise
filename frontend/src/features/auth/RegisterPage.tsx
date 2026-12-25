import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../auth/AuthProvider';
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
} from 'lucide-react';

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

  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isPasswordValid = hasMinLength && hasUppercase && hasNumber;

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

  const roles: Array<{ id: 'student' | 'switcher' | 'freelancer'; label: string; icon: React.ReactNode }> = [
    { id: 'student', label: 'Student', icon: <GraduationCap size={14} /> },
    { id: 'switcher', label: 'Switcher', icon: <Briefcase size={14} /> },
    { id: 'freelancer', label: 'Freelancer', icon: <Zap size={14} /> },
  ];

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[var(--bg-app)] px-4 py-12 text-[var(--text-main)]">
      <div className="mx-auto mb-8 flex items-center gap-2.5">
        <Link to="/" className="flex items-center gap-2.5 text-[var(--text-main)] no-underline">
          <img src="/jobwise-logo.png" alt="JobWise" className="h-7 w-7 rounded object-contain" />
          <span className="text-base font-semibold tracking-tight">JobWise</span>
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto w-full max-w-[430px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-card)] p-7"
      >
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text-main)]">
            Create your workspace
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Start with a fresh account and browse open roles right away.
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2 rounded-lg border border-[var(--danger)]/40 bg-[var(--danger-light)] px-3.5 py-2.5 text-xs text-[var(--danger)]">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-main)]">
              Full name
            </label>
            <div className="relative">
              <User
                size={15}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--text-subtle)]"
              />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Morgan"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pr-3 pl-9 text-sm text-[var(--text-main)] outline-none transition-colors placeholder:text-[var(--text-subtle)] focus:border-[var(--primary)]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-main)]">
              Email address
            </label>
            <div className="relative">
              <Mail
                size={15}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--text-subtle)]"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pr-3 pl-9 text-sm text-[var(--text-main)] outline-none transition-colors placeholder:text-[var(--text-subtle)] focus:border-[var(--primary)]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-main)]">
              Career track
            </label>
            <div className="grid grid-cols-3 gap-2">
              {roles.map((r) => {
                const active = role === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRole(r.id)}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[var(--primary)] bg-[var(--primary-light)] text-[var(--primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    {r.icon}
                    <span>{r.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-main)]">
              Password
            </label>
            <div className="relative">
              <Lock
                size={15}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--text-subtle)]"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars, 1 uppercase & 1 number"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pr-10 pl-9 text-sm text-[var(--text-main)] outline-none transition-colors placeholder:text-[var(--text-subtle)] focus:border-[var(--primary)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--text-subtle)] hover:text-[var(--text-main)]"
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
                  className={`inline-flex items-center gap-1 ${
                    req.ok ? 'text-[var(--success)]' : 'text-[var(--text-subtle)]'
                  }`}
                >
                  {req.ok ? <CheckCircle2 size={12} /> : <CircleDot size={12} />}
                  {req.label}
                </span>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{loading ? 'Creating account...' : 'Create Account'}</span>
            {!loading && <ArrowRight size={15} />}
          </button>
        </form>

        <div className="mt-6 border-t border-[var(--border-subtle)] pt-4 text-center text-xs text-[var(--text-muted)]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[var(--primary)] hover:underline">
            Sign in
          </Link>
        </div>
      </motion.div>
    </div>
  );
};
