import type { BenchmarkComparison, TrialResult, VariantSummary } from './types.js';

export function summarizeVariant(variantId: string, label: string, trials: TrialResult[]): VariantSummary {
  const subset = trials.filter((t) => t.variantId === variantId);
  const totalTasks = subset.length;
  const passedCount = subset.filter((t) => t.passed).length;
  const passRate = totalTasks > 0 ? Number(((passedCount / totalTasks) * 100).toFixed(1)) : 0;
  const avgDurationMs =
    totalTasks > 0 ? Math.round(subset.reduce((acc, t) => acc + t.durationMs, 0) / totalTasks) : 0;
  const totalTokens = subset.reduce((acc, t) => acc + t.tokensUsed, 0);
  const totalUsd = Number(subset.reduce((acc, t) => acc + t.estimatedUsd, 0).toFixed(4));
  const avgDiffLines =
    totalTasks > 0
      ? Math.round(subset.reduce((acc, t) => acc + t.insertions + t.deletions, 0) / totalTasks)
      : 0;
  const scopeViolations = subset.reduce((acc, t) => acc + t.outOfScopeFiles.length, 0);

  return {
    variantId,
    label,
    passedCount,
    totalTasks,
    passRate,
    avgDurationMs,
    totalTokens,
    totalUsd,
    avgDiffLines,
    scopeViolations,
  };
}

function pctDelta(before: number, after: number): number {
  if (before === 0) return after === 0 ? 0 : 100;
  return Number((((after - before) / before) * 100).toFixed(1));
}

/**
 * Compares Control (A) vs Treatment (B) trials and computes a transparent RuleLift score (-100..+100).
 * Positive pass-rate lift dominates; token bloat, extra latency, and scope violations penalize the score.
 */
export function compareBenchmark(
  name: string,
  controlMeta: { id: string; label: string },
  treatmentMeta: { id: string; label: string },
  trials: TrialResult[],
): BenchmarkComparison {
  const control = summarizeVariant(controlMeta.id, controlMeta.label, trials);
  const treatment = summarizeVariant(treatmentMeta.id, treatmentMeta.label, trials);

  const passRatePct = Number((treatment.passRate - control.passRate).toFixed(1));
  const tokensPct = pctDelta(control.totalTokens, treatment.totalTokens);
  const durationPct = pctDelta(control.avgDurationMs, treatment.avgDurationMs);
  const diffLinesPct = pctDelta(control.avgDiffLines, treatment.avgDiffLines);

  // Composite score: pass rate lift carries highest weight, token savings/bloat & scope discipline adjust
  const rawScore =
    passRatePct * 1.4 -
    tokensPct * 0.25 -
    durationPct * 0.1 -
    (treatment.scopeViolations - control.scopeViolations) * 8;
  const ruleLiftScore = Math.max(-100, Math.min(100, Math.round(rawScore)));

  let verdict: BenchmarkComparison['verdict'] = 'NEUTRAL / PRUNE';
  if (passRatePct < 0 || ruleLiftScore <= -8) {
    verdict = 'REGRESSES — DROP';
  } else if (ruleLiftScore >= 8 || (passRatePct >= 0 && tokensPct <= -12)) {
    verdict = 'KEEP RULE';
  }

  return {
    name,
    timestamp: new Date().toISOString(),
    control,
    treatment,
    deltas: {
      passRatePct,
      tokensPct,
      durationPct,
      diffLinesPct,
    },
    ruleLiftScore,
    verdict,
    trials,
  };
}
