// Moonpetal Valley — canvas rendering. Every pixel is drawn here:
// beds with crops at four growth stages, the watering can in hand,
// the seed and harvest inventories, and the season calendar.

import { CROPS, NEIGHBOURS, UPGRADES, SEASONS, GRID_COLS, GRID_ROWS, DAYS_PER_SEASON, cropById } from './data.js';
import { stageOf, isMature, seedPrice, sellPrice, bonuses, seasonName } from './world.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
const GARDEN_X = 20, GARDEN_Y = 86, PLOT_W = 106, PLOT_H = 100, GAP = 6;
const SIDE_X = 920, SIDE_W = 340;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size = 14, color = '#2c2118', align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function soilColor(moisture) {
  if (moisture >= 2) return '#4e3826';
  if (moisture >= 1) return '#6b4e33';
  return '#8a6b4a';
}

function drawCropPlant(ctx, cx, baseY, crop, stage, t) {
  // Stage 0: seeds. 1: sprout. 2: bush. 3: bush heavy with fruit.
  if (stage === 0) {
    ctx.fillStyle = '#3a2a1a';
    for (const [dx, dy] of [[-8, 0], [0, -3], [8, 0]]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY - 4 + dy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  const h = stage === 1 ? 16 : stage === 2 ? 30 : 38;
  const sway = Math.sin(t / 500 + cx) * 1.5;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.quadraticCurveTo(cx + sway, baseY - h / 2, cx + sway, baseY - h); ctx.stroke();
  ctx.fillStyle = crop.leaf;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + side * 9, baseY - h * 0.55, 9, 4.5, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) {
    ctx.fillStyle = crop.fruit;
    const spots = crop.id === 'moonpetal'
      ? [[-7, -h - 4], [6, -h - 8], [0, -h - 14]]
      : [[-8, -h + 2], [7, -h - 2], [0, -h - 8]];
    for (const [dx, dy] of spots) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY + dy, crop.id === 'moonpetal' ? 5 : 4.5, 0, Math.PI * 2); ctx.fill();
    }
    if (crop.id === 'moonpetal') {
      ctx.strokeStyle = 'rgba(232,230,255,0.8)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, baseY - h - 6, 13, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

function drawWateringCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#3f7a9e';
  roundRect(ctx, -16, -12, 30, 20, 5); ctx.fill();
  ctx.fillStyle = '#2c5a75';
  ctx.fillRect(14, -8, 16, 4);
  ctx.beginPath(); ctx.arc(30, -6, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#9fd4ff';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(32 + i * 3, 0); ctx.lineTo(30 + i * 4, 12); ctx.stroke();
  }
  ctx.restore();
}

export function drawGame(ctx, state, ui, t) {
  const night = ui.shot === 'night' || (state.dayInSeason === DAYS_PER_SEASON && ui.timeOfDay === 'night');
  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  if (night) { sky.addColorStop(0, '#1a2340'); sky.addColorStop(1, '#2c3a5e'); }
  else {
    const c = SEASONS[state.season].color;
    sky.addColorStop(0, '#bfe3f0'); sky.addColorStop(1, c + '55');
  }
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (night) {
    ctx.fillStyle = '#f5f0c8';
    ctx.beginPath(); ctx.arc(1180, 70, 26, 0, Math.PI * 2); ctx.fill();
  }

  // Top bar.
  ctx.fillStyle = 'rgba(44,33,24,0.92)';
  ctx.fillRect(0, 0, VIEW_W, 64);
  text(ctx, 'Moonpetal Valley', 20, 32, 24, '#f5e9c8', 'left', true);
  text(ctx, '24 Crops  •  6 Neighbours  •  21 Upgrades', 300, 34, 14, '#d8c9a3');
  const b = bonuses(state);
  text(ctx, `Coins: ${state.coins}`, 700, 32, 18, '#ffd94d', 'left', true);
  text(ctx, `Water: ${state.water}/${b.tank}`, 850, 32, 16, '#9fd4ff');
  text(ctx, `${seasonName(state)} Day ${state.dayInSeason}/7  •  Year ${state.year}  •  ${state.weather === 'rain' ? 'Rain' : 'Sunny'}`, 1000, 32, 15, '#ffffff', 'left', true);

  // Garden beds.
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const i = r * GRID_COLS + c;
      const x = GARDEN_X + c * (PLOT_W + GAP);
      const y = GARDEN_Y + r * (PLOT_H + GAP);
      const p = state.plots[i];
      ctx.fillStyle = p.tilled ? soilColor(p.moisture) : '#6f9e4f';
      roundRect(ctx, x, y, PLOT_W, PLOT_H, 8); ctx.fill();
      if (p.tilled) {
        ctx.strokeStyle = 'rgba(0,0,0,0.25)';
        ctx.lineWidth = 2;
        for (const fy of [y + 30, y + 60]) { ctx.beginPath(); ctx.moveTo(x + 8, fy); ctx.lineTo(x + PLOT_W - 8, fy); ctx.stroke(); }
      } else {
        text(ctx, '+ till', x + PLOT_W / 2, y + PLOT_H / 2, 13, 'rgba(255,255,255,0.75)', 'center');
      }
      if (p.crop) {
        const crop = cropById(p.crop);
        drawCropPlant(ctx, x + PLOT_W / 2, y + PLOT_H - 12, crop, stageOf(state, p), t);
        if (isMature(state, p)) {
          ctx.fillStyle = '#ffd94d';
          ctx.beginPath(); ctx.arc(x + PLOT_W - 14, y + 14, 9, 0, Math.PI * 2); ctx.fill();
          text(ctx, '!', x + PLOT_W - 14, y + 14, 13, '#2c2118', 'center', true);
        }
        if (p.moisture === 0) text(ctx, 'dry', x + PLOT_W / 2, y + 16, 11, '#ffd9a0', 'center');
      }
      if (ui.selectedPlot === i) {
        ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3;
        roundRect(ctx, x - 2, y - 2, PLOT_W + 4, PLOT_H + 4, 9); ctx.stroke();
      }
    }
  }
  // Watering can in hand follows the mouse when the water tool is picked.
  if (ui.tool === 'water' && ui.mouse) drawWateringCan(ctx, ui.mouse.x, ui.mouse.y);

  drawSidebar(ctx, state, ui);
  drawToolbar(ctx, state, ui);
  if (ui.title) drawTitle(ctx, state);
  if (state.daySummary && ui.showSummary) drawSummary(ctx, state);
  if (state.won) {
    ctx.fillStyle = 'rgba(20,16,8,0.55)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    text(ctx, 'The valley is restored!', VIEW_W / 2, 300, 40, '#ffd94d', 'center', true);
    text(ctx, 'You grew a Moonpetal and earned 5000 coins. Keep gardening!', VIEW_W / 2, 350, 18, '#ffffff', 'center');
  }
}

