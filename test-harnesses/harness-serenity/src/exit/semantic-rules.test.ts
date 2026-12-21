// version: 3 | created: 2026-10-22T16:30Z | project: credit-dashboard-sut | type: test | language: en-GB
// The semantic rules on hand-made pages (CDS-48, review findings A-05 and A-06): each page is one a reviewer used to show a rule missing a
// defect its flag models, or flagging something fine. They run in a real browser, so this file runs where one is installed (the `ui` CI
// job and a developer's machine: `npm run test:rules`), not in `verify`.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import { chromium, type Browser, type Page } from 'playwright';

import { SEMANTIC_RULES } from './semantic-rules.js';

let browser: Browser;
let page: Page;

before(async () => {
    browser = await chromium.launch({ headless: true, executablePath: process.env.HARNESS_BROWSER_PATH || undefined });
    page = await browser.newPage();
});
after(async () => {
    await browser?.close();
});

async function problemsOn(html: string): Promise<string[]> {
    await page.setContent(html);
    return (await page.evaluate(SEMANTIC_RULES)) as string[];
}

/** A utilisation bar as the application draws it: the figure in a paragraph before it, a track, and a fill whose width is a percentage of it. */
const bar = (opts: { text?: string; now: number; width: number; name?: string }) =>
    `<main><p>${opts.text ?? `${opts.now}% used`}</p>` +
    `<div data-testid="account-util-bar-creditcard" role="progressbar" aria-label="${opts.name ?? 'Credit cards utilisation'}" aria-valuemin="0" aria-valuemax="${Math.max(100, opts.now)}" aria-valuenow="${opts.now}" style="display:block;width:200px;height:10px">` +
    `<div style="display:block;height:10px;width:${opts.width}%"></div></div></main>`;

const table = (cells: string[]) =>
    `<main><table data-testid="history-chart-table"><tbody>${cells.map((c) => `<tr><th scope="row">May 2026</th><td>${c}</td></tr>`).join('')}</tbody></table></main>`;

test('a bar whose value, text and drawn width agree has no problem', async () => {
    assert.deepEqual(await problemsOn(bar({ now: 6, width: 6 })), []);
});

test('a bar drawn wider than its value is a problem even when the value and the text agree (A-05)', async () => {
    const problems = await problemsOn(bar({ now: 6, width: 13 }));
    assert.equal(problems.length, 1);
    assert.match(problems[0], /progress-value-matches-text/);
    assert.match(problems[0], /drawn 13% wide/);
});

test('a fill stops at full: a value over 100 drawn full has no problem, drawn short has (A-05)', async () => {
    assert.deepEqual(await problemsOn(bar({ now: 120, width: 100 })), []);
    const problems = await problemsOn(bar({ now: 120, width: 70 }));
    assert.equal(problems.length, 1);
    assert.match(problems[0], /drawn 70% wide/);
});

test('a name with money and a percentage that is the bar\'s own value is a good name (A-06)', async () => {
    assert.deepEqual(await problemsOn(bar({ now: 6, width: 6, name: 'Credit cards utilisation: 6% of a £6,100 limit' })), []);
});

test('a name with no figure is a good name', async () => {
    assert.deepEqual(await problemsOn(bar({ now: 6, width: 6, name: 'Credit cards utilisation' })), []);
});

test('a name whose percentage is another number is still a problem: the minor-units flag', async () => {
    const problems = await problemsOn(bar({ now: 83, width: 83, name: '423600% of 510000' }));
    assert.equal(problems.length, 1);
    assert.match(problems[0], /progress-name-matches-value/);
});

test('a chart table with a number, a money amount or "No score" in every cell has no problem', async () => {
    assert.deepEqual(await problemsOn(table(['650', '£4,236.00', 'No score'])), []);
});

test('a bar that fills its bordered track is drawn full: the track is measured inside its border (CDS-48 C-05)', async () => {
    const html = '<main><p>100% used</p><div data-testid="account-util-bar-creditcard" role="progressbar" aria-label="Credit cards utilisation" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100" style="display:block;width:60px;height:10px;border:2px solid #000"><div style="display:block;height:10px;width:100%"></div></div></main>';
    assert.deepEqual(await problemsOn(html), []);
});

test('a fuller name that also gives a limit is a good name when one of its percentages is the bar\'s own value (CDS-48 C-05)', async () => {
    assert.deepEqual(await problemsOn(bar({ now: 6, width: 6, name: 'Credit cards utilisation 6%, best kept under 30%' })), []);
    const problems = await problemsOn(bar({ now: 83, width: 83, name: '423600% of 510000 and under 30%' }));
    assert.equal(problems.length, 1);
    assert.match(problems[0], /progress-name-matches-value/);
});

