'use client';

import { useState } from 'react';
import { Clock, Settings, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { tapProps } from '@/lib/motionVariants';
import { UserContext } from '@/lib/user-context';

interface HeaderProps {
  onHistoryOpen: () => void;
  historyCount: number;
  userContext?: UserContext;
  onResetOnboarding?: () => void;
}

export default function Header({ onHistoryOpen, historyCount, userContext, onResetOnboarding }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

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
          {userContext && (
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 text-xs text-slate-500">
              {userContext.role} · {userContext.company}
            </span>
          )}
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-2">
          {/* History button */}
          <motion.button
            {...tapProps}
            onClick={onHistoryOpen}
            aria-label={`History${historyCount > 0 ? `, ${historyCount} saved` : ''}`}
            className="flex items-center gap-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg px-3 py-1.5 text-sm transition-colors"
          >
            <Clock className="w-4 h-4" />
            <span className="hidden sm:inline">History</span>
            {historyCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-indigo-600 text-white text-xs font-medium leading-none">
                {historyCount}
              </span>
            )}
          </motion.button>

          {/* Settings menu */}
          {onResetOnboarding && (
            <div className="relative">
              <motion.button
                {...tapProps}
                onClick={() => setMenuOpen(p => !p)}
                aria-label="Settings"
                className="flex items-center justify-center w-9 h-9 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <Settings className="w-4 h-4" />
              </motion.button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-1 w-48 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-50"
                  >
                    <button
                      type="button"
                      onClick={() => { setMenuOpen(false); onResetOnboarding(); }}
                      className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-slate-600 hover:bg-slate-50 transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4 text-slate-400" />
                      Edit profile
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Backdrop to close menu */}
              {menuOpen && (
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setMenuOpen(false)}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
