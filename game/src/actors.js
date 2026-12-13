// actors.js — Mina, grandpa, the red kite, bell stones, the money bag and
// the little bold icons for every lost thing and tool in the salt pans.
import { hash2 } from './engine.js';
import { rr, circle, label } from './art.js';

// Small bold icons for lost things and tools, drawn at (x,y) radius s.
export function drawIcon(ctx, icon, x, y, s, color = '#8A5A12') {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = s * 0.16;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const u = s / 10;
  switch (icon) {
    case 'coin': case 'token': case 'button': case 'marble': case 'bead': case 'float':
      circle(ctx, 0, 0, 8 * u, icon === 'marble' ? '#3E7CB1' : '#FFC93C');
      ctx.strokeStyle = '#B97F0E'; ctx.beginPath(); ctx.arc(0, 0, 8 * u, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 4.6 * u, 0, 7); ctx.stroke();
      if (icon === 'button') for (const [dx, dy] of [[-2, -2], [2, -2], [-2, 2], [2, 2]])
        circle(ctx, dx * u, dy * u, 1.1 * u, '#8A5A12');
      break;
    case 'key':
      ctx.beginPath(); ctx.arc(-4 * u, -3 * u, 4 * u, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1 * u, 0); ctx.lineTo(7 * u, 7 * u);
      ctx.moveTo(4 * u, 4 * u); ctx.lineTo(7 * u, 2 * u);
      ctx.moveTo(6 * u, 6 * u); ctx.lineTo(9 * u, 4 * u); ctx.stroke();
      break;
    case 'bell': case 'lantern':
      ctx.beginPath(); ctx.moveTo(-6 * u, 6 * u); ctx.quadraticCurveTo(-6 * u, -6 * u, 0, -7 * u);
      ctx.quadraticCurveTo(6 * u, -6 * u, 6 * u, 6 * u); ctx.closePath();
      ctx.fillStyle = icon === 'bell' ? '#FFC93C' : '#FF9E64'; ctx.fill(); ctx.stroke();
      circle(ctx, 0, 8 * u, 2 * u, color);
      break;
    case 'compass': case 'rose': case 'watch':
      circle(ctx, 0, 0, 8.4 * u, '#FFF8E7');
      ctx.beginPath(); ctx.arc(0, 0, 8.4 * u, 0, 7); ctx.stroke();
      ctx.fillStyle = '#FF5A45';
      ctx.beginPath(); ctx.moveTo(0, -7 * u); ctx.lineTo(2.4 * u, 0); ctx.lineTo(-2.4 * u, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#173F4D';
      ctx.beginPath(); ctx.moveTo(0, 7 * u); ctx.lineTo(2.4 * u, 0); ctx.lineTo(-2.4 * u, 0); ctx.closePath(); ctx.fill();
      circle(ctx, 0, 0, 1.8 * u, '#173F4D');
      break;
    case 'boot':
      ctx.beginPath(); ctx.moveTo(-4 * u, -8 * u); ctx.lineTo(2 * u, -8 * u);
      ctx.lineTo(2 * u, 2 * u); ctx.lineTo(8 * u, 5 * u); ctx.lineTo(8 * u, 8 * u);
      ctx.lineTo(-4 * u, 8 * u); ctx.closePath();
      ctx.fillStyle = '#E2483D'; ctx.fill(); ctx.stroke();
      break;
    case 'boat':
      ctx.beginPath(); ctx.moveTo(0, -8 * u); ctx.lineTo(0, 2 * u); ctx.lineTo(7 * u, 2 * u); ctx.closePath();
      ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8 * u, 4 * u); ctx.lineTo(8 * u, 4 * u);
      ctx.lineTo(5 * u, 8 * u); ctx.lineTo(-5 * u, 8 * u); ctx.closePath();
      ctx.fillStyle = '#3E7CB1'; ctx.fill();
      break;
    case 'shell': case 'comb': case 'claw':
      ctx.beginPath(); ctx.arc(0, 3 * u, 7.4 * u, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = '#FFB7A5'; ctx.fill(); ctx.stroke();
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(0, 3 * u);
        ctx.lineTo(i * 3.4 * u, 3 * u - 6.4 * u); ctx.stroke();
      }
      break;
    case 'spade':
      ctx.beginPath(); ctx.moveTo(0, -9 * u); ctx.lineTo(0, 1 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-4.4 * u, 1 * u); ctx.lineTo(4.4 * u, 1 * u);
      ctx.quadraticCurveTo(4 * u, 8 * u, 0, 9.4 * u);
      ctx.quadraticCurveTo(-4 * u, 8 * u, -4.4 * u, 1 * u); ctx.closePath();
      ctx.fillStyle = '#9FB6C3'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-3.4 * u, -9 * u); ctx.lineTo(3.4 * u, -9 * u); ctx.stroke();
      break;
    case 'ladder':
      ctx.beginPath(); ctx.moveTo(-4.4 * u, -9 * u); ctx.lineTo(-4.4 * u, 9 * u);
      ctx.moveTo(4.4 * u, -9 * u); ctx.lineTo(4.4 * u, 9 * u); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(-4.4 * u, (-6 + i * 4) * u);
        ctx.lineTo(4.4 * u, (-6 + i * 4) * u); ctx.stroke();
      }
      break;
    case 'string': case 'spool': case 'rope':
      ctx.strokeStyle = '#C96F4A';
      ctx.beginPath(); ctx.arc(0, 0, 6.4 * u, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 3.4 * u, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(5 * u, 5 * u); ctx.quadraticCurveTo(10 * u, 8 * u, 8 * u, 11 * u); ctx.stroke();
      break;
    case 'oil':
      rr(ctx, -4.4 * u, -3 * u, 8.8 * u, 11 * u, 2 * u);
      ctx.fillStyle = '#7FB069'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -3 * u); ctx.lineTo(0, -8 * u); ctx.stroke();
      circle(ctx, 0, -9 * u, 1.8 * u, '#FFC93C');
      break;
    case 'whistle':
      circle(ctx, -2 * u, 2 * u, 6 * u, '#FFC93C');
      ctx.beginPath(); ctx.arc(-2 * u, 2 * u, 6 * u, 0, 7); ctx.stroke();
      ctx.fillStyle = '#FFC93C';
      ctx.beginPath(); ctx.moveTo(2 * u, -2 * u); ctx.lineTo(10 * u, -6 * u);
      ctx.lineTo(10 * u, -1 * u); ctx.lineTo(4 * u, 2 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
      circle(ctx, -2 * u, 2 * u, 2.4 * u, '#8A5A12');
      break;
    case 'thimble': case 'die': case 'pin': case 'ribbon': case 'fish':
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + i * Math.PI * 2 / 5, a2 = a + Math.PI / 5;
        ctx.lineTo(Math.cos(a) * 8.6 * u, Math.sin(a) * 8.6 * u);
        ctx.lineTo(Math.cos(a2) * 3.8 * u, Math.sin(a2) * 3.8 * u);
      }
      ctx.closePath(); ctx.fillStyle = '#FFC93C'; ctx.fill(); ctx.stroke();
      break;
    default:
      circle(ctx, 0, 0, 6 * u, '#FFC93C');
  }
  ctx.restore();
}

