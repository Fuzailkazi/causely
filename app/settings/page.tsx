'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { X, Plus } from 'lucide-react';
import { toast } from 'sonner';
import {
  getUserContext,
  saveUserContext,
  clearUserContext,
  UserContext,
  RoadmapFeature,
  ROLE_OPTIONS,
  STAGE_LABELS,
  ProductStage,
} from '@/lib/user-context';

const STATUS_BADGE: Record<RoadmapFeature['status'], string> = {
  pending: 'bg-slate-100 text-slate-600',
  simulated: 'bg-indigo-100 text-indigo-700',
  shipped: 'bg-emerald-100 text-emerald-700',
  dropped: 'bg-rose-100 text-rose-700',
};

const STATUS_LABELS: Record<RoadmapFeature['status'], string> = {
  pending: 'Pending',
  simulated: 'Simulated',
  shipped: 'Shipped',
  dropped: 'Dropped',
};

const EMPTY_METRICS = { activation: undefined, retention: undefined, revenue: undefined, nps: undefined };

export default function SettingsPage() {
  const router = useRouter();

  // Local state
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [productStage, setProductStage] = useState<ProductStage>('idea');
  const [activation, setActivation] = useState('');
  const [retention, setRetention] = useState('');
  const [revenue, setRevenue] = useState('');
  const [nps, setNps] = useState('');
  const [features, setFeatures] = useState<RoadmapFeature[]>([]);
  const [newFeatureName, setNewFeatureName] = useState('');
  const [newFeatureDesc, setNewFeatureDesc] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [originalContext, setOriginalContext] = useState<UserContext | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    const ctx = getUserContext();
    if (ctx) {
      setOriginalContext(ctx);
      setRole(ctx.role ?? '');
      setCompany(ctx.company ?? '');
      setProductStage(ctx.productStage ?? 'idea');
      setActivation(ctx.baselineMetrics?.activation != null ? String(ctx.baselineMetrics.activation) : '');
      setRetention(ctx.baselineMetrics?.retention != null ? String(ctx.baselineMetrics.retention) : '');
      setRevenue(ctx.baselineMetrics?.revenue != null ? String(ctx.baselineMetrics.revenue) : '');
      setNps(ctx.baselineMetrics?.nps != null ? String(ctx.baselineMetrics.nps) : '');
      setFeatures(ctx.roadmapFeatures ?? []);
    }
    setLoaded(true);
  }, []);

  function handleAddFeature() {
    const name = newFeatureName.trim();
    if (!name) return;
    const feature: RoadmapFeature = {
      id: Math.random().toString(36).slice(2),
      name,
      description: newFeatureDesc.trim(),
      status: 'pending',
    };
    setFeatures(prev => [...prev, feature]);
    setNewFeatureName('');
    setNewFeatureDesc('');
  }

  function handleDeleteFeature(id: string) {
    setFeatures(prev => prev.filter(f => f.id !== id));
  }

  function handleSave() {
    const base = originalContext;
    const updated: UserContext = {
      role,
      company,
      productStage,
      baselineMetrics: {
        ...(activation !== '' ? { activation: parseFloat(activation) } : {}),
        ...(retention !== '' ? { retention: parseFloat(retention) } : {}),
        ...(revenue !== '' ? { revenue: parseFloat(revenue) } : {}),
        ...(nps !== '' ? { nps: parseFloat(nps) } : {}),
      },
      roadmapFeatures: features,
      completedOnboarding: base?.completedOnboarding ?? true,
      createdAt: base?.createdAt ?? new Date().toISOString(),
    };
    saveUserContext(updated);
    setOriginalContext(updated);
    toast.success('Settings saved!');
  }

  function handleReset() {
    if (confirm('Are you sure you want to reset all data? This cannot be undone.')) {
      clearUserContext();
      router.replace('/onboarding');
    }
  }

  if (!loaded) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-32" />
          <div className="h-48 bg-slate-100 rounded-xl" />
          <div className="h-48 bg-slate-100 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <motion.h1
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-slate-900 mb-6"
      >
        Settings
      </motion.h1>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col gap-6"
      >
        {/* Profile Section */}
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Profile</h2>

          {/* Role chips */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-slate-700 mb-2">Your role</label>
            <div className="flex flex-wrap gap-2">
              {ROLE_OPTIONS.map(option => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setRole(option)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                    role === option
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-600 border-slate-300 hover:border-indigo-400 hover:text-indigo-600'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          {/* Company name */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor="company">
              Company name
            </label>
            <input
              id="company"
              type="text"
              value={company}
              onChange={e => setCompany(e.target.value)}
              placeholder="Acme Inc."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* Product stage grid */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Product stage</label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.entries(STAGE_LABELS) as [ProductStage, string][]).map(([stage, label]) => (
                <button
                  key={stage}
                  type="button"
                  onClick={() => setProductStage(stage)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium border transition-colors text-left ${
                    productStage === stage
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-600 border-slate-300 hover:border-indigo-400 hover:text-indigo-600'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Baseline Metrics Section */}
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Baseline Metrics</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor="activation">
                Activation rate (%)
              </label>
              <input
                id="activation"
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={activation}
                onChange={e => setActivation(e.target.value)}
                placeholder="e.g. 40"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor="retention">
                Retention rate (%)
              </label>
              <input
                id="retention"
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={retention}
                onChange={e => setRetention(e.target.value)}
                placeholder="e.g. 65"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor="revenue">
                Revenue per user ($)
              </label>
              <input
                id="revenue"
                type="number"
                min="0"
                step="0.01"
                value={revenue}
                onChange={e => setRevenue(e.target.value)}
                placeholder="e.g. 29"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor="nps">
                NPS score
              </label>
              <input
                id="nps"
                type="number"
                min="-100"
                max="100"
                step="1"
                value={nps}
                onChange={e => setNps(e.target.value)}
                placeholder="e.g. 42"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Roadmap Features Section */}
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Roadmap Features</h2>

          {/* Existing features list */}
          {features.length > 0 ? (
            <ul className="mb-5 space-y-2">
              {features.map(feature => (
                <motion.li
                  key={feature.id}
                  layout
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`shrink-0 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[feature.status]}`}
                    >
                      {STATUS_LABELS[feature.status]}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{feature.name}</p>
                      {feature.description && (
                        <p className="text-xs text-slate-500 truncate">{feature.description}</p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteFeature(feature.id)}
                    className="shrink-0 text-slate-400 hover:text-rose-500 transition-colors"
                    aria-label={`Remove ${feature.name}`}
                  >
                    <X size={16} />
                  </button>
                </motion.li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400 mb-5">No roadmap features yet.</p>
          )}

          {/* Add new feature form */}
          <div className="border-t border-slate-100 pt-4">
            <p className="text-sm font-medium text-slate-700 mb-2">Add a feature</p>
            <div className="flex flex-col gap-2">
              <input
                type="text"
                value={newFeatureName}
                onChange={e => setNewFeatureName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddFeature()}
                placeholder="Feature name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <input
                type="text"
                value={newFeatureDesc}
                onChange={e => setNewFeatureDesc(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddFeature()}
                placeholder="Short description (optional)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={handleAddFeature}
                disabled={!newFeatureName.trim()}
                className="flex items-center gap-1.5 self-start rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Plus size={15} />
                Add
              </button>
            </div>
          </div>
        </div>

        {/* Save button */}
        <button
          type="button"
          onClick={handleSave}
          className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700 active:scale-[0.99] transition-all"
        >
          Save changes
        </button>

        {/* Danger zone */}
        <div className="rounded-xl border border-rose-200 p-5">
          <h3 className="text-sm font-semibold text-rose-700 mb-1">Danger zone</h3>
          <p className="text-xs text-slate-500 mb-3">
            This will permanently delete all your data and return you to the onboarding flow.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-rose-400 px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
          >
            Reset all data
          </button>
        </div>
      </motion.div>
    </div>
  );
}
