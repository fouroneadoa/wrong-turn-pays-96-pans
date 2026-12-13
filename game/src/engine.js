// engine.js — the salt-pan maze and the run that crosses it. Pure logic, no
// DOM: the browser game, the screenshot scenes and the audit script all drive
// this same code, so every number on screen is a number the engine computed.
import {
  TIDES, PANS_PER_TIDE, PAN_NAMES, DEAD_END_NAMES, LOST_THINGS, BELL_NAMES,
  FORK_NAMES, SHELLS_PER_PAN, DEAD_ENDS_PER_PAN, BELLS_PER_PAN, MODES,
} from './data.js';

export const W = 21, H = 13; // tiles; odd, so cells sit on odd coordinates
export const key = (x, y) => y * W + x;
export const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { // mulberry32
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hash2 = (x, y, seed = 0) => {
  let h = (x * 374761393 + y * 668265263 + seed * 1274126177) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const inGrid = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

// One pan of the 96. Recursive backtracker over cells, then braided until
// exactly DEAD_ENDS_PER_PAN dead ends remain — those four are the dare.
export function makePan(panIndex, salt = 0) {
  const rand = rng(1000 + panIndex * 7919 + salt * 104729);
  const wall = new Uint8Array(W * H).fill(1);
  const stack = [[1, H - 2]];
  wall[key(1, H - 2)] = 0;
  while (stack.length) {
    const [cx, cy] = stack[stack.length - 1];
    const opts = DIRS.map(([dx, dy]) => [cx + dx * 2, cy + dy * 2, dx, dy])
      .filter(([nx, ny]) => nx > 0 && ny > 0 && nx < W - 1 && ny < H - 1 && wall[key(nx, ny)]);
    if (!opts.length) { stack.pop(); continue; }
    const [nx, ny, dx, dy] = opts[(rand() * opts.length) | 0];
    wall[key(cx + dx, cy + dy)] = 0;
    wall[key(nx, ny)] = 0;
    stack.push([nx, ny]);
  }
  const start = { x: 1, y: H - 2 };
  const home = { x: W - 2, y: 5 }; // east gate, grandpa and the red kite
  wall[key(home.x, home.y)] = 0;
  wall[key(home.x - 1, home.y)] = 0;
  // The gate is an exit, not a corridor: wall its other sides, then repair
  // any floor that only the gate connected, so no dare hides behind home.
  wall[key(home.x, home.y - 1)] = 1;
  wall[key(home.x, home.y + 1)] = 1;
  for (let guard = 0; guard < 200; guard++) {
    const reach = bfs(wall, start.x, start.y);
    let fixed = true;
    for (let y = 1; y < H - 1 && fixed; y++) for (let x = 1; x < W - 1; x++) {
      if (wall[key(x, y)] || reach[key(x, y)] >= 0) continue;
      if (x === home.x && y === home.y) continue;
      const bridge = DIRS.map(([dx, dy]) => [x + dx, y + dy, dx, dy])
        .find(([wx, wy, dx, dy]) => wall[key(wx, wy)] && inGrid(wx + dx, wy + dy) &&
          reach[key(wx + dx, wy + dy)] >= 0 && !(wx + dx === home.x && wy + dy === home.y));
      if (bridge) { wall[key(bridge[0], bridge[1])] = 0; fixed = false; }
    }
    if (fixed) break;
  }
  const floorNbrs = (x, y) => DIRS.filter(([dx, dy]) =>
    inGrid(x + dx, y + dy) && !wall[key(x + dx, y + dy)]).length;
  const deadEnds = () => {
    const out = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++)
      if (!wall[key(x, y)] && floorNbrs(x, y) === 1 &&
        !(x === start.x && y === start.y) && !(x === home.x && y === home.y))
        out.push({ x, y });
    return out;
  };
  // Braid: knock a wall out of a dead end until only four are left.
  let guard = 0;
  while (deadEnds().length > DEAD_ENDS_PER_PAN && guard++ < 400) {
    const ends = deadEnds();
    const end = ends[(rand() * ends.length) | 0];
    const opts = DIRS.map(([dx, dy]) => [end.x + dx, end.y + dy, dx, dy])
      .filter(([x, y, dx, dy]) => x > 0 && y > 0 && x < W - 1 && y < H - 1 &&
        wall[key(x, y)] && inGrid(x + dx, y + dy) && !wall[key(x + dx, y + dy)]);
    if (!opts.length) continue;
    const [x, y] = opts[(rand() * opts.length) | 0];
    wall[key(x, y)] = 0;
  }
  // If braiding overshot, grow a stub corridor to restore a dead end.
  guard = 0;
  while (deadEnds().length < DEAD_ENDS_PER_PAN && guard++ < 400) {
    const x = 1 + ((rand() * (W - 2)) | 0), y = 1 + ((rand() * (H - 2)) | 0);
    if (!wall[key(x, y)] || floorNbrs(x, y) !== 1) continue;
    const [nx, ny] = DIRS.map(([dx, dy]) => [x + dx, y + dy])
      .find(([a, b]) => inGrid(a, b) && !wall[key(a, b)]) || [];
    if (nx !== undefined && floorNbrs(nx, ny) >= 2) wall[key(x, y)] = 0;
  }
  return finishPan(panIndex, wall, start, home, deadEnds(), rand);
}

function finishPan(panIndex, wall, start, home, ends, rand) {
  const tide = TIDES[(panIndex / PANS_PER_TIDE) | 0];
  const distHome = bfs(wall, home.x, home.y);
  const distStart = bfs(wall, start.x, start.y);
  // The four dead ends, deepest first, each holding a named lost thing.
  const sorted = [...ends].sort((a, b) =>
    distStart[key(b.x, b.y)] - distStart[key(a.x, a.y)]);
  const deadEnds = sorted.map((e, i) => ({
    ...e, taken: false,
    name: DEAD_END_NAMES[(panIndex * 4 + i * 97) % DEAD_END_NAMES.length],
    thing: LOST_THINGS[(panIndex * 4 + i) % LOST_THINGS.length],
  }));
  // Two bell stones on well-spread junctions.
  const junctions = [];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++)
    if (!wall[key(x, y)] && DIRS.filter(([dx, dy]) => !wall[key(x + dx, y + dy)]).length >= 3)
      junctions.push({ x, y, d: distStart[key(x, y)] });
  junctions.sort((a, b) => a.d - b.d);
  const bells = [];
  for (const frac of [0.38, 0.78]) {
    const pick = junctions[Math.min(junctions.length - 1,
      Math.floor(junctions.length * frac))] || { x: start.x + 2, y: start.y };
    bells.push({ x: pick.x, y: pick.y, name: BELL_NAMES[(panIndex + bells.length * 3) % 8] });
  }
  // Three shells on ordinary floor, away from the start.
  const shells = [];
  let guard = 0;
  while (shells.length < SHELLS_PER_PAN && guard++ < 500) {
    const x = 1 + ((rand() * (W - 2)) | 0), y = 1 + ((rand() * (H - 2)) | 0);
    if (wall[key(x, y)] || distStart[key(x, y)] < 8) continue;
    if (shells.some(s => s.x === x && s.y === y)) continue;
    shells.push({ x, y, taken: false });
  }
  const forks = junctions.filter((_, i) => i % 3 === 0).slice(0, 4)
    .map((j, i) => ({ x: j.x, y: j.y, name: FORK_NAMES[(panIndex + i * 2) % 8] }));
  return {
    index: panIndex, name: PAN_NAMES[panIndex], tide, wall, start, home,
    deadEnds, bells, shells, forks,
    solution: distStart[key(home.x, home.y)],
    par: Math.round(distStart[key(home.x, home.y)] * 4.2),
  };
}

