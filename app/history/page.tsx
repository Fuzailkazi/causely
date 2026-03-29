'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { X, Inbox } from 'lucide-react';
import { getSimulations, deleteSimulation, clearAllSimulations } from '@/lib/storage';
import type { SimulationResult } from '@/lib/types';

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getScoreColor(score: number): string {
  if (score >= 70) return 'bg-emerald-100 text-emerald-700';
  if (score >= 40) return 'bg-amber-100 text-amber-700';
  return 'bg-rose-100 text-rose-700';
}

export default function HistoryPage() {
  const router = useRouter();
  const [simulations, setSimulations] = useState<SimulationResult[]>([]);

  useEffect(() => {
    setSimulations(getSimulations());
  }, []);

  function handleDelete(e: React.MouseEvent, id: string) {
    e.stopPropagation();
    deleteSimulation(id);
    setSimulations((prev) => prev.filter((s) => s.id !== id));
  }

  function handleClearAll() {
    if (confirm('Delete all history?')) {
      clearAllSimulations();
      setSimulations([]);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-semibold text-slate-900">Simulation History</h1>
          {simulations.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-sm text-rose-500 hover:text-rose-700 transition-colors"
            >
              Clear all
            </button>
          )}
        </div>

        {simulations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Inbox className="w-12 h-12 text-slate-300 mb-4" />
            <p className="text-slate-500 text-lg font-medium mb-2">No simulations yet</p>
            <Link
              href="/analyze"
              className="text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
            >
              Start analyzing →
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {simulations.map((sim) => (
              <div
                key={sim.id}
                onClick={() => router.push(`/results/${sim.id}`)}
                className="bg-white border border-slate-200 rounded-xl p-4 hover:border-indigo-200 cursor-pointer transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-slate-900">{sim.feature.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {formatDate(sim.createdAt)} · {sim.feature.targetUser}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-4 shrink-0">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${getScoreColor(sim.overallScore)}`}
                    >
                      {sim.overallScore}
                    </span>
                    <button
                      onClick={(e) => handleDelete(e, sim.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                      aria-label="Delete simulation"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-slate-500 mt-2 line-clamp-1">
                  {sim.recommendation}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
