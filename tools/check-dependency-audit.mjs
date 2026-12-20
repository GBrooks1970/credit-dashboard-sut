// version: 1 | created: 2026-12-20T19:55Z | project: credit-dashboard-sut | type: tool | language: en-GB
// Evaluates Node lockfile audits (production and full) across all five packages and .NET NuGet vulnerability audits
// against .github/dependency-audit-policy.json (CDS-MAINT-01 / XPS-01 D6). Fails closed on any policy breach, missing
// target report, audit tool error, or malformed JSON output.
// Run from repository root:  node tools/check-dependency-audit.mjs --out .results/audit
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SEVERITY_ORDER = ['info', 'low', 'moderate', 'high', 'critical'];

function severityRank(severity) {
  const idx = SEVERITY_ORDER.indexOf(String(severity ?? '').toLowerCase());
  return idx === -1 ? SEVERITY_ORDER.length : idx;
}

function meetsThreshold(severity, threshold) {
  return severityRank(severity) >= severityRank(threshold);
}

function parseJsonStrict(raw, label) {
  if (raw !== null && typeof raw === 'object') return { ok: true, value: raw };
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return { ok: false, error: `${label}: audit output is empty or missing` };
  }
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: `${label}: audit JSON is not an object` };
    }
    return { ok: true, value: parsed };
  } catch (err) {
    return { ok: false, error: `${label}: malformed audit JSON (${err.message})` };
  }
}

function countBySeverity(vulnerabilities) {
  const counts = { info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0 };
  for (const entry of Object.values(vulnerabilities)) {
    const sev = String(entry?.severity ?? '').toLowerCase();
    if (sev in counts) counts[sev]++;
    counts.total++;
  }
  return counts;
}

function validateNpmAuditDocument(doc, label) {
  if (doc.error) {
    const detail = typeof doc.error === 'object' ? (doc.error.summary || doc.error.code || JSON.stringify(doc.error)) : String(doc.error);
    return `${label}: npm audit reported an error (${detail})`;
  }
  if (!doc.vulnerabilities || typeof doc.vulnerabilities !== 'object' || Array.isArray(doc.vulnerabilities)) {
    return `${label}: npm audit JSON is missing the 'vulnerabilities' map`;
  }
  if (!doc.metadata || typeof doc.metadata !== 'object') {
    return `${label}: npm audit JSON is missing 'metadata'`;
  }
  return null;
}

function checkNodeProduction(target, raw, prodThreshold) {
  const label = `node prod (${target})`;
  const parsed = parseJsonStrict(raw, label);
  if (!parsed.ok) return { counts: null, failures: [parsed.error] };
  const shapeError = validateNpmAuditDocument(parsed.value, label);
  if (shapeError) return { counts: null, failures: [shapeError] };

  const vulns = parsed.value.vulnerabilities;
  const counts = countBySeverity(vulns);
  const failures = [];
  for (const [pkg, entry] of Object.entries(vulns)) {
    const sev = String(entry?.severity ?? 'unknown').toLowerCase();
    if (meetsThreshold(sev, prodThreshold)) {
      const urls = (Array.isArray(entry?.via) ? entry.via : [])
        .filter((v) => v && typeof v === 'object' && v.url)
        .map((v) => v.url);
      const suffix = urls.length ? ` (${urls.join(', ')})` : '';
      failures.push(`${label}: production vulnerability in '${pkg}' [${sev}]${suffix}`);
    }
  }
  return { counts, failures };
}

function checkNodeFull(target, raw, devThreshold, exceptions) {
  const label = `node full (${target})`;
  const parsed = parseJsonStrict(raw, label);
  if (!parsed.ok) return { counts: null, exempted: 0, failures: [parsed.error] };
  const shapeError = validateNpmAuditDocument(parsed.value, label);
  if (shapeError) return { counts: null, exempted: 0, failures: [shapeError] };

  const vulns = parsed.value.vulnerabilities;
  const counts = countBySeverity(vulns);
  const targetExceptions = new Map(
    (exceptions ?? [])
      .filter((ex) => ex.target === target)
      .map((ex) => [ex.package, ex]),
  );

  // First pass: check direct object advisories and allowlist membership for every blocking-severity package.
  const failures = [];
  const allowedPackages = new Set();
  const blockingPackages = [];
  for (const [pkg, entry] of Object.entries(vulns)) {
    const sev = String(entry?.severity ?? 'unknown').toLowerCase();
    if (!meetsThreshold(sev, devThreshold)) continue;
    blockingPackages.push([pkg, entry, sev]);
    const ex = targetExceptions.get(pkg);
    if (!ex) {
      const urls = (Array.isArray(entry?.via) ? entry.via : [])
        .filter((v) => v && typeof v === 'object' && v.url)
        .map((v) => v.url);
      const suffix = urls.length ? ` (${urls.join(', ')})` : '';
      failures.push(`${label}: unexempted dev vulnerability in '${pkg}' [${sev}]${suffix}`);
      continue;
    }
    const allowedUrls = new Set(Array.isArray(ex.advisories) ? ex.advisories : []);
    const via = Array.isArray(entry?.via) ? entry.via : [];
    let packageOk = true;
    for (const item of via) {
      if (item && typeof item === 'object') {
        const itemSev = String(item.severity ?? sev).toLowerCase();
        if (meetsThreshold(itemSev, devThreshold)) {
          if (!item.url || !allowedUrls.has(item.url)) {
            failures.push(`${label}: unexempted advisory on '${pkg}' [${itemSev}] (${item.url ?? 'missing url'})`);
            packageOk = false;
          }
        }
      }
    }
    if (packageOk) allowedPackages.add(pkg);
  }

  // Second pass: verify transitive string `via` references on exempted wrapper packages only point to allowed or sub-threshold packages.
  for (const [pkg, entry, sev] of blockingPackages) {
    if (!allowedPackages.has(pkg)) continue;
    const via = Array.isArray(entry?.via) ? entry.via : [];
    for (const item of via) {
      if (typeof item !== 'string') continue;
      const dep = vulns[item];
      if (!dep) continue;
      const depSev = String(dep.severity ?? 'unknown').toLowerCase();
      if (meetsThreshold(depSev, devThreshold) && !allowedPackages.has(item)) {
        failures.push(`${label}: exempted wrapper '${pkg}' [${sev}] depends on unexempted blocking package '${item}' [${depSev}]`);
        allowedPackages.delete(pkg);
      }
    }
  }

  return { counts, exempted: allowedPackages.size, failures };
}

