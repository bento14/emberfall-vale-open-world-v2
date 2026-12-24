// world.js — the geography of Emberfall Vale: landmarks, the road graph,
// the river and sea, the delivery chain, and route finding over the roads.
// One job: describe the world and answer questions about it. No drawing here.

export const WORLD = { width: 3200, height: 2400 };

// Named places. kind drives how render.js draws each landmark.
export const LANDMARKS = [
  { id: 'harbor', name: 'Harbor Town', x: 520, y: 1780, kind: 'town' },
  { id: 'light', name: 'Lighthouse Point', x: 300, y: 1970, kind: 'lighthouse' },
  { id: 'market', name: 'Market Square', x: 1150, y: 1250, kind: 'market' },
  { id: 'pine', name: 'Pinewood', x: 650, y: 650, kind: 'forest' },
  { id: 'peak', name: 'Ember Peak', x: 2550, y: 520, kind: 'volcano' },
  { id: 'camp', name: 'Peak Camp', x: 2400, y: 800, kind: 'camp' },
  { id: 'lake', name: 'Crystal Lake', x: 2250, y: 1350, kind: 'lake' },
  { id: 'ruins', name: 'Old Ruins', x: 1450, y: 450, kind: 'ruins' },
  { id: 'wind', name: 'Windmill Hill', x: 1980, y: 1880, kind: 'windmill' },
  { id: 'farm', name: 'Sunfield Farms', x: 2680, y: 1850, kind: 'farms' },
];
export const placeById = (id) => LANDMARKS.find((p) => p.id === id);

// Road graph nodes: landmark stops plus junctions and the two river bridges.
export const NODES = {
  harbor: [520, 1780], light: [300, 1970], market: [1150, 1250],
  pine: [650, 650], camp: [2400, 800], lakeshore: [2250, 1620],
  ruins: [1450, 450], wind: [1980, 1880], farm: [2680, 1850],
  northgate: [1150, 650], bridgeN: [1800, 900], bridgeS: [1750, 1650],
  southgate: [1150, 1780], eastgate: [2250, 950], crossroads: [1500, 1250],
  eastshore: [2640, 1360],
};
export const EDGES = [
  ['harbor', 'light'], ['harbor', 'southgate'], ['harbor', 'pine'],
  ['southgate', 'market'], ['southgate', 'bridgeS'],
  ['market', 'northgate'], ['market', 'crossroads'],
  ['pine', 'northgate'], ['northgate', 'ruins'],
  ['ruins', 'bridgeN'], ['crossroads', 'bridgeN'],
  ['crossroads', 'bridgeS'], ['bridgeN', 'eastgate'],
  ['eastgate', 'camp'], ['camp', 'eastshore'],
  ['eastshore', 'lakeshore'], ['lakeshore', 'farm'],
  ['farm', 'wind'], ['wind', 'bridgeS'],
];

// The river runs north to the southern sea; roads cross it on two bridges.
export const RIVER = [[1880, -40], [1760, 420], [1800, 900], [1690, 1300], [1750, 1650], [1860, 2080]];
export const BRIDGES = [[1800, 900], [1750, 1650]];
export const LAKE = { x: 2250, y: 1350, rx: 340, ry: 215 };
export const coastY = (x) => 2040 + 45 * Math.sin(x / 520) + 25 * Math.sin(x / 211);

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
export function riverDistance(x, y) {
  let best = 1e9;
  for (let i = 0; i + 1 < RIVER.length; i++)
    best = Math.min(best, distToSegment(x, y, RIVER[i][0], RIVER[i][1], RIVER[i + 1][0], RIVER[i + 1][1]));
  return best;
}
export function isWater(x, y) {
  if (y > coastY(x)) return true;
  const ex = (x - LAKE.x) / LAKE.rx, ey = (y - LAKE.y) / LAKE.ry;
  if (ex * ex + ey * ey < 1) return true;
  return riverDistance(x, y) < 58;
}
export const onBridge = (x, y) => BRIDGES.some(([bx, by]) => Math.hypot(x - bx, y - by) < 105);
export const isBlockedLand = (x, y) =>
  x < 40 || y < 40 || x > WORLD.width - 40 || y > WORLD.height - 40 ||
  (isWater(x, y) && !onBridge(x, y)) ||
  Math.hypot(x - 2550, y - 520) < 175; // the volcano cone itself

