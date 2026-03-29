'use client';

import { motion } from 'framer-motion';
import { Trophy, Check, AlertTriangle, X, FileDown, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ImpactPrediction {
  metric: 'activation' | 'retention' | 'revenue' | 'nps';
  currentValue: number;
  predictedValue: number;
  changePercent: number;
  confidence: 'low' | 'medium' | 'high';
  reasoning: string;
}

interface SimulationResult {
  id: string;
  feature: { name: string; description: string; targetUser: string };
  predictions: ImpactPrediction[];
  overallScore: number;
  recommendation: string;
}

interface ComparisonVerdict {
  winner: 'A' | 'B' | 'tie';
  scoreDifference: number;
  winningMetrics: { A: string[]; B: string[] };
  recommendation: string;
  caveats: string[];
}

export interface ComparisonViewProps {
  featureA: SimulationResult;
  featureB: SimulationResult;
  verdict: ComparisonVerdict;
  onExport: () => void;
  onAddAnother: () => void;
  onClose: () => void;
}

const METRIC_LABELS: Record<string, string> = {
  activation: 'Activation',
  retention: 'Retention',
  revenue: 'Revenue',
  nps: 'NPS',
};

function getScoreColor(score: number): string {
  if (score >= 70) return 'text-emerald-600';
  if (score >= 50) return 'text-amber-600';
  return 'text-rose-600';
}

interface FeatureCardProps {
  result: SimulationResult;
  side: 'A' | 'B';
  isWinner: boolean;
  winningMetrics: string[];
  animationDelay: number;
}

function FeatureCard({
  result,
  isWinner,
  winningMetrics,
  animationDelay,
}: FeatureCardProps) {
  const metrics = ['activation', 'retention', 'revenue', 'nps'] as const;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: animationDelay }}
      className="relative"
    >
      {isWinner && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 bg-indigo-600 text-white text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap">
          <Trophy className="w-3 h-3" />
          RECOMMENDED
        </div>
      )}
      <div
        className={`rounded-xl p-5 bg-white h-full flex flex-col gap-4 ${
          isWinner
            ? 'border-2 border-indigo-500'
            : 'border border-slate-200'
        }`}
      >
        {/* Feature name & description */}
        <div>
          <h3 className="font-semibold text-slate-900 text-base leading-snug">
            {result.feature.name}
          </h3>
          <p className="text-sm text-slate-500 mt-1 line-clamp-2">
            {result.feature.description}
          </p>
        </div>

        {/* Score */}
        <div className="flex flex-col items-center py-2">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">
            Overall Score
          </span>
          <span className={`text-4xl font-bold ${getScoreColor(result.overallScore)}`}>
            {result.overallScore}
          </span>
        </div>

        {/* Metric rows */}
        <div className="flex flex-col gap-2">
          {metrics.map((metricKey) => {
            const prediction = result.predictions.find(
              (p) => p.metric === metricKey
            );
            const isWinningMetric = winningMetrics.includes(metricKey);
            const change = prediction?.changePercent ?? 0;

            return (
              <div
                key={metricKey}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-slate-600 flex items-center gap-1.5">
                  {isWinningMetric && (
                    <Check className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  )}
                  {!isWinningMetric && (
                    <span className="w-3.5 h-3.5 shrink-0 inline-block" />
                  )}
                  {METRIC_LABELS[metricKey]}
                </span>
                <span
                  className={`font-medium tabular-nums ${
                    change > 0
                      ? 'text-emerald-600'
                      : change < 0
                      ? 'text-rose-600'
                      : 'text-slate-500'
                  }`}
                >
                  {change > 0 ? '+' : ''}
                  {change.toFixed(1)}%
                </span>
              </div>
            );
          })}
        </div>

        {/* Confidence bar */}
        {result.predictions.length > 0 && (
          <div className="mt-auto pt-2">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Avg. Confidence</span>
              <span className="capitalize">
                {(() => {
                  const levels = { low: 1, medium: 2, high: 3 };
                  const avg =
                    result.predictions.reduce(
                      (sum, p) => sum + (levels[p.confidence] ?? 1),
                      0
                    ) / result.predictions.length;
                  if (avg >= 2.5) return 'High';
                  if (avg >= 1.5) return 'Medium';
                  return 'Low';
                })()}
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-400 transition-all"
                style={{
                  width: `${(() => {
                    const levels = { low: 1, medium: 2, high: 3 };
                    const avg =
                      result.predictions.reduce(
                        (sum, p) => sum + (levels[p.confidence] ?? 1),
                        0
                      ) / result.predictions.length;
                    return Math.round((avg / 3) * 100);
                  })()}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function ComparisonView({
  featureA,
  featureB,
  verdict,
  onExport,
  onAddAnother,
  onClose,
}: ComparisonViewProps) {
  const isATie = verdict.winner === 'tie';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden w-full max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
        <h2 className="text-lg font-semibold text-slate-900">Feature Comparison</h2>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 transition-colors rounded-md p-1 -mr-1"
          aria-label="Close comparison"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 flex flex-col gap-6">
        {/* Two-column comparison grid */}
        <div className="grid grid-cols-[1fr_52px_1fr] gap-4 items-start">
          <FeatureCard
            result={featureA}
            side="A"
            isWinner={verdict.winner === 'A'}
            winningMetrics={verdict.winningMetrics.A}
            animationDelay={0}
          />

          {/* VS badge */}
          <div className="flex items-start justify-center pt-16">
            <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
              <span className="text-xs font-bold text-slate-500 select-none">VS</span>
            </div>
          </div>

          <FeatureCard
            result={featureB}
            side="B"
            isWinner={verdict.winner === 'B'}
            winningMetrics={verdict.winningMetrics.B}
            animationDelay={0.1}
          />
        </div>

        {/* Verdict section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="rounded-xl bg-indigo-50 border border-indigo-100 px-5 py-4 flex flex-col gap-3"
        >
          <div className="flex items-start gap-3">
            <Trophy className="w-5 h-5 text-indigo-600 mt-0.5 shrink-0" />
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-indigo-900">
                {isATie ? 'Tied Result' : `Feature ${verdict.winner} Recommended`}
                {!isATie && verdict.scoreDifference > 0 && (
                  <span className="ml-2 font-normal text-indigo-600">
                    (+{verdict.scoreDifference} pts)
                  </span>
                )}
              </span>
              <p className="text-sm text-slate-700 leading-relaxed">
                {verdict.recommendation}
              </p>
            </div>
          </div>

          {verdict.caveats.length > 0 && (
            <ul className="flex flex-col gap-1.5 pl-8">
              {verdict.caveats.map((caveat, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
                  <span>{caveat}</span>
                </li>
              ))}
            </ul>
          )}
        </motion.div>

        {/* Action row */}
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={onExport} className="flex items-center gap-2">
            <FileDown className="w-4 h-4" />
            Export comparison
          </Button>
          <Button variant="outline" onClick={onAddAnother} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add another feature
          </Button>
        </div>
      </div>
    </div>
  );
}
