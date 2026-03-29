'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { scaleInVariants, tapProps } from '@/lib/motionVariants';
import { UserContext } from '@/lib/user-context';

interface WelcomeScreenProps {
  onSubmit: (text: string) => void;
  userContext?: UserContext;
}

const EXAMPLE_CHIPS = [
  '💡 Onboarding redesign',
  '📱 Push notifications',
  '⭐ Premium tier launch',
];

export default function WelcomeScreen({ onSubmit, userContext }: WelcomeScreenProps) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea up to 6 rows
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    const lineHeight = 24; // approximate px per row
    const maxHeight = lineHeight * 6 + 32; // 6 rows + vertical padding
    ta.style.height = Math.min(ta.scrollHeight, maxHeight) + 'px';
  }, [value]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const trimmed = value.trim();
      if (trimmed) onSubmit(trimmed);
    }
  };

  const handleChipClick = (chip: string) => {
    setValue(chip);
    onSubmit(chip);
  };

  const hasValue = value.trim().length > 0;

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-56px)] px-4 pb-16">
      <motion.div
        className="max-w-xl w-full mx-auto space-y-8"
        variants={scaleInVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Icon */}
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mx-auto">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 2L14 9H21L15.5 13.5L17.5 20.5L12 16L6.5 20.5L8.5 13.5L3 9H10L12 2Z"
              fill="#4F46E5"
              opacity="0.15"
            />
            <path
              d="M12 2L14 9H21L15.5 13.5L17.5 20.5L12 16L6.5 20.5L8.5 13.5L3 9H10L12 2Z"
              stroke="#4F46E5"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Heading */}
        <h1 className="font-display text-3xl font-semibold text-slate-900 text-center leading-tight">
          {userContext
            ? `What are you building next, ${userContext.company}?`
            : 'What feature are you building?'}
        </h1>

        {/* Subtitle */}
        <p className="text-slate-500 text-center text-base leading-relaxed max-w-sm mx-auto">
          Describe your idea and I&apos;ll predict its impact on activation, retention, revenue, and NPS.
        </p>

        {/* Input area */}
        <form onSubmit={handleSubmit}>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 transition-all focus-within:border-indigo-500">
            <textarea
              ref={textareaRef}
              rows={1}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe your feature idea..."
              className="flex-1 resize-none overflow-hidden bg-transparent text-slate-900 placeholder:text-slate-400 text-base focus:outline-none focus:border-transparent focus-visible:ring-0"
            />
            <button
              type="submit"
              disabled={!hasValue}
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                hasValue
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-slate-400 text-center mt-2">
            Press Enter to send · Shift+Enter for new line
          </p>
        </form>

        {/* Roadmap quick-picks (if user has roadmap features) */}
        {userContext && userContext.roadmapFeatures.filter(f => f.status === 'pending').length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-slate-400 text-center font-medium uppercase tracking-wider">
              From your roadmap
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {userContext.roadmapFeatures
                .filter(f => f.status === 'pending')
                .slice(0, 4)
                .map(f => (
                  <motion.button
                    key={f.id}
                    type="button"
                    onClick={() => handleChipClick(f.name)}
                    className="px-4 py-2 rounded-full border border-indigo-200 bg-indigo-50 text-sm text-indigo-700 hover:bg-indigo-100 transition-colors shadow-sm"
                    {...tapProps}
                  >
                    📋 {f.name}
                  </motion.button>
                ))}
            </div>
          </div>
        )}

        {/* Example chips */}
        <div className="flex flex-wrap gap-2 justify-center">
          {EXAMPLE_CHIPS.map((chip) => (
            <motion.button
              key={chip}
              type="button"
              onClick={() => handleChipClick(chip)}
              className="px-4 py-2 rounded-full border border-slate-200 bg-white text-sm text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 transition-colors shadow-sm"
              {...tapProps}
            >
              {chip}
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
