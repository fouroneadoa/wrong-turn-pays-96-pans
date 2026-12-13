// render.js — frames of the game: the bank payoff, the dead-end climax,
// the last pan at dusk, and the trophy. HUD cards in the corners like a
// chart table, the priced decision on a wooden signpost in the world.
import { W, H, key } from './engine.js';
import { LOST_THINGS, BADGES, TOOLS } from './data.js';
import { PALETTES, rr, circle, label, chip, drawBackdrop, drawMaze, drawForeground, drawGrain } from './art.js';
import { drawIcon, drawMina, drawGrandpa, drawKite } from './actors.js';

export const fmt = n => n.toLocaleString('en-US');
export const clock = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;

function card(ctx, x, y, w, h, pal) {
  ctx.fillStyle = 'rgba(9,50,60,0.28)';
  rr(ctx, x + 3, y + 5, w, h, 14); ctx.fill();
  ctx.fillStyle = 'rgba(255,248,231,0.96)';
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(160,120,60,0.45)'; ctx.lineWidth = 1.6; ctx.stroke();
}
function banner(ctx, title, sub, pal, titleSize = 40) {
  ctx.font = `800 ${titleSize}px Georgia, serif`;
  const titleW = ctx.measureText(title).width;
  ctx.font = '700 19px system-ui, sans-serif';
  const w = Math.max(titleW, ctx.measureText(sub).width, 560) + 56;
  const x = 640 - w / 2, y = 62;
  ctx.fillStyle = 'rgba(9,50,60,0.30)'; rr(ctx, x + 3, y + 5, w, 92, 16); ctx.fill();
  ctx.fillStyle = 'rgba(255,248,231,0.97)'; rr(ctx, x, y, w, 92, 16); ctx.fill();
  ctx.strokeStyle = pal.gold; ctx.lineWidth = 3; ctx.stroke();
  label(ctx, title, 640, y + 34, titleSize, pal.ink, 'center', 800, 'Georgia, serif');
  label(ctx, sub, 640, y + 70, 19, '#B3541E', 'center', 700);
}

// The chart that fills as Mina walks: seen brine in gold, the tide in navy,
// dead ends stamped with the multiplier they paid.
export function drawMinimap(ctx, run, x, y, w, pal) {
  const t = w / W, h = t * H;
  ctx.fillStyle = '#EFE3C2'; rr(ctx, x - 4, y - 4, w + 8, h + 8, 8); ctx.fill();
  for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
    const px = x + tx * t, py = y + ty * t;
    if (run.pan.wall[key(tx, ty)]) { ctx.fillStyle = '#F7ECD2'; }
    else if (run.flooded(tx, ty) && (run.charted || run.seen.has(key(tx, ty)))) ctx.fillStyle = '#5B7FA6';
    else if (run.flooded(tx, ty)) ctx.fillStyle = pal.flood;
    else if (run.charted || run.seen.has(key(tx, ty))) ctx.fillStyle = '#E8B84B';
    else ctx.fillStyle = '#7FA8A0';
    ctx.fillRect(px, py, t - 0.6, t - 0.6);
  }
  for (const d of run.pan.deadEnds) {
    const px = x + (d.x + 0.5) * t, py = y + (d.y + 0.5) * t;
    circle(ctx, px, py, t * 0.42, d.taken ? pal.coral : '#FFFFFF');
    label(ctx, d.taken ? '✓' : '+', px, py + 0.5, t * 0.62, d.taken ? '#FFF' : '#B3541E');
  }
  for (const b of run.pan.bells)
    circle(ctx, x + (b.x + 0.5) * t, y + (b.y + 0.5) * t, t * 0.34, '#2E8C8C');
  const home = run.pan.home;
  circle(ctx, x + (home.x + 0.5) * t, y + (home.y + 0.5) * t, t * 0.5, pal.coral);
  label(ctx, '⌂', x + (home.x + 0.5) * t, y + (home.y + 0.5) * t + 0.5, t * 0.7, '#FFF');
  circle(ctx, x + (run.pos.x + 0.5) * t, y + (run.pos.y + 0.5) * t, t * 0.46, '#F2B705');
  ctx.strokeStyle = '#8A5A12'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(x + (run.pos.x + 0.5) * t, y + (run.pos.y + 0.5) * t, t * 0.46, 0, 7); ctx.stroke();
  return h;
}

