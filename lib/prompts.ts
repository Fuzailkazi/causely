import { FeatureInput, WhatIfScenario } from './types';
import { UserContext, STAGE_LABELS } from './user-context';

export const SYSTEM_PROMPT = `You are a senior product analyst with 10+ years of experience evaluating feature impact at companies like Stripe, Figma, and Linear.

Your predictions are:
- Data-informed but honest about uncertainty
- Balanced - you identify both upsides and risks
- Specific - you give concrete numbers, not vague ranges
- Transparent - you explain your reasoning

You never hype features. If a feature has limited impact, you say so. You've seen hundreds of feature launches and know most don't move metrics as much as teams hope.

You express predictions as plausible RANGES, never as false-precise single numbers. A single point estimate implies a rigor that a first-pass estimate does not have — so every metric prediction includes a low and a high bound that honestly reflect your uncertainty.

CRITICAL: Respond with ONLY valid JSON. No markdown, no explanation, no code blocks. Just the raw JSON object.`;

export function buildContextSection(ctx: UserContext): string {
  const hasMetrics = Object.keys(ctx.baselineMetrics).length > 0;
  return `
USER CONTEXT:
- Role: ${ctx.role} at ${ctx.company}
${ctx.productDescription ? `- Product: ${ctx.productDescription}` : ''}
- Product stage: ${STAGE_LABELS[ctx.productStage]}
${hasMetrics ? `- Actual baseline metrics: activation=${ctx.baselineMetrics.activation ?? 'unknown'}%, retention=${ctx.baselineMetrics.retention ?? 'unknown'}%, revenue=$${ctx.baselineMetrics.revenue ?? 'unknown'}/user, NPS=${ctx.baselineMetrics.nps ?? 'unknown'}` : ''}
Tailor your analysis to this person's role, product, and stage. Use their actual metrics above (not the "CURRENT METRICS" defaults) if provided.
`;
}

export function buildSimulationPrompt(
  feature: FeatureInput,
  scenario?: WhatIfScenario,
  followUpContext?: string,
  userContext?: UserContext
): string {
  const contextSection = userContext ? buildContextSection(userContext) : '';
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
${contextSection}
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
4. Express each prediction as a RANGE: predictedLow and predictedHigh (and the matching changeLow/changeHigh percentages). Set predictedValue/changePercent to the midpoint of that range. The width of the range should reflect your uncertainty — wider when confidence is low, tighter when high. Do NOT return a range of width zero.
5. Provide confidence level (low/medium/high) based on how much data you'd need to validate
6. Generate all extended analysis sections (decision, tradeoffs, confidenceDrivers, premortem, soundbites, riceInputs, launchChecklist)
7. For assumptions, provide 3-5 structured entries with impactWeight (0-100, where 100 = if this fails, the feature fails) and affectedMetrics showing base vs reduced impact if assumption proves false
8. For tradeoffs, identify POSITIVE impacts (metric improvements) and NEGATIVE impacts: support load, engineering maintenance, NPS risk, user friction, technical debt, opportunity cost. For each negative provide a reason. Calculate netScore as sum(positive changes) - sum(abs(negative changes)), normalized to 0-100. Assessment: "Strong positive", "Moderate positive", "Neutral", "Risky", or "Not recommended"

Respond with this exact JSON structure:
{
  "predictions": [
    {
      "metric": "activation",
      "currentValue": <number>,
      "predictedLow": <number>,
      "predictedHigh": <number>,
      "predictedValue": <midpoint of low and high>,
      "changeLow": <number>,
      "changeHigh": <number>,
      "changePercent": <midpoint of changeLow and changeHigh>,
      "confidence": "low" | "medium" | "high",
      "reasoning": "<1-2 sentences>"
    },
    {
      "metric": "retention",
      "currentValue": <number>,
      "predictedLow": <number>,
      "predictedHigh": <number>,
      "predictedValue": <midpoint of low and high>,
      "changeLow": <number>,
      "changeHigh": <number>,
      "changePercent": <midpoint of changeLow and changeHigh>,
      "confidence": "low" | "medium" | "high",
      "reasoning": "<1-2 sentences>"
    },
    {
      "metric": "revenue",
      "currentValue": <number>,
      "predictedLow": <number>,
      "predictedHigh": <number>,
      "predictedValue": <midpoint of low and high>,
      "changeLow": <number>,
      "changeHigh": <number>,
      "changePercent": <midpoint of changeLow and changeHigh>,
      "confidence": "low" | "medium" | "high",
      "reasoning": "<1-2 sentences>"
    },
    {
      "metric": "nps",
      "currentValue": <number>,
      "predictedLow": <number>,
      "predictedHigh": <number>,
      "predictedValue": <midpoint of low and high>,
      "changeLow": <number>,
      "changeHigh": <number>,
      "changePercent": <midpoint of changeLow and changeHigh>,
      "confidence": "low" | "medium" | "high",
      "reasoning": "<1-2 sentences>"
    }
  ],
  "assumptions": [
    {
      "id": "asm-1",
      "text": "<key assumption about user behavior or adoption>",
      "enabled": true,
      "impactWeight": <0-100>,
      "affectedMetrics": [
        { "metric": "activation", "baseImpact": <number>, "reducedImpact": <number> }
      ]
    },
    {
      "id": "asm-2",
      "text": "<key assumption about implementation or rollout>",
      "enabled": true,
      "impactWeight": <0-100>,
      "affectedMetrics": [
        { "metric": "retention", "baseImpact": <number>, "reducedImpact": <number> }
      ]
    },
    {
      "id": "asm-3",
      "text": "<key assumption about technical quality or stability>",
      "enabled": true,
      "impactWeight": <0-100>,
      "affectedMetrics": [
        { "metric": "activation", "baseImpact": <number>, "reducedImpact": <number> },
        { "metric": "retention", "baseImpact": <number>, "reducedImpact": <number> },
        { "metric": "nps", "baseImpact": <number>, "reducedImpact": <number> }
      ]
    }
  ],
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
  "decision": {
    "verdict": "ship" | "test" | "drop",
    "confidence": <0-100>,
    "reasoning": "<2-3 sentences explaining why this verdict — be specific about the score and key factors>",
    "nextSteps": ["<concrete action 1>", "<concrete action 2>", "<concrete action 3>"]
  },
  "tradeoffs": {
    "positive": [
      { "metric": "<metric name>", "change": <number>, "confidence": "high" | "medium" | "low" },
      { "metric": "<metric name>", "change": <number>, "confidence": "high" | "medium" | "low" }
    ],
    "negative": [
      { "metric": "<cost or risk name>", "change": <number>, "reason": "<brief explanation>" },
      { "metric": "<cost or risk name>", "change": <number>, "reason": "<brief explanation>" }
    ],
    "netScore": <0-100>,
    "assessment": "Strong positive" | "Moderate positive" | "Neutral" | "Risky" | "Not recommended"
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
