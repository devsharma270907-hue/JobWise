import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../auth/AuthProvider';
import { ArrowRight, Lock, Mail, AlertCircle, Sparkles } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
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
        className="mx-auto w-full max-w-[400px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-card)] p-7"
      >
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text-main)]">
            Sign in to JobWise
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Enter your credentials to access your career workspace.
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
                placeholder="name@company.com"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pr-3 pl-9 text-sm text-[var(--text-main)] outline-none transition-colors placeholder:text-[var(--text-subtle)] focus:border-[var(--primary)]"
              />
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
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pr-3 pl-9 text-sm text-[var(--text-main)] outline-none transition-colors placeholder:text-[var(--text-subtle)] focus:border-[var(--primary)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{loading ? 'Signing in...' : 'Sign In'}</span>
            {!loading && <ArrowRight size={15} />}
          </button>
        </form>

        <button
          type="button"
          onClick={fillDemoAccount}
          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
        >
          <Sparkles size={13} />
          <span>Fill Demo Credentials</span>
        </button>

        <div className="mt-6 border-t border-[var(--border-subtle)] pt-4 text-center text-xs text-[var(--text-muted)]">
          New to JobWise?{' '}
          <Link to="/register" className="font-semibold text-[var(--primary)] hover:underline">
            Create an account
          </Link>
        </div>
      </motion.div>
    </div>
  );
};
