import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { FeatureInput, WhatIfScenario, SimulationResult, Tradeoffs, Decision, ImpactPrediction } from '@/lib/types';
import { callAI, getCurrentProvider, getCurrentModel } from '@/lib/ai-provider';
import { SYSTEM_PROMPT, buildSimulationPrompt } from '@/lib/prompts';
import { UserContext } from '@/lib/user-context';

function generateDefaultDecision(
  overallScore: number,
  predictions: ImpactPrediction[],
  risks: string[]
): Decision {
  const avgChange = predictions.reduce((sum, p) => sum + p.changePercent, 0) / predictions.length;
  const hasHighRisks = risks.length > 2;

  let verdict: 'ship' | 'test' | 'drop';
  let reasoning: string;
  let nextSteps: string[];

  if (overallScore >= 70 && !hasHighRisks) {
    verdict = 'ship';
    reasoning = `With a confidence score of ${overallScore} and strong predicted improvements across key metrics, this feature is ready for launch. The benefits clearly outweigh the identified risks.`;
    nextSteps = [
      'Define success metrics and set up tracking',
      'Create rollout plan with 10% initial deployment',
      'Brief support team and prepare FAQ documentation',
    ];
  } else if (overallScore >= 40 || (overallScore >= 30 && avgChange > 10)) {
    verdict = 'test';
    reasoning = `The ${overallScore}% confidence score suggests some uncertainty. An A/B test with a subset of users will help validate assumptions before full rollout.`;
    nextSteps = [
      'Design A/B test with clear success criteria',
      'Define minimum sample size for statistical significance',
      'Set up monitoring for key metrics and guardrails',
    ];
  } else {
    verdict = 'drop';
    reasoning = `With a confidence score of only ${overallScore}% and limited expected impact, this feature is not recommended. Consider pivoting to address the core user problem differently.`;
    nextSteps = [
      'Conduct user research to better understand the problem',
      'Explore alternative solutions with higher expected impact',
      'Consider if resources would be better spent elsewhere',
    ];
  }

  return { verdict, confidence: overallScore, reasoning, nextSteps };
}

/**
 * Derives an honest "input data quality" score from how many real baseline
 * metrics the user actually supplied (via onboarding context or the feature
 * form). When metrics are skipped, the analysis falls back to industry-estimate
 * defaults, so the score is capped and the reason is surfaced to the user.
 */
function deriveDataQuality(
  feature: FeatureInput,
  userContext?: UserContext
): { dataQuality: number; dataQualityNote: string } {
  const METRIC_KEYS: Array<keyof NonNullable<FeatureInput['currentMetrics']>> = [
    'activation',
    'retention',
    'revenue',
    'nps',
  ];

  const isProvided = (v: unknown): boolean => typeof v === 'number' && !Number.isNaN(v);

  const providedCount = METRIC_KEYS.filter(
    (k) =>
      isProvided(userContext?.baselineMetrics?.[k]) ||
      isProvided(feature.currentMetrics?.[k])
  ).length;

  // Deterministic cap by how much real data backs the estimate.
  const capByCount: Record<number, number> = { 0: 25, 1: 45, 2: 60, 3: 75, 4: 90 };
  const dataQuality = capByCount[providedCount];

  const note =
    providedCount === 4
      ? 'All 4 baseline metrics provided — score reflects real inputs.'
      : providedCount === 0
        ? 'No baseline metrics provided — capped low; analysis uses industry-estimate defaults.'
        : `Only ${providedCount} of 4 baseline metrics provided — capped; the rest use industry-estimate defaults.`;

  return { dataQuality, dataQualityNote: note };
}

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { feature, scenario, followUpContext, userContext } = body as {
      feature: FeatureInput;
      scenario?: WhatIfScenario;
      followUpContext?: string;
      userContext?: UserContext;
    };

    // Validation
    if (!feature?.name?.trim()) {
      return NextResponse.json(
        { error: 'Feature name is required' },
        { status: 400 }
      );
    }

    if (!feature?.description?.trim()) {
      return NextResponse.json(
        { error: 'Feature description is required' },
        { status: 400 }
      );
    }

    // Build prompt and call AI
    const userPrompt = buildSimulationPrompt(feature, scenario, followUpContext, userContext);

    const aiResponse = await callAI(SYSTEM_PROMPT, userPrompt);

    // Default tradeoffs if AI didn't return them
    const defaultTradeoffs: Tradeoffs = {
      positive: aiResponse.predictions
        .filter(p => p.changePercent > 0)
        .map(p => ({ metric: p.metric, change: p.changePercent, confidence: p.confidence })),
      negative: aiResponse.predictions
        .filter(p => p.changePercent < 0)
        .map(p => ({ metric: p.metric, change: p.changePercent })),
      netScore: aiResponse.overallScore,
      assessment: aiResponse.overallScore >= 70 ? 'Strong positive'
        : aiResponse.overallScore >= 50 ? 'Moderate positive'
        : 'Neutral',
    };

    // Override the model's self-reported data quality with a deterministic score
    // grounded in what the user actually provided.
    const { dataQuality, dataQualityNote } = deriveDataQuality(feature, userContext);
    const confidenceDrivers = aiResponse.confidenceDrivers
      ? { ...aiResponse.confidenceDrivers, dataQuality, dataQualityNote }
      : undefined;

    // Construct result
    const result: SimulationResult = {
      id: uuidv4(),
      feature,
      predictions: aiResponse.predictions,
      assumptions: aiResponse.assumptions,
      assumptionTexts: aiResponse.assumptions?.map(a => a.text),
      risks: aiResponse.risks,
      overallScore: aiResponse.overallScore,
      recommendation: aiResponse.recommendation,
      createdAt: new Date().toISOString(),
      decision: aiResponse.decision ?? generateDefaultDecision(
        aiResponse.overallScore,
        aiResponse.predictions,
        aiResponse.risks
      ),
      tradeoffs: aiResponse.tradeoffs ?? defaultTradeoffs,
      confidenceDrivers,
      premortem: aiResponse.premortem,
      soundbites: aiResponse.soundbites,
      riceInputs: aiResponse.riceInputs,
      launchChecklist: aiResponse.launchChecklist,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('[Simulate] Error:', error);

    const message = error instanceof Error ? error.message : 'Unknown error';

    return NextResponse.json(
      { error: `Simulation failed: ${message}` },
      { status: 500 }
    );
  }
}

// Health check endpoint
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    provider: getCurrentProvider(),
    model: getCurrentModel(),
    timestamp: new Date().toISOString()
  });
}
