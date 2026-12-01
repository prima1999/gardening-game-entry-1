// Sunpatch Garden — bootstrap and game loop: HUD, season calendar,
// day flow, water-drop animation and the message toast.

import { CANVAS_H, CANVAS_W, drawGarden, plotRect } from './render.js';
import { DAYS_PER_SEASON, SEASONS, cropById } from './config.js';
import { advanceDay, refillCan } from './world.js';
import { countGrowing, countReady, currentSeason, freshState, seasonDayLabel } from './state.js';
import { installInput } from './input.js';
import { buildShop } from './shop.js';

const state = freshState();
const ui = {
  time: 0,
  hover: null,
  mouse: { x: 0, y: 0 },
  droplets: [],
};

const canvas = document.getElementById('garden');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const coinsEl = document.getElementById('coins');
const dayEl = document.getElementById('day');
const toolEl = document.getElementById('tool');
const waterEl = document.getElementById('water');
const toastEl = document.getElementById('toast');
const logEl = document.getElementById('log');
const calendarEl = document.getElementById('calendar');
const statsEl = document.getElementById('stats');

const shop = buildShop(document.getElementById('shop'), state, (message) => {
  showToast(message);
  refreshHud();
});

function toolLabel() {
  if (state.tool === 'water') return '🚿 Watering can';
  if (state.tool === 'harvest') return '🧺 Harvest hands';
  const crop = cropById(state.selectedSeed);
  return `🌱 ${crop ? crop.name : 'Seed'} seeds`;
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toastEl.classList.remove('show'), 2600);
}

function refreshCalendar() {
  calendarEl.innerHTML = '';
  SEASONS.forEach((season, index) => {
    const card = document.createElement('div');
    card.className = 'season-card' + (index === state.seasonIndex ? ' current' : '');
    const head = document.createElement('div');
    head.className = 'season-head';
    head.textContent = `${season.emoji} ${season.name}`;
    card.appendChild(head);
    const days = document.createElement('div');
    days.className = 'season-days';
    for (let d = 1; d <= DAYS_PER_SEASON; d += 1) {
      const cell = document.createElement('span');
      cell.className = 'day-cell';
      cell.textContent = String(d);
      if (index === state.seasonIndex && d === state.dayInSeason) cell.classList.add('today');
      if (index === state.seasonIndex && d < state.dayInSeason) cell.classList.add('past');
      days.appendChild(cell);
    }
    card.appendChild(days);
    calendarEl.appendChild(card);
  });
}

function refreshHud() {
  coinsEl.textContent = `🪙 ${state.coins} coins`;
  dayEl.textContent = seasonDayLabel(state);
  toolEl.textContent = toolLabel();
  waterEl.style.setProperty('--fill', `${state.water}%`);
  document.getElementById('waterLabel').textContent = `🚿 Can: ${state.water}% full`;
  document.getElementById('waterBtn').classList.toggle('active', state.tool === 'water');
  document.getElementById('harvestBtn').classList.toggle('active', state.tool === 'harvest');
  const ready = countReady(state);
  const growing = countGrowing(state);
  statsEl.textContent = `Ready to pick: ${ready} · Growing: ${growing} · Planted: ${state.totalPlanted} · Harvested: ${state.totalHarvested} · Earned: ${state.totalEarned}c`;
  logEl.innerHTML = '';
  state.log.forEach((line) => {
    const item = document.createElement('li');
    item.textContent = line;
    logEl.appendChild(item);
  });
  refreshCalendar();
  shop.refresh();
}

function spawnDroplets(bedIndex, plotIndex) {
  const rect = plotRect(bedIndex, plotIndex);
  for (let i = 0; i < 14; i += 1) {
    ui.droplets.push({
      x: rect.x + 12 + Math.random() * (rect.w - 24),
      y: rect.y + 6 + Math.random() * 18,
      vy: 1.2 + Math.random() * 1.4,
      alpha: 0.9,
    });
  }
}

function endDay() {
  const result = advanceDay(state);
  showToast(result.grew > 0 ? `A new day dawns. ${result.grew} crop${result.grew === 1 ? '' : 's'} grew overnight.` : 'A new day dawns. The garden is thirsty — water it!');
  refreshHud();
}

document.getElementById('waterBtn').addEventListener('click', () => {
  state.tool = 'water';
  refreshHud();
});
document.getElementById('harvestBtn').addEventListener('click', () => {
  state.tool = 'harvest';
  refreshHud();
});
document.getElementById('refillBtn').addEventListener('click', () => {
  const result = refillCan(state);
  showToast(result.why);
  refreshHud();
});
document.getElementById('endDayBtn').addEventListener('click', endDay);

installInput(canvas, state, {
  onMouseMove: (point) => { ui.mouse = point; },
  onHover: (hit) => { ui.hover = hit; },
  onWatered: (bedIndex, plotIndex) => spawnDroplets(bedIndex, plotIndex),
  onAction: (result) => {
    if (result) showToast(result.why);
    refreshHud();
  },
  onToolChange: () => refreshHud(),
  onRefill: () => {
    const result = refillCan(state);
    showToast(result.why);
    refreshHud();
  },
  onEndDay: endDay,
});

function frame(now) {
  ui.time = now;
  ui.droplets = ui.droplets.filter((drop) => drop.alpha > 0.05);
  ui.droplets.forEach((drop) => {
    drop.y += drop.vy;
    drop.alpha -= 0.012;
  });
  drawGarden(ctx, state, ui);
  requestAnimationFrame(frame);
}

refreshHud();
requestAnimationFrame(frame);

// Test hook for the maker's own screenshots: drives the real game rules
// (plant, water, advance days) so every capture is a genuine game state.
window.__garden = { state, endDay, spawnDroplets, refreshHud };
