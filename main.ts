// Neon Coast GP — make.fun submission entry point.
//
// Run with Node 22 (native TypeScript stripping):
//   node main.ts
//
// It stages the playable game and its screenshots into the output
// directory, asks the official make.fun kit to build the dossier,
// and writes dossier.json alongside them.

import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

interface Caps {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
  game_path_max_bytes: number;
}

const GAME = {
  title: 'Neon Coast GP',
  slug: 'best-kart-racer-game-20261222-1600',
  tagline: 'Six karts, three laps, one glowing coastline: a neon night kart racer with stars, bananas and shields.',
  howToPlay: [
    'You start 4th on the grid at a neon-lit coastal circuit. Beat five rival',
    'karts over 3 laps. Drive with WASD or the arrow keys; hold Shift to drift',
    'through the lighthouse hairpin and the S-curves.',
    'Drive over glowing item orbs: stars boost you instantly, bananas can be',
    'dropped behind you with Space, and shields block one banana spin-out.',
    'Watch the lap counter, your live position and the minimap. Off-track',
    'grass slows you down, so keep it on the neon. First across the',
    'checkered line wins; your race time and best lap are on the results panel.',
  ].join('\n'),
};

// Official starter caps — do not raise these.
const caps: Caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const gameDir = join(rootDir, 'game');
const screenshotsDir = join(rootDir, 'screenshots');
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function stage(source: string, destination: string, label: string): void {
  if (!existsSync(source)) {
    console.warn(`[warn] ${label} not found at ${source} — skipping copy.`);
    return;
  }
  cpSync(source, destination, { recursive: true });
  console.log(`[stage] ${label}: ${source} -> ${destination}`);
}

function listScreenshots(): string[] {
  if (!existsSync(screenshotsDir)) return [];
  return readdirSync(screenshotsDir)
    .filter((name) => /\.(jpe?g|png|webp)$/i.test(name))
    .sort();
}

async function main(): Promise<void> {
  console.log(`\n${GAME.title}`);
  console.log(GAME.tagline);
  console.log(`\nHow to play:\n${GAME.howToPlay}\n`);

  mkdirSync(outputDir, { recursive: true });
  stage(gameDir, join(outputDir, 'game'), 'game');
  stage(screenshotsDir, join(outputDir, 'screenshots'), 'screenshots');

  const screenshots = listScreenshots();
  console.log(`\nScreenshots (${screenshots.length}):`);
  for (const name of screenshots) console.log(`  - screenshots/${name}`);
  if (screenshots.length < 3 || screenshots.length > 4) {
    console.warn(
      `[warn] Expected 3-4 screenshots, found ${screenshots.length}. ` +
        'Capture game/index.html?shot=1, ?shot=2 and ?shot=3 at 1280x720 before submitting.',
    );
  }

  // The kit library reads the staged game/ and screenshots/ under the
  // output directory and returns the dossier bytes for dossier.json.
  const dossierBytes = buildDossier(outputDir, caps);

  const dossierPath = join(outputDir, 'dossier.json');
  writeFileSync(dossierPath, dossierBytes);
  console.log(`\n[done] dossier written to ${dossierPath}`);
  console.log(`[done] staged output in ${outputDir} — ready for the official check.`);
}

await main();