function drawSidebar(ctx, state, ui) {
  ctx.fillStyle = 'rgba(250,244,228,0.96)';
  roundRect(ctx, SIDE_X, 76, SIDE_W, 544, 10); ctx.fill();
  let y = 100;
  // Season calendar.
  text(ctx, 'Season Calendar', SIDE_X + 16, y, 16, '#2c2118', 'left', true); y += 22;
  text(ctx, `${seasonName(state)} — Day ${state.dayInSeason} of ${DAYS_PER_SEASON}, Year ${state.year}`, SIDE_X + 16, y, 13); y += 20;
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const x = SIDE_X + 16 + (d - 1) * 44;
    ctx.fillStyle = d === state.dayInSeason ? '#d97b29' : d < state.dayInSeason ? '#c9b896' : '#efe6cf';
    roundRect(ctx, x, y, 38, 30, 6); ctx.fill();
    text(ctx, `${d}`, x + 19, y + 15, 13, '#2c2118', 'center', true);
    if (d === DAYS_PER_SEASON) text(ctx, '☾', x + 19, y + 38, 11, '#7a6fb0', 'center');
  }
  y += 56;
  text(ctx, SEASONS[state.season].blurb, SIDE_X + 16, y, 12, '#6b5a44'); y += 18;
  // Visitor.
  const v = NEIGHBOURS.find((n) => n.id === state.visitor);
  if (v) {
    text(ctx, `Visitor: ${v.name} the ${v.role}`, SIDE_X + 16, y, 13, '#2c2118', 'left', true); y += 16;
    text(ctx, v.effect, SIDE_X + 16, y, 11, '#6b5a44'); y += 22;
  }
  // Seed inventory.
  text(ctx, 'Seed Inventory', SIDE_X + 16, y, 16, '#2c2118', 'left', true); y += 20;
  const seedIds = Object.keys(state.seeds).filter((id) => state.seeds[id] > 0);
  if (!seedIds.length) text(ctx, 'No seeds — buy some below.', SIDE_X + 16, y, 12, '#6b5a44');
  for (const id of seedIds.slice(0, 6)) {
    const crop = cropById(id);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(SIDE_X + 24, y + 6, 6, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${crop.name} ×${state.seeds[id]}  (${seedPrice(state, crop)}c)`, SIDE_X + 36, y + 6, 12);
    if (ui.selectedSeed === id) { ctx.strokeStyle = '#d97b29'; ctx.lineWidth = 2; roundRect(ctx, SIDE_X + 12, y - 6, 200, 20, 5); ctx.stroke(); }
    y += 20;
  }
  y += 6;
  // Harvest inventory.
  text(ctx, 'Harvest Inventory', SIDE_X + 16, y, 16, '#2c2118', 'left', true); y += 20;
  const harvIds = Object.keys(state.harvest).filter((id) => state.harvest[id] > 0);
  if (!harvIds.length) text(ctx, 'Nothing harvested yet.', SIDE_X + 16, y, 12, '#6b5a44');
  for (const id of harvIds.slice(0, 6)) {
    const crop = cropById(id);
    text(ctx, `${crop.name} ×${state.harvest[id]}  — sell ${sellPrice(state, crop)}c each`, SIDE_X + 16, y + 6, 12);
    y += 18;
  }
  y += 6;
  // Upgrades (compact grid).
  text(ctx, `Upgrades — owned ${state.upgrades.length}/21`, SIDE_X + 16, y, 16, '#2c2118', 'left', true); y += 20;
  const shown = UPGRADES.slice(0, 9);
  for (let k = 0; k < shown.length; k++) {
    const up = shown[k];
    const owned = state.upgrades.includes(up.id);
    const x = SIDE_X + 16 + (k % 3) * 108;
    const yy = y + Math.floor(k / 3) * 34;
    ctx.fillStyle = owned ? '#cfe8b8' : '#efe6cf';
    roundRect(ctx, x, yy, 100, 28, 6); ctx.fill();
    text(ctx, `${up.name} ${owned ? '✓' : up.cost + 'c'}`, x + 50, yy + 14, 10, '#2c2118', 'center');
  }
}

function drawToolbar(ctx, state, ui) {
  ctx.fillStyle = 'rgba(44,33,24,0.92)';
  roundRect(ctx, 20, 636, 880, 140, 10); ctx.fill();
  const tools = [
    ['till', '1 Till'], ['plant', '2 Plant'], ['water', '3 Water'], ['harvest', '4 Harvest'], ['fertilize', '5 Feed'],
  ];
  tools.forEach(([id, label], k) => {
    const x = 40 + k * 120;
    ctx.fillStyle = ui.tool === id ? '#ffd94d' : '#f5e9c8';
    roundRect(ctx, x, 656, 104, 44, 8); ctx.fill();
    text(ctx, label, x + 52, 678, 15, '#2c2118', 'center', true);
  });
  text(ctx, `Tool: ${ui.tool}  •  Seed: ${ui.selectedSeed ? cropById(ui.selectedSeed).name : 'none — pick one in the seed list'}`, 40, 726, 13, '#f5e9c8');
  text(ctx, 'Click a bed to use the tool.  R refills the can.  N ends the day.', 40, 750, 12, '#d8c9a3');
  ctx.fillStyle = '#d97b29';
  roundRect(ctx, 700, 656, 180, 44, 8); ctx.fill();
  text(ctx, 'End Day  (N)', 790, 678, 16, '#ffffff', 'center', true);
  text(ctx, state.log[state.log.length - 1] || '', 40, 776, 12, '#ffd9a0');
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(20,16,8,0.72)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'Moonpetal Valley', VIEW_W / 2, 260, 56, '#f5e9c8', 'center', true);
  text(ctx, '24 Crops  •  6 Neighbours  •  21 Upgrades', VIEW_W / 2, 310, 20, '#ffd94d', 'center');
  text(ctx, 'Your grandmother\u2019s floating garden drifts between seasons.', VIEW_W / 2, 350, 17, '#ffffff', 'center');
  text(ctx, 'Grow a Moonpetal on the 7th night — and harvest it before dawn.', VIEW_W / 2, 378, 17, '#ffffff', 'center');
  text(ctx, 'Click anywhere to start gardening.', VIEW_W / 2, 430, 18, '#ffd94d', 'center', true);
}

function drawSummary(ctx, state) {
  ctx.fillStyle = 'rgba(20,16,8,0.6)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#faf4e4';
  roundRect(ctx, 340, 220, 600, 320, 12); ctx.fill();
  text(ctx, `Day ${state.stats.daysPlayed} ends — ${seasonName(state)} Day ${state.dayInSeason}`, 640, 260, 20, '#2c2118', 'center', true);
  (state.daySummary || []).slice(0, 7).forEach((line, k) => {
    text(ctx, `• ${line}`, 380, 300 + k * 26, 14, '#2c2118');
  });
  text(ctx, 'Click anywhere to keep gardening.', 640, 500, 14, '#6b5a44', 'center');
}
