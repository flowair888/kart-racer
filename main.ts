// Neon Coast GP — make.fun submission entry (Node 22+, standard library only).
//
// Stages this directory's game/ (a single self-contained index.html that
// runs offline in any modern browser) and screenshots/ into the output
// directory, then writes dossier.json with the vendored make.fun library.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { lstatSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const SLUG = 'best-kart-racer-game-20261222-1600';
const TITLE = 'Neon Coast GP';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy the playable game and its screenshots next to where dossier.json lands.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps, taken from the official kit starter unchanged:
// dossier text budget, at most 4 screenshots of 256 KiB each, and the
// game/ tree limits (file count, total bytes, per-path bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`${TITLE} (${SLUG}): staged game/ + screenshots/ and wrote dossier.json in ${out}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; list every problem we can
  // spot ourselves so one local run shows the whole fix list.
  console.error(`${TITLE} (${SLUG}): no dossier.json written — ${err.message}`);
  for (const problem of localProblems(out, caps)) console.error(`  ${problem}`);
  process.exitCode = 1;
}

/** Cheap local mirror of the caps: counts and sizes only, no content reads. */
function localProblems(dir: string, caps: DossierCaps): string[] {
  const problems: string[] = [];
  const num = (v: number): string => v.toLocaleString('en-US');

  const gameDir = join(dir, 'game');
  if (!existsSync(gameDir)) {
    problems.push('game/ is missing (it holds index.html and any assets)');
  } else {
    let entries = 0;
    let bytes = 0;
    let hasIndex = false;
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop() as string;
      for (const entry of readdirSync(rel === '' ? gameDir : join(gameDir, rel), { withFileTypes: true })) {
        const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
        entries += 1;
        if (Buffer.byteLength(path) > (caps.game_path_max_bytes ?? Infinity)) {
          problems.push(`game/${path} path is ${num(Buffer.byteLength(path))} bytes (max ${num(caps.game_path_max_bytes ?? 0)})`);
        }
        if (entry.isDirectory()) stack.push(path);
        else if (entry.isFile()) {
          bytes += lstatSync(join(gameDir, path)).size;
          if (path === 'index.html') hasIndex = true;
        } else {
          problems.push(`game/${path} is a link or special file (plain files only)`);
        }
      }
    }
    if (!hasIndex) problems.push('game/index.html is missing (the page a browser opens)');
    if (entries > (caps.game_max_files ?? Infinity)) {
      problems.push(`game/ has ${num(entries)} entries (max ${num(caps.game_max_files ?? 0)})`);
    }
    if (bytes > (caps.game_max_bytes ?? Infinity)) {
      problems.push(`game/ files total ${num(bytes)} bytes (max ${num(caps.game_max_bytes ?? 0)})`);
    }
  }

  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing (it holds the PNG/JPEG screenshots)');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) problems.push('screenshots/ holds no image');
    if (shots.length > (caps.screenshots?.max ?? Infinity)) {
      problems.push(`screenshots/ has ${shots.length} files (max ${caps.screenshots?.max}): ${shots.join(', ')}`);
    }
    for (const name of shots) {
      const size = lstatSync(join(shotsDir, name)).size;
      if (size > (caps.screenshots?.max_bytes ?? Infinity)) {
        problems.push(`screenshots/${name} is ${num(size)} bytes (max ${num(caps.screenshots?.max_bytes ?? 0)})`);
      }
      if (!/\.(png|jpe?g)$/i.test(name)) {
        problems.push(`screenshots/${name} is not a .png/.jpg image`);
      }
    }
  }
  return problems;
}
