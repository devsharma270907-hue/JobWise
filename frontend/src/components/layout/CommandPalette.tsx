import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  LayoutGrid,
  Briefcase,
  Kanban,
  FileText,
  TrendingUp,
  MessageSquare,
  UserCircle,
  Settings,
  Moon,
  Sun,
  Sparkles,
  X,
  CornerDownLeft,
} from 'lucide-react';
import { useTheme } from '../../lib/theme/ThemeProvider';
import { useJobs } from '../../lib/api/jobs';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onToggle?: () => void;
  onOpenAssistant?: () => void;
}

interface PaletteItem {
  id: string;
  group: 'Navigation' | 'Actions' | 'Jobs';
  label: string;
  sublabel?: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  run: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onToggle,
  onOpenAssistant,
}) => {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const navigate = useNavigate();
  const { setMode, resolvedMode } = useTheme();
  const { data: jobsResponse } = useJobs({ limit: 20 });

  const items: PaletteItem[] = useMemo(() => {
    const base: PaletteItem[] = [
      { id: 'nav-overview', group: 'Navigation', label: 'Overview', sublabel: 'Dashboard', icon: LayoutGrid, run: () => navigate('/dashboard') },
      { id: 'nav-jobs', group: 'Navigation', label: 'Find Jobs', sublabel: 'Job Discovery', icon: Briefcase, run: () => navigate('/jobs') },
      { id: 'nav-apps', group: 'Navigation', label: 'My Applications', sublabel: 'Kanban Tracker', icon: Kanban, run: () => navigate('/applications') },
      { id: 'nav-resume', group: 'Navigation', label: 'Resume Analysis', sublabel: 'ATS Audit', icon: FileText, run: () => navigate('/resume') },
      { id: 'nav-skills', group: 'Navigation', label: 'Skill Development', sublabel: 'Gap Analysis', icon: TrendingUp, run: () => navigate('/skill-gaps') },
      { id: 'nav-interviews', group: 'Navigation', label: 'Mock Interviews', sublabel: 'Practice Studio', icon: MessageSquare, run: () => navigate('/interview-prep') },
      { id: 'nav-profile', group: 'Navigation', label: 'Profile', sublabel: 'Skills & Target Roles', icon: UserCircle, run: () => navigate('/profile') },
      { id: 'nav-settings', group: 'Navigation', label: 'Settings', sublabel: 'Theme & Privacy', icon: Settings, run: () => navigate('/settings') },
      {
        id: 'act-assistant',
        group: 'Actions',
        label: 'Open AI Career Assistant',
        sublabel: 'Resume, matches & prep insights',
        icon: Sparkles,
        run: () => onOpenAssistant?.(),
      },
      {
        id: 'act-theme',
        group: 'Actions',
        label: `Switch to ${resolvedMode === 'dark' ? 'Light' : 'Dark'} Mode`,
        sublabel: 'Appearance',
        icon: resolvedMode === 'dark' ? Sun : Moon,
        run: () => setMode(resolvedMode === 'dark' ? 'light' : 'dark'),
      },
    ];

    const jobItems: PaletteItem[] = (jobsResponse?.data || []).slice(0, 8).map((entry) => ({
      id: `job-${entry.job._id}`,
      group: 'Jobs',
      label: entry.job.title,
      sublabel: `${entry.job.company} · ${entry.job.location}`,
      icon: Briefcase,
      run: () => navigate(`/jobs/${entry.job._id}`, { state: entry }),
    }));

    return [...base, ...jobItems];
  }, [jobsResponse, navigate, onOpenAssistant, resolvedMode, setMode]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 10);
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.sublabel && item.sublabel.toLowerCase().includes(q)) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  const safeIdx = filtered.length > 0 ? Math.min(activeIdx, filtered.length - 1) : 0;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (onToggle) onToggle();
        else if (isOpen) onClose();
        return;
      }

      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((prev) =>
          filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[safeIdx]) {
        e.preventDefault();
        filtered[safeIdx].run();
        setQuery('');
        setActiveIdx(0);
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filtered, isOpen, onClose, onToggle, safeIdx]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-[14vh] backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -8 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-card)] shadow-2xl"
          >
            <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] px-4 py-3">
              <Search size={16} className="text-[var(--text-subtle)]" />
              <input
                type="text"
                autoFocus
                placeholder="Search jobs, navigate pages, or run an action..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIdx(0);
                }}
                className="flex-1 bg-transparent text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-subtle)]"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="rounded p-1 text-[var(--text-subtle)] hover:text-[var(--text-main)]"
              >
                <X size={15} />
              </button>
            </div>

            <div className="max-h-80 space-y-1 overflow-y-auto p-2">
              {filtered.length > 0 ? (
                filtered.map((cmd, idx) => {
                  const Icon = cmd.icon;
                  const active = idx === safeIdx;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => {
                        cmd.run();
                        setQuery('');
                        setActiveIdx(0);
                        onClose();
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'bg-[var(--primary-light)] text-[var(--text-main)]'
                          : 'text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Icon
                          size={15}
                          className={active ? 'text-[var(--primary)]' : 'text-[var(--text-muted)]'}
                        />
                        <div className="min-w-0">
                          <div className="truncate font-medium">{cmd.label}</div>
                          {cmd.sublabel && (
                            <div className="truncate text-[11px] text-[var(--text-muted)]">
                              {cmd.sublabel}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-app)] px-1.5 py-0.5 text-[10px] text-[var(--text-subtle)]">
                        {cmd.group}
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="py-8 text-center text-xs text-[var(--text-muted)]">
                  No results match "{query}".
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-app)] px-4 py-2 text-[10px] text-[var(--text-subtle)]">
              <span>↑↓ Navigate · Enter Select</span>
              <span className="inline-flex items-center gap-1">
                <CornerDownLeft size={10} /> Esc to close
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
