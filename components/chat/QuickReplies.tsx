'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { tapProps, staggerContainer, msgVariants } from '@/lib/motionVariants';

interface QuickRepliesProps {
  options: string[];
  onSelect: (option: string) => void;
}

export default function QuickReplies({ options, onSelect }: QuickRepliesProps) {
  return (
    <motion.div
      className="flex flex-wrap gap-2 mt-2"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      {options.map((option) => (
        <motion.button
          key={option}
          type="button"
          onClick={() => onSelect(option)}
          className="px-4 py-2 rounded-full border border-slate-200 bg-white text-sm text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 transition-colors shadow-sm"
          variants={msgVariants}
          {...tapProps}
        >
          {option}
        </motion.button>
      ))}
    </motion.div>
  );
}
