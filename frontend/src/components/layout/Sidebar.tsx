import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutGrid,
  Search,
  Kanban,
  FileText,
  TrendingUp,
  MessageSquare,
  UserCircle,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Zap,
  X,
} from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';
import { JobWiseLogo } from '../ui/JobWiseLogo';
import { prefetchRoute } from '../../lib/routePrefetch';

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutGrid },
  { to: '/jobs', label: 'Find Jobs', icon: Search },
  { to: '/applications', label: 'My Applications', icon: Kanban },
  { to: '/resume', label: 'Resume Analysis', icon: FileText },
  { to: '/skill-gaps', label: 'Skill Development', icon: TrendingUp },
  { to: '/interview-prep', label: 'Mock Interviews', icon: MessageSquare },
  { to: '/profile', label: 'Profile', icon: UserCircle },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen = false, onCloseMobile }) => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();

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

  const renderSidebarBody = (isMobile: boolean) => {
    const isCollapsed = !isMobile && collapsed;
    return (
      <div className="flex h-full flex-col bg-[var(--bg-surface)] text-[var(--text-main)]">
        {/* Brand Header */}
        <div
          className={`flex h-16 items-center border-b border-[var(--border-subtle)] px-4 ${
            isCollapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <NavLink
            to="/dashboard"
            onClick={onCloseMobile}
            className="flex items-center overflow-hidden text-[var(--text-main)] no-underline"
          >
            <JobWiseLogo variant={isCollapsed ? 'symbol' : 'horizontal'} size="sm" />
          </NavLink>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-main)]"
            >
              <X size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="rounded-md p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-main)]"
            >
              {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                onMouseEnter={() => prefetchRoute(item.to)}
                onFocus={() => prefetchRoute(item.to)}
                title={isCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `relative flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] font-medium transition-colors ${
                    isCollapsed ? 'justify-center' : ''
                  } ${
                    isActive
                      ? 'text-[var(--text-main)]'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)]/70 hover:text-[var(--text-main)]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId={isMobile ? 'sidebar-pill-mobile' : 'sidebar-pill-desktop'}
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-md bg-[var(--bg-surface-card)] ring-1 ring-[var(--border-subtle)]"
                      />
                    )}
                    {isActive && !isCollapsed && (
                      <motion.span
                        layoutId={isMobile ? 'sidebar-accent-mobile' : 'sidebar-accent-desktop'}
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute top-1.5 bottom-1.5 left-0 w-[2.5px] rounded-full bg-[var(--primary)]"
                      />
                    )}
                    <Icon
                      size={16}
                      className={`relative z-10 shrink-0 transition-transform duration-150 ${
                        isActive ? 'text-[var(--primary)]' : 'text-[var(--text-subtle)]'
                      }`}
                    />
                    {!isCollapsed && <span className="relative z-10 truncate">{item.label}</span>}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* AI Monthly Quota */}
        {!isCollapsed && (
          <div className="mx-3 mb-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-muted)]">
                <Zap size={12} className="text-[var(--primary)]" />
                AI Quota
              </span>
              <span className="font-mono font-semibold text-[var(--text-main)]">
                {remainingPercentLabel}% left
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[var(--border-subtle)]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${rawUsedPercent > 0 ? Math.max(2, rawUsedPercent) : 0}%`,
                  backgroundColor: rawUsedPercent > 85 ? 'var(--danger)' : 'var(--primary)',
                }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-[var(--text-subtle)]">
              <span>{usedPercentLabel}% used</span>
              <span className="font-mono">
                {tokensUsed.toLocaleString()} / {tokensBudget.toLocaleString()}
              </span>
            </div>
          </div>
        )}

        {/* User Footer */}
        <div
          className={`flex items-center gap-2 border-t border-[var(--border-subtle)] px-3 py-3 ${
            isCollapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--primary)]/30 bg-[var(--primary-light)] text-xs font-semibold text-[var(--primary)]">
              {user?.name ? user.name[0]?.toUpperCase() : 'U'}
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-[var(--text-main)]">
                  {user?.name || 'User'}
                </div>
                <div className="truncate text-[11px] capitalize text-[var(--text-muted)]">
                  {user?.role || 'Member'}
                </div>
              </div>
            )}
          </div>
          {!isCollapsed && (
            <button
              type="button"
              onClick={logout}
              title="Sign out"
              className="rounded-md p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-main)]"
            >
              <LogOut size={15} />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <motion.aside
        animate={{ width: collapsed ? 72 : 244 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="sticky top-0 hidden h-screen shrink-0 border-r border-[var(--border-subtle)] md:block"
      >
        {renderSidebarBody(false)}
      </motion.aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
              onClick={onCloseMobile}
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 h-full w-[260px] border-r border-[var(--border-subtle)]"
            >
              {renderSidebarBody(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
