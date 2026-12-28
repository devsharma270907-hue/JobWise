import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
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
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const { user, logout } = useAuth();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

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
          className={`flex h-16 shrink-0 items-center border-b border-[var(--border-subtle)] px-4 ${
            isCollapsed ? 'justify-center gap-1.5 px-2' : 'justify-between'
          }`}
        >
          <motion.div
            whileHover={prefersReduced ? undefined : { scale: 1.03 }}
            transition={{ duration: 0.16 }}
            className="flex items-center overflow-hidden"
          >
            <NavLink
              to="/dashboard"
              onClick={onCloseMobile}
              className="flex items-center text-[var(--text-main)] no-underline"
            >
              <JobWiseLogo variant={isCollapsed ? 'symbol' : 'horizontal'} size="sm" />
            </NavLink>
          </motion.div>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="rounded-lg border border-transparent p-1.5 text-[var(--text-muted)] transition-colors hover:border-[var(--border-subtle)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-main)]"
            >
              <X size={16} />
            </button>
          ) : (
            <motion.button
              type="button"
              whileHover={prefersReduced ? undefined : { scale: 1.06 }}
              whileTap={prefersReduced ? undefined : { scale: 0.94 }}
              onClick={() => setCollapsed(!collapsed)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)]/70 text-[var(--text-muted)] transition-colors hover:border-[var(--primary)]/40 hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-main)]"
            >
              {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </motion.button>
          )}
        </div>

        {/* Navigation Pills */}
        <nav
          aria-label="Main navigation"
          className={`flex-1 space-y-1.5 px-3 py-4 ${
            isCollapsed ? 'overflow-visible' : 'overflow-y-auto overflow-x-hidden'
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const showTooltip = isCollapsed && hoveredItem === item.to;

            return (
              <div
                key={item.to}
                className="relative"
                onMouseEnter={() => {
                  setHoveredItem(item.to);
                  prefetchRoute(item.to);
                }}
                onMouseLeave={() => setHoveredItem((prev) => (prev === item.to ? null : prev))}
              >
                <NavLink
                  to={item.to}
                  onClick={onCloseMobile}
                  onFocus={() => prefetchRoute(item.to)}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-all duration-200 ${
                      isCollapsed ? 'justify-center px-0' : ''
                    } ${
                      isActive
                        ? 'text-[var(--text-main)]'
                        : 'text-[var(--text-muted)] hover:-translate-y-[1px] hover:bg-[var(--bg-surface-hover)]/85 hover:text-[var(--text-main)] hover:shadow-[0_6px_18px_-10px_rgba(0,0,0,0.65)]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {/* Shared Active Pill Background */}
                      {isActive && (
                        <motion.span
                          layoutId={isMobile ? 'sidebar-pill-mobile' : 'sidebar-pill-desktop'}
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-[var(--primary)]/12 ring-1 ring-[var(--primary)]/30 shadow-[0_6px_20px_-10px_rgba(255,112,67,0.45)]"
                        />
                      )}

                      {/* Shared Active Left Orange Indicator */}
                      {isActive && !isCollapsed && (
                        <motion.span
                          layoutId={isMobile ? 'sidebar-accent-mobile' : 'sidebar-accent-desktop'}
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-[var(--primary)]"
                        />
                      )}

                      <Icon
                        size={16}
                        className={`relative z-10 shrink-0 transition-all duration-200 ${
                          isActive
                            ? 'text-[var(--primary)]'
                            : 'text-[var(--text-subtle)] group-hover:scale-110 group-hover:text-[var(--primary)]'
                        }`}
                      />

                      <AnimatePresence initial={false}>
                        {!isCollapsed && (
                          <motion.span
                            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -6 }}
                            transition={{ duration: 0.16 }}
                            className="relative z-10 truncate"
                          >
                            {item.label}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </>
                  )}
                </NavLink>

                {/* Collapsed Floating Tooltip Pill */}
                <AnimatePresence>
                  {showTooltip && (
                    <motion.div
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -6, scale: 0.96 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -4, scale: 0.96 }}
                      transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                      className="pointer-events-none absolute top-1/2 left-[calc(100%+12px)] z-50 -translate-y-1/2 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)] shadow-xl"
                    >
                      {item.label}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        {/* AI Monthly Quota */}
        <AnimatePresence initial={false}>
          {!isCollapsed && (
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
              transition={{ duration: 0.18 }}
              whileHover={prefersReduced ? undefined : { y: -1 }}
              className="mx-3 mb-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3.5 transition-colors hover:border-[var(--primary)]/35"
            >
              <div className="mb-2 flex items-center justify-between text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-muted)]">
                  <Zap size={12} className="text-[var(--primary)]" />
                  AI Quota
                </span>
                <span className="font-mono font-semibold tabular-nums text-[var(--text-main)]">
                  {remainingPercentLabel}% left
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--border-subtle)]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${rawUsedPercent > 0 ? Math.max(2, rawUsedPercent) : 0}%`,
                  }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full"
                  style={{
                    backgroundColor: rawUsedPercent > 85 ? 'var(--danger)' : 'var(--primary)',
                  }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[10px] text-[var(--text-subtle)]">
                <span>{usedPercentLabel}% used</span>
                <span className="font-mono tabular-nums">
                  {tokensUsed.toLocaleString()} / {tokensBudget.toLocaleString()}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* User Footer */}
        <div
          className={`flex items-center gap-2 border-t border-[var(--border-subtle)] px-3 py-3 ${
            isCollapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <motion.div
            whileHover={prefersReduced ? undefined : { x: isCollapsed ? 0 : 1 }}
            className="flex min-w-0 items-center gap-2.5 rounded-lg p-1 transition-colors"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--primary)]/35 bg-[var(--primary-light)] text-xs font-semibold text-[var(--primary)] shadow-xs transition-transform duration-150 hover:scale-105">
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
          </motion.div>
          {!isCollapsed && (
            <motion.button
              type="button"
              whileHover={prefersReduced ? undefined : { scale: 1.06 }}
              whileTap={prefersReduced ? undefined : { scale: 0.94 }}
              onClick={logout}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-lg border border-transparent p-1.5 text-[var(--text-muted)] transition-colors hover:border-[var(--danger)]/30 hover:bg-[var(--danger-light)] hover:text-[var(--danger)]"
            >
              <LogOut size={15} />
            </motion.button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <motion.aside
        animate={{ width: collapsed ? 76 : 248 }}
        transition={{ type: 'spring', stiffness: 360, damping: 34 }}
        className="sticky top-0 z-30 hidden h-screen shrink-0 border-r border-[var(--border-subtle)] md:block"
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
