'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { scaleInVariants } from '@/lib/motionVariants';
import { type ImpactPrediction, METRIC_CONFIG } from '@/lib/types';

interface MetricTileProps {
  prediction: ImpactPrediction;
  index?: number;
}

function formatValue(metric: ImpactPrediction['metric'], value: number): string {
  switch (metric) {
    case 'revenue':
      return `$${value.toFixed(2)}`;
    case 'activation':
    case 'retention':
      return `${value.toFixed(1)}%`;
    case 'nps':
      return `${value.toFixed(0)}`;
  }
}

function ConfidenceDots({ confidence }: { confidence: ImpactPrediction['confidence'] }) {
  const dotConfigs = {
    high:   [true,  true,  true,  false],
    medium: [true,  true,  false, false],
    low:    [true,  false, false, false],
  } as const;

  const colorMap = {
    high:   'bg-emerald-400',
    medium: 'bg-amber-400',
    low:    'bg-rose-400',
  } as const;

  const dots = dotConfigs[confidence];
  const filledColor = colorMap[confidence];

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex gap-1">
        {dots.map((filled, i) => (
          <span
            key={i}
            className={`w-1.5 h-1.5 rounded-full ${filled ? filledColor : 'bg-slate-200'}`}
          />
        ))}
      </div>
      <span className="text-xs text-slate-400 capitalize">{confidence}</span>
    </div>
  );
}

function ChangeBadge({ changePercent }: { changePercent: number }) {
  const isPositive = changePercent > 2;
  const isNegative = changePercent < -2;

  const formatted =
    changePercent > 0 ? `+${changePercent.toFixed(1)}%` : `${changePercent.toFixed(1)}%`;

  if (isPositive) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
        <TrendingUp className="w-3 h-3" />
        {formatted}
      </span>
    );
  }

  if (isNegative) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
        <TrendingDown className="w-3 h-3" />
        {formatted}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
      <Minus className="w-3 h-3" />
      {formatted}
    </span>
  );
}

export default function MetricTile({ prediction, index = 0 }: MetricTileProps) {
  const [reasoningOpen, setReasoningOpen] = useState(false);
  const config = METRIC_CONFIG[prediction.metric];

  return (
    <motion.div
      variants={scaleInVariants}
      transition={{ delay: index * 0.08 }}
      className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow cursor-default"
    >
      {/* Header row */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5">
          <span className="text-base leading-none">{config.icon}</span>
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
            {config.label}
          </span>
        </div>
        <ConfidenceDots confidence={prediction.confidence} />
      </div>

      {/* Values row */}
      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-sm text-slate-500">
          {formatValue(prediction.metric, prediction.currentValue)}
        </span>
        <span className="text-slate-300 text-sm">→</span>
        <span className="text-2xl font-semibold text-slate-900">
          {formatValue(prediction.metric, prediction.predictedValue)}
        </span>
      </div>

      {/* Change badge */}
      <div className="mb-3">
        <ChangeBadge changePercent={prediction.changePercent} />
      </div>

      {/* Reasoning toggle */}
      <button
        onClick={() => setReasoningOpen((prev) => !prev)}
        className="text-xs text-slate-400 hover:text-slate-600 transition-colors flex items-center gap-1"
        aria-expanded={reasoningOpen}
      >
        <span
          className="inline-block transition-transform duration-200"
          style={{ transform: reasoningOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          ▼
        </span>
        Why?
      </button>

      {/* Reasoning content */}
      <div
        className="overflow-hidden transition-all duration-300 ease-in-out"
        style={{ maxHeight: reasoningOpen ? '200px' : '0px' }}
      >
        <p className="text-xs text-slate-500 mt-2 leading-relaxed">{prediction.reasoning}</p>
      </div>
    </motion.div>
  );
}
