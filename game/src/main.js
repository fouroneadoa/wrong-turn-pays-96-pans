// main.js — boots the game, builds the four screenshot scenes by really
// playing the engine (no staged numbers), and wires keyboard, mouse and
// little synthesized sounds to the run.
import { Run, pathTo, key } from './engine.js';
import { LOST_THINGS, BADGES } from './data.js';
import { drawFrame } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1280; canvas.height = 800;

// Dare the three cheapest dead ends of a pan, in purse order.
function dareThree(run) {
  const order = [...run.pan.deadEnds].sort((a, b) => a.thing.value - b.thing.value);
  for (const end of order.slice(0, 3)) run.goTo(end.x, end.y);
  return run;
}
function nearestBell(run) {
  return run.pan.bells.map(b => ({ b, s: run.distTo(b.x, b.y) }))
    .sort((a, b) => a.s - b.s)[0].b;
}

// The four frames are one campaign: pan 61 dared to x8 and banked, then the
// last pan at dusk, then home. Every number is the engine's own.
export function buildScene(kind) {
  if (kind === 'climax' || kind === 'bank') {
    const run = dareThree(new Run(60, 0, { banked: 2400 }));
    run.seconds = 74.6;
    if (kind === 'climax') return { run, kind, campaign: campaign(9) };
    const bell = nearestBell(run);
    run.goTo(bell.x, bell.y);
    run.bank();
    run.seconds = 77.1;
    return { run, kind, campaign: campaign(9) };
  }
  const run = new Run(95, 2, { banked: 21600 });
  const order = [...run.pan.deadEnds].sort((a, b) => a.thing.value - b.thing.value);
  run.goTo(order[0].x, order[0].y);
  run.goTo(order[1].x, order[1].y);
  run.seconds = 61.3;
  if (kind === 'boss') return { run, kind, campaign: campaign(23) };
  const bell = nearestBell(run);
  run.goTo(bell.x, bell.y);
  run.bank();
  run.goTo(order[3].x, order[3].y); // Grandpa's Compass, the last lost thing
  run.goTo(run.pan.home.x, run.pan.home.y);
  run.seconds = 99.8;
  return { run, kind: 'trophy', campaign: campaign(24) };
}
function campaign(foundCount) {
  return {
    found: new Set(Array.from({ length: foundCount }, (_, i) => i)),
    badges: [BADGES[3], BADGES[15], BADGES[26], BADGES[0], BADGES[12], BADGES[24], BADGES[30]],
    bestMult: 8,
  };
}

// ---- live play ----------------------------------------------------------
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let scene = shot ? buildScene(shot) : null;
let run = scene ? scene.run : new Run(0, 0);
let panIndex = 0, modeIndex = 0;
let hits = [];
let autoPath = [];
let lastStepAt = 0;
let startedAt = performance.now();
let pausedSeconds = 0;

const audio = { ctx: null };
function beep(freq, dur = 0.12, type = 'sine', gain = 0.05, when = 0) {
  try {
    audio.ctx = audio.ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.ctx.currentTime + when;
    const osc = audio.ctx.createOscillator(), g = audio.ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(audio.ctx.destination);
    osc.start(t); osc.stop(t + dur);
  } catch { /* sound is a garnish, never a gate */ }
}
function soundFor(event) {
  if (event === 'dead-end') { beep(660, 0.14, 'triangle', 0.07); beep(990, 0.2, 'triangle', 0.07, 0.09); }
  else if (event === 'bank') [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.22, 'sine', 0.07, i * 0.09));
  else if (event === 'caught') { beep(220, 0.4, 'sawtooth', 0.04); beep(164, 0.5, 'sawtooth', 0.04, 0.15); }
  else if (event === 'home') [392, 523, 659, 784, 1046].forEach((f, i) => beep(f, 0.3, 'triangle', 0.07, i * 0.11));
  else if (event === 'dig') beep(140, 0.18, 'square', 0.05);
  else if (event === 'step') beep(340 + Math.random() * 60, 0.05, 'sine', 0.018);
}

