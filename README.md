[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Herman-234/mend-gardening-game-2-des-2026/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Herman-234/mend-gardening-game-2-des-2026/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Moonpetal Valley — 24 Crops, 6 Neighbours, 21 Upgrades

A complete gardening game for the [best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200) on make.fun. Play it in a desktop browser from static files — no network, no build step.

Your grandmother's floating garden drifts between seasons. Till beds, plant seeds, water them, and harvest before the season turns. The rare **Moonpetal** blooms only on the 7th night of a season — harvest it before dawn, or wait a whole season to try again.

## What is in the garden

- **24 crops** across four seasons, each with its own growth time, thirst, price and story — from Ruby Radish (2 days) to Moon Watermelon (7 days) to the Moonpetal itself.
- **6 neighbours** who visit every morning with a real effect: Mira's bees hurry growth, Pip sells rare seeds half price, Sari pays +25% for harvest, Budi discounts upgrades, Old Tomas tills for free, Luna forecasts rain and Moonpetal nights.
- **21 upgrades**: three watering cans, sprinkler, compost, greenhouse, beehive, well pump, rain barrel, moonwell, market stall and more.
- **Soil moisture that carries between days** — watered beds stay damp, rain waters everything, mulch slows drying. Crops grow faster in their own season and slower out of it; winter freezes growth unless you own the greenhouse.
- **A season calendar on screen** (7 days per season, moon mark on night 7), a seed inventory, a harvest inventory, and the watering can in your hand.

## How to play

- **Mouse:** click a bed to use the selected tool. Click toolbar buttons to switch tools.
- **1–5:** Till, Plant, Water, Harvest, Feed (fertilize).
- **Q:** change seed. **R:** refill the can at the well. **B:** seed shop. **U:** upgrades. **H:** sell all harvest. **N:** end the day.
- **Goal:** earn 5000 coins and harvest a Moonpetal to restore the valley — then keep gardening as long as you like.

## Run it locally

```sh
node --version  # Node 22.18 or later
python3 -m http.server 8080 --directory game
# open http://localhost:8080 in desktop Chrome
```

Hand the entry in (what the grader runs):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `game/` — the playable game as static files (`index.html` + `src/` modules).
- `game/src/data.js` — all content: 24 crops, 6 neighbours, 21 upgrades, seasons.
- `game/src/world.js` — state and rules: moisture, growth, seasons, economy, visitors.
- `game/src/render.js` — canvas drawing: beds, crops at four stages, inventories, calendar.
- `game/src/main.js` — input, game loop, and staged screenshot scenes (`?shot=start|play|harvest|night`).
- `screenshots/` — real renders of the game's own code.
- `vendor/makefun-game.ts` — the kit's library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