function checkDotnet(target, raw, prodThreshold) {
  const label = `dotnet (${target})`;
  const parsed = parseJsonStrict(raw, label);
  if (!parsed.ok) return { projects: 0, vulnerable: 0, failures: [parsed.error] };
  const doc = parsed.value;
  const failures = [];

  if (Array.isArray(doc.problems) && doc.problems.length > 0) {
    for (const problem of doc.problems) {
      failures.push(`${label}: dotnet list reported problem (${problem.text ?? JSON.stringify(problem)})`);
    }
  }
  if (!Array.isArray(doc.projects) || doc.projects.length === 0) {
    failures.push(`${label}: dotnet list JSON contains no projects`);
    return { projects: 0, vulnerable: 0, failures };
  }

  let vulnerable = 0;
  for (const project of doc.projects) {
    const projectName = path.basename(String(project?.path ?? 'unknown'));
    if (Array.isArray(project?.problems) && project.problems.length > 0) {
      for (const problem of project.problems) {
        failures.push(`${label} ${projectName}: dotnet list problem (${problem.text ?? JSON.stringify(problem)})`);
      }
    }
    for (const fw of project?.frameworks ?? []) {
      const pkgs = [...(fw.topLevelPackages ?? []), ...(fw.transitivePackages ?? [])];
      for (const pkg of pkgs) {
        for (const v of pkg.vulnerabilities ?? []) {
          vulnerable++;
          const sev = String(v.severity ?? 'unknown').toLowerCase();
          if (meetsThreshold(sev, prodThreshold)) {
            const advisory = v.advisoryurl ? ` (${v.advisoryurl})` : '';
            failures.push(`${label} ${projectName}: vulnerable package '${pkg.id}@${pkg.resolvedVersion}' [${sev}]${advisory}`);
          }
        }
      }
    }
  }
  return { projects: doc.projects.length, vulnerable, failures };
}

/**
 * Pure policy evaluator.
 * @param {object} policy Parsed .github/dependency-audit-policy.json
 * @param {{ node?: Record<string, { prod?: unknown, full?: unknown }>, dotnet?: Record<string, unknown> }} reports
 */