function titleCard(ctx, run, pal) {
  card(ctx, 14, 62, 262, 132, pal);
  label(ctx, 'WRONG TURN PAYS', 30, 88, 23, pal.coral, 'left', 800, 'Georgia, serif');
  label(ctx, `PAN ${run.pan.index + 1} of 96 · ${run.pan.tide.name.toUpperCase()}`, 30, 114, 17, pal.ink, 'left', 800);
  label(ctx, run.pan.name, 30, 136, 14.5, '#7A6A4A', 'left', 600);
  label(ctx, `TIME ${clock(run.seconds)} · PAR ${clock(run.pan.par)}`, 30, 158, 16, pal.ink, 'left', 700);
  label(ctx, `STEPS ${run.steps} · WRONG ${run.wrongTurns} · ${run.mode.name.toUpperCase()}`, 30, 180, 14.5, pal.ink, 'left', 700);
}
function mapCard(ctx, run, pal) {
  card(ctx, 1006, 62, 260, 196, pal);
  label(ctx, 'MAP FILLS', 1022, 84, 12.5, '#7A6A4A', 'left', 800);
  label(ctx, `MAP ${run.mapPct}% FILLED`, 1250, 84, 17, '#0E7C86', 'right', 800);
  drawMinimap(ctx, run, 1022, 98, 228, pal);
  label(ctx, 'gold = charted · blue = tide · ✓ = paid', 1136, 246, 11.5, '#7A6A4A');
}
function toolsCard(ctx, run, pal, hits) {
  card(ctx, 14, 622, 308, 112, pal);
  label(ctx, 'IN HER SATCHEL — SPACE: BANK / DIG', 30, 644, 14.5, pal.ink, 'left', 800);
  const slots = [
    ['spade', 'Spade', run.tools.spade], ['ladder', 'Ladder', run.tools.ladder],
    ['string', 'Kite String', run.tools.string], ['oil', 'Bell Oil', run.tools.oil],
  ];
  slots.forEach(([icon, name, count], i) => {
    const x = 30 + i * 74, y = 658;
    ctx.fillStyle = count > 0 ? '#FFF3D6' : '#E8E0CC';
    rr(ctx, x, y, 64, 62, 10); ctx.fill();
    ctx.strokeStyle = i === 0 ? pal.gold : 'rgba(160,120,60,0.5)';
    ctx.lineWidth = i === 0 ? 3 : 1.6; ctx.stroke();
    drawIcon(ctx, icon, x + 32, y + 24, 17, count > 0 ? '#8A5A12' : '#B0A488');
    label(ctx, `${i + 1}`, x + 10, y + 12, 12, '#7A6A4A', 'left', 800);
    label(ctx, `×${count}`, x + 54, y + 12, 14, pal.ink, 'right', 800);
    label(ctx, name, x + 32, y + 52, 11.5, pal.ink, 'center', 700);
    hits.push({ x, y, w: 64, h: 62, action: 'tool', tool: icon });
  });
}
function purseCard(ctx, run, pal) {
  card(ctx, 958, 622, 308, 112, pal);
  label(ctx, 'BANKED', 976, 644, 14, '#7A6A4A', 'left', 800);
  label(ctx, fmt(run.banked), 976, 674, 34, '#0E7C86', 'left', 800, 'Georgia, serif');
  label(ctx, `PURSE ×${run.multiplier}`, 1248, 644, 14, '#7A6A4A', 'right', 800);
  label(ctx, fmt(run.purse), 1248, 674, 34, run.purse ? pal.coral : '#B0A488', 'right', 800, 'Georgia, serif');
  if (run.bag.length) {
    run.bag.forEach((thing, i) => {
      drawIcon(ctx, thing.icon, 990 + i * 44, 712, 15);
      label(ctx, `+${thing.value}`, 990 + i * 44, 728, 11.5, pal.ink, 'center', 700);
    });
    label(ctx, `= ${fmt(run.bagSum)} ×${run.multiplier}`, 1248, 716, 16, pal.ink, 'right', 800);
  } else {
    label(ctx, `bag empty — dare a dead end · shells ${run.shellsGot}/3`, 976, 714, 14.5, '#7A6A4A', 'left', 600);
  }
}
function tidePill(ctx, run, pal) {
  const nextWave = 24 - (run.steps % 24);
  const danger = run.behind <= 4;
  const text = `TIDE ${run.behind} STEPS BEHIND · NEXT WAVE IN ${nextWave} STEPS`;
  ctx.font = '800 19px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 44;
  ctx.fillStyle = danger ? pal.coral : '#143A63';
  rr(ctx, 640 - w / 2, 692, w, 38, 19); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  label(ctx, text, 640, 712, 19, '#FFFFFF', 'center', 800);
}
function footer(ctx, pal) {
  ctx.fillStyle = '#173F4D'; ctx.fillRect(0, 742, 1280, 58);
  label(ctx, '96 salt mazes · 384 named dead ends · 24 lost things · 192 bell stones · 288 shells',
    640, 762, 19, '#FFF3D6', 'center', 700);
  label(ctx, '36 badges · 12 tools · 3 modes · every pan proven beatable · WASD / click · SPACE bank or dig · ENTER next pan',
    640, 786, 15.5, '#9FD8D2', 'center', 600);
}

