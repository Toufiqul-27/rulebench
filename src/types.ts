export type LintSeverity = 'error' | 'warn' | 'info';

export interface RuleFinding {
  ruleId: string;
  severity: LintSeverity;
  line: number;
  message: string;
  suggestion: string;
}

export interface RuleLintReport {
  filePath: string;
  lines: number;
  words: number;
  estimatedTokens: number;
  score: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  stalePaths: string[];
  contradictions: Array<{ topic: string; lineA: number; lineB: number; detail: string }>;
  findings: RuleFinding[];
}

export interface BenchVariant {
  id: string;
  label: string;
  /** Command template executed in the isolated worktree. Supports {{prompt}} and {{worktree}}. */
  command: string;
  /** Optional rule file path (relative to repo root) to inject or remove in this variant. */
  ruleTarget?: string;
  /** Inline content to write to ruleTarget, or null to delete ruleTarget in this variant. */
  ruleContent?: string | null;
  /** Optional path to a file whose content will be copied to ruleTarget. */
  ruleSourceFile?: string;
}

export interface BenchTask {
  id: string;
  title: string;
  prompt: string;
  verifyCommand: string;
  allowedPaths?: string[];
  maxDiffLines?: number;
  timeoutMs?: number;
}

export interface RuleBenchConfig {
  name: string;
  baseRef?: string;
  variants: [BenchVariant, BenchVariant];
  tasks: BenchTask[];
}

export interface TrialResult {
  taskId: string;
  taskTitle: string;
  variantId: string;
  passed: boolean;
  verifyExitCode: number;
  agentExitCode: number;
  durationMs: number;
  tokensUsed: number;
  estimatedUsd: number;
  filesChanged: number;
  insertions: number;
  deletions: number;
  outOfScopeFiles: string[];
  stdoutExcerpt: string;
}

export interface VariantSummary {
  variantId: string;
  label: string;
  passedCount: number;
  totalTasks: number;
  passRate: number;
  avgDurationMs: number;
  totalTokens: number;
  totalUsd: number;
  avgDiffLines: number;
  scopeViolations: number;
}

export interface BenchmarkComparison {
  name: string;
  timestamp: string;
  control: VariantSummary;
  treatment: VariantSummary;
  deltas: {
    passRatePct: number;
    tokensPct: number;
    durationPct: number;
    diffLinesPct: number;
  };
  ruleLiftScore: number;
  verdict: 'KEEP RULE' | 'NEUTRAL / PRUNE' | 'REGRESSES — DROP';
  trials: TrialResult[];
}