export function bfs(wall, sx, sy) {
  const dist = new Int32Array(W * H).fill(-1);
  const queue = [key(sx, sy)]; dist[key(sx, sy)] = 0;
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head], cx = cur % W, cy = (cur / W) | 0;
    for (const [dx, dy] of DIRS) {
      const nx = cx + dx, ny = cy + dy;
      if (!inGrid(nx, ny) || wall[key(nx, ny)] || dist[key(nx, ny)] >= 0) continue;
      dist[key(nx, ny)] = dist[cur] + 1;
      queue.push(key(nx, ny));
    }
  }
  return dist;
}

export function pathTo(wall, from, to, avoid = null) {
  const w = avoid && !(avoid.x === to.x && avoid.y === to.y)
    ? Uint8Array.from(wall, (v, i) => (i === key(avoid.x, avoid.y) ? 1 : v)) : wall;
  const dist = bfs(w, to.x, to.y);
  if (dist[key(from.x, from.y)] < 0) return null;
  const path = [{ ...from }];
  let { x, y } = from;
  while (x !== to.x || y !== to.y) {
    const step = DIRS.map(([dx, dy]) => ({ x: x + dx, y: y + dy }))
      .find(p => inGrid(p.x, p.y) && dist[key(p.x, p.y)] === dist[key(x, y)] - 1);
    if (!step) return null;
    path.push(step); x = step.x; y = step.y;
  }
  return path;
}

