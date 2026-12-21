export function resolveFeaturePaths(featuresDir: string, features: readonly string[]): string[];
export function missingFeaturePaths(featuresDir: string, requested: string, features: readonly string[]): string[];
export function zeroFinishedScenarioProblem(reportPath: string): string | null;
