// hud.js — everything drawn over the world: title purse, quest card, minimap,
// full map overlay, controls help, prompts and banners. The minimap is drawn
// from the same world data as the terrain, so the map always matches the vale.

import { WORLD, LANDMARKS, NODES, EDGES, RIVER, LAKE, coastY, stopName } from './world.js';

function panel(ctx, x, y, w, h, alpha = 0.82) {
  ctx.fillStyle = `rgba(18,30,24,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,226,160,0.75)'; ctx.lineWidth = 2; ctx.stroke();
}
function text(ctx, str, x, y, size, color, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// Simplified vale for minimap and full map: sea, lake, river, volcano, roads,
// landmark dots, the gold route and the player arrow — same coordinates.
export function drawMapInto(ctx, state, x, y, w, h, detailed) {
  const sx = (wx) => x + (wx / WORLD.width) * w;
  const sy = (wy) => y + (wy / WORLD.height) * h;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.clip();
  ctx.fillStyle = '#79b45c'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#2e8fc2'; ctx.beginPath(); ctx.moveTo(x, y + h);
  for (let wx = 0; wx <= WORLD.width; wx += 160) ctx.lineTo(sx(wx), sy(coastY(wx)));
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#57c4e2'; ctx.beginPath();
  ctx.ellipse(sx(LAKE.x), sy(LAKE.y), (LAKE.rx / WORLD.width) * w, (LAKE.ry / WORLD.height) * h, 0, 0, 7);
  ctx.fill();
  ctx.strokeStyle = '#3fa8d8'; ctx.lineWidth = detailed ? 9 : 5; ctx.lineJoin = 'round';
  ctx.beginPath(); RIVER.forEach(([wx, wy], i) => i ? ctx.lineTo(sx(wx), sy(wy)) : ctx.moveTo(sx(wx), sy(wy)));
  ctx.stroke();
  ctx.fillStyle = '#6e5648'; ctx.beginPath(); // volcano cone
  ctx.moveTo(sx(2180), sy(790)); ctx.lineTo(sx(2550), sy(250)); ctx.lineTo(sx(2920), sy(790));
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff8c2e'; ctx.beginPath();
  ctx.ellipse(sx(2550), sy(285), w * 0.028, h * 0.02, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#e8d3a0'; ctx.lineWidth = detailed ? 6 : 3.5; ctx.lineCap = 'round';
  for (const [a, b] of EDGES) {
    ctx.beginPath(); ctx.moveTo(sx(NODES[a][0]), sy(NODES[a][1]));
    ctx.lineTo(sx(NODES[b][0]), sy(NODES[b][1])); ctx.stroke();
  }
  if (state.route && state.route.length > 1) {
    ctx.strokeStyle = '#ffd23d'; ctx.lineWidth = detailed ? 6 : 4; ctx.setLineDash([2, detailed ? 11 : 8]);
    ctx.beginPath(); state.route.forEach(([wx, wy], i) => i ? ctx.lineTo(sx(wx), sy(wy)) : ctx.moveTo(sx(wx), sy(wy)));
    ctx.stroke(); ctx.setLineDash([]);
    const [tx, ty] = state.route[state.route.length - 1];
    ctx.fillStyle = '#ffd23d'; ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 0.45 : 1) * (detailed ? 17 : 12);
      const px = sx(tx) + Math.cos(a) * r, py = sy(ty) + Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  for (const p of LANDMARKS) {
    ctx.fillStyle = '#fff3d0'; ctx.strokeStyle = '#5a4226'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), detailed ? 7 : 4.5, 0, 7); ctx.fill(); ctx.stroke();
    if (detailed) text(ctx, p.name, sx(p.x), sy(p.y) - 20, 19, '#17301e', 'center');
  }
  // player arrow
  const px = sx(state.player.x), py = sy(state.player.y);
  ctx.fillStyle = '#0e7a6e'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(px, py, detailed ? 11 : 8, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px, py, 3.4, 0, 7); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,226,160,0.9)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.stroke();
}

export function drawHud(ctx, state, view) {
  const W = view.w, H = view.h;
  // title + purse, top left
  panel(ctx, 16, 14, 372, 92);
  text(ctx, 'EMBERFALL VALE', 34, 42, 27, '#ffe9b8');
  text(ctx, `◆ ${state.shardsGot}/24 shards   ● ${state.coins} coins   ◷ ${clock(state.elapsed)}`,
    34, 80, 20, '#d8ecd2', 'left', 600);
  // quest card, top right
  const q = state.quest;
  panel(ctx, W - 428, 14, 412, 118);
  if (q) {
    const target = state.stage === 'pickup' ? q.from : q.to;
    const dist = Math.round(Math.hypot(state.player.x - state.targetPos[0],
      state.player.y - state.targetPos[1]) / 10);
    text(ctx, `DELIVERY ${state.questIndex + 1} OF 6`, W - 404, 40, 17, '#ffd23d');
    text(ctx, state.stage === 'pickup'
      ? `Pick up ${q.cargo}` : `Deliver ${q.cargo}`,
      W - 404, 72, 25, '#ffffff');
    text(ctx, `→ ${stopName(target)} · ${dist} m · pays ${q.pay} coins`,
      W - 404, 104, 20, '#cfe8c8', 'left', 600);
  } else {
    text(ctx, 'ALL DELIVERIES DONE!', W - 404, 48, 24, '#ffd23d');
    text(ctx, 'Free roam: hunt the last shards.', W - 404, 86, 20, '#ffffff', 'left', 600);
  }
  // minimap, bottom right — big enough to read at a glance
  drawMapInto(ctx, state, W - 336, H - 266, 320, 240, false);
  text(ctx, 'M — full map', W - 176, H - 288, 17, '#ffe9b8', 'center');
  // controls + stamina / speed, bottom left
  panel(ctx, 16, H - 118, 466, 102);
  text(ctx, 'WASD move · Shift sprint · E cart / skiff', 34, H - 90, 19, '#ffffff', 'left', 600);
  text(ctx, 'Click waypoint · Wheel zoom · P pause · R restart', 34, H - 62, 19, '#cfe8c8', 'left', 600);
  if (state.mode === 'foot') {
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(34, H - 42, 220, 12);
    ctx.fillStyle = state.stamina > 0.25 ? '#7ed957' : '#ff9f43';
    ctx.fillRect(34, H - 42, 220 * state.stamina, 12);
    text(ctx, 'stamina', 266, H - 36, 16, '#d8ecd2', 'left', 600);
  } else {
    text(ctx, state.mode === 'cart' ? `steam-cart · ${Math.round(Math.abs(state.speed) / 9)} km/h`
      : `skiff · ${Math.round(Math.abs(state.speed) / 9)} knots`,
      34, H - 36, 19, '#ffd23d');
  }
  if (state.prompt) { // interaction prompt over the player's head
    ctx.font = '700 22px Georgia, serif';
    const w = ctx.measureText(state.prompt).width + 34;
    const px = W / 2 + (state.player.x - view.cx) * view.zoom;
    const py = H / 2 + (state.player.y - view.cy) * view.zoom + 104;
    ctx.fillStyle = 'rgba(10,50,44,0.92)';
    ctx.beginPath(); ctx.roundRect(px - w / 2, py - 22, w, 44, 12); ctx.fill();
    ctx.strokeStyle = '#ffd23d'; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, state.prompt, px, py, 22, '#fff3d0', 'center');
  }
  if (state.banner && state.t < state.bannerUntil) {
    panel(ctx, W / 2 - 330, 150, 660, 74, 0.9);
    text(ctx, state.banner, W / 2, 188, 27, '#ffe9b8', 'center');
  }
  if (state.paused) {
    ctx.fillStyle = 'rgba(8,16,12,0.55)'; ctx.fillRect(0, 0, W, H);
    text(ctx, 'PAUSED', W / 2, H / 2 - 30, 54, '#ffe9b8', 'center');
    text(ctx, 'P to resume · R to restart the deliveries', W / 2, H / 2 + 26, 22, '#ffffff', 'center', 600);
  }
  if (state.mapOpen) {
    ctx.fillStyle = 'rgba(8,16,12,0.62)'; ctx.fillRect(0, 0, W, H);
    panel(ctx, 110, 46, W - 220, H - 92, 0.94);
    text(ctx, 'EMBERFALL VALE — courier map', W / 2, 86, 30, '#ffe9b8', 'center');
    drawMapInto(ctx, state, 150, 118, W - 300, H - 218, true);
    text(ctx, 'Gold dots: your delivery route · ★ destination · M or Esc to close',
      W / 2, H - 72, 20, '#cfe8c8', 'center', 600);
  }
}