test('a chart row\'s value is its last cell: a month written in a cell of its own is not a missing value (CDS-48 C-05)', async () => {
    const html = '<main><table data-testid="history-chart-table"><tbody><tr><td>May</td><td>650</td></tr><tr><td>June</td><td>No score</td></tr></tbody></table></main>';
    assert.deepEqual(await problemsOn(html), []);
});

test('an empty value cell and a value cell with no figure are different problems, so a flag can name the first (CDS-48 C-04)', async () => {
    const empty = await problemsOn(table(['650', '']));
    assert.equal(empty.length, 1);
    assert.match(empty[0], /has 1 of its rows with an empty value cell/);
    const words = await problemsOn(table(['650', 'n/a']));
    assert.equal(words.length, 1);
    assert.match(words[0], /has 1 of its rows whose value cell holds no figure/);
});

test('a chart table with an empty cell or a cell with no figure is a problem (A-05)', async () => {
    for (const cell of ['', 'n/a', '-', 'unknown']) {
        const problems = await problemsOn(table(['650', cell]));
        assert.equal(problems.length, 1, `cell '${cell}'`);
        assert.match(problems[0], /chart-table-has-values/);
    }
});

test('a bar missing adjacent percentage text or disagreeing with aria-valuenow is a problem (CDS-C4)', async () => {
    const missingPct = await problemsOn(bar({ text: 'Credit cards used', now: 6, width: 6 }));
    assert.equal(missingPct.length, 1);
    assert.match(missingPct[0], /progress-value-matches-text/);
    assert.match(missingPct[0], /has no percentage written beside it/);

    const mismatch = await problemsOn(bar({ text: '6% used', now: 13, width: 13 }));
    assert.equal(mismatch.length, 1);
    assert.match(mismatch[0], /progress-value-matches-text/);
    assert.match(mismatch[0], /has aria-valuenow 13 but the text beside it says 6%/);
});

test('no-placeholder-names rejects stand-in aria-labels and accepts real names (CDS-C4)', async () => {
    for (const label of ['placeholder', 'TODO', 'accessible label']) {
        const problems = await problemsOn(`<main><button data-testid="bad-btn" aria-label="${label}">Go</button></main>`);
        assert.equal(problems.length, 1, `label '${label}'`);
        assert.match(problems[0], /no-placeholder-names/);
    }
    assert.deepEqual(await problemsOn('<main><button data-testid="ok-btn" aria-label="Credit score overview">Go</button></main>'), []);
});

test('no-button-with-href rejects buttons carrying href and accepts plain buttons and links (CDS-C4)', async () => {
    const btnProblems = await problemsOn('<main><button data-testid="bad-btn" href="/x">Go</button></main>');
    assert.equal(btnProblems.length, 1);
    assert.match(btnProblems[0], /no-button-with-href/);

    const roleProblems = await problemsOn('<main><span data-testid="bad-role" role="button" href="/y">Go</span></main>');
    assert.equal(roleProblems.length, 1);
    assert.match(roleProblems[0], /no-button-with-href/);

    assert.deepEqual(await problemsOn('<main><button data-testid="ok-btn">Go</button><a data-testid="ok-link" href="/x">Link</a></main>'), []);
});

test('decorative-image-empty-alt rejects non-empty or missing alt and accepts empty alt (CDS-C4)', async () => {
    const nonEmpty = await problemsOn('<main><img data-testid="bad-img" data-decorative alt="icon"></main>');
    assert.equal(nonEmpty.length, 1);
    assert.match(nonEmpty[0], /decorative-image-empty-alt/);

    const missingAlt = await problemsOn('<main><img data-testid="missing-alt" data-decorative></main>');
    assert.equal(missingAlt.length, 1);
    assert.match(missingAlt[0], /decorative-image-empty-alt/);

    assert.deepEqual(await problemsOn('<main><img data-testid="ok-img" data-decorative alt=""></main>'), []);
});

test('form-controls-follow-text-size rejects mismatched control font size and accepts inherited size (CDS-C4)', async () => {
    const bad = await problemsOn('<main><div style="font-size:32px"><input data-testid="small-input" type="text" style="font-size:13px"></div></main>');
    assert.equal(bad.length, 1);
    assert.match(bad[0], /form-controls-follow-text-size/);

    assert.deepEqual(
        await problemsOn('<main><div style="font-size:32px"><input data-testid="match-input" type="text" style="font-size:inherit"></div></main>'),
        [],
    );
});
