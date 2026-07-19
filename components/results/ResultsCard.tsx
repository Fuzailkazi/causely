'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { SimulationResult } from '@/lib/types';
import MetricTile from './MetricTile';
import ScoreGauge from './ScoreGauge';
import InsightsTabs from './InsightsTabs';
import { ExportButtons } from './ExportButtons';
import { ConfidenceDriversSection } from './ConfidenceDrivers';
import { PreMortemSection } from './PreMortem';
import { StakeholderSoundbites } from './StakeholderSoundbites';
import { RiceScoreSection } from './RiceScore';
import { LaunchChecklist } from './LaunchChecklist';
import { useCountUp } from '@/lib/useCountUp';
import { scaleInVariants, staggerContainer, msgVariants } from '@/lib/motionVariants';
import { AssumptionEngine } from './AssumptionEngine';
import { TradeoffVisualizer } from './TradeoffVisualizer';
import { CompareButton } from '@/components/comparison/CompareButton';
import { DecisionEngine } from './DecisionEngine';
import { RecalculatedResult } from '@/lib/recalculateAssumptions';

interface ResultsCardProps {
  result: SimulationResult;
  onFollowUp?: (text: string) => void;
  onCompare?: () => void;
}

const FOLLOW_UPS = [
  '💭 What if adoption is only 20%?',
  '🔁 Compare with another feature',
  '📉 What are the biggest risks?',
  '📋 Summarize for my team',
];

export function ResultsCard({ result, onFollowUp, onCompare }: ResultsCardProps) {
  const [currentPredictions, setCurrentPredictions] = useState(result.predictions);
  const [currentScore, setCurrentScore] = useState(result.overallScore);
  const [assumptionChanges, setAssumptionChanges] = useState(false);

  const handleRecalculate = (recalcResult: RecalculatedResult) => {
    setCurrentPredictions(recalcResult.predictions);
    setCurrentScore(recalcResult.confidence);
    setAssumptionChanges(recalcResult.disabledCount > 0);
  };

  const animatedScore = useCountUp(currentScore, 900, 300);

  // Extract string assumptions for InsightsTabs (handles both old string[] and new Assumption[])
  const assumptionStrings: string[] = result.assumptionTexts ??
    (result.assumptions ?? []).map(a =>
      typeof a === 'string' ? a : (a as { text: string }).text
    );

  return (
    <motion.div
      id={`results-card-${result.id}`}
      variants={scaleInVariants}
      initial="hidden"
      animate="visible"
      className="w-full bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden"
    >
      {/* Card header */}
      <div className="px-6 pt-6 pb-5 border-b border-slate-100">
        <p className="text-xs font-medium text-indigo-500 uppercase tracking-wider mb-1">
          AI-assisted first-pass estimate
        </p>
        <h3 className="font-display text-xl font-semibold text-slate-900 leading-snug">
          {result.feature.name}
        </h3>
      </div>

      {/* Score + summary */}
      <div className="px-6 py-5 flex items-center gap-6 bg-slate-50 border-b border-slate-100">
        <ScoreGauge score={animatedScore} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-700 leading-relaxed">
            {result.recommendation}
          </p>
          <p className="mt-2.5 text-xs text-slate-500 leading-relaxed border-l-2 border-amber-300 pl-2.5">
            AI-generated first-pass estimate to support a PM decision — not a
            statistical forecast. Validate with real user data before committing.
          </p>
        </div>
      </div>

      {/* Metric tiles */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-3 p-5"
      >
        {currentPredictions.map((prediction, i) => (
          <MetricTile key={prediction.metric} prediction={prediction} index={i} />
        ))}
      </motion.div>

      {/* Tradeoff Visualizer */}
      {result.tradeoffs && (
        <div className="px-5 pb-4 border-t border-slate-100 pt-4">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">Tradeoffs</p>
          <TradeoffVisualizer tradeoffs={result.tradeoffs} />
        </div>
      )}

      {/* AssumptionEngine */}
      {result.assumptions?.length > 0 && typeof result.assumptions[0] === 'object' && 'id' in result.assumptions[0] && (
        <div className="px-5 pb-4 border-t border-slate-100 pt-4">
          {assumptionChanges && (
            <div className="flex items-center gap-2 p-3 mb-3 bg-amber-50 border border-amber-200 rounded-lg">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="text-sm text-amber-700">Predictions adjusted based on disabled assumptions</span>
            </div>
          )}
          <AssumptionEngine
            assumptions={result.assumptions as import('@/lib/types').Assumption[]}
            basePredictions={result.predictions}
            baseConfidence={result.overallScore}
            onRecalculate={handleRecalculate}
          />
        </div>
      )}

      {/* Insights tabs */}
      <div className="px-5 pb-5">
        <InsightsTabs
          assumptions={assumptionStrings}
          risks={result.risks}
          recommendation={result.recommendation}
        />
      </div>

      {/* Confidence Drivers */}
      {result.confidenceDrivers && (
        <div className="px-5 pb-5 border-t border-slate-100 pt-5">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">Confidence Drivers</p>
          <ConfidenceDriversSection drivers={result.confidenceDrivers} />
        </div>
      )}

      {/* RICE Score */}
      {result.riceInputs && (
        <div className="px-5 pb-5 border-t border-slate-100 pt-5">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">RICE Score</p>
          <RiceScoreSection riceInputs={result.riceInputs} />
        </div>
      )}

      {/* Pre-Mortem */}
      {result.premortem && result.premortem.length > 0 && (
        <div className="px-5 pb-5 border-t border-slate-100 pt-5">
          <PreMortemSection items={result.premortem} />
        </div>
      )}

      {/* Stakeholder Soundbites */}
      {result.soundbites && (
        <div className="px-5 pb-5 border-t border-slate-100 pt-5">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">Stakeholder Soundbites</p>
          <StakeholderSoundbites soundbites={result.soundbites} />
        </div>
      )}

      {/* Launch Checklist */}
      {result.launchChecklist && result.launchChecklist.length > 0 && (
        <div className="px-5 pb-5 border-t border-slate-100 pt-5">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">Launch Checklist</p>
          <LaunchChecklist checklist={result.launchChecklist} />
        </div>
      )}

      {/* Export + Compare */}
      <div className="px-5 pb-4 border-t border-slate-100 pt-4 flex flex-col gap-3">
        <div>
          <p className="text-xs text-slate-400 mb-2.5">Export this analysis</p>
          <ExportButtons result={result} />
        </div>
        {onCompare && (
          <CompareButton onClick={onCompare} />
        )}
      </div>

      {/* Decision Engine */}
      {result.decision && (
        <div className="px-5 pb-5 border-t border-slate-100 pt-5">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">Decision</p>
          <DecisionEngine decision={result.decision} />
        </div>
      )}

      {/* Follow-up suggestions */}
      {onFollowUp && (
        <div className="px-5 pb-5 border-t border-slate-100 pt-4">
          <p className="text-xs text-slate-400 mb-2.5">Ask a follow-up</p>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-1.5"
          >
            {FOLLOW_UPS.map(q => (
              <motion.button
                key={q}
                variants={msgVariants}
                type="button"
                onClick={() => onFollowUp(q.replace(/^[^\s]+\s/, ''))}
                className="text-left text-sm text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 px-3 py-2 rounded-xl transition-colors"
              >
                {q}
              </motion.button>
            ))}
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
