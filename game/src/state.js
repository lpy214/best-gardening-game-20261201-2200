// state.js — the garden's state and every rule that changes it.
// One clear job: create a fresh game, plant, water, harvest, weed, buy,
// sell, and roll the garden forward one day. No drawing happens here.

import {
  BED_COUNT,
  PLOTS_PER_BED,
  PLOT_COUNT,
  DAYS_PER_SEASON,
  SEASONS,
  START_COINS,
  SEASON_GOAL_COINS,
  WATER_LASTS_DAYS,
  WEED_CHANCE,
  WEATHER_ODDS,
} from './config.js';
import { CROPS, CROP_ORDER, growthPointsPerNight, isRipe } from './crops.js';
import { mulberry32, pickWeighted, randomInt } from './random.js';

export function emptyPlot() {
  return { crop: null, points: 0, water: 0, weed: false };
}

export function newGame(seed = 20261201) {
  const rng = mulberry32(seed);
  const seeds = {};
  const harvest = {};
  for (const id of CROP_ORDER) {
    seeds[id] = 0;
    harvest[id] = 0;
  }
  seeds.pea = 3;
  seeds.sunpetal = 2;
  seeds.carrot = 2;
  return {
    rng,
    day: 1,
    seasonIndex: 0,
    seasonDay: 1,
    year: 1,
    coins: START_COINS,
    seasonEarned: 0,
    seasonGoal: SEASON_GOAL_COINS,
    goalMet: false,
    seeds,
    harvest,
    plots: Array.from({ length: PLOT_COUNT }, () => emptyPlot()),
    tool: 'seed',
    selectedSeed: 'pea',
    weather: 'sunny',
    log: ['Welcome to Sunpatch Garden! Plant seeds, water them, harvest.'],
    cursor: null,
    yearDone: false,
    totalHarvested: 0,
    totalEarned: 0,
    dayBanner: 0,
  };
}

export function seasonName(state) {
  return SEASONS[state.seasonIndex];
}

export function plotAt(state, index) {
  return state.plots[index];
}

export function bedOf(index) {
  return Math.floor(index / PLOTS_PER_BED);
}

export function pushLog(state, message) {
  state.log.unshift(message);
  if (state.log.length > 5) state.log.length = 5;
}

// Plant the selected seed in an empty, weed-free plot.
export function plantSeed(state, index) {
  const plot = state.plots[index];
  const crop = CROPS[state.selectedSeed];
  if (plot.crop) return { ok: false, message: 'Something already grows here.' };
  if (plot.weed) return { ok: false, message: 'Pull the weed first!' };
  if (state.seeds[crop.id] <= 0) {
    return { ok: false, message: `No ${crop.name} seeds left — buy more.` };
  }
  state.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.points = 0;
  pushLog(state, `Planted a ${crop.name} seed.`);
  return { ok: true, sound: 'plant' };
}

// Water a plot: it stays wet for WATER_LASTS_DAYS mornings.
export function waterPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.crop && !plot.weed) {
    return { ok: false, message: 'Nothing to water on bare soil.' };
  }
  plot.water = WATER_LASTS_DAYS;
  pushLog(state, plot.crop ? `Watered the ${CROPS[plot.crop].name}.` : 'Watered the soil.');
  return { ok: true, sound: 'water' };
}

// Harvest a ripe crop into the basket.
export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.crop) return { ok: false, message: 'Nothing to harvest here.' };
  const crop = CROPS[plot.crop];
  if (!isRipe(crop, plot.points)) {
    return { ok: false, message: `${crop.name} is not ripe yet.` };
  }
  state.harvest[crop.id] += 1;
  state.totalHarvested += 1;
  state.plots[index] = emptyPlot();
  pushLog(state, `Harvested a ${crop.name}! Sell it from your basket.`);
  return { ok: true, sound: 'harvest' };
}

