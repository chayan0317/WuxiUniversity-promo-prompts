// 684–814 帧　校史卡：时间线自 692 帧起每 15 帧走一格，末张卡之后是任务牌，镜头推入。
// 814–874 帧　任务牌：题目与三项字段依次锁定。
import { W, H, SERIF, SANS, MONO, PAL, text, measure, rrect, hexA, clamp, lerp, tw, ease, prog, cover, contain, paper, wash, pulse, mixHex } from '../lib.js';
import { HISTORY, BOARD } from '../content.js';

const STEP = 600;
const CARD_W = 452;
const CARD_H = 408;
const LINE_Y = 778;
const TILT = -0.062;

function cardFace(ctx, env, c, active) {
  ctx.save();
  ctx.shadowColor = 'rgba(40,30,50,0.2)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#FBFAF6';
  ctx.fillRect(-CARD_W / 2, -CARD_H, CARD_W, CARD_H);
  ctx.restore();
  const x = -CARD_W / 2 + 30;
  text(ctx, c.year, x, -CARD_H + 48, { size: 19, family: MONO, weight: 500, color: PAL.purple2, ls: 2 });
  text(ctx, c.title, x, -CARD_H + 104, { size: c.titleSize ?? 43, family: SERIF, weight: 700, color: '#1D1A22' });
  const iy = -CARD_H + 132;
  const ih = 186;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, iy, CARD_W - 60, ih);
  ctx.clip();
  ctx.fillStyle = c.imgBg ?? '#E6E0D6';
  ctx.fillRect(x, iy, CARD_W - 60, ih);
  const im = env.img[c.img];
  if (c.art) {
    // 没有合适照片的年份用字牌：一行大字，或一枚官方标识。
    ctx.fillStyle = c.art.bg ?? PAL.lilac;
    ctx.fillRect(x, iy, CARD_W - 60, ih);
    if (c.art.logo) contain(ctx, env.img[c.art.logo], x + 56, iy + 44, CARD_W - 172, ih - 88);
    else text(ctx, c.art.text, x + (CARD_W - 60) / 2, iy + ih / 2 + 4, { size: c.art.size ?? 74, family: c.art.mono ? MONO : SERIF, weight: 700, color: c.art.color ?? PAL.purple, align: 'center', baseline: 'middle', ls: c.art.ls ?? 6 });
  } else if (im) {
    if (c.fit === 'contain') contain(ctx, im, x + 16, iy + 12, CARD_W - 92, ih - 24);
    else cover(ctx, im, x, iy, CARD_W - 60, ih, { fx: c.fx ?? 0.5, fy: c.fy ?? 0.5 });
  }
  ctx.restore();
  text(ctx, c.note, x, -34, { size: 19, family: SANS, weight: 500, color: '#5C5764' });
  if (!active) {
    ctx.fillStyle = 'rgba(236,232,223,0.28)';
    ctx.fillRect(-CARD_W / 2, -CARD_H, CARD_W, CARD_H);
  }
}

// 任务牌：题目与三项字段先灰后亮，亮起即锁定。
export function boardFace(ctx, f, w, h) {
  const B = BOARD;
  ctx.save();
  rrect(ctx, 0, 0, w, h, 8);
  ctx.fillStyle = '#17151C';
  ctx.fill();
  rrect(ctx, 0, 0, w, h, 8);
  ctx.clip();

  // 顶部滚动字条。
  ctx.fillStyle = '#1F1C26';
  ctx.fillRect(0, 0, w, 70);
  const unit = measure(ctx, B.ticker, { size: 19, family: MONO, weight: 500, ls: 3 }) + 70;
  const off = ((f - 800) * 5.5) % unit;
  for (let x = -off - unit; x < w + unit; x += unit) {
    ctx.fillStyle = PAL.purple3;
    ctx.beginPath();
    ctx.arc(x - 22, 35, 4, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, B.ticker, x, 36, { size: 19, family: MONO, weight: 500, color: '#B9B0C6', baseline: 'middle', ls: 3 });
  }

  const X = 96;
  const ta = tw(f, B.locks[0] - 1, B.locks[0] + 5);
  if (ta > 0) {
    text(ctx, B.kicker, X, 172, { size: 20, family: MONO, weight: 500, color: hexA('#A9A4B4', ta), ls: 4 });
    const lit = tw(f, B.locks[0] + 2, B.locks[0] + 7);
    text(ctx, B.title, X, 330 + (1 - ta) * 10, { size: B.titleSize ?? 132, family: SERIF, weight: 700, color: hexA(mixHex('#8D8896', '#FBF9F4', lit), ta) });
    ctx.fillStyle = hexA('#4A4654', ta);
    ctx.fillRect(X, 408, (w - X * 2) * ease.outCubic(ta), 2);
  }
  B.fields.forEach((fd, i) => {
    const at = B.locks[i + 1];
    const a = tw(f, at - 1, at + 4);
    if (a <= 0) return;
    const lit = tw(f, at + 3, at + 7);
    const x = X + i * B.fieldGap;
    text(ctx, `0${i + 1}`, x, 496, { size: 18, family: MONO, weight: 500, color: hexA('#8D8896', a), ls: 2 });
    const col = fd.hi ? PAL.lilac : '#FBF9F4';
    text(ctx, fd.v, x, 572 + (1 - a) * 8, { size: fd.size ?? 60, family: fd.mono ? MONO : SANS, weight: 700, color: hexA(mixHex('#8D8896', col, lit), a) });
    text(ctx, fd.k, x, 628, { size: 21, family: SANS, weight: 500, color: hexA('#A9A4B4', a) });
  });
  ctx.restore();
}

