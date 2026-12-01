// Sunpatch Garden — tuning data: crops, seasons, prices, garden shape.
// One clear job: every number the game balances on lives here and nowhere else.

export const CROPS = [
  {
    id: 'lettuce',
    name: 'Lettuce',
    emoji: '🥬',
    seedCost: 3,
    sellPrice: 7,
    growDays: 2,
    yield: 2,
    seasons: ['spring'],
    blurb: 'Quick and leafy. Loves a cool spring morning.',
    leaf: '#7dc383',
    fruit: '#a8dba0',
  },
  {
    id: 'carrot',
    name: 'Carrot',
    emoji: '🥕',
    seedCost: 4,
    sellPrice: 9,
    growDays: 3,
    yield: 2,
    seasons: ['spring', 'autumn'],
    blurb: 'Patient roots. Twice the payoff in spring and autumn.',
    leaf: '#4e9a51',
    fruit: '#e8823a',
  },
  {
    id: 'strawberry',
    name: 'Strawberry',
    emoji: '🍓',
    seedCost: 9,
    sellPrice: 18,
    growDays: 4,
    yield: 3,
    seasons: ['spring', 'summer'],
    blurb: 'Sweet and fussy. Plant it while the sun is kind.',
    leaf: '#3f8f4f',
    fruit: '#e5484d',
  },
  {
    id: 'tomato',
    name: 'Tomato',
    emoji: '🍅',
    seedCost: 6,
    sellPrice: 15,
    growDays: 4,
    yield: 3,
    seasons: ['summer'],
    blurb: 'The summer classic. Thirsty, but worth every drop.',
    leaf: '#3e8e41',
    fruit: '#d9392b',
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    emoji: '🌻',
    seedCost: 8,
    sellPrice: 20,
    growDays: 5,
    yield: 2,
    seasons: ['summer'],
    blurb: 'Slow to rise, tall to shine. A summer showpiece.',
    leaf: '#4c9a52',
    fruit: '#f2b705',
  },
  {
    id: 'pumpkin',
    name: 'Pumpkin',
    emoji: '🎃',
    seedCost: 10,
    sellPrice: 28,
    growDays: 6,
    yield: 2,
    seasons: ['autumn'],
    blurb: 'The autumn heavyweight. Six days of patience, one big payday.',
    leaf: '#2f7d32',
    fruit: '#e07b24',
  },
];

export const SEASONS = [
  { id: 'spring', name: 'Spring', emoji: '🌸', sky: ['#bfe8ff', '#e8f7d9'], grass: '#79c25f', tint: '#8fce6e' },
  { id: 'summer', name: 'Summer', emoji: '☀️', sky: ['#8fd4ff', '#fff3b0'], grass: '#5fb84a', tint: '#f2c94c' },
  { id: 'autumn', name: 'Autumn', emoji: '🍂', sky: ['#ffd9a0', '#ffe9c9'], grass: '#b5a04a', tint: '#e07b24' },
  { id: 'winter', name: 'Winter', emoji: '❄️', sky: ['#cfe4f5', '#eef6fb'], grass: '#9db8a4', tint: '#7fb3d5' },
];

export const DAYS_PER_SEASON = 10;
export const PLOTS_PER_BED = 4;
export const BED_COUNT = 3;
export const PLOT_COUNT = PLOTS_PER_BED * BED_COUNT;

export const CAN_CAPACITY = 100;
export const WATER_PER_SPLASH = 20;
export const STARTING_COINS = 40;
export const STARTING_SEEDS = { lettuce: 2, carrot: 3, strawberry: 1, tomato: 1, sunflower: 0, pumpkin: 0 };

export const STAGE_NAMES = ['Empty', 'Seed', 'Sprout', 'Growing', 'Budding', 'Ready to pick'];
export const STAGE_COUNT = 5;

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

export function seasonById(id) {
  return SEASONS.find((s) => s.id === id) || SEASONS[0];
}

// Growth multiplier for a crop in a season: in-season crops thrive,
// off-season crops crawl, and winter slows everything down.
export function seasonMultiplier(crop, seasonId) {
  if (seasonId === 'winter') return 0.4;
  return crop.seasons.includes(seasonId) ? 1.3 : 0.7;
}
