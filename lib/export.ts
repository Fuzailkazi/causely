import { SimulationResult } from './types';

export function generateMarkdown(result: SimulationResult): string {
  const { feature, predictions, assumptions, risks, overallScore, recommendation } = result;

  const unit = (metric: string) =>
    metric === 'revenue' ? { pre: '$', post: '' } : { pre: '', post: metric !== 'nps' ? '%' : '' };
  const fmt = (metric: string, v: number) => {
    const { pre, post } = unit(metric);
    return `${pre}${v}${post}`;
  };

  let md = `# Feature Impact Analysis: ${feature.name}\n\n`;
  md += `**Generated:** ${new Date(result.createdAt).toLocaleDateString()}\n\n`;
  md += `> AI-generated first-pass estimate to support a PM decision — not a statistical forecast. Validate with real user data before committing.\n\n`;
  md += `## Overall Impact Score: ${overallScore}/100 _(estimate)_\n\n`;
  md += `${recommendation}\n\n`;
  md += `## Predicted Impact (estimated ranges)\n\n`;
  md += `| Metric | Current | Predicted range | Change | Confidence |\n`;
  md += `|--------|---------|-----------------|--------|------------|\n`;

  predictions.forEach(p => {
    const sign = p.changePercent >= 0 ? '+' : '';
    const current = fmt(p.metric, p.currentValue);
    const hasRange =
      typeof p.predictedLow === 'number' &&
      typeof p.predictedHigh === 'number' &&
      Math.abs(p.predictedHigh - p.predictedLow) > 0.05;
    const predicted = hasRange
      ? `${fmt(p.metric, Math.min(p.predictedLow!, p.predictedHigh!))}–${fmt(p.metric, Math.max(p.predictedLow!, p.predictedHigh!))}`
      : fmt(p.metric, p.predictedValue);
    const change =
      typeof p.changeLow === 'number' && typeof p.changeHigh === 'number' && Math.abs(p.changeHigh - p.changeLow) > 0.05
        ? `${p.changeLow > 0 ? '+' : ''}${Math.min(p.changeLow, p.changeHigh).toFixed(0)}–${Math.max(p.changeLow, p.changeHigh).toFixed(0)}%`
        : `${sign}${p.changePercent.toFixed(1)}%`;
    md += `| ${p.metric.charAt(0).toUpperCase() + p.metric.slice(1)} | ${current} | ${predicted} | ${change} | ${p.confidence} |\n`;
  });

  md += `\n## Key Assumptions\n\n`;
  assumptions.forEach(a => (md += `- ${a}\n`));

  md += `\n## Risks to Consider\n\n`;
  risks.forEach(r => (md += `- ⚠️ ${r}\n`));

  if (result.premortem?.length) {
    md += `\n## Pre-Mortem: What Could Go Wrong\n\n`;
    result.premortem.forEach(p => {
      md += `### ${p.failure} (${p.likelihood}% likely)\n`;
      md += `**Mitigation:** ${p.mitigation}\n\n`;
    });
  }

  if (result.soundbites) {
    md += `\n## Stakeholder Soundbites\n\n`;
    md += `**CEO:** ${result.soundbites.ceo}\n\n`;
    md += `**Engineering:** ${result.soundbites.engineering}\n\n`;
    md += `**Design:** ${result.soundbites.design}\n\n`;
  }

  if (result.launchChecklist?.length) {
    md += `\n## Launch Checklist\n\n`;
    result.launchChecklist.forEach(phase => {
      md += `### ${phase.phase}\n`;
      phase.tasks.forEach(t => (md += `- [ ] ${t}\n`));
      md += '\n';
    });
  }

  md += `\n---\n*Analysis by Causely — Feature Impact Simulator*\n`;

  return md;
}
