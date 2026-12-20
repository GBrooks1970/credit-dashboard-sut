// version: 9 | created: 2026-10-05T20:28Z | project: credit-dashboard-sut | type: tool | language: en-GB
// Validates the persona and test-user fixtures against persona.schema.json, which references the
// OpenAPI contract's component schemas, then runs the rule cross-checks in API specification v8, section 9.1.
// Also validates the override samples in overrides/ against the contract's PersonaOverrides, applies each to
// its base persona and re-runs the checks, except the two persona conventions API spec v6 section 6.5 exempts.
// Also checks bug-flags.json against the contract's BugFlag enum and against the files its catchers name (decision brief 13).
// Run: npm ci && npm run check   (from this folder). Exit code 0 means every check passed.
import { whyTooGeneric } from './failswith.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const defaultHere = path.dirname(fileURLToPath(import.meta.url));
const defaultRoot = path.resolve(defaultHere, '..');

// Rule helpers, written independently of the generator so the two can disagree.
const roundHalfUpPercent = (balance, limit) => Math.floor((200 * balance + limit) / (2 * limit)); // BR-03
const maskOf = (source) => '*' + source.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(-4).padStart(4, '0'); // BR-09
const monthOf = (iso) => iso.slice(0, 7);
const addMonths = (month, n) => {
  const [y, m] = month.split('-').map(Number);
  const t = y * 12 + (m - 1) + n;
  return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`;
};
// BR-13 (DR-012): close date plus six calendar years; 29 February falls back to 28 February.
const sixYearsAfter = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  const leap = (n) => (n % 4 === 0 && n % 100 !== 0) || n % 400 === 0;
  const day = m === 2 && d === 29 && !leap(y + 6) ? 28 : d;
  return `${y + 6}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
};

