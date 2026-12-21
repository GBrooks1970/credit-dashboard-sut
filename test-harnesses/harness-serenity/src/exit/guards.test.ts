// version: 1 | created: 2026-12-20T20:06Z | project: credit-dashboard-sut | type: test | language: en-GB
// Negative-control and unit tests for src/exit/guards.ts (CDS-C3).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { EXPECTED_EXIT_COUNTS, exitCountProblems, selectExitTargets } from './guards.js';

const sampleTargets = [
    { name: 'overview' },
    { name: 'overview, long summary folded' },
    { name: 'profile' },
] as const;

test('selectExitTargets fails when CDS_EXIT_ONLY matches no target', () => {
    const res = selectExitTargets(sampleTargets, 'no-such-page');
    assert.equal(res.targets.length, 0);
    assert.match(res.error ?? '', /CDS_EXIT_ONLY='no-such-page' matches no target/);
    assert.match(res.error ?? '', /overview; overview, long summary folded; profile/);
});

test('selectExitTargets prefers exact match over substring and supports substring and unfiltered runs', () => {
    const exact = selectExitTargets(sampleTargets, 'overview');
    assert.equal(exact.error, null);
    assert.deepEqual(exact.targets.map((t) => t.name), ['overview']);

    const sub = selectExitTargets(sampleTargets, 'summary');
    assert.equal(sub.error, null);
    assert.deepEqual(sub.targets.map((t) => t.name), ['overview, long summary folded']);

    const all = selectExitTargets(sampleTargets, undefined);
    assert.equal(all.error, null);
    assert.equal(all.targets.length, 3);
});

test('exitCountProblems fails on wrong whole-run counts and passes on exact (128, 294)', () => {
    assert.equal(exitCountProblems({ scans: 0, layoutChecks: 0 }).length, 1);
    assert.match(exitCountProblems({ scans: 127, layoutChecks: 294 })[0] ?? '', /expected 128 axe scans and 294 layout checks, ran 127 and 294/);
    assert.match(exitCountProblems({ scans: 128, layoutChecks: 293 })[0] ?? '', /expected 128 axe scans and 294 layout checks, ran 128 and 293/);
    assert.deepEqual(exitCountProblems({ scans: EXPECTED_EXIT_COUNTS.scans, layoutChecks: EXPECTED_EXIT_COUNTS.layoutChecks }), []);
});

test('exitCountProblems skips whole-run count check when filtered by CDS_EXIT_ONLY', () => {
    assert.deepEqual(exitCountProblems({ only: 'overview', scans: 2, layoutChecks: 6 }), []);
});
