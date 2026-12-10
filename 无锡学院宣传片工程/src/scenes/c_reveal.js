// 143–188 帧　简称显现：绿线接白光、纸片散开，WXU 由虚到实，再揭出 WUXI UNIVERSITY。
// 188–218 帧　校园四景：四个地点逐项高亮。
import { W, H, SERIF, SANS, PAL, paper, text, measure, hexA, clamp, lerp, tw, ease, rng, prog, kick, wash } from '../lib.js';
import { REVEAL, FOUR } from '../content.js';

export function drawReveal(ctx, f, env) {
  const S = REVEAL.start;
  paper(ctx, env, { color: PAL.paperHi, vignette: 0.1 });

  // 上一镜的绿线化成一道竖向白光，随后收窄消失。
  const glow = 1 - tw(f, S, S + 9, ease.outQuad);
  if (glow > 0) {
    const x = W * 0.5 - 150 * (1 - glow);
    const g = ctx.createLinearGradient(x - 520 * glow - 40, 0, x + 520 * glow + 40, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, `rgba(255,255,255,${0.95 * glow})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // 纸片从中心散开、翻转、淡出。
  const r = rng(143);
  const pt = prog(f, S, S + 26);
  if (pt < 1) {
    ctx.save();
    for (let i = 0; i < 16; i++) {
      const ang = r() * Math.PI * 2;
      const dist = 180 + r() * 420;
      const k = ease.outCubic(pt);
      const x = W / 2 + Math.cos(ang) * dist * (0.35 + k * 1.5);
      const y = H / 2 + Math.sin(ang) * dist * (0.3 + k * 1.15) - 60;
      const w = 70 + r() * 150;
      const h = 30 + r() * 60;
      const rot = r() * 3 + k * (r() - 0.5) * 2.4;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = (1 - pt) * 0.85;
      ctx.fillStyle = i % 3 === 0 ? '#F6F1E2' : '#EFEBDD';
      ctx.shadowColor = 'rgba(90,80,60,0.18)';
      ctx.shadowBlur = 12;
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.restore();
    }
    ctx.restore();
  }

  // 第一次动作：对焦。WXU 从模糊、略大到清楚、归位。
  const abbr = REVEAL.abbr; // 'WXU'
  const full = REVEAL.full; // 'WUXI UNIVERSITY'
  const A = REVEAL.unfoldAt; // 展开起点
  const B = REVEAL.unfoldEnd;
  const focus = tw(f, S + 3, S + 19, ease.outCubic);
  const bigSize = 196;
  const fullSize = 118;
  const ls = 6;
  const optBig = { size: bigSize, family: SANS, weight: 700, ls: 4 };
  const optFull = { size: fullSize, family: SANS, weight: 700, ls };

  const fullW = measure(ctx, full, optFull);
  const x0 = W / 2 - fullW / 2;
  const cy = H / 2 + 6;

  if (f < A) {
    const blur = (1 - focus) * 18;
    const sc = lerp(1.12, 1, focus);
    ctx.save();
    ctx.translate(W / 2, cy);
    ctx.scale(sc, sc);
    ctx.translate(-W / 2, -cy);
    if (blur > 0.3) ctx.filter = `blur(${blur.toFixed(1)}px)`;
    text(ctx, abbr, W / 2, cy, { ...optBig, color: hexA('#221f28', tw(f, S + 2, S + 9)), align: 'center', baseline: 'middle' });
    ctx.filter = 'none';
    ctx.restore();
    return;
  }

  // 第二次动作：揭字。简称退成残影，斜笔画从左向右扫，全称随笔画出现。
  const u = tw(f, A, A + 8, ease.outCubic);
  const sweepX = lerp(x0 - 40, x0 + fullW + 50, tw(f, A + 1, B, ease.inOutQuad));
  if (u < 1) {
    ctx.save();
    ctx.translate(W / 2, cy);
    ctx.scale(lerp(1, 0.9, u), lerp(1, 0.9, u));
    ctx.translate(-W / 2, -cy);
    text(ctx, abbr, W / 2, cy, { ...optBig, color: hexA('#221f28', 0.55 * (1 - u)), align: 'center', baseline: 'middle' });
    ctx.restore();
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, sweepX - 6, H);
  ctx.clip();
  text(ctx, full, x0, cy, { ...optFull, color: '#221f28', baseline: 'middle' });
  ctx.restore();
  // 斜笔画。
  const sa = clamp(prog(f, A, A + 3)) * (1 - tw(f, B - 1, B + 4));
  if (sa > 0) {
    ctx.save();
    ctx.globalAlpha = sa;
    ctx.strokeStyle = PAL.purple;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sweepX - 16, cy - 58);
    ctx.lineTo(sweepX + 16, cy + 56);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawFour(ctx, f, env) {
  paper(ctx, env, { color: PAL.paperHi, vignette: 0.1 });
  const names = FOUR.names;
  let k = 0;
  for (let i = 0; i < FOUR.cuts.length; i++) if (f >= FOUR.cuts[i]) k = i;
  const size = 86;
  const pitch = 122;
  const maxW = Math.max(...names.map((n) => measure(ctx, n, { size, family: SERIF, weight: 700 })));
  const x = Math.round(W / 2 - maxW / 2);
  const y0 = H / 2 - (pitch * (names.length - 1)) / 2;
  const nudge = kick(f, FOUR.cuts[k], 7, 5, 1);

  names.forEach((n, i) => {
    const y = y0 + i * pitch + (i === k ? nudge : 0);
    const on = i === k;
    if (on) {
      const w = measure(ctx, n, { size, family: SERIF, weight: 700 });
      const grow = tw(f, FOUR.cuts[k], FOUR.cuts[k] + 3, ease.outCubic);
      ctx.save();
      ctx.fillStyle = hexA(PAL.purple3, 0.55);
      ctx.fillRect(x - 14, y - size * 0.56, (w + 28) * lerp(0.55, 1, grow), size * 1.12);
      ctx.restore();
    }
    text(ctx, n, x, y, { size, family: SERIF, weight: on ? 700 : 500, color: on ? '#1c1920' : hexA('#4a4650', 0.5), baseline: 'middle' });
  });

  // 结尾两帧：高亮色块铺满，接入标准色画面。
  const fill = tw(f, FOUR.end - 2, FOUR.end, ease.inCubic);
  if (fill > 0) wash(ctx, PAL.purple, fill * 0.55);
}
