export interface FeatureInput {
  name: string;
  description: string;
  targetUser: string;
  currentMetrics?: {
    activation?: number;
    retention?: number;
    revenue?: number;
    nps?: number;
  };
  userBase?: number;
}

export interface ImpactPrediction {
  metric: 'activation' | 'retention' | 'revenue' | 'nps';
  currentValue: number;
  /** Midpoint of the predicted range. Kept for exports, comparison and assumption recalculation. */
  predictedValue: number;
  /** Midpoint change vs currentValue, in percent. */
  changePercent: number;
  /** Low/high bounds of the predicted value. Optional for backward-compat with older stored results. */
  predictedLow?: number;
  predictedHigh?: number;
  /** Low/high bounds of the percent change vs currentValue. Optional for backward-compat. */
  changeLow?: number;
  changeHigh?: number;
  confidence: 'low' | 'medium' | 'high';
  reasoning: string;
}

export interface SimilarFeature {
  name: string;
  company: string;
  outcome: string;
}

export interface ConfidenceDrivers {
  similarFeatures: SimilarFeature[];
  dataQuality: number;      // 0-100, derived server-side from how many real baseline metrics the user supplied
  dataQualityNote?: string; // explains how dataQuality was capped (e.g. metrics skipped → estimated defaults)
  audienceClarity: number;  // 0-100
  complexityScore: number;  // 0-100 (higher = more complex)
}

export interface PreMortemItem {
  failure: string;
  likelihood: number;  // 0-100
  mitigation: string;
}

export interface Soundbites {
  ceo: string;
  engineering: string;
  design: string;
}

export interface RiceInputs {
  reach: number;      // 0-100 (normalised)
  impact: number;     // 0-100
  confidence: number; // 0-100
}

export interface LaunchChecklistPhase {
  phase: string;
  tasks: string[];
}

export interface ComparisonVerdict {
  winner: 'A' | 'B' | 'tie';
  scoreDifference: number;
  winningMetrics: {
    A: string[];
    B: string[];
  };
  recommendation: string;
  caveats: string[];
}

export interface ComparisonState {
  mode: 'single' | 'comparison';
  featureA: SimulationResult | null;
  featureB: SimulationResult | null;
  verdict: ComparisonVerdict | null;
  isLoadingB: boolean;
}

export interface TradeoffItem {
  metric: string;
  change: number;
  confidence?: 'high' | 'medium' | 'low';
  reason?: string;
}

export interface Tradeoffs {
  positive: TradeoffItem[];
  negative: TradeoffItem[];
  netScore: number;
  assessment: string;
}

export interface Decision {
  verdict: 'ship' | 'test' | 'drop';
  confidence: number; // 0-100
  reasoning: string;
  nextSteps: string[];
}

export interface Assumption {
  id: string;
  text: string;
  enabled: boolean;
  impactWeight: number; // 0-100, how critical is this assumption
  affectedMetrics: {
    metric: 'activation' | 'retention' | 'revenue' | 'nps';
    baseImpact: number;
    reducedImpact: number; // impact if assumption is false
  }[];
}

export interface SimulationResult {
  id: string;
  feature: FeatureInput;
  predictions: ImpactPrediction[];
  assumptions: Assumption[];
  assumptionTexts?: string[]; // backward compat for old localStorage entries
  risks: string[];
  overallScore: number;
  recommendation: string;
  createdAt: string;
  // Extended analysis fields
  decision?: Decision;
  tradeoffs?: Tradeoffs;
  confidenceDrivers?: ConfidenceDrivers;
  premortem?: PreMortemItem[];
  soundbites?: Soundbites;
  riceInputs?: RiceInputs;
  launchChecklist?: LaunchChecklistPhase[];
}

export interface WhatIfScenario {
  adoptionRate: number;
  implementationQuality: number;
  marketCondition: 'pessimistic' | 'neutral' | 'optimistic';
}

export interface AIResponse {
  predictions: ImpactPrediction[];
  assumptions: Assumption[];
  risks: string[];
  overallScore: number;
  recommendation: string;
  decision?: Decision;
  tradeoffs?: Tradeoffs;
  confidenceDrivers?: ConfidenceDrivers;
  premortem?: PreMortemItem[];
  soundbites?: Soundbites;
  riceInputs?: RiceInputs;
  launchChecklist?: LaunchChecklistPhase[];
}

export type MetricType = 'activation' | 'retention' | 'revenue' | 'nps';

export const METRIC_CONFIG: Record<MetricType, { label: string; unit: string; icon: string }> = {
  activation: { label: 'Activation Rate', unit: '%', icon: '🚀' },
  retention: { label: 'Retention Rate', unit: '%', icon: '🔄' },
  revenue: { label: 'Revenue/User', unit: '$', icon: '💰' },
  nps: { label: 'NPS Score', unit: '', icon: '⭐' }
};
