'use client';

import { Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { tapProps } from '@/lib/motionVariants';

interface HeaderProps {
  onHistoryOpen: () => void;
  historyCount: number;
}

export default function Header({ onHistoryOpen, historyCount }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-slate-200">
      <div className="max-w-3xl mx-auto px-4 flex items-center justify-between h-14">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path
              d="M9 1L10.5 7.5L17 9L10.5 10.5L9 17L7.5 10.5L1 9L7.5 7.5L9 1Z"
              fill="#4F46E5"
            />
          </svg>
          <span className="text-lg font-display font-semibold text-slate-900">
            Causely
          </span>
        </div>

        {/* History button */}
        <motion.button
          {...tapProps}
          onClick={onHistoryOpen}
          aria-label={`History${historyCount > 0 ? `, ${historyCount} saved` : ''}`}
          className="flex items-center gap-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg px-3 py-1.5 text-sm transition-colors"
        >
          <Clock className="w-4 h-4" />
          History
          {historyCount > 0 && (
            <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-indigo-600 text-white text-xs font-medium leading-none">
              {historyCount}
            </span>
          )}
        </motion.button>
      </div>
    </header>
  );
}
