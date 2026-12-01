// Moonpetal Valley — world state and rules. Pure logic, no DOM, no canvas.
// Soil moisture carries between days; water and season decide growth.

import { CROPS, NEIGHBOURS, UPGRADES, GRID_COLS, GRID_ROWS, DAYS_PER_SEASON, WIN_COINS, cropById } from './data.js';

export function emptyPlot() {
  return { tilled: false, crop: null, progress: 0, moisture: 0, fertilized: false };
}

export function createState() {
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) plots.push(emptyPlot());
  return {
    year: 1,
    season: 0, // 0 Spring, 1 Summer, 2 Autumn, 3 Winter
    dayInSeason: 1,
    coins: 40,
    water: 10,
    plots,
    seeds: { pea: 5, carrot: 3, lettuce: 3, radish: 2 },
    harvest: {},
    upgrades: [],
    visitor: null, // neighbour id visiting today
    weather: 'sunny', // sunny | rain
    log: ['Welcome to Moonpetal Valley. Till a bed, plant a seed, water it.'],
    stats: { harvested: 0, earned: 0, moonpetals: 0, daysPlayed: 0 },
    won: false,
    daySummary: null,
  };
}

// ---- derived bonuses from owned upgrades ----
export function bonuses(state) {
  const owned = new Set(state.upgrades);
  let can = 1, tank = 10, growth = 0, sell = 0, seedDisc = 0, yieldB = 0;
  for (const u of UPGRADES) {
    if (!owned.has(u.id)) continue;
    if (u.effect === 'can+1') can += 1;
    if (u.effect === 'can+2') can += 2;
    if (u.effect === 'can+3') can += 3;
    if (u.effect === 'tank+4') tank += 4;
    if (u.effect === 'growth+1') growth += 1;
    if (u.effect === 'sell+5') sell += 0.05;
    if (u.effect === 'seed-10') seedDisc += 0.10;
    if (u.effect === 'yield+1') yieldB += 1;
  }
  return { can, tank, growth, sell, seedDisc, yieldB };
}

export function stageOf(state, plot) {
  if (!plot.crop) return -1;
  const crop = cropById(plot.crop);
  const moonwell = state.upgrades.includes('moonwell');
  const days = crop.id === 'moonpetal' && moonwell ? crop.days - 1 : crop.days;
  if (plot.progress >= days) return 3;
  if (plot.progress >= days * 0.66) return 2;
  if (plot.progress >= days * 0.33) return 1;
  return 0;
}

export function isMature(a, b) {
  // Called as isMature(state, plot) for the full rule, or isMature(plot)
  // where only the plain day count matters (moonwell ignored there).
  const plot = b ?? a;
  const state = b ? a : null;
  return plot.crop !== null && stageOf(state || { upgrades: [] }, plot) === 3;
}

export function seedPrice(state, crop) {
  const b = bonuses(state);
  let price = crop.seed * (1 - Math.min(0.3, b.seedDisc));
  if (state.visitor === 'pip' && crop.id === 'moonpetal') price *= 0.5;
  return Math.max(1, Math.round(price));
}

export function sellPrice(state, crop) {
  const b = bonuses(state);
  let price = crop.sell * (1 + b.sell);
  if (state.visitor === 'sari') price *= 1.25;
  return Math.max(1, Math.round(price));
}

// ---- player actions (each returns a message for the log) ----
export function tillPlot(state, i) {
  const p = state.plots[i];
  if (p.tilled) return 'Already tilled.';
  const free = state.visitor === 'tomas';
  if (!free && state.coins < 1) return 'Need 1 coin to till.';
  if (!free) state.coins -= 1;
  p.tilled = true;
  return free ? 'Old Tomas tills for free today.' : 'Bed tilled.';
}

