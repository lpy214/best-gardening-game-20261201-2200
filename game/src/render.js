// render.js — everything the player sees, drawn on one canvas.
// One clear job: turn the game state into the garden, the tool belt, the
// seed and harvest inventories, and the season calendar. No rules live here.

import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  GARDEN,
  PLOT,
  PANEL,
  DAYS_PER_SEASON,
  SEASONS,
  SEASON_COLORS,
  TOOL_NAMES,
  TOOLS,
} from './config.js';
import { CROPS, CROP_ORDER, growthStage, isRipe } from './crops.js';
import { seasonName } from './state.js';

const INK = '#3b2f23';
const CREAM = '#fbf6e9';
const GRASS_A = '#8fce62';
const GRASS_B = '#7cc45a';
const SOIL_DRY = '#8a5a35';
const SOIL_WET = '#5d3a22';

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight || 600} ${size}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function plotRect(index) {
  const bed = Math.floor(index / 6);
  const col = index % 6;
  const bedY = GARDEN.y + bed * (GARDEN.bedHeight + GARDEN.bedGap);
  return {
    x: GARDEN.x + 4 + col * (PLOT.width + PLOT.gap),
    y: bedY + 10,
    width: PLOT.width,
    height: PLOT.height,
    bed,
    col,
  };
}

export function plotAtPoint(x, y) {
  for (let i = 0; i < 18; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height) return i;
  }
  return -1;
}

// ---- plants ---------------------------------------------------------------

function drawLeaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, crop, stage, cx, baseY, sway, time) {
  const wobble = Math.sin(time / 600 + sway) * (stage + 1);
  ctx.save();
  ctx.translate(cx + wobble, baseY);
  if (stage === 0) {
    drawLeaf(ctx, 0, -6, 16, -0.7, crop.leaf);
    drawLeaf(ctx, 0, -6, 16, -2.4, crop.leaf);
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -8);
    ctx.stroke();
  } else {
    const stemH = stage === 1 ? 34 : stage === 2 ? 52 : 64;
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4, -stemH / 2, 0, -stemH);
    ctx.stroke();
    drawLeaf(ctx, 0, -stemH * 0.45, 22, -0.8, crop.leaf);
    drawLeaf(ctx, 0, -stemH * 0.6, 22, -2.3, crop.leaf);
    drawLeaf(ctx, 0, -stemH * 0.8, 18, -1.2, crop.leaf);
    if (stage === 2) {
      circle(ctx, 0, -stemH - 4, 6, crop.fruit);
      circle(ctx, -10, -stemH + 4, 4, crop.fruit);
      circle(ctx, 10, -stemH + 2, 4, crop.fruit);
    }
    if (stage === 3) drawRipeFruit(ctx, crop, stemH);
  }
  ctx.restore();
}

function drawRipeFruit(ctx, crop, stemH) {
  const top = -stemH - 6;
  if (crop.id === 'pea') {
    for (const [dx, dy] of [[-12, -8], [10, -14], [0, 4]]) {
      ctx.save();
      ctx.translate(dx, top + dy);
      ctx.rotate(0.5);
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (crop.id === 'sunpetal') {
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ellipse(ctx, Math.cos(a) * 13, top + Math.sin(a) * 13, 8, 5, crop.fruit);
    }
    circle(ctx, 0, top, 9, '#8a5a2b');
  } else if (crop.id === 'carrot') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(-9, top + 2);
    ctx.lineTo(9, top + 2);
    ctx.lineTo(0, top + 24);
    ctx.closePath();
    ctx.fill();
    drawLeaf(ctx, 0, top, 18, -1.9, crop.leaf);
    drawLeaf(ctx, 0, top, 18, -1.2, crop.leaf);
  } else if (crop.id === 'pepper') {
    for (const [dx, dy] of [[-10, -4], [9, -10], [0, 6]]) {
      ellipse(ctx, dx, top + dy, 7, 11, crop.fruit);
    }
  } else if (crop.id === 'berry') {
    for (const [dx, dy, r] of [[-11, -6, 6], [10, -10, 6], [0, 2, 7], [-2, -14, 5]]) {
      circle(ctx, dx, top + dy, r, crop.fruit);
      circle(ctx, dx - 2, top + dy - 2, 2, '#b9a5e8');
    }
  } else if (crop.id === 'melon') {
    circle(ctx, 0, top + 8, 22, crop.fruit);
    ctx.strokeStyle = '#9db98a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, top + 8, 15, 0.4, Math.PI - 0.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, top + 8, 8, 0.4, Math.PI - 0.4);
    ctx.stroke();
  }
}

