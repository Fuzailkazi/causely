'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, RotateCcw, ChevronDown, ChevronUp, Search } from 'lucide-react';

import { getSimulations, getSimulation } from '@/lib/storage';
import { ComparisonView } from '@/components/comparison/ComparisonView';
import { MiniFeatureInput } from '@/components/comparison/MiniFeatureInput';
import { SimulationResult, ComparisonVerdict } from '@/lib/types';

type CompareStep = 'select_a' | 'select_b' | 'loading' | 'done';

function scoreColor(score: number) {
  if (score >= 70) return 'text-emerald-700 bg-emerald-50';
  if (score >= 40) return 'text-amber-700 bg-amber-50';
  return 'text-rose-700 bg-rose-50';
}

interface HistoryCardProps {
  sim: SimulationResult;
  onClick: () => void;
}

function HistoryCard({ sim, onClick }: HistoryCardProps) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-indigo-300 transition-colors"
    >
      <div className="flex items-center justify-between">
        <span className="font-medium text-slate-900">{sim.feature.name}</span>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${scoreColor(sim.overallScore)}`}>
          {sim.overallScore}
        </span>
      </div>
      <p className="text-xs text-slate-400 mt-1">{new Date(sim.createdAt).toLocaleDateString()}</p>
    </button>
  );
}

function ComparePageInner() {
  const searchParams = useSearchParams();
  const aParam = searchParams.get('a');

  const [step, setStep] = useState<CompareStep>('select_a');
  const [history, setHistory] = useState<SimulationResult[]>([]);
  const [featureA, setFeatureA] = useState<SimulationResult | null>(null);
  const [featureB, setFeatureB] = useState<SimulationResult | null>(null);
  const [verdict, setVerdict] = useState<ComparisonVerdict | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewFeatureInput, setShowNewFeatureInput] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const sims = getSimulations();
    setHistory(sims);

    if (aParam) {
      const sim = getSimulation(aParam);
      if (sim) {
        setFeatureA(sim);
        setStep('select_b');
      } else {
        setStep('select_a');
      }
    } else {
      setStep('select_a');
    }
  }, [aParam]);

  const selectFeatureA = (sim: SimulationResult) => {
    setFeatureA(sim);
    setSearchQuery('');
    setStep('select_b');
  };

  const runComparison = async (simA: SimulationResult, simB: SimulationResult) => {
    setStep('loading');
    setError(null);
    try {
      const cmpRes = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ featureA: simA, featureB: simB }),
      });
      if (!cmpRes.ok) throw new Error('Comparison failed');
      const { verdict: v } = await cmpRes.json();
      setFeatureB(simB);
      setVerdict(v);
      setStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setStep('select_b');
    }
  };

  const selectFeatureB = async (sim: SimulationResult) => {
    if (!featureA) return;
    await runComparison(featureA, sim);
  };

  const handleNewFeatureSubmit = async (name: string, description: string) => {
    if (!featureA) return;
    setIsSimulating(true);
    setError(null);
    try {
      const simRes = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          feature: {
            name,
            description,
            targetUser: featureA.feature.targetUser ?? 'All users',
          },
        }),
      });
      if (!simRes.ok) throw new Error('Simulation failed');
      const resultB = await simRes.json() as SimulationResult;
      setIsSimulating(false);
      setShowNewFeatureInput(false);
      await runComparison(featureA, resultB);
    } catch (err) {
      setIsSimulating(false);
      setError(err instanceof Error ? err.message : 'Something went wrong');
    }
  };

  const handleReset = () => {
    setFeatureA(null);
    setFeatureB(null);
    setVerdict(null);
    setSearchQuery('');
    setShowNewFeatureInput(false);
    setError(null);
    setStep('select_a');
  };

  const filteredHistory = history.filter((sim) =>
    sim.feature.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const historyForB = filteredHistory.filter((sim) => sim.id !== featureA?.id);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <AnimatePresence mode="wait">
          {/* SELECT A */}
          {step === 'select_a' && (
            <motion.div
              key="select_a"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25 }}
            >
              <h1 className="text-2xl font-bold text-slate-900 mb-1">Compare Features</h1>
              <p className="text-slate-500 mb-6">Select Feature A to get started.</p>

              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search simulations…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
                />
              </div>

              {filteredHistory.length === 0 ? (
                <p className="text-slate-400 text-sm text-center py-12">No saved simulations found.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {filteredHistory.map((sim) => (
                    <HistoryCard key={sim.id} sim={sim} onClick={() => selectFeatureA(sim)} />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* SELECT B */}
          {step === 'select_b' && featureA && (
            <motion.div
              key="select_b"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25 }}
            >
              <div className="flex items-center justify-between mb-1">
                <h1 className="text-2xl font-bold text-slate-900">Select Feature B</h1>
                <button
                  onClick={handleReset}
                  className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Start over
                </button>
              </div>
              <p className="text-slate-500 mb-6">
                Comparing against{' '}
                <span className="font-semibold text-slate-700">{featureA.feature.name}</span>
              </p>

              {error && (
                <div className="mb-4 px-4 py-3 bg-rose-50 border border-rose-200 rounded-lg text-sm text-rose-700">
                  {error}
                </div>
              )}

              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search simulations…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
                />
              </div>

              {historyForB.length > 0 && (
                <div className="flex flex-col gap-2 mb-4">
                  {historyForB.map((sim) => (
                    <HistoryCard key={sim.id} sim={sim} onClick={() => selectFeatureB(sim)} />
                  ))}
                </div>
              )}

              {historyForB.length === 0 && searchQuery === '' && (
                <p className="text-slate-400 text-sm text-center py-6">No other saved simulations.</p>
              )}

              {/* New feature expander */}
              <div className="border border-slate-200 rounded-xl bg-white overflow-hidden">
                <button
                  onClick={() => setShowNewFeatureInput((v) => !v)}
                  className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-indigo-600 hover:bg-indigo-50 transition-colors"
                >
                  <span>+ Simulate new feature</span>
                  {showNewFeatureInput ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>

                <AnimatePresence>
                  {showNewFeatureInput && (
                    <motion.div
                      key="mini-input"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 pt-2 border-t border-slate-100">
                        <MiniFeatureInput
                          onSubmit={handleNewFeatureSubmit}
                          onCancel={() => setShowNewFeatureInput(false)}
                          isLoading={isSimulating}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {/* LOADING */}
          {step === 'loading' && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col items-center justify-center py-32 gap-4"
            >
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
              <p className="text-slate-600 text-lg font-medium">Generating comparison…</p>
            </motion.div>
          )}

          {/* DONE */}
          {step === 'done' && featureA && featureB && verdict && (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25 }}
            >
              <ComparisonView
                featureA={featureA}
                featureB={featureB}
                verdict={verdict}
                onExport={() => {
                  // Export handled inside ComparisonView or can be wired up here
                }}
                onAddAnother={() => {
                  setFeatureB(null);
                  setVerdict(null);
                  setSearchQuery('');
                  setShowNewFeatureInput(false);
                  setStep('select_b');
                }}
                onClose={handleReset}
              />

              <div className="mt-6 flex justify-center">
                <button
                  onClick={handleReset}
                  className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Start over
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        </div>
      }
    >
      <ComparePageInner />
    </Suspense>
  );
}
