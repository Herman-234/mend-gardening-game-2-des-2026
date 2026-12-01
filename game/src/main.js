// Moonpetal Valley — input, game loop and screenshot staging.
// Keyboard and mouse. Press B for the seed shop, U for upgrades,
// H to sell all harvest, Q to change seed, R to refill, N to end the day.

import { CROPS, UPGRADES, GRID_COLS, GRID_ROWS, cropById } from './data.js';
import {
  createState, tillPlot, plantPlot, waterPlot, harvestPlot, fertilizePlot,
  refillWater, buySeed, sellHarvest, buyUpgrade, endDay, bonuses,
} from './world.js';
import { drawGame, VIEW_W, VIEW_H } from './render.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const state = createState();
const ui = {
  tool: 'water', selectedSeed: 'pea', selectedPlot: null, mouse: null,
  title: true, showSummary: false, shopOpen: false, upgradesOpen: false,
  timeOfDay: 'day', shot: null,
};

// Deterministic random for staged screenshots (?shot=…&seed=…).
function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function stageGarden(rng, spec) {
  // spec: list of [plotIndex, cropId, progressFrac, moisture]
  for (const [i, cropId, frac, moist] of spec) {
    const p = state.plots[i];
    p.tilled = true;
    p.crop = cropId;
    const crop = cropById(cropId);
    p.progress = crop.days * frac;
    p.moisture = moist;
  }
}

function stageShot(shot) {
  const rng = mulberry32(1);
  ui.title = false;
  if (shot === 'play') {
    state.season = 1; state.dayInSeason = 5; state.coins = 320; state.water = 8;
    state.seeds = { pea: 4, carrot: 3, tomato: 5, corn: 2, sunflower: 3, moonpetal: 1 };
    state.harvest = { carrot: 6, lettuce: 4 };
    state.visitor = 'sari';
    stageGarden(rng, [
      [0, 'tomato', 0.2, 2], [1, 'corn', 0.5, 1], [2, 'sunflower', 0.8, 2], [3, 'pea', 1.0, 1],
      [8, 'carrot', 0.4, 2], [9, 'tomato', 1.0, 0], [10, 'melon', 0.6, 1], [11, 'chilli', 0.9, 2],
      [16, 'basil', 0.3, 1], [17, 'corn', 1.0, 2], [18, 'sunflower', 0.5, 0], [24, 'tomato', 0.7, 2],
    ]);
    ui.tool = 'water';
    ui.mouse = { x: 20 + 2 * 112 + 53, y: 86 + 100 };
    ui.selectedPlot = 2;
  } else if (shot === 'harvest') {
    state.season = 2; state.dayInSeason = 6; state.coins = 1250; state.water = 10;
    state.seeds = { pumpkin: 3, potato: 4, moonpetal: 2, kale: 3 };
    state.harvest = { pumpkin: 8, potato: 12, kale: 5 };
    state.visitor = 'mira';
    stageGarden(rng, [
      [0, 'pumpkin', 1.0, 1], [1, 'potato', 1.0, 2], [2, 'kale', 1.0, 1], [3, 'apple', 1.0, 0],
      [8, 'pumpkin', 1.0, 2], [9, 'mushroom', 1.0, 1], [10, 'potato', 1.0, 1], [11, 'kale', 0.9, 2],
      [16, 'apple', 1.0, 1], [17, 'pumpkin', 1.0, 0], [18, 'moonpetal', 0.8, 2], [24, 'potato', 1.0, 1],
    ]);
    ui.tool = 'harvest';
    ui.selectedPlot = 0;
  } else if (shot === 'night') {
    state.season = 2; state.dayInSeason = 7; state.coins = 860; state.water = 6;
    state.seeds = { moonpetal: 2, mushroom: 3 };
    state.harvest = { pumpkin: 4 };
    state.visitor = 'luna';
    ui.timeOfDay = 'night';
    stageGarden(rng, [
      [9, 'moonpetal', 1.0, 2], [10, 'moonpetal', 1.0, 1], [11, 'mushroom', 1.0, 1],
      [17, 'pumpkin', 0.9, 1], [18, 'kale', 0.7, 0], [25, 'moonpetal', 0.6, 2],
    ]);
    ui.tool = 'water';
    ui.mouse = { x: 20 + 1 * 112 + 53, y: 86 + 1 * 106 + 50 };
    ui.selectedPlot = 9;
  }
  // 'start' keeps the fresh state with the title screen on.
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) { ui.shot = shot; stageShot(shot); }

function log(msg) {
  state.log.push(msg);
  if (state.log.length > 40) state.log.shift();
}

function plotAt(x, y) {
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const px = 20 + c * 112, py = 86 + r * 106;
      if (x >= px && x < px + 106 && y >= py && y < py + 100) return r * GRID_COLS + c;
    }
  }
  return null;
}

function applyTool(i) {
  let msg = '';
  if (ui.tool === 'till') msg = tillPlot(state, i);
  else if (ui.tool === 'plant') msg = plantPlot(state, i, ui.selectedSeed);
  else if (ui.tool === 'water') msg = waterPlot(state, i);
  else if (ui.tool === 'harvest') msg = harvestPlot(state, i);
  else if (ui.tool === 'fertilize') msg = fertilizePlot(state, i);
  ui.selectedPlot = i;
  log(msg);
}

function endDayAction() {
  endDay(state, Math.random);
  ui.showSummary = true;
  log('A new day begins.');
}

