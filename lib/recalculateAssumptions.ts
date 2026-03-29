import { Assumption, ImpactPrediction } from './types';

export interface RecalculatedResult {
  predictions: ImpactPrediction[];
  confidence: number;
  disabledCount: number;
}

export function recalculatePredictions(
  basePredictions: ImpactPrediction[],
  baseConfidence: number,
  assumptions: Assumption[]
): RecalculatedResult {
  const disabledAssumptions = assumptions.filter(a => !a.enabled);

  if (disabledAssumptions.length === 0) {
    return {
      predictions: basePredictions,
      confidence: baseConfidence,
      disabledCount: 0,
    };
  }

  // Deep clone predictions
  const adjustedPredictions: ImpactPrediction[] = basePredictions.map(p => ({ ...p }));

  // Apply reductions for each disabled assumption
  for (const assumption of disabledAssumptions) {
    for (const effect of assumption.affectedMetrics) {
      const prediction = adjustedPredictions.find(
        p => p.metric.toLowerCase() === effect.metric.toLowerCase()
      );

      if (prediction && effect.baseImpact !== 0) {
        // Scale changePercent by the reduction ratio
        const reductionRatio = effect.reducedImpact / effect.baseImpact;
        prediction.changePercent = Math.round(prediction.changePercent * reductionRatio);

        // Recalculate predictedValue from currentValue (both are numbers)
        const newPredicted = prediction.currentValue * (1 + prediction.changePercent / 100);
        prediction.predictedValue = Math.round(newPredicted * 10) / 10;

        // Downgrade confidence
        if (prediction.confidence === 'high') {
          prediction.confidence = 'medium';
        } else if (prediction.confidence === 'medium') {
          prediction.confidence = 'low';
        }
      }
    }
  }

  // Confidence penalty: each disabled assumption docks up to 15 points weighted by impactWeight
  const confidencePenalty = disabledAssumptions.reduce(
    (sum, a) => sum + (a.impactWeight / 100) * 15,
    0
  );

  const adjustedConfidence = Math.max(20, Math.round(baseConfidence - confidencePenalty));

  return {
    predictions: adjustedPredictions,
    confidence: adjustedConfidence,
    disabledCount: disabledAssumptions.length,
  };
}
