// render.js — draws Emberfall Vale on Canvas 2D, all vector art made in code.
// Terrain, water, roads, landmarks, vehicles, people and the gold quest route.
// HUD lives in hud.js; this file only paints the world the camera sees.

import { WORLD, LANDMARKS, NODES, EDGES, RIVER, BRIDGES, LAKE, coastY, seeded } from './world.js';

const TAU = Math.PI * 2;
function blob(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill();
}
function label(ctx, x, y, text, big) {
  ctx.font = `700 ${big ? 30 : 25}px Georgia, serif`;
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = 'rgba(24,32,22,0.78)';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 20, w, 40, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,226,160,0.85)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffe9b8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}
function house(ctx, x, y, s, wall, roof, lit) {
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; blob(ctx, x + 6, y + 26 * s, 42 * s, 12 * s, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = wall; ctx.fillRect(x - 34 * s, y - 22 * s, 68 * s, 48 * s);
  ctx.fillStyle = roof; ctx.beginPath();
  ctx.moveTo(x - 44 * s, y - 20 * s); ctx.lineTo(x, y - 58 * s); ctx.lineTo(x + 44 * s, y - 20 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = lit ? '#ffd873' : '#33424f';
  ctx.fillRect(x - 22 * s, y - 6 * s, 14 * s, 16 * s); ctx.fillRect(x + 9 * s, y - 6 * s, 14 * s, 16 * s);
  ctx.fillStyle = '#5a3d24'; ctx.fillRect(x - 7 * s, y + 2 * s, 14 * s, 24 * s);
}
function pineTree(ctx, x, y, s, hue, dusk) {
  ctx.fillStyle = '#5a3d24'; ctx.fillRect(x - 4 * s, y - 6 * s, 8 * s, 20 * s);
  const greens = dusk > 0.4 ? ['#1d4630', '#24543a', '#2c6242'] : ['#2e6b3e', '#37804a', '#439457'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = greens[(i + (hue > 0.5 ? 1 : 0)) % 3];
    const w = (40 - i * 10) * s, top = y - (34 + i * 26) * s;
    ctx.beginPath(); ctx.moveTo(x - w, y - i * 22 * s); ctx.lineTo(x, top); ctx.lineTo(x + w, y - i * 22 * s);
    ctx.closePath(); ctx.fill();
  }
}
function drawVolcano(ctx, t, dusk) {
  const x = 2550, y = 520;
  blob(ctx, x, y + 235, 380, 70, 'rgba(60,40,30,0.25)');
  const grad = ctx.createLinearGradient(x, y - 300, x, y + 250);
  grad.addColorStop(0, dusk > 0.4 ? '#4a3a44' : '#6e5648');
  grad.addColorStop(0.55, dusk > 0.4 ? '#3a2f38' : '#584338');
  grad.addColorStop(1, '#46342c');
  ctx.fillStyle = grad; ctx.beginPath();
  ctx.moveTo(x - 370, y + 250); ctx.lineTo(x - 95, y - 235); ctx.lineTo(x + 95, y - 235);
  ctx.lineTo(x + 370, y + 250); ctx.closePath(); ctx.fill();
  // snow-ish ash cap and glowing lava seams running down the cone
  ctx.fillStyle = dusk > 0.4 ? '#8d8296' : '#cfc4b8'; ctx.beginPath();
  ctx.moveTo(x - 150, y - 130); ctx.lineTo(x - 95, y - 235); ctx.lineTo(x + 95, y - 235);
  ctx.lineTo(x + 150, y - 130); ctx.lineTo(x + 60, y - 95); ctx.lineTo(x, y - 140);
  ctx.lineTo(x - 60, y - 95); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ff7a26'; ctx.lineCap = 'round';
  for (const [dx, len, w] of [[-40, 300, 13], [30, 360, 16], [85, 240, 9], [-95, 210, 8]]) {
    ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x + dx * 0.4, y - 225);
    ctx.quadraticCurveTo(x + dx, y - 225 + len * 0.55, x + dx * 1.7, y - 225 + len); ctx.stroke();
  }
  blob(ctx, x, y - 238, 98, 26, '#ff8c2e');
  blob(ctx, x, y - 240, 62, 17, '#ffc23d');
  // smoke puffs drifting from the crater
  for (let i = 0; i < 7; i++) {
    const p = ((t * 0.07 + i / 7) % 1);
    blob(ctx, x + p * 190 + Math.sin(t + i) * 14, y - 270 - p * 190,
      34 + p * 66, 22 + p * 40, `rgba(235,230,225,${0.5 - p * 0.38})`);
  }
}
function drawLandmark(ctx, p, t, dusk) {
  const lit = dusk > 0.35, { x, y } = p;
  if (p.kind === 'town') {
    house(ctx, x - 130, y - 60, 1.15, '#e8d9b8', '#a34a32', lit);
    house(ctx, x + 10, y - 105, 1.3, '#dcc7a2', '#7c4a2d', lit);
    house(ctx, x + 145, y - 55, 1.1, '#efe2c4', '#a34a32', lit);
    house(ctx, x - 70, y + 55, 1.0, '#e2d0ac', '#8a5a34', lit);
    house(ctx, x + 95, y + 60, 1.05, '#e8d9b8', '#7c4a2d', lit);
    // dock reaching into the sea, barrels and crates on it
    ctx.fillStyle = '#7a5a38'; ctx.fillRect(x - 26, y + 120, 52, 210);
    ctx.strokeStyle = '#5d4226'; ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(x - 26, y + 145 + i * 28); ctx.lineTo(x + 26, y + 145 + i * 28); ctx.stroke(); }
    blob(ctx, x - 70, y + 105, 20, 20, '#9a6a3a'); blob(ctx, x + 72, y + 100, 18, 18, '#8a5a34');
  } else if (p.kind === 'lighthouse') {
    blob(ctx, x, y + 95, 130, 34, '#8d8578');
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#f2ead8' : '#c23b2e';
      const wTop = 34 - i * 3, wBot = 37 - i * 3, top = y + 80 - (i + 1) * 52;
      ctx.beginPath(); ctx.moveTo(x - wBot, top + 52); ctx.lineTo(x - wTop, top);
      ctx.lineTo(x + wTop, top); ctx.lineTo(x + wBot, top + 52); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#2c3540'; ctx.fillRect(x - 30, y - 212, 60, 34);
    blob(ctx, x, y - 195, 17, 14, lit ? '#ffe27a' : '#bcd6e8');
    ctx.fillStyle = '#c23b2e'; ctx.beginPath();
    ctx.moveTo(x - 40, y - 212); ctx.lineTo(x, y - 252); ctx.lineTo(x + 40, y - 212); ctx.closePath(); ctx.fill();
    if (dusk > 0.25) { // rotating beam at dusk and night
      const a = t * 0.55;
      const grad = ctx.createRadialGradient(x, y - 195, 10, x, y - 195, 620);
      grad.addColorStop(0, 'rgba(255,232,140,0.5)'); grad.addColorStop(1, 'rgba(255,232,140,0)');
      ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(x, y - 195);
      ctx.arc(x, y - 195, 620, a - 0.23, a + 0.23); ctx.closePath(); ctx.fill();
    }
    house(ctx, x + 105, y + 55, 0.9, '#e8d9b8', '#a34a32', lit);
  } else if (p.kind === 'market') {
    blob(ctx, x, y + 10, 215, 130, '#c9b088');
    blob(ctx, x, y + 10, 150, 88, '#d8bf96');
    const awnings = ['#c23b2e', '#2d7a74', '#c08a2d', '#7a4f9d', '#3d6e8f', '#b5542d'];
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + 0.4, sx = x + Math.cos(a) * 150, sy = y + Math.sin(a) * 88;
      ctx.fillStyle = '#7a5a38'; ctx.fillRect(sx - 42, sy - 6, 84, 34);
      ctx.fillStyle = awnings[i]; ctx.beginPath();
      ctx.moveTo(sx - 52, sy - 4); ctx.lineTo(sx, sy - 48); ctx.lineTo(sx + 52, sy - 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let s = -2; s <= 2; s++) ctx.fillRect(sx + s * 19 - 4, sy - 30 + Math.abs(s) * 6, 8, 24);
      blob(ctx, sx - 20, sy + 16, 11, 9, '#e08a2d'); blob(ctx, sx + 4, sy + 18, 11, 9, '#7cbf4d');
      blob(ctx, sx + 26, sy + 15, 10, 9, '#c23b5c');
    }
    // fountain at the square's heart
    blob(ctx, x, y + 6, 52, 34, '#9aa5ad'); blob(ctx, x, y + 2, 42, 26, '#5db6d6');
    ctx.strokeStyle = 'rgba(190,235,255,0.9)'; ctx.lineWidth = 4;
    for (const dx of [-24, 0, 24]) {
      ctx.beginPath(); ctx.moveTo(x, y - 34);
      ctx.quadraticCurveTo(x + dx, y - 52 - Math.sin(t * 4 + dx) * 5, x + dx * 1.5, y - 2); ctx.stroke();
    }
    house(ctx, x - 235, y - 120, 1.1, '#e8d9b8', '#a34a32', lit);
    house(ctx, x + 240, y - 115, 1.1, '#dcc7a2', '#7c4a2d', lit);
  } else if (p.kind === 'forest') {
    house(ctx, x - 60, y + 40, 1.0, '#c9a877', '#5d4226', lit);
    house(ctx, x + 95, y + 75, 0.85, '#d8ba8a', '#6e4f2d', lit);
    // sawmill log pile
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4 - r; c++)
      blob(ctx, x + 30 + c * 34 + r * 17, y - 40 - r * 26, 17, 17, r % 2 ? '#a87c4c' : '#96693c');
  } else if (p.kind === 'volcano') {
    drawVolcano(ctx, t, dusk);
  } else if (p.kind === 'camp') {
    for (const [dx, dy, c] of [[-90, 20, '#c2542d'], [10, -25, '#2d7a74'], [105, 25, '#c08a2d']]) {
      ctx.fillStyle = c; ctx.beginPath();
      ctx.moveTo(x + dx - 52, y + dy + 34); ctx.lineTo(x + dx, y + dy - 52);
      ctx.lineTo(x + dx + 52, y + dy + 34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath();
      ctx.moveTo(x + dx - 16, y + dy + 34); ctx.lineTo(x + dx, y + dy - 8);
      ctx.lineTo(x + dx + 16, y + dy + 34); ctx.closePath(); ctx.fill();
    }
    blob(ctx, x, y + 78, 26, 12, '#4a3423');
    blob(ctx, x, y + 66 + Math.sin(t * 9) * 3, 15, 20, '#ff8c2e');
    blob(ctx, x, y + 72, 8, 12, '#ffd23d');
  } else if (p.kind === 'ruins') {
    blob(ctx, x, y + 55, 230, 62, '#b8ab90');
    for (let i = 0; i < 6; i++) {
      const cx = x - 170 + i * 68, h = [150, 95, 175, 120, 60, 140][i];
      ctx.fillStyle = '#d6cbb2'; ctx.fillRect(cx - 17, y + 45 - h, 34, h);
      ctx.fillStyle = '#bfb198'; ctx.fillRect(cx - 23, y + 38 - h, 46, 14);
      ctx.fillRect(cx - 23, y + 32, 46, 14);
      ctx.strokeStyle = 'rgba(120,105,80,0.6)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 6, y + 45 - h); ctx.lineTo(cx - 6, y + 40); ctx.stroke();
    }
    ctx.fillStyle = '#c9bda2'; ctx.fillRect(x - 195, y - 148, 250, 20); // fallen lintel span
    blob(ctx, x + 130, y + 70, 42, 20, '#a99a7e'); blob(ctx, x - 210, y + 80, 34, 16, '#a99a7e');
  } else if (p.kind === 'windmill') {
    blob(ctx, x, y + 105, 200, 52, '#8fbf6a');
    ctx.fillStyle = '#e5d6b4'; ctx.beginPath();
    ctx.moveTo(x - 46, y + 95); ctx.lineTo(x - 26, y - 120); ctx.lineTo(x + 26, y - 120);
    ctx.lineTo(x + 46, y + 95); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a5a34'; ctx.beginPath();
    ctx.moveTo(x - 38, y - 118); ctx.lineTo(x, y - 168); ctx.lineTo(x + 38, y - 118); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lit ? '#ffd873' : '#33424f'; ctx.fillRect(x - 10, y - 70, 20, 26);
    ctx.fillStyle = '#5a3d24'; ctx.fillRect(x - 13, y + 45, 26, 50);
    const a = t * 0.9;
    ctx.strokeStyle = '#f2ead8'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const ang = a + i * Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(x, y - 128);
      ctx.lineTo(x + Math.cos(ang) * 118, y - 128 + Math.sin(ang) * 118); ctx.stroke();
    }
    blob(ctx, x, y - 128, 14, 14, '#5a3d24');
    house(ctx, x + 165, y + 80, 0.9, '#e8d9b8', '#a34a32', lit);
  } else if (p.kind === 'farms') {
    // striped crop fields south and east of the farmstead
    const crops = ['#d9b84a', '#8fbf4d', '#c98a3d', '#a8cc5c'];
    for (let f = 0; f < 4; f++) {
      const fx = x - 60 + (f % 2) * 330, fy = y + 60 + Math.floor(f / 2) * 190;
      ctx.fillStyle = crops[f]; ctx.fillRect(fx - 150, fy, 300, 165);
      ctx.strokeStyle = 'rgba(90,70,30,0.45)'; ctx.lineWidth = 5;
      for (let r = 1; r < 7; r++) {
        ctx.beginPath(); ctx.moveTo(fx - 150, fy + r * 24); ctx.lineTo(fx + 150, fy + r * 24); ctx.stroke();
      }
    }
    house(ctx, x - 120, y - 30, 1.2, '#efe2c4', '#a34a32', lit);
    // red barn
    ctx.fillStyle = '#a83a2c'; ctx.fillRect(x + 40, y - 70, 130, 95);
    ctx.fillStyle = '#7c2a20'; ctx.beginPath();
    ctx.moveTo(x + 28, y - 68); ctx.lineTo(x + 105, y - 128); ctx.lineTo(x + 182, y - 68);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#f2ead8'; ctx.lineWidth = 6; ctx.strokeRect(x + 82, y - 38, 46, 63);
    ctx.beginPath(); ctx.moveTo(x + 82, y - 38); ctx.lineTo(x + 128, y + 25);
    ctx.moveTo(x + 128, y - 38); ctx.lineTo(x + 82, y + 25); ctx.stroke();
  } else if (p.kind === 'lake') {
    // shore sparkles and a small jetty; the water itself is drawn with terrain
    ctx.fillStyle = '#7a5a38'; ctx.fillRect(x - 14, y + 175, 28, 95);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    const rnd = seeded(42);
    for (let i = 0; i < 16; i++) {
      const sx = x - 260 + rnd() * 520, sy = y - 140 + rnd() * 280;
      const w = 22 + rnd() * 34 + Math.sin(t * 2.4 + i * 1.7) * 7;
      ctx.beginPath(); ctx.moveTo(sx - w / 2, sy); ctx.lineTo(sx + w / 2, sy); ctx.stroke();
    }
  }
}

