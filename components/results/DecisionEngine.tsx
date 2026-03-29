'use client';

import { motion } from 'framer-motion';
import { Decision } from '@/lib/types';
import {
  Rocket,
  FlaskConical,
  XCircle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

interface DecisionEngineProps {
  decision: Decision;
}

function getVerdictConfig(verdict: 'ship' | 'test' | 'drop') {
  switch (verdict) {
    case 'ship':
      return {
        icon: Rocket,
        label: 'SHIP',
        subtitle: 'Ready for launch',
        bgColor: 'bg-emerald-50',
        borderColor: 'border-emerald-200',
        iconBg: 'bg-emerald-100',
        iconColor: 'text-emerald-600',
        textColor: 'text-emerald-800',
        progressColor: 'bg-emerald-500',
        badgeColor: 'bg-emerald-600',
      };
    case 'test':
      return {
        icon: FlaskConical,
        label: 'TEST',
        subtitle: 'Needs validation',
        bgColor: 'bg-amber-50',
        borderColor: 'border-amber-200',
        iconBg: 'bg-amber-100',
        iconColor: 'text-amber-600',
        textColor: 'text-amber-800',
        progressColor: 'bg-amber-500',
        badgeColor: 'bg-amber-600',
      };
    case 'drop':
      return {
        icon: XCircle,
        label: 'DROP',
        subtitle: 'Not recommended',
        bgColor: 'bg-rose-50',
        borderColor: 'border-rose-200',
        iconBg: 'bg-rose-100',
        iconColor: 'text-rose-600',
        textColor: 'text-rose-800',
        progressColor: 'bg-rose-500',
        badgeColor: 'bg-rose-600',
      };
  }
}

export function DecisionEngine({ decision }: DecisionEngineProps) {
  const { verdict, confidence, reasoning, nextSteps } = decision;
  const config = getVerdictConfig(verdict);
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={`rounded-xl border-2 ${config.borderColor} ${config.bgColor} overflow-hidden`}
    >
      {/* Header — verdict + confidence */}
      <div className="p-6 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${config.iconBg} mb-4`}
        >
          <Icon className={`w-8 h-8 ${config.iconColor}`} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className={`inline-block px-4 py-1.5 rounded-full text-white font-bold text-lg ${config.badgeColor} mb-2`}>
            {config.label}
          </div>
          <p className={`text-sm ${config.textColor}`}>{config.subtitle}</p>
        </motion.div>

        {/* Confidence bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-6"
        >
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className={`text-sm font-medium ${config.textColor}`}>Decision confidence</span>
            <span className={`text-lg font-bold ${config.textColor}`}>{confidence}%</span>
          </div>
          <div className="w-full max-w-xs mx-auto h-2 bg-white/50 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${confidence}%` }}
              transition={{ delay: 0.5, duration: 0.8, ease: 'easeOut' }}
              className={`h-full rounded-full ${config.progressColor}`}
            />
          </div>
        </motion.div>
      </div>

      {/* Reasoning */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="px-6 pb-4"
      >
        <div className="bg-white/60 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Sparkles className={`w-5 h-5 ${config.iconColor} shrink-0 mt-0.5`} />
            <p className={`text-sm leading-relaxed ${config.textColor}`}>{reasoning}</p>
          </div>
        </div>
      </motion.div>

      {/* Next steps */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="px-6 pb-6"
      >
        <h4 className={`text-sm font-semibold ${config.textColor} mb-3 flex items-center gap-2`}>
          <ArrowRight className="w-4 h-4" />
          Next steps
        </h4>
        <div className="space-y-2">
          {nextSteps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 + index * 0.1 }}
              className="flex items-start gap-3 bg-white/60 rounded-lg p-3"
            >
              <div className={`w-6 h-6 rounded-full ${config.iconBg} flex items-center justify-center shrink-0`}>
                <span className={`text-xs font-bold ${config.iconColor}`}>{index + 1}</span>
              </div>
              <span className={`text-sm ${config.textColor}`}>{step}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
