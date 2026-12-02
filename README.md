[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/lpy214/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/lpy214/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

<sub>Entered on [make.fun](https://make.fun/?ref=g0cnq9c3&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>

# 🌱 Sunpatch Garden

A cozy, complete gardening game that runs entirely offline in a desktop
browser from static files. Plant seeds, water them, pull weeds, harvest ripe
crops, sell your basket, and chase the season's coin goal — while the calendar
turns through Spring, Summer, Autumn and Winter.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No build step, no network requests, no accounts.

- **Plant:** click a seed in your pouch, then click a plot. Keys `1`–`6`
  pick a seed.
- **Water:** press `Q` for the watering can and click a plot. Watered crops
  grow overnight; a plot stays wet for two mornings, and rain waters every
  bed for free.
- **Harvest:** press `E` and click a ripe crop (marked RIPE!).
- **Weed:** press `R` and click a weed — weeds block growth until pulled.
- **Sell:** the Sell button turns your whole harvest basket into coins.
- **Buy:** each seed row has a Buy button; seeds cost coins.
- **End day:** press `Space` (or the End Day button) to roll to the next
  morning: new weather, growth, drying soil, and maybe weeds.
- **Goal:** earn 150 coins in a season.

## Seasons matter

Six original crops, each with a favorite season (grows twice as fast) and a
weak season (won't grow at all):

| Crop | Days | Seed | Sells | Loves | Hates |
| --- | --- | --- | --- | --- | --- |
| Sprout Pea | 2 | 3c | 8c | Spring | Winter |
| Sunpetal | 3 | 6c | 16c | Summer | Winter |
| Star Carrot | 3 | 5c | 14c | Autumn | Summer |
| Ember Pepper | 4 | 9c | 26c | Summer | Spring |
| Cloudberry | 4 | 10c | 30c | Winter | Summer |
| Moonmelon | 6 | 15c | 55c | Summer | Winter |

A season lasts 8 days. After Winter the year rolls over and you keep going.

## Layout

- `game/index.html` — the page: canvas, help text, and the module script.
- `game/src/config.js` — all tuning numbers (grid, seasons, prices).
- `game/src/random.js` — seeded RNG and weighted picks.
- `game/src/crops.js` — the six crops and their growth rules.
- `game/src/state.js` — game state and every rule (plant, water, harvest,
  weed, buy, sell, end of day).
- `game/src/render.js` — all canvas drawing: beds, crops at four growth
  stages, the watering can in hand, inventories, and the season calendar.
- `game/src/input.js` — mouse and keyboard controls.
- `game/src/audio.js` — synthesized WebAudio sound effects, no audio files.
- `game/src/shots.js` — deterministic setups behind `?shot=garden`,
  `?shot=planting` and `?shot=harvest` for the screenshots.
- `game/src/main.js` — entry point, game loop, and a headless self-test
  (`?selftest=1`).
- `main.ts` — the make.fun entrypoint: copies `game/` and `screenshots/`
  to the output directory and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — three real renders of the game's own code.

## Self-test

Open `game/index.html?selftest=1` in a browser: it plays a scripted game
(plant, water, grow, harvest, sell, buy, season growth rules) and reports
`SELFTEST PASS` or `SELFTEST FAIL` in the page title.

## License

MIT — see `LICENSE`.
