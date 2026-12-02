import type { BenchmarkComparison, RuleLintReport } from './types.js';

function escapeXml(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function fmtSigned(n: number, suffix = '%'): string {
  return `${n > 0 ? '+' : ''}${n}${suffix}`;
}

export function renderScorecardSvg(comp: BenchmarkComparison): string {
  const verdictColor =
    comp.verdict === 'KEEP RULE' ? '#22C55E' : comp.verdict === 'REGRESSES — DROP' ? '#EF4444' : '#F59E0B';

  const ctrlW = Math.max(8, Math.round((comp.control.passRate / 100) * 260));
  const treatW = Math.max(8, Math.round((comp.treatment.passRate / 100) * 260));

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 280" width="880" height="280" role="img" aria-label="RuleBench A/B Scorecard for ${escapeXml(comp.name)}">
  <rect width="880" height="280" rx="18" fill="#0D1017"/>
  <rect x="1.5" y="1.5" width="877" height="277" rx="16.5" fill="none" stroke="#252D3F" stroke-width="1.5"/>

  <text x="34" y="38" fill="#8B98B0" font-family="ui-monospace,monospace" font-size="11" font-weight="800" letter-spacing="1.2">RULEBENCH // WORKTREE A/B SCORECARD</text>
  <text x="34" y="68" fill="#F8FAFC" font-family="ui-sans-serif,system-ui,sans-serif" font-size="23" font-weight="800">${escapeXml(comp.name)}</text>

  <rect x="650" y="26" width="196" height="36" rx="10" fill="${verdictColor}" fill-opacity="0.16" stroke="${verdictColor}" stroke-width="1.5"/>
  <text x="748" y="49" text-anchor="middle" fill="${verdictColor}" font-family="ui-monospace,monospace" font-size="13" font-weight="800">${escapeXml(comp.verdict)}</text>

  <!-- Pass Rate Comparison Bars -->
  <g transform="translate(34, 102)">
    <text x="0" y="14" fill="#94A3B8" font-family="ui-monospace,monospace" font-size="11" font-weight="700">CONTROL: ${escapeXml(comp.control.label)}</text>
    <text x="390" y="14" text-anchor="end" fill="#E2E8F0" font-family="ui-monospace,monospace" font-size="12" font-weight="800">${comp.control.passRate}% (${comp.control.passedCount}/${comp.control.totalTasks})</text>
    <rect x="0" y="24" width="390" height="14" rx="7" fill="#1A2130"/>
    <rect x="0" y="24" width="${ctrlW}" height="14" rx="7" fill="#64748B"/>

    <text x="0" y="68" fill="#E2E8F0" font-family="ui-monospace,monospace" font-size="11" font-weight="700">TREATMENT: ${escapeXml(comp.treatment.label)}</text>
    <text x="390" y="68" text-anchor="end" fill="${verdictColor}" font-family="ui-monospace,monospace" font-size="12" font-weight="800">${comp.treatment.passRate}% (${comp.treatment.passedCount}/${comp.treatment.totalTasks})</text>
    <rect x="0" y="78" width="390" height="14" rx="7" fill="#1A2130"/>
    <rect x="0" y="78" width="${treatW}" height="14" rx="7" fill="${verdictColor}"/>
  </g>

  <!-- KPI Cards on right -->
  <g transform="translate(466, 98)">
    <rect x="0" y="0" width="184" height="68" rx="12" fill="#141A26" stroke="#263046"/>
    <text x="14" y="22" fill="#8B98B0" font-family="ui-monospace,monospace" font-size="10" font-weight="700">RULELIFT SCORE</text>
    <text x="14" y="52" fill="${verdictColor}" font-family="ui-monospace,monospace" font-size="26" font-weight="800">${fmtSigned(comp.ruleLiftScore, '')}</text>

    <rect x="196" y="0" width="184" height="68" rx="12" fill="#141A26" stroke="#263046"/>
    <text x="210" y="22" fill="#8B98B0" font-family="ui-monospace,monospace" font-size="10" font-weight="700">PASS RATE DELTA</text>
    <text x="210" y="52" fill="#F8FAFC" font-family="ui-monospace,monospace" font-size="26" font-weight="800">${fmtSigned(comp.deltas.passRatePct, 'pp')}</text>

    <rect x="0" y="80" width="184" height="68" rx="12" fill="#141A26" stroke="#263046"/>
    <text x="14" y="102" fill="#8B98B0" font-family="ui-monospace,monospace" font-size="10" font-weight="700">TOKEN DELTA</text>
    <text x="14" y="132" fill="#38BDF8" font-family="ui-monospace,monospace" font-size="24" font-weight="800">${fmtSigned(comp.deltas.tokensPct)}</text>

    <rect x="196" y="80" width="184" height="68" rx="12" fill="#141A26" stroke="#263046"/>
    <text x="210" y="102" fill="#8B98B0" font-family="ui-monospace,monospace" font-size="10" font-weight="700">LATENCY DELTA</text>
    <text x="210" y="132" fill="#F8FAFC" font-family="ui-monospace,monospace" font-size="24" font-weight="800">${fmtSigned(comp.deltas.durationPct)}</text>
  </g>

  <text x="34" y="256" fill="#64748B" font-family="ui-monospace,monospace" font-size="10.5">Isolated git worktree A/B evaluation · github.com/musbabaff/rulebench</text>
</svg>`;
}

export function renderComparisonMarkdown(comp: BenchmarkComparison): string {
  const lines = [
    `## RuleBench A/B Report — ${comp.name}`,
    '',
    `**Verdict:** \`${comp.verdict}\` · **RuleLift Score:** \`${fmtSigned(comp.ruleLiftScore, '')}\``,
    '',
    '| Metric | Control (' + comp.control.label + ') | Treatment (' + comp.treatment.label + ') | Delta |',
    '|---|---:|---:|---:|',
    `| Pass Rate | ${comp.control.passRate}% (${comp.control.passedCount}/${comp.control.totalTasks}) | ${comp.treatment.passRate}% (${comp.treatment.passedCount}/${comp.treatment.totalTasks}) | **${fmtSigned(comp.deltas.passRatePct, 'pp')}** |`,
    `| Total Tokens | ${comp.control.totalTokens.toLocaleString()} | ${comp.treatment.totalTokens.toLocaleString()} | ${fmtSigned(comp.deltas.tokensPct)} |`,
    `| Avg Latency | ${comp.control.avgDurationMs} ms | ${comp.treatment.avgDurationMs} ms | ${fmtSigned(comp.deltas.durationPct)} |`,
    `| Avg Diff Size | ${comp.control.avgDiffLines} lines | ${comp.treatment.avgDiffLines} lines | ${fmtSigned(comp.deltas.diffLinesPct)} |`,
    `| Scope Violations | ${comp.control.scopeViolations} | ${comp.treatment.scopeViolations} | ${comp.treatment.scopeViolations - comp.control.scopeViolations} |`,
    '',
  ];
  return lines.join('\n');
}

export function renderLintMarkdown(reports: RuleLintReport[]): string {
  const lines = [
    '## RuleBench Hygiene Audit',
    '',
    '| File | Grade | Score | Lines | Est. Tokens | Findings |',
    '|---|:---:|---:|---:|---:|---:|',
  ];
  for (const r of reports) {
    lines.push(`| \`${r.filePath}\` | **${r.grade}** | ${r.score}/100 | ${r.lines} | ~${r.estimatedTokens} | ${r.findings.length} |`);
  }
  for (const r of reports) {
    if (r.findings.length === 0) continue;
    lines.push('', `### Findings in \`${r.filePath}\``, '');
    for (const f of r.findings) {
      lines.push(`- **[${f.severity.toUpperCase()}]** (L${f.line}, \`${f.ruleId}\`): ${f.message} — *${f.suggestion}*`);
    }
  }
  lines.push('');
  return lines.join('\n');
}
