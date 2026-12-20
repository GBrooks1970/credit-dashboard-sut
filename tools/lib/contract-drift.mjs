// version: 1 | created: 2026-12-20T20:10Z | project: credit-dashboard-sut | type: tool | language: en-GB
// Pure drift-comparison helper for tools/generate-service-contract.mjs --check (CDS-C4).
import fs from 'node:fs';
import path from 'node:path';

export const normaliseLineEndings = (text) => text.replace(/\r\n/g, '\n');

export function findDriftedFiles(committedDir, generatedDir, files) {
  return files.filter((f) => {
    const committedPath = path.join(committedDir, f);
    const generatedPath = path.join(generatedDir, f);
    if (!fs.existsSync(committedPath) || !fs.existsSync(generatedPath)) return true;
    const committed = normaliseLineEndings(fs.readFileSync(committedPath, 'utf8'));
    const generated = normaliseLineEndings(fs.readFileSync(generatedPath, 'utf8'));
    return committed !== generated;
  });
}
