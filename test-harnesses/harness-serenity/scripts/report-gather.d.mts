export interface GatherResult {
    ok: boolean;
    copied: number;
    error: string | null;
}

export function gatherSerenityJson(options: { serenityRoot: string; profiles?: readonly string[] }): GatherResult;
