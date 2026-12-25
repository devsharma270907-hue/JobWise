import React from 'react';
import { Sun, Moon, Laptop, Search, Plus, Menu } from 'lucide-react';
import { useTheme } from '../../lib/theme/ThemeProvider';
import { useNavigate } from 'react-router-dom';
import { JobWiseLogo } from '../ui/JobWiseLogo';

interface HeaderProps {
  onOpenCommandPalette?: () => void;
  onOpenMobileNav?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenCommandPalette,
  onOpenMobileNav,
}) => {
  const { mode, setMode } = useTheme();
  const navigate = useNavigate();

  const cycleMode = () => {
    if (mode === 'dark') setMode('light');
    else if (mode === 'light') setMode('system');
    else setMode('dark');
  };

  const getModeIcon = () => {
    if (mode === 'light') return <Sun size={15} className="text-[var(--warning)]" />;
    if (mode === 'dark') return <Moon size={15} className="text-[var(--primary)]" />;
    return <Laptop size={15} className="text-[var(--text-muted)]" />;
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-glass)] px-4 backdrop-blur-md md:px-7">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-main)] md:hidden"
        >
          <Menu size={17} />
        </button>

        <div className="shrink-0 md:hidden">
          <JobWiseLogo variant="symbol" size="sm" />
        </div>

        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="group flex h-9 w-full max-w-[340px] items-center gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)]/80 px-3.5 text-[13px] text-[var(--text-muted)] transition-all hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-card)] hover:text-[var(--text-main)]"
        >
          <Search
            size={14}
            className="shrink-0 text-[var(--text-subtle)] transition-colors group-hover:text-[var(--primary)]"
          />
          <span className="truncate">Search jobs, applications, or pages...</span>
        </button>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={cycleMode}
          title={`Theme: ${mode}`}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--border-strong)]"
        >
          {getModeIcon()}
        </button>

        <button
          type="button"
          onClick={() => navigate('/jobs')}
          className="inline-flex items-center gap-1.5 rounded-md bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)]"
        >
          <Plus size={14} />
          <span className="hidden sm:inline">Find Jobs</span>
        </button>
      </div>
    </header>
  );
};
