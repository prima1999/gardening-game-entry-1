# gardening-game-entry-1

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/prima1999/gardening-game-entry-1/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/prima1999/gardening-game-entry-1/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Sunpatch Garden — a cozy browser gardening game: plant seeds, water beds, harvest crops across four seasons. Multi-stage crops, a watering can, seed and harvest inventory, and a season calendar.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network requests — the game is static files under `game/`.

## How to play

- Pick a seed (keys `1`–`6` or the Plant button) and click an empty plot to plant it.
- Grab the watering can (`W`) and click plots to water them. Watered soil grows overnight; dry soil stalls.
- End the day (`Space`) to grow your crops. Crops planted in their favourite season grow faster; winter slows everything down.
- Harvest ripe crops (`H`), fill the basket, and sell at the shop to buy more seeds.
- The season calendar shows all four seasons and which day you are on — plan slow pumpkins for autumn and quick lettuce for spring.

## What is in here

- `game/index.html` — page shell, HUD, shop sidebar and season calendar.
- `game/src/config.js` — crops, seasons, prices and tuning.
- `game/src/state.js` — the game state and its helpers.
- `game/src/world.js` — planting, watering, growing, harvesting and the day clock.
- `game/src/render.js` — the canvas painter: sky, beds, plants and water.
- `game/src/input.js` — mouse and keyboard controls.
- `game/src/shop.js` — seed shop and harvest basket.
- `game/src/main.js` — bootstrap, HUD refresh and the game loop.
- `game/src/shots.js` — screenshot scenarios that play the real game.
- `screenshots/` — four genuine Playwright captures of real gameplay.
- `main.ts` — the entry program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.
- `serve.ts` — a tiny static server for local play.

---

<sub>Entered on [make.fun](https://make.fun/?ref=0xbase.ai&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