// Six deliveries that walk the player around the whole valley.
export const QUESTS = [
  { from: 'harbor', to: 'market', cargo: 'salt barrels', pay: 40 },
  { from: 'market', to: 'pine', cargo: 'lantern oil', pay: 55 },
  { from: 'pine', to: 'camp', cargo: 'phoenix peppers', pay: 90 },
  { from: 'camp', to: 'lakeshore', cargo: 'obsidian tools', pay: 70 },
  { from: 'lakeshore', to: 'farm', cargo: 'seed sacks', pay: 65 },
  { from: 'farm', to: 'light', cargo: 'lamp glass', pay: 110 },
];
// Quest stops are road nodes; lakeshore has no landmark label of its own.
export const stopName = (id) =>
  id === 'lakeshore' ? 'Crystal Lake' : placeById(id).name;
export const stopPos = (id) => NODES[id];

// Dijkstra over the road graph, then stitch player -> road -> target.
export function routeTo(px, py, tx, ty) {
  const ids = Object.keys(NODES);
  const nearest = (x, y) => ids.reduce((a, b) =>
    Math.hypot(NODES[b][0] - x, NODES[b][1] - y) < Math.hypot(NODES[a][0] - x, NODES[a][1] - y) ? b : a);
  const start = nearest(px, py), goal = nearest(tx, ty);
  const dist = { [start]: 0 }, prev = {}, open = new Set(ids);
  while (open.size) {
    let cur = null;
    for (const id of open) if (dist[id] !== undefined && (cur === null || dist[id] < dist[cur])) cur = id;
    if (cur === null || cur === goal) break;
    open.delete(cur);
    for (const [a, b] of EDGES) {
      const next = a === cur ? b : b === cur ? a : null;
      if (!next || !open.has(next)) continue;
      const w = Math.hypot(NODES[a][0] - NODES[b][0], NODES[a][1] - NODES[b][1]);
      if (dist[next] === undefined || dist[cur] + w < dist[next]) { dist[next] = dist[cur] + w; prev[next] = cur; }
    }
  }
  const path = [goal];
  while (path[0] !== start && prev[path[0]]) path.unshift(prev[path[0]]);
  return [[px, py], ...path.map((id) => NODES[id]), [tx, ty]];
}

// Deterministic scatter so every visit (and every screenshot) matches.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function makeTrees() {
  const rnd = seeded(20261224), trees = [];
  const groves = [[650, 650, 430, 150], [350, 1050, 300, 55], [2850, 1050, 300, 45],
    [1000, 300, 340, 40], [1500, 1950, 260, 30], [2900, 350, 260, 35]];
  for (const [cx, cy, r, n] of groves)
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r;
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.8;
      if (!isWater(x, y) && Math.hypot(x - 2550, y - 520) > 330)
        trees.push({ x, y, s: 0.75 + rnd() * 0.7, hue: rnd() });
    }
  return trees.sort((a, b) => a.y - b.y);
}
export function makeShards() {
  const rnd = seeded(777), shards = [];
  while (shards.length < 24) {
    const x = 160 + rnd() * 2880, y = 160 + rnd() * 1820;
    if (!isBlockedLand(x, y)) shards.push({ x, y, taken: false, spin: rnd() * 6.28 });
  }
  return shards;
}
export function makeNpcs() {
  const names = ['Moss', 'Pell', 'Ilsa', 'Bram', 'Tova', 'Fen', 'Alba', 'Rook'];
  const coats = ['#b5542d', '#3d6e8f', '#7a4f9d', '#4d7c3a', '#a03d5c', '#2d7a74', '#c08a2d', '#5c5c8a'];
  const homes = ['market', 'harbor', 'market', 'farm', 'harbor', 'pine', 'wind', 'ruins'];
  return names.map((name, i) => {
    const [hx, hy] = NODES[homes[i]];
    return { name, coat: coats[i], x: hx + (i - 3.5) * 55, y: hy + 70 + (i % 3) * 40,
      hx, hy, tx: hx, ty: hy, wait: i * 0.7, phase: i * 1.3 };
  });
}
