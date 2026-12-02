---
name: rulebench
description: Lint and A/B benchmark CLAUDE.md, AGENTS.md, and SKILL.md instruction files for token bloat, contradictions, stale paths, and measurable RuleLift across isolated git worktrees.
---

# RuleBench Agent Skill

Use this skill whenever the user wants to audit or tighten `CLAUDE.md`, `AGENTS.md`, or `SKILL.md` files, or prove whether a rule change improves agent performance.

## Commands

1. **Instant static hygiene & token budget audit:**
   ```bash
   npx rulebench lint
   ```

2. **Initialize a reproducible worktree A/B suite:**
   ```bash
   npx rulebench init
   ```

3. **Run isolated git worktree A/B evaluation and export scorecard SVG:**
   ```bash
   npx rulebench run --svg docs/rulebench-card.svg --md docs/rulebench-report.md
   ```
