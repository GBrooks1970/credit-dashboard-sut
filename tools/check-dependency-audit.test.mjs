// version: 1 | created: 2026-12-20T19:55Z | project: credit-dashboard-sut | type: test | language: en-GB
// Unit and negative-control tests for tools/check-dependency-audit.mjs (CDS-MAINT-01 / XPS-01 D6).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { evaluateAuditReports } from './check-dependency-audit.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const policy = JSON.parse(fs.readFileSync(path.join(root, '.github', 'dependency-audit-policy.json'), 'utf8'));

const emptyNpm = () => JSON.stringify({
  auditReportVersion: 2,
  vulnerabilities: {},
  metadata: { vulnerabilities: { info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0 } },
});

const cleanDotnet = () => JSON.stringify({
  version: 1,
  parameters: '--vulnerable --include-transitive',
  projects: [
    { path: 'CreditDashboard.Api.csproj' },
    { path: 'CreditDashboard.Api.Tests.csproj' },
    { path: 'CreditDashboard.BusinessRules.csproj' },
    { path: 'CreditDashboard.BusinessRules.Tests.csproj' },
  ],
});

function cleanReports() {
  const node = {};
  for (const target of policy.nodeTargets) node[target] = { prod: emptyNpm(), full: emptyNpm() };
  // Include the bounded DR-051 root Prism tree + moderate dev advisories (matching live post-R-01 state).
  node['.'].full = JSON.stringify({
    auditReportVersion: 2,
    vulnerabilities: {
      '@faker-js/faker': { severity: 'high', via: [{ url: 'https://github.com/advisories/GHSA-qxc2-j82w-r537', severity: 'high' }] },
      lodash: {
        severity: 'high',
        via: [
          { url: 'https://github.com/advisories/GHSA-r5fr-rjxr-66jc', severity: 'high' },
          { url: 'https://github.com/advisories/GHSA-xxjr-mmjv-4gpg', severity: 'moderate' },
        ],
      },
      semver: { severity: 'moderate', via: [{ url: 'https://github.com/advisories/GHSA-rfgr-cjwv-66j6', severity: 'moderate' }] },
      uuid: { severity: 'moderate', via: [{ url: 'https://github.com/advisories/GHSA-w5hq-g745-h8pq', severity: 'moderate' }] },
      'postman-collection': { severity: 'high', via: ['@faker-js/faker', 'lodash', 'semver', 'uuid'] },
      '@stoplight/http-spec': { severity: 'high', via: ['postman-collection'] },
      '@stoplight/prism-http': { severity: 'high', via: ['@stoplight/http-spec'] },
      '@stoplight/prism-http-server': { severity: 'high', via: ['@stoplight/prism-http'] },
      '@stoplight/prism-cli': { severity: 'high', via: ['@stoplight/prism-http', '@stoplight/prism-http-server'] },
    },
    metadata: { vulnerabilities: { info: 0, low: 0, moderate: 2, high: 7, critical: 0, total: 9 } },
  });
  node['test-harnesses/harness-serenity'].full = JSON.stringify({
    auditReportVersion: 2,
    vulnerabilities: {
      semver: { severity: 'moderate', via: [{ url: 'https://github.com/advisories/GHSA-rfgr-cjwv-66j6', severity: 'moderate' }] },
    },
    metadata: { vulnerabilities: { info: 0, low: 0, moderate: 1, high: 0, critical: 0, total: 1 } },
  });
  const dotnet = {};
  for (const target of policy.dotnetTargets) dotnet[target] = cleanDotnet();
  return { node, dotnet };
}

test('clean baseline with bounded DR-051 root Prism allowlist and moderate dev advisories passes', () => {
  const res = evaluateAuditReports(policy, cleanReports());
  assert.equal(res.ok, true, res.failures.join('\n'));
  assert.equal(res.failures.length, 0);
  const rootRow = res.rows.find((r) => r.target === '.');
  assert.equal(rootRow?.exempted, 7);
});

test('Control 1a: simulated react-router@8.4.0 production high advisory fails and names target and package', () => {
  const reports = cleanReports();
  reports.node['demo-apps/demoapp001-react-ui'].prod = JSON.stringify({
    auditReportVersion: 2,
    vulnerabilities: {
      'react-router': {
        severity: 'high',
        via: [{ url: 'https://github.com/advisories/GHSA-2rq8-3rm6-2w8f', severity: 'high' }],
      },
    },
    metadata: { vulnerabilities: { info: 0, low: 0, moderate: 0, high: 1, critical: 0, total: 1 } },
  });
  const res = evaluateAuditReports(policy, reports);
  assert.equal(res.ok, false);
  assert.match(res.failures.join('\n'), /demo-apps\/demoapp001-react-ui/);
  assert.match(res.failures.join('\n'), /react-router/);
  assert.match(res.failures.join('\n'), /GHSA-2rq8-3rm6-2w8f/);
});

test('production low vulnerability fails with zero exceptions allowed', () => {
  const reports = cleanReports();
  reports.node['packages/api-client'].prod = JSON.stringify({
    auditReportVersion: 2,
    vulnerabilities: {
      'openapi-fetch': { severity: 'low', via: [{ url: 'https://github.com/advisories/GHSA-test-low', severity: 'low' }] },
    },
    metadata: { vulnerabilities: { info: 0, low: 1, moderate: 0, high: 0, critical: 0, total: 1 } },
  });
  const res = evaluateAuditReports(policy, reports);
  assert.equal(res.ok, false);
  assert.match(res.failures.join('\n'), /packages\/api-client.*openapi-fetch.*\[low\]/);
});

