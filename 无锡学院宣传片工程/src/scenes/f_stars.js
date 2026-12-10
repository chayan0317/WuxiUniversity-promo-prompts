// 321–383 帧　学院星图：中央先亮，星点向外铺开，视角移动，名称分批显现；336 帧再提亮一次。
import { W, H, SANS, PAL, text, measure, hexA, clamp, lerp, tw, ease, prog, rng, night, pulse } from '../lib.js';
import { STARS } from '../content.js';

let cache = null;
function field() {
  if (cache) return cache;
  const r = rng(321);
  const pts = [];
  for (let i = 0; i < 1100; i++) {
    const rad = Math.pow(r(), 0.62);
    const th = r() * Math.PI * 2;
    pts.push({ rad, th, s: 0.7 + Math.pow(r(), 3) * 2.6, a: 0.35 + r() * 0.65, tw: r() * 6.28 });
  }
  cache = pts;
  return pts;
}

export function drawStars(ctx, f, env) {
  const S = STARS.start;
  const E = STARS.end;
  night(ctx, { color: '#0F0F14' });

  const t = prog(f, S, E);
  const R = 900; // 星盘半径
  const TILT = 0.43; // 压扁成斜看的圆盘
  const scale = lerp(0.74, 1.2, ease.outCubic(t));
  const cx = W / 2 + lerp(-10, 46, t);
  const cy = H / 2 + lerp(14, -8, t);
  const rot = (f - S) * 0.0022;
  // 铺开半径：10.70 秒只有中央星点，11.00 秒已摊开。
  const reveal = tw(f, S + 1, S + 13, ease.outQuad) * 1.08;
  const boost = 1 + 0.9 * pulse(f, STARS.boostAt, 9) + 0.35 * pulse(f, S + 30, 8) + 0.3 * pulse(f, S + 45, 8);

  const proj = (u, v) => [cx + u * R * scale, cy + v * R * TILT * scale];

  // 中心的紫色光晕。
  const haze = ctx.createRadialGradient(cx, cy, 0, cx, cy, 520 * scale);
  haze.addColorStop(0, hexA(PAL.purple2, 0.2 * clamp(reveal) * Math.min(1.6, boost)));
  haze.addColorStop(1, hexA(PAL.purple2, 0));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 0.6);
  ctx.translate(-cx, -cy);
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, W, H / 0.6);
  ctx.restore();

  // 星点。
  ctx.save();
  for (const p of field()) {
    if (p.rad > reveal) continue;
    const a = clamp((reveal - p.rad) / 0.12) * p.a * Math.min(1, 0.72 * boost);
    const th = p.th + rot * (1.4 - p.rad);
    const [x, y] = proj(Math.cos(th) * p.rad, Math.sin(th) * p.rad);
    if (x < -5 || x > W + 5 || y < -5 || y > H + 5) continue;
    const s = p.s * Math.sqrt(scale) * (0.9 + 0.1 * Math.sin(f * 0.4 + p.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = p.s > 1.6 ? '#F4EFFA' : '#CDB6DE';
    ctx.beginPath();
    ctx.arc(x, y, s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 中央星与校名。
  const ca = tw(f, S - 2, S + 1);
  ctx.save();
  const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 70 * boost);
  cg.addColorStop(0, `rgba(255,255,255,${0.95 * ca})`);
  cg.addColorStop(0.16, hexA(PAL.lilac, 0.55 * ca));
  cg.addColorStop(1, hexA(PAL.purple3, 0));
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(cx, cy, 70 * boost, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(255,255,255,${ca})`;
  ctx.beginPath();
  ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const na = tw(f, STARS.centerAt, STARS.centerAt + 5);
  if (na > 0) text(ctx, STARS.center, cx + 30, cy - 4, { size: 40, family: SANS, weight: 700, color: hexA(PAL.purple4, na), baseline: 'middle' });

  // 学院名称：三批点亮。
  STARS.nodes.forEach((n) => {
    const at = STARS.batchAt[n.batch];
    const a = tw(f, at, at + 5, ease.outCubic);
    if (a <= 0) return;
    const ang = Math.atan2(n.v, n.u) + rot * 0.6;
    const rad = Math.hypot(n.u, n.v);
    const [x, y] = proj(Math.cos(ang) * rad, Math.sin(ang) * rad);
    const flash = pulse(f, at, 7);
    ctx.save();
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    ctx.beginPath();
    ctx.arc(x, y, 5 + 5 * flash, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255,255,255,${0.35 * a})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, 12 + 14 * flash, 0, Math.PI * 2);
    ctx.stroke();
    const left = n.side === 'l';
    const lx = x + (left ? -22 : 22);
    ctx.beginPath();
    ctx.moveTo(x + (left ? -8 : 8), y);
    ctx.lineTo(lx, y);
    ctx.stroke();
    ctx.restore();
    text(ctx, n.name, lx + (left ? -8 : 8) + (1 - a) * (left ? 14 : -14), y, {
      size: 31,
      family: SANS,
      weight: 700,
      color: hexA('#F6F3FA', a),
      align: left ? 'right' : 'left',
      baseline: 'middle',
    });
  });
}
