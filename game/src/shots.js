// shots.js — deterministic setups for the entry's screenshots.
// One clear job: given a shot name (?shot=...), arrange the garden so the
// screenshot shows the game at its best: beds at several growth stages, a
// watering can in hand, the seed and harvest inventories, and the calendar.

import { CROPS, CROP_ORDER } from './crops.js';
import { newGame, seasonName } from './state.js';
import { mulberry32 } from './random.js';

function setPlot(state, index, cropId, points, water, weed = false) {
  state.plots[index] = { crop: cropId, points, water, weed };
}

function stockSeeds(state, counts) {
  for (const id of CROP_ORDER) state.seeds[id] = counts[id] || 0;
}

function stockHarvest(state, counts) {
  for (const id of CROP_ORDER) state.harvest[id] = counts[id] || 0;
}

// The cover: a thriving summer garden, every growth stage on show, the
// watering can held over a thirsty bed, basket half full.
export function shotGarden() {
  const state = newGame(7);
  state.day = 12;
  state.seasonIndex = 1; // Summer
  state.seasonDay = 4;
  state.weather = 'sunny';
  state.coins = 86;
  state.seasonEarned = 74;
  stockSeeds(state, { pea: 4, sunpetal: 3, carrot: 2, pepper: 2, berry: 1, melon: 1 });
  stockHarvest(state, { pea: 3, sunpetal: 2, carrot: 1 });
  // Bed 1: a full row of stages, pea sprout to ripe melon.
  setPlot(state, 0, 'pea', 0, 1);
  setPlot(state, 1, 'pea', 1, 1);
  setPlot(state, 2, 'sunpetal', 1, 1);
  setPlot(state, 3, 'sunpetal', 2, 0);
  setPlot(state, 4, 'melon', 3, 1);
  setPlot(state, 5, 'melon', 6, 1);
  // Bed 2: carrots and peppers, one ripe, one weedy.
  setPlot(state, 6, 'carrot', 3, 1);
  setPlot(state, 7, 'carrot', 1, 0);
  setPlot(state, 8, 'pepper', 2, 1);
  setPlot(state, 9, 'pepper', 4, 0);
  setPlot(state, 10, 'berry', 2, 1, true);
  setPlot(state, 11, 'berry', 4, 1);
  // Bed 3: young plantings and one empty tilled plot.
  setPlot(state, 12, 'pea', 2, 1);
  setPlot(state, 13, 'sunpetal', 3, 0);
  setPlot(state, 14, 'carrot', 0, 1);
  setPlot(state, 15, 'melon', 1, 0);
  setPlot(state, 17, 'pepper', 1, 1);
  state.tool = 'water';
  state.selectedSeed = 'sunpetal';
  state.cursor = { x: 300, y: 250 };
  state.hoverPlot = 3;
  return state;
}

// Day one: fresh tilled beds, first seeds in, seed pouch in hand.
export function shotPlanting() {
  const state = newGame(21);
  state.day = 1;
  state.seasonIndex = 0; // Spring
  state.seasonDay = 1;
  state.weather = 'sunny';
  state.coins = 40;
  stockSeeds(state, { pea: 3, sunpetal: 2, carrot: 2, pepper: 1, berry: 1, melon: 0 });
  setPlot(state, 0, 'pea', 0, 1);
  setPlot(state, 1, 'pea', 0, 0);
  setPlot(state, 6, 'sunpetal', 0, 1);
  setPlot(state, 12, 'carrot', 0, 0);
  state.tool = 'seed';
  state.selectedSeed = 'sunpetal';
  state.cursor = { x: 430, y: 300 };
  state.hoverPlot = 2;
  return state;
}

// Harvest morning: ripe crops everywhere, basket full, calendar on day 8.
export function shotHarvest() {
  const state = newGame(99);
  state.day = 16;
  state.seasonIndex = 1; // Summer
  state.seasonDay = 8;
  state.weather = 'cloudy';
  state.coins = 132;
  state.seasonEarned = 148;
  state.goalMet = true;
  stockSeeds(state, { pea: 2, sunpetal: 1, carrot: 3, pepper: 1, berry: 2, melon: 0 });
  stockHarvest(state, { pea: 4, sunpetal: 3, carrot: 2, pepper: 2, berry: 1, melon: 1 });
  setPlot(state, 0, 'pea', 2, 0);
  setPlot(state, 1, 'sunpetal', 3, 0);
  setPlot(state, 2, 'carrot', 3, 1);
  setPlot(state, 3, 'pepper', 4, 0);
  setPlot(state, 4, 'melon', 6, 0);
  setPlot(state, 5, 'berry', 4, 1);
  setPlot(state, 6, 'pea', 2, 1);
  setPlot(state, 7, 'sunpetal', 3, 0);
  setPlot(state, 8, 'carrot', 3, 0);
  setPlot(state, 9, 'pepper', 4, 1);
  setPlot(state, 12, 'berry', 4, 0);
  setPlot(state, 13, 'melon', 5, 1);
  setPlot(state, 14, 'sunpetal', 2, 1);
  state.tool = 'harvest';
  state.selectedSeed = 'pea';
  state.cursor = { x: 560, y: 430 };
  state.hoverPlot = 3;
  return state;
}

export function applyShot(name) {
  if (name === 'garden') return shotGarden();
  if (name === 'planting') return shotPlanting();
  if (name === 'harvest') return shotHarvest();
  return null;
}

export { mulberry32, CROPS, seasonName };
