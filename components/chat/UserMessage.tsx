'use client';

import { motion } from 'framer-motion';
import { msgVariants } from '@/lib/motionVariants';

interface UserMessageProps {
  content: string;
}

export default function UserMessage({ content }: UserMessageProps) {
  return (
    <motion.div
      className="flex justify-end w-full"
      variants={msgVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="max-w-[80%] rounded-2xl rounded-tr-sm px-4 py-3 bg-indigo-50 border border-indigo-100">
        <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">{content}</p>
      </div>
    </motion.div>
  );
}
