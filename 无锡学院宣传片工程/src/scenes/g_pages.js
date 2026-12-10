// 383–449 帧　研究页；449–503 帧　工程页。
// 多枚光标各自拖出一个图层：导航条、栏目、标题、首图、署名、期刊、指标……最后对齐。
import { W, H, SERIF, SANS, MONO, PAL, text, measure, rrect, hexA, clamp, lerp, tw, ease, prog, cover, contain, cursor, cursorPath, night } from '../lib.js';
import { PAPER, PROJECT } from '../content.js';
import { windowChrome } from './e_search.js';

export const PAGE_WIN = { x: 77, y: 48, w: 1766, h: 984 };

const CUR = {
  pink: '#F2A6C0',
  green: '#8FD9A8',
  purple: '#C9A7EB',
  yellow: '#F1C97A',
  blue: '#8FB8F0',
  red: '#F0958A',
  teal: '#7FD6C8',
  olive: '#B9CF86',
};

// 一个被拖出来的图层。mode: 'x' 只横向展开，'xy' 沿对角线展开。
function layer(ctx, f, L, draw, cursors) {
  const lead = L.lead ?? 5;
  if (f < L.t0 - lead) return;
  const k = tw(f, L.t0, L.t1, ease.outCubic);
  const { x, y, w, h } = L.rect;
  const cw = w * k;
  const chh = L.mode === 'xy' ? h * k : h;
  if (k > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 2, y - 2, cw + 4, chh + 4);
    ctx.clip();
    draw(k);
    ctx.restore();
  }
  // 选框：拖动时出现，松手后淡出。
  const oa = (f < L.t0 ? 0 : 1) * (1 - tw(f, L.t1 + 3, L.t1 + 9));
  if (oa > 0 && !L.noBox) {
    ctx.save();
    ctx.strokeStyle = hexA(L.color, 0.9 * oa);
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 3, y - 3, cw + 6, chh + 6);
    ctx.fillStyle = hexA(L.color, oa);
    for (const [hx, hy] of [
      [x - 3, y - 3],
      [x + cw + 3, y - 3],
      [x - 3, y + chh + 3],
      [x + cw + 3, y + chh + 3],
    ])
      ctx.fillRect(hx - 4, hy - 4, 8, 8);
    ctx.restore();
  }
  // 光标：先到起点，再拖到终点，随后漂开淡出。
  if (cursors) {
    const from = L.from ?? [x - 160, y + 140];
    let p;
    if (f < L.t0) p = cursorPath(from, [x, y], tw(f, L.t0 - lead, L.t0, ease.outCubic));
    else p = [x + cw + 2, y + chh + 2];
    const drift = tw(f, L.t1 + 2, L.t1 + 14, ease.outCubic);
    const a = tw(f, L.t0 - lead, L.t0 - lead + 2) * (1 - tw(f, L.t1 + 8, L.t1 + 16));
    cursors.push({ x: p[0] + drift * (L.drift?.[0] ?? 26), y: p[1] + drift * (L.drift?.[1] ?? 18), color: L.color, label: L.label, alpha: a });
  }
}

function flushCursors(ctx, cursors) {
  for (const c of cursors) cursor(ctx, c.x, c.y, c.color, c.label, { alpha: c.alpha, scale: 1.15 });
}

