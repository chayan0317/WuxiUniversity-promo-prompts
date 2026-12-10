// 503–561 帧　科研矩阵：工程页缩成第一块卡，拉出四宫格，再扩到全景，末尾退成点阵。
import { W, H, SERIF, SANS, MONO, PAL, text, hexA, clamp, lerp, tw, ease, prog, cover, night, paper, rrect, rng } from '../lib.js';
import { MATRIX } from '../content.js';
import { drawPaperPage, drawProjectPage } from './g_pages.js';
import { dotGrid } from './i_dots.js';

const TW = 960;
const TH = 540;

function makeTile(env, draw) {
  const c = env.createCanvas(TW, TH);
  const x = c.getContext('2d');
  x.scale(TW / W, TH / H);
  draw(x);
  return c;
}

// 深色题卡：一句话加一幅示意线图。
function titleCard(x, card) {
  x.fillStyle = card.bg ?? '#15161D';
  x.fillRect(0, 0, W, H);
  const r = rng(card.seed ?? 3);
  x.save();
  for (let i = 0; i < 70; i++) {
    x.globalAlpha = 0.2 + r() * 0.5;
    x.fillStyle = '#cfc6dc';
    x.fillRect(r() * W, r() * H, 3, 3);
  }
  x.restore();
  // 示意图形：同心环或弧线。
  x.save();
  x.strokeStyle = hexA(card.tint ?? PAL.purple4, 0.9);
  x.lineWidth = 5;
  if (card.art === 'rings') {
    for (let i = 0; i < 4; i++) {
      x.globalAlpha = 0.9 - i * 0.2;
      x.beginPath();
      x.ellipse(1340, 430, 150 + i * 120, 62 + i * 50, -0.25, 0, Math.PI * 2);
      x.stroke();
    }
    x.globalAlpha = 1;
    x.fillStyle = PAL.gold;
    x.beginPath();
    x.arc(1340, 430, 34, 0, Math.PI * 2);
    x.fill();
  } else if (card.art === 'grid') {
    for (let i = 0; i < 7; i++) {
      x.globalAlpha = 0.5;
      x.beginPath();
      x.moveTo(1000 + i * 120, 140);
      x.lineTo(880 + i * 120, 700);
      x.stroke();
      x.beginPath();
      x.moveTo(900, 170 + i * 82);
      x.lineTo(1820, 170 + i * 82);
      x.stroke();
    }
    x.globalAlpha = 1;
    x.fillStyle = card.tint ?? PAL.purple4;
    x.fillRect(1230, 370, 150, 110);
  } else {
    x.beginPath();
    x.moveTo(820, 760);
    x.bezierCurveTo(1100, 720, 1400, 520, 1780, 200);
    x.stroke();
    x.fillStyle = '#C97F5A';
    x.beginPath();
    x.arc(1500, 300, 190, 0, Math.PI * 2);
    x.fill();
  }
  x.restore();
  text(x, card.label, 130, 250, { size: 44, family: MONO, weight: 500, color: card.tint ?? PAL.gold, ls: 8 });
  text(x, card.title, 130, 760, { size: 150, family: SERIF, weight: 700, color: '#F7F4EE' });
  text(x, card.sub, 130, 880, { size: 62, family: SANS, weight: 500, color: '#D6D1DE' });
}

function photoTile(x, env, t) {
  cover(x, env.img[t.img], 0, 0, W, H, { fx: t.fx ?? 0.5, fy: t.fy ?? 0.5 });
  const g = x.createLinearGradient(0, H * 0.55, 0, H);
  g.addColorStop(0, 'rgba(12,10,16,0)');
  g.addColorStop(1, 'rgba(12,10,16,0.8)');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  text(x, t.label, 90, H - 110, { size: 104, family: SANS, weight: 700, color: '#FFFFFF' });
}

