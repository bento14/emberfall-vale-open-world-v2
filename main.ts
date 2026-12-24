// main.ts — hands Emberfall Vale in: copies game/ and screenshots/ from this
// repository to /output (MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Node 22 standard library only; deterministic: same files in, same bytes out.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The bounty's caps: dossier text 160 KiB, at most 4 screenshots of 256 KiB,
// game/ at most 993 entries and 48 MiB, every game path at most 1000 bytes.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(here, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ beside main.ts`);
  cpSync(from, join(outDir, name), { recursive: true });
}
function countEntries(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    total += 1;
    if (entry.isDirectory()) total += countEntries(join(dir, entry.name));
  }
  return total;
}

mkdirSync(outDir, { recursive: true });
for (const stale of ['game', 'screenshots', 'dossier.json'])
  rmSync(join(outDir, stale), { recursive: true, force: true });
copyTree('game');
copyTree('screenshots');

const gameEntries = countEntries(join(outDir, 'game'));
if (gameEntries > CAPS.game_max_files)
  throw new Error(`game/ holds ${gameEntries} entries, over the ${CAPS.game_max_files} cap`);
const shots = readdirSync(join(outDir, 'screenshots')).filter((n) => !n.startsWith('.'));
if (shots.length < 3 || shots.length > CAPS.screenshots.max)
  throw new Error(`screenshots/ holds ${shots.length} images, want 3 or 4`);
for (const shot of shots) {
  const bytes = statSync(join(outDir, 'screenshots', shot)).size;
  if (bytes > CAPS.screenshots.max_bytes)
    throw new Error(`${shot} is ${bytes} bytes, over the ${CAPS.screenshots.max_bytes} cap`);
}

if (!existsSync(join(outDir, 'game', 'index.html')))
  throw new Error('game/index.html missing from the copied tree');
const dossier = buildDossier(outDir, CAPS);
if (dossier.length > 1572864) // the gate's 1.5 MiB dossier ceiling
  throw new Error(`dossier.json would be ${dossier.length} bytes, over 1.5 MiB`);
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`Emberfall Vale: game/ ${gameEntries} entries, ${shots.length} screenshots, ` +
  `dossier.json ${dossier.length} bytes -> ${outDir}`);