// The wooden signpost at the fork: three priced choices, BFS-true, clickable.
export function drawSignpost(ctx, run, x, y, pal, hits) {
  const p = run.prices();
  const rows = [];
  if (p.dare) rows.push({
    tag: 'DARE', color: '#B3541E', action: 'dare',
    main: `${p.dare.name}: ${p.dare.thing.name} +${p.dare.thing.value}`,
    sub: `${p.dare.steps} steps · sea 3 closer`,
    price: `×${p.dare.multAfter} → ${fmt(p.dare.purseAfter)}`,
  });
  rows.push({
    tag: 'BANK', color: '#0E7C86', action: 'bank',
    main: p.bank.name,
    sub: `${p.bank.steps} steps · tolls tide back ${p.bank.toll}`,
    price: p.bank.amount ? `bank ${fmt(p.bank.amount)}` : 'tide back 6',
  });
  rows.push({
    tag: 'HOME', color: '#E2483D', action: 'home',
    main: 'HOME GATE — grandpa + kite',
    sub: `${p.home.steps} steps · purse halves`,
    price: p.home.amount ? `half → ${fmt(p.home.amount)}` : 'home dry',
  });
  const w = 448, rowH = 52;
  ctx.fillStyle = '#6E452A';
  rr(ctx, x + w / 2 - 7, y - 16, 14, rows.length * rowH + 34, 6); ctx.fill();
  chip(ctx, 'THREE PRICES, EVERY TURN', x + w / 2, y - 24, 15, 'rgba(23,63,77,0.92)', '#FFFFFF');
  rows.forEach((row, i) => {
    const ry = y + i * rowH;
    ctx.fillStyle = 'rgba(40,25,10,0.35)';
    rr(ctx, x + 3, ry + 4, w, rowH - 7, 9); ctx.fill();
    const wood = ctx.createLinearGradient(x, ry, x, ry + rowH);
    wood.addColorStop(0, '#C98F57'); wood.addColorStop(1, '#A9714B');
    ctx.fillStyle = wood; rr(ctx, x, ry, w, rowH - 7, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(90,55,25,0.65)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(90,55,25,0.30)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x + 12, ry + rowH - 16); ctx.lineTo(x + w - 12, ry + rowH - 18); ctx.stroke();
    ctx.fillStyle = row.color; rr(ctx, x + 10, ry + 8, 66, 29, 7); ctx.fill();
    label(ctx, row.tag, x + 43, ry + 23, 17, '#FFFFFF', 'center', 800);
    ctx.font = '800 15.5px system-ui, sans-serif';
    const mainSize = ctx.measureText(row.main).width > 252 ? 13 : 15.5;
    label(ctx, row.main, x + 86, ry + 16, mainSize, '#FFF8E7', 'left', 800);
    label(ctx, row.sub, x + 86, ry + 35, 13.5, '#FFE9C9', 'left', 600);
    label(ctx, row.price, x + w - 12, ry + 23, 19, '#FFF3D6', 'right', 800, 'Georgia, serif');
    hits.push({ x, y: ry, w, h: rowH - 7, action: row.action });
  });
  return rows;
}