const BW = 468;
const BH = 260;

export function drawHistory(ctx, f, env) {
  const S = HISTORY.start;
  const E = HISTORY.end;
  const cards = HISTORY.cards;
  const N = cards.length;
  paper(ctx, env, { vignette: 0.1 });

  // 当前格（含回弹）。
  let pos = 0;
  for (let i = 0; i < N; i++) {
    const at = HISTORY.first + i * 15 - 1; // 提前一帧起步，鼓点那一帧卡片已经在动
    pos += tw(f, at, at + 9, (x) => ease.outBack(x, 1.25));
  }
  let active = 0;
  for (let i = 0; i < N; i++) if (f >= HISTORY.first + i * 15 + 2) active = i + 1;

  // 末段：推入任务牌。
  const zoomAt = HISTORY.first + (N - 1) * 15 + 3;
  // 加速推近，到镜头边界时任务牌占到九成，余下一成由下一镜收住。
  const z = tw(f, zoomAt, E, ease.inCubic);
  const sc = lerp(1, (0.9 * (W - 120)) / BW, z);
  const boardCx = W / 2;
  const boardCy = LINE_Y - 96 - BH / 2;

  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(TILT * (1 - z));
  ctx.scale(sc, sc);
  ctx.translate(-lerp(W / 2, boardCx, z), -lerp(H / 2, boardCy, z));

  // 时间线。
  ctx.strokeStyle = '#3B3642';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-600, LINE_Y);
  ctx.lineTo(W + 600, LINE_Y);
  ctx.stroke();

  for (let i = 0; i <= N; i++) {
    const x = W / 2 + (i - pos) * STEP;
    if (x < -700 || x > W + 700) continue;
    const isActive = i === active;
    // 立柱与节点。
    ctx.strokeStyle = hexA(PAL.purple2, isActive ? 0.9 : 0.45);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, LINE_Y);
    ctx.lineTo(x, LINE_Y - 96);
    ctx.stroke();
    ctx.fillStyle = isActive ? PAL.purple2 : '#8B8492';
    ctx.beginPath();
    ctx.arc(x, LINE_Y, isActive ? 7 : 4.5, 0, Math.PI * 2);
    ctx.fill();

    if (i < N) {
      const c = cards[i];
      text(ctx, c.year, x, LINE_Y + 76, { size: isActive ? 50 : 36, family: SANS, weight: 700, color: isActive ? '#1D1A22' : '#A39EA8', align: 'center' });
      ctx.save();
      ctx.translate(x, LINE_Y - 96);
      ctx.transform(1, -0.035, 0, 1, 0, 0);
      const pop = isActive ? 1 + 0.03 * pulse(f, HISTORY.first + (i - 1) * 15 + 4, 6) : 0.94;
      ctx.scale(pop, pop);
      cardFace(ctx, env, c, isActive);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(x - BW / 2, LINE_Y - 96 - BH);
      const k = BW / (W - 120);
      ctx.scale(k, k);
      boardFace(ctx, f, W - 120, (BH / BW) * (W - 120));
      ctx.restore();
    }
  }
  ctx.restore();

  // 入场：上一镜的紫色退去。
  const a = 1 - tw(f, S, S + 4, ease.outQuad);
  if (a > 0) wash(ctx, PAL.purple2, a * 0.75);
}

export function drawBoard(ctx, f, env) {
  const B = BOARD;
  paper(ctx, env, { vignette: 0.1 });
  const out = tw(f, B.end - 5, B.end, ease.inCubic);
  const bw = W - 120;
  const bh = (BH / BW) * bw;
  // 承接上一镜的推近：前几帧还在放大，815 帧标题锁定时收住。
  // 每次字段锁定，整块牌面跟着顶一下。
  let hit = 0;
  for (const at of B.locks.slice(1)) hit = Math.max(hit, pulse(f, at, 5));
  const s = lerp(0.9, 1, tw(f, B.start - 1, B.start + 5, ease.outCubic)) + 0.03 * prog(f, B.start, B.end) + 0.016 * hit + out * 0.5;
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(s, s);
  ctx.translate(-bw / 2, -bh / 2);
  boardFace(ctx, f, bw, bh);
  ctx.restore();
  if (out > 0) wash(ctx, '#101016', out);
}
