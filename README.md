<p align="center">
  <img src="./assets/banner.svg" alt="rulebench — A/B benchmark and hygiene linter for CLAUDE.md, AGENTS.md, and SKILL.md rules" width="100%"/>
</p>

<p align="center">
  <a href="https://musbabaff.github.io/rulebench/"><strong>Live Rule Auditor &amp; Scorecard Lab</strong></a> ·
  <a href="https://github.com/musbabaff/rulebench/actions/workflows/ci.yml"><img src="https://github.com/musbabaff/rulebench/actions/workflows/ci.yml/badge.svg" alt="CI"/></a>
  <a href="https://www.npmjs.com/package/rulebench"><img src="https://img.shields.io/npm/v/rulebench?color=22c55e" alt="npm version"/></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License"/></a>
  <img src="https://img.shields.io/badge/dependencies-0-22c55e" alt="Zero Dependencies"/>
</p>

# rulebench

**Stop guessing whether your `CLAUDE.md`, `AGENTS.md`, or `SKILL.md` rules help or hurt — measure them empirically across isolated git worktrees.**

Teams dump hundreds of rules into `CLAUDE.md` and install dozens of `SKILL.md` packs without ever testing whether those tokens actually raise pass rates or quietly cause regressions. `rulebench` fixes that in two layers:

1. **Instant Static Hygiene Audit (`npx rulebench lint`):** Zero-LLM check for startup token bloat, contradictory rules (e.g. tabs vs spaces, mock vs never mock), stale backticked file paths that no longer exist on disk, duplicate bullets, and vague filler — with an **A–F grade**.
2. **Isolated Git Worktree A/B Bench (`npx rulebench run`):** Runs Control (without rule / Model A) vs Treatment (with candidate rule / Model B) in clean temporary `git worktree` checkouts, measures real test exit codes, token usage, latency, diff discipline, and out-of-scope edits, and computes a transparent **RuleLift Score (-100 to +100)** with a clear **`KEEP RULE` / `NEUTRAL / PRUNE` / `REGRESSES — DROP`** verdict + SVG scorecard.

---

## Quick Start

```bash
# 1. Audit your CLAUDE.md, AGENTS.md, GEMINI.md & SKILL.md files right now (zero LLM)
npx rulebench lint

# 2. Preview a sample A/B scorecard in your terminal
npx rulebench demo --svg scorecard.svg

# 3. Create a reproducible worktree A/B suite in your repo
npx rulebench init

# 4. Run real Control vs Treatment trials in isolated git worktrees
npx rulebench run --svg docs/rulebench-card.svg --md docs/rulebench-report.md
```

---

## How Worktree A/B Benchmarking Works

```mermaid
flowchart LR
  A["rulebench.json + Repo HEAD"] --> B["Isolated Git Worktree A (Control)"]
  A --> C["Isolated Git Worktree B (Treatment + Candidate Rule)"]
  B --> D["Run Agent CLI + Verify Command + Git Diff Stats"]
  C --> E["Run Agent CLI + Verify Command + Git Diff Stats"]
  D --> F["RuleLift Scorer (Pass Rate, Tokens, Latency, Scope)"]
  E --> F
  F --> G["Verdict: KEEP / PRUNE / DROP + SVG Scorecard"]
```

Worktrees are created in your OS temp directory via `git worktree add --detach` and automatically removed after every trial so your main working tree stays untouched.

---

## GitHub Action (CI Gate for Agent Rule Files)

Automatically audit `CLAUDE.md`, `AGENTS.md`, and `SKILL.md` on every pull request and post the hygiene table to the Job Summary:

```yaml
name: Agent Rule Hygiene
on: [pull_request]
jobs:
  rulebench:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: musbabaff/rulebench@v0.1.0
        with:
          fail-under: '80'
```

### Install as an Agent Skill

```bash
npx skills add musbabaff/rulebench
```

---

## Programmatic API

```ts
import { lintRuleFile, runBenchmark, renderScorecardSvg } from 'rulebench';

const hygiene = lintRuleFile('CLAUDE.md', process.cwd());
console.log(hygiene.grade, hygiene.estimatedTokens, hygiene.stalePaths);
```

---

## Contributing

New lint rules, agent JSON stdout parsers (Cursor, Windsurf, Aider, OpenCode, Gemini CLI), and statistical significance calculators are all welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) and our [`good first issue`](https://github.com/musbabaff/rulebench/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) list.

---

## License

MIT © [Mustafa Babayev](https://github.com/musbabaff)