// One frame of the game. kind: 'bank' (cover payoff), 'climax' (zoomed
// dead end), 'boss' (last pan at dusk), 'play' (live), 'trophy' (results).
export function drawFrame(ctx, scene) {
  const { run, kind, t = 0 } = scene;
  const pal = PALETTES[kind === 'boss' || run.modeIndex === 2 ? 'dusk' : 'dawn'];
  const hits = [];
  drawBackdrop(ctx, pal, t);
  if (kind === 'trophy') { drawTrophy(ctx, scene, pal); drawGrain(ctx, pal); return hits; }
  if (kind === 'climax') {
    const T = 104;
    const view = { T,
      ox: Math.min(0, Math.max(1280 - 21 * T, 640 - (run.pos.x + 0.5) * T)),
      oy: Math.min(40, Math.max(742 - 13 * T, 452 - (run.pos.y + 0.5) * T)) };
    drawMaze(ctx, run, view, pal, {
      labels: true, pose: 'dare', minaH: 242, t,
      heldThing: run.bag[run.bag.length - 1],
    });
    drawForeground(ctx, pal, t);
    const formula = `(${run.bag.map(b => b.value).join(' + ')}) ×${run.multiplier} = ${fmt(run.purse)}`;
    banner(ctx, `WRONG TURN ×${run.multiplier} — PURSE ${fmt(run.purse)}`,
      `${formula} UNBANKED · every dead end doubles the purse`, pal, 38);
    titleCard(ctx, run, pal);
    mapCard(ctx, run, pal);
    toolsCard(ctx, run, pal, hits);
    // the consequence, priced: what the tide takes if it catches her here
    card(ctx, 958, 622, 308, 112, pal);
    label(ctx, 'IF THE TIDE CATCHES HER', 976, 646, 15, pal.coral, 'left', 800);
    label(ctx, `it takes all ${fmt(run.purse)}`, 976, 676, 27, pal.ink, 'left', 800, 'Georgia, serif');
    const p = run.prices();
    label(ctx, `bell ${p.bank.steps} steps: bank ${fmt(p.bank.amount)}`,
      976, 702, 15, '#7A6A4A', 'left', 700);
    label(ctx, `home ${p.home.steps} steps: half ${fmt(p.home.amount)} · shells ${run.shellsGot}/3`,
      976, 724, 15, '#7A6A4A', 'left', 700);
    tidePill(ctx, run, pal);
    footer(ctx, pal);
    drawGrain(ctx, pal);
    return hits;
  }
  // full-pan frames: bank cover, boss, live play
  const view = { T: 52, ox: 94, oy: 58 };
  const pose = kind === 'bank' ? 'bank' : 'run';
  drawMaze(ctx, run, view, pal, { labels: true, pose, minaH: 126, t });
  drawForeground(ctx, pal, t);
  const signX = run.pos.x < 10 ? 688 : 300;
  if (kind === 'bank') {
    const ev = run.bankEvents[run.bankEvents.length - 1];
    banner(ctx, `BANKED ${fmt(ev.amount)} — WRONG TURNS PAID ×8`,
      `${ev.formula} = ${fmt(ev.amount)} · every dead end doubles the purse`, pal, 37);
    drawSignpost(ctx, run, signX, 452, pal, hits);
  } else if (kind === 'boss') {
    banner(ctx, 'ONE MORE WRONG TURN?',
      `purse ${fmt(run.purse)} unbanked · Grandpa's Compass waits in Silt Door`, pal, 40);
    drawSignpost(ctx, run, signX, 420, pal, hits);
    // grandpa's speech, by the gate
    const gx = 94 + (run.pan.home.x + 0.5) * 52, gy = 58 + (run.pan.home.y + 0.5) * 52;
    card(ctx, gx - 438, gy - 196, 308, 74, pal);
    label(ctx, '“Mina! The compass —', gx - 284, gy - 172, 19, pal.ink, 'center', 700, 'Georgia, serif');
    label(ctx, 'bring it home before the tide!”', gx - 284, gy - 146, 19, pal.ink, 'center', 700, 'Georgia, serif');
    ctx.fillStyle = 'rgba(255,248,231,0.96)';
    ctx.beginPath(); ctx.moveTo(gx - 170, gy - 122); ctx.lineTo(gx - 136, gy - 122);
    ctx.lineTo(gx - 8, gy - 84); ctx.closePath(); ctx.fill();
  } else {
    banner(ctx, 'EVERY DEAD END DOUBLES THE PURSE',
      run.message || 'bank at a bell before the tide takes it', pal, 34);
    drawSignpost(ctx, run, signX, 452, pal, hits);
  }
  titleCard(ctx, run, pal);
  mapCard(ctx, run, pal);
  toolsCard(ctx, run, pal, hits);
  purseCard(ctx, run, pal);
  tidePill(ctx, run, pal);
  footer(ctx, pal);
  drawGrain(ctx, pal);
  return hits;
}

