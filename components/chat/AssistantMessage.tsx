'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { msgVariants } from '@/lib/motionVariants';

interface AssistantMessageProps {
  content: React.ReactNode;
}

export default function AssistantMessage({ content }: AssistantMessageProps) {
  return (
    <motion.div
      className="flex items-start gap-3 w-full"
      variants={msgVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2L14 9H21L15.5 13.5L17.5 20.5L12 16L6.5 20.5L8.5 13.5L3 9H10L12 2Z"
            fill="white"
            stroke="white"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="flex flex-col gap-2 max-w-[85%]">
        <div className="rounded-2xl rounded-tl-sm px-4 py-3 bg-white border border-slate-200 text-sm text-slate-700 leading-relaxed">
          {typeof content === 'string' ? (
            <p className="whitespace-pre-wrap">{content}</p>
          ) : (
            content
          )}
        </div>
      </div>
    </motion.div>
  );
}