export function plantPlot(state, i, cropId) {
  const p = state.plots[i];
  if (!p.tilled) return 'Till the bed first.';
  if (p.crop) return 'Something already grows here.';
  if ((state.seeds[cropId] || 0) < 1) return 'No seed of that kind. Buy more in the shop.';
  state.seeds[cropId] -= 1;
  p.crop = cropId;
  p.progress = 0;
  p.moisture = 0;
  p.fertilized = false;
  return `Planted ${cropById(cropId).name}.`;
}

export function waterPlot(state, i) {
  const p = state.plots[i];
  if (!p.crop) return 'Nothing to water here.';
  if (state.water < 1) return 'The can is empty. Refill at the well.';
  const b = bonuses(state);
  p.moisture = Math.min(3, p.moisture + b.can);
  state.water -= 1;
  return `Watered ${cropById(p.crop).name}.`;
}

export function refillWater(state) {
  const b = bonuses(state);
  state.water = b.tank;
  return 'Can refilled at the well.';
}

export function harvestPlot(state, i) {
  const p = state.plots[i];
  if (!p.crop) return 'Nothing to harvest here.';
  if (!isMature(p)) return 'Not ripe yet. Water it and wait a day.';
  const b = bonuses(state);
  let amount = 1 + b.yieldB;
  if (p.crop === 'moonpetal' && state.upgrades.includes('lantern')) amount += 1;
  state.harvest[p.crop] = (state.harvest[p.crop] || 0) + amount;
  state.stats.harvested += amount;
  if (p.crop === 'moonpetal') state.stats.moonpetals += amount;
  const name = cropById(p.crop).name;
  p.crop = null; p.progress = 0; p.moisture = 0; p.fertilized = false;
  checkWin(state);
  return `Harvested ${amount} ${name}.`;
}

export function fertilizePlot(state, i) {
  const p = state.plots[i];
  if (!p.crop) return 'Nothing to fertilize here.';
  if (p.fertilized) return 'Already fertilized today.';
  if (state.coins < 5) return 'Fertilizer costs 5 coins.';
  state.coins -= 5;
  p.fertilized = true;
  return 'Fertilized. It will grow twice as fast today.';
}

export function buySeed(state, cropId, n = 1) {
  const crop = cropById(cropId);
  const price = seedPrice(state, crop) * n;
  if (state.coins < price) return `Need ${price} coins for ${n} ${crop.name} seed.`;
  state.coins -= price;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + n;
  return `Bought ${n} ${crop.name} seed.`;
}

export function sellHarvest(state, cropId) {
  const qty = state.harvest[cropId] || 0;
  if (qty < 1) return 'Nothing of that to sell.';
  const crop = cropById(cropId);
  const coins = sellPrice(state, crop) * qty;
  state.coins += coins;
  state.stats.earned += coins;
  state.harvest[cropId] = 0;
  checkWin(state);
  return `Sold ${qty} ${crop.name} for ${coins} coins.`;
}

export function buyUpgrade(state, upgradeId) {
  const up = UPGRADES.find((u) => u.id === upgradeId);
  if (!up) return 'No such upgrade.';
  if (state.upgrades.includes(upgradeId)) return 'Already owned.';
  let cost = up.cost;
  if (state.visitor === 'budi') cost = Math.round(cost * 0.9);
  if (state.coins < cost) return `Need ${cost} coins for ${up.name}.`;
  state.coins -= cost;
  state.upgrades.push(upgradeId);
  return `Bought ${up.name}. ${up.desc}`;
}

export function checkWin(state) {
  if (!state.won && state.coins >= WIN_COINS && state.stats.moonpetals >= 1) {
    state.won = true;
    state.log.push('The valley is restored! You grew a Moonpetal and earned 5000 coins.');
  }
}

