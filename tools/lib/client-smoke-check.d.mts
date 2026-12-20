// Types for tools/lib/client-smoke-check.mjs, so TypeScript callers (tools/client-smoke.ts) are type-checked without @types/node.
export interface ClientSmokeCalls {
  login: { response: { status: number }; data?: { token?: string } };
  totals: { response: { status: number }; data?: { includedCount?: number } };
  account: { response: { status: number }; data?: { id?: string } };
  bind: { response: { status: number } };
}

export function resolveContractPath(importMetaUrl: string): string;
export function evaluateClientSmokeResults(calls: ClientSmokeCalls): string[];
