import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { FeatureInput, WhatIfScenario, SimulationResult } from '@/lib/types';
import { callAI, getCurrentProvider, getCurrentModel } from '@/lib/ai-provider';
import { SYSTEM_PROMPT, buildSimulationPrompt } from '@/lib/prompts';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { feature, scenario, followUpContext } = body as {
      feature: FeatureInput;
      scenario?: WhatIfScenario;
      followUpContext?: string;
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
    const userPrompt = buildSimulationPrompt(feature, scenario, followUpContext);

    const aiResponse = await callAI(SYSTEM_PROMPT, userPrompt);

    // Construct result
    const result: SimulationResult = {
      id: uuidv4(),
      feature,
      predictions: aiResponse.predictions,
      assumptions: aiResponse.assumptions,
      risks: aiResponse.risks,
      overallScore: aiResponse.overallScore,
      recommendation: aiResponse.recommendation,
      createdAt: new Date().toISOString(),
      confidenceDrivers: aiResponse.confidenceDrivers,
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