// ── 研究页 ──────────────────────────────────────────────
export function drawPaperPage(ctx, f, env, opt = {}) {
  const { withCursors = true, background = true } = opt;
  const win = PAGE_WIN;
  const P = PAPER;
  const T = P.t; // 各图层的拖动起止帧
  if (background) night(ctx, { color: '#0F0F14' });
  windowChrome(ctx, win, P.crumb, { fill: '#1A1920' });
  const cursors = withCursors ? [] : null;

  const X0 = win.x + 46;
  // 1 导航条
  layer(ctx, f, { rect: { x: win.x + 28, y: win.y + 96, w: win.w - 56, h: 80 }, t0: T.header[0], t1: T.header[1], color: CUR.pink, label: 'header', from: [win.x + 80, win.y + 20], mode: 'x' }, () => {
    ctx.fillStyle = '#2A2632';
    ctx.fillRect(win.x + 28, win.y + 96, win.w - 56, 80);
    text(ctx, P.dept, X0 + 8, win.y + 137, { size: 36, family: SANS, weight: 700, color: '#F4F1EA', baseline: 'middle' });
    let nx = win.x + win.w - 70;
    [...P.nav].reverse().forEach((n) => {
      const w = measure(ctx, n, { size: 19, family: MONO, weight: 500, ls: 2.5 });
      nx -= w;
      text(ctx, n, nx, win.y + 137, { size: 19, family: MONO, weight: 500, color: '#B9B4C4', baseline: 'middle', ls: 2.5 });
      nx -= 64;
    });
  }, cursors);

  // 2 栏目
  layer(ctx, f, { rect: { x: X0, y: win.y + 222, w: 700, h: 40 }, t0: T.section[0], t1: T.section[1], color: CUR.green, label: 'section', from: [win.x - 40, win.y + 300], mode: 'x' }, () => {
    text(ctx, P.section, X0 + 6, win.y + 243, { size: 22, family: MONO, weight: 500, color: '#B9B4C4', baseline: 'middle', ls: 4 });
  }, cursors);

  // 3 主标题
  const t1Size = P.title1Size ?? 112;
  layer(ctx, f, { rect: { x: X0, y: win.y + 276, w: 800, h: 140 }, t0: T.title[0], t1: T.title[1], color: CUR.purple, label: 'title', from: [win.x + 60, win.y + 560], mode: 'x' }, () => {
    text(ctx, P.title1, X0 + 6, win.y + 346, { size: t1Size, family: SERIF, weight: 700, color: '#F7F4EE', baseline: 'middle' });
  }, cursors);

  // 4 首图
  const fig = { x: win.x + 880, y: win.y + 222, w: 836, h: 520 };
  layer(ctx, f, { rect: fig, t0: T.figure[0], t1: T.figure[1], color: CUR.teal, label: 'figure', from: [win.x + 1100, win.y + 420], mode: 'xy', drift: [34, 26] }, () => {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(fig.x, fig.y, fig.w, fig.h);
    const im = env.img[P.img];
    if (im) {
      if (P.imgFit === 'cover') cover(ctx, im, fig.x, fig.y, fig.w, fig.h, { fx: P.imgFx ?? 0.5, fy: P.imgFy ?? 0.5 });
      else contain(ctx, im, fig.x + 14, fig.y + 14, fig.w - 28, fig.h - 28);
    }
  }, cursors);
  // 图注
  const ca = tw(f, T.figure[1], T.figure[1] + 6);
  if (ca > 0 && P.imgCaption) text(ctx, P.imgCaption, fig.x + fig.w, fig.y + fig.h + 30, { size: 17, family: MONO, weight: 500, color: hexA('#A9A4B4', ca), align: 'right', ls: 1.5 });

  // 5 副标题
  const t2Size = P.title2Size ?? 92;
  layer(ctx, f, { rect: { x: X0, y: win.y + 420, w: 800, h: 124 }, t0: T.subtitle[0], t1: T.subtitle[1], color: CUR.yellow, label: 'subtitle', from: [win.x + 620, win.y + 660], mode: 'x' }, () => {
    text(ctx, P.title2, X0 + 6, win.y + 482, { size: t2Size, family: SERIF, weight: 500, color: PAL.purple4, baseline: 'middle' });
  }, cursors);

  // 6 署名
  layer(ctx, f, { rect: { x: X0, y: win.y + 556, w: 800, h: 56 }, t0: T.byline[0], t1: T.byline[1], color: CUR.blue, label: 'byline', from: [win.x + 500, win.y + 720], mode: 'x' }, () => {
    text(ctx, P.byline, X0 + 6, win.y + 585, { size: 32, family: SANS, weight: 500, color: '#E6E2EC', baseline: 'middle' });
  }, cursors);

  // 7 期刊
  layer(ctx, f, { rect: { x: X0, y: win.y + 636, w: P.pillW ?? 360, h: 66 }, t0: T.journal[0], t1: T.journal[1], color: CUR.red, label: 'journal', from: [win.x + 200, win.y + 800], mode: 'x' }, () => {
    rrect(ctx, X0 + 4, win.y + 640, (P.pillW ?? 360) - 8, 58, 29);
    ctx.fillStyle = PAL.lilac;
    ctx.fill();
    text(ctx, P.pill, X0 + 34, win.y + 670, { size: 23, family: MONO, weight: 700, color: '#2a1d30', baseline: 'middle', ls: 3 });
  }, cursors);

  // 8 指标条
  const sb = { x: win.x + 28, y: win.y + 792, w: win.w - 56, h: 150 };
  layer(ctx, f, { rect: sb, t0: T.panel[0], t1: T.panel[1], color: CUR.olive, label: 'panel', from: [win.x + 300, win.y + 1010], mode: 'x' }, () => {
    ctx.fillStyle = '#23212B';
    ctx.fillRect(sb.x, sb.y, sb.w, sb.h);
    const kw = text(ctx, P.stat.k, X0 + 8, sb.y + 76, { size: 34, family: SANS, weight: 700, color: '#F4F1EA', baseline: 'middle' });
    text(ctx, P.stat.v, X0 + 8 + kw + 44, sb.y + 74, { size: 66, family: SANS, weight: 700, color: PAL.purple4, baseline: 'middle' });
  }, cursors);
  // 9 指标出处
  layer(ctx, f, { rect: { x: win.x + 800, y: sb.y + 22, w: 900, h: 106 }, t0: T.index[0], t1: T.index[1], color: CUR.blue, label: 'index', from: [win.x + 1500, win.y + 760], mode: 'x' }, () => {
    text(ctx, P.stat.src, win.x + 812, sb.y + 54, { size: 28, family: MONO, weight: 500, color: '#F4F1EA', baseline: 'middle', ls: 2 });
    text(ctx, P.stat.note, win.x + 812, sb.y + 100, { size: 24, family: SANS, weight: 400, color: '#B9B4C4', baseline: 'middle' });
  }, cursors);

  if (cursors) flushCursors(ctx, cursors);
}

