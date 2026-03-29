'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Plus, X, Sparkles, Globe, CheckCircle, AlertCircle } from 'lucide-react';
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

// 0 = URL  1 = About you  2 = Metrics  3 = Roadmap
type Step = 0 | 1 | 2 | 3;

const STEP_LABELS = ['Website', 'About you', 'Metrics', 'Roadmap'];

interface AnalyzedData {
  companyName: string | null;
  productDescription: string | null;
  targetUsers: string[];
  stage: ProductStage | null;
  keyFeatures: string[];
  valueProposition: string | null;
  industry: string | null;
}

const slideVariants = {
  enter: { opacity: 0, x: 24 },
  center: { opacity: 1, x: 0 },
  exit:  { opacity: 0, x: -24 },
};

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [step, setStep] = useState<Step>(0);

  // URL step
  const [websiteUrl,  setWebsiteUrl]  = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState('');
  const [analyzedData, setAnalyzedData] = useState<AnalyzedData | null>(null);

  // About step
  const [role,    setRole]    = useState('');
  const [company, setCompany] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [stage,   setStage]   = useState<ProductStage>('early');

  // Metrics step
  const [activation, setActivation] = useState('');
  const [retention,  setRetention]  = useState('');
  const [revenue,    setRevenue]    = useState('');
  const [nps,        setNps]        = useState('');

  // Roadmap step
  const [roadmap,      setRoadmap]      = useState<Omit<RoadmapFeature, 'id'>[]>([]);
  const [featureName,  setFeatureName]  = useState('');
  const [featureDesc,  setFeatureDesc]  = useState('');

  // ── URL analysis ──────────────────────────────────────────────

  async function analyzeWebsite() {
    if (!websiteUrl.trim()) return;
    setIsAnalyzing(true);
    setAnalyzeError('');

    try {
      const res = await fetch('/api/analyze-website', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: websiteUrl.trim() }),
      });
      const result = await res.json();

      if (!res.ok || !result.success) {
        setAnalyzeError(result.error ?? 'Failed to analyze. Try entering manually.');
        return;
      }

      const data: AnalyzedData = result.data;
      setAnalyzedData(data);

      // Pre-fill About fields
      if (data.companyName)        setCompany(data.companyName);
      if (data.productDescription) setProductDescription(data.productDescription);
      if (data.stage)              setStage(data.stage);

      // Pre-fill roadmap from key features
      if (data.keyFeatures.length > 0) {
        setRoadmap(data.keyFeatures.map(f => ({ name: f, description: '', status: 'pending' as const })));
      }

      setStep(1);
    } catch {
      setAnalyzeError('Failed to reach the website. Please enter manually.');
    } finally {
      setIsAnalyzing(false);
    }
  }

  // ── Roadmap helpers ───────────────────────────────────────────

  function addFeature() {
    if (!featureName.trim()) return;
    setRoadmap(prev => [...prev, { name: featureName.trim(), description: featureDesc.trim(), status: 'pending' }]);
    setFeatureName('');
    setFeatureDesc('');
  }

  function removeFeature(index: number) {
    setRoadmap(prev => prev.filter((_, i) => i !== index));
  }

  // ── Finish ────────────────────────────────────────────────────

  function handleFinish() {
    const ctx: UserContext = {
      role,
      company: company.trim(),
      productDescription: productDescription.trim() || undefined,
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
      {/* Logo */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-indigo-500" />
          <span className="font-semibold text-slate-900 text-lg">Causely</span>
        </div>
        <h1 className="text-2xl font-display font-semibold text-slate-900 mb-2">
          Let&apos;s personalise your experience
        </h1>
        <p className="text-sm text-slate-500 max-w-sm">
          A few quick questions so the AI can give you better, more relevant predictions.
        </p>
      </div>

      {/* Step progress bar */}
      <div className="flex gap-1.5 mb-8 w-full max-w-md">
        {STEP_LABELS.map((label, i) => (
          <div key={label} className="flex-1 flex flex-col items-center gap-1">
            <div
              className={`h-1 w-full rounded-full transition-colors duration-300 ${
                i <= step ? 'bg-indigo-600' : 'bg-slate-200'
              }`}
            />
            <span className={`text-[10px] font-medium ${i === step ? 'text-indigo-600' : 'text-slate-400'}`}>
              {label}
            </span>
          </div>
        ))}
      </div>

      {/* Card */}
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <AnimatePresence mode="wait">

          {/* ── Step 0: Website URL ────────────────────────────────── */}
          {step === 0 && (
            <motion.div
              key="url"
              variants={slideVariants}
              initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.2 }}
              className="p-6 flex flex-col gap-5"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Globe className="w-4 h-4 text-indigo-500" />
                  <h2 className="font-semibold text-slate-900">What&apos;s your product&apos;s website?</h2>
                </div>
                <p className="text-sm text-slate-500">
                  We&apos;ll analyze it to auto-fill your context — no typing required.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <input
                  type="url"
                  placeholder="https://yourproduct.com"
                  value={websiteUrl}
                  onChange={e => { setWebsiteUrl(e.target.value); setAnalyzeError(''); }}
                  onKeyDown={e => e.key === 'Enter' && analyzeWebsite()}
                  className={inputCls + ' text-center'}
                  disabled={isAnalyzing}
                  autoFocus
                />
                {analyzeError && (
                  <div className="flex items-start gap-1.5 text-rose-600 text-xs">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <span>{analyzeError}</span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={analyzeWebsite}
                disabled={!websiteUrl.trim() || isAnalyzing}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-medium transition-colors"
              >
                {isAnalyzing ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Analyzing website…
                  </>
                ) : (
                  <>
                    <Globe className="w-4 h-4" />
                    Analyze website
                  </>
                )}
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center">
                  <span className="px-2 bg-white text-xs text-slate-400">or</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full py-2.5 border border-slate-200 rounded-xl text-sm text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Skip, I&apos;ll describe it manually
              </button>
            </motion.div>
          )}

          {/* ── Step 1: About you (with optional analyzed-data banner) ── */}
          {step === 1 && (
            <motion.div
              key="about"
              variants={slideVariants}
              initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.2 }}
              className="p-6 flex flex-col gap-5"
            >
              {/* Analyzed data confirmation banner */}
              {analyzedData && (
                <div className="flex items-start gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-emerald-800">
                      Found: {analyzedData.companyName ?? 'your product'}
                    </p>
                    {analyzedData.valueProposition && (
                      <p className="text-xs text-emerald-700 mt-0.5 line-clamp-2">
                        {analyzedData.valueProposition}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div>
                <h2 className="font-semibold text-slate-900 mb-1">
                  {analyzedData ? 'Review & confirm' : 'About you'}
                </h2>
                <p className="text-sm text-slate-500">
                  {analyzedData
                    ? 'We pre-filled this from your website. Edit anything that looks wrong.'
                    : 'Help the AI understand your context.'}
                </p>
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
                />
              </div>

              {/* Product description */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-600">
                  What does your product do?{' '}
                  <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. AI-powered security platform for enterprises"
                  value={productDescription}
                  onChange={e => setProductDescription(e.target.value)}
                  className={inputCls}
                />
              </div>

              {/* Stage */}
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

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={!role || !company.trim()}
                  className="flex items-center justify-center gap-2 flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-medium transition-colors"
                >
                  Continue <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* ── Step 2: Metrics ────────────────────────────────────── */}
          {step === 2 && (
            <motion.div
              key="metrics"
              variants={slideVariants}
              initial="enter" animate="center" exit="exit"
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
                  <input type="number" min={0} max={100} placeholder="e.g. 42"
                    value={activation} onChange={e => setActivation(e.target.value)} className={inputCls} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-600">Retention (%)</label>
                  <input type="number" min={0} max={100} placeholder="e.g. 35"
                    value={retention} onChange={e => setRetention(e.target.value)} className={inputCls} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-600">Revenue / user ($)</label>
                  <input type="number" min={0} placeholder="e.g. 12"
                    value={revenue} onChange={e => setRevenue(e.target.value)} className={inputCls} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-600">NPS score</label>
                  <input type="number" min={-100} max={100} placeholder="e.g. 28"
                    value={nps} onChange={e => setNps(e.target.value)} className={inputCls} />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="flex items-center justify-center gap-2 flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
                >
                  Continue <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* ── Step 3: Roadmap ────────────────────────────────────── */}
          {step === 3 && (
            <motion.div
              key="roadmap"
              variants={slideVariants}
              initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.2 }}
              className="p-6 flex flex-col gap-5"
            >
              <div>
                <h2 className="font-semibold text-slate-900 mb-1">Your roadmap features</h2>
                <p className="text-sm text-slate-500">
                  {roadmap.length > 0
                    ? `We found ${roadmap.length} features from your website. Edit or add more.`
                    : 'Optional — add features you\'re planning so you can simulate them quickly.'}
                </p>
              </div>

              {/* Feature list */}
              {roadmap.length > 0 && (
                <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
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

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={handleFinish}
                  className="flex items-center justify-center gap-2 flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
                >
                  {roadmap.length > 0 ? 'Start simulating →' : 'Skip and start →'}
                </button>
              </div>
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
