#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { discoverRuleFiles, lintRuleFile } from './lint.js';
import { renderComparisonMarkdown, renderLintMarkdown, renderScorecardSvg } from './report.js';
import { createStarterBenchConfig, runBenchmark } from './runner.js';
import { compareBenchmark } from './scorer.js';
import type { RuleBenchConfig, TrialResult } from './types.js';

function printHelp(): void {
  console.log(`
rulebench — A/B benchmark & lint CLAUDE.md, AGENTS.md, and SKILL.md rules

USAGE
  rulebench lint [files...]      Audit rule files for token bloat, contradictions, and stale paths
  rulebench init                 Generate a starter rulebench.json worktree A/B suite
  rulebench run [config]         Run isolated git worktree A/B trials and score RuleLift
  rulebench demo                 Render a sample A/B scorecard without invoking an external LLM

OPTIONS
  --json                         Emit machine-readable JSON output
  --md <file>                    Write Markdown report to file
  --svg <file>                   Write SVG scorecard badge to file
  --fail-under <score>           Exit 1 if any linted rule file scores below threshold (default: none)
  --help, -h                     Show this help
  --version, -v                  Show version
`);
}

function getFlag(args: string[], flag: string): string | undefined {
  const idx = args.indexOf(flag);
  if (idx === -1 || idx + 1 >= args.length) return undefined;
  return args[idx + 1];
}

function writeOut(filePath: string, content: string): void {
  fs.mkdirSync(path.dirname(path.resolve(filePath)), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h') || args.length === 0) {
    printHelp();
    return;
  }
  if (args.includes('--version') || args.includes('-v')) {
    console.log('0.1.0');
    return;
  }

  const cmd = args[0];
  const asJson = args.includes('--json');
  const mdOut = getFlag(args, '--md');
  const svgOut = getFlag(args, '--svg');

  if (cmd === 'init') {
    const file = createStarterBenchConfig(process.cwd());
    console.log(`Created ${file}`);
    console.log('Edit your tasks/commands and run: npx rulebench run');
    return;
  }

  if (cmd === 'lint') {
    const files = args
      .slice(1)
      .filter((a, i, arr) => !a.startsWith('-') && !['--md', '--fail-under'].includes(arr[i - 1] ?? ''));
    const targets = files.length > 0 ? files : discoverRuleFiles(process.cwd());
    if (targets.length === 0) {
      console.log('No CLAUDE.md, AGENTS.md, GEMINI.md, or SKILL.md files found in this repository.');
      return;
    }
    const reports = targets.map((f) => lintRuleFile(f, process.cwd()));
    if (asJson) {
      console.log(JSON.stringify(reports, null, 2));
    } else {
      const md = renderLintMarkdown(reports);
      console.log(md);
      if (mdOut) writeOut(mdOut, md);
    }
    const failUnder = getFlag(args, '--fail-under');
    if (failUnder !== undefined) {
      const min = Number(failUnder);
      if (reports.some((r) => r.score < min)) {
        process.exitCode = 1;
      }
    }
    return;
  }

  if (cmd === 'demo') {
    const trials: TrialResult[] = [
      { taskId: 't1', taskTitle: 'Auth middleware fix', variantId: 'control', passed: false, verifyExitCode: 1, agentExitCode: 0, durationMs: 42100, tokensUsed: 24500, estimatedUsd: 0.14, filesChanged: 4, insertions: 84, deletions: 19, outOfScopeFiles: ['README.md'], stdoutExcerpt: '' },
      { taskId: 't1', taskTitle: 'Auth middleware fix', variantId: 'treatment', passed: true, verifyExitCode: 0, agentExitCode: 0, durationMs: 28400, tokensUsed: 15200, estimatedUsd: 0.08, filesChanged: 2, insertions: 31, deletions: 6, outOfScopeFiles: [], stdoutExcerpt: '' },
      { taskId: 't2', taskTitle: 'Add rate-limit test', variantId: 'control', passed: true, verifyExitCode: 0, agentExitCode: 0, durationMs: 36500, tokensUsed: 19800, estimatedUsd: 0.11, filesChanged: 2, insertions: 52, deletions: 4, outOfScopeFiles: [], stdoutExcerpt: '' },
      { taskId: 't2', taskTitle: 'Add rate-limit test', variantId: 'treatment', passed: true, verifyExitCode: 0, agentExitCode: 0, durationMs: 24900, tokensUsed: 13900, estimatedUsd: 0.07, filesChanged: 2, insertions: 44, deletions: 2, outOfScopeFiles: [], stdoutExcerpt: '' },
    ];
    const comp = compareBenchmark(
      'Lean CLAUDE.md vs Baseline',
      { id: 'control', label: 'No CLAUDE.md' },
      { id: 'treatment', label: 'Lean CLAUDE.md (110 lines)' },
      trials,
    );
    if (asJson) console.log(JSON.stringify(comp, null, 2));
    else console.log(renderComparisonMarkdown(comp));
    if (mdOut) writeOut(mdOut, renderComparisonMarkdown(comp));
    if (svgOut) writeOut(svgOut, renderScorecardSvg(comp));
    return;
  }

  if (cmd === 'run') {
    const configPath = args[1] && !args[1].startsWith('-') ? args[1] : 'rulebench.json';
    const abs = path.resolve(process.cwd(), configPath);
    const config = JSON.parse(fs.readFileSync(abs, 'utf8')) as RuleBenchConfig;
    const comp = await runBenchmark(config, process.cwd());
    if (asJson) console.log(JSON.stringify(comp, null, 2));
    else console.log(renderComparisonMarkdown(comp));
    if (mdOut) writeOut(mdOut, renderComparisonMarkdown(comp));
    if (svgOut) writeOut(svgOut, renderScorecardSvg(comp));
    if (comp.verdict === 'REGRESSES — DROP') process.exitCode = 1;
    return;
  }

  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exitCode = 1;
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
