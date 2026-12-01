// Sunpatch Garden — game state: one plain object, one factory, one reset.
// Nothing here draws or listens; it only holds what the garden is right now.

import {
  BED_COUNT,
  CAN_CAPACITY,
  PLOTS_PER_BED,
  SEASONS,
  STARTING_COINS,
  STARTING_SEEDS,
} from './config.js';

export function freshPlot() {
  return {
    cropId: null,
    progress: 0,
    moisture: 0,
    wateredToday: false,
    readyDays: 0,
  };
}

export function freshState() {
  const beds = [];
  for (let b = 0; b < BED_COUNT; b += 1) {
    const plots = [];
    for (let p = 0; p < PLOTS_PER_BED; p += 1) plots.push(freshPlot());
    beds.push({ id: b, plots });
  }
  return {
    coins: STARTING_COINS,
    seeds: { ...STARTING_SEEDS },
    harvest: {},
    beds,
    seasonIndex: 0,
    dayInSeason: 1,
    year: 1,
    water: CAN_CAPACITY,
    tool: 'water',
    selectedSeed: 'carrot',
    totalHarvested: 0,
    totalEarned: 0,
    totalPlanted: 0,
    log: [],
  };
}

export function currentSeason(state) {
  return SEASONS[state.seasonIndex];
}

export function seasonDayLabel(state) {
  return `Day ${state.dayInSeason} of ${SEASONS[state.seasonIndex].name} · Year ${state.year}`;
}

export function allPlots(state) {
  const out = [];
  state.beds.forEach((bed, bedIndex) => {
    bed.plots.forEach((plot, plotIndex) => {
      out.push({ bed, bedIndex, plot, plotIndex });
    });
  });
  return out;
}

export function plotAt(state, bedIndex, plotIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return null;
  return bed.plots[plotIndex] || null;
}

export function countReady(state) {
  return allPlots(state).filter((entry) => entry.plot.cropId && entry.plot.progress >= 1).length;
}

export function countGrowing(state) {
  return allPlots(state).filter((entry) => entry.plot.cropId && entry.plot.progress < 1).length;
}

export function pushLog(state, text) {
  state.log.unshift(text);
  if (state.log.length > 6) state.log.length = 6;
}