// Pull a weed out of a plot.
export function pullWeed(state, index) {
  const plot = state.plots[index];
  if (!plot.weed) return { ok: false, message: 'No weed here.' };
  plot.weed = false;
  pushLog(state, 'Pulled a weed. The bed can breathe again.');
  return { ok: true, sound: 'weed' };
}

// Buy one seed of the given crop if the player can afford it.
export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedPrice) {
    return { ok: false, message: `Not enough coins for ${crop.name} seeds.` };
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] += 1;
  pushLog(state, `Bought a ${crop.name} seed for ${crop.seedPrice} coins.`);
  return { ok: true, sound: 'coin' };
}

// Sell everything in the harvest basket.
export function sellHarvest(state) {
  let count = 0;
  let earned = 0;
  for (const id of CROP_ORDER) {
    const n = state.harvest[id];
    if (n > 0) {
      count += n;
      earned += n * CROPS[id].sellPrice;
      state.harvest[id] = 0;
    }
  }
  if (count === 0) return { ok: false, message: 'Your basket is empty.' };
  state.coins += earned;
  state.seasonEarned += earned;
  state.totalEarned += earned;
  if (!state.goalMet && state.seasonEarned >= state.seasonGoal) {
    state.goalMet = true;
    pushLog(state, `Season goal met! Earned ${state.seasonEarned} coins this season.`);
  } else {
    pushLog(state, `Sold ${count} harvest for ${earned} coins.`);
  }
  return { ok: true, sound: 'coin', earned };
}

// Use the currently held tool on a plot.
export function useToolOnPlot(state, index) {
  if (state.tool === 'seed') return plantSeed(state, index);
  if (state.tool === 'water') return waterPlot(state, index);
  if (state.tool === 'harvest') return harvestPlot(state, index);
  if (state.tool === 'weed') return pullWeed(state, index);
  return { ok: false, message: '' };
}

// Roll the garden forward one day: weather, growth, drying soil, weeds,
// and the season calendar. Returns a summary for the day banner.
export function endDay(state) {
  const season = seasonName(state);
  const weather = pickWeighted(state.rng, WEATHER_ODDS);
  state.weather = weather;
  let grew = 0;
  let ripened = 0;
  let weeds = 0;
  for (const plot of state.plots) {
    if (plot.crop) {
      const crop = CROPS[plot.crop];
      const wasRipe = isRipe(crop, plot.points);
      const wet = plot.water > 0 || weather === 'rainy';
      if (wet && !plot.weed) {
        plot.points += growthPointsPerNight(crop, season);
        grew += 1;
      }
      if (!wasRipe && isRipe(crop, plot.points)) ripened += 1;
    }
    if (weather === 'rainy') plot.water = WATER_LASTS_DAYS;
    else if (plot.water > 0) plot.water -= 1;
    if (!plot.weed && state.rng() < WEED_CHANCE) {
      plot.weed = true;
      weeds += 1;
    }
  }
  state.seasonDay += 1;
  state.day += 1;
  if (state.seasonDay > DAYS_PER_SEASON) {
    state.seasonDay = 1;
    state.seasonIndex += 1;
    state.seasonEarned = 0;
    state.goalMet = false;
    if (state.seasonIndex >= SEASONS.length) {
      state.seasonIndex = 0;
      state.year += 1;
      state.yearDone = true;
    }
  }
  const summary = {
    weather,
    grew,
    ripened,
    weeds,
    season: seasonName(state),
    day: state.day,
  };
  let note = `Day ${state.day} — ${summary.season}, ${weather}.`;
  if (ripened > 0) note += ` ${ripened} crop${ripened > 1 ? 's' : ''} ripened!`;
  if (weeds > 0) note += ` ${weeds} weed${weeds > 1 ? 's' : ''} sprouted.`;
  pushLog(state, note);
  state.dayBanner = 150;
  return summary;
}

// Bed index (0..2) and plot position for layout math.
export function bedLayout(bed) {
  return { bed, x: 0, y: bed };
}

export { BED_COUNT, PLOTS_PER_BED, randomInt };
