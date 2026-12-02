// main.js — the entry point that starts Sunpatch Garden.
// One clear job: wire the canvas, the input and the render loop together,
// pick a screenshot setup when asked, and run a headless self-test.

import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { newGame, plantSeed, waterPlot, harvestPlot, endDay, sellHarvest, buySeed } from './state.js';
import { CROPS } from './crops.js';
import { render } from './render.js';
import { handleClick, handleMouseMove, handleKey } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const selfTest = params.get('selftest') === '1';

let state = shotName ? applyShot(shotName) || newGame() : newGame();
window.__gardenState = state;

let startTime = performance.now();

function frame(now) {
  if (state.dayBanner > 0) state.dayBanner -= 1;
  render(ctx, state, now - startTime);
  requestAnimationFrame(frame);
}

canvas.addEventListener('click', (event) => {
  handleClick(state, canvas, event);
});
canvas.addEventListener('mousemove', (event) => {
  handleMouseMove(state, canvas, event);
});
window.addEventListener('keydown', (event) => {
  handleKey(state, event);
});

window.addEventListener('error', (event) => {
  document.title = `ERROR: ${event.message}`;
});

// Headless self-test (?selftest=1): play a scripted game and report the
// result into the document title and a #selftest node, so a headless
// browser run can prove the rules work without a human clicking.
function runSelfTest() {
  const results = [];
  const check = (name, ok) => results.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  try {
    const s = newGame(42);
    check('fresh game has 18 plots', s.plots.length === 18);
    check('fresh game starts with 40 coins', s.coins === 40);
    check('fresh game starts Spring day 1', s.seasonIndex === 0 && s.seasonDay === 1);

    s.selectedSeed = 'pea';
    s.tool = 'seed';
    const planted = plantSeed(s, 0);
    check('planting a pea works', planted.ok && s.plots[0].crop === 'pea' && s.seeds.pea === 2);
    const blocked = plantSeed(s, 0);
    check('planting on a planted plot is refused', !blocked.ok);

    const watered = waterPlot(s, 0);
    check('watering works', watered.ok && s.plots[0].water === 2);

    endDay(s);
    check('one watered day grows a pea 1 point', s.plots[0].points >= 1);
    check('day counter advances', s.day === 2);

    // Force a ripe crop, harvest it, sell it.
    s.plots[0].points = CROPS.pea.growPoints;
    const harvested = harvestPlot(s, 0);
    check('harvesting a ripe pea works', harvested.ok && s.harvest.pea === 1 && !s.plots[0].crop);
    const sold = sellHarvest(s);
    check('selling pays 8 coins for one pea', sold.ok && sold.earned === 8 && s.coins === 48);

    const bought = buySeed(s, 'melon');
    check('buying a moonmelon seed costs 15', bought.ok && s.coins === 33 && s.seeds.melon === 1);

    // Season math: favorite season grows double, weak season not at all.
    const summer = newGame(7);
    summer.seasonIndex = 1;
    summer.selectedSeed = 'sunpetal';
    plantSeed(summer, 0);
    waterPlot(summer, 0);
    endDay(summer);
    check('sunpetal grows 2 points on a watered summer night', summer.plots[0].points === 2);

    const winter = newGame(7);
    winter.seasonIndex = 3;
    winter.selectedSeed = 'pea';
    plantSeed(winter, 0);
    waterPlot(winter, 0);
    endDay(winter);
    check('pea does not grow on a watered winter night', winter.plots[0].points === 0);

    // A full render pass over a busy garden must not throw.
    const busy = applyShot('garden');
    render(ctx, busy, 1000);
    check('rendering the cover garden works', true);
    const shot2 = applyShot('harvest');
    render(ctx, shot2, 1000);
    check('rendering the harvest garden works', true);
  } catch (err) {
    results.push(`FAIL exception: ${err.message}`);
  }
  const failed = results.filter((r) => r.startsWith('FAIL'));
  const summary = failed.length === 0
    ? `SELFTEST PASS (${results.length} checks)`
    : `SELFTEST FAIL (${failed.length}/${results.length})`;
  document.title = summary;
  const node = document.getElementById('selftest');
  if (node) node.textContent = [summary, ...results].join('\n');
  window.__selftest = { summary, results };
}

if (selfTest) {
  runSelfTest();
} else {
  requestAnimationFrame(frame);
}