// ── 工程页 ──────────────────────────────────────────────
export function drawProjectPage(ctx, f, env, opt = {}) {
  const { withCursors = true, background = true } = opt;
  const win = PAGE_WIN;
  const P = PROJECT;
  const T = P.t;
  if (background) night(ctx, { color: '#0F0F14' });
  windowChrome(ctx, win, P.crumb, { fill: '#1A1920' });
  const cursors = withCursors ? [] : null;

  // 左侧工具栏。
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.strokeStyle = i === 2 ? PAL.purple4 : '#4A4654';
    ctx.lineWidth = 2;
    ctx.strokeRect(win.x + 42, win.y + 112 + i * 72, 24, 24);
    ctx.restore();
  }

  // 画布与主图。
  const cv = { x: win.x + 104, y: win.y + 92, w: 1330, h: win.h - 122 };
  ctx.fillStyle = '#24222B';
  ctx.fillRect(cv.x, cv.y, cv.w, cv.h);
  layer(ctx, f, { rect: cv, t0: T.image[0], t1: T.image[1], color: CUR.green, label: '', from: [win.x + 140, win.y + 30], mode: 'xy', lead: 4, drift: [20, 16] }, () => {
    cover(ctx, env.img[P.img], cv.x, cv.y, cv.w, cv.h, { fx: P.imgFx ?? 0.5, fy: P.imgFy ?? 0.5, zoom: P.imgZoom ?? 1 });
  }, cursors);

  // 图版底色：自下而上的暗场，托住标题。
  const sh = tw(f, T.shade[0], T.shade[1], ease.outCubic);
  if (sh > 0) {
    const g = ctx.createLinearGradient(0, cv.y + cv.h * 0.38, 0, cv.y + cv.h);
    g.addColorStop(0, 'rgba(18,14,22,0)');
    g.addColorStop(1, `rgba(18,14,22,${0.86 * sh})`);
    ctx.fillStyle = g;
    ctx.fillRect(cv.x, cv.y, cv.w, cv.h);
  }

  const TX = cv.x + 54;
  const baseY = cv.y + cv.h;
  layer(ctx, f, { rect: { x: TX, y: baseY - 330, w: 700, h: 36 }, t0: T.label[0], t1: T.label[1], color: CUR.yellow, label: '', from: [cv.x + 400, baseY - 420], mode: 'x' }, () => {
    text(ctx, P.label, TX + 4, baseY - 311, { size: 21, family: MONO, weight: 500, color: '#E9E5EE', baseline: 'middle', ls: 4 });
  }, cursors);
  const tSize = P.titleSize ?? 116;
  layer(ctx, f, { rect: { x: TX, y: baseY - 290, w: P.titleW ?? 760, h: 140 }, t0: T.title[0], t1: T.title[1], color: CUR.red, label: '', from: [cv.x + 520, baseY - 120], mode: 'x' }, () => {
    text(ctx, P.title, TX + 4, baseY - 218, { size: tSize, family: SERIF, weight: 700, color: '#FBF9F4', baseline: 'middle' });
  }, cursors);
  layer(ctx, f, { rect: { x: TX, y: baseY - 146, w: 900, h: 70 }, t0: T.subtitle[0], t1: T.subtitle[1], color: CUR.teal, label: '', from: [cv.x + 760, baseY - 240], mode: 'x' }, () => {
    text(ctx, P.subtitle, TX + 4, baseY - 110, { size: 52, family: SANS, weight: 700, color: '#FBF9F4', baseline: 'middle' });
  }, cursors);
  layer(ctx, f, { rect: { x: TX, y: baseY - 72, w: 1180, h: 48 }, t0: T.byline[0], t1: T.byline[1], color: CUR.pink, label: '', from: [cv.x + 900, baseY - 10], mode: 'x' }, () => {
    text(ctx, P.byline, TX + 4, baseY - 48, { size: 29, family: SANS, weight: 500, color: '#E9E5EE', baseline: 'middle', ls: 1 });
  }, cursors);

  // 右侧图层面板。
  const pn = { x: cv.x + cv.w + 36, y: cv.y, w: win.x + win.w - 30 - (cv.x + cv.w + 36), h: cv.h };
  ctx.fillStyle = '#2A2732';
  ctx.fillRect(pn.x, pn.y, pn.w, pn.h);
  text(ctx, 'LAYERS', pn.x + 24, pn.y + 42, { size: 19, family: MONO, weight: 500, color: '#B9B4C4', baseline: 'middle', ls: 3 });
  P.layers.forEach((name, i) => {
    const at = T.rows[i];
    const a = tw(f, at, at + 4, ease.outCubic);
    if (a <= 0) return;
    const ry = pn.y + 76 + i * 56;
    const active = f < (T.rows[i + 1] ?? at + 14);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = active ? hexA(PAL.purple2, 0.75) : '#34303D';
    ctx.fillRect(pn.x + 14, ry, (pn.w - 28) * a, 44);
    ctx.fillStyle = '#E9E5EE';
    ctx.beginPath();
    ctx.arc(pn.x + 34, ry + 22, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    text(ctx, name, pn.x + 52, ry + 23, { size: 22, family: SANS, weight: 500, color: hexA('#F4F1EA', a), baseline: 'middle' });
    if (cursors && f >= at - 3 && f < at + 12) {
      const k = tw(f, at - 3, at + 3, ease.outCubic);
      cursors.push({ x: pn.x + pn.w - 30 + (1 - k) * 60, y: ry + 26 + (1 - k) * 40, color: [CUR.purple, CUR.teal, CUR.pink, CUR.blue][i % 4], label: '', alpha: 1 - tw(f, at + 6, at + 12) });
    }
  });

  // 指标块。
  const st = P.stat;
  const sy = pn.y + 76 + P.layers.length * 56 + 70;
  layer(ctx, f, { rect: { x: pn.x + 16, y: sy, w: pn.w - 32, h: 132 }, t0: T.statBig[0], t1: T.statBig[1], color: CUR.purple, label: '', from: [pn.x - 80, sy + 240], mode: 'x' }, () => {
    text(ctx, st.big, pn.x + 22, sy + 70, { size: st.bigSize ?? 104, family: SANS, weight: 700, color: PAL.purple4, baseline: 'middle' });
  }, cursors);
  layer(ctx, f, { rect: { x: pn.x + 16, y: sy + 136, w: pn.w - 32, h: 96 }, t0: T.statText[0], t1: T.statText[1], color: CUR.green, label: '', from: [pn.x - 60, sy + 330], mode: 'x' }, () => {
    text(ctx, st.l1, pn.x + 22, sy + 164, { size: 29, family: SANS, weight: 700, color: '#F4F1EA', baseline: 'middle' });
    text(ctx, st.l2, pn.x + 22, sy + 208, { size: 25, family: SANS, weight: 400, color: '#D6D1DE', baseline: 'middle' });
  }, cursors);
  layer(ctx, f, { rect: { x: pn.x + 16, y: sy + 262, w: pn.w - 32, h: 96 }, t0: T.statSrc[0], t1: T.statSrc[1], color: CUR.blue, label: '', from: [pn.x + 40, sy + 470], mode: 'x' }, () => {
    ctx.fillStyle = '#4A4654';
    ctx.fillRect(pn.x + 22, sy + 266, pn.w - 44, 2);
    text(ctx, st.s1, pn.x + 22, sy + 300, { size: 21, family: SANS, weight: 400, color: '#B9B4C4', baseline: 'middle' });
    text(ctx, st.s2, pn.x + 22, sy + 336, { size: 19, family: MONO, weight: 500, color: '#B9B4C4', baseline: 'middle', ls: 2 });
  }, cursors);

  if (cursors) flushCursors(ctx, cursors);
}

// 两页的切换：研究页 443 帧起被工程页从右下叠入。
export function drawPages(ctx, f, env) {
  const A = PROJECT.overlayAt; // 443
  const B = PROJECT.start; // 449
  if (f < A) {
    drawPaperPage(ctx, f, env);
    return;
  }
  if (f < B) {
    const k = tw(f, A - 1, B, ease.outCubic);
    night(ctx, { color: '#0F0F14' });
    // 旧页向左退、变暗。
    ctx.save();
    ctx.translate(-k * 760, 0);
    ctx.globalAlpha = 1 - 0.55 * k;
    drawPaperPage(ctx, f, env, { background: false, withCursors: false });
    ctx.restore();
    // 新页从右侧叠入。
    ctx.save();
    ctx.translate((1 - k) * 1100, (1 - k) * 60);
    ctx.globalAlpha = clamp(k * 1.6);
    drawProjectPage(ctx, f, env, { background: false });
    ctx.restore();
    return;
  }
  drawProjectPage(ctx, f, env);
}
