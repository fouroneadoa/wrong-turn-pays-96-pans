// art.js — the look of the salt pans at morning: thick salt blocks with a
// cream top and teal shadow sides, turquoise brine channels, one sun in the
// top-left throwing every shadow to the bottom-right, hand-drawn hatch and
// paper grain over it all. No images, no fonts from outside: canvas only.
import { W, H, key, hash2 } from './engine.js';
import { drawIcon, drawBellStone, drawMina, drawMoneyBag, drawGrandpa, drawKite } from './actors.js';

export const PALETTES = {
  dawn: {
    skyTop: '#FFD98A', skyLow: '#FFF3D6', sea: '#1B9AAA', seaDeep: '#0E7C86',
    brine: '#19A79B', brineLight: '#3FC1B0', flood: '#143A63', floodFoam: '#DFF6FF',
    saltTop: '#FFF6DE', saltTop2: '#FFEFC4', saltSouth: '#2E8C8C', saltEast: '#1B6B74',
    shadow: 'rgba(9,66,78,0.34)', ink: '#173F4D', paper: '#FFF8E7',
    coral: '#FF5A45', gold: '#F2B705', reed: '#4E7D4A', warm: 'rgba(255,190,80,0.10)',
  },
  dusk: {
    skyTop: '#FF9E64', skyLow: '#FFE3B3', sea: '#177E8C', seaDeep: '#0B5A66',
    brine: '#128C84', brineLight: '#2AA79B', flood: '#10294E', floodFoam: '#FFE9C9',
    saltTop: '#FFEBC2', saltTop2: '#FFDFA6', saltSouth: '#22707A', saltEast: '#15525E',
    shadow: 'rgba(60,30,40,0.38)', ink: '#2A2A44', paper: '#FFF3DC',
    coral: '#FF4B3A', gold: '#FFB703', reed: '#3E6B45', warm: 'rgba(255,130,60,0.16)',
  },
};

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
export function label(ctx, text, x, y, size, color, align = 'center', weight = 700, font = 'system-ui, sans-serif') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}
export function chip(ctx, text, x, y, size, bg, fg) {
  ctx.font = `700 ${size}px system-ui, sans-serif`;
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = 'rgba(9,50,60,0.25)';
  rr(ctx, x - w / 2 + 2, y - size * 0.85 + 3, w, size * 1.7, size * 0.85); ctx.fill();
  ctx.fillStyle = bg;
  rr(ctx, x - w / 2, y - size * 0.85, w, size * 1.7, size * 0.85); ctx.fill();
  label(ctx, text, x, y + 1, size, fg);
  return w;
}

