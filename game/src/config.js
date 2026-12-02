// config.js — tuning constants for Sunpatch Garden.
// One clear job: every number the game balances on lives here.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

// Garden grid: 3 beds, 6 plots each.
export const BED_COUNT = 3;
export const PLOTS_PER_BED = 6;
export const PLOT_COUNT = BED_COUNT * PLOTS_PER_BED;

// Garden geometry (canvas pixels).
export const GARDEN = { x: 48, y: 118, bedWidth: 780, bedHeight: 196, bedGap: 14 };
export const PLOT = { width: 122, height: 176, gap: 8 };

// Side panel geometry.
export const PANEL = { x: 872, y: 118, width: 360, height: 640 };

// A season lasts this many days; the year runs Spring, Summer, Autumn, Winter.
export const DAYS_PER_SEASON = 8;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_COLORS = ['#7ec850', '#f2b705', '#e07b39', '#7fb3d5'];

// Starting money and the season goal the player chases.
export const START_COINS = 40;
export const SEASON_GOAL_COINS = 150;

// A plot stays wet this many mornings after one watering (rain refreshes it).
export const WATER_LASTS_DAYS = 2;

// Chance a plot sprouts a weed overnight (0..1).
export const WEED_CHANCE = 0.14;

// Weather odds rolled each morning: sunny, cloudy, rainy.
export const WEATHER_ODDS = { sunny: 0.55, cloudy: 0.25, rainy: 0.20 };

// Growth stages shown on screen: 0 sprout, 1 young, 2 bushy, 3 ripe.
export const GROWTH_STAGES = 4;

// Tools the player can hold.
export const TOOLS = ['seed', 'water', 'harvest', 'weed'];
export const TOOL_NAMES = {
  seed: 'Seed Pouch',
  water: 'Watering Can',
  harvest: 'Harvest Basket',
  weed: 'Weeding Hand',
};
