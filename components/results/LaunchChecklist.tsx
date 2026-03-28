'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import type { LaunchChecklistPhase } from '@/lib/types';

interface LaunchChecklistProps {
  checklist: LaunchChecklistPhase[];
}

const PHASE_DOT_COLORS: Record<string, string> = {
  'Pre-launch': 'bg-amber-400',
  'Launch day': 'bg-emerald-500',
  'Week 1': 'bg-indigo-500',
};

export function LaunchChecklist({ checklist }: LaunchChecklistProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  function toggleTask(key: string) {
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function handleCopy() {
    const lines: string[] = ['## Launch Checklist', ''];

    checklist.forEach((phase) => {
      lines.push(`### ${phase.phase}`);
      phase.tasks.forEach((task, taskIndex) => {
        const phaseIndex = checklist.indexOf(phase);
        const key = `${phaseIndex}-${taskIndex}`;
        const isChecked = !!checked[key];
        lines.push(`- [${isChecked ? 'x' : ' '}] ${task}`);
      });
      lines.push('');
    });

    navigator.clipboard.writeText(lines.join('\n'));
    toast.success('Checklist copied');
  }

  return (
    <div className="flex flex-col gap-4">
      {checklist.map((phase, phaseIndex) => {
        const totalTasks = phase.tasks.length;
        const completedTasks = phase.tasks.filter(
          (_, taskIndex) => !!checked[`${phaseIndex}-${taskIndex}`]
        ).length;
        const dotColor = PHASE_DOT_COLORS[phase.phase] ?? 'bg-slate-300';

        return (
          <div key={phaseIndex} className="flex flex-col gap-2">
            {/* Phase header */}
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${dotColor}`} />
              <span className="font-medium text-slate-700">{phase.phase}</span>
              <span className="text-xs text-slate-400">
                {completedTasks} / {totalTasks} completed
              </span>
            </div>

            {/* Task list */}
            <div className="flex flex-col gap-1 pl-4">
              {phase.tasks.map((task, taskIndex) => {
                const key = `${phaseIndex}-${taskIndex}`;
                const isChecked = !!checked[key];

                return (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: taskIndex * 0.04 }}
                    className="flex items-center gap-2.5 cursor-pointer group"
                    onClick={() => toggleTask(key)}
                  >
                    {/* Custom checkbox */}
                    <motion.div
                      whileTap={{ scale: 0.85 }}
                      className={`
                        w-4 h-4 rounded border flex items-center justify-center flex-shrink-0
                        transition-colors duration-150
                        ${isChecked
                          ? 'bg-indigo-600 border-indigo-600'
                          : 'bg-white border-slate-300 group-hover:border-indigo-400'
                        }
                      `}
                    >
                      {isChecked && (
                        <Check
                          className="w-2.5 h-2.5 text-white"
                          strokeWidth={3}
                        />
                      )}
                    </motion.div>

                    {/* Task label */}
                    <span
                      className={`text-sm transition-colors duration-150 ${
                        isChecked
                          ? 'line-through text-slate-400'
                          : 'text-slate-700'
                      }`}
                    >
                      {task}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Copy checklist button */}
      <div className="pt-2">
        <button
          onClick={handleCopy}
          className="
            inline-flex items-center gap-1.5 px-3 py-1.5
            text-sm text-slate-700
            border border-slate-200 rounded-md bg-white
            hover:bg-slate-50 hover:border-slate-300
            transition-colors duration-150
          "
        >
          <Copy className="w-3.5 h-3.5" />
          Copy checklist
        </button>
      </div>
    </div>
  );
}
