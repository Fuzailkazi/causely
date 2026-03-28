'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ShieldCheck } from 'lucide-react';
import type { PreMortemItem } from '@/lib/types';

interface PreMortemSectionProps {
  items: PreMortemItem[];
}

export function PreMortemSection({ items }: PreMortemSectionProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border border-slate-200 rounded-[0.625rem] bg-white overflow-hidden">
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 transition-colors duration-150"
        aria-expanded={isOpen}
      >
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="flex-shrink-0 text-slate-400"
        >
          <ChevronDown className="w-4 h-4" />
        </motion.span>
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-medium text-slate-900">Pre-Mortem Analysis</span>
          <span className="text-xs text-slate-400">What could go wrong?</span>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 flex flex-col gap-3">
              {items.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08, duration: 0.2 }}
                  className="border-l-2 border-rose-300 bg-rose-50 rounded-xl p-4"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-sm font-medium text-slate-800 leading-snug">
                      {item.failure}
                    </span>
                    <span className="flex-shrink-0 bg-rose-100 text-rose-700 text-xs px-2 py-0.5 rounded-full whitespace-nowrap">
                      {item.likelihood}% likely
                    </span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-xs text-slate-500 leading-snug">{item.mitigation}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
