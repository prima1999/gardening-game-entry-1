// Sunpatch Garden — garden rules: planting, watering, growing, harvesting,
// and the day and season clock. Every rule the player feels lives here.

import {
  CAN_CAPACITY,
  DAYS_PER_SEASON,
  SEASONS,
  WATER_PER_SPLASH,
  cropById,
  seasonMultiplier,
} from './config.js';
import { allPlots, currentSeason, freshPlot, pushLog } from './state.js';

export function stageOf(plot) {
  if (!plot.cropId) return 0;
  if (plot.progress >= 1) return 5;
  return 1 + Math.floor(plot.progress * 4);
}

export function isReady(plot) {
  return Boolean(plot.cropId) && plot.progress >= 1;
}

export function plantSeed(state, bedIndex, plotIndex) {
  const plot = state.beds[bedIndex] && state.beds[bedIndex].plots[plotIndex];
  if (!plot || plot.cropId) return { ok: false, why: plot ? 'That plot is already planted.' : 'No such plot.' };
  const crop = cropById(state.selectedSeed);
  if (!crop) return { ok: false, why: 'Pick a seed first.' };
  if ((state.seeds[crop.id] || 0) < 1) return { ok: false, why: `No ${crop.name} seeds left — buy more in the shop.` };
  state.seeds[crop.id] -= 1;
  plot.cropId = crop.id;
  plot.progress = 0;
  plot.moisture = plot.moisture > 0 ? plot.moisture : 0;
  state.totalPlanted += 1;
  pushLog(state, `Planted ${crop.emoji} ${crop.name} in bed ${bedIndex + 1}.`);
  return { ok: true, why: `${crop.name} planted.` };
}

export function waterPlot(state, bedIndex, plotIndex, fx) {
  const plot = state.beds[bedIndex] && state.beds[bedIndex].plots[plotIndex];
  if (!plot) return { ok: false, why: 'No such plot.' };
  if (state.water < WATER_PER_SPLASH) {
    return { ok: false, why: 'The can is empty — refill it at the well.' };
  }
  state.water -= WATER_PER_SPLASH;
  plot.moisture = Math.min(2, plot.moisture + 1);
  plot.wateredToday = true;
  if (fx) fx(bedIndex, plotIndex);
  if (!plot.cropId) {
    pushLog(state, 'Watered bare soil. Plant a seed there to put it to work.');
    return { ok: true, why: 'Soil watered.' };
  }
  const crop = cropById(plot.cropId);
  pushLog(state, `Watered the ${crop.name}. It drinks it up happily.`);
  return { ok: true, why: `${crop.name} watered.` };
}

export function harvestPlot(state, bedIndex, plotIndex) {
  const plot = state.beds[bedIndex] && state.beds[bedIndex].plots[plotIndex];
  if (!plot || !plot.cropId) return { ok: false, why: 'Nothing to harvest here.' };
  if (!isReady(plot)) {
    const crop = cropById(plot.cropId);
    return { ok: false, why: `The ${crop.name} is not ripe yet — give it more days and water.` };
  }
  const crop = cropById(plot.cropId);
  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + crop.yield;
  state.totalHarvested += crop.yield;
  const name = crop.name;
  Object.assign(plot, freshPlot());
  pushLog(state, `Harvested ${crop.yield}× ${crop.emoji} ${name}. Into the basket!`);
  return { ok: true, why: `${crop.yield}× ${name} harvested.` };
}

export function refillCan(state) {
  if (state.water >= CAN_CAPACITY) return { ok: false, why: 'The can is already full.' };
  state.water = CAN_CAPACITY;
  pushLog(state, 'Refilled the watering can at the well. Slosh, slosh.');
  return { ok: true, why: 'Can refilled.' };
}

export function buySeeds(state, cropId, amount) {
  const crop = cropById(cropId);
  if (!crop) return { ok: false, why: 'Unknown seed.' };
  const cost = crop.seedCost * amount;
  if (state.coins < cost) return { ok: false, why: `Need ${cost} coins for ${amount}× ${crop.name} seed.` };
  state.coins -= cost;
  state.seeds[crop.id] = (state.seeds[crop.id] || 0) + amount;
  pushLog(state, `Bought ${amount}× ${crop.name} seed for ${cost} coins.`);
  return { ok: true, why: `Bought ${amount}× ${crop.name} seed.` };
}

export function sellHarvest(state, cropId) {
  const crop = cropById(cropId);
  const amount = state.harvest[cropId] || 0;
  if (!crop || amount < 1) return { ok: false, why: 'Nothing of that crop to sell.' };
  const earned = amount * crop.sellPrice;
  state.coins += earned;
  state.totalEarned += earned;
  state.harvest[cropId] = 0;
  pushLog(state, `Sold ${amount}× ${crop.emoji} ${crop.name} for ${earned} coins.`);
  return { ok: true, why: `Sold for ${earned} coins.` };
}

export function sellAllHarvest(state) {
  let earned = 0;
  let kinds = 0;
  Object.keys(state.harvest).forEach((id) => {
    const amount = state.harvest[id] || 0;
    if (amount < 1) return;
    const crop = cropById(id);
    earned += amount * crop.sellPrice;
    kinds += 1;
    state.harvest[id] = 0;
  });
  if (earned < 1) return { ok: false, why: 'The basket is empty — harvest something first.' };
  state.coins += earned;
  state.totalEarned += earned;
  pushLog(state, `Sold the whole basket (${kinds} kinds) for ${earned} coins.`);
  return { ok: true, why: `Sold everything for ${earned} coins.` };
}

// One day passes: watered crops grow, dry crops stall, ripe crops wait,
// and the season clock ticks. Moisture carries into the next day.
export function advanceDay(state) {
  const season = currentSeason(state);
  let grew = 0;
  let thirsty = 0;
  allPlots(state).forEach(({ plot }) => {
    if (!plot.cropId) return;
    if (isReady(plot)) {
      plot.readyDays += 1;
      return;
    }
    const crop = cropById(plot.cropId);
    if (plot.moisture > 0) {
      const gain = (seasonMultiplier(crop, season.id) / crop.growDays) * 0.9;
      plot.progress = Math.min(1, plot.progress + gain);
      grew += 1;
    } else {
      thirsty += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - 1);
    plot.wateredToday = false;
  });

  state.dayInSeason += 1;
  if (state.dayInSeason > DAYS_PER_SEASON) {
    state.dayInSeason = 1;
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
    if (state.seasonIndex === 0) state.year += 1;
    const next = currentSeason(state);
    pushLog(state, `${next.emoji} ${next.name} has arrived! Crops that love ${next.name.toLowerCase()} grow faster now.`);
  }
  const summary = grew > 0
    ? `Day ends: ${grew} crop${grew === 1 ? '' : 's'} grew.`
    : 'Day ends: nothing grew — thirsty soil needs water.';
  if (thirsty > 0) pushLog(state, `${thirsty} crop${thirsty === 1 ? ' is' : 's are'} thirsty. Water them tomorrow.`);
  pushLog(state, summary);
  return { grew, thirsty };
}