// ---- day advance: weather, growth, seasons, visitors ----
export function endDay(state, rng) {
  const summary = [];
  const b = bonuses(state);
  const moonwell = state.upgrades.includes('moonwell');
  const greenhouse = state.upgrades.includes('greenhouse');
  const mulch = state.upgrades.includes('mulch');

  // Weather: rain waters everything a little.
  const rainChance = [0.35, 0.15, 0.3, 0.2][state.season];
  state.weather = rng() < rainChance ? 'rain' : 'sunny';
  if (state.weather === 'rain') {
    for (const p of state.plots) if (p.crop) p.moisture = Math.min(3, p.moisture + 1);
    summary.push('Rain fell overnight. Every bed drank.');
  }
  // Sprinkler waters the first row each morning.
  if (state.upgrades.includes('sprinkler')) {
    for (let c = 0; c < GRID_COLS; c++) {
      const p = state.plots[c];
      if (p.crop) p.moisture = Math.min(3, p.moisture + 1);
    }
    summary.push('The sprinkler watered the front row.');
  }
  // Rain barrel rescues the driest beds on dry days.
  if (state.upgrades.includes('barrel') && state.weather !== 'rain') {
    const dry = state.plots.filter((p) => p.crop && p.moisture === 0).slice(0, 3);
    for (const p of dry) p.moisture = 1;
    if (dry.length) summary.push(`The rain barrel watered ${dry.length} dry bed(s).`);
  }

  // Moonpetal wilts if left unharvested on the 7th night.
  let wilted = 0;
  if (state.dayInSeason === DAYS_PER_SEASON) {
    for (const p of state.plots) {
      if (p.crop === 'moonpetal' && isMature(state, p)) {
        p.progress = cropById('moonpetal').days * 0.5;
        wilted++;
      }
    }
    if (wilted) summary.push(`${wilted} Moonpetal wilted at dawn. Harvest it on night 7!`);
  }

  // Growth for every planted plot.
  let grew = 0, ripened = 0;
  for (const p of state.plots) {
    if (!p.crop) continue;
    const crop = cropById(p.crop);
    const wasMature = isMature(p);
    if (p.moisture > 0) {
      let rate = crop.season === state.season ? 1.2 : 0.6;
      if (state.season === 3 && !greenhouse) rate *= 0.5;
      if (p.fertilized) rate *= 2;
      rate += b.growth * 0.5;
      const days = crop.id === 'moonpetal' && moonwell ? crop.days - 1 : crop.days;
      p.progress = Math.min(days, p.progress + rate);
      grew++;
    }
    p.moisture = Math.max(0, p.moisture - (mulch ? 0.5 : 1));
    p.fertilized = false;
    if (!wasMature && isMature(p)) ripened++;
  }
  if (grew) summary.push(`${grew} crop(s) drank and grew.`);
  if (ripened) summary.push(`${ripened} crop(s) ripened overnight!`);

  // Bees hurry watered plots when Mira visits.
  if (state.visitor === 'mira') {
    for (const p of state.plots) if (p.crop && p.moisture > 0) p.progress = Math.min(99, p.progress + 0.5);
    summary.push('Mira\u2019s bees hurried the garden along.');
  }

  // Advance the calendar.
  state.dayInSeason += 1;
  state.stats.daysPlayed += 1;
  if (state.dayInSeason > DAYS_PER_SEASON) {
    state.dayInSeason = 1;
    state.season = (state.season + 1) % 4;
    if (state.season === 0) state.year += 1;
    summary.push(`A new season begins: ${['Spring', 'Summer', 'Autumn', 'Winter'][state.season]} of year ${state.year}.`);
  }
  // A new neighbour visits each morning.
  state.visitor = NEIGHBOURS[Math.floor(rng() * NEIGHBOURS.length)].id;
  const v = NEIGHBOURS.find((n) => n.id === state.visitor);
  summary.push(`${v.name} the ${v.role} visits today. ${v.effect}`);
  // Refill the can each morning.
  state.water = b.tank;
  state.daySummary = summary;
  state.log.push(...summary);
  return summary;
}

export function seasonName(state) {
  return ['Spring', 'Summer', 'Autumn', 'Winter'][state.season];
}

export function isMoonpetalNight(state) {
  return state.dayInSeason === DAYS_PER_SEASON;
}
