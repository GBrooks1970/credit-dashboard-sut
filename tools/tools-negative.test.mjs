// version: 1 | created: 2026-12-20T20:12Z | project: credit-dashboard-sut | type: test | language: en-GB
// Negative-control tests for root repository checks (CDS-C4): mock-smoke, client-smoke,
// generate-service-contract --check, and the visual-baselines.yml PNG guard.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';

import { evaluateClientSmokeResults, resolveContractPath } from './lib/client-smoke-check.mjs';
import { findDriftedFiles } from './lib/contract-drift.mjs';
import { evaluateMockOperationResponse, evaluateUnauthenticatedMeResponse } from './lib/mock-smoke-check.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// ---- 1. mock-smoke negative controls

test('evaluateMockOperationResponse fails on wrong status, sl-violations, invalid body, or malformed JSON', () => {
  const ajv = new Ajv2020({ strict: false, allErrors: true });
  ajv.addSchema({
    $id: 'contract',
    components: {
      schemas: {
        Sample: {
          type: 'object',
          required: ['id'],
          properties: { id: { type: 'string' } },
          additionalProperties: false,
        },
      },
    },
  });
  const op = { expected: 200, schemaPointer: 'contract#/components/schemas/Sample' };

  assert.deepEqual(evaluateMockOperationResponse(op, { status: 200, text: '{"id":"ok"}', slViolations: null }, ajv), []);

  const wrongStatus = evaluateMockOperationResponse(op, { status: 500, text: 'oops', slViolations: null }, ajv);
  assert.equal(wrongStatus.length, 1);
  assert.match(wrongStatus[0], /status 500, expected 200/);

  const violations = evaluateMockOperationResponse(op, { status: 200, text: '{"id":"ok"}', slViolations: '[{"code":"invalid"}]' }, ajv);
  assert.equal(violations.length, 1);
  assert.match(violations[0], /contract violations/);

  const invalidBody = evaluateMockOperationResponse(op, { status: 200, text: '{"id":123}', slViolations: null }, ajv);
  assert.equal(invalidBody.length, 1);
  assert.match(invalidBody[0], /body invalid/);

  const badJson = evaluateMockOperationResponse(op, { status: 200, text: '{not-json', slViolations: null }, ajv);
  assert.equal(badJson.length, 1);
  assert.match(badJson[0], /not valid JSON/);

  assert.equal(evaluateUnauthenticatedMeResponse(401), null);
  assert.match(evaluateUnauthenticatedMeResponse(200) ?? '', /status 200, expected 401/);
});

// ---- 2. client-smoke negative controls

test('evaluateClientSmokeResults passes valid responses and fails each broken call', () => {
  const valid = () => ({
    login: { response: { status: 200 }, data: { token: 'tok_123' } },
    totals: { response: { status: 200 }, data: { includedCount: 3 } },
    account: { response: { status: 200 }, data: { id: 'acc_7f3k2q' } },
    bind: { response: { status: 204 } },
  });
  assert.deepEqual(evaluateClientSmokeResults(valid()), []);

  const badLogin = valid();
  badLogin.login = { response: { status: 500 }, data: undefined };
  assert.deepEqual(evaluateClientSmokeResults(badLogin), ['login: status 500']);

  const badTotals = valid();
  badTotals.totals = { response: { status: 200 }, data: {} };
  assert.deepEqual(evaluateClientSmokeResults(badTotals), ['totals: status 200']);

  const badAccount = valid();
  badAccount.account = { response: { status: 200 }, data: { id: 'acc_wrong' } };
  assert.deepEqual(evaluateClientSmokeResults(badAccount), ['account: status 200']);

  const badBind = valid();
  badBind.bind = { response: { status: 422 } };
  assert.deepEqual(evaluateClientSmokeResults(badBind), ['persona binding: status 422']);
});

test('resolveContractPath decodes spaces cleanly via fileURLToPath', () => {
  const sampleUrl = process.platform === 'win32'
    ? 'file:///C:/repo%20with%20spaces/tools/client-smoke.ts'
    : 'file:///tmp/repo%20with%20spaces/tools/client-smoke.ts';
  const resolved = resolveContractPath(sampleUrl);
  assert.ok(resolved.includes('repo with spaces'), `expected decoded space in ${resolved}`);
  assert.ok(!resolved.includes('%20'), `expected no percent-encoding in ${resolved}`);
});

// ---- 3. generate-service-contract --check negative controls

