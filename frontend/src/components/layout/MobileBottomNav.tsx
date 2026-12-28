import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutGrid, Search, Kanban, FileText, UserCircle } from 'lucide-react';
import { prefetchRoute } from '../../lib/routePrefetch';

const MOBILE_TABS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutGrid },
  { to: '/jobs', label: 'Jobs', icon: Search },
  { to: '/applications', label: 'Apps', icon: Kanban },
  { to: '/resume', label: 'Resume', icon: FileText },
  { to: '/profile', label: 'Profile', icon: UserCircle },
];

export const MobileBottomNav: React.FC = () => {
  return (
    <nav
      aria-label="Mobile quick navigation"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-xl md:hidden"
    >
      <div className="grid h-16 grid-cols-5 items-center px-1">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              onTouchStart={() => prefetchRoute(tab.to)}
              className={({ isActive }) =>
                `relative flex h-12 flex-col items-center justify-center gap-1 rounded-lg text-[10px] font-medium transition-colors ${
                  isActive ? 'text-[var(--primary)]' : 'text-[var(--text-muted)]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="mobile-bottom-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-x-2 top-1 bottom-1 rounded-lg bg-[var(--primary)]/12"
                    />
                  )}
                  <Icon size={17} className="relative z-10 shrink-0" />
                  <span className="relative z-10 truncate">{tab.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
