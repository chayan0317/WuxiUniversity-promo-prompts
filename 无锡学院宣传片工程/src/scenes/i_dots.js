// 561–684 帧　点阵地标：点阵随拍跳动，推近一个点、拉远牵出地标线稿，再推入下一镜。
import { W, H, SANS, MONO, PAL, text, hexA, clamp, lerp, tw, ease, prog, paper, rng, pulse, wash } from '../lib.js';
import { DOTS } from '../content.js';
import { LANDMARK } from '../landmark.js';

const COLS = 13;
const ROWS = 7;
const GX = 270;
const GY = 207;
const PITCH_X = 115;
const PITCH_Y = 111;
const HOT = { c: 4, r: 3 }; // 被推近的那个点

export const hotXY = () => [GX + HOT.c * PITCH_X, GY + HOT.r * PITCH_Y];

// 点阵。每到重拍换一组大小，并整体跳一下。
export function dotGrid(ctx, f, alpha = 1, opt = {}) {
  const beats = DOTS.beats;
  let b = 0;
  for (let i = 0; i < beats.length; i++) if (f >= beats[i]) b = i + 1;
  const jump = b > 0 ? pulse(f, beats[b - 1], 7) : 0;
  const r0 = rng(900 + b * 17);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#2A2630';
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const v = r0();
      if (opt.skipHot && c === HOT.c && r === HOT.r) continue;
      const rad = (2.7 + Math.pow(v, 1.7) * 5.6) * (1 + 0.55 * jump);
      ctx.globalAlpha = alpha * (0.78 + 0.22 * v);
      ctx.beginPath();
      ctx.arc(GX + c * PITCH_X, GY + r * PITCH_Y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// 线稿：按笔画顺序逐段画出。progress 0–1。
function strokeArt(ctx, art, progress, lw, color) {
  const n = art.strokes.length;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  art.strokes.forEach((pts, i) => {
    const start = (i / n) * 0.72;
    const k = clamp((progress - start) / 0.28);
    if (k <= 0) return;
    // 折线总长。
    let total = 0;
    const seg = [];
    for (let j = 1; j < pts.length; j++) {
      const d = Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
      seg.push(d);
      total += d;
    }
    let remain = total * ease.outCubic(k);
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let j = 1; j < pts.length && remain > 0; j++) {
      const d = seg[j - 1];
      if (remain >= d) ctx.lineTo(pts[j][0], pts[j][1]);
      else {
        const u = remain / d;
        ctx.lineTo(lerp(pts[j - 1][0], pts[j][0], u), lerp(pts[j - 1][1], pts[j][1], u));
      }
      remain -= d;
    }
    ctx.stroke();
  });
  ctx.restore();
}

export function drawDots(ctx, f, env) {
  const D = DOTS;
  paper(ctx, env, { vignette: 0.1 });
  const [hx, hy] = hotXY();

  if (f < D.fillAt) {
    // ── 点阵阶段：紫点出现，连线向外伸出，镜头推近紫点。
    // 先慢推，最后 5 帧每帧放大约 1.7 倍，紫点冲满画面。
    const z = tw(f, D.linesAt, D.fillAt - 5, ease.inQuad);
    const burst = Math.pow(1.72, clamp(f - (D.fillAt - 5), 0, 5));
    const s = lerp(1, 1.5, tw(f, D.linesAt, D.linesAt + 14, ease.inOutQuad)) * lerp(1, 4.7, z) * burst;
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(s, s);
    const k = tw(f, D.linesAt, D.fillAt - 4, ease.inOutCubic);
    ctx.translate(-lerp(W / 2, hx, k), -lerp(H / 2, hy, k));
    dotGrid(ctx, f, 1, { skipHot: f >= D.hotAt });

    // 连线。
    const la = tw(f, D.linesAt, D.linesAt + 18, ease.outCubic);
    if (la > 0) {
      ctx.save();
      ctx.strokeStyle = PAL.purple2;
      ctx.lineWidth = 2.6 / Math.sqrt(s);
      D.links.forEach(([dc, dr], i) => {
        const kk = clamp(la * 1.5 - i * 0.07);
        if (kk <= 0) return;
        const tx = hx + dc * PITCH_X;
        const ty = hy + dr * PITCH_Y;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(lerp(hx, tx, kk), lerp(hy, ty, kk));
        ctx.stroke();
        if (kk >= 1) {
          ctx.fillStyle = PAL.purple2;
          ctx.beginPath();
          ctx.arc(tx, ty, 6 / Math.sqrt(s), 0, Math.PI * 2);
          ctx.fill();
        }
      });
      ctx.restore();
    }
    // 紫点。
    const ha = tw(f, D.hotAt, D.hotAt + 4, (x) => ease.outBack(x, 2.4));
    if (ha > 0) {
      const beatR = 1 + 0.25 * pulse(f, D.beats[2] ?? D.linesAt, 7);
      ctx.fillStyle = PAL.purple2;
      ctx.beginPath();
      ctx.arc(hx, hy, 12 * ha * beatR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hexA(PAL.purple2, 0.35 * la);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(hx, hy, 19, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // ── 线稿阶段。
  const art = LANDMARK;
  const cx = W / 2;
  const cy = H / 2 + (art.dy ?? 0);
  // 紫色圆从铺满收回成一个点，落在线稿的匾额位置。
  const shrink = tw(f, D.fillAt, D.drawAt + 5, ease.outCubic);
  const dotX = cx + art.dot[0] * art.scale;
  const dotY = cy + art.dot[1] * art.scale;

  // 推入：672 帧后推近，圆点重新放大，铺满后交给校史。
  const push = tw(f, D.pushAt, D.end - 1, ease.inQuart);
  const bump = 1 + 0.012 * (pulse(f, D.drawAt + 9, 8) + pulse(f, D.drawAt + 24, 8) + pulse(f, D.drawAt + 39, 8));
  const s = lerp(1, 4.2, push) * bump;
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(s, s);
  ctx.translate(-lerp(W / 2, dotX, push), -lerp(H / 2, dotY, push));

  const draw = tw(f, D.drawAt, D.drawEnd, ease.lin);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(art.scale, art.scale);
  strokeArt(ctx, art, draw, (4.2 / art.scale) * lerp(1, 0.75, push), '#27232C');
  ctx.restore();

  // 线稿下的小字。
  const ca = tw(f, D.drawEnd - 6, D.drawEnd + 2) * (1 - push);
  if (ca > 0) {
    text(ctx, art.caption, cx, cy + art.captionY * art.scale, { size: 17, family: MONO, weight: 500, color: hexA('#3a3540', 0.7 * ca), align: 'center', ls: 4 });
  }

  // 圆点。
  const R = lerp(1300, 0, shrink);
  const back = tw(f, D.pushAt + 2, D.end - 1, ease.inCubic);
  const rr = R + 8 * tw(f, D.pushAt, D.pushAt + 4) + back * 330;
  if (rr > 0.5) {
    ctx.fillStyle = PAL.purple2;
    ctx.beginPath();
    ctx.arc(dotX, dotY, rr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  if (f >= D.end - 1) wash(ctx, PAL.purple2, 1);
}
