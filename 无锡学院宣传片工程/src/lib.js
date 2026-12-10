// 通用工具：缓动、节拍、取景、文字与纸面质感。
// 这里的函数只依赖 CanvasRenderingContext2D，浏览器预览与 Node 逐帧输出共用。

export const W = 1920;
export const H = 1080;
export const FPS = 30;

export const SERIF = '"WX Serif", "Noto Serif SC", "Songti SC", serif';
export const SANS = '"WX Sans", "Noto Sans SC", "PingFang SC", sans-serif';
export const MONO = '"WX Mono", "JetBrains Mono", monospace';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const mix = lerp;

// 帧区间 [a, b] 上的线性进度，区间外钳制。
export const prog = (f, a, b) => (b === a ? (f >= a ? 1 : 0) : clamp((f - a) / (b - a)));

export const ease = {
  lin: (t) => t,
  inQuad: (t) => t * t,
  outQuad: (t) => 1 - (1 - t) * (1 - t),
  inCubic: (t) => t * t * t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outQuart: (t) => 1 - Math.pow(1 - t, 4),
  inQuart: (t) => t * t * t * t,
  outExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inExpo: (t) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)),
  inOutQuad: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  // 略过冲再回稳，用于“落下、锁定、移一档”。
  outBack: (t, s = 1.70158) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
  inBack: (t, s = 1.70158) => (s + 1) * t * t * t - s * t * t,
};

// 带缓动的区间进度。
export const tw = (f, a, b, fn = ease.outCubic) => fn(prog(f, a, b));

// 鼓点后的短震：在 f0 帧达到最大位移，随后衰减。
export function kick(f, f0, amp = 10, dur = 8, freq = 0.9) {
  const t = f - f0;
  if (t < 0 || t > dur) return 0;
  const k = 1 - t / dur;
  return amp * k * k * Math.cos(t * freq * Math.PI);
}

// 鼓点亮度脉冲：f0 帧最亮，随后回落。
export function pulse(f, f0, dur = 8) {
  const t = f - f0;
  if (t < 0 || t > dur) return 0;
  const k = 1 - t / dur;
  return k * k;
}