function drawWeed(ctx, cx, baseY, time) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.strokeStyle = '#2e5d23';
  ctx.lineWidth = 3;
  for (const [dx, h, lean] of [[-10, 26, -0.3], [0, 34, 0.1], [10, 24, 0.35]]) {
    ctx.beginPath();
    ctx.moveTo(dx, 0);
    ctx.quadraticCurveTo(dx + lean * 20, -h / 2, dx + lean * 26, -h);
    ctx.stroke();
  }
  ctx.restore();
}

// ---- watering can ---------------------------------------------------------

function drawWateringCan(ctx, x, y, scale, droplets) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#2f8f8b';
  rr(ctx, -26, -18, 44, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#26706d';
  rr(ctx, -26, -18, 44, 10, 8);
  ctx.fill();
  ctx.strokeStyle = '#26706d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(18, -8);
  ctx.lineTo(38, 6);
  ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  circle(ctx, 40, 8, 6, '#e8b64c');
  ctx.strokeStyle = '#26706d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-28, -2, 12, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  if (droplets) {
    ctx.fillStyle = '#4db2ff';
    for (const [dx, dy] of [[34, 22], [42, 30], [28, 34], [46, 40]]) {
      ellipse(ctx, dx, dy, 2.5, 4, '#4db2ff');
    }
  }
  ctx.restore();
}

// ---- main render ----------------------------------------------------------

export function render(ctx, state, time) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawSky(ctx, time);
  drawHeader(ctx, state);
  drawGarden(ctx, state, time);
  drawPanel(ctx, state);
  drawLog(ctx, state);
  if (state.dayBanner > 0) drawDayBanner(ctx, state);
  if (state.yearDone) drawYearDone(ctx, state);
  drawCursorTool(ctx, state, time);
}

function drawSky(ctx, time) {
  ctx.fillStyle = '#dff3d8';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  circle(ctx, 1140, 52, 30, '#ffd94d');
  circle(ctx, 1140, 52, 44, 'rgba(255, 217, 77, 0.25)');
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [cx, cy] of [[240, 46], [560, 34]]) {
    ellipse(ctx, cx, cy, 52, 16, 'rgba(255,255,255,0.8)');
    ellipse(ctx, cx + 30, cy + 6, 38, 13, 'rgba(255,255,255,0.8)');
  }
}

function drawHeader(ctx, state) {
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 100);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(0, 100, CANVAS_WIDTH, 4);
  text(ctx, '🌱 Sunpatch Garden', 48, 52, 34, INK, 800);
  text(ctx, 'Plant · Water · Harvest — a cozy garden game', 48, 82, 15, '#7a6a55', 500);

  const seasonColor = SEASON_COLORS[state.seasonIndex];
  ctx.fillStyle = seasonColor;
  rr(ctx, 560, 22, 300, 56, 12);
  ctx.fill();
  text(ctx, `${seasonName(state)} · Day ${state.seasonDay} of ${DAYS_PER_SEASON}`, 710, 46, 19, '#ffffff', 700, 'center');
  const weatherIcon = state.weather === 'rainy' ? '🌧 Rainy' : state.weather === 'cloudy' ? '☁ Cloudy' : '☀ Sunny';
  text(ctx, `${weatherIcon} · Year ${state.year}`, 710, 68, 14, '#ffffff', 600, 'center');

  ctx.fillStyle = '#fff3c4';
  rr(ctx, 900, 22, 332, 56, 12);
  ctx.fill();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2;
  rr(ctx, 900, 22, 332, 56, 12);
  ctx.stroke();
  text(ctx, `🪙 ${state.coins} coins`, 1066, 58, 26, '#7a5b00', 800, 'center');
}

