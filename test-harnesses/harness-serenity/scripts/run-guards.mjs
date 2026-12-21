// version: 1 | created: 2026-12-20T20:05Z | project: credit-dashboard-sut | type: tool | language: en-GB
// Pure guard helpers for scripts/run.mjs (CDS-C3): validates requested feature paths before building
// and checks that a Cucumber NDJSON report recorded at least one finished scenario.
import fs from 'node:fs';
import path from 'node:path';

export function resolveFeaturePaths(featuresDir, features) {
    return features.map((f) => path.resolve(featuresDir, f.endsWith('.feature') ? f : `${f}.feature`));
}

export function missingFeaturePaths(featuresDir, requested, features) {
    if (requested === 'flags' || requested === 'visual') return [];
    return resolveFeaturePaths(featuresDir, features).filter((f) => !fs.existsSync(f));
}

export function zeroFinishedScenarioProblem(reportPath) {
    if (!fs.existsSync(reportPath)) {
        return 'harness: no scenario finished, so nothing was tested; a run that selects nothing is not a pass';
    }
    const content = fs.readFileSync(reportPath, 'utf8');
    const finished = content.split(/\r?\n/).filter((line) => line.includes('"testCaseFinished"')).length;
    if (finished === 0) {
        return 'harness: no scenario finished, so nothing was tested; a run that selects nothing is not a pass';
    }
    return null;
}