// A run across one pan. The purse is the game: every dead end dared adds a
// lost thing to the bag and doubles the multiplier; a bell banks bag x
// multiplier and tolls the tide back; home pays only half of what is left.
export class Run {
  constructor(panIndex, modeIndex = 0, carry = {}) {
    this.pan = makePan(panIndex, carry.salt || 0);
    this.mode = MODES[modeIndex];
    this.modeIndex = modeIndex;
    this.pos = { ...this.pan.start };
    this.facing = { x: 1, y: 0 };
    this.steps = 0; this.seconds = 0;
    this.bag = []; this.multiplier = 1; // lost things not yet banked
    this.banked = carry.banked || 0;
    this.bankEvents = [];     // {amount, formula} for the payoff banner
    this.wrongTurns = 0; this.shellsGot = 0;
    this.clean = true; this.finished = false;
    // The tide budget: steps of water behind Mina. Every wrong turn brings
    // the sea 3 tiles closer, a wave every 24 steps brings it 1 closer, a
    // bell toll pushes it 6 back, bell oil 6. At zero, it takes the purse.
    this.behind = this.pan.tide.tideGrace + this.mode.graceBonus;
    this.maxDist = 0;
    this.tools = { spade: 2, ladder: 1, string: 1, oil: 1 };
    this.charted = false;     this.junctionsSeen = 0; this.junctionsRead = 0;
    this.digs = []; this.message = '';
    this.seen = new Set(); this.trail = [{ ...this.pos }];
    this.distStart = bfs(this.pan.wall, this.pan.start.x, this.pan.start.y);
    this.markSeen();
  }
  get bagSum() { return this.bag.reduce((s, t) => s + t.value, 0); }
  get purse() { return this.bagSum * this.multiplier; }
  // Flooded water: every tile whose BFS distance from the entry is at most
  // tideFront — as far as Mina has ever reached, less the steps behind her.
  get tideFront() { return this.maxDist - this.behind - 7; }
  get tideBehind() { return this.behind; }
  flooded(x, y) {
    const d = this.distStart[key(x, y)];
    return d >= 0 && d <= this.tideFront;
  }
  markSeen() {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const x = this.pos.x + dx, y = this.pos.y + dy;
      if (inGrid(x, y) && !this.pan.wall[key(x, y)] && dx * dx + dy * dy <= 6)
        this.seen.add(key(x, y));
    }
  }
  get floorCount() { let n = 0; for (const w of this.pan.wall) if (!w) n++; return n; }
  get mapPct() {
    return this.charted ? 100 : Math.round(100 * this.seen.size / this.floorCount);
  }
  distTo(x, y) { // BFS that does not route through the HOME GATE
    const home = this.pan.home;
    const w = (x === home.x && y === home.y) ? this.pan.wall
      : Uint8Array.from(this.pan.wall, (v, i) => (i === key(home.x, home.y) ? 1 : v));
    return bfs(w, x, y)[key(this.pos.x, this.pos.y)];
  }

  // The three prices on the wooden signpost, all BFS-true from where Mina
  // stands: dare the nearest untaken dead end, bank at the nearest bell,
  // or run home for half.
  prices() {
    const open = this.pan.deadEnds.filter(d => !d.taken)
      .map(d => ({ ...d, steps: this.distTo(d.x, d.y) }))
      .sort((a, b) => a.steps - b.steps);
    const bell = this.pan.bells
      .map(b => ({ ...b, steps: this.distTo(b.x, b.y) }))
      .sort((a, b) => a.steps - b.steps)[0];
    const dare = open[0] || null;
    return {
      dare: dare && {
        steps: dare.steps, name: dare.name, thing: dare.thing,
        purseAfter: (this.bagSum + dare.thing.value) * this.multiplier * 2,
        multAfter: this.multiplier * 2,
      },
      bank: { steps: bell.steps, name: bell.name, amount: this.purse, toll: 6 },
      home: {
        steps: this.distTo(this.pan.home.x, this.pan.home.y),
        amount: Math.floor(this.purse / 2),
      },
    };
  }

  step(dx, dy) {
    if (this.finished) return 'done';
    this.facing = { x: dx, y: dy };
    const nx = this.pos.x + dx, ny = this.pos.y + dy;
    if (!inGrid(nx, ny) || this.pan.wall[key(nx, ny)]) return 'wall';
    const distHome = bfs(this.pan.wall, this.pan.home.x, this.pan.home.y);
    const nbrs = DIRS.filter(([a, b]) => !this.pan.wall[key(this.pos.x + a, this.pos.y + b)]);
    if (nbrs.length >= 3) {
      this.junctionsSeen++;
      if (distHome[key(nx, ny)] < distHome[key(this.pos.x, this.pos.y)])
        this.junctionsRead++;
    }
    this.pos = { x: nx, y: ny };
    this.steps++;
    if (this.steps % 24 === 0) this.behind--; // a wave comes in
    this.maxDist = Math.max(this.maxDist, this.distStart[key(nx, ny)]);
    this.trail.push({ ...this.pos });
    this.markSeen();
    const shell = this.pan.shells.find(s => !s.taken && s.x === nx && s.y === ny);
    if (shell) { shell.taken = true; this.shellsGot++; this.message = 'Shell!'; }
    const end = this.pan.deadEnds.find(d => !d.taken && d.x === nx && d.y === ny);
    if (end) {
      end.taken = true;
      this.bag.push(end.thing);
      this.multiplier *= 2;
      this.wrongTurns++;
      this.behind -= 3; // every wrong turn brings the sea closer
      this.message = `${end.thing.name} +${end.thing.value} — purse x${this.multiplier}`;
      return 'dead-end';
    }
    if (nx === this.pan.home.x && ny === this.pan.home.y) {
      this.finished = true;
      return 'home';
    }
    if (this.behind <= 0 && !this.atBell()) return this.caught();
    return 'step';
  }
  walkPath(path) { // scripted walk for scenes and click-to-go
    let last = 'step';
    for (let i = 1; i < path.length; i++) {
      last = this.step(path[i].x - this.pos.x, path[i].y - this.pos.y);
      if (last === 'caught' || last === 'home') break;
    }
    return last;
  }
  goTo(x, y) {
    const path = pathTo(this.pan.wall, this.pos, { x, y }, this.pan.home);
    return path ? this.walkPath(path) : 'no-path';
  }
  atBell() {
    return this.pan.bells.find(b => b.x === this.pos.x && b.y === this.pos.y);
  }
  bank() {
    const bell = this.atBell(); if (!bell) return null;
    const amount = this.purse;
    const formula = this.bag.length
      ? `(${this.bag.map(t => t.value).join(' + ')}) x${this.multiplier}` : 'empty bag';
    this.banked += amount;
    this.bankEvents.push({ amount, formula, bell: bell.name, steps: this.steps });
    this.bag = [];
    this.multiplier = 1;
    this.behind = Math.min(18, this.behind + 6); // the toll pushes it back
    this.message = `BANKED ${amount.toLocaleString('en-US')} at ${bell.name}`;
    return amount;
  }
  // Dig through the salt wall Mina faces. The shortcut is priced in steps
  // to the HOME GATE before and after, both BFS.
  dig() {
    if (this.tools.spade <= 0) return null;
    const wx = this.pos.x + this.facing.x, wy = this.pos.y + this.facing.y;
    const bx = wx + this.facing.x, by = wy + this.facing.y;
    if (!inGrid(bx, by) || !this.pan.wall[key(wx, wy)] || this.pan.wall[key(bx, by)])
      return null;
    const before = this.distTo(this.pan.home.x, this.pan.home.y);
    this.pan.wall[key(wx, wy)] = 0;
    this.distStart = bfs(this.pan.wall, this.pan.start.x, this.pan.start.y);
    const after = this.distTo(this.pan.home.x, this.pan.home.y);
    this.tools.spade--;
    this.steps++;
    const dig = { x: wx, y: wy, before, after };
    this.digs.push(dig);
    this.message = `DUG THROUGH: ${after} steps home, not ${before}`;
    return dig;
  }
  ladder() {
    if (this.tools.ladder <= 0) return null;
    const wx = this.pos.x + this.facing.x, wy = this.pos.y + this.facing.y;
    const bx = wx + this.facing.x, by = wy + this.facing.y;
    if (!inGrid(bx, by) || !this.pan.wall[key(wx, wy)] || this.pan.wall[key(bx, by)])
      return null;
    this.tools.ladder--;
    this.pos = { x: bx, y: by };
    this.steps += 2;
    this.trail.push({ ...this.pos });
    this.markSeen();
    this.message = 'Over the wall!';
    return true;
  }
  useOil() {
    if (this.tools.oil <= 0) return null;
    this.tools.oil--; this.behind = Math.min(18, this.behind + 6);
    this.message = 'Bell oil — the tide holds 6 steps';
    return true;
  }
  useString() {
    if (this.tools.string <= 0) return null;
    this.tools.string--; this.charted = true;
    this.message = 'Kite string — the whole pan is charted';
    return true;
  }
  caught() {
    const lost = this.purse;
    this.bag = [];
    this.multiplier = 1;
    this.clean = false;
    const bell = this.pan.bells
      .map(b => ({ ...b, d: Math.abs(b.x - this.pos.x) + Math.abs(b.y - this.pos.y) }))
      .sort((a, b) => a.d - b.d)[0];
    this.pos = { x: bell.x, y: bell.y }; this.behind = 10;
    this.trail.push({ ...this.pos });
    this.markSeen();
    this.message = `The tide took ${lost.toLocaleString('en-US')} — washed to ${bell.name}`;
    return 'caught';
  }
  // The trophy breakdown. Every line is computed, the total is their sum.
  breakdown() {
    const purseHome = Math.floor(this.purse / 2);
    const timeBonus = Math.max(0, this.pan.par - Math.floor(this.seconds)) * 25;
    const cleanBonus = this.clean ? 1000 : 0;
    const shellBonus = this.shellsGot * 400;
    const lines = [
      ['Banked at the bells', this.banked],
      [`Purse carried home (half of ${this.purse.toLocaleString('en-US')})`, purseHome],
      [`Time bonus (${Math.max(0, this.pan.par - Math.floor(this.seconds))}s under par x 25)`, timeBonus],
      ['Clean run — the tide never caught her', cleanBonus],
      [`Shells ${this.shellsGot} of ${SHELLS_PER_PAN} x 400`, shellBonus],
    ];
    return { lines, total: lines.reduce((s, [, v]) => s + v, 0) };
  }
}
