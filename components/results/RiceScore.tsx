'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import type { RiceInputs } from '@/lib/types';

type EffortOption = '1 sprint' | '2 sprints' | '1 month' | '1 quarter';

const EFFORT_MULTIPLIERS: Record<EffortOption, number> = {
  '1 sprint': 1,
  '2 sprints': 2,
  '1 month': 4,
  '1 quarter': 12,
};

const EFFORT_OPTIONS = Object.keys(EFFORT_MULTIPLIERS) as EffortOption[];

function computeRice(riceInputs: RiceInputs, effort: EffortOption): number {
  const { reach, impact, confidence } = riceInputs;
  const multiplier = EFFORT_MULTIPLIERS[effort];
  return Math.round((reach * impact * confidence) / (multiplier * 100));
}

function getInterpretation(score: number): { text: string; colorClass: string } {
  if (score > 500) {
    return { text: 'High priority — strong signal to build', colorClass: 'text-emerald-600' };
  }
  if (score >= 200) {
    return { text: 'Medium priority — worth exploring', colorClass: 'text-amber-600' };
  }
  return { text: 'Low priority — consider alternatives', colorClass: 'text-rose-600' };
}

function useCountUp(target: number, duration = 800): number {
  const [displayed, setDisplayed] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const startValueRef = useRef(0);

  useEffect(() => {
    startValueRef.current = displayed;
    startTimeRef.current = null;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    const animate = (timestamp: number) => {
      if (startTimeRef.current === null) {
        startTimeRef.current = timestamp;
      }
      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const current = Math.round(
        startValueRef.current + (target - startValueRef.current) * progress
      );
      setDisplayed(current);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration]);

  return displayed;
}

interface RiceScoreSectionProps {
  riceInputs: RiceInputs;
}

export function RiceScoreSection({ riceInputs }: RiceScoreSectionProps) {
  const [effort, setEffort] = useState<EffortOption>('1 sprint');
  const score = computeRice(riceInputs, effort);
  const animatedScore = useCountUp(score, 800);
  const { text: interpretationText, colorClass: interpretationColor } = getInterpretation(score);

  const breakdown: { label: string; value: number | null; displayValue: string }[] = [
    { label: 'Reach', value: riceInputs.reach, displayValue: String(riceInputs.reach) },
    { label: 'Impact', value: riceInputs.impact, displayValue: String(riceInputs.impact) },
    { label: 'Confidence', value: riceInputs.confidence, displayValue: String(riceInputs.confidence) },
    {
      label: 'Effort',
      value: null,
      displayValue: `×${EFFORT_MULTIPLIERS[effort]}`,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Effort dropdown */}
      <div className="flex items-center gap-3">
        <label className="text-xs font-medium text-slate-500 whitespace-nowrap">
          Effort estimate
        </label>
        <select
          value={effort}
          onChange={(e) => setEffort(e.target.value as EffortOption)}
          className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm bg-white text-slate-700 focus:outline-none focus:border-indigo-300"
        >
          {EFFORT_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      {/* RICE score display */}
      <div className="flex flex-col items-center gap-1 py-2">
        <span className="font-display text-5xl font-bold text-indigo-600 tabular-nums">
          {animatedScore}
        </span>
        <span className="text-xs text-slate-400">RICE Score</span>
      </div>

      {/* Interpretation */}
      <p className={`text-sm font-medium text-center ${interpretationColor}`}>
        {interpretationText}
      </p>

      {/* Component breakdown */}
      <div className="flex flex-col gap-2 mt-1">
        {breakdown.map(({ label, value, displayValue }) => (
          <div key={label} className="flex items-center gap-2">
            <span className="text-xs text-slate-500 w-24 shrink-0">{label}</span>

            {value !== null ? (
              <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-indigo-600 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${value}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
              </div>
            ) : (
              <div className="flex-1" />
            )}

            <span className="text-xs font-medium text-slate-600 w-8 text-right shrink-0">
              {displayValue}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
