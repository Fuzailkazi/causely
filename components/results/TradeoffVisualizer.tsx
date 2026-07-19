'use client';

import { motion } from 'framer-motion';
import { Tradeoffs } from '@/lib/types';
import { TrendingUp, TrendingDown, Scale } from 'lucide-react';

interface TradeoffVisualizerProps {
  tradeoffs: Tradeoffs;
}

export function TradeoffVisualizer({ tradeoffs }: TradeoffVisualizerProps) {
  const { positive, negative, assessment } = tradeoffs;

  const getAssessmentStyle = (a: string) => {
    const l = a.toLowerCase();
    if (l.includes('strong positive')) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (l.includes('moderate') || l.includes('positive')) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (l.includes('neutral')) return 'text-slate-600 bg-slate-50 border-slate-200';
    if (l.includes('risky')) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  // Auditable net: sum of the gain %s shown on the left minus the sum of the
  // (absolute) cost %s shown on the right. This is a rough arithmetic tally of
  // the numbers actually on screen — not an opaque model score — so a reader
  // can reproduce it from the tiles above.
  const sumGains = positive.reduce((s, p) => s + p.change, 0);
  const sumCosts = negative.reduce((s, n) => s + Math.abs(n.change), 0);
  const netDelta = Math.round((sumGains - sumCosts) * 10) / 10;

  // Colour strictly by sign so it can never contradict the number it shows.
  const netStyle =
    netDelta > 0.05 ? 'text-emerald-600 bg-emerald-100'
    : netDelta < -0.05 ? 'text-rose-600 bg-rose-100'
    : 'text-slate-600 bg-slate-100';

  const netSummary =
    netDelta > 0.05 ? 'Gains outweigh the identified costs'
    : netDelta < -0.05 ? 'Identified costs outweigh the gains'
    : 'Gains and costs roughly balance';

  const maxPos = Math.max(...positive.map(p => Math.abs(p.change)), 1);
  const maxNeg = Math.max(...negative.map(n => Math.abs(n.change)), 1);

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Scale className="w-4 h-4 text-slate-500" />
          <span className="text-sm font-medium text-slate-900">Impact tradeoffs</span>
        </div>
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getAssessmentStyle(assessment)}`}>
          {assessment}
        </span>
      </div>

      {/* Two-column layout */}
      <div className="p-4">
        <div className="grid grid-cols-[1fr_28px_1fr] gap-2">

          {/* Positive column */}
          <div>
            <div className="flex items-center gap-1.5 mb-3">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wide">Gains</span>
            </div>
            <div className="space-y-2">
              {positive.map((item, i) => (
                <motion.div
                  key={item.metric}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="p-2.5 bg-emerald-50 rounded-lg"
                >
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs font-medium text-emerald-800 capitalize truncate mr-1">{item.metric}</span>
                    <span className="text-xs font-bold text-emerald-600 shrink-0">+{item.change}%</span>
                  </div>
                  <div className="h-1 bg-emerald-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(Math.abs(item.change) / maxPos) * 100}%` }}
                      transition={{ duration: 0.6, delay: i * 0.06, ease: 'easeOut' }}
                      className="h-full bg-emerald-500 rounded-full"
                    />
                  </div>
                  {item.confidence && (
                    <p className="text-xs text-emerald-600 mt-1 capitalize">{item.confidence} confidence</p>
                  )}
                </motion.div>
              ))}
            </div>
          </div>

          {/* VS divider */}
          <div className="flex flex-col items-center justify-center gap-1 pt-8">
            <div className="w-px flex-1 bg-slate-200" />
            <span className="text-[10px] font-medium text-slate-400 py-1">VS</span>
            <div className="w-px flex-1 bg-slate-200" />
          </div>

          {/* Negative column */}
          <div>
            <div className="flex items-center gap-1.5 mb-3">
              <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
              <span className="text-xs font-semibold text-rose-500 uppercase tracking-wide">Costs</span>
            </div>
            <div className="space-y-2">
              {negative.length === 0 ? (
                <div className="p-2.5 bg-slate-50 rounded-lg text-center">
                  <span className="text-xs text-slate-400">No significant costs identified</span>
                </div>
              ) : (
                negative.map((item, i) => (
                  <motion.div
                    key={item.metric}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="p-2.5 bg-rose-50 rounded-lg"
                  >
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-xs font-medium text-rose-800 truncate mr-1">{item.metric}</span>
                      <span className="text-xs font-bold text-rose-600 shrink-0">
                        {item.change > 0 ? '+' : ''}{item.change}%
                      </span>
                    </div>
                    <div className="h-1 bg-rose-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(Math.abs(item.change) / maxNeg) * 100}%` }}
                        transition={{ duration: 0.6, delay: i * 0.06, ease: 'easeOut' }}
                        className="h-full bg-rose-500 rounded-full"
                      />
                    </div>
                    {item.reason && (
                      <p className="text-xs text-rose-600 mt-1 leading-relaxed">{item.reason}</p>
                    )}
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Net row — derived transparently from the gains/costs shown above */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">Net of shown gains &amp; costs</p>
            <p className="text-sm font-medium text-slate-800 mt-0.5">{netSummary}</p>
            <p className="text-[11px] text-slate-400 mt-1">
              +{Math.round(sumGains * 10) / 10} gains − {Math.round(sumCosts * 10) / 10} costs (percentage points)
            </p>
          </div>
          <div className={`px-3 py-1.5 rounded-xl shrink-0 ${netStyle}`}>
            <span className="text-lg font-bold">{netDelta > 0 ? '+' : ''}{netDelta}</span>
            <span className="text-xs ml-0.5">pts</span>
          </div>
        </div>
      </div>
    </div>
  );
}
