// crops.js — the six original crops of Sunpatch Garden.
// One clear job: what can grow, what it costs, what it pays, and which
// season it loves. Names, art and numbers are all invented for this game.

export const CROPS = {
  pea: {
    id: 'pea',
    name: 'Sprout Pea',
    seedPrice: 3,
    sellPrice: 8,
    growPoints: 2,
    favoriteSeason: 'Spring',
    weakSeason: 'Winter',
    leaf: '#3f9e4d',
    fruit: '#7ed957',
    blurb: 'Quick and cheerful. Ready in 2 watered days.',
  },
  sunpetal: {
    id: 'sunpetal',
    name: 'Sunpetal',
    seedPrice: 6,
    sellPrice: 16,
    growPoints: 3,
    favoriteSeason: 'Summer',
    weakSeason: 'Winter',
    leaf: '#2f7d3a',
    fruit: '#ffc93c',
    blurb: 'A golden bloom that turns its face to the sun.',
  },
  carrot: {
    id: 'carrot',
    name: 'Star Carrot',
    seedPrice: 5,
    sellPrice: 14,
    growPoints: 3,
    favoriteSeason: 'Autumn',
    weakSeason: 'Summer',
    leaf: '#4da34a',
    fruit: '#ff8c42',
    blurb: 'Sweet roots that love cool autumn soil.',
  },
  pepper: {
    id: 'pepper',
    name: 'Ember Pepper',
    seedPrice: 9,
    sellPrice: 26,
    growPoints: 4,
    favoriteSeason: 'Summer',
    weakSeason: 'Spring',
    leaf: '#2e7d32',
    fruit: '#e63946',
    blurb: 'Slow, hot and worth the wait.',
  },
  berry: {
    id: 'berry',
    name: 'Cloudberry',
    seedPrice: 10,
    sellPrice: 30,
    growPoints: 4,
    favoriteSeason: 'Winter',
    weakSeason: 'Summer',
    leaf: '#5b8c5a',
    fruit: '#7b61c9',
    blurb: 'Frost-proof berries that ripen in the cold.',
  },
  melon: {
    id: 'melon',
    name: 'Moonmelon',
    seedPrice: 15,
    sellPrice: 55,
    growPoints: 6,
    favoriteSeason: 'Summer',
    weakSeason: 'Winter',
    leaf: '#3a7d44',
    fruit: '#cfe8b7',
    blurb: 'A pale giant. Six watered days to a fat melon.',
  },
};

export const CROP_ORDER = ['pea', 'sunpetal', 'carrot', 'pepper', 'berry', 'melon'];

// Growth points earned by one watered night in a given season.
export function growthPointsPerNight(crop, season) {
  if (season === crop.favoriteSeason) return 2;
  if (season === crop.weakSeason) return 0;
  return 1;
}

// Stage 0..3 from accumulated points (stage 3 means ripe and ready).
export function growthStage(crop, points) {
  if (points >= crop.growPoints) return 3;
  const frac = points / crop.growPoints;
  if (frac < 0.33) return 0;
  if (frac < 0.66) return 1;
  return 2;
}

export function isRipe(crop, points) {
  return points >= crop.growPoints;
}
