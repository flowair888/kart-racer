# Neon Coast GP

[![make.fun](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/flowair888/kart-racer/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/flowair888/kart-racer/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

Six karts. **Three laps.** One glowing coastline. You start 4th on the grid
at a neon-lit seaside circuit — past the pit lane and the grandstand, up the
coast straight, around the lighthouse hairpin, and home through the
S-curves. Grab stars to boost, drop bananas for the kart behind you, raise
a shield when it matters, and be first across the checkered line.

## Highlights

- **A hand-drawn SVG night circuit** — neon cyan/magenta edge lighting,
  red-and-white kerbs, tire walls, floodlight pools, palm silhouettes, a
  lighthouse sweeping the water, an infield pond, and a start gantry with
  working lights. No images, no external assets, works fully offline.
- **Five AI rivals with personalities** — different pace, lane wander,
  corner braking, overtaking avoidance, and gentle rubber-banding so the
  pack stays honest. They grab stars, spin on your bananas, and finish
  with real times.
- **Item orbs on the racing line** — star boosts with exhaust flames,
  droppable bananas, and a shield bubble that eats one spin-out. Every
  pickup bursts with particles; the finish rains confetti.
- **Arcade driving feel** — drift with Shift, off-track drag and dust,
  kart-to-kart bumps with momentum, speed-sensitive camera, hitstop and
  screen shake graded by event.
- **Synthesized sound** — countdown beeps, an engine that follows your
  speed, pickup chimes, boost whoosh, spin-out slide, and a finish
  fanfare, all generated with WebAudio. No audio files.
- **Full race HUD** — lap counter, live position, race clock, speed,
  item slot, and a minimap with every kart on it.
- **Keyboard, mouse and touch** — WASD/arrows to drive, Space (or tap the
  item slot) to use items, on-screen buttons on touch devices.

## How to play

1. **START RACE**, watch the gantry lights, and launch on green.
2. **WASD / arrow keys** drive; **Shift** drifts (faster rotation, looser
   rear end — great for the hairpin).
3. Drive over **item orbs**:
   - **Star** — instant boost.
   - **Banana** — press **Space** to drop it behind you.
   - **Shield** — press **Space** to raise a bubble that blocks one banana.
4. Stay on the asphalt — the grass and sand scrub your speed.
5. Finish **3 laps** before the other five karts. The results panel shows
   your place, race time, best lap, and the full standings.

`P` pauses, `M` mutes.

## Run it

Open the game directly in any modern browser — it is a single file:

```sh
open game/index.html        # or just double-click it
```

Or serve it locally (Node 22+, no dependencies):

```sh
node serve.ts               # http://localhost:8080
```

## Screenshot scenes

Deterministic, frozen scenes for capture at 1280×720:

| URL | Scene |
| --- | --- |
| `game/index.html?shot=1` | Full circuit, grid lined up, red lights |
| `game/index.html?shot=2` | Lap 2 star boost, chasing the leader |
| `game/index.html?shot=3` | First across the line, results panel |

## Project layout

```
.
├── game/
│   └── index.html      # the whole game: SVG scene, logic, synthesized audio
├── screenshots/        # captured ?shot=1 / 2 / 3 scenes
├── vendor/             # official make.fun kit (unmodified)
├── main.ts             # submission entry: stages game + screenshots, writes dossier
├── serve.ts            # tiny static server for local play
├── shots.json          # screenshot names and their ?shot= queries
└── index.html          # redirects to game/
```

## License

MIT
