// Hands Sundown Sketches in (Node 22, standard library only). The game is game/, plain static
// files a desktop browser plays offline; this program copies game/ and screenshots/ to the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR anywhere else) and writes dossier.json there
// with the kit's own buildDossier, unchanged under vendor/.
//
//   node serve.ts                                        play it on http://localhost:8080
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts  write the entry locally

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The gate's limits: the dossier text, the screenshots and the size of game/. */
const limits: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copies a directory of the repository into the output, if it is there. */
function copyInto(name: string): void {
  const from = join(repoDir, name);
  if (existsSync(from)) cpSync(from, join(outputDir, name), { recursive: true });
  else mkdirSync(join(outputDir, name), { recursive: true });
}

/** One line per screenshot with its size, so a local run shows what goes before the judge. */
function describeScreenshots(): string[] {
  const dir = join(outputDir, 'screenshots');
  return readdirSync(dir)
    .filter((name) => !name.startsWith('.'))
    .sort()
    .map((name) => `  ${name} ${statSync(join(dir, name)).size} bytes`);
}

mkdirSync(outputDir, { recursive: true });
copyInto('game');
copyInto('screenshots');

try {
  const dossier = buildDossier(outputDir, limits);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`dossier.json written (${Buffer.byteLength(dossier)} bytes) with screenshots:`);
  for (const line of describeScreenshots()) console.log(line);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // the grader keeps a run's output to itself, so a local run is where this is read
  console.error(`the dossier was refused: ${err.message}`);
  process.exitCode = 1;
}