export function runFixtureChecks({ rootDir = defaultRoot, fixturesDir = path.join(rootDir, 'fixtures') } = {}) {
  const here = fixturesDir;
  const repoRoot = rootDir;
  const contract = YAML.parse(fs.readFileSync(path.join(repoRoot, 'DOCS', '.architecture', 'openapi.yaml'), 'utf8'));
  const personaSchema = JSON.parse(fs.readFileSync(path.join(here, 'persona.schema.json'), 'utf8'));
  const SCHEMA_ID = personaSchema.$id;
  const CONTRACT_ID = new URL('contract', SCHEMA_ID).href;

  const ajv = new Ajv2020({ strict: false, allErrors: true });
  addFormats(ajv);
  ajv.addSchema({ $id: CONTRACT_ID, components: contract.components });
  ajv.addSchema(personaSchema);
  const validatePersona = ajv.getSchema(SCHEMA_ID);
  const validateUsers = ajv.getSchema(`${SCHEMA_ID}#/$defs/UsersFile`);
  const validateOverrideSample = ajv.getSchema(`${SCHEMA_ID}#/$defs/OverrideSample`);
  const contractSchema = (name) => ajv.getSchema(`${CONTRACT_ID}#/components/schemas/${name}`);

  const failures = [];
  let checks = 0;
  const check = (ok, where, message) => { checks++; if (!ok) failures.push(`${where}: ${message}`); };

  // Rule checks for one persona document. personaOnly switches on the two conventions that apply to
  // persona fixtures but not to overrides (API spec v6 section 6.5): changes stored newest first (BR-11)
  // and closed accounts inside the six-year window (BR-13). ownerOf maps account ID to its owning file.
  function checkPersonaRules(p, where, { personaOnly, ownerOf }) {
    const asAtDate = p.asAt.slice(0, 10);
    const asAtMonth = monthOf(p.asAt);
    const asAtYear = Number(p.asAt.slice(0, 4));
    let accountCount = 0;
    for (const b of p.bureaux) {
      const bw = `${where} ${b.id}`;
      check(b.nextRefreshDate >= asAtDate, bw, 'BR-08: nextRefreshDate is before asAt');
      const months = b.scoreHistory.map((h) => h.month);
      const expected = Array.from({ length: 12 }, (_, i) => addMonths(asAtMonth, i - 11));
      check(JSON.stringify(months) === JSON.stringify(expected), bw, `BR-02: history months ${months[0]}..${months.at(-1)} are not the 12 months ending ${asAtMonth}`);
      if (personaOnly) {
        const changeDates = b.changes.map((c) => c.date);
        check(changeDates.every((d, i) => i === 0 || changeDates[i - 1] >= d), bw, 'BR-11: changes are not newest first');
      }
      for (const list of ['changes', 'searches', 'accounts']) {
        check(new Set(b[list].map((x) => x.id)).size === b[list].length, bw, `${list} IDs are not unique`);
      }
      for (const a of b.accounts) {
        accountCount++;
        const aw = `${bw} ${a.id}`;
        const owner = ownerOf(a.id);
        check(owner === undefined, aw, `BR-15: account ID also used in ${owner}`);
        const bal = a.balance.amountMinor;
        const lim = a.limit ? a.limit.amountMinor : null;
        const raw = lim ? roundHalfUpPercent(bal, lim) : null;
        const shown = raw === null ? null : Math.max(raw, 0);
        check(a.utilisation === shown, aw, `BR-03/BR-06: utilisation ${a.utilisation}, expected ${shown}`);
        check(a.utilisationRaw === undefined || a.utilisationRaw === raw, aw, `BR-06: utilisationRaw ${a.utilisationRaw}, expected ${raw}`);
        if (a.type === 'loan' && lim === null) check(a.includedInTotals === false, aw, 'BR-05: loan without a limit is included in totals');
        if (a.sourceMask !== undefined) check(a.maskedNumber === maskOf(a.sourceMask), aw, `BR-09: mask of '${a.sourceMask}' is ${maskOf(a.sourceMask)}, stored ${a.maskedNumber}`);
        for (const m of a.missedMonths) {
          const y = Number(m.slice(0, 4));
          check(y >= asAtYear - 6 && m <= asAtMonth, aw, `BR-12: missed month ${m} is outside the seven-year window`);
          check(m >= monthOf(a.openedDate), aw, `BR-12: missed month ${m} is before the account opened`);
        }
        if (a.closed) {
          check(a.status === 'closed' && a.closedDate, aw, 'BR-13: closed account needs status closed and a close date');
          // The BR-13 scenarios need a stored balance to see it reported as 0, and the BR-04 scenarios a limit to see it left out of the totals; with either at 0 a service that gets it wrong passes (CDS-38 R2-B-04).
          check(a.balance.amountMinor !== 0 && lim !== null && lim !== 0, aw, 'BR-13/BR-04: a closed account needs a non-zero stored balance and a non-zero limit');
          if (personaOnly) check(asAtDate < sixYearsAfter(a.closedDate), aw, 'BR-13: closed more than six years before asAt, so it would not be listed');
        }
        const histMonths = a.balanceHistory.map((h) => h.month);
        check(histMonths.every((m, i) => i === 0 || histMonths[i - 1] < m), aw, 'balance history is not oldest first');
      }
    }
    return accountCount;
  }

  // Users
  const usersFile = JSON.parse(fs.readFileSync(path.join(here, 'users.json'), 'utf8'));
  check(validateUsers(usersFile), 'users.json', ajv.errorsText(validateUsers.errors));
  const users = usersFile.users;
  check(new Set(users.map((u) => u.username)).size === users.length, 'users.json', 'usernames are not unique');
  check(new Set(users.map((u) => u.id)).size === users.length, 'users.json', 'user IDs are not unique');

  // Personas
  const personaNames = contract.components.schemas.Persona.enum;
  const dir = path.join(here, 'personas');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort() : [];
  check(JSON.stringify(files) === JSON.stringify(personaNames.map((p) => `${p}.json`).sort()),
    'personas/', `expected one file per Persona value (${personaNames.join(', ')}), found ${files.join(', ')}`);

  const allAccountIds = new Map();
  const personas = new Map();
  const summary = [];
  for (const file of files) {
    const where = `personas/${file}`;
    const p = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    if (!validatePersona(p)) { check(false, where, ajv.errorsText(validatePersona.errors)); continue; }
    check(file === `${p.persona}.json`, where, `file name does not match persona '${p.persona}'`);
    personas.set(p.persona, p);
    const accountCount = checkPersonaRules(p, where, {
      personaOnly: true,
      ownerOf: (id) => { const o = allAccountIds.get(id); allAccountIds.set(id, o ?? file); return o; },
    });

    // Compose with every user, exactly as the API would serve it (section 9.1)
    for (const u of users) {
      const uw = `${where} + ${u.username}`;
      const composed = {
        // greetingName (DR-036): the preferred name when set, otherwise the first word of the legal name.
        User: { id: u.id, displayName: u.displayName, greetingName: p.profile.preferredName ?? u.legalName.split(' ')[0], defaultBureauId: p.bureaux[0].id },
        Profile: {
          legalName: u.legalName, dateOfBirth: u.dateOfBirth, memberSince: p.profile.memberSince,
          preferredName: p.profile.preferredName, email: { address: u.email, status: p.profile.emailStatus },
          mobile: p.profile.mobile, address: p.profile.address, employment: p.profile.employment, finances: p.profile.finances,
        },
        PersonalDetails: { name: u.legalName, ...p.bureaux[0].personalDetails },
      };
      for (const [name, value] of Object.entries(composed)) {
        const v = contractSchema(name);
        check(v(value), uw, `composed ${name} invalid: ${ajv.errorsText(v.errors)}`);
      }
    }
    if (p.profile.mobile) {
      const n = Number(p.profile.mobile.lastDigits);
      check(n >= 0 && n <= 999, where, 'DR-010: mobile is outside 07700 900000 to 07700 900999');
    }
    summary.push(`${p.persona.padEnd(10)} bureaux ${p.bureaux.length}  accounts ${String(accountCount).padStart(2)}  latency ${p.behaviour.latencyMs}  fail ${p.behaviour.failReportEndpoints}`);
  }

  // Override samples (API spec v6 section 6.5): validate, apply to the base persona, re-check.
  const overrideDir = path.join(here, 'overrides');
  const overrideFiles = fs.existsSync(overrideDir) ? fs.readdirSync(overrideDir).filter((f) => f.endsWith('.json')).sort() : [];
  for (const file of overrideFiles) {
    const where = `overrides/${file}`;
    const sample = JSON.parse(fs.readFileSync(path.join(overrideDir, file), 'utf8'));
    if (!validateOverrideSample(sample)) { check(false, where, ajv.errorsText(validateOverrideSample.errors)); continue; }
    const base = personas.get(sample.base);
    if (!base) { check(false, where, `base persona '${sample.base}' not loaded`); continue; }
    const merged = structuredClone(base);
    let known = true;
    for (const o of sample.overrides.bureaux) {
      const b = merged.bureaux.find((x) => x.id === o.id);
      check(b !== undefined, where, `unknown bureau '${o.id}' in ${sample.base}`);
      if (!b) { known = false; continue; }
      for (const list of ['accounts', 'changes', 'searches']) if (o[list]) b[list] = o[list];
    }
    if (!known) continue;
    check(validatePersona(merged), where, `merged persona invalid: ${ajv.errorsText(validatePersona.errors)}`);
    // An override may reuse its base persona's own account IDs, never another persona's (BR-15).
    const accountCount = checkPersonaRules(merged, where, {
      personaOnly: false,
      ownerOf: (id) => { const o = allAccountIds.get(id); return o && o !== `${sample.base}.json` ? o : undefined; },
    });
    summary.push(`override  ${file.replace('.json', '').padEnd(24)} on ${sample.base.padEnd(10)} accounts ${String(accountCount).padStart(2)}`);
  }

  // Bug flags (decision brief 13, DR-064): bug-flags.json lists every flag in the contract exactly once, says where it lives, and
  // for an implemented flag names the committed checks that must go red when it is on. The files and names must exist.
  const flagFile = JSON.parse(fs.readFileSync(path.join(here, 'bug-flags.json'), 'utf8'));
  const contractFlags = contract.components.schemas.BugFlag.enum;
  const listed = flagFile.flags.map((f) => f.flag);
  check(new Set(listed).size === listed.length, 'bug-flags.json', 'a flag is listed twice');
  for (const flag of contractFlags) check(listed.includes(flag), 'bug-flags.json', `the contract's flag '${flag}' has no entry`);
  for (const flag of listed) check(contractFlags.includes(flag), 'bug-flags.json', `'${flag}' is not a flag in the contract`);
  const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, (c) => '\\' + c);
  const seenFailsWith = new Map();
  for (const entry of flagFile.flags) {
    const where = `bug-flags.json ${entry.flag}`;
    check(['A', 'B', 'C'].includes(entry.group), where, 'group must be A, B or C');
    check(['service', 'ui'].includes(entry.layer), where, 'layer must be service or ui');
    check(['implemented', 'pending'].includes(entry.status), where, 'status must be implemented or pending');
    if (entry.status === 'pending') { check(!entry.catchers, where, 'a pending flag has no catchers yet'); continue; }
    check(Array.isArray(entry.catchers) && entry.catchers.length > 0, where, 'an implemented flag needs at least one catcher');
    for (const c of entry.catchers ?? []) {
      check(typeof c.failsWith === 'string' && c.failsWith.length > 0 && c.failsWith !== 'TBD', where, 'a catcher records the failure it must produce (failsWith)');
      // Specific enough to tell the flag's defect from a broken page (CDS-48 A-02); a visual check's image name is its own, page-changed, kind.
      if (typeof c.failsWith === 'string') { const why = whyTooGeneric(c.failsWith, c.kind); check(why === null, where, `failsWith '${c.failsWith}' is too generic: ${why}`); }
      if (typeof c.failsWith === 'string') {
        // Specific to the flag (CDS-38 R2-B-03): no other catcher records the same text, and the text holds a location or a value
        // (a quote, a path or a digit), so a message any other defect could also produce, such as 'must be integer', is refused.
        check(!seenFailsWith.has(c.failsWith), where, `failsWith '${c.failsWith}' is also recorded for ${seenFailsWith.get(c.failsWith)}, so it does not tell the two flags apart`);
        seenFailsWith.set(c.failsWith, entry.flag);
        check(/['"/\d]/.test(c.failsWith), where, `failsWith '${c.failsWith}' names no location or value (a quote, a path or a digit), so another defect could produce it`);
      }
      if (c.kind === 'scenario') {
        const file = path.join(repoRoot, 'features-shared', c.feature);
        const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
        const found = new RegExp(`Scenario( Outline)?: ${escapeRegExp(c.name)}\\s*$`, 'm').test(text);
        check(found, where, `scenario '${c.name}' not found in ${c.feature}`);
        check(['api', 'ui'].includes(c.profile), where, 'a scenario catcher names its profile (api or ui)');
        // A failure text the feature file itself holds is printed by every run, defect or not, so it proves nothing (CDS-38 B-03).
        check(!text.includes(c.failsWith), where, `failsWith '${c.failsWith}' occurs in ${c.feature}, so a run prints it with no defect`);
      } else if (c.kind === 'component-test') {
        const file = path.join(repoRoot, c.file);
        // The test is declared with exactly this name (it/test, any modifier), not merely mentioned in a comment (B-26).
        const declared = fs.existsSync(file) && new RegExp(`\\b(it|test)(\\.\\w+)*\\(\\s*(['"\x60])${escapeRegExp(c.name)}\\3`).test(fs.readFileSync(file, 'utf8'));
        check(declared, where, `test '${c.name}' is not declared with it(...) or test(...) in ${c.file}`);
      } else if (c.kind === 'exit-check') {
        // An exit-check catcher names one target of the exit run (CDS-41); the exit run is a script, so the target is read from its source.
        // The targets live in targets.ts since CDS-43 (the visual checks share them); the run itself is exit-checks.ts.
        const exitDir = path.join(repoRoot, 'test-harnesses', 'harness-serenity', 'src', 'exit');
        const source = fs.readFileSync(path.join(exitDir, 'exit-checks.ts'), 'utf8') + fs.readFileSync(path.join(exitDir, 'targets.ts'), 'utf8');
        check(typeof c.target === 'string' && source.includes(`name: '${c.target}'`), where, `exit target '${c.target}' is not a target in exit-checks.ts or targets.ts`);
        const rules = fs.readFileSync(path.join(repoRoot, 'test-harnesses', 'harness-serenity', 'src', 'exit', 'semantic-rules.ts'), 'utf8');
        check(!source.includes(c.failsWith) && !rules.includes(c.failsWith), where, `failsWith '${c.failsWith}' occurs in exit-checks.ts, targets.ts or semantic-rules.ts as written; it must be a message the run builds`);
      } else if (c.kind === 'visual-check') {
        // A visual-check catcher names one case of the visual checks (CDS-43): a page, a width and a theme that src/visual/cases.ts has.
        const cases = fs.readFileSync(path.join(repoRoot, 'test-harnesses', 'harness-serenity', 'src', 'visual', 'cases.ts'), 'utf8');
        check(typeof c.page === 'string' && cases.includes(`'${c.page}'`), where, `visual page '${c.page}' is not a page in src/visual/cases.ts`);
        check([375, 1280].includes(c.width) && ['light', 'dark'].includes(c.theme), where, 'a visual-check catcher names its width (375 or 1280) and its theme (light or dark)');
        check(typeof c.failsWith === 'string' && c.failsWith.endsWith('-actual.png'), where, `failsWith '${c.failsWith}' must be the name of the image the failed case writes (...-actual.png)`);
        check(!cases.includes(c.failsWith), where, `failsWith '${c.failsWith}' occurs in cases.ts as written; it must be a name the run builds`);
      } else {
        check(false, where, `unknown catcher kind '${c.kind}'`);
      }
    }
  }
  // UI specification section 8 names, for each UI flag it lists, what catches it; it must say what the registry says (CDS-38 R2-C-08).
  const uiSpec = fs.readFileSync(path.join(repoRoot, 'DOCS', '.design', 'ui-specification.md'), 'utf8');
  for (const row of uiSpec.matchAll(/^\| `([a-z0-9-]+)` \| .* \| (.*) \|\s*$/gm)) {
    const entry = flagFile.flags.find((f) => f.flag === row[1] && f.layer === 'ui');
    if (!entry) continue;
    const where = `ui-specification.md section 8, ${entry.flag}`;
    if (entry.status === 'pending') check(row[2] === entry.plannedCatcher, where, `says '${row[2]}', the registry's plannedCatcher is '${entry.plannedCatcher}'`);
    else check((entry.catchers ?? []).every((c) => row[2].includes(c.name)), where, `does not name every catcher of the registry (${(entry.catchers ?? []).map((c) => c.name).join('; ')})`);
  }
  summary.push(`bug flags ${String(listed.length).padStart(2)} in the contract, ${flagFile.flags.filter((f) => f.status === 'implemented').length} implemented`);

  return {
    checks,
    failures,
    summary,
    personaCount: files.length,
    userCount: users.length,
    overrideCount: overrideFiles.length,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const res = runFixtureChecks();
  console.log(res.summary.join('\n'));
  console.log(`\n${res.personaCount} personas, ${res.userCount} users, ${res.overrideCount} override samples, ${res.checks} checks, ${res.failures.length} failures`);
  if (res.failures.length) {
    console.log(res.failures.map((f) => `  FAIL ${f}`).join('\n'));
    process.exit(1);
  }
}