function sellAll() {
  let total = 0;
  for (const id of Object.keys(state.harvest)) {
    const before = state.coins;
    sellHarvest(state, id);
    total += state.coins - before;
  }
  log(total > 0 ? `Sold the whole harvest for ${total} coins.` : 'Nothing to sell yet.');
}

function cycleSeed() {
  const owned = CROPS.filter((c) => (state.seeds[c.id] || 0) > 0);
  if (!owned.length) { log('No seeds. Press B to open the shop.'); return; }
  const idx = owned.findIndex((c) => c.id === ui.selectedSeed);
  ui.selectedSeed = owned[(idx + 1) % owned.length].id;
  log(`Seed picked: ${cropById(ui.selectedSeed).name}.`);
}

// ---- overlays drawn here: seed shop (B) and upgrades (U) ----
function drawOverlayList(ctx2, title, rows, hint) {
  ctx2.fillStyle = 'rgba(20,16,8,0.6)'; ctx2.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx2.fillStyle = '#faf4e4';
  ctx2.beginPath(); ctx2.roundRect(290, 90, 700, 600, 12); ctx2.fill();
  ctx2.fillStyle = '#2c2118'; ctx2.font = 'bold 22px sans-serif'; ctx2.textAlign = 'center';
  ctx2.fillText(title, 640, 130);
  ctx2.font = '14px sans-serif'; ctx2.textAlign = 'left';
  rows.forEach((row, k) => {
    const y = 160 + k * 22;
    if (y > 660) return;
    ctx2.fillStyle = row.owned ? '#8a9a6a' : '#2c2118';
    ctx2.fillText(row.text, 320, y);
  });
  ctx2.fillStyle = '#6b5a44'; ctx2.font = '13px sans-serif'; ctx2.textAlign = 'center';
  ctx2.fillText(hint, 640, 670);
}

function shopRows() {
  return CROPS.map((c) => ({
    text: `${c.name} — ${c.seed}c a seed (own ${state.seeds[c.id] || 0}) — ${c.blurb}`,
    id: c.id,
  }));
}

function upgradeRows() {
  const b = bonuses(state);
  void b;
  return UPGRADES.map((u) => ({
    text: `${state.upgrades.includes(u.id) ? '✓ ' : ''}${u.name} — ${u.cost}c — ${u.desc}`,
    id: u.id,
    owned: state.upgrades.includes(u.id),
  }));
}

canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  ui.mouse = {
    x: (e.clientX - r.left) * (VIEW_W / r.width),
    y: (e.clientY - r.top) * (VIEW_H / r.height),
  };
});

canvas.addEventListener('click', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (VIEW_W / r.width);
  const y = (e.clientY - r.top) * (VIEW_H / r.height);
  if (ui.title) { ui.title = false; return; }
  if (ui.showSummary) { ui.showSummary = false; return; }
  if (ui.shopOpen) {
    const k = Math.floor((y - 150) / 22);
    const rows = shopRows();
    if (k >= 0 && k < rows.length && y < 680) log(buySeed(state, rows[k].id, 1));
    ui.shopOpen = false;
    return;
  }
  if (ui.upgradesOpen) {
    const k = Math.floor((y - 150) / 22);
    const rows = upgradeRows();
    if (k >= 0 && k < rows.length && y < 665) log(buyUpgrade(state, rows[k].id));
    ui.upgradesOpen = false;
    return;
  }
  // Toolbar.
  if (y >= 656 && y <= 700) {
    const tools = ['till', 'plant', 'water', 'harvest', 'fertilize'];
    for (let k = 0; k < tools.length; k++) {
      if (x >= 40 + k * 120 && x < 144 + k * 120) { ui.tool = tools[k]; return; }
    }
    if (x >= 700 && x < 880) { endDayAction(); return; }
  }
  const i = plotAt(x, y);
  if (i !== null) applyTool(i);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { ui.shopOpen = false; ui.upgradesOpen = false; return; }
  if (ui.title) { ui.title = false; return; }
  const tools = { 1: 'till', 2: 'plant', 3: 'water', 4: 'harvest', 5: 'fertilize' };
  if (tools[e.key]) ui.tool = tools[e.key];
  else if (e.key === 'q' || e.key === 'Q') cycleSeed();
  else if (e.key === 'r' || e.key === 'R') log(refillWater(state));
  else if (e.key === 'n' || e.key === 'N') endDayAction();
  else if (e.key === 'b' || e.key === 'B') ui.shopOpen = !ui.shopOpen;
  else if (e.key === 'u' || e.key === 'U') ui.upgradesOpen = !ui.upgradesOpen;
  else if (e.key === 'h' || e.key === 'H') sellAll();
});

function frame(t) {
  drawGame(ctx, state, ui, t);
  if (ui.shopOpen) drawOverlayList(ctx, 'Seed Shop — click a row to buy one seed (B closes)', shopRows(), 'Seeds in season grow fastest. Moonpetal blooms on night 7.');
  if (ui.upgradesOpen) drawOverlayList(ctx, 'Upgrades — click a row to buy (U closes)', upgradeRows(), 'Upgrades stay with your garden for good.');
  statusLine.textContent = `Moonpetal Valley: ${state.coins} coins, day ${state.stats.daysPlayed + 1}, ${state.harvest ? Object.values(state.harvest).reduce((a, b) => a + b, 0) : 0} harvest stored.`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
