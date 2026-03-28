'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Code2, Paintbrush, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import type { Soundbites } from '@/lib/types';

interface StakeholderSoundbitesProps {
  soundbites: Soundbites;
}

interface CardConfig {
  key: keyof Soundbites;
  title: string;
  Icon: React.ComponentType<{ className?: string }>;
  iconClass: string;
  cardClass: string;
  borderClass: string;
}

const CARDS: CardConfig[] = [
  {
    key: 'ceo',
    title: 'CEO Pitch',
    Icon: TrendingUp,
    iconClass: 'text-indigo-600',
    cardClass: 'bg-indigo-50',
    borderClass: 'border-indigo-100',
  },
  {
    key: 'engineering',
    title: 'Engineering Brief',
    Icon: Code2,
    iconClass: 'text-slate-600',
    cardClass: 'bg-slate-50',
    borderClass: 'border-slate-200',
  },
  {
    key: 'design',
    title: 'Design Direction',
    Icon: Paintbrush,
    iconClass: 'text-violet-500',
    cardClass: 'bg-violet-50',
    borderClass: 'border-violet-100',
  },
];

export function StakeholderSoundbites({ soundbites }: StakeholderSoundbitesProps) {
  const [copiedStates, setCopiedStates] = useState<Record<keyof Soundbites, boolean>>({
    ceo: false,
    engineering: false,
    design: false,
  });

  const handleCopy = (key: keyof Soundbites, text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
    setCopiedStates((prev) => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setCopiedStates((prev) => ({ ...prev, [key]: false }));
    }, 2000);
  };

  return (
    <div className="flex flex-col gap-3">
      {CARDS.map((card, index) => {
        const { key, title, Icon, iconClass, cardClass, borderClass } = card;
        const text = soundbites[key];
        const isCopied = copiedStates[key];

        return (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className={`relative rounded-xl border p-4 ${cardClass} ${borderClass}`}
          >
            <div className="flex items-center gap-2 mb-2">
              <Icon className={`w-4 h-4 ${iconClass}`} />
              <span className="font-bold text-sm text-slate-900">{title}</span>
            </div>

            <p className="text-sm text-slate-600 italic leading-relaxed pr-8">{text}</p>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => handleCopy(key, text)}
              aria-label={`Copy ${title}`}
              className="absolute bottom-3 right-3 p-1.5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-white/60 transition-colors"
            >
              {isCopied ? (
                <Check className="w-4 h-4 text-green-500" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </motion.button>
          </motion.div>
        );
      })}
    </div>
  );
}
