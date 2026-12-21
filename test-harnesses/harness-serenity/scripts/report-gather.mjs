// version: 1 | created: 2026-12-20T20:05Z | project: credit-dashboard-sut | type: tool | language: en-GB
// Pure gather helper for scripts/report.mjs (CDS-C3): copies api and ui Serenity JSON files into all/,
// failing closed when a profile folder is missing, holds zero .json files, or collides with another profile.
import fs from 'node:fs';
import path from 'node:path';

export function gatherSerenityJson({ serenityRoot, profiles = ['api', 'ui'] }) {
    const source = path.join(serenityRoot, 'all');
    fs.rmSync(source, { recursive: true, force: true });
    fs.mkdirSync(source, { recursive: true });
    let copied = 0;
    for (const profile of profiles) {
        const folder = path.join(serenityRoot, profile);
        if (!fs.existsSync(folder)) {
            return {
                ok: false,
                copied,
                error: `reports/serenity/${profile} does not exist: run npm run test:${profile} first`,
            };
        }
        const files = fs.readdirSync(folder).filter((f) => f.endsWith('.json')).sort();
        if (files.length === 0) {
            return {
                ok: false,
                copied,
                error: `reports/serenity/${profile} holds no Serenity JSON files: run npm run test:${profile} first`,
            };
        }
        for (const name of files) {
            const target = path.join(source, name);
            if (fs.existsSync(target)) {
                return { ok: false, copied, error: `both profiles wrote ${name}` };
            }
            fs.copyFileSync(path.join(folder, name), target);
            copied++;
        }
    }
    return { ok: true, copied, error: null };
}
