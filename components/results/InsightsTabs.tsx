'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface InsightsTabsProps {
  assumptions: string[];
  risks: string[];
  recommendation: string;
}

type TabId = 'recommendation' | 'assumptions' | 'risks';

const TABS: { id: TabId; label: string }[] = [
  { id: 'recommendation', label: 'Recommendation' },
  { id: 'assumptions',    label: 'Assumptions'    },
  { id: 'risks',          label: 'Risks'          },
];

export default function InsightsTabs({
  assumptions,
  risks,
  recommendation,
}: InsightsTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>('recommendation');

  return (
    <div>
      {/* Tab bar */}
      <div className="flex border-b border-slate-200 mb-4">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm font-medium transition-colors relative ${
                isActive
                  ? 'text-indigo-600'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.label}
              {isActive && (
                <motion.span
                  layoutId="tab-indicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          {activeTab === 'recommendation' && (
            <p className="text-sm text-slate-700 leading-relaxed">{recommendation}</p>
          )}

          {activeTab === 'assumptions' && (
            <ul className="space-y-2">
              {assumptions.map((assumption) => (
                <li key={assumption} className="flex gap-2 text-sm text-slate-700">
                  <span className="text-indigo-400 mt-0.5 shrink-0">ℹ</span>
                  <span>{assumption}</span>
                </li>
              ))}
            </ul>
          )}

          {activeTab === 'risks' && (
            <ul className="space-y-2">
              {risks.map((risk) => (
                <li key={risk} className="flex gap-2 text-sm text-rose-600">
                  <span className="text-amber-400 mt-0.5 shrink-0">⚠</span>
                  <span>{risk}</span>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
