'use client';
import { GitCompare } from 'lucide-react';
import { motion } from 'framer-motion';

interface CompareButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export function CompareButton({ onClick, disabled }: CompareButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 border border-slate-200 rounded-xl hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
    >
      <GitCompare className="w-4 h-4" />
      Compare with another feature
    </motion.button>
  );
}