function drawGarden(ctx, state, time) {
  for (let bed = 0; bed < 3; bed += 1) {
    const bedY = GARDEN.y + bed * (GARDEN.bedHeight + GARDEN.bedGap);
    ctx.fillStyle = bed % 2 === 0 ? GRASS_A : GRASS_B;
    rr(ctx, GARDEN.x, bedY, GARDEN.bedWidth, GARDEN.bedHeight, 14);
    ctx.fill();
    text(ctx, `Bed ${bed + 1}`, GARDEN.x + 14, bedY + 20, 13, 'rgba(255,255,255,0.85)', 700);
    for (let col = 0; col < 6; col += 1) {
      drawPlot(ctx, state, bed * 6 + col, time);
    }
  }
}

function drawPlot(ctx, state, index, time) {
  const r = plotRect(index);
  const plot = state.plots[index];
  ctx.fillStyle = plot.water > 0 ? SOIL_WET : SOIL_DRY;
  rr(ctx, r.x, r.y, r.width, r.height, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let row = 1; row < 4; row += 1) {
    const y = r.y + (row * r.height) / 4;
    ctx.beginPath();
    ctx.moveTo(r.x + 8, y);
    ctx.lineTo(r.x + r.width - 8, y);
    ctx.stroke();
  }
  if (state.hoverPlot === index) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    rr(ctx, r.x - 2, r.y - 2, r.width + 4, r.height + 4, 12);
    ctx.stroke();
  }
  const cx = r.x + r.width / 2;
  const baseY = r.y + r.height - 26;
  if (plot.crop) {
    const crop = CROPS[plot.crop];
    const stage = growthStage(crop, plot.points);
    drawPlant(ctx, crop, stage, cx, baseY, index, time);
    if (isRipe(crop, plot.points)) {
      ctx.fillStyle = 'rgba(255, 201, 60, 0.9)';
      rr(ctx, cx - 26, r.y + 8, 52, 20, 10);
      ctx.fill();
      text(ctx, 'RIPE!', cx, r.y + 23, 13, '#7a4d00', 800, 'center');
    } else {
      const dots = crop.growPoints;
      for (let i = 0; i < dots; i += 1) {
        circle(ctx, cx - (dots - 1) * 7 + i * 14, r.y + 18, 4, i < plot.points ? '#7ed957' : 'rgba(255,255,255,0.45)');
      }
    }
    text(ctx, crop.name, cx, r.y + r.height - 6, 12, 'rgba(255,255,255,0.9)', 600, 'center');
  } else {
    text(ctx, 'empty', cx, r.y + r.height - 6, 12, 'rgba(255,255,255,0.55)', 600, 'center');
  }
  if (plot.water > 0) {
    ctx.fillStyle = 'rgba(77, 178, 255, 0.85)';
    for (const [dx, dy] of [[-40, 14], [40, 14]]) {
      ellipse(ctx, cx + dx, r.y + dy, 3, 5, 'rgba(77, 178, 255, 0.9)');
    }
  }
  if (plot.weed) drawWeed(ctx, cx + 34, baseY + 4, time);
}

