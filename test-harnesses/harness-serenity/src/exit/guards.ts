// version: 1 | created: 2026-12-20T20:05Z | project: credit-dashboard-sut | type: tool | language: en-GB
// Pure target-selection and whole-run count guards for src/exit/exit-checks.ts (CDS-C3).

export const EXPECTED_EXIT_COUNTS = { scans: 128, layoutChecks: 294 } as const;

export function selectExitTargets<T extends { name: string }>(
    allTargets: readonly T[],
    only?: string,
): { targets: T[]; error: string | null } {
    if (!only) return { targets: [...allTargets], error: null };
    const matched = allTargets.some((t) => t.name === only)
        ? allTargets.filter((t) => t.name === only)
        : allTargets.filter((t) => t.name.includes(only));
    if (matched.length === 0) {
        return {
            targets: [],
            error: `exit checks: CDS_EXIT_ONLY='${only}' matches no target; the names are: ${allTargets.map((t) => t.name).join('; ')}`,
        };
    }
    return { targets: matched, error: null };
}

export function exitCountProblems(input: {
    only?: string;
    scans: number;
    layoutChecks: number;
    expected?: { scans: number; layoutChecks: number };
}): string[] {
    if (input.only) return [];
    const expected = input.expected ?? EXPECTED_EXIT_COUNTS;
    if (input.scans !== expected.scans || input.layoutChecks !== expected.layoutChecks) {
        return [
            `expected ${expected.scans} axe scans and ${expected.layoutChecks} layout checks, ran ${input.scans} and ${input.layoutChecks}`,
        ];
    }
    return [];
}
