import React, { useState } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { CommandPalette } from './CommandPalette';
import { AICareerAssistant } from './AICareerAssistant';

export const AppLayout: React.FC = () => {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const location = useLocation();
  const outlet = useOutlet();

  return (
    <div className="ambient-backdrop relative flex min-h-screen bg-[var(--bg-app)] text-[var(--text-main)]">
      <div className="noise-overlay pointer-events-none fixed inset-0 z-0" aria-hidden="true" />

      <Sidebar
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <Header
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />
        <main className="flex-1 overflow-y-auto px-4 py-6 md:px-8 md:py-8">
          <div className="mx-auto max-w-[1320px]">
            <AnimatePresence mode="wait">
              <div key={location.pathname}>{outlet}</div>
            </AnimatePresence>
          </div>
        </main>
      </div>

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