function drawTerrain(ctx, t, dusk) {
  const grass = ctx.createLinearGradient(0, 0, 0, WORLD.height);
  grass.addColorStop(0, dusk > 0.4 ? '#33523a' : '#6fae56');
  grass.addColorStop(0.6, dusk > 0.4 ? '#2c4a34' : '#7fbc5e');
  grass.addColorStop(1, dusk > 0.4 ? '#27432f' : '#93c46a');
  ctx.fillStyle = grass; ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  // meadow patches and dry clearings for readable terrain variety
  const rnd = seeded(99);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * WORLD.width, y = rnd() * 2000, r = 70 + rnd() * 190;
    blob(ctx, x, y, r, r * 0.55, i % 3 ? 'rgba(255,255,210,0.07)' : 'rgba(30,90,40,0.10)');
  }
  blob(ctx, 2550, 620, 560, 430, 'rgba(120,85,60,0.35)'); // volcanic ash field
  blob(ctx, 2550, 620, 420, 320, 'rgba(95,68,52,0.35)');
  // southern sea with a sandy shore
  ctx.fillStyle = '#e6d29a'; ctx.beginPath(); ctx.moveTo(0, WORLD.height);
  for (let x = 0; x <= WORLD.width; x += 80) ctx.lineTo(x, coastY(x) - 34);
  ctx.lineTo(WORLD.width, WORLD.height); ctx.closePath(); ctx.fill();
  const sea = ctx.createLinearGradient(0, 1980, 0, WORLD.height);
  sea.addColorStop(0, dusk > 0.4 ? '#1d4e6e' : '#2e8fc2');
  sea.addColorStop(1, dusk > 0.4 ? '#123650' : '#1d6fa8');
  ctx.fillStyle = sea; ctx.beginPath(); ctx.moveTo(0, WORLD.height);
  for (let x = 0; x <= WORLD.width; x += 80) ctx.lineTo(x, coastY(x));
  ctx.lineTo(WORLD.width, WORLD.height); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = 90 + i * 122 + Math.sin(t * 1.3 + i) * 16, y = 2160 + (i % 3) * 72;
    ctx.beginPath(); ctx.moveTo(x - 34, y); ctx.quadraticCurveTo(x, y - 11, x + 34, y); ctx.stroke();
  }
  // crystal lake
  blob(ctx, LAKE.x, LAKE.y + 8, LAKE.rx + 26, LAKE.ry + 22, '#e6d29a');
  const lakeGrad = ctx.createRadialGradient(LAKE.x - 90, LAKE.y - 60, 60, LAKE.x, LAKE.y, LAKE.rx);
  lakeGrad.addColorStop(0, dusk > 0.4 ? '#2a6a94' : '#6fd3e8');
  lakeGrad.addColorStop(1, dusk > 0.4 ? '#1a4a6e' : '#2e9fc8');
  ctx.fillStyle = lakeGrad; ctx.beginPath();
  ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, TAU); ctx.fill();
  // river
  ctx.strokeStyle = '#e6d29a'; ctx.lineWidth = 138; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); RIVER.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  ctx.strokeStyle = dusk > 0.4 ? '#25618c' : '#3fa8d8'; ctx.lineWidth = 112;
  ctx.beginPath(); RIVER.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 6; ctx.setLineDash([46, 60]);
  ctx.lineDashOffset = -t * 55;
  ctx.beginPath(); RIVER.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  ctx.setLineDash([]);
}
function drawRoads(ctx) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const pass of [[64, '#b89a6c'], [50, '#d8bd8e']]) {
    ctx.strokeStyle = pass[1]; ctx.lineWidth = pass[0];
    for (const [a, b] of EDGES) {
      ctx.beginPath(); ctx.moveTo(NODES[a][0], NODES[a][1]);
      ctx.lineTo(NODES[b][0], NODES[b][1]); ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(255,246,220,0.75)'; ctx.lineWidth = 5; ctx.setLineDash([30, 34]);
  for (const [a, b] of EDGES) {
    ctx.beginPath(); ctx.moveTo(NODES[a][0], NODES[a][1]);
    ctx.lineTo(NODES[b][0], NODES[b][1]); ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const [bx, by] of BRIDGES) { // plank bridges over the river
    ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.12);
    ctx.fillStyle = '#8a653e'; ctx.fillRect(-115, -34, 230, 68);
    ctx.strokeStyle = '#654824'; ctx.lineWidth = 4;
    for (let i = -5; i <= 5; i++) {
      ctx.beginPath(); ctx.moveTo(i * 21, -34); ctx.lineTo(i * 21, 34); ctx.stroke();
    }
    ctx.fillStyle = '#6e4f2d'; ctx.fillRect(-115, -42, 230, 10); ctx.fillRect(-115, 32, 230, 10);
    ctx.restore();
  }
}
export function drawRoute(ctx, route, t) {
  if (!route || route.length < 2) return;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(90,55,0,0.55)'; ctx.lineWidth = 17; ctx.setLineDash([4, 30]);
  ctx.lineDashOffset = -t * 70;
  ctx.beginPath(); route.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  ctx.strokeStyle = '#ffd23d'; ctx.lineWidth = 12;
  ctx.beginPath(); route.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  ctx.setLineDash([]);
  const [tx, ty] = route[route.length - 1];
  const bob = Math.sin(t * 4) * 9;
  ctx.fillStyle = '#ffd23d'; ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 3;
  ctx.beginPath(); // destination star, bouncing over the target
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 17 : 38;
    const sx = tx + Math.cos(a) * r, sy = ty - 78 + bob + Math.sin(a) * r;
    i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,210,61,0.8)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(tx, ty + 6, 52 + Math.sin(t * 4) * 8, 20, 0, 0, TAU); ctx.stroke();
}

