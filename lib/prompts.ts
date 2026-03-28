import { FeatureInput, WhatIfScenario } from './types';

export const SYSTEM_PROMPT = `You are a senior product analyst with 10+ years of experience evaluating feature impact at companies like Stripe, Figma, and Linear.

Your predictions are:
- Data-informed but honest about uncertainty
- Balanced - you identify both upsides and risks
- Specific - you give concrete numbers, not vague ranges
- Transparent - you explain your reasoning

You never hype features. If a feature has limited impact, you say so. You've seen hundreds of feature launches and know most don't move metrics as much as teams hope.

CRITICAL: Respond with ONLY valid JSON. No markdown, no explanation, no code blocks. Just the raw JSON object.`;

export function buildSimulationPrompt(
  feature: FeatureInput,
  scenario?: WhatIfScenario,
  followUpContext?: string
): string {
  const scenarioContext = scenario ? `
SCENARIO ADJUSTMENTS:
- Expected adoption rate: ${scenario.adoptionRate}%
- Implementation quality: ${scenario.implementationQuality}/100
- Market conditions: ${scenario.marketCondition}
` : '';

  const followUpSection = followUpContext ? `
FOLLOW-UP QUESTION FROM USER: ${followUpContext}
Specifically address this question in your recommendation and reasoning.
` : '';

  return `Analyze this feature and predict its impact on key metrics.

FEATURE:
- Name: ${feature.name}
- Description: ${feature.description}
- Target Users: ${feature.targetUser}
${feature.userBase ? `- User Base: ${feature.userBase.toLocaleString()} users` : ''}

CURRENT METRICS:
- Activation: ${feature.currentMetrics?.activation ?? 'Unknown (assume ~40%)'}%
- Retention: ${feature.currentMetrics?.retention ?? 'Unknown (assume ~30%)'}%
- Revenue/User: $${feature.currentMetrics?.revenue ?? 'Unknown (assume ~$10)'}
- NPS: ${feature.currentMetrics?.nps ?? 'Unknown (assume ~25)'}
${scenarioContext}${followUpSection}
INSTRUCTIONS:
1. Predict impact on each metric (activation, retention, revenue, nps)
2. Be REALISTIC - most features have modest impact
3. Some metrics may DECREASE (tradeoffs are real)
4. Provide confidence level (low/medium/high) based on how much data you'd need to validate
5. Generate all extended analysis sections (confidenceDrivers, premortem, soundbites, riceInputs, launchChecklist)

Respond with this exact JSON structure:
{
  "predictions": [
    {
      "metric": "activation",
      "currentValue": <number>,
      "predictedValue": <number>,
      "changePercent": <number>,
      "confidence": "low" | "medium" | "high",
      "reasoning": "<1-2 sentences>"
    },
    {
      "metric": "retention",
      "currentValue": <number>,
      "predictedValue": <number>,
      "changePercent": <number>,
      "confidence": "low" | "medium" | "high",
      "reasoning": "<1-2 sentences>"
    },
    {
      "metric": "revenue",
      "currentValue": <number>,
      "predictedValue": <number>,
      "changePercent": <number>,
      "confidence": "low" | "medium" | "high",
      "reasoning": "<1-2 sentences>"
    },
    {
      "metric": "nps",
      "currentValue": <number>,
      "predictedValue": <number>,
      "changePercent": <number>,
      "confidence": "low" | "medium" | "high",
      "reasoning": "<1-2 sentences>"
    }
  ],
  "assumptions": ["<assumption 1>", "<assumption 2>", "<assumption 3>"],
  "risks": ["<risk 1>", "<risk 2>"],
  "overallScore": <0-100>,
  "recommendation": "<2-3 sentence recommendation>",
  "confidenceDrivers": {
    "similarFeatures": [
      { "name": "<real feature name>", "company": "<company>", "outcome": "<what happened, 1 sentence>" },
      { "name": "<real feature name>", "company": "<company>", "outcome": "<what happened, 1 sentence>" },
      { "name": "<real feature name>", "company": "<company>", "outcome": "<what happened, 1 sentence>" }
    ],
    "dataQuality": <0-100>,
    "audienceClarity": <0-100>,
    "complexityScore": <0-100>
  },
  "premortem": [
    { "failure": "<specific failure mode>", "likelihood": <0-100>, "mitigation": "<concrete mitigation step>" },
    { "failure": "<specific failure mode>", "likelihood": <0-100>, "mitigation": "<concrete mitigation step>" },
    { "failure": "<specific failure mode>", "likelihood": <0-100>, "mitigation": "<concrete mitigation step>" }
  ],
  "soundbites": {
    "ceo": "<30-second pitch for CEO, business value focus, 2-3 sentences>",
    "engineering": "<technical considerations for engineering lead, architecture/complexity/risks, 2-3 sentences>",
    "design": "<UX principles and user experience considerations for design lead, 2-3 sentences>"
  },
  "riceInputs": {
    "reach": <0-100>,
    "impact": <0-100>,
    "confidence": <0-100>
  },
  "launchChecklist": [
    {
      "phase": "Pre-launch",
      "tasks": ["<task 1>", "<task 2>", "<task 3>", "<task 4>"]
    },
    {
      "phase": "Launch day",
      "tasks": ["<task 1>", "<task 2>", "<task 3>"]
    },
    {
      "phase": "Week 1",
      "tasks": ["<task 1>", "<task 2>", "<task 3>"]
    }
  ]
}`;
}
