import { SimulationResult } from './types';

export function generateMarkdown(result: SimulationResult): string {
  const { feature, predictions, assumptions, risks, overallScore, recommendation } = result;

  let md = `# Feature Impact Analysis: ${feature.name}\n\n`;
  md += `**Generated:** ${new Date(result.createdAt).toLocaleDateString()}\n\n`;
  md += `## Overall Impact Score: ${overallScore}/100\n\n`;
  md += `${recommendation}\n\n`;
  md += `## Predicted Impact\n\n`;
  md += `| Metric | Current | Predicted | Change | Confidence |\n`;
  md += `|--------|---------|-----------|--------|------------|\n`;

  predictions.forEach(p => {
    const sign = p.changePercent >= 0 ? '+' : '';
    const current = p.metric === 'revenue' ? `$${p.currentValue}` : `${p.currentValue}${p.metric !== 'nps' ? '%' : ''}`;
    const predicted = p.metric === 'revenue' ? `$${p.predictedValue}` : `${p.predictedValue}${p.metric !== 'nps' ? '%' : ''}`;
    md += `| ${p.metric.charAt(0).toUpperCase() + p.metric.slice(1)} | ${current} | ${predicted} | ${sign}${p.changePercent.toFixed(1)}% | ${p.confidence} |\n`;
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