test('findDriftedFiles detects missing or drifted contract files and normalises CRLF vs LF', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cds-service-drift-'));
  const committed = path.join(dir, 'committed');
  const generated = path.join(dir, 'generated');
  fs.mkdirSync(committed, { recursive: true });
  fs.mkdirSync(generated, { recursive: true });
  const files = ['contract.json', 'Contract.g.cs'];
  try {
    fs.writeFileSync(path.join(generated, 'contract.json'), '{"v":1}\n', 'utf8');
    fs.writeFileSync(path.join(generated, 'Contract.g.cs'), 'public class A {}\n', 'utf8');

    // Missing both committed files.
    assert.deepEqual(findDriftedFiles(committed, generated, files), ['contract.json', 'Contract.g.cs']);

    // Matching with CRLF in committed vs LF in generated -> zero drift.
    fs.writeFileSync(path.join(committed, 'contract.json'), '{"v":1}\r\n', 'utf8');
    fs.writeFileSync(path.join(committed, 'Contract.g.cs'), 'public class A {}\r\n', 'utf8');
    assert.deepEqual(findDriftedFiles(committed, generated, files), []);

    // Drift in Contract.g.cs -> reports only Contract.g.cs.
    fs.writeFileSync(path.join(committed, 'Contract.g.cs'), 'public class Old {}\n', 'utf8');
    assert.deepEqual(findDriftedFiles(committed, generated, files), ['Contract.g.cs']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---- 4. visual-baselines.yml PNG guard negative controls (preserving CDS-48 B-11)

function extractPngGuard() {
  const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'visual-baselines.yml'), 'utf8').replace(/\r\n/g, '\n');
  const match = workflow.match(/# BEGIN PNG GUARD\n([\s\S]*?)# END PNG GUARD/);
  assert.ok(match, 'visual-baselines.yml must contain # BEGIN PNG GUARD .. # END PNG GUARD');
  const script = match[1].replace(/^ {10}/gm, '');
  return { workflow, script };
}

function findWorkingBash() {
  // Prefer Git Bash on Windows (avoid WSL stub bash.exe if no distro is installed) and plain bash on POSIX.
  const candidates = process.platform === 'win32'
    ? ['C:\\Program Files\\Git\\bin\\bash.exe', 'C:\\Program Files\\Git\\usr\\bin\\bash.exe']
    : ['bash'];
  for (const candidate of candidates) {
    const probe = spawnSync(candidate, ['-c', 'shopt -s nullglob && echo ok'], { encoding: 'utf8' });
    if (!probe.error && probe.status === 0 && probe.stdout.trim() === 'ok') return candidate;
  }
  return null;
}

test('visual-baselines.yml push job preserves CDS-48 B-11 boundary and guards against empty/nested/non-PNG/forged inputs', () => {
  const { workflow, script } = extractPngGuard();

  // Structural assertions (always run on every OS): push job runs no project code or installs.
  const pushSection = workflow.slice(workflow.indexOf('\n  push:\n'));
  assert.doesNotMatch(pushSection, /\b(npm|npx|node|dotnet|python)\b/, 'push job with contents:write must run zero project code (CDS-48 B-11)');
  assert.match(script, /shopt -s nullglob/);
  assert.match(script, /mindepth 1 -type d/);
  assert.match(script, /! -name '\*\.png'/);
  assert.match(script, /-eq 0/);
  assert.match(script, /89504e470d0a1a0a/);

  const bash = findWorkingBash();
  if (!bash) {
    assert.notEqual(process.platform, 'linux', 'Linux CI must execute the extracted bash PNG guard');
    return;
  }

  const runGuard = (imagesDir) => spawnSync(bash, ['-euo', 'pipefail', '-c', script], {
    env: { ...process.env, IMAGES: imagesDir },
    encoding: 'utf8',
  });

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cds-png-guard-'));
  try {
    // (i) Empty directory -> must fail.
    const emptyDir = path.join(tmp, 'empty');
    fs.mkdirSync(emptyDir);
    const emptyRes = runGuard(emptyDir);
    assert.notEqual(emptyRes.status, 0, 'empty directory must fail');
    assert.match(emptyRes.stdout + emptyRes.stderr, /no PNG images/);

    // (ii) Non-PNG file -> must fail.
    const txtDir = path.join(tmp, 'txt');
    fs.mkdirSync(txtDir);
    fs.writeFileSync(path.join(txtDir, 'evil.txt'), 'hello', 'utf8');
    const txtRes = runGuard(txtDir);
    assert.notEqual(txtRes.status, 0, '.txt file must fail');
    assert.match(txtRes.stdout + txtRes.stderr, /not a PNG/);

    // (iii) Nested subdirectory -> must fail.
    const nestedDir = path.join(tmp, 'nested');
    fs.mkdirSync(path.join(nestedDir, 'sub'), { recursive: true });
    fs.writeFileSync(path.join(nestedDir, 'valid.png'), Buffer.from('89504e470d0a1a0a', 'hex'));
    const nestedRes = runGuard(nestedDir);
    assert.notEqual(nestedRes.status, 0, 'nested directory must fail');
    assert.match(nestedRes.stdout + nestedRes.stderr, /nested directory/);

    // (iv) Forged .png with plain text bytes -> must fail.
    const fakeDir = path.join(tmp, 'fake');
    fs.mkdirSync(fakeDir);
    fs.writeFileSync(path.join(fakeDir, 'forged.png'), 'not actually a png file', 'utf8');
    const fakeRes = runGuard(fakeDir);
    assert.notEqual(fakeRes.status, 0, 'forged .png must fail');
    assert.match(fakeRes.stdout + fakeRes.stderr, /not the PNG signature/);

    // (v) Valid PNG signature -> must pass.
    const validDir = path.join(tmp, 'valid');
    fs.mkdirSync(validDir);
    fs.writeFileSync(path.join(validDir, 'overview-1280-light.png'), Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex'));
    const validRes = runGuard(validDir);
    assert.equal(validRes.status, 0, `valid PNG must pass: ${validRes.stdout}\n${validRes.stderr}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