export function drawPerson(ctx, x, y, s, coat, name, walkPhase, moving, isPlayer) {
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 7 * s : Math.sin(walkPhase * 0.4) * 2 * s;
  blob(ctx, x, y + 30 * s, 26 * s, 9 * s, 'rgba(0,0,0,0.25)');
  ctx.strokeStyle = '#3a2c20'; ctx.lineWidth = 11 * s; ctx.lineCap = 'round';
  const swing = moving ? Math.sin(walkPhase) * 17 * s : 0;
  ctx.beginPath(); ctx.moveTo(x - 8 * s, y + 8 * s - bob); ctx.lineTo(x - 10 * s + swing, y + 30 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8 * s, y + 8 * s - bob); ctx.lineTo(x + 10 * s - swing, y + 30 * s); ctx.stroke();
  ctx.fillStyle = coat; ctx.beginPath(); // cloak body
  ctx.moveTo(x - 24 * s, y + 16 * s - bob); ctx.quadraticCurveTo(x - 26 * s, y - 34 * s - bob, x, y - 40 * s - bob);
  ctx.quadraticCurveTo(x + 26 * s, y - 34 * s - bob, x + 24 * s, y + 16 * s - bob);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = coat; ctx.lineWidth = 10 * s;
  ctx.beginPath(); ctx.moveTo(x - 20 * s, y - 22 * s - bob); ctx.lineTo(x - 30 * s - swing * 0.6, y + 4 * s - bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 20 * s, y - 22 * s - bob); ctx.lineTo(x + 30 * s + swing * 0.6, y + 4 * s - bob); ctx.stroke();
  if (isPlayer) { // courier satchel with a brass clasp
    ctx.fillStyle = '#8a5a2d'; ctx.fillRect(x + 12 * s, y - 12 * s - bob, 24 * s, 22 * s);
    ctx.fillStyle = '#ffd23d'; ctx.fillRect(x + 20 * s, y - 4 * s - bob, 8 * s, 7 * s);
    ctx.strokeStyle = '#6e451f'; ctx.lineWidth = 6 * s;
    ctx.beginPath(); ctx.moveTo(x - 16 * s, y - 34 * s - bob); ctx.lineTo(x + 22 * s, y - 10 * s - bob); ctx.stroke();
  }
  blob(ctx, x, y - 52 * s - bob, 17 * s, 18 * s, '#f2c49b'); // face
  ctx.fillStyle = isPlayer ? '#14655e' : coat; ctx.beginPath(); // hood / hat
  ctx.arc(x, y - 56 * s - bob, 20 * s, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(x, y - 34 * s - bob, x - 20 * s, y - 54 * s - bob); ctx.fill();
  ctx.fillStyle = '#2c2118';
  blob(ctx, x - 6 * s, y - 50 * s - bob, 2.4 * s, 3 * s, '#2c2118');
  blob(ctx, x + 6 * s, y - 50 * s - bob, 2.4 * s, 3 * s, '#2c2118');
  if (name) {
    ctx.font = `700 ${Math.round(21 * s)}px Georgia, serif`;
    const w = ctx.measureText(name).width + 20;
    ctx.fillStyle = isPlayer ? 'rgba(10,70,64,0.88)' : 'rgba(24,32,22,0.72)';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 108 * s - bob, w, 30 * s, 9 * s); ctx.fill();
    ctx.fillStyle = '#fff3d0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(name, x, y - 92 * s - bob);
  }
}
export function drawCart(ctx, cart, t) {
  const { x, y, angle } = cart;
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  blob(ctx, 0, 34, 78, 20, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.roundRect(-72, -34, 144, 62, 14); ctx.fill();
  ctx.fillStyle = '#a8743f'; ctx.beginPath(); ctx.roundRect(-72, -34, 144, 24, 12); ctx.fill();
  ctx.fillStyle = '#5d4226'; ctx.fillRect(-60, -58, 74, 30); // cargo crates
  ctx.strokeStyle = '#3f2c18'; ctx.lineWidth = 4; ctx.strokeRect(-60, -58, 74, 30);
  ctx.beginPath(); ctx.moveTo(-60, -58); ctx.lineTo(14, -28); ctx.moveTo(14, -58); ctx.lineTo(-60, -28); ctx.stroke();
  blob(ctx, 44, -42, 27, 27, '#b5542d'); // brass boiler
  blob(ctx, 44, -42, 18, 18, '#d97b3d');
  ctx.fillStyle = '#3a3f46'; ctx.fillRect(56, -96, 15, 42); // chimney
  ctx.fillStyle = '#22262c'; ctx.fillRect(52, -104, 23, 12);
  for (const [wx, wy] of [[-46, 30], [46, 30]]) { // spoked wheels
    blob(ctx, wx, wy, 25, 25, '#4a3423'); blob(ctx, wx, wy, 18, 18, '#c9a877');
    ctx.strokeStyle = '#6e4f2d'; ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      const a = cart.wheel + i * Math.PI / 4;
      ctx.beginPath(); ctx.moveTo(wx - Math.cos(a) * 17, wy - Math.sin(a) * 17);
      ctx.lineTo(wx + Math.cos(a) * 17, wy + Math.sin(a) * 17); ctx.stroke();
    }
    blob(ctx, wx, wy, 6, 6, '#3a2c20');
  }
  ctx.restore();
  for (let i = 0; i < 5; i++) { // steam puffs
    const p = ((t * 0.9 + i / 5) % 1);
    blob(ctx, x + Math.cos(angle) * 62 - p * 30, y - 105 - p * 85 + Math.sin(angle) * 10,
      13 + p * 26, 10 + p * 19, `rgba(245,245,240,${0.65 - p * 0.5})`);
  }
}
export function drawSkiff(ctx, skiff, t) {
  const { x, y, angle } = skiff;
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  blob(ctx, 0, 16, 72, 18, 'rgba(0,40,70,0.3)');
  ctx.fillStyle = '#7a4a28'; ctx.beginPath();
  ctx.moveTo(-68, -20); ctx.quadraticCurveTo(0, 30, 78, -6); ctx.quadraticCurveTo(0, -34, -68, -20);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#96603a'; ctx.beginPath();
  ctx.moveTo(-52, -16); ctx.quadraticCurveTo(0, 16, 60, -7); ctx.quadraticCurveTo(0, -24, -52, -16);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5d4226'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(2, -14); ctx.lineTo(2, -96); ctx.stroke(); // mast
  ctx.fillStyle = '#f6ecd4'; ctx.beginPath(); // sail
  ctx.moveTo(6, -94); ctx.quadraticCurveTo(58, -56, 8, -18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c23b2e'; ctx.beginPath();
  ctx.moveTo(2, -96); ctx.lineTo(34, -88 + Math.sin(t * 6) * 3); ctx.lineTo(2, -80); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawWorld(ctx, state, view) {
  const { t, dusk } = state;
  ctx.save();
  ctx.translate(view.w / 2, view.h / 2);
  ctx.scale(view.zoom, view.zoom);
  ctx.translate(-view.cx, -view.cy);
  drawTerrain(ctx, t, dusk);
  drawRoads(ctx);
  drawRoute(ctx, state.route, t);
  if (state.waypoint) {
    ctx.strokeStyle = '#7ee8fa'; ctx.lineWidth = 6;
    const { x, y } = state.waypoint;
    ctx.beginPath(); ctx.moveTo(x - 22, y - 22); ctx.lineTo(x + 22, y + 22);
    ctx.moveTo(x + 22, y - 22); ctx.lineTo(x - 22, y + 22); ctx.stroke();
  }
  for (const shard of state.shards) {
    if (shard.taken) continue;
    const bob = Math.sin(t * 3 + shard.spin) * 7;
    ctx.save(); ctx.translate(shard.x, shard.y + bob); ctx.rotate(Math.sin(t * 2 + shard.spin) * 0.35);
    ctx.fillStyle = '#b388ff'; ctx.strokeStyle = '#e6d6ff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(15, 0); ctx.lineTo(0, 26); ctx.lineTo(-15, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  const sorted = [...LANDMARKS].sort((a, b) => a.y - b.y);
  for (const p of sorted) if (p.kind !== 'lake') drawLandmark(ctx, p, t, dusk);
  drawLandmark(ctx, LANDMARKS.find((p) => p.id === 'lake'), t, dusk);
  for (const tree of state.trees) pineTree(ctx, tree.x, tree.y, tree.s * 0.95, tree.hue, dusk);
  drawSkiff(ctx, state.skiff, t);
  drawCart(ctx, state.cart, t);
  for (const npc of state.npcs)
    drawPerson(ctx, npc.x, npc.y, 0.95, npc.coat, npc.name, npc.phase, npc.moving, false);
  if (state.mode !== 'cart' && state.mode !== 'skiff')
    drawPerson(ctx, state.player.x, state.player.y, 1.55, '#17857b', 'Wren · Courier',
      state.player.phase, state.player.moving, true);
  else
    drawPerson(ctx, state.player.x, state.player.y - 34, 1.05, '#17857b', 'Wren · Courier',
      state.player.phase, false, true);
  for (const p of state.particles) blob(ctx, p.x, p.y, p.r, p.r * 0.7, p.color);
  // landmark name pills last so they are never buried under trees or roofs
  for (const p of LANDMARKS) {
    const dy = p.kind === 'volcano' ? -40 : p.kind === 'lighthouse' ? -292 :
      p.kind === 'windmill' ? -212 : p.kind === 'ruins' ? -196 : -150;
    label(ctx, p.x, p.y + dy, p.name, p.kind === 'volcano');
  }
  ctx.restore();
  if (dusk > 0.02) { // day-to-dusk-to-night wash over the whole scene
    const grad = ctx.createLinearGradient(0, 0, 0, view.h);
    grad.addColorStop(0, `rgba(38,30,84,${dusk * 0.52})`);
    grad.addColorStop(0.65, `rgba(120,52,70,${dusk * 0.30})`);
    grad.addColorStop(1, `rgba(20,24,60,${dusk * 0.48})`);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, view.w, view.h);
  }
}