export function evaluateAuditReports(policy, reports) {
  const failures = [];
  if (!policy || typeof policy !== 'object') {
    return { ok: false, failures: ['policy: missing or invalid policy object'], rows: [], summaryMarkdown: '' };
  }
  const prodThreshold = policy.prodBlockAtOrAbove ?? 'low';
  const devThreshold = policy.devBlockAtOrAbove ?? 'high';
  const nodeTargets = Array.isArray(policy.nodeTargets) ? policy.nodeTargets : [];
  const dotnetTargets = Array.isArray(policy.dotnetTargets) ? policy.dotnetTargets : [];
  if (nodeTargets.length === 0 && dotnetTargets.length === 0) {
    return { ok: false, failures: ['policy: no audit targets configured'], rows: [], summaryMarkdown: '' };
  }

  const rows = [];
  for (const target of nodeTargets) {
    const entry = reports?.node?.[target];
    if (!entry) {
      failures.push(`node (${target}): missing audit report`);
      rows.push({ ecosystem: 'Node', target, prod: 'MISSING', full: 'MISSING', exempted: 0, status: 'FAIL' });
      continue;
    }
    const prodRes = checkNodeProduction(target, entry.prod, prodThreshold);
    const fullRes = checkNodeFull(target, entry.full, devThreshold, policy.devExceptions);
    const targetFailures = [...prodRes.failures, ...fullRes.failures];
    failures.push(...targetFailures);

    const fmt = (c) => (c ? `${c.total} (${c.critical}C/${c.high}H/${c.moderate}M/${c.low}L)` : 'ERROR');
    rows.push({
      ecosystem: 'Node',
      target,
      prod: fmt(prodRes.counts),
      full: fmt(fullRes.counts),
      exempted: fullRes.exempted,
      status: targetFailures.length === 0 ? 'PASS' : 'FAIL',
    });
  }

  for (const target of dotnetTargets) {
    const raw = reports?.dotnet?.[target];
    if (raw === undefined) {
      failures.push(`dotnet (${target}): missing audit report`);
      rows.push({ ecosystem: '.NET', target, prod: 'MISSING', full: 'n/a', exempted: 0, status: 'FAIL' });
      continue;
    }
    const res = checkDotnet(target, raw, prodThreshold);
    failures.push(...res.failures);
    rows.push({
      ecosystem: '.NET',
      target,
      prod: res.projects > 0 ? `${res.vulnerable} across ${res.projects} projects` : 'ERROR',
      full: 'n/a',
      exempted: 0,
      status: res.failures.length === 0 ? 'PASS' : 'FAIL',
    });
  }

  const lines = [
    '## Dependency audit summary',
    '',
    `Policy: production \`>= ${prodThreshold}\` (zero exceptions), .NET NuGet \`>= ${prodThreshold}\` (zero exceptions), Node dev \`>= ${devThreshold}\` (bounded \`DR-051\` root Prism allowlist only; moderate dev findings reported below).`,
    '',
    '| Ecosystem | Target | Production | Full (prod + dev) | Exempted (DR-051) | Status |',
    '|---|---|---|---|---|---|',
    ...rows.map((r) => `| ${r.ecosystem} | \`${r.target}\` | ${r.prod} | ${r.full} | ${r.exempted} | ${r.status} |`),
    '',
  ];
  if (failures.length > 0) {
    lines.push('### Policy breaches', '');
    for (const f of failures) lines.push(`- ${f}`);
    lines.push('');
  } else {
    lines.push('Result: **PASS** (0 policy breaches).', '');
  }

  return { ok: failures.length === 0, failures, rows, summaryMarkdown: lines.join('\n') };
}

function runNpmAudit(cwd, args) {
  const npmCli = path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
  const [command, commandArgs] = process.platform === 'win32'
    ? (fs.existsSync(npmCli)
        ? [process.execPath, [npmCli, ...args]]
        : [process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', 'npm.cmd', ...args]])
    : ['npm', args];
  const res = spawnSync(command, commandArgs, {
    cwd,
    encoding: 'utf8',
    shell: false,
    env: { ...process.env, SCARF_ANALYTICS: 'false' },
  });
  if (res.error) return JSON.stringify({ error: { summary: res.error.message } });
  return res.stdout || '';
}

function runDotnetAudit(root, slnPath) {
  const res = spawnSync(
    'dotnet',
    ['list', slnPath, 'package', '--vulnerable', '--include-transitive', '--format', 'json'],
    { cwd: root, encoding: 'utf8', shell: false },
  );
  if (res.error) return JSON.stringify({ problems: [{ text: res.error.message }] });
  if (res.status !== 0 && !res.stdout?.trim()) {
    return JSON.stringify({ problems: [{ text: (res.stderr || `dotnet exited ${res.status}`).trim() }] });
  }
  return res.stdout || '';
}

function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const args = process.argv.slice(2);
  let policyPath = path.join(root, '.github', 'dependency-audit-policy.json');
  let outDir = path.join(root, '.results', 'audit');
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--policy' && args[i + 1]) policyPath = path.resolve(root, args[++i]);
    else if (args[i] === '--out' && args[i + 1]) outDir = path.resolve(root, args[++i]);
  }

  const policy = JSON.parse(fs.readFileSync(policyPath, 'utf8'));
  const reports = { node: {}, dotnet: {} };

  for (const target of policy.nodeTargets ?? []) {
    const cwd = path.resolve(root, target);
    reports.node[target] = {
      prod: runNpmAudit(cwd, ['audit', '--package-lock-only', '--omit=dev', '--json']),
      full: runNpmAudit(cwd, ['audit', '--package-lock-only', '--json']),
    };
  }
  for (const target of policy.dotnetTargets ?? []) {
    reports.dotnet[target] = runDotnetAudit(root, target);
  }

  const evaluation = evaluateAuditReports(policy, reports);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, 'audit-report.json'),
    JSON.stringify({ generatedAt: new Date().toISOString(), ok: evaluation.ok, rows: evaluation.rows, failures: evaluation.failures }, null, 2) + '\n',
    'utf8',
  );
  fs.writeFileSync(path.join(outDir, 'audit-summary.md'), evaluation.summaryMarkdown, 'utf8');
  console.log(evaluation.summaryMarkdown);
  if (!evaluation.ok) {
    for (const f of evaluation.failures) console.error(`  FAIL ${f}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