export function drawBellStone(ctx, x, y, s, pal, glow = 0) {
  if (glow > 0) {
    const g = ctx.createRadialGradient(x, y - s * 0.4, 4, x, y - s * 0.4, s * 1.5);
    g.addColorStop(0, `rgba(255,205,80,${0.55 * glow})`); g.addColorStop(1, 'rgba(255,205,80,0)');
    ctx.fillStyle = g; ctx.fillRect(x - s * 1.5, y - s * 1.9, s * 3, s * 3);
  }
  ctx.fillStyle = pal.shadow;
  ctx.beginPath(); ctx.ellipse(x + s * 0.24, y + s * 0.1, s * 0.62, s * 0.2, 0, 0, 7); ctx.fill();
  // stone arch
  ctx.fillStyle = '#8FA3A8';
  rr(ctx, x - s * 0.52, y - s * 1.06, s * 1.04, s * 1.1, s * 0.42); ctx.fill();
  ctx.fillStyle = '#A9BDBF';
  rr(ctx, x - s * 0.52, y - s * 1.06, s * 0.5, s * 1.1, s * 0.42); ctx.fill();
  ctx.fillStyle = '#33565E';
  rr(ctx, x - s * 0.3, y - s * 0.82, s * 0.6, s * 0.86, s * 0.3); ctx.fill();
  drawIcon(ctx, 'bell', x, y - s * 0.42, s * 0.34, '#8A5A12');
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y - s * 0.42, s * 0.46, Math.PI * 1.15, Math.PI * 1.7); ctx.stroke();
}

