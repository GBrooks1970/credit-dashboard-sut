// version: 1 | created: 2026-12-20T20:08Z | project: credit-dashboard-sut | type: test | language: en-GB
// Negative-control tests for fixtures/schema-check.mjs using disposable copies (CDS-C4).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { runFixtureChecks } from './schema-check.mjs';

const fixturesSrc = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(fixturesSrc, '..');

function withTempFixtures(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cds-fixtures-check-'));
  const copy = path.join(dir, 'fixtures');
  fs.mkdirSync(copy, { recursive: true });
  for (const name of ['persona.schema.json', 'users.json', 'bug-flags.json']) {
    fs.copyFileSync(path.join(fixturesSrc, name), path.join(copy, name));
  }
  fs.cpSync(path.join(fixturesSrc, 'personas'), path.join(copy, 'personas'), { recursive: true });
  fs.cpSync(path.join(fixturesSrc, 'overrides'), path.join(copy, 'overrides'), { recursive: true });
  try {
    fn(copy);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('runFixtureChecks passes on an unmodified copy of the committed fixtures', () => {
  withTempFixtures((fixturesDir) => {
    const res = runFixtureChecks({ rootDir: repoRoot, fixturesDir });
    assert.equal(res.failures.length, 0, res.failures.join('\n'));
    assert.ok(res.checks > 0);
  });
});

test('runFixtureChecks fails when personas/ is empty', () => {
  withTempFixtures((fixturesDir) => {
    const personasDir = path.join(fixturesDir, 'personas');
    for (const file of fs.readdirSync(personasDir)) fs.unlinkSync(path.join(personasDir, file));
    const res = runFixtureChecks({ rootDir: repoRoot, fixturesDir });
    assert.ok(res.failures.length > 0);
    assert.match(res.failures.join('\n'), /personas\/: expected one file per Persona value/);
  });
});

test('runFixtureChecks fails on a persona rule violation (wrong utilisation)', () => {
  withTempFixtures((fixturesDir) => {
    const drilldownPath = path.join(fixturesDir, 'personas', 'drilldown.json');
    const persona = JSON.parse(fs.readFileSync(drilldownPath, 'utf8'));
    const card = persona.bureaux[0].accounts.find((a) => typeof a.utilisation === 'number');
    assert.ok(card, 'expected an account with numeric utilisation');
    card.utilisation = (card.utilisation + 7) % 100;
    fs.writeFileSync(drilldownPath, JSON.stringify(persona, null, 2), 'utf8');
    const res = runFixtureChecks({ rootDir: repoRoot, fixturesDir });
    assert.ok(res.failures.length > 0);
    assert.match(res.failures.join('\n'), /BR-03\/BR-06: utilisation/);
  });
});

test('runFixtureChecks fails when bug-flags.json is empty', () => {
  withTempFixtures((fixturesDir) => {
    fs.writeFileSync(path.join(fixturesDir, 'bug-flags.json'), JSON.stringify({ flags: [] }), 'utf8');
    const res = runFixtureChecks({ rootDir: repoRoot, fixturesDir });
    assert.ok(res.failures.length >= 30);
    assert.match(res.failures.join('\n'), /bug-flags\.json: the contract's flag '.*' has no entry/);
  });
});
