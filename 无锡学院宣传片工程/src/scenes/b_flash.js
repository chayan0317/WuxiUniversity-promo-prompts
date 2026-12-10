// 83–143 帧　校名十六闪：十六张版面换句子、换字体、换底色，“无锡学院”四字锁在同一位置。
import { W, H, SERIF, SANS, MONO, PAL, paper, text, measure, hexA, clamp, lerp, tw, ease, rng } from '../lib.js';

const AX = 612; // 校名起笔位置
const BY = 512; // 校名基线

const THEMES = {
  paper: { bg: PAL.paper, ink: '#1f1c24', sub: '#2b2830', rule: 'rgba(40,34,48,0.34)', band: hexA(PAL.purple3, 0.42), line: '#5d8f56', grain: true },
  light: { bg: '#F1EFEA', ink: '#211e27', sub: '#2f2c36', rule: 'rgba(40,34,48,0.3)', band: hexA(PAL.purple3, 0.42), line: '#5d8f56', grain: true },
  mist: { bg: '#D9DCE2', ink: '#1f1c24', sub: '#2b2830', rule: 'rgba(40,34,48,0.3)', band: hexA(PAL.purple3, 0.45), line: '#4f8a63', grain: false },
  dark: { bg: '#1B1A22', ink: '#F4F1EA', sub: '#EDE9E0', rule: 'rgba(255,255,255,0.2)', band: hexA(PAL.purple3, 0.55), line: '#8fc79a', grain: false },
  navy: { bg: '#1D2230', ink: '#E9ECF5', sub: '#C9CEDD', rule: 'rgba(255,255,255,0.18)', band: hexA(PAL.purple3, 0.6), line: '#8fc79a', grain: false },
  teal: { bg: '#1E2B38', ink: '#F2F5F7', sub: '#E3E8EC', rule: 'rgba(255,255,255,0.2)', band: hexA(PAL.purple3, 0.6), line: '#8fc79a', grain: false },
};

function stripes(ctx, x, y, n, maxW, color, seed) {
  const r = rng(seed);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const w = maxW * (0.45 + r() * 0.55);
    ctx.moveTo(x, y + i * 13);
    ctx.lineTo(x + w, y + i * 13);
  }
  ctx.stroke();
  ctx.restore();
}