// Mina, nine years old, yellow raincoat, seen from the front and always
// doing something: holding the purse up, daring, running, or home.
export function drawMina(ctx, x, y, h, pose = 'run', t = 0) {
  const u = h / 100;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(9,50,60,0.35)';
  ctx.beginPath(); ctx.ellipse(10 * u, 2 * u, 26 * u, 7 * u, 0, 0, 7); ctx.fill();
  const bob = pose === 'run' ? Math.abs(Math.sin(t * 9)) * 3 * u : 0;
  ctx.translate(0, -bob);
  // legs and red boots
  const stride = pose === 'run' ? Math.sin(t * 9) * 10 * u : 6 * u;
  ctx.strokeStyle = '#2E4A5A'; ctx.lineWidth = 9 * u; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6 * u, -30 * u); ctx.lineTo(-8 * u + stride, -6 * u); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6 * u, -30 * u); ctx.lineTo(8 * u - stride, -6 * u); ctx.stroke();
  ctx.fillStyle = '#E2483D';
  rr(ctx, -16 * u + stride, -9 * u, 17 * u, 8 * u, 3 * u); ctx.fill();
  rr(ctx, 0 - stride, -9 * u, 17 * u, 8 * u, 3 * u); ctx.fill();
  // coat: warm yellow with a shaded right side and a belt
  const coat = ctx.createLinearGradient(-24 * u, 0, 24 * u, 0);
  coat.addColorStop(0, '#FFD23C'); coat.addColorStop(0.62, '#F2B705'); coat.addColorStop(1, '#D98E04');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-15 * u, -72 * u); ctx.quadraticCurveTo(-27 * u, -44 * u, -24 * u, -26 * u);
  ctx.lineTo(24 * u, -26 * u); ctx.quadraticCurveTo(27 * u, -44 * u, 15 * u, -72 * u);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(140,90,0,0.45)'; ctx.lineWidth = 2 * u; ctx.stroke();
  ctx.fillStyle = '#B97F0E'; ctx.fillRect(-23 * u, -38 * u, 46 * u, 5 * u);
  circle(ctx, 0, -58 * u, 2.6 * u, '#FFF3D6'); circle(ctx, 0, -48 * u, 2.6 * u, '#FFF3D6');
  // arms by pose
  ctx.strokeStyle = '#E8A904'; ctx.lineWidth = 11 * u;
  const arm = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  if (pose === 'bank' || pose === 'home') { arm(-14 * u, -66 * u, -30 * u, -92 * u); arm(14 * u, -66 * u, 30 * u, -92 * u); }
  else if (pose === 'dare') { arm(-14 * u, -66 * u, -28 * u, -46 * u); arm(14 * u, -66 * u, 32 * u, -94 * u); }
  else { arm(-14 * u, -66 * u, -28 * u, -48 * u + stride * 0.5); arm(14 * u, -66 * u, 28 * u, -48 * u - stride * 0.5); }
  circle(ctx, pose === 'run' ? -28 * u : -30 * u, pose === 'run' ? -48 * u + stride * 0.5 : -92 * u, 6 * u, '#F6C79B');
  // hood, hair, face
  ctx.fillStyle = '#F2B705';
  ctx.beginPath(); ctx.arc(0, -82 * u, 21 * u, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillStyle = '#5A3A22';
  ctx.beginPath(); ctx.arc(0, -80 * u, 16.5 * u, 0, 7); ctx.fill();
  circle(ctx, 0, -79 * u, 14.5 * u, '#FBD3AC');
  ctx.fillStyle = '#5A3A22';
  ctx.beginPath(); ctx.arc(0, -86 * u, 14.5 * u, Math.PI * 1.02, Math.PI * 1.98);
  ctx.quadraticCurveTo(0, -76 * u, -14.5 * u, -86 * u); ctx.fill();
  circle(ctx, -5.4 * u, -79 * u, 1.9 * u, '#26221F');
  circle(ctx, 5.4 * u, -79 * u, 1.9 * u, '#26221F');
  circle(ctx, -9.5 * u, -73.5 * u, 3.4 * u, 'rgba(255,120,100,0.55)');
  circle(ctx, 9.5 * u, -73.5 * u, 3.4 * u, 'rgba(255,120,100,0.55)');
  ctx.strokeStyle = '#8A4B2A'; ctx.lineWidth = 2 * u;
  ctx.beginPath();
  if (pose === 'bank' || pose === 'home' || pose === 'dare')
    ctx.arc(0, -73 * u, 5 * u, Math.PI * 0.15, Math.PI * 0.85);
  else ctx.arc(0, -72 * u, 4 * u, Math.PI * 0.2, Math.PI * 0.8);
  ctx.stroke();
  // red scarf flying behind
  ctx.fillStyle = '#FF5A45';
  ctx.beginPath(); ctx.moveTo(-8 * u, -68 * u);
  ctx.quadraticCurveTo(-34 * u, -64 * u + Math.sin(t * 6) * 3 * u, -40 * u, -54 * u);
  ctx.quadraticCurveTo(-24 * u, -56 * u, -10 * u, -60 * u); ctx.closePath(); ctx.fill();
  rr(ctx, -11 * u, -65 * u, 22 * u, 7 * u, 3 * u); ctx.fill();
  ctx.restore();
}

