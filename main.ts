// main.ts — the entrypoint that hands Sunpatch Garden in to make.fun.
// One clear job: copy game/ and screenshots/ from this repository into the
// output directory and write /output/dossier.json with buildDossier from
// vendor/makefun-game.ts, using the caps this competition's gate enforces.
// Runs on Node 22, standard library only, no network.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The gate's caps for this competition (from competition.yaml / RULES.txt).
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyDir(name: string): void {
  const source = join(repoRoot, name);
  if (!existsSync(source)) {
    throw new Error(`main.ts: ${name}/ is missing from the repository`);
  }
  cpSync(source, join(outputDir, name), { recursive: true, dereference: false });
}

mkdirSync(outputDir, { recursive: true });
copyDir('game');
copyDir('screenshots');

const dossier = buildDossier(outputDir, CAPS);
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`main.ts: wrote ${join(outputDir, 'dossier.json')} (${dossier.length} bytes)`);
