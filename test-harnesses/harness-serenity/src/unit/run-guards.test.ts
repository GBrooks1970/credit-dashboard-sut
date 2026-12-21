// version: 1 | created: 2026-12-20T20:06Z | project: credit-dashboard-sut | type: test | language: en-GB
// Negative-control and unit tests for scripts/run-guards.mjs and scripts/run.mjs (CDS-C3).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { missingFeaturePaths, zeroFinishedScenarioProblem } from '../../scripts/run-guards.mjs';

const harnessDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const featuresDir = path.resolve(harnessDir, '..', '..', 'features-shared');

test('missingFeaturePaths flags a missing feature path and accepts an existing one', () => {
    const missing = missingFeaturePaths(featuresDir, 'api', ['does/not-exist']);
    assert.equal(missing.length, 1);
    assert.match(missing[0], /does[\\/]not-exist\.feature$/);

    const present = missingFeaturePaths(featuresDir, 'api', ['api/closed-accounts']);
    assert.deepEqual(present, []);
});

test('missingFeaturePaths ignores flags and visual modes whose arguments are not feature files', () => {
    assert.deepEqual(missingFeaturePaths(featuresDir, 'flags', ['rounding-down']), []);
    assert.deepEqual(missingFeaturePaths(featuresDir, 'visual', ['--update']), []);
});

test('zeroFinishedScenarioProblem fails on missing, empty, or zero-finished NDJSON and passes with finished events', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cds-run-guards-'));
    try {
        assert.match(zeroFinishedScenarioProblem(path.join(dir, 'missing.ndjson')) ?? '', /no scenario finished/);

        const emptyFile = path.join(dir, 'empty.ndjson');
        fs.writeFileSync(emptyFile, '', 'utf8');
        assert.match(zeroFinishedScenarioProblem(emptyFile) ?? '', /no scenario finished/);

        const noFinishedFile = path.join(dir, 'no-finished.ndjson');
        fs.writeFileSync(noFinishedFile, '{"testRunStarted":{"timestamp":{"seconds":1}}}\n{"testRunFinished":{"success":true}}\n', 'utf8');
        assert.match(zeroFinishedScenarioProblem(noFinishedFile) ?? '', /no scenario finished/);

        const goodFile = path.join(dir, 'good.ndjson');
        fs.writeFileSync(goodFile, '{"testRunStarted":{}}\n{"testCaseFinished":{"testCaseStartedId":"1"}}\n', 'utf8');
        assert.equal(zeroFinishedScenarioProblem(goodFile), null);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test('scripts/run.mjs fails fast with exit 1 when a named feature file does not exist', () => {
    const res = spawnSync(process.execPath, [path.join(harnessDir, 'scripts', 'run.mjs'), 'api', 'does/not-exist'], {
        cwd: harnessDir,
        encoding: 'utf8',
    });
    assert.equal(res.status, 1);
    assert.match(res.stderr, /no such feature file/);
});