function tiles(env) {
  if (env._tiles) return env._tiles;
  const END = 100000;
  const special = {
    '0,0': makeTile(env, (x) => drawProjectPage(x, END, env, { withCursors: false })),
    '1,0': makeTile(env, (x) => drawPaperPage(x, END, env, { withCursors: false })),
  };
  MATRIX.cards.forEach((c) => {
    special[c.at] = makeTile(env, (x) => titleCard(x, c));
  });
  const photos = MATRIX.photos.map((p) => makeTile(env, (x) => photoTile(x, env, p)));
  env._tiles = { special, photos };
  return env._tiles;
}

export function drawMatrix(ctx, f, env) {
  const S = MATRIX.start;
  const { special, photos } = tiles(env);
  night(ctx, { color: '#0B0B10' });

  // 缩放分四级：先拉到九宫格，再随 531、546 帧两拍各退一级，最后退到全景；每级之间只留微漂。
  const pA = prog(f, S - 1, S + 24);
  const kA = 0.3 * ease.outCubic(pA) + 0.7 * ease.inOutQuad(pA);
  const kB = tw(f, S + 26, S + 32, ease.outCubic);
  const kC = tw(f, S + 40, S + 47, ease.outCubic);
  const kD = tw(f, S + 50, S + 58, ease.inOutQuad);
  const drift = 1 - 0.0016 * Math.max(0, f - (S + 24));
  const s = Math.pow(0.335, kA) * Math.pow(0.19 / 0.335, kB) * Math.pow(0.105 / 0.19, kC) * Math.pow(0.062 / 0.105, kD) * drift;

  const PX = W * 1.045;
  const PY = H * 1.07;
  // 镜头中心：从第一块卡的中心，移到四宫格中心，再略向右下漂。
  const k4 = kA;
  const kf = (kB + kC + kD) / 3;
  const cx = lerp(0, PX * 0.5, k4) + kf * PX * 1.5;
  const cy = lerp(0, PY * 0.5, k4) + kf * PY * 1.5;

  const halfW = W / 2 / s;
  const halfH = H / 2 / s;
  const i0 = Math.floor((cx - halfW) / PX - 0.5);
  const i1 = Math.ceil((cx + halfW) / PX + 0.5);
  const j0 = Math.floor((cy - halfH) / PY - 0.5);
  const j1 = Math.ceil((cy + halfH) / PY + 0.5);

  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(s, s);
  ctx.translate(-cx, -cy);
  ctx.imageSmoothingQuality = 'high';
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      // 特殊卡只在原位出现一次，其余位置按固定花色循环。
      const key = `${i},${j}`;
      let tile = special[key];
      if (!tile) {
        const n = photos.length + 4;
        const idx = (((i * 5 + j * 3) % n) + n) % n;
        if (idx < photos.length) tile = photos[idx];
        else tile = [special['0,0'], special['1,0'], special[MATRIX.cards[0].at], special[MATRIX.cards[1].at]][idx - photos.length];
      }
      // 外圈的卡随镜头拉远依次出现。
      const ring = Math.max(Math.abs(i - 0.5), Math.abs(j - 0.5));
      const appear = ring < 1 ? (i === 0 && j === 0 ? 1 : tw(f, S + 4 + (i + j) * 2, S + 12 + (i + j) * 2)) : clamp((1 / s - ring * 0.9) * 1.4);
      if (appear <= 0) continue;
      ctx.globalAlpha = appear;
      ctx.drawImage(tile, i * PX - W / 2, j * PY - H / 2, W, H);
    }
  }
  ctx.restore();

  // 末尾：卡片褪成纸面上的点阵。
  const out = tw(f, MATRIX.end - 6, MATRIX.end, ease.inOutQuad);
  if (out > 0) {
    ctx.save();
    ctx.globalAlpha = out;
    paper(ctx, env, { vignette: 0.1 });
    ctx.restore();
    dotGrid(ctx, MATRIX.end, clamp(out * 1.3 - 0.3));
  }
}
