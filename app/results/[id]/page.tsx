'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, GitCompare } from 'lucide-react';
import { getSimulation } from '@/lib/storage';
import type { SimulationResult } from '@/lib/types';
import { ResultsCard } from '@/components/results/ResultsCard';

export default function ResultPage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params.id === 'string' ? params.id : Array.isArray(params.id) ? params.id[0] : '';

  const [sim, setSim] = useState<SimulationResult | null | undefined>(undefined);

  useEffect(() => {
    if (id) {
      const result = getSimulation(id);
      setSim(result ?? null);
    }
  }, [id]);

  // Still loading
  if (sim === undefined) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-400 text-sm">Loading…</p>
      </div>
    );
  }

  // Not found
  if (sim === null) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3">
        <p className="text-slate-700 text-lg font-medium">Simulation not found</p>
        <Link
          href="/history"
          className="text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
        >
          ← Back to History
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/history"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            History
          </Link>

          <button
            onClick={() => router.push(`/compare?a=${id}`)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
          >
            Compare with another
            <GitCompare className="w-4 h-4" />
          </button>
        </div>

        <ResultsCard result={sim} />
      </div>
    </div>
  );
}
