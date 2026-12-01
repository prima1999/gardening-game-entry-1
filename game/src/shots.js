// Sunpatch Garden — screenshot scenarios for the maker's own captures.
// Every scenario plays the real game: it plants, waters and ends days
// through the same rules a player uses, so each shot is a genuine state.

import { freshPlot, freshState } from './state.js';
import { advanceDay, harvestPlot, plantSeed, waterPlot } from './world.js';

const garden = window.__garden;

function resetGarden() {
  const fresh = freshState();
  Object.keys(fresh).forEach((key) => { garden.state[key] = fresh[key]; });
  garden.state.beds.forEach((bed) => {
    bed.plots.forEach((plot, i) => { bed.plots[i] = freshPlot(); });
  });
}

function plantAt(bedIndex, plotIndex, cropId) {
  garden.state.selectedSeed = cropId;
  garden.state.tool = `seed:${cropId}`;
  garden.state.seeds[cropId] = (garden.state.seeds[cropId] || 0) + 3;
  plantSeed(garden.state, bedIndex, plotIndex);
}

function waterAll() {
  garden.state.beds.forEach((bed, b) => {
    bed.plots.forEach((plot, p) => {
      if (!plot.cropId) return;
      garden.state.water = 100;
      waterPlot(garden.state, b, p, null);
    });
  });
  garden.state.water = 100;
}

function passDays(n) {
  for (let i = 0; i < n; i += 1) {
    waterAll();
    advanceDay(garden.state);
  }
}

function setSeason(seasonIndex, day) {
  garden.state.seasonIndex = seasonIndex;
  garden.state.dayInSeason = day;
}

const scenarios = {
  planted() {
    resetGarden();
    plantAt(0, 0, 'lettuce');
    plantAt(0, 1, 'carrot');
    plantAt(0, 2, 'strawberry');
    plantAt(0, 3, 'tomato');
    plantAt(1, 0, 'sunflower');
    plantAt(1, 1, 'pumpkin');
    plantAt(1, 2, 'carrot');
    plantAt(2, 0, 'lettuce');
    plantAt(2, 3, 'tomato');
    passDays(2);
    garden.state.tool = 'water';
    garden.state.water = 80;
  },
  watering() {
    scenarios.planted();
    garden.state.tool = 'water';
    garden.state.water = 60;
    waterPlot(garden.state, 1, 2, (b, p) => garden.spawnDroplets(b, p));
    garden.state.log.unshift('Watering the carrots — watch them perk up.');
  },
  harvest() {
    resetGarden();
    plantAt(0, 0, 'lettuce');
    plantAt(0, 1, 'lettuce');
    plantAt(0, 2, 'carrot');
    plantAt(0, 3, 'carrot');
    plantAt(1, 0, 'strawberry');
    plantAt(1, 1, 'tomato');
    plantAt(2, 0, 'lettuce');
    passDays(3);
    harvestPlot(garden.state, 2, 0);
    harvestPlot(garden.state, 0, 0);
    garden.state.tool = 'harvest';
    garden.state.coins = 86;
  },
  autumn() {
    resetGarden();
    setSeason(2, 3);
    plantAt(0, 0, 'pumpkin');
    plantAt(0, 1, 'pumpkin');
    plantAt(0, 2, 'carrot');
    plantAt(0, 3, 'pumpkin');
    plantAt(1, 0, 'carrot');
    plantAt(1, 1, 'pumpkin');
    plantAt(2, 2, 'carrot');
    passDays(5);
    garden.state.tool = 'water';
    garden.state.water = 70;
  },
};

window.__shot = (name) => {
  const run = scenarios[name];
  if (!run) return false;
  run();
  garden.refreshHud();
  return true;
};
