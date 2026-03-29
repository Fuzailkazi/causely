import { NextRequest, NextResponse } from 'next/server';
import { callAIJSON } from '@/lib/ai-provider';
import { SimulationResult, ComparisonVerdict } from '@/lib/types';

export const runtime = 'nodejs';

const COMPARISON_SYSTEM_PROMPT = `You are a senior product strategist helping a PM decide which feature to build first.
Compare two features objectively based on impact scores, metric predictions, and risks.
Respond with ONLY valid JSON. No markdown, no explanation.`;

function buildComparisonPrompt(featureA: SimulationResult, featureB: SimulationResult): string {
  return `Compare these two product features and decide which to build first.

Feature A: ${JSON.stringify({
    name: featureA.feature.name,
    description: featureA.feature.description,
    score: featureA.overallScore,
    predictions: featureA.predictions.map(p => ({ metric: p.metric, change: p.changePercent, confidence: p.confidence })),
    risks: featureA.risks,
  })}

Feature B: ${JSON.stringify({
    name: featureB.feature.name,
    description: featureB.feature.description,
    score: featureB.overallScore,
    predictions: featureB.predictions.map(p => ({ metric: p.metric, change: p.changePercent, confidence: p.confidence })),
    risks: featureB.risks,
  })}

Respond with this exact JSON:
{
  "winner": "A" | "B" | "tie",
  "scoreDifference": <number>,
  "winningMetrics": {
    "A": ["<metric that A wins>"],
    "B": ["<metric that B wins>"]
  },
  "recommendation": "<2-3 sentence recommendation explaining the decision>",
  "caveats": ["<caveat 1>", "<caveat 2>", "<caveat 3>"]
}`;
}

function fallbackVerdict(featureA: SimulationResult, featureB: SimulationResult): ComparisonVerdict {
  const scoreA = featureA.overallScore;
  const scoreB = featureB.overallScore;

  const winningA = featureA.predictions
    .filter(p => {
      const match = featureB.predictions.find(q => q.metric === p.metric);
      return match ? p.changePercent > match.changePercent : false;
    })
    .map(p => p.metric);

  const winningB = featureB.predictions
    .filter(p => {
      const match = featureA.predictions.find(q => q.metric === p.metric);
      return match ? p.changePercent > match.changePercent : false;
    })
    .map(p => p.metric);

  const winner: 'A' | 'B' | 'tie' = scoreA > scoreB ? 'A' : scoreB > scoreA ? 'B' : 'tie';

  return {
    winner,
    scoreDifference: Math.abs(scoreA - scoreB),
    winningMetrics: { A: winningA, B: winningB },
    recommendation:
      winner === 'A'
        ? `Build "${featureA.feature.name}" first — it scores ${scoreA - scoreB} points higher overall and wins on more metrics.`
        : winner === 'B'
          ? `Build "${featureB.feature.name}" first — it scores ${scoreB - scoreA} points higher overall and wins on more metrics.`
          : 'Both features have similar predicted impact. Consider engineering effort and strategic fit.',
    caveats: ['Validate predictions with user research', 'Consider team capacity and current sprint goals'],
  };
}

export async function POST(request: NextRequest) {
  try {
    const { featureA, featureB } = (await request.json()) as {
      featureA: SimulationResult;
      featureB: SimulationResult;
    };

    if (!featureA || !featureB) {
      return NextResponse.json({ error: 'Both features are required' }, { status: 400 });
    }

    let verdict: ComparisonVerdict;

    try {
      verdict = await callAIJSON<ComparisonVerdict>(
        COMPARISON_SYSTEM_PROMPT,
        buildComparisonPrompt(featureA, featureB)
      );
    } catch {
      verdict = fallbackVerdict(featureA, featureB);
    }

    return NextResponse.json({ verdict });
  } catch (error) {
    console.error('[Compare] Error:', error);
    return NextResponse.json({ error: 'Failed to compare features' }, { status: 500 });
  }
}
