import React, { Suspense, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { CommandPalette } from './CommandPalette';
import { AICareerAssistant } from './AICareerAssistant';
import { MobileBottomNav } from './MobileBottomNav';
import { SkeletonBlock } from '../ui/MotionPrimitives';
import { prefetchAllAppRoutes } from '../../lib/routePrefetch';

const TabContentFallback: React.FC = () => (
  <div className="space-y-5">
    <SkeletonBlock className="h-14 w-1/2" />
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <SkeletonBlock className="h-28" />
      <SkeletonBlock className="h-28" />
      <SkeletonBlock className="h-28" />
      <SkeletonBlock className="h-28" />
    </div>
    <SkeletonBlock className="h-64" />
  </div>
);

export const AppLayout: React.FC = () => {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);

  // Warm all authenticated route chunks in the background so tab switches are instant
  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (win.requestIdleCallback) {
      const id = win.requestIdleCallback(() => prefetchAllAppRoutes(), { timeout: 1200 });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => prefetchAllAppRoutes(), 400);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="ambient-backdrop relative flex min-h-[100dvh] bg-[var(--bg-app)] text-[var(--text-main)]">
      <Sidebar
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <Header
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />
        <main className="flex-1 overflow-y-auto px-4 pt-5 pb-24 md:px-8 md:py-8">
          <div className="mx-auto max-w-[1320px]">
            <Suspense fallback={<TabContentFallback />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>

      <MobileBottomNav />

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onToggle={() => setCommandPaletteOpen((prev) => !prev)}
        onOpenAssistant={() => setAssistantOpen(true)}
      />

      <AICareerAssistant open={assistantOpen} onOpenChange={setAssistantOpen} />
    </div>
  );
};