function drawPanel(ctx, state) {
  const p = PANEL;
  ctx.fillStyle = CREAM;
  rr(ctx, p.x, p.y, p.width, p.height, 16);
  ctx.fill();
  ctx.strokeStyle = '#e0d3b3';
  ctx.lineWidth = 2;
  rr(ctx, p.x, p.y, p.width, p.height, 16);
  ctx.stroke();

  let y = p.y + 28;
  text(ctx, '🛠 Tools — 1-6 seeds · Q water · E harvest · R weed', p.x + 18, y, 12, INK, 700);
  y += 14;
  const btnW = (p.width - 36 - 12) / 2;
  const btnH = 44;
  for (let i = 0; i < TOOLS.length; i += 1) {
    const tool = TOOLS[i];
    const bx = p.x + 18 + (i % 2) * (btnW + 12);
    const by = y + Math.floor(i / 2) * (btnH + 8);
    const active = state.tool === tool;
    ctx.fillStyle = active ? '#2f8f8b' : '#efe7d2';
    rr(ctx, bx, by, btnW, btnH, 10);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      rr(ctx, bx, by, btnW, btnH, 10);
      ctx.stroke();
    }
    const icon = tool === 'seed' ? '🌰' : tool === 'water' ? '🚰' : tool === 'harvest' ? '🧺' : '🌿';
    text(ctx, `${icon} ${TOOL_NAMES[tool]}`, bx + btnW / 2, by + 28, 14, active ? '#ffffff' : INK, 700, 'center');
    state.toolButtons = state.toolButtons || {};
    state.toolButtons[tool] = { x: bx, y: by, width: btnW, height: btnH };
  }
  y += 2 * btnH + 8 + 16;

  text(ctx, '🌰 Seed Pouch — click a seed, then a plot', p.x + 18, y, 14, INK, 700);
  y += 8;
  state.seedRows = {};
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const rowH = 30;
    const selected = state.tool === 'seed' && state.selectedSeed === id;
    if (selected) {
      ctx.fillStyle = '#e3f2d5';
      rr(ctx, p.x + 12, y, p.width - 24, rowH, 8);
      ctx.fill();
    }
    circle(ctx, p.x + 28, y + rowH / 2, 7, crop.fruit);
    text(ctx, crop.name, p.x + 42, y + 20, 13, INK, 600);
    text(ctx, `× ${state.seeds[id]}`, p.x + 170, y + 20, 13, INK, 700);
    text(ctx, `${crop.seedPrice}c`, p.x + 216, y + 20, 13, '#7a6a55', 600);
    ctx.fillStyle = state.coins >= crop.seedPrice ? '#2f8f8b' : '#c9bda1';
    rr(ctx, p.x + 252, y + 4, 76, 22, 8);
    ctx.fill();
    text(ctx, 'Buy +1', p.x + 290, y + 20, 12, '#ffffff', 700, 'center');
    state.seedRows[id] = { x: p.x + 12, y, width: p.width - 24, height: rowH, buy: { x: p.x + 252, y: y + 4, width: 76, height: 22 } };
    y += rowH;
  }
  y += 10;

  text(ctx, '🧺 Harvest Basket', p.x + 18, y, 14, INK, 700);
  y += 8;
  let basketValue = 0;
  let basketCount = 0;
  const parts = [];
  for (const id of CROP_ORDER) {
    const n = state.harvest[id];
    if (n > 0) {
      parts.push(`${CROPS[id].name.split(' ').pop()} × ${n}`);
      basketValue += n * CROPS[id].sellPrice;
      basketCount += n;
    }
  }
  const basketLine = parts.length ? parts.join(' · ') : 'Empty — harvest ripe crops!';
  const basketLines = [];
  let currentLine = '';
  for (const word of basketLine.split(' ')) {
    if ((currentLine + ' ' + word).trim().length > 46 && currentLine) {
      basketLines.push(currentLine.trim());
      currentLine = word;
    } else {
      currentLine = `${currentLine} ${word}`.trim();
    }
  }
  if (currentLine) basketLines.push(currentLine.trim());
  basketLines.slice(0, 2).forEach((line, i) => {
    text(ctx, line, p.x + 18, y + 16 + i * 16, 13, '#7a6a55', 500);
  });
  y += basketLines.length > 1 ? 46 : 30;
  ctx.fillStyle = basketCount > 0 ? '#e8a13c' : '#c9bda1';
  rr(ctx, p.x + 18, y, 160, 34, 10);
  ctx.fill();
  text(ctx, `Sell all (${basketValue}c)`, p.x + 98, y + 22, 14, '#ffffff', 700, 'center');
  state.sellButton = { x: p.x + 18, y, width: 160, height: 34 };
  text(ctx, `Season: ${state.seasonEarned}/${state.seasonGoal}c ${state.goalMet ? '★ goal met!' : ''}`, p.x + 196, y + 22, 13, state.goalMet ? '#2f8f8b' : INK, 700);
  y += 52;

  text(ctx, `📅 Season Calendar — Year ${state.year}`, p.x + 18, y, 14, INK, 700);
  y += 10;
  const cellW = 30;
  const cellH = 22;
  state.calendarRows = {};
  for (let s = 0; s < SEASONS.length; s += 1) {
    const rowY = y + s * (cellH + 6);
    text(ctx, SEASONS[s].slice(0, 3), p.x + 18, rowY + 16, 12, INK, 700);
    for (let d = 1; d <= DAYS_PER_SEASON; d += 1) {
      const cx = p.x + 62 + (d - 1) * (cellW + 4);
      const isPast = s < state.seasonIndex || (s === state.seasonIndex && d < state.seasonDay);
      const isNow = s === state.seasonIndex && d === state.seasonDay;
      ctx.fillStyle = isNow ? SEASON_COLORS[s] : isPast ? '#d8e8c8' : '#ffffff';
      rr(ctx, cx, rowY, cellW, cellH, 6);
      ctx.fill();
      ctx.strokeStyle = isNow ? '#ffffff' : '#d8cfb8';
      ctx.lineWidth = isNow ? 2.5 : 1;
      rr(ctx, cx, rowY, cellW, cellH, 6);
      ctx.stroke();
      text(ctx, String(d), cx + cellW / 2, rowY + 15, 11, isNow ? '#ffffff' : INK, isNow ? 800 : 500, 'center');
    }
  }
  y += 4 * (cellH + 6) + 14;

  ctx.fillStyle = '#2f8f8b';
  rr(ctx, p.x + 18, y, p.width - 36, 46, 12);
  ctx.fill();
  text(ctx, '🌙 End Day  (Space)', p.x + p.width / 2, y + 30, 17, '#ffffff', 800, 'center');
  state.endDayButton = { x: p.x + 18, y, width: p.width - 36, height: 46 };
}

