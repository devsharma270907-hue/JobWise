import React, { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Send, ArrowRight } from 'lucide-react';
import { useAssistantChat } from '../../lib/api/assistant';

interface AssistantMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  action?: { label: string; route: string };
}

interface AICareerAssistantProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ROUTE_PROMPTS: Record<string, string[]> = {
  '/resume': [
    'Improve my resume ATS score',
    'What skills are missing on my resume?',
    'Find jobs matching my skills',
  ],
  '/jobs': [
    'Find jobs matching my skills',
    'How can I boost my match percentage?',
    'Tailor my resume for a role',
  ],
  '/applications': [
    'Summarize my application pipeline',
    'How should I follow up on active applications?',
    'Prepare me for an interview',
  ],
  '/skill-gaps': [
    'Identify my highest-priority skill gaps',
    'Suggest a project to close my gaps',
    'Find jobs matching my skills',
  ],
  '/interview-prep': [
    'Prepare me for a technical interview',
    'Give me STAR story tips',
    'Analyze my resume',
  ],
};

const DEFAULT_PROMPTS = [
  'Analyze my resume',
  'Find jobs matching my skills',
  'Identify my skill gaps',
  'Prepare me for an interview',
  'Improve my resume',
];

export const AICareerAssistant: React.FC<AICareerAssistantProps> = ({
  open,
  onOpenChange,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const chatMutation = useAssistantChat();
  const suggestedPrompts = ROUTE_PROMPTS[location.pathname] || DEFAULT_PROMPTS;

  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Ask about your resume ATS score, matched openings, skill gaps, applications, or interview prep. Choose a prompt below or ask any question.',
    },
  ]);
  const [input, setInput] = useState('');
  const nextIdRef = useRef(1);

  const sendPrompt = async (text: string) => {
    const clean = text.trim();
    if (!clean || chatMutation.isPending) return;

    const userId = `u-${nextIdRef.current++}`;
    const assistantId = `a-${nextIdRef.current++}`;
    const userMsg: AssistantMessage = {
      id: userId,
      role: 'user',
      text: clean,
    };

    const history = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    try {
      const res = await chatMutation.mutateAsync({ message: clean, history });
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: 'assistant',
          text: res.reply,
          action: res.suggestedAction
            ? { label: res.suggestedAction.label, route: res.suggestedAction.route }
            : undefined,
        },
      ]);
    } catch (err: any) {
      const errMsg =
        err?.response?.data?.error?.message ||
        'Could not reach the AI Career Assistant right now. Please try again.';
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: 'assistant',
          text: errMsg,
        },
      ]);
    }
  };

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 8 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24, delay: 0.38 }}
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={() => onOpenChange(true)}
            className="group fixed right-4 bottom-[74px] z-40 inline-flex items-center gap-2 rounded-full border border-[var(--primary)]/45 bg-[var(--bg-surface-card)]/95 px-3.5 py-2.5 text-xs font-semibold text-[var(--text-main)] shadow-[0_12px_32px_-8px_rgba(255,112,67,0.35)] backdrop-blur-md transition-colors hover:border-[var(--primary)] hover:bg-[var(--bg-surface)] md:right-5 md:bottom-5 md:px-4"
          >
            <Sparkles
              size={14}
              className="text-[var(--primary)] transition-transform duration-200 group-hover:rotate-12 group-hover:scale-110"
            />
            <span>AI Career Assistant</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => onOpenChange(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: 400 }}
              animate={{ x: 0 }}
              exit={{ x: 400 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex h-[100dvh] w-full flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl sm:max-w-[390px]"
            >
              {/* Header */}
              <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-5">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--primary)]/35 bg-[var(--primary-light)] text-[var(--primary)]">
                    <Sparkles size={14} />
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-[var(--text-main)]">
                      AI Career Assistant
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      Connected to /api/v1/assistant/chat
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close AI Career Assistant"
                  className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-main)]"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.map((m) => (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`rounded-lg border p-3 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'ml-8 border-[var(--primary)]/35 bg-[var(--primary-light)] text-[var(--text-main)]'
                        : 'mr-4 border-[var(--border-subtle)] bg-[var(--bg-surface-card)] text-[var(--text-main)]'
                    }`}
                  >
                    <p className="whitespace-pre-line">{m.text}</p>
                    {m.action && (
                      <button
                        type="button"
                        onClick={() => {
                          navigate(m.action!.route);
                          onOpenChange(false);
                        }}
                        className="mt-2.5 inline-flex items-center gap-1 font-semibold text-[var(--primary)] hover:underline"
                      >
                        <span>{m.action.label}</span>
                        <ArrowRight size={12} />
                      </button>
                    )}
                  </motion.div>
                ))}

                {chatMutation.isPending && (
                  <div className="mr-8 inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-card)] px-3 py-2 text-xs text-[var(--text-muted)]">
                    <span className="flex items-center gap-1">
                      {[0, 1, 2].map((dot) => (
                        <motion.span
                          key={dot}
                          animate={{ opacity: [0.3, 1, 0.3] }}
                          transition={{ duration: 1, repeat: Infinity, delay: dot * 0.2 }}
                          className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]"
                        />
                      ))}
                    </span>
                    <span>Thinking...</span>
                  </div>
                )}
              </div>

              {/* Suggested Prompts */}
              <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-app)] px-4 py-3">
                <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                  Contextual Prompts
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {suggestedPrompts.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => sendPrompt(p)}
                      className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--text-muted)] transition-colors hover:border-[var(--primary)]/50 hover:text-[var(--text-main)]"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendPrompt(input);
                }}
                className="flex items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about resume, jobs, or gaps..."
                  className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-base text-[var(--text-main)] outline-none placeholder:text-[var(--text-subtle)] focus:border-[var(--primary)] sm:text-xs"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || chatMutation.isPending}
                  aria-label="Send message"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] text-[var(--primary-fg)] transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-50"
                >
                  <Send size={13} />
                </button>
              </form>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
