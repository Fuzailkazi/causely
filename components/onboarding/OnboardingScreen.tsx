'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Plus, X, Sparkles } from 'lucide-react';
import {
  UserContext,
  ProductStage,
  RoadmapFeature,
  STAGE_LABELS,
  ROLE_OPTIONS,
} from '@/lib/user-context';

interface OnboardingScreenProps {
  onComplete: (ctx: UserContext) => void;
}

type OnboardingStep = 'about' | 'metrics' | 'roadmap';

const STEPS: { id: OnboardingStep; label: string }[] = [
  { id: 'about',   label: 'About you'       },
  { id: 'metrics', label: 'Your metrics'     },
  { id: 'roadmap', label: 'Your roadmap'     },
];

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [step, setStep] = useState<OnboardingStep>('about');

  // Step 1 state
  const [role, setRole]         = useState('');
  const [company, setCompany]   = useState('');
  const [stage, setStage]       = useState<ProductStage>('early');

  // Step 2 state
  const [activation, setActivation] = useState('');
  const [retention, setRetention]   = useState('');
  const [revenue, setRevenue]       = useState('');
  const [nps, setNps]               = useState('');

  // Step 3 state
  const [roadmap, setRoadmap]         = useState<Omit<RoadmapFeature, 'id'>[]>([]);
  const [featureName, setFeatureName] = useState('');
  const [featureDesc, setFeatureDesc] = useState('');

  const stepIndex = STEPS.findIndex(s => s.id === step);

  function addFeature() {
    if (!featureName.trim()) return;
    setRoadmap(prev => [
      ...prev,
      { name: featureName.trim(), description: featureDesc.trim(), status: 'pending' },
    ]);
    setFeatureName('');
    setFeatureDesc('');
  }

  function removeFeature(index: number) {
    setRoadmap(prev => prev.filter((_, i) => i !== index));
  }

  function handleAboutNext() {
    if (!role || !company.trim()) return;
    setStep('metrics');
  }

  function handleMetricsNext() {
    setStep('roadmap');
  }

  function handleFinish() {
    const ctx: UserContext = {
      role,
      company: company.trim(),
      productStage: stage,
      baselineMetrics: {
        ...(activation !== '' && { activation: Number(activation) }),
        ...(retention  !== '' && { retention:  Number(retention)  }),
        ...(revenue    !== '' && { revenue:    Number(revenue)    }),
        ...(nps        !== '' && { nps:        Number(nps)        }),
      },
      roadmapFeatures: roadmap.map((f, i) => ({
        ...f,
        id: Math.random().toString(36).slice(2) + i,
      })),
      completedOnboarding: true,
      createdAt: new Date().toISOString(),
    };
    onComplete(ctx);
  }

  const inputCls =
    'w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-300 focus:bg-white transition-colors';

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex flex-col items-center justify-center px-4 py-12">
      {/* Logo + headline */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-indigo-500" />
          <span className="font-semibold text-slate-900 text-lg">Causely</span>
        </div>
        <h1 className="text-2xl font-display font-semibold text-slate-900 mb-2">
          Let's personalise your experience
        </h1>
        <p className="text-sm text-slate-500 max-w-sm">
          A few quick questions so the AI can give you better, more relevant predictions.
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center gap-2">
            <div
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                i < stepIndex
                  ? 'bg-indigo-100 text-indigo-700'
                  : i === stepIndex
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-400'
              }`}
            >
              <span>{i + 1}</span>
              <span className="hidden sm:inline">{s.label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`w-6 h-px ${i < stepIndex ? 'bg-indigo-300' : 'bg-slate-200'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Card */}
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <AnimatePresence mode="wait">
          {step === 'about' && (
            <motion.div
              key="about"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="p-6 flex flex-col gap-5"
            >
              <div>
                <h2 className="font-semibold text-slate-900 mb-1">About you</h2>
                <p className="text-sm text-slate-500">Help the AI understand your context.</p>
              </div>

              {/* Role */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-600">Your role</label>
                <div className="flex flex-wrap gap-2">
                  {ROLE_OPTIONS.map(r => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        role === r
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Company */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-600">Company / product name</label>
                <input
                  type="text"
                  placeholder="e.g. Acme, MyApp, Startup Inc."
                  value={company}
                  onChange={e => setCompany(e.target.value)}
                  className={inputCls}
                  onKeyDown={e => e.key === 'Enter' && handleAboutNext()}
                />
              </div>

              {/* Product stage */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-600">Product stage</label>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(STAGE_LABELS) as ProductStage[]).map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStage(s)}
                      className={`px-3 py-2.5 rounded-xl text-xs font-medium border text-left transition-colors ${
                        stage === s
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-300'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-200'
                      }`}
                    >
                      {STAGE_LABELS[s]}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleAboutNext}
                disabled={!role || !company.trim()}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-medium transition-colors"
              >
                Continue <ChevronRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {step === 'metrics' && (
            <motion.div
              key="metrics"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="p-6 flex flex-col gap-5"
            >
              <div>
                <h2 className="font-semibold text-slate-900 mb-1">Your current metrics</h2>
                <p className="text-sm text-slate-500">
                  Optional — leave blank and the AI will use industry estimates.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-600">Activation (%)</label>
                  <input
                    type="number" min={0} max={100} placeholder="e.g. 42"
                    value={activation} onChange={e => setActivation(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-600">Retention (%)</label>
                  <input
                    type="number" min={0} max={100} placeholder="e.g. 35"
                    value={retention} onChange={e => setRetention(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-600">Revenue / user ($)</label>
                  <input
                    type="number" min={0} placeholder="e.g. 12"
                    value={revenue} onChange={e => setRevenue(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-600">NPS score</label>
                  <input
                    type="number" min={-100} max={100} placeholder="e.g. 28"
                    value={nps} onChange={e => setNps(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleMetricsNext}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
              >
                Continue <ChevronRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {step === 'roadmap' && (
            <motion.div
              key="roadmap"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="p-6 flex flex-col gap-5"
            >
              <div>
                <h2 className="font-semibold text-slate-900 mb-1">Your roadmap features</h2>
                <p className="text-sm text-slate-500">
                  Optional — add features you're planning so you can simulate them quickly.
                </p>
              </div>

              {/* Add feature form */}
              <div className="flex flex-col gap-2">
                <input
                  type="text"
                  placeholder="Feature name"
                  value={featureName}
                  onChange={e => setFeatureName(e.target.value)}
                  className={inputCls}
                  onKeyDown={e => e.key === 'Enter' && addFeature()}
                />
                <input
                  type="text"
                  placeholder="Short description (optional)"
                  value={featureDesc}
                  onChange={e => setFeatureDesc(e.target.value)}
                  className={inputCls}
                  onKeyDown={e => e.key === 'Enter' && addFeature()}
                />
                <button
                  type="button"
                  onClick={addFeature}
                  disabled={!featureName.trim()}
                  className="flex items-center gap-1.5 self-start px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-40 text-indigo-700 text-xs font-medium transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add feature
                </button>
              </div>

              {/* Feature list */}
              {roadmap.length > 0 && (
                <div className="flex flex-col gap-2">
                  {roadmap.map((f, i) => (
                    <div
                      key={i}
                      className="flex items-start justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">{f.name}</p>
                        {f.description && (
                          <p className="text-xs text-slate-500 truncate">{f.description}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFeature(i)}
                        className="text-slate-400 hover:text-rose-500 transition-colors shrink-0 mt-0.5"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={handleFinish}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
              >
                {roadmap.length > 0 ? 'Start simulating →' : 'Skip and start →'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="mt-4 text-xs text-slate-400">
        Everything is saved locally. We never store your data.
      </p>
    </div>
  );
}