function drawLog(ctx, state) {
  const y = 752;
  ctx.fillStyle = 'rgba(59, 47, 35, 0.08)';
  rr(ctx, GARDEN.x, 742, 780, 48, 10);
  ctx.fill();
  const latest = state.log[0] || '';
  const second = state.log[1] || '';
  text(ctx, `💬 ${latest}`, GARDEN.x + 14, y + 8, 14, INK, 600);
  text(ctx, second, GARDEN.x + 14, y + 28, 12, '#7a6a55', 500);
}

function drawDayBanner(ctx, state) {
  const alpha = Math.min(1, state.dayBanner / 60);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(59, 47, 35, 0.55)';
  rr(ctx, 340, 330, 600, 90, 16);
  ctx.fill();
  text(ctx, `Day ${state.day} — ${seasonName(state)}`, 640, 372, 30, '#ffffff', 800, 'center');
  text(ctx, state.weather === 'rainy' ? '🌧 Rain watered every bed!' : state.weather === 'cloudy' ? '☁ A cloudy morning.' : '☀ A sunny morning in the garden.', 640, 400, 16, '#ffe9a8', 600, 'center');
  ctx.restore();
}

function drawYearDone(ctx, state) {
  ctx.fillStyle = 'rgba(59, 47, 35, 0.6)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = CREAM;
  rr(ctx, 340, 240, 600, 280, 20);
  ctx.fill();
  text(ctx, '🎉 A full year in the garden!', 640, 310, 30, INK, 800, 'center');
  text(ctx, `You harvested ${state.totalHarvested} crops and earned ${state.totalEarned} coins.`, 640, 356, 18, '#7a6a55', 600, 'center');
  text(ctx, 'Press Space to start Year ' + (state.year + 1) + ' — the beds stay as they are.', 640, 392, 16, INK, 600, 'center');
  text(ctx, 'Sunpatch Garden · made with 💚', 640, 470, 14, '#7a6a55', 500, 'center');
}

function drawCursorTool(ctx, state, time) {
  if (!state.cursor) return;
  const { x, y } = state.cursor;
  // The held tool is drawn at the cursor; the tool belt already names it,
  // so no text label is drawn here — it would cover the beds.
  if (state.tool === 'water') {
    drawWateringCan(ctx, x, y - 10, 1, true);
  } else if (state.tool === 'seed') {
    const crop = CROPS[state.selectedSeed];
    circle(ctx, x, y, 10, crop.fruit);
  } else if (state.tool === 'harvest') {
    text(ctx, '🧺', x, y, 26, INK, 700);
  }
}
