'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { getUserContext } from '@/lib/user-context';
import { ResultsReport } from '@/components/results/ResultsReport';
import { SimulationResult } from '@/lib/types';
import { saveSimulation } from '@/lib/storage';

const CYCLING_LINES = [
  'Checking activation patterns…',
  'Modeling retention curves…',
  'Calculating revenue impact…',
  'Estimating NPS shift…',
  'Weighing risks and assumptions…',
  'Finalising predictions…',
];

function CyclingStatus({ name }: { name: string }) {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % CYCLING_LINES.length), 1800);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="text-center py-20">
      <div className="w-12 h-12 border-[3px] border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-6" />
      <p className="text-slate-700 font-medium mb-1">Analyzing <span className="text-indigo-600">{name}</span>…</p>
      <p className="text-slate-400 text-sm transition-all">{CYCLING_LINES[idx]}</p>
    </div>
  );
}

function AnalyzeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [featureName, setFeatureName] = useState(searchParams.get('feature') ?? '');
  const [featureDescription, setFeatureDescription] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const userContext = getUserContext();
  // Ref guard prevents StrictMode double-invocation from firing two fetches
  const autoRunFired = useRef(false);

  // Auto-run when arriving with ?feature= param
  useEffect(() => {
    if (autoRunFired.current) return;
    const name = searchParams.get('feature');
    if (name && userContext) {
      autoRunFired.current = true;
      runSimulation(name);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runSimulation(name: string, description?: string) {
    if (!userContext) { router.push('/onboarding'); return; }

    setIsSimulating(true);
    setError(null);

    const feature = {
      name,
      description: description?.trim() || `A feature called "${name}"`,
      targetUser: 'all users',
      currentMetrics: Object.keys(userContext.baselineMetrics).length > 0
        ? userContext.baselineMetrics
        : undefined,
    };

    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feature, userContext }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `HTTP ${res.status}`);
      }
      const data = (await res.json()) as SimulationResult;
      saveSimulation(data);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run simulation.');
    } finally {
      setIsSimulating(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (featureName.trim()) runSimulation(featureName.trim(), featureDescription);
  }

  function handleReset() {
    setResult(null);
    setError(null);
    setFeatureName('');
    setFeatureDescription('');
  }

  // Redirect if no context
  if (!userContext) {
    if (typeof window !== 'undefined') router.replace('/onboarding');
    return null;
  }

  return (
    <main className="min-h-[calc(100vh-56px)] bg-slate-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">

        {/* ── Input form (no result yet) ─────────────────────────── */}
        {!result && !isSimulating && (
          <div>
            <div className="text-center mb-8">
              <h1 className="text-2xl font-semibold text-slate-900 mb-2">Analyze a feature</h1>
              <p className="text-slate-500 text-sm">
                Predicting impact for <span className="font-medium text-slate-700">{userContext.company}</span>
              </p>
            </div>

            <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-4 shadow-sm">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-700">Feature name</label>
                <input
                  type="text"
                  value={featureName}
                  onChange={e => setFeatureName(e.target.value)}
                  placeholder="e.g. AI-powered onboarding checklist"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-200 bg-slate-50 focus:bg-white transition-colors"
                  autoFocus
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-700">
                  Description <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <textarea
                  value={featureDescription}
                  onChange={e => setFeatureDescription(e.target.value)}
                  placeholder="What problem does it solve? How does it work?"
                  rows={3}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-200 bg-slate-50 focus:bg-white transition-colors resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={!featureName.trim()}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-200 disabled:text-slate-400 text-white font-medium rounded-xl text-sm transition-colors"
              >
                Analyze impact →
              </button>
            </form>

            {error && (
              <p className="mt-4 text-rose-600 text-sm text-center">{error}</p>
            )}
          </div>
        )}

        {/* ── Loading ────────────────────────────────────────────── */}
        {isSimulating && <CyclingStatus name={featureName} />}

        {/* ── Results ───────────────────────────────────────────── */}
        {result && (
          <div>
            <ResultsReport
              result={result}
              userContext={userContext}
              onCompare={() => router.push(`/compare?a=${result.id}`)}
            />

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 py-2.5 border border-slate-200 rounded-xl text-slate-700 hover:bg-white text-sm font-medium transition-colors"
              >
                Analyze another
              </button>
              <button
                type="button"
                onClick={() => router.push('/history')}
                className="flex-1 py-2.5 border border-slate-200 rounded-xl text-slate-700 hover:bg-white text-sm font-medium transition-colors"
              >
                View history
              </button>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}

export default function AnalyzePage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[calc(100vh-56px)]">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <AnalyzeContent />
    </Suspense>
  );
}
