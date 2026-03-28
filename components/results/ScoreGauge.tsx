'use client';

interface ScoreGaugeProps {
  score: number;
  animated?: boolean;
}

function getScoreColor(score: number): {
  textClass: string;
  stroke: string;
} {
  if (score >= 70) return { textClass: 'text-emerald-600', stroke: '#10b981' };
  if (score >= 40) return { textClass: 'text-amber-600',   stroke: '#f59e0b' };
  return             { textClass: 'text-rose-600',          stroke: '#f43f5e' };
}

function getInterpretation(score: number): { label: string; textClass: string } {
  if (score >= 70) return { label: 'Strong positive impact', textClass: 'text-emerald-600' };
  if (score >= 40) return { label: 'Moderate impact',        textClass: 'text-amber-600'  };
  return                   { label: 'Limited impact',         textClass: 'text-rose-600'   };
}

const RADIUS = 36;
const CX = 48;
const CY = 48;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS; // ≈ 226.19

export default function ScoreGauge({ score }: ScoreGaugeProps) {
  const clamped = Math.min(100, Math.max(0, score));
  const { textClass, stroke } = getScoreColor(clamped);
  const interpretation = getInterpretation(clamped);
  const offset = CIRCUMFERENCE * (1 - clamped / 100);

  return (
    <div className="flex flex-col items-center gap-1">
      {/* Score circle */}
      <div className="relative w-24 h-24">
        <svg
          viewBox="0 0 96 96"
          width={96}
          height={96}
          className="block"
        >
          {/* Background track */}
          <circle
            cx={CX}
            cy={CY}
            r={RADIUS}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth={8}
          />
          {/* Progress arc */}
          <circle
            cx={CX}
            cy={CY}
            r={RADIUS}
            fill="none"
            stroke={stroke}
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${CX} ${CY})`}
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        </svg>

        {/* Center label */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-semibold text-2xl leading-none ${textClass}`}>
            {Math.round(clamped)}
          </span>
        </div>
      </div>

      {/* "/100" */}
      <span className="text-sm text-slate-400">/100</span>

      {/* Interpretation */}
      <p className={`text-sm font-medium text-center ${interpretation.textClass}`}>
        {interpretation.label}
      </p>
    </div>
  );
}
