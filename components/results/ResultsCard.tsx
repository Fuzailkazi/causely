'use client';

import { motion } from 'framer-motion';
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

interface ResultsCardProps {
  result: SimulationResult;
  onFollowUp?: (text: string) => void;
}

const FOLLOW_UPS = [
  '💭 What if adoption is only 20%?',
  '🔁 Compare with another feature',
  '📉 What are the biggest risks?',
  '📋 Summarize for my team',
];

export function ResultsCard({ result, onFollowUp }: ResultsCardProps) {
  const animatedScore = useCountUp(result.overallScore, 900, 300);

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
          Impact Analysis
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
        </div>
      </div>

      {/* Metric tiles */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-3 p-5"
      >
        {result.predictions.map((prediction, i) => (
          <MetricTile key={prediction.metric} prediction={prediction} index={i} />
        ))}
      </motion.div>

      {/* Insights tabs */}
      <div className="px-5 pb-5">
        <InsightsTabs
          assumptions={result.assumptions}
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

      {/* Export */}
      <div className="px-5 pb-4 border-t border-slate-100 pt-4">
        <p className="text-xs text-slate-400 mb-2.5">Export this analysis</p>
        <ExportButtons result={result} />
      </div>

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