// Horizon band: sun top-left, sea, windmill and pastel houses far away,
// reeds in the near corners. The maze is laid over the rest of the frame.
export function drawBackdrop(ctx, pal, t = 0) {
  const sky = ctx.createLinearGradient(0, 0, 0, 120);
  sky.addColorStop(0, pal.skyTop); sky.addColorStop(1, pal.skyLow);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 800);
  const sun = ctx.createRadialGradient(120, 40, 8, 120, 40, 340);
  sun.addColorStop(0, 'rgba(255,252,220,0.95)');
  sun.addColorStop(0.25, 'rgba(255,230,160,0.55)');
  sun.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = sun; ctx.fillRect(0, 0, 760, 420);
  circle(ctx, 120, 42, 30, '#FFFBEA');
  // sea strip and distant shore
  ctx.fillStyle = pal.sea; ctx.fillRect(0, 74, 1280, 26);
  ctx.fillStyle = pal.seaDeep; ctx.fillRect(0, 94, 1280, 6);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + 40) % 1280, y = 80 + (i * 29) % 16;
    ctx.beginPath(); ctx.arc(x, y, 9, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
  // pastel houses along the shore
  const roofs = ['#E8836B', '#7FB3B0', '#E9B44C', '#D97B8F', '#8FAE94'];
  for (let i = 0; i < 7; i++) {
    const x = 560 + i * 96 + (i % 2) * 18, w = 44, h = 24 + (i % 3) * 5;
    ctx.fillStyle = '#FFF6E0'; ctx.fillRect(x, 96 - h, w, h);
    ctx.fillStyle = roofs[i % 5];
    ctx.beginPath(); ctx.moveTo(x - 4, 96 - h); ctx.lineTo(x + w / 2, 96 - h - 15);
    ctx.lineTo(x + w + 4, 96 - h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFE9A8'; ctx.fillRect(x + 8, 96 - h + 8, 8, 9);
    ctx.fillRect(x + w - 16, 96 - h + 8, 8, 9);
  }
  // gulls
  ctx.strokeStyle = 'rgba(23,63,77,0.7)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 6; i++) {
    const x = 200 + i * 170 + Math.sin(t + i) * 6, y = 34 + (i % 3) * 14;
    ctx.beginPath();
    ctx.arc(x - 8, y, 8, Math.PI * 1.1, Math.PI * 1.9);
    ctx.arc(x + 8, y, 8, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
}

// One brine channel tile. Flooded tiles are the tide: deep navy with foam.
function drawFloor(ctx, run, x, y, px, py, T, pal) {
  const h = hash2(x, y, run.pan.index);
  const flooded = run.flooded(x, y);
  ctx.fillStyle = flooded ? pal.flood : (h > 0.5 ? pal.brine : pal.seaDeep);
  ctx.fillRect(px, py, T + 1, T + 1);
  const grad = ctx.createLinearGradient(px, py, px + T, py + T);
  grad.addColorStop(0, flooded ? 'rgba(120,190,255,0.20)' : 'rgba(255,255,220,0.20)');
  grad.addColorStop(1, 'rgba(0,40,60,0.18)');
  ctx.fillStyle = grad; ctx.fillRect(px, py, T + 1, T + 1);
  if (run.seen.has(key(x, y)) && !flooded) {
    ctx.fillStyle = 'rgba(255,214,110,0.13)';
    ctx.fillRect(px, py, T + 1, T + 1);
  }
  // hand-drawn ripples, deterministic per tile
  ctx.strokeStyle = flooded ? 'rgba(190,230,255,0.5)' : 'rgba(255,255,255,0.42)';
  ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const rx = px + T * (0.24 + 0.5 * hash2(x * 3 + i, y, 7));
    const ry = py + T * (0.3 + 0.45 * hash2(x, y * 3 + i, 11));
    ctx.beginPath(); ctx.arc(rx, ry, T * 0.13, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  }
  if (flooded) { // foam crest where the tide is winning
    ctx.fillStyle = pal.floodFoam;
    for (let i = 0; i < 4; i++) {
      const fx = px + T * hash2(x + i * 9, y, 3), fy = py + T * hash2(x, y + i * 9, 5);
      circle(ctx, fx, fy, 2.6, pal.floodFoam);
    }
  }
}

// One salt block: long shadow to the bottom-right, teal south and east
// faces with hatch, cream top with jittered corners and crystal sparkle.
function drawWall(ctx, run, x, y, px, py, T, pal) {
  const h = hash2(x, y, run.pan.index + 40);
  const lift = T * (0.24 + h * 0.1);
  const j = (a, b) => (hash2(x * 7 + a, y * 7 + b, 9) - 0.5) * 3;
  ctx.fillStyle = pal.shadow;
  ctx.beginPath();
  ctx.moveTo(px + 4, py + T); ctx.lineTo(px + T + T * 0.34, py + T + T * 0.3);
  ctx.lineTo(px + T + T * 0.34, py + T * 0.3); ctx.lineTo(px + T, py);
  ctx.closePath(); ctx.fill();
  // south face
  ctx.fillStyle = pal.saltSouth;
  ctx.beginPath();
  ctx.moveTo(px + 1, py + T - lift); ctx.lineTo(px + T - 1, py + T - lift);
  ctx.lineTo(px + T - 1, py + T); ctx.lineTo(px + 1, py + T);
  ctx.closePath(); ctx.fill();
  // east face, darker
  ctx.fillStyle = pal.saltEast;
  ctx.beginPath();
  ctx.moveTo(px + T - 1, py - lift); ctx.lineTo(px + T + T * 0.16, py - lift + T * 0.14);
  ctx.lineTo(px + T + T * 0.16, py + T * 0.14 + T - lift * 0.4);
  ctx.lineTo(px + T - 1, py + T);
  ctx.closePath(); ctx.fill();
  // hatch on the south face
  ctx.strokeStyle = 'rgba(255,255,255,0.20)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    const hx = px + T * (0.18 + i * 0.3 + h * 0.08);
    ctx.beginPath(); ctx.moveTo(hx, py + T - lift + 3);
    ctx.lineTo(hx - T * 0.1, py + T - 3); ctx.stroke();
  }
  // cream top
  const top = ctx.createLinearGradient(px, py - lift, px + T, py + T - lift);
  top.addColorStop(0, pal.saltTop); top.addColorStop(1, pal.saltTop2);
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.moveTo(px + 1 + j(1, 1), py - lift + j(1, 2));
  ctx.lineTo(px + T - 1 + j(2, 1), py - lift + j(2, 2));
  ctx.lineTo(px + T - 1 + j(3, 1), py + T - lift + j(3, 2));
  ctx.lineTo(px + 1 + j(4, 1), py + T - lift + j(4, 2));
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(160,120,60,0.35)'; ctx.lineWidth = 1.4; ctx.stroke();
  // salt sparkle
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 3; i++)
    circle(ctx, px + T * hash2(x + i * 13, y, 21), py - lift + T * hash2(x, y + i * 13, 23), 1.7, 'rgba(255,255,255,0.9)');
  if (h > 0.86) { // a salt crystal cluster on some blocks
    ctx.fillStyle = '#FFFFFF';
    const cx = px + T * 0.62, cy = py - lift + T * 0.4;
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy + 6); ctx.lineTo(cx - 2, cy - 9); ctx.lineTo(cx + 3, cy + 6);
    ctx.moveTo(cx + 1, cy + 6); ctx.lineTo(cx + 7, cy - 6); ctx.lineTo(cx + 11, cy + 6);
    ctx.closePath(); ctx.fill();
  }
}

