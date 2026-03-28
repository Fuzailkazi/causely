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
  predictedValue: number;
  changePercent: number;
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
  dataQuality: number;      // 0-100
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

export interface SimulationResult {
  id: string;
  feature: FeatureInput;
  predictions: ImpactPrediction[];
  assumptions: string[];
  risks: string[];
  overallScore: number;
  recommendation: string;
  createdAt: string;
  // Extended analysis fields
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
  assumptions: string[];
  risks: string[];
  overallScore: number;
  recommendation: string;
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
