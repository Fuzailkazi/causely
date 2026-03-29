'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronUp, AlertTriangle, Info } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { recalculatePredictions } from '@/lib/recalculateAssumptions';
import type { Assumption, ImpactPrediction } from '@/lib/types';
import type { RecalculatedResult } from '@/lib/recalculateAssumptions';

interface AssumptionEngineProps {
  assumptions: Assumption[];
  basePredictions: ImpactPrediction[];
  baseConfidence: number;
  onRecalculate: (result: RecalculatedResult) => void;
}

export function AssumptionEngine({
  assumptions: initialAssumptions,
  basePredictions,
  baseConfidence,
  onRecalculate,
}: AssumptionEngineProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [assumptions, setAssumptions] = useState<Assumption[]>(initialAssumptions);
  const [hasChanges, setHasChanges] = useState(false);

  const disabledCount = assumptions.filter((a) => !a.enabled).length;

  const toggleAssumption = (id: string) => {
    setAssumptions((prev) =>
      prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a))
    );
    setHasChanges(true);
  };

  const resetToDefaults = () => {
    setAssumptions(initialAssumptions);
    setHasChanges(false);
    onRecalculate({
      predictions: basePredictions,
      confidence: baseConfidence,
      disabledCount: 0,
    });
  };

  useEffect(() => {
    if (!hasChanges) return;
    const result = recalculatePredictions(basePredictions, baseConfidence, assumptions);
    onRecalculate(result);
  }, [assumptions, hasChanges]);

  const getImpactColor = (weight: number) => {
    if (weight >= 80) return 'bg-rose-500';
    if (weight >= 50) return 'bg-amber-500';
    return 'bg-blue-500';
  };

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden">
      {/* Accordion header */}
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 hover:bg-slate-100 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="font-medium text-slate-900">Assumptions</span>
          {disabledCount > 0 && (
            <span className="bg-amber-100 text-amber-700 text-xs rounded-full px-2 py-0.5">
              {disabledCount} disabled
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 text-sm text-slate-500">
          <span>{isExpanded ? 'Hide' : 'Edit assumptions'}</span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </div>
      </button>

      {/* Expanded content */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            key="assumption-content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            style={{ overflow: 'hidden' }}
          >
            <div className="px-4 pb-4 pt-3 flex flex-col gap-3">
              {/* Info banner */}
              <div className="flex items-start gap-2 bg-blue-50 rounded-lg px-3 py-2">
                <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                <p className="text-sm text-blue-700">
                  Toggle assumptions off to see how predictions change if they prove false.
                </p>
              </div>

              {/* Assumption cards */}
              {assumptions.map((assumption) => {
                const isDisabled = !assumption.enabled;
                return (
                  <div
                    key={assumption.id}
                    className={`border rounded-lg p-3 transition-colors ${
                      isDisabled
                        ? 'bg-amber-50 border-amber-200'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    {/* Switch + text */}
                    <div className="flex items-start gap-3">
                      <Switch
                        checked={assumption.enabled}
                        onCheckedChange={() => toggleAssumption(assumption.id)}
                        className="mt-0.5 shrink-0"
                      />
                      <span
                        className={`text-sm leading-snug ${
                          isDisabled ? 'text-slate-500 line-through' : 'text-slate-800'
                        }`}
                      >
                        {assumption.text}
                      </span>
                    </div>

                    {/* Impact weight bar */}
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-xs text-slate-500 shrink-0">Impact weight</span>
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full ${getImpactColor(assumption.impactWeight)}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${assumption.impactWeight}%` }}
                          transition={{ duration: 0.4, ease: 'easeOut' }}
                        />
                      </div>
                      <span className="text-xs text-slate-500 shrink-0 w-8 text-right">
                        {assumption.impactWeight}%
                      </span>
                    </div>

                    {/* Disabled impact panel */}
                    <AnimatePresence initial={false}>
                      {isDisabled && assumption.affectedMetrics.length > 0 && (
                        <motion.div
                          key={`impact-${assumption.id}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: 'easeInOut' }}
                          style={{ overflow: 'hidden' }}
                        >
                          <div className="mt-3 bg-amber-100 rounded-lg p-3">
                            <div className="flex items-center gap-1.5 mb-2">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                              <span className="text-xs font-medium text-amber-700">
                                If this assumption is false:
                              </span>
                            </div>
                            <ul className="flex flex-col gap-1">
                              {assumption.affectedMetrics.map((m) => (
                                <li key={m.metric} className="text-xs text-amber-800">
                                  <span className="capitalize">{m.metric}</span>:{' '}
                                  <span>+{m.baseImpact}%</span>{' '}
                                  <span className="text-amber-500">→</span>{' '}
                                  <span>+{m.reducedImpact}%</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}

              {/* Reset button */}
              <AnimatePresence initial={false}>
                {hasChanges && (
                  <motion.div
                    key="reset-btn"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    style={{ overflow: 'hidden' }}
                  >
                    <button
                      type="button"
                      onClick={resetToDefaults}
                      className="w-full mt-1 py-2 px-4 text-sm text-slate-600 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 transition-colors"
                    >
                      Reset to defaults
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
