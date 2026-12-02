# Contributing to rulebench

Thanks for contributing to **rulebench**!

## Great First Contributions

- **Agent output usage parsers** in `src/runner.ts` (Codex JSONL, Gemini CLI, OpenCode, Aider cost summaries).
- **New static rule-hygiene checks** in `src/lint.ts` (broken markdown links, conflicting shell/Node versions, excessive nesting).
- **Multi-trial repeat & variance stats** (`--runs 3` pass@k / confidence intervals) in `src/scorer.ts`.

## Development

```bash
git clone https://github.com/musbabaff/rulebench.git
cd rulebench
pnpm install
pnpm verify
```

Keep zero runtime dependencies (`dependencies: {}`) and add tests in `test/` using `node:test`.
