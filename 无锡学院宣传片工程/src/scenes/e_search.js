// 272–321 帧　科研检索：查询词、结果、实物依次到位；306 帧论文首图砸下，313 帧后推进，320 帧结束。
import { W, H, SERIF, SANS, MONO, PAL, text, measure, rrect, hexA, clamp, lerp, tw, ease, prog, kick, cover, contain, night, wash, wrap } from '../lib.js';
import { SEARCH } from '../content.js';

export function windowChrome(ctx, win, crumb, opt = {}) {
  const { fill = PAL.panel, bar = '#22212A', radius = 10 } = opt;
  ctx.save();
  rrect(ctx, win.x, win.y, win.w, win.h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.save();
  rrect(ctx, win.x, win.y, win.w, win.h, radius);
  ctx.clip();
  ctx.fillStyle = bar;
  ctx.fillRect(win.x, win.y, win.w, 58);
  ctx.restore();
  const dots = ['#E0716C', '#E3B341', '#6CBF7B'];
  dots.forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(win.x + 30 + i * 22, win.y + 29, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  });
  text(ctx, crumb, win.x + 112, win.y + 30, { size: 18, family: MONO, weight: 500, color: '#A9A4B4', baseline: 'middle', ls: 2 });
  ctx.restore();
}

function evidenceCard(ctx, env, cw, ch) {
  // 论文首图卡：不是期刊封面，只是把论文原图连同题录放在一张卡片上。
  const c = SEARCH.card;
  ctx.save();
  rrect(ctx, -cw / 2, -ch / 2, cw, ch, 6);
  ctx.fillStyle = '#F7F5F0';
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  const pad = 30;
  const x = -cw / 2 + pad;
  let y = -ch / 2 + pad;
  text(ctx, c.journal, x, y + 30, { size: 34, family: SERIF, weight: 700, color: '#17151b' });
  text(ctx, c.kind, cw / 2 - pad, y + 28, { size: 17, family: MONO, weight: 500, color: '#6a6572', align: 'right', ls: 1.5 });
  y += 52;
  ctx.fillStyle = PAL.purple;
  ctx.fillRect(x, y, cw - pad * 2, 3);
  y += 20;
  const lines = wrap(ctx, c.title, cw - pad * 2, { size: 22, family: SERIF, weight: 700 });
  lines.slice(0, 3).forEach((ln, i) => text(ctx, ln, x, y + 22 + i * 30, { size: 22, family: SERIF, weight: 700, color: '#221f28' }));
  y += lines.slice(0, 3).length * 30 + 14;
  const fh = ch / 2 - pad - 34 - y;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, cw - pad * 2, fh);
  const fig = env.img[c.img];
  if (fig) contain(ctx, fig, x + 6, y + 6, cw - pad * 2 - 12, fh - 12);
  text(ctx, c.doi, x, ch / 2 - pad + 4, { size: 16, family: MONO, weight: 500, color: '#6a6572', ls: 1 });
  text(ctx, c.note, cw / 2 - pad, ch / 2 - pad + 4, { size: 16, family: SANS, weight: 500, color: '#6a6572', align: 'right' });
  ctx.restore();
  return { figCy: y + fh / 2 };
}

