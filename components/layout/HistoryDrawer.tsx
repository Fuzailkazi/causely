'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Trash2, X } from 'lucide-react';
import { drawerVariants, backdropVariants } from '@/lib/motionVariants';
import type { SimulationResult } from '@/lib/types';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  simulations: SimulationResult[];
  selectedId?: string;
  onSelect: (sim: SimulationResult) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

function scoreBadgeClass(score: number): string {
  if (score >= 70) return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  if (score >= 40) return 'bg-amber-50 text-amber-700 border border-amber-200';
  return 'bg-rose-50 text-rose-700 border border-rose-200';
}

export default function HistoryDrawer({
  isOpen,
  onClose,
  simulations,
  selectedId,
  onSelect,
  onDelete,
  onClearAll,
}: HistoryDrawerProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Reset confirmClear when drawer closes
  useEffect(() => {
    if (!isOpen) setConfirmClear(false);
  }, [isOpen]);

  const handleClearClick = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
    } else {
      onClearAll();
      setConfirmClear(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 bg-black/30 z-40"
            onClick={onClose}
          />

          {/* Drawer panel */}
          <motion.div
            key="drawer"
            variants={drawerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed right-0 top-0 bottom-0 w-80 z-50 bg-white shadow-xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <span className="font-display font-semibold text-slate-900">
                History
              </span>
              <button
                onClick={onClose}
                className="p-1 rounded text-slate-400 hover:text-slate-600 transition-colors"
                aria-label="Close history"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable list */}
            <div className="flex-1 overflow-y-auto hide-scrollbar px-3 py-3">
              {simulations.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Clock className="w-8 h-8 text-slate-300" />
                  <p className="text-slate-400 text-sm mt-2">No simulations yet</p>
                </div>
              ) : (
                <ul className="space-y-1">
                  {simulations.map((sim) => {
                    const isSelected = sim.id === selectedId;
                    return (
                      <motion.li
                        key={sim.id}
                        layout
                        className={`group relative rounded-xl px-3 py-3 cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-indigo-50 border border-indigo-100'
                            : 'hover:bg-slate-50'
                        }`}
                        onClick={() => onSelect(sim)}
                      >
                        <div className="flex items-start justify-between gap-2">
                          {/* Left: name + time */}
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-slate-900 truncate">
                              {sim.feature.name}
                            </p>
                            <p className="text-xs text-slate-400 mt-0.5">
                              {relativeTime(sim.createdAt)}
                            </p>
                          </div>

                          {/* Right: score badge or trash on hover */}
                          <div className="relative flex items-center shrink-0">
                            {/* Score badge — hidden on group hover */}
                            <span
                              className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium group-hover:opacity-0 transition-opacity ${scoreBadgeClass(sim.overallScore)}`}
                            >
                              {sim.overallScore}
                            </span>

                            {/* Trash button — shown on group hover */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDelete(sim.id);
                              }}
                              className="absolute right-0 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-rose-500 p-0.5 rounded"
                              aria-label="Delete simulation"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </motion.li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer */}
            {simulations.length > 0 && (
              <div className="px-4 py-4 border-t border-slate-100">
                <button
                  onClick={handleClearClick}
                  className={`w-full rounded-lg py-2 text-xs transition-colors ${
                    confirmClear
                      ? 'text-rose-500 bg-rose-50 hover:bg-rose-100'
                      : 'text-slate-400 hover:text-rose-500 hover:bg-rose-50'
                  }`}
                >
                  {confirmClear ? 'Click again to confirm' : 'Clear All'}
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
