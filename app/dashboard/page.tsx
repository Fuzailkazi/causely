'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Clock, ChevronRight } from 'lucide-react';
import { getUserContext, STAGE_LABELS } from '@/lib/user-context';
import type { UserContext, RoadmapFeature } from '@/lib/user-context';
import { getSimulations } from '@/lib/storage';
import type { SimulationResult } from '@/lib/types';

function scoreColor(score: number) {
  if (score >= 70) return 'text-emerald-600 bg-emerald-50';
  if (score >= 40) return 'text-amber-600 bg-amber-50';
  return 'text-rose-600 bg-rose-50';
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' as const } },
};

export default function DashboardPage() {
  const router = useRouter();
  const [context, setContext] = useState<UserContext | null>(null);
  const [simulations, setSimulations] = useState<SimulationResult[]>([]);
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    const ctx = getUserContext();
    if (!ctx || !ctx.completedOnboarding) {
      router.replace('/onboarding');
      return;
    }
    setContext(ctx);

    const sims = getSimulations();
    setSimulations(sims.slice(0, 3));
  }, [router]);

  if (!context) return null;

  const pendingFeatures: RoadmapFeature[] = context.roadmapFeatures.filter(
    (f) => f.status === 'pending'
  );

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    router.push('/analyze?feature=' + encodeURIComponent(trimmed));
  }

  function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-10"
      >
        {/* Welcome section */}
        <motion.div variants={itemVariants} className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            Welcome back,{' '}
            <span className="text-indigo-600">{context.company}</span>
          </h1>
          <p className="mt-1 text-slate-500 text-base">
            {context.role}&nbsp;&middot;&nbsp;
            {STAGE_LABELS[context.productStage]}
          </p>
        </motion.div>

        {/* Feature input */}
        <motion.div variants={itemVariants}>
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl p-3 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition-all"
          >
            <Sparkles className="shrink-0 text-indigo-400 ml-1" size={20} />
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="What feature are you analyzing?"
              className="flex-1 bg-transparent text-slate-800 placeholder:text-slate-400 text-base outline-none"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="shrink-0 flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              Analyze
              <ArrowRight size={15} />
            </button>
          </form>
        </motion.div>

        {/* Roadmap quick-picks */}
        {pendingFeatures.length > 0 && (
          <motion.section variants={itemVariants}>
            <h2 className="text-lg font-semibold text-slate-800 mb-4">
              From your roadmap
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {pendingFeatures.map((feature) => (
                <motion.button
                  key={feature.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() =>
                    router.push(
                      '/analyze?feature=' + encodeURIComponent(feature.name)
                    )
                  }
                  className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-md transition-all group cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-medium text-slate-800 text-sm leading-snug group-hover:text-indigo-600 transition-colors">
                      {feature.name}
                    </h3>
                    <ChevronRight
                      size={15}
                      className="shrink-0 text-slate-300 group-hover:text-indigo-400 transition-colors mt-0.5"
                    />
                  </div>
                  {feature.description && (
                    <p className="mt-1.5 text-xs text-slate-500 line-clamp-2">
                      {feature.description}
                    </p>
                  )}
                  <span className="inline-block mt-3 text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                    pending
                  </span>
                </motion.button>
              ))}
            </div>
          </motion.section>
        )}

        {/* Recent simulations */}
        <motion.section variants={itemVariants}>
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            Recent analyses
          </h2>

          {simulations.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
              <Clock className="mx-auto text-slate-300 mb-3" size={32} />
              <p className="text-slate-500 text-sm">
                No analyses yet. Run your first simulation above.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {simulations.map((sim) => (
                <motion.button
                  key={sim.id}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => router.push('/results/' + sim.id)}
                  className="w-full text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-md transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-medium text-slate-800 text-sm truncate group-hover:text-indigo-600 transition-colors">
                        {sim.feature.name}
                      </h3>
                      {sim.feature.description && (
                        <p className="mt-0.5 text-xs text-slate-500 truncate">
                          {sim.feature.description}
                        </p>
                      )}
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <Clock size={11} className="text-slate-400" />
                        <span className="text-xs text-slate-400">
                          {formatDate(sim.createdAt)}
                        </span>
                      </div>
                    </div>
                    <div className="shrink-0 flex items-center gap-3">
                      <span
                        className={`text-sm font-semibold px-2.5 py-1 rounded-lg ${scoreColor(sim.overallScore)}`}
                      >
                        {sim.overallScore}
                      </span>
                      <ChevronRight
                        size={16}
                        className="text-slate-300 group-hover:text-indigo-400 transition-colors"
                      />
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          )}

          <div className="mt-4 text-right">
            <Link
              href="/history"
              className="inline-flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
            >
              View all history
              <ArrowRight size={14} />
            </Link>
          </div>
        </motion.section>
      </motion.div>
    </div>
  );
}
