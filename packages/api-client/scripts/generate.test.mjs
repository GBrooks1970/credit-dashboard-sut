// version: 1 | created: 2026-12-20T20:12Z | project: credit-dashboard-sut | type: test | language: en-GB
// Negative-control tests for packages/api-client/scripts/check-drift.mjs (CDS-C4).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

import { checkCommittedSchema } from './check-drift.mjs';

test('checkCommittedSchema fails when schema.d.ts is missing', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cds-client-drift-'));
  try {
    const res = checkCommittedSchema(path.join(dir, 'schema.d.ts'), 'export interface paths {}\n');
    assert.equal(res.ok, false);
    assert.match(res.reason ?? '', /missing/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('checkCommittedSchema fails when committed schema.d.ts differs from fresh generation', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cds-client-drift-'));
  try {
    const target = path.join(dir, 'schema.d.ts');
    fs.writeFileSync(target, 'export interface paths { old: true }\n', 'utf8');
    const res = checkCommittedSchema(target, 'export interface paths { fresh: true }\n');
    assert.equal(res.ok, false);
    assert.match(res.reason ?? '', /differs/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('checkCommittedSchema passes when content matches across CRLF and LF line endings', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cds-client-drift-'));
  try {
    const target = path.join(dir, 'schema.d.ts');
    fs.writeFileSync(target, 'line1\r\nline2\r\n', 'utf8');
    const res = checkCommittedSchema(target, 'line1\nline2\n');
    assert.equal(res.ok, true);
    assert.equal(res.reason, null);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
