# Changelog

## [0.1.0] - 2026-12-02

### Added
- Zero-dependency static rule hygiene linter (`rulebench lint`) catching context bloat, contradictions, stale repository file paths, duplicate instructions, and vague filler.
- Isolated `git worktree` A/B runner (`rulebench run`) with automatic cleanup, verification command execution, token/cost stdout parsing, diff statistics, and allowed-path scope checks.
- RuleLift composite scorer (`KEEP RULE`, `NEUTRAL / PRUNE`, `REGRESSES — DROP`), SVG scorecard generator, and Markdown PR reports.
- Composite GitHub Action (`action.yml`), Agent Skill (`skills/rulebench/SKILL.md`), and live browser auditor on GitHub Pages.
