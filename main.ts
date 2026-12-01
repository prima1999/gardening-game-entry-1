// Sunpatch Garden — entry program: hands the game in.
// Copies game/ and screenshots/ into the output directory and writes the
// dossier the kit library builds from them, byte for byte like the scorer.

import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const repoRoot = new URL('.', import.meta.url).pathname;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function clearInside(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function handIn() {
  mkdirSync(outDir, { recursive: true });
  clearInside(outDir);
  const gameSrc = join(repoRoot, 'game');
  const shotsSrc = join(repoRoot, 'screenshots');
  cpSync(gameSrc, join(outDir, 'game'), { recursive: true });
  if (existsSync(shotsSrc)) {
    cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true });
  }
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`Sunpatch Garden handed in: dossier ${dossier.length} bytes.`);
}

handIn();