function drawTrophy(ctx, scene, pal) {
  const { run, campaign } = scene;
  const bd = run.breakdown();
  // left: the route chart, stamped; Mina and grandpa home under the kite
  card(ctx, 24, 56, 520, 640, pal);
  label(ctx, 'THE ROUTE HOME — EVERY WRONG TURN STAMPED', 284, 88, 16, '#7A6A4A', 'center', 800);
  drawMinimap(ctx, run, 54, 108, 460, pal);
  label(ctx, `MAP ${run.mapPct}% FILLED · red ✓ = dead end dared · navy = the tide she outran`,
    284, 412, 14, '#7A6A4A');
  drawMina(ctx, 190, 612, 168, 'home', scene.t || 0);
  drawGrandpa(ctx, 320, 612, 158, scene.t || 0);
  drawKite(ctx, 452, 468, 34, scene.t || 0, { x: 356, y: 540 });
  chip(ctx, 'HOME GATE', 284, 452, 16, pal.coral, '#FFFFFF');
  label(ctx, 'Grandpa kept the kite up the whole way home.', 284, 662, 16, pal.ink, 'center', 600, 'Georgia, serif');
  // right: the score, line by line, then the collection
  card(ctx, 568, 56, 688, 640, pal);
  label(ctx, 'HOME BEFORE THE TIDE', 912, 102, 42, pal.ink, 'center', 800, 'Georgia, serif');
  label(ctx, fmt(bd.total), 912, 168, 84, pal.coral, 'center', 800, 'Georgia, serif');
  let y = 226;
  for (const [name, value] of bd.lines) {
    label(ctx, name, 604, y, 18, pal.ink, 'left', 600);
    label(ctx, fmt(value), 1220, y, 20, pal.ink, 'right', 800);
    ctx.strokeStyle = 'rgba(160,120,60,0.35)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(604, y + 15); ctx.lineTo(1220, y + 15); ctx.stroke();
    y += 36;
  }
  label(ctx, `TIME ${clock(run.seconds)} · STEPS ${run.steps} · WRONG TURNS ${run.wrongTurns} · BEST ×${campaign.bestMult} · JUNCTIONS READ ${run.junctionsRead}/${run.junctionsSeen} · SHELLS ${run.shellsGot}/3`,
    912, y + 8, 15, '#0E7C86', 'center', 800);
  y += 44;
  label(ctx, `24 LOST THINGS BROUGHT HOME — ${campaign.found.size} OF 24`, 604, y, 15, '#7A6A4A', 'left', 800);
  y += 14;
  LOST_THINGS.forEach((thing, i) => {
    const gx = 604 + (i % 6) * 104, gy = y + Math.floor(i / 6) * 52;
    const got = campaign.found.has(i);
    ctx.fillStyle = got ? '#FFF3D6' : '#EDE6D2';
    rr(ctx, gx, gy, 96, 46, 9); ctx.fill();
    ctx.strokeStyle = got ? 'rgba(242,183,5,0.8)' : 'rgba(160,140,100,0.4)';
    ctx.lineWidth = 1.6; ctx.stroke();
    drawIcon(ctx, thing.icon, gx + 17, gy + 23, 13, got ? '#8A5A12' : '#B8AC8E');
    const words = thing.name.split(' ');
    label(ctx, words.slice(0, 2).join(' '), gx + 33, gy + 17, 10, got ? pal.ink : '#A99B7C', 'left', 700);
    label(ctx, words.slice(2).join(' ') || `+${thing.value}`, gx + 33, gy + 33, 10, got ? '#7A6A4A' : '#A99B7C', 'left', 600);
  });
  y += 4 * 52 + 26;
  const earned = campaign.badges.slice(0, 3);
  label(ctx, `NEW BADGES: ${earned.join(' · ').toUpperCase()} — ${campaign.badges.length} OF 36`,
    604, y, 15.5, '#B3541E', 'left', 800);
  label(ctx, 'ENTER: next pan · M: change mode (Dawn Run / Tide Race / Night Bell)',
    604, y + 30, 15, '#0E7C86', 'left', 700);
  footer(ctx, pal);
}