export function drawSearch(ctx, f, env) {
  const S = 272;
  const win = SEARCH.win;
  night(ctx, { color: '#0F0F14' });

  // 推进：313 帧后朝卡片中心推近。
  const push = tw(f, SEARCH.pushAt, 321, ease.inCubic);
  const landX = 1085;
  const landY = 560;
  const sc = lerp(1, 5.2, push);
  const shakeX = kick(f, SEARCH.dropAt, 11, 6, 1);
  const shakeY = kick(f, SEARCH.dropAt, -15, 6, 0.9);

  ctx.save();
  ctx.translate(W / 2 + shakeX, H / 2 + shakeY);
  ctx.scale(sc, sc);
  ctx.translate(-lerp(W / 2, landX, push), -lerp(H / 2, landY, push));

  windowChrome(ctx, win, SEARCH.crumb);

  // 标题框。
  const bx = win.x + 46;
  const by = win.y + 96;
  ctx.save();
  ctx.strokeStyle = hexA(PAL.purple3, 0.9);
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, 830, 116);
  ctx.fillStyle = hexA(PAL.purple, 0.16);
  ctx.fillRect(bx, by, 830, 116);
  ctx.fillStyle = PAL.purple3;
  ctx.fillRect(bx + 26, by + 30, 56, 56);
  ctx.fillStyle = '#2a1d30';
  ctx.fillRect(bx + 40, by + 44, 28, 28);
  ctx.restore();
  text(ctx, SEARCH.title, bx + 112, by + 60, { size: 46, family: SANS, weight: 700, color: '#F4F1EA', baseline: 'middle' });
  text(ctx, SEARCH.titleEn, bx + 370, by + 62, { size: 20, family: MONO, weight: 500, color: '#A9A4B4', baseline: 'middle', ls: 3 });

  // 查询词：逐字敲入。
  const q = SEARCH.query;
  const typed = Math.floor(clamp((f - (S + 2)) / SEARCH.typeFrames) * q.length + 0.001);
  const qy = by + 196;
  text(ctx, '›', bx + 8, qy, { size: 44, family: SANS, weight: 700, color: '#F4F1EA' });
  const kw = text(ctx, '检索  ', bx + 44, qy, { size: 44, family: SANS, weight: 700, color: '#F4F1EA' });
  const tw_ = text(ctx, q.slice(0, typed), bx + 44 + kw, qy, { size: 44, family: SANS, weight: 700, color: '#F4F1EA' });
  if (typed < q.length || Math.floor(f / 4) % 2 === 0) {
    if (f < SEARCH.rowAt[0] + 2) {
      ctx.fillStyle = '#F4F1EA';
      ctx.fillRect(bx + 44 + kw + tw_ + 6, qy - 40, 14, 48);
    }
  }

  // 结果行。
  SEARCH.rows.forEach((r, i) => {
    const at = SEARCH.rowAt[i];
    const a = tw(f, at, at + 3);
    if (a <= 0) return;
    const y = qy + 98 + i * 84;
    const slide = (1 - a) * 18;
    text(ctx, r.k, bx + 8 + slide, y, { size: 26, family: SANS, weight: 400, color: hexA('#A9A4B4', a) });
    text(ctx, r.v, bx + 216 + slide, y, { size: 44, family: SANS, weight: 700, color: r.hi ? hexA('#9FE0A8', a) : hexA('#F4F1EA', a) });
  });

  // 右侧实物图。
  const ia = tw(f, SEARCH.imgAt, SEARCH.imgAt + 4);
  if (ia > 0) {
    const ix = 1117;
    const iy = 247;
    const iw = 589;
    const ih = 495;
    ctx.save();
    ctx.globalAlpha = ia;
    ctx.beginPath();
    ctx.rect(ix, iy + (1 - ia) * 30, iw, ih);
    ctx.clip();
    if (SEARCH.imgFit === 'contain') {
      // 整幅原图，不裁切。
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(ix, iy + (1 - ia) * 30, iw, ih);
      contain(ctx, env.img[SEARCH.img], ix + 12, iy + (1 - ia) * 30 + 12, iw - 24, ih - 24);
    } else {
      cover(ctx, env.img[SEARCH.img], ix, iy + (1 - ia) * 30, iw, ih, { fx: SEARCH.imgFx ?? 0.5, fy: SEARCH.imgFy ?? 0.5, zoom: 1.04 });
    }
    ctx.restore();
    text(ctx, SEARCH.caption, ix, iy + ih + 38, { size: 18, family: MONO, weight: 500, color: hexA('#A9A4B4', ia), ls: 3 });
  }

  // RECORD FOUND
  const fa = tw(f, SEARCH.foundAt, SEARCH.foundAt + 3);
  if (fa > 0) {
    const fy = win.y + win.h - 88;
    ctx.fillStyle = hexA('#7FD08C', fa);
    ctx.beginPath();
    ctx.arc(bx + 14, fy, 6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, SEARCH.found, bx + 36, fy + 1, { size: 20, family: MONO, weight: 500, color: hexA('#7FD08C', fa), baseline: 'middle', ls: 3 });
  }

  // 论文首图卡：从右上斜甩入，306 帧触地，短震回弹后压住。
  const d0 = SEARCH.dropAt - 6;
  if (f >= d0) {
    const t = prog(f, d0, SEARCH.dropAt);
    const e = ease.inQuad(t);
    const settle = tw(f, SEARCH.dropAt, SEARCH.dropAt + 6, ease.outCubic);
    const cx = lerp(2100, landX, e);
    const cy = lerp(-760, landY, e) + kick(f, SEARCH.dropAt, -14, 6, 1);
    const rot = lerp(0.42, -0.085, e) + (1 - settle) * 0.03 * (f >= SEARCH.dropAt ? 1 : 0);
    const s = lerp(1.5, 1, e) * (1 + 0.04 * (f >= SEARCH.dropAt ? 1 - settle : 0));
    // 压暗界面，托出卡片。
    ctx.save();
    ctx.globalAlpha = 0.45 * clamp(e + push);
    ctx.fillStyle = '#0B0B10';
    ctx.fillRect(win.x - 400, win.y - 400, win.w + 800, win.h + 800);
    ctx.restore();
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.scale(s, s);
    evidenceCard(ctx, env, 760, 700);
    ctx.restore();
  }
  ctx.restore();

  // 推到卡片中央后压黑，下一帧只剩星图中央的一个亮点。
  wash(ctx, '#0F0F14', tw(f, 315, 320, ease.inQuad));
}