// The whole pan: brine first, then row by row so salt blocks, bells, lost
// things, grandpa and Mina overlap in true depth order. view = {ox, oy, T}.
export function tileCenter(view, x, y) {
  return { x: view.ox + (x + 0.5) * view.T, y: view.oy + (y + 0.5) * view.T };
}
export function drawMaze(ctx, run, view, pal, opts = {}) {
  const { ox, oy, T } = view;
  const pan = run.pan;
  // pan bed under everything
  ctx.fillStyle = pal.seaDeep;
  rr(ctx, ox - 10, oy - 6, W * T + 20, H * T + 16, 18); ctx.fill();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
    if (!pan.wall[key(x, y)]) drawFloor(ctx, run, x, y, ox + x * T, oy + y * T, T, pal);
  // gold purse trail behind Mina
  const trail = run.trail.slice(-26);
  trail.forEach((p, i) => {
    const c = tileCenter(view, p.x, p.y);
    circle(ctx, c.x, c.y + T * 0.18, 2 + i * 0.16, `rgba(255,205,60,${0.25 + i / trail.length * 0.6})`);
  });
  for (const d of run.digs) { // a dug-through wall stays cracked and sandy
    const c = tileCenter(view, d.x, d.y);
    ctx.fillStyle = '#E8D9AE';
    rr(ctx, c.x - T * 0.42, c.y - T * 0.3, T * 0.84, T * 0.66, 8); ctx.fill();
    drawIcon(ctx, 'spade', c.x, c.y, T * 0.26, '#8A5A3B');
  }
  const minaRow = Math.round((opts.minaAt ? opts.minaAt.y : run.pos.y));
  const labels = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++)
      if (pan.wall[key(x, y)]) drawWall(ctx, run, x, y, ox + x * T, oy + y * T, T, pal);
    for (const s of pan.shells) if (!s.taken && s.y === y) {
      const c = tileCenter(view, s.x, s.y);
      drawIcon(ctx, 'shell', c.x, c.y + T * 0.1, T * 0.3, '#C96F6B');
    }
    for (const d of pan.deadEnds) if (d.y === y) {
      const c = tileCenter(view, d.x, d.y);
      if (!d.taken) {
        const pulse = 1 + Math.sin((opts.t || 0) * 3 + d.x) * 0.06;
        ctx.strokeStyle = pal.gold; ctx.lineWidth = 3.4;
        ctx.beginPath(); ctx.arc(c.x, c.y, T * 0.4 * pulse, 0, 7); ctx.stroke();
        circle(ctx, c.x, c.y, T * 0.34, 'rgba(255,248,220,0.92)');
        drawIcon(ctx, d.thing.icon, c.x, c.y, T * 0.3);
        if (opts.labels) labels.push([`${d.name}: ${d.thing.name} +${d.thing.value}`,
          c.x, c.y - T * 0.62, Math.max(12, T * 0.24), 'rgba(255,248,231,0.95)', pal.ink]);
      } else if (opts.labels) labels.push([`${d.name} ✓`, c.x, c.y - T * 0.4,
        Math.max(11, T * 0.22), 'rgba(255,90,69,0.92)', '#FFFFFF']);
    }
    for (const b of pan.bells) if (b.y === y) {
      const c = tileCenter(view, b.x, b.y);
      drawBellStone(ctx, c.x, c.y + T * 0.34, T * 0.78, pal,
        run.atBell() === b ? 1 : 0.35);
      if (opts.labels) labels.push([b.name, c.x, c.y + T * 0.66,
        Math.max(12, T * 0.24), 'rgba(255,248,231,0.95)', pal.ink]);
    }
    if (pan.home.y === y) {
      const c = tileCenter(view, pan.home.x, pan.home.y);
      // home gate: two posts, bunting, red flag, grandpa with the kite
      ctx.fillStyle = '#8A5A3B';
      rr(ctx, c.x - T * 0.52, c.y - T * 1.15, 7, T * 1.5, 3); ctx.fill();
      rr(ctx, c.x + T * 0.42, c.y - T * 1.15, 7, T * 1.5, 3); ctx.fill();
      const bunt = ['#FF5A45', '#FFD23C', '#3FC1B0', '#FF9E64', '#7FB069'];
      for (let i = 0; i < 5; i++) {
        const bx = c.x - T * 0.48 + i * T * 0.24;
        ctx.fillStyle = bunt[i];
        ctx.beginPath(); ctx.moveTo(bx, c.y - T * 1.12); ctx.lineTo(bx + T * 0.22, c.y - T * 1.12);
        ctx.lineTo(bx + T * 0.11, c.y - T * 0.88); ctx.closePath(); ctx.fill();
      }
      drawGrandpa(ctx, c.x + T * 0.08, c.y + T * 0.44, T * 1.55, opts.t || 0);
      drawKite(ctx, c.x - T * 2.2, c.y - T * 2.4, T * 0.42, opts.t || 0,
        { x: c.x + T * 0.34, y: c.y - T * 0.35 });
      if (opts.labels) labels.push(['HOME GATE', c.x, c.y - T * 1.42,
        Math.max(13, T * 0.3), pal.coral, '#FFFFFF']);
    }
    if (pan.start.y === y && opts.labels) {
      const c = tileCenter(view, pan.start.x, pan.start.y);
      labels.push(['ENTRY', c.x, c.y - T * 0.52, Math.max(11, T * 0.22),
        'rgba(23,63,77,0.88)', '#FFFFFF']);
    }
    if (y === minaRow && !opts.hideMina) {
      const at = opts.minaAt || run.pos;
      const c = tileCenter(view, at.x, at.y);
      drawMina(ctx, c.x, c.y + T * 0.42, opts.minaH || T * 1.9, opts.pose || 'run', opts.t || 0);
      if (opts.pose === 'bank')
        drawMoneyBag(ctx, c.x, c.y - (opts.minaH || T * 1.9) * 0.98, T * 0.62, 1, opts.t || 0);
      if (opts.pose === 'dare' && opts.heldThing)
        drawIcon(ctx, opts.heldThing.icon, c.x + T * 0.62, c.y - (opts.minaH || T * 1.9) * 0.92, T * 0.4);
    }
  }
  for (const [text, lx, ly, size, bg, fg] of labels) chip(ctx, text, lx, ly, size, bg, fg);
  if (!opts.hideMina) { // hero last: no chip ever covers her face
    const at = opts.minaAt || run.pos;
    const c = tileCenter(view, at.x, at.y);
    drawMina(ctx, c.x, c.y + T * 0.42, opts.minaH || T * 1.9, opts.pose || 'run', opts.t || 0);
    if (opts.pose === 'bank')
      drawMoneyBag(ctx, c.x, c.y - (opts.minaH || T * 1.9) * 0.98, T * 0.62, 1, opts.t || 0);
    if (opts.pose === 'dare' && opts.heldThing)
      drawIcon(ctx, opts.heldThing.icon, c.x + T * 0.62, c.y - (opts.minaH || T * 1.9) * 0.92, T * 0.4);
  }
}