test('Control 1b: unexempted high dev advisory in harness-serenity fails and names target and package', () => {
  const reports = cleanReports();
  reports.node['test-harnesses/harness-serenity'].full = JSON.stringify({
    auditReportVersion: 2,
    vulnerabilities: {
      'follow-redirects': {
        severity: 'high',
        via: [{ url: 'https://github.com/advisories/GHSA-mrwp-f3q8-3g9p', severity: 'high' }],
      },
    },
    metadata: { vulnerabilities: { info: 0, low: 0, moderate: 0, high: 1, critical: 0, total: 1 } },
  });
  const res = evaluateAuditReports(policy, reports);
  assert.equal(res.ok, false);
  assert.match(res.failures.join('\n'), /test-harnesses\/harness-serenity/);
  assert.match(res.failures.join('\n'), /follow-redirects/);
});

test('unexempted critical dev advisory in react-ui fails', () => {
  const reports = cleanReports();
  reports.node['demo-apps/demoapp001-react-ui'].full = JSON.stringify({
    auditReportVersion: 2,
    vulnerabilities: {
      vite: {
        severity: 'critical',
        via: [{ url: 'https://github.com/advisories/GHSA-p4f5-76q4-ffq7', severity: 'critical' }],
      },
    },
    metadata: { vulnerabilities: { info: 0, low: 0, moderate: 0, high: 0, critical: 1, total: 1 } },
  });
  const res = evaluateAuditReports(policy, reports);
  assert.equal(res.ok, false);
  assert.match(res.failures.join('\n'), /demo-apps\/demoapp001-react-ui.*vite.*\[critical\]/);
});

test('new high advisory on an exempted root package fails because allowlist checks exact GHSA URLs', () => {
  const reports = cleanReports();
  const rootFull = JSON.parse(reports.node['.'].full);
  rootFull.vulnerabilities.lodash.via.push({ url: 'https://github.com/advisories/GHSA-new-9999-xxxx', severity: 'high' });
  reports.node['.'].full = JSON.stringify(rootFull);
  const res = evaluateAuditReports(policy, reports);
  assert.equal(res.ok, false);
  assert.match(res.failures.join('\n'), /GHSA-new-9999-xxxx/);
});

test('DR-051 root exception does not apply to another package target', () => {
  const reports = cleanReports();
  reports.node.fixtures.full = JSON.stringify({
    auditReportVersion: 2,
    vulnerabilities: {
      lodash: {
        severity: 'high',
        via: [{ url: 'https://github.com/advisories/GHSA-r5fr-rjxr-66jc', severity: 'high' }],
      },
    },
    metadata: { vulnerabilities: { info: 0, low: 0, moderate: 0, high: 1, critical: 0, total: 1 } },
  });
  const res = evaluateAuditReports(policy, reports);
  assert.equal(res.ok, false);
  assert.match(res.failures.join('\n'), /fixtures.*lodash/);
});

test('Control 1c: simulated vulnerable NuGet package fails and names project and package', () => {
  const reports = cleanReports();
  reports.dotnet['demo-apps/demoapp001-dotnet-api/CreditDashboard.sln'] = JSON.stringify({
    version: 1,
    parameters: '--vulnerable --include-transitive',
    projects: [
      {
        path: 'CreditDashboard.Api/CreditDashboard.Api.csproj',
        frameworks: [
          {
            framework: 'net10.0',
            transitivePackages: [
              {
                id: 'System.Text.Json',
                resolvedVersion: '8.0.0',
                vulnerabilities: [{ severity: 'High', advisoryurl: 'https://github.com/advisories/GHSA-hh2w-p6rv-p4g7' }],
              },
            ],
          },
        ],
      },
    ],
  });
  const res = evaluateAuditReports(policy, reports);
  assert.equal(res.ok, false);
  assert.match(res.failures.join('\n'), /CreditDashboard\.Api\.csproj/);
  assert.match(res.failures.join('\n'), /System\.Text\.Json@8\.0\.0/);
});

test('Control 1d: malformed JSON, npm audit error object, missing target, and dotnet problems all fail closed', () => {
  const malformed = cleanReports();
  malformed.node.fixtures.prod = '{not valid json';
  assert.equal(evaluateAuditReports(policy, malformed).ok, false);

  const npmError = cleanReports();
  npmError.node['.'].full = JSON.stringify({ error: { code: 'ENOAUDIT', summary: 'registry unreachable' } });
  const npmErrRes = evaluateAuditReports(policy, npmError);
  assert.equal(npmErrRes.ok, false);
  assert.match(npmErrRes.failures.join('\n'), /registry unreachable/);

  const missingTarget = cleanReports();
  delete missingTarget.node['packages/api-client'];
  const missRes = evaluateAuditReports(policy, missingTarget);
  assert.equal(missRes.ok, false);
  assert.match(missRes.failures.join('\n'), /packages\/api-client.*missing audit report/);

  const dotnetProblem = cleanReports();
  dotnetProblem.dotnet['demo-apps/demoapp001-dotnet-api/CreditDashboard.sln'] = JSON.stringify({
    version: 1,
    problems: [{ text: 'NU1900: Error occurred while getting package vulnerability data' }],
    projects: [{ path: 'CreditDashboard.Api.csproj' }],
  });
  const dnRes = evaluateAuditReports(policy, dotnetProblem);
  assert.equal(dnRes.ok, false);
  assert.match(dnRes.failures.join('\n'), /NU1900/);
});
