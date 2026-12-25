import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  X,
} from 'lucide-react';
import { useTheme } from '../../lib/theme/ThemeProvider';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { setMode, resolvedMode } = useTheme();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const commands = [
    { label: 'Go to Overview', icon: LayoutGrid, run: () => navigate('/dashboard') },
    { label: 'Find Jobs', icon: Briefcase, run: () => navigate('/jobs') },
    { label: 'Open My Applications', icon: Kanban, run: () => navigate('/applications') },
    { label: 'Open Resume Analysis', icon: FileText, run: () => navigate('/resume') },
    { label: 'Open Skill Development', icon: TrendingUp, run: () => navigate('/skill-gaps') },
    { label: 'Launch Mock Interviews', icon: MessageSquare, run: () => navigate('/interview-prep') },
    { label: 'Open Profile', icon: UserCircle, run: () => navigate('/profile') },
    { label: 'Open Settings', icon: Settings, run: () => navigate('/settings') },
    {
      label: `Switch to ${resolvedMode === 'dark' ? 'Light' : 'Dark'} Mode`,
      icon: resolvedMode === 'dark' ? Sun : Moon,
      run: () => setMode(resolvedMode === 'dark' ? 'light' : 'dark'),
    },
  ];

  const filtered = commands.filter((c) =>
    c.label.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-[15vh] backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-card)] shadow-2xl"
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] px-4 py-3">
          <Search size={16} className="text-[var(--text-subtle)]" />
          <input
            type="text"
            autoFocus
            placeholder="Type a command or jump to..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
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

        <div className="max-h-72 space-y-1 overflow-y-auto p-2">
          {filtered.length > 0 ? (
            filtered.map((cmd) => {
              const Icon = cmd.icon;
              return (
                <button
                  key={cmd.label}
                  type="button"
                  onClick={() => {
                    cmd.run();
                    setQuery('');
                    onClose();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[var(--text-main)] transition-colors hover:bg-[var(--bg-surface-hover)]"
                >
                  <Icon size={15} className="text-[var(--primary)]" />
                  <span>{cmd.label}</span>
                </button>
              );
            })
          ) : (
            <div className="py-8 text-center text-xs text-[var(--text-muted)]">
              No commands match "{query}".
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