export function drawMoneyBag(ctx, x, y, s, burst = 0, t = 0) {
  if (burst > 0) for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2 + t * 0.4;
    const r = s * (1.1 + burst * (0.7 + hash2(i, 3) * 0.9));
    drawIcon(ctx, 'coin', x + Math.cos(a) * r, y + Math.sin(a) * r * 0.72 - burst * s * 0.5,
      s * 0.3, '#B97F0E');
  }
  ctx.fillStyle = '#8A5A3B';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.42, y - s * 0.34);
  ctx.quadraticCurveTo(x - s * 0.95, y + s * 0.5, x, y + s * 0.72);
  ctx.quadraticCurveTo(x + s * 0.95, y + s * 0.5, x + s * 0.42, y - s * 0.34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#A9714B';
  ctx.beginPath(); ctx.ellipse(x - s * 0.3, y + s * 0.2, s * 0.34, s * 0.44, 0.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#6E452A'; rr(ctx, x - s * 0.44, y - s * 0.52, s * 0.88, s * 0.24, s * 0.1); ctx.fill();
  label(ctx, '×8', x, y + s * 0.24, s * 0.52, '#FFE9A8', 'center', 800, 'Georgia, serif');
}

export function drawGrandpa(ctx, x, y, h, t = 0) {
  const u = h / 100;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(9,50,60,0.35)';
  ctx.beginPath(); ctx.ellipse(9 * u, 2 * u, 24 * u, 6.5 * u, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#33424E'; ctx.lineWidth = 9 * u; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6 * u, -28 * u); ctx.lineTo(-8 * u, -5 * u); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6 * u, -28 * u); ctx.lineTo(9 * u, -5 * u); ctx.stroke();
  ctx.fillStyle = '#4A3220';
  rr(ctx, -16 * u, -8 * u, 16 * u, 7 * u, 3 * u); ctx.fill();
  rr(ctx, 2 * u, -8 * u, 16 * u, 7 * u, 3 * u); ctx.fill();
  const coat = ctx.createLinearGradient(-22 * u, 0, 22 * u, 0);
  coat.addColorStop(0, '#2E7D7B'); coat.addColorStop(1, '#1B575C');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-14 * u, -70 * u); ctx.quadraticCurveTo(-25 * u, -42 * u, -22 * u, -24 * u);
  ctx.lineTo(22 * u, -24 * u); ctx.quadraticCurveTo(25 * u, -42 * u, 14 * u, -70 * u);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#256B6E'; ctx.lineWidth = 11 * u;
  ctx.beginPath(); ctx.moveTo(-13 * u, -64 * u); ctx.lineTo(-27 * u, -88 * u + Math.sin(t * 5) * 4 * u); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(13 * u, -64 * u); ctx.lineTo(26 * u, -50 * u); ctx.stroke();
  circle(ctx, -27 * u, -90 * u + Math.sin(t * 5) * 4 * u, 5.6 * u, '#EFC39C');
  circle(ctx, 0, -80 * u, 14 * u, '#F3C79E');
  ctx.fillStyle = '#F4EFE4'; // beard
  ctx.beginPath(); ctx.moveTo(-12 * u, -76 * u);
  ctx.quadraticCurveTo(0, -52 * u, 12 * u, -76 * u);
  ctx.quadraticCurveTo(0, -68 * u, -12 * u, -76 * u); ctx.fill();
  circle(ctx, -5 * u, -82 * u, 1.8 * u, '#26221F');
  circle(ctx, 5 * u, -82 * u, 1.8 * u, '#26221F');
  ctx.fillStyle = '#C96F4A'; // flat cap
  ctx.beginPath(); ctx.arc(0, -88 * u, 14.5 * u, Math.PI, 0); ctx.closePath(); ctx.fill();
  rr(ctx, -16 * u, -90 * u, 32 * u, 4.4 * u, 2 * u); ctx.fill();
  ctx.restore();
}

export function drawKite(ctx, x, y, s, t = 0, stringTo = null) {
  if (stringTo) {
    ctx.strokeStyle = 'rgba(60,50,40,0.75)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(x, y + s * 0.5);
    ctx.quadraticCurveTo((x + stringTo.x) / 2 + 26, (y + stringTo.y) / 2, stringTo.x, stringTo.y);
    ctx.stroke();
  }
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.6) * 0.14 - 0.2);
  ctx.fillStyle = '#FF5A45';
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.62, 0); ctx.lineTo(0, s * 1.15); ctx.lineTo(-s * 0.62, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFD23C';
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.62, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,40,20,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = '#8A5A3B';
  ctx.beginPath(); ctx.moveTo(0, s * 1.15);
  ctx.quadraticCurveTo(s * 0.5, s * 1.7, s * 0.1, s * 2.3); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const bx = s * (0.34 - i * 0.1), by = s * (1.45 + i * 0.42);
    ctx.fillStyle = i % 2 ? '#3FC1B0' : '#FFD23C';
    ctx.beginPath(); ctx.moveTo(bx - 7, by); ctx.lineTo(bx + 7, by); ctx.lineTo(bx, by + 9);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

