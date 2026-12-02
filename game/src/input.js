// input.js — mouse and keyboard controls for Sunpatch Garden.
// One clear job: translate clicks and keys into game actions, and report
// where each clickable thing on the canvas is.

import { CROP_ORDER } from './crops.js';
import { plotAtPoint } from './render.js';
import { buySeed, endDay, sellHarvest, useToolOnPlot } from './state.js';
import { playSound } from './audio.js';

function inside(x, y, box) {
  return box && x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height;
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

// Handle one click. Returns true when the click did something.
export function handleClick(state, canvas, event, onDayEnd) {
  const { x, y } = canvasPoint(canvas, event);
  state.cursor = { x, y };

  const plot = plotAtPoint(x, y);
  if (plot >= 0) {
    const result = useToolOnPlot(state, plot);
    playSound(result.ok ? result.sound || 'plant' : 'error');
    return true;
  }

  if (state.endDayButton && inside(x, y, state.endDayButton)) {
    endDay(state);
    playSound('day');
    if (onDayEnd) onDayEnd();
    return true;
  }

  if (state.sellButton && inside(x, y, state.sellButton)) {
    const result = sellHarvest(state);
    playSound(result.ok ? 'coin' : 'error');
    return true;
  }

  if (state.toolButtons) {
    for (const tool of Object.keys(state.toolButtons)) {
      if (inside(x, y, state.toolButtons[tool])) {
        state.tool = tool;
        playSound('plant');
        return true;
      }
    }
  }

  if (state.seedRows) {
    for (const id of CROP_ORDER) {
      const row = state.seedRows[id];
      if (!row) continue;
      if (inside(x, y, row.buy)) {
        const result = buySeed(state, id);
        playSound(result.ok ? 'coin' : 'error');
        return true;
      }
      if (inside(x, y, row)) {
        state.selectedSeed = id;
        state.tool = 'seed';
        playSound('plant');
        return true;
      }
    }
  }
  return false;
}

export function handleMouseMove(state, canvas, event) {
  const { x, y } = canvasPoint(canvas, event);
  state.cursor = { x, y };
  state.hoverPlot = plotAtPoint(x, y);
}

export function handleKey(state, event, onDayEnd) {
  const key = event.key.toLowerCase();
  if (key >= '1' && key <= '6') {
    state.selectedSeed = CROP_ORDER[Number(key) - 1];
    state.tool = 'seed';
    playSound('plant');
    return true;
  }
  if (key === 'q') {
    state.tool = 'water';
    playSound('plant');
    return true;
  }
  if (key === 'e') {
    state.tool = 'harvest';
    playSound('plant');
    return true;
  }
  if (key === 'r') {
    state.tool = 'weed';
    playSound('plant');
    return true;
  }
  if (key === ' ') {
    event.preventDefault();
    if (state.yearDone) {
      state.yearDone = false;
    } else {
      endDay(state);
      playSound('day');
    }
    if (onDayEnd) onDayEnd();
    return true;
  }
  if (key === 'b') {
    const result = buySeed(state, state.selectedSeed);
    playSound(result.ok ? 'coin' : 'error');
    return true;
  }
  return false;
}