// 可复现的随机数。
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hexA(hex, a) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export function mixHex(h1, h2, t) {
  const p = (h) => {
    const n = parseInt(h.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const a = p(h1);
  const b = p(h2);
  const c = a.map((v, i) => Math.round(lerp(v, b[i], t)));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}

export function font(ctx, size, family = SANS, weight = 400) {
  ctx.font = `${weight} ${size}px ${family}`;
}

// 绘制一行文字；letterSpacing 以像素计。返回宽度。
export function text(ctx, str, x, y, opt = {}) {
  const { size = 32, family = SANS, weight = 400, color = '#fff', align = 'left', baseline = 'alphabetic', ls = 0, alpha = 1 } = opt;
  ctx.save();
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${ls}px`;
  if (alpha !== 1) ctx.globalAlpha *= alpha;
  ctx.fillText(str, x, y);
  const w = ctx.measureText(str).width;
  ctx.restore();
  return w;
}

export function measure(ctx, str, opt = {}) {
  const { size = 32, family = SANS, weight = 400, ls = 0 } = opt;
  ctx.save();
  ctx.font = `${weight} ${size}px ${family}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${ls}px`;
  const w = ctx.measureText(str).width;
  ctx.restore();
  return w;
}

export function rrect(ctx, x, y, w, h, r = 8) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else {
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}

// 按“cover”方式把图片铺进矩形。fx、fy 为取景焦点（0–1），zoom ≥ 1 为推近。
export function cover(ctx, img, x, y, w, h, opt = {}) {
  if (!img) {
    ctx.save();
    ctx.fillStyle = '#3a3542';
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    return;
  }
  const { fx = 0.5, fy = 0.5, zoom = 1, dx = 0, dy = 0 } = opt;
  const iw = img.width;
  const ih = img.height;
  const s = Math.max(w / iw, h / ih) * zoom;
  const sw = w / s;
  const sh = h / s;
  const sx = clamp(iw * fx - sw / 2 - dx / s, 0, iw - sw);
  const sy = clamp(ih * fy - sh / 2 - dy / s, 0, ih - sh);
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

// 把图片完整放进矩形（contain），返回实际绘制矩形。
export function contain(ctx, img, x, y, w, h) {
  if (!img) return { x, y, w, h };
  const s = Math.min(w / img.width, h / img.height);
  const dw = img.width * s;
  const dh = img.height * s;
  const dx = x + (w - dw) / 2;
  const dy = y + (h - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
  return { x: dx, y: dy, w: dw, h: dh };
}

// 以高度为准绘制标识，cx、cy 为中心。
export function logo(ctx, img, cx, cy, h, alpha = 1, rot = 0) {
  if (!img) return 0;
  const w = (img.width / img.height) * h;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  if (rot) ctx.rotate(rot);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
  return w;
}

export const PAL = {
  paper: '#ECE8DF',
  paperHi: '#F3F0E9',
  ink: '#1C1A21',
  night: '#101016',
  panel: '#1B1A22',
  panel2: '#24222C',
  line: '#34313D',
  purple: '#6F2B75', // 标准色 R111 G43 B117
  purple2: '#954E99', // 辅助色 R149 G78 B153
  purple3: '#A863A5', // 辅助色 R168 G99 B165
  purple4: '#C38FBE', // 辅助色 R195 G143 B190
  lilac: '#DCC3DD',
  green: '#7F9E4F', // 辅助色 R127 G158 B78
  greenHi: '#A9C97A',
  gold: '#FDD469', // 色阶黄
  gold2: '#E4C236', // 辅助色 R228 G194 B54
  gray: '#8B8792',
  grayLt: '#B8B4BD',
};

// 纸面：米白底、细颗粒与暗角。颗粒纹理缓存在 env 上。
export function paper(ctx, env, opt = {}) {
  const { color = PAL.paper, grain = 0.5, vignette = 0.22 } = opt;
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
  if (grain > 0) {
    const tile = grainTile(env);
    ctx.globalAlpha = grain;
    ctx.fillStyle = ctx.createPattern(tile, 'repeat');
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
  if (vignette > 0) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05);
    g.addColorStop(0, 'rgba(60,50,40,0)');
    g.addColorStop(1, `rgba(60,50,40,${vignette})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

function grainTile(env) {
  if (env._grain) return env._grain;
  const n = 256;
  const c = env.createCanvas(n, n);
  const x = c.getContext('2d');
  const r = rng(20261207);
  const id = x.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const v = r();
    const dark = v < 0.5;
    id.data[i * 4] = dark ? 70 : 255;
    id.data[i * 4 + 1] = dark ? 60 : 255;
    id.data[i * 4 + 2] = dark ? 50 : 255;
    id.data[i * 4 + 3] = Math.floor(Math.abs(v - 0.5) * 2 * 26);
  }
  x.putImageData(id, 0, 0);
  env._grain = c;
  return c;
}

// 夜色底：近黑带一点紫，四角略暗，可叠星点。
export function night(ctx, opt = {}) {
  const { color = PAL.night, glow = 0 } = opt;
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
  if (glow > 0) {
    const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, H * 0.9);
    g.addColorStop(0, hexA(PAL.purple, 0.22 * glow));
    g.addColorStop(1, hexA(PAL.purple, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

// 稀疏的背景星尘，位置固定。
export function dust(ctx, seed = 7, count = 90, alpha = 0.5) {
  const r = rng(seed);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = r() * W;
    const y = r() * H;
    const s = 0.6 + r() * 1.4;
    ctx.globalAlpha = alpha * (0.25 + r() * 0.75);
    ctx.fillStyle = '#cfc6dc';
    ctx.fillRect(x, y, s, s);
  }
  ctx.restore();
}

// 多枚光标之一：箭头加小标签。
export function cursor(ctx, x, y, color, label, opt = {}) {
  const { alpha = 1, scale = 1, labelDx = 14, labelDy = 20 } = opt;
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 21);
  ctx.lineTo(5.6, 16);
  ctx.lineTo(9.4, 24.5);
  ctx.lineTo(12.6, 23);
  ctx.lineTo(8.9, 14.8);
  ctx.lineTo(16, 14.8);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(16,16,22,0.85)';
  ctx.stroke();
  if (label) {
    ctx.font = `500 13px ${MONO}`;
    const tw_ = ctx.measureText(label).width;
    rrect(ctx, labelDx, labelDy, tw_ + 16, 22, 4);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.fillStyle = '#17151c';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, labelDx + 8, labelDy + 11.5);
  }
  ctx.restore();
}

// 光标从起点走到终点，带一点弧线。
export function cursorPath(p0, p1, t, bend = 0.18) {
  const mx = (p0[0] + p1[0]) / 2 - (p1[1] - p0[1]) * bend;
  const my = (p0[1] + p1[1]) / 2 + (p1[0] - p0[0]) * bend;
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * mx + t * t * p1[0], u * u * p0[1] + 2 * u * t * my + t * t * p1[1]];
}

// 整体镜头变换：以 (cx, cy) 为中心缩放并平移。
export function camera(ctx, scale, cx = W / 2, cy = H / 2, dx = 0, dy = 0, rot = 0) {
  ctx.translate(W / 2 + dx, H / 2 + dy);
  if (rot) ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.translate(-cx, -cy);
}

// 白闪 / 压暗遮罩。
export function wash(ctx, color, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// 按字数自动换行，返回行数组。
export function wrap(ctx, str, maxW, opt = {}) {
  const { size = 32, family = SANS, weight = 400, ls = 0 } = opt;
  ctx.save();
  ctx.font = `${weight} ${size}px ${family}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${ls}px`;
  const out = [];
  let line = '';
  // 西文按词折行，中文按字折行。
  for (const tok of str.match(/[A-Za-z0-9\-.,:;()'’%/]+\s*|[\s\S]/g) ?? []) {
    if (ctx.measureText((line + tok).trimEnd()).width > maxW && line) {
      out.push(line.trimEnd());
      line = tok;
    } else line += tok;
  }
  if (line.trim()) out.push(line.trimEnd());
  ctx.restore();
  return out;
}
