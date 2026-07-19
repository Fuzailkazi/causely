'use client';

import { motion } from 'framer-motion';
import type { ConfidenceDrivers } from '@/lib/types';

interface Props {
  drivers: ConfidenceDrivers;
}

function getBarColor(value: number): string {
  if (value >= 70) return 'bg-indigo-600';
  if (value >= 40) return 'bg-amber-400';
  return 'bg-rose-500';
}

const driverConfig = (drivers: ConfidenceDrivers) => [
  {
    label: 'Input data quality',
    value: drivers.dataQuality,
    displayValue: drivers.dataQuality,
    note: drivers.dataQualityNote,
  },
  {
    label: 'Audience clarity',
    value: drivers.audienceClarity,
    displayValue: drivers.audienceClarity,
    note: undefined,
  },
  {
    label: 'Complexity',
    sublabel: 'lower = better',
    value: drivers.complexityScore,
    displayValue: 100 - drivers.complexityScore,
    note: undefined,
  },
];

export function ConfidenceDriversSection({ drivers }: Props) {
  const bars = driverConfig(drivers);

  return (
    <div className="space-y-6">
      {/* Similar Features */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
          Similar Features
        </h3>
        <p className="text-[11px] leading-relaxed text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5 mb-3">
          AI-generated illustrative analogs — not verified case studies. Confirm any
          claim before citing it.
        </p>
        <div className="space-y-2">
          {drivers.similarFeatures.map((feature, index) => (
            <motion.div
              key={`${feature.company}-${feature.name}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut', delay: index * 0.1 }}
              className="rounded-lg border border-slate-200 bg-white px-4 py-3"
            >
              <p className="font-semibold text-slate-900 text-sm leading-tight">
                {feature.name}
              </p>
              <p className="text-xs text-indigo-600 mt-0.5">{feature.company}</p>
              <p
                className="text-sm text-slate-500 mt-1 truncate"
                title={feature.outcome}
              >
                {feature.outcome}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Driver Bars */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-3">
          Confidence Drivers
        </h3>
        <div className="space-y-4">
          {bars.map((bar, index) => {
            const fillColor = getBarColor(bar.displayValue);
            const widthPercent = `${bar.displayValue}%`;

            return (
              <div key={bar.label}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-slate-500">
                    {bar.label}
                    {bar.sublabel && (
                      <span className="ml-1 text-slate-400">({bar.sublabel})</span>
                    )}
                  </span>
                  <span className="text-xs font-medium text-slate-700">
                    {bar.displayValue}%
                  </span>
                </div>
                <div className="relative h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${fillColor}`}
                    initial={{ width: '0%' }}
                    animate={{ width: widthPercent }}
                    transition={{
                      duration: 0.8,
                      ease: 'easeOut',
                      delay: index * 0.1,
                    }}
                  />
                </div>
                {bar.note && (
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{bar.note}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
