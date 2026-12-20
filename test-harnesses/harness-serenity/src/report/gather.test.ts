// version: 1 | created: 2026-12-20T20:06Z | project: credit-dashboard-sut | type: test | language: en-GB
// Negative-control and unit tests for scripts/report-gather.mjs (CDS-C3).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

import { gatherSerenityJson } from '../../scripts/report-gather.mjs';

function withTempRoot(fn: (root: string) => void) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cds-report-gather-'));
    try {
        fn(dir);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
}

test('gatherSerenityJson fails when a profile folder is missing', () => {
    withTempRoot((root) => {
        fs.mkdirSync(path.join(root, 'api'), { recursive: true });
        fs.writeFileSync(path.join(root, 'api', 'a.json'), '{}', 'utf8');
        const res = gatherSerenityJson({ serenityRoot: root });
        assert.equal(res.ok, false);
        assert.match(res.error ?? '', /reports\/serenity\/ui does not exist/);
    });
});

test('gatherSerenityJson fails closed when a profile folder holds zero JSON files', () => {
    withTempRoot((root) => {
        fs.mkdirSync(path.join(root, 'api'), { recursive: true });
        fs.mkdirSync(path.join(root, 'ui'), { recursive: true });
        fs.writeFileSync(path.join(root, 'api', 'notes.txt'), 'not json', 'utf8');
        fs.writeFileSync(path.join(root, 'ui', 'u.json'), '{}', 'utf8');
        const res = gatherSerenityJson({ serenityRoot: root });
        assert.equal(res.ok, false);
        assert.match(res.error ?? '', /reports\/serenity\/api holds no Serenity JSON files/);
    });
});

test('gatherSerenityJson fails when both profiles write the same JSON filename', () => {
    withTempRoot((root) => {
        fs.mkdirSync(path.join(root, 'api'), { recursive: true });
        fs.mkdirSync(path.join(root, 'ui'), { recursive: true });
        fs.writeFileSync(path.join(root, 'api', 'same.json'), '{"profile":"api"}', 'utf8');
        fs.writeFileSync(path.join(root, 'ui', 'same.json'), '{"profile":"ui"}', 'utf8');
        const res = gatherSerenityJson({ serenityRoot: root });
        assert.equal(res.ok, false);
        assert.match(res.error ?? '', /both profiles wrote same\.json/);
    });
});

test('gatherSerenityJson copies distinct JSON files from both profiles into all/', () => {
    withTempRoot((root) => {
        fs.mkdirSync(path.join(root, 'api'), { recursive: true });
        fs.mkdirSync(path.join(root, 'ui'), { recursive: true });
        fs.writeFileSync(path.join(root, 'api', 'a.json'), '{"id":"a"}', 'utf8');
        fs.writeFileSync(path.join(root, 'ui', 'u.json'), '{"id":"u"}', 'utf8');
        const res = gatherSerenityJson({ serenityRoot: root });
        assert.equal(res.ok, true);
        assert.equal(res.copied, 2);
        assert.equal(res.error, null);
        assert.deepEqual(fs.readdirSync(path.join(root, 'all')).sort(), ['a.json', 'u.json']);
    });
});
