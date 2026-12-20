// version: 1 | created: 2026-12-20T20:10Z | project: credit-dashboard-sut | type: tool | language: en-GB
// Pure drift check helper for packages/api-client/scripts/generate.mjs --check (CDS-C4).
import fs from 'node:fs';

export function checkCommittedSchema(targetPath, fresh) {
  if (!fs.existsSync(targetPath)) {
    return { ok: false, reason: 'committed schema file is missing' };
  }
  const committed = fs.readFileSync(targetPath, 'utf8').replace(/\r\n/g, '\n');
  const expected = fresh.replace(/\r\n/g, '\n');
  if (committed !== expected) {
    return { ok: false, reason: 'committed schema file differs from fresh generation' };
  }
  return { ok: true, reason: null };
}
