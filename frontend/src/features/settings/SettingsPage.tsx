import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Sun, Laptop, Download, Trash2, Check, Zap, X, AlertCircle } from 'lucide-react';
import { useTheme, THEME_PRESETS, type ThemeMode } from '../../lib/theme/ThemeProvider';
import { useAuth } from '../../auth/AuthProvider';
import { useExportUserData, useDeleteAccount } from '../../lib/api/profile';
import { PageTransition } from '../../components/ui/MotionPrimitives';

export const SettingsPage: React.FC = () => {
  const { mode, setMode, accentColor, setPreset } = useTheme();
  const { user, logout } = useAuth();
  const exportMutation = useExportUserData();
  const deleteMutation = useDeleteAccount();
  const [exportMsg, setExportMsg] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [confirmInput, setConfirmInput] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const tokensUsed = user?.aiUsage?.monthlyTokensUsed || 0;
  const tokensBudget = user?.aiUsage?.monthlyBudget || 200000;
  const rawUsedPercent = tokensBudget > 0 ? Math.min(100, (tokensUsed / tokensBudget) * 100) : 0;
  const usedPercentLabel =
    rawUsedPercent > 0 && rawUsedPercent < 1
      ? rawUsedPercent.toFixed(1)
      : Math.round(rawUsedPercent).toString();
  const remainingPercentLabel =
    rawUsedPercent > 0 && rawUsedPercent < 1
      ? (100 - rawUsedPercent).toFixed(1)
      : Math.max(0, 100 - Math.round(rawUsedPercent)).toString();
  const tokensRemaining = Math.max(0, tokensBudget - tokensUsed);

  const modes: Array<{ id: ThemeMode; label: string; icon: React.ReactNode }> = [
    { id: 'dark', label: 'Dark', icon: <Moon size={15} /> },
    { id: 'light', label: 'Light', icon: <Sun size={15} /> },
    { id: 'system', label: 'System', icon: <Laptop size={15} /> },
  ];

  const handleExport = async () => {
    const data = await exportMutation.mutateAsync();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jobwise-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportMsg('Account archive downloaded.');
    setTimeout(() => setExportMsg(null), 3500);
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmInput.trim() !== 'DELETE MY ACCOUNT') {
      setDeleteError('Please type DELETE MY ACCOUNT exactly to confirm.');
      return;
    }
    setDeleteError(null);
    try {
      await deleteMutation.mutateAsync('DELETE MY ACCOUNT');
      await logout();
    } catch (err: any) {
      setDeleteError(err?.response?.data?.error?.message || 'Failed to delete account.');
    }
  };

  return (
    <PageTransition className="space-y-6">
      <div className="border-b border-[var(--border-subtle)] pb-5">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--primary)]">
          Preferences
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-main)]">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Manage appearance, AI usage quota, and account privacy controls.
        </p>
      </div>

      <div className="grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
        {/* Theme Mode */}
        <div className="card-surface space-y-4 p-6">
          <h2 className="text-sm font-semibold text-[var(--text-main)]">Appearance</h2>
          <div className="grid grid-cols-3 gap-2.5">
            {modes.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`flex flex-col items-center gap-1.5 rounded-lg border py-3 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[var(--primary)] bg-[var(--primary-light)] text-[var(--primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-app)] text-[var(--text-muted)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-2">
            <div className="mb-2 text-xs font-medium text-[var(--text-muted)]">Accent Color</div>
            <div className="flex flex-wrap gap-2">
              {THEME_PRESETS.map((preset) => {
                const selected = accentColor.toLowerCase() === preset.hex.toLowerCase();
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setPreset(preset.id)}
                    title={preset.name}
                    className="flex h-8 w-8 items-center justify-center rounded-md border transition-transform hover:scale-105"
                    style={{
                      backgroundColor: preset.hex,
                      borderColor: selected ? 'var(--text-main)' : 'transparent',
                    }}
                  >
                    {selected && <Check size={14} className="text-[#101114]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* AI Quota */}
        <div className="card-surface space-y-4 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--text-main)]">AI Monthly Quota</h2>
            <span className="inline-flex items-center gap-1 rounded border border-[var(--primary)]/30 bg-[var(--primary-light)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--primary)]">
              <Zap size={12} />
              {remainingPercentLabel}% remaining
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-xl font-semibold text-[var(--text-main)]">
              {tokensRemaining.toLocaleString()} left
            </span>
            <span className="text-xs text-[var(--text-muted)]">
              {tokensUsed.toLocaleString()} / {tokensBudget.toLocaleString()} used ({usedPercentLabel}%)
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[var(--border-subtle)]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${rawUsedPercent > 0 ? Math.max(2, rawUsedPercent) : 0}%` }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full"
              style={{
                backgroundColor: rawUsedPercent > 85 ? 'var(--danger)' : 'var(--primary)',
              }}
            />
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Used for resume parsing, AI assistant queries, and mock interview evaluations.
          </p>
        </div>
      </div>

      {/* Data & Account */}
      <div className="card-surface max-w-4xl space-y-4 p-6">
        <h2 className="text-sm font-semibold text-[var(--text-main)]">Data & Privacy</h2>
        {exportMsg && <p className="text-xs text-[var(--success)]">{exportMsg}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={exportMutation.isPending}
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-4 py-2 text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--border-strong)]"
          >
            <Download size={14} />
            <span>{exportMutation.isPending ? 'Exporting...' : 'Export Account Data (JSON)'}</span>
          </button>

          <button
            type="button"
            disabled={deleteMutation.isPending}
            onClick={() => {
              setConfirmInput('');
              setDeleteError(null);
              setShowDeleteModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--danger)]/40 bg-[var(--danger-light)] px-4 py-2 text-xs font-semibold text-[var(--danger)]"
          >
            <Trash2 size={14} />
            <span>Delete Account</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showDeleteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setShowDeleteModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-card)] p-6 shadow-2xl"
            >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h3 className="text-base font-semibold text-[var(--text-main)]">
                Delete Account
              </h3>
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleDeleteAccount} className="mt-4 space-y-4">
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                This permanently removes your workspace access. Type{' '}
                <code className="rounded bg-[var(--bg-app)] px-1.5 py-0.5 font-mono text-[var(--danger)]">
                  DELETE MY ACCOUNT
                </code>{' '}
                to confirm.
              </p>

              {deleteError && (
                <div className="flex items-center gap-2 rounded-md border border-[var(--danger)]/40 bg-[var(--danger-light)] px-3 py-2 text-xs text-[var(--danger)]">
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{deleteError}</span>
                </div>
              )}

              <input
                type="text"
                value={confirmInput}
                onChange={(e) => setConfirmInput(e.target.value)}
                placeholder="DELETE MY ACCOUNT"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 font-mono text-xs text-[var(--text-main)] outline-none focus:border-[var(--danger)]"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-main)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={deleteMutation.isPending || confirmInput.trim() !== 'DELETE MY ACCOUNT'}
                  className="rounded-md bg-[var(--danger)] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {deleteMutation.isPending ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
};