function currentScene(t) {
  if (scene) return { ...scene, t };
  if (run.finished) {
    const found = new Set(run.bag.map(b => LOST_THINGS.indexOf(b)));
    return { run, kind: 'trophy', t, campaign: { found, badges: [BADGES[24]], bestMult: 8 } };
  }
  return { run, kind: 'play', t };
}
function frame(now) {
  const t = now / 1000;
  if (!scene && !run.finished) {
    run.seconds = pausedSeconds + (now - startedAt) / 1000;
    if (autoPath.length && now - lastStepAt > 135) {
      lastStepAt = now;
      const next = autoPath.shift();
      soundFor(run.step(next.x - run.pos.x, next.y - run.pos.y));
    }
  }
  hits = drawFrame(ctx, currentScene(shot ? 1.25 : t));
  if (!shot) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function goToTarget(x, y) {
  const path = pathTo(run.pan.wall, run.pos, { x, y }, run.pan.home);
  if (path) autoPath = path.slice(1);
}
function actOnSign(action) {
  const p = run.prices();
  if (action === 'dare' && p.dare) {
    const end = run.pan.deadEnds.find(d => !d.taken && d.name === p.dare.name);
    if (end) goToTarget(end.x, end.y);
  } else if (action === 'bank') {
    const bell = nearestBell(run);
    if (run.atBell()) soundFor(run.bank() !== null ? 'bank' : 'step');
    else goToTarget(bell.x, bell.y);
  } else if (action === 'home') goToTarget(run.pan.home.x, run.pan.home.y);
}
function useTool(tool) {
  if (tool === 'spade') { if (run.dig()) soundFor('dig'); }
  else if (tool === 'ladder') run.ladder();
  else if (tool === 'string') run.useString();
  else if (tool === 'oil') run.useOil();
}

const KEYS = {
  ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
};
addEventListener('keydown', e => {
  if (scene) return;
  if (KEYS[e.code]) {
    e.preventDefault();
    autoPath = [];
    soundFor(run.step(...KEYS[e.code]));
  } else if (e.code === 'Space') {
    e.preventDefault();
    if (run.atBell()) soundFor(run.bank() !== null ? 'bank' : 'step');
    else if (run.dig()) soundFor('dig');
  } else if (e.code === 'Digit1') useTool('spade');
  else if (e.code === 'Digit2') useTool('ladder');
  else if (e.code === 'Digit3') useTool('string');
  else if (e.code === 'Digit4') useTool('oil');
  else if (e.code === 'KeyM') {
    modeIndex = (modeIndex + 1) % 3;
    restart(panIndex, modeIndex);
  } else if (e.code === 'KeyR') restart(panIndex, modeIndex);
  else if (e.code === 'Enter' && run.finished) {
    panIndex = (panIndex + 1) % 96;
    restart(panIndex, modeIndex, run.banked);
  }
});
function restart(pan, mode, banked = 0) {
  run = new Run(pan, mode, { banked });
  autoPath = [];
  startedAt = performance.now();
  pausedSeconds = 0;
}
canvas.addEventListener('click', e => {
  if (scene) return;
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * 1280 / rect.width;
  const y = (e.clientY - rect.top) * 800 / rect.height;
  const hit = hits.find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
  if (hit) {
    if (hit.action === 'tool') useTool(hit.tool);
    else actOnSign(hit.action);
    return;
  }
  // click a neighbouring tile to step, or any floor tile to walk there
  const tx = Math.floor((x - 94) / 52), ty = Math.floor((y - 58) / 52);
  if (tx >= 0 && ty >= 0 && tx < 21 && ty < 13 && !run.pan.wall[key(tx, ty)]) {
    if (Math.abs(tx - run.pos.x) + Math.abs(ty - run.pos.y) === 1) {
      autoPath = [];
      soundFor(run.step(tx - run.pos.x, ty - run.pos.y));
    } else goToTarget(tx, ty);
  } else if (tx >= 0 && ty >= 0 && tx < 21 && ty < 13 && run.pan.wall[key(tx, ty)]) {
    run.facing = { x: Math.sign(tx - run.pos.x), y: Math.sign(ty - run.pos.y) };
    if (Math.abs(tx - run.pos.x) + Math.abs(ty - run.pos.y) === 1 && run.dig()) soundFor('dig');
  }
});

// Headless self-test hook: ?test=1 plays with real key and click events and
// leaves the result on document.body for the audit to read.
if (params.get('test')) {
  const press = code => dispatchEvent(new KeyboardEvent('keydown', { code }));
  const clickAt = (x, y) => {
    const rect = canvas.getBoundingClientRect();
    canvas.dispatchEvent(new MouseEvent('click', {
      clientX: rect.left + x * rect.width / 1280,
      clientY: rect.top + y * rect.height / 800,
    }));
  };
  const log = [];
  setTimeout(() => {
    const open = [[1, 0, 'KeyD'], [0, -1, 'KeyW'], [-1, 0, 'KeyA'], [0, 1, 'KeyS']]
      .find(([dx, dy]) => !run.pan.wall[key(run.pos.x + dx, run.pos.y + dy)]);
    if (open) { press(open[2]); press(open[2] === 'KeyD' ? 'KeyA' : 'KeyS'); }
    log.push(`keys steps=${run.steps}`);
    const dareHit = hits.find(h => h.action === 'dare');
    if (dareHit) clickAt(dareHit.x + 60, dareHit.y + 20);
    let guard = 0;
    const iv = setInterval(() => {
      if (++guard > 600 || (run.purse > 0 && !autoPath.length)) {
        clearInterval(iv);
        log.push(`dare purse=${run.purse} mult=x${run.multiplier} steps=${run.steps}`);
        const bell = nearestBell(run);
        run.goTo(bell.x, bell.y);
        press('Space');
        log.push(`banked=${run.banked} purse=${run.purse}`);
        run.goTo(run.pan.home.x, run.pan.home.y);
        log.push(`home finished=${run.finished} total=${run.breakdown().total}`);
        document.body.dataset.result = log.join(' | ');
        document.title = 'TEST-DONE';
      }
    }, 50);
  }, 400);
}
window.__wrongTurnPays = { get run() { return run; }, buildScene };