// Foreground reeds and a coral buoy, soft and dark, framing the bottom.
export function drawForeground(ctx, pal, t = 0) {
  for (const side of [0, 1]) {
    const baseX = side ? 1280 : 0, dir = side ? -1 : 1;
    for (let i = 0; i < 9; i++) {
      const x = baseX + dir * (14 + i * 17 + hash2(i, side) * 10);
      const hgt = 74 + hash2(i, side + 4) * 84;
      ctx.strokeStyle = i % 3 ? pal.reed : '#3E6B45';
      ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, 800);
      ctx.quadraticCurveTo(x + dir * 8, 800 - hgt * 0.6,
        x + dir * (16 + Math.sin(t * 1.4 + i) * 5), 800 - hgt);
      ctx.stroke();
      if (i % 3 === 0) {
        ctx.fillStyle = '#8A5A3B';
        rr(ctx, x + dir * 13 - 4, 800 - hgt - 16, 8, 26, 4); ctx.fill();
      }
    }
  }
  // coral buoy, bottom-left of the water
  ctx.fillStyle = pal.coral;
  ctx.beginPath(); ctx.moveTo(118, 742); ctx.lineTo(142, 742); ctx.lineTo(134, 716); ctx.lineTo(126, 716);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(122, 730, 16, 5);
}

let grainPattern = null;
export function drawGrain(ctx, pal) {
  if (!grainPattern) {
    const c = document.createElement('canvas');
    c.width = c.height = 140;
    const g = c.getContext('2d');
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = hash2(i, 1) > 0.5 ? 'rgba(90,60,20,0.16)' : 'rgba(255,255,255,0.16)';
      g.fillRect(hash2(i, 2) * 140, hash2(i, 3) * 140, 1.3, 1.3);
    }
    grainPattern = ctx.createPattern(c, 'repeat');
  }
  ctx.fillStyle = grainPattern; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = pal.warm; ctx.fillRect(0, 0, 1280, 800);
  const vig = ctx.createRadialGradient(640, 380, 420, 640, 400, 920);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(40,25,10,0.20)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, 1280, 800);
}
