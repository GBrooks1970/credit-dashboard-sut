// version: 1 | created: 2026-12-20T20:10Z | project: credit-dashboard-sut | type: tool | language: en-GB
// Pure check helpers and URL-safe contract path resolution for tools/client-smoke.ts (CDS-C4).
import { fileURLToPath } from 'node:url';

export function resolveContractPath(importMetaUrl) {
  return fileURLToPath(new URL('../DOCS/.architecture/openapi.yaml', importMetaUrl));
}

export function evaluateClientSmokeResults({ login, totals, account, bind }) {
  const failures = [];
  const expect = (ok, what) => { if (!ok) failures.push(what); };
  expect(login.response.status === 200 && typeof login.data?.token === 'string', `login: status ${login.response.status}`);
  expect(totals.response.status === 200 && typeof totals.data?.includedCount === 'number', `totals: status ${totals.response.status}`);
  expect(account.response.status === 200 && account.data?.id === 'acc_7f3k2q', `account: status ${account.response.status}`);
  expect(bind.response.status === 204, `persona binding: status ${bind.response.status}`);
  return failures;
}