// 底部的绿色波形线：微颤，中段有一处抬升。
export function seismo(ctx, f, color, yBase = 992, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let x = -10; x <= W + 10; x += 10) {
    const p = x + f * 9;
    const n = Math.sin(p * 0.017) * 3.4 + Math.sin(p * 0.043 + 1.7) * 2.2;
    const step = clamp((x - (880 + Math.sin(f * 0.21) * 6)) / 46) * 24;
    const y = yBase + n - step;
    if (x === -10) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawLayout(ctx, env, fl, f, k) {
  const th = THEMES[fl.theme];
  if (th.grain) paper(ctx, env, { color: th.bg, vignette: 0.1 });
  else {
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);
    // 深色版面的细横纹。
    ctx.save();
    ctx.globalAlpha = fl.theme === 'mist' ? 0.05 : 0.07;
    ctx.fillStyle = fl.theme === 'mist' ? '#000' : '#fff';
    for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 1);
    ctx.restore();
  }

  const fam = fl.face === 'serif' ? SERIF : SANS;
  const weight = fl.face === 'serif' ? 700 : 700;
  const size = fl.size ?? 112;
  const headColor = fl.color === 'gold' ? PAL.gold : th.ink;
  const o = { size, family: fam, weight, color: headColor };
  // 主句上方另起一行时，小标与装饰线整体上移。
  const aboveSize = fl.aboveSize ?? Math.round(size * 0.6);
  const up = fl.above ? aboveSize + 40 : 0;

  // 左侧灰线块与正文下方的短线，像被虚化的周边文字。
  stripes(ctx, 74, BY - 150, 13, 230, th.rule, 11 + k * 7);
  stripes(ctx, AX + 20 + (k % 3) * 60, BY + 250, 3, 420, th.rule, 5 + k * 3);

  // 版式装饰。
  if (fl.deco === 'frame') {
    ctx.save();
    ctx.strokeStyle = th.rule;
    ctx.lineWidth = 2;
    ctx.strokeRect(AX - 160, BY - 380, 1360, 760);
    ctx.restore();
  }
  if (fl.deco === 'rule' || fl.deco === 'frame') {
    ctx.save();
    ctx.strokeStyle = th.rule;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(AX - 10, BY - 222 - up);
    ctx.lineTo(AX + 1020, BY - 222 - up);
    ctx.stroke();
    ctx.restore();
  }
  if (fl.deco === 'redbar') {
    ctx.save();
    ctx.fillStyle = '#B03A44';
    ctx.fillRect(AX - 2, BY - 205 - up, 1040, 62);
    ctx.restore();
    text(ctx, fl.label, AX + 18, BY - 163 - up, { size: 32, family: SANS, weight: 700, color: '#fff', ls: 1 });
  }
  if (fl.deco === 'dot') {
    ctx.save();
    ctx.fillStyle = PAL.purple3;
    ctx.beginPath();
    ctx.arc(AX + 12, BY - 168 - up, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 出处小标：媒体、文号与日期。
  if (fl.label && fl.deco !== 'redbar') {
    const mono = fl.labelMono;
    text(ctx, fl.label, AX + (fl.deco === 'dot' ? 44 : 0), BY - 160 - up, {
      size: mono ? 24 : 28,
      family: mono ? MONO : SANS,
      weight: 500,
      color: fl.color === 'gold' ? PAL.gold : hexA(th.grain || fl.theme === 'mist' ? '#3a3540' : '#ffffff', 0.78),
      ls: mono ? 3 : 1.5,
    });
  }

  // 主句：校名从 AX 起笔，前缀向左排开，后缀紧随其后。
  const nameW = measure(ctx, '无锡学院', o);
  if (fl.band !== false && fl.color !== 'gold') {
    ctx.save();
    ctx.fillStyle = th.band;
    ctx.fillRect(AX - 4, BY - size * 0.2, nameW + 8, size * 0.3);
    ctx.restore();
  }
  if (fl.pre) text(ctx, fl.pre, AX, BY, { ...o, align: 'right' });
  if (fl.above) {
    const preW = fl.pre ? measure(ctx, fl.pre, o) : 0;
    text(ctx, fl.above, AX - preW, BY - size * 1.12, { ...o, size: aboveSize, color: fl.color === 'gold' ? PAL.gold : th.sub });
  }
  text(ctx, '无锡学院', AX, BY, o);
  if (fl.post) text(ctx, fl.post, AX + nameW, BY, o);

  // 副句。
  if (fl.sub) {
    const subSize = fl.subSize ?? 52;
    const lines = Array.isArray(fl.sub) ? fl.sub : [fl.sub];
    lines.forEach((ln, i) => {
      text(ctx, ln, AX + (fl.subDx ?? 0), BY + 96 + i * (subSize + 20), {
        size: subSize,
        family: fl.subMono ? MONO : fam,
        weight: fl.subMono ? 500 : fl.face === 'serif' ? 700 : 500,
        color: fl.color === 'gold' ? PAL.gold : th.sub,
        ls: fl.subMono ? 2 : 0,
      });
    });
  }

  seismo(ctx, f, th.line);
}

export function drawFlash(ctx, f, env, FLASHES, END) {
  let k = 0;
  for (let i = 0; i < FLASHES.length; i++) if (f >= FLASHES[i].at) k = i;
  const fl = FLASHES[k];
  const last = k === FLASHES.length - 1;

  // 最后一闪：整张版面向下滑走，露出上方的夜色。
  const slide = last ? tw(f, END - 3, END, ease.inCubic) * H * 0.62 : 0;
  ctx.save();
  if (slide > 0) {
    ctx.fillStyle = '#1B1A22';
    ctx.fillRect(0, 0, W, H);
    ctx.translate(0, slide);
  }
  // 每一闪落下时有 1 帧的轻微放大。
  const pop = f === fl.at ? 1.012 : 1;
  ctx.translate(W / 2, H / 2);
  ctx.scale(pop, pop);
  ctx.translate(-W / 2, -H / 2);
  drawLayout(ctx, env, fl, f, k);
  ctx.restore();

  // 末尾绿线向上冲出。
  const beam = tw(f, END - 6, END - 2, ease.inQuad);
  if (beam > 0) {
    const top = lerp(968, -20, beam);
    const x = W / 2;
    ctx.save();
    const g = ctx.createLinearGradient(x - 26, 0, x + 26, 0);
    g.addColorStop(0, 'rgba(120,230,170,0)');
    g.addColorStop(0.5, 'rgba(120,230,170,0.55)');
    g.addColorStop(1, 'rgba(120,230,170,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 26, top, 52, H - top);
    ctx.fillStyle = `rgba(214,255,232,${0.6 + 0.4 * beam})`;
    ctx.fillRect(x - 4 - 3 * beam, top, 8 + 6 * beam, H - top);
    ctx.restore();
  }
}
