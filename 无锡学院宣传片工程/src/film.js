// 成片的唯一绘制入口：drawFrame(ctx, frame, env)。
// 浏览器预览（index.html）与逐帧输出（scripts/render.mjs）调用的是同一个函数。
// 本文件同时保存“校名十六闪”的文案与起始帧。

import { W, H } from './lib.js';
import { SCENES, TOTAL } from './content.js';
import { drawOpening } from './scenes/a_opening.js';
import { drawFlash } from './scenes/b_flash.js';
import { drawReveal, drawFour } from './scenes/c_reveal.js';
import { drawBrand } from './scenes/d_brand.js';
import { drawSearch } from './scenes/e_search.js';
import { drawStars } from './scenes/f_stars.js';
import { drawPages } from './scenes/g_pages.js';
import { drawMatrix } from './scenes/h_matrix.js';
import { drawDots } from './scenes/i_dots.js';
import { drawHistory, drawBoard } from './scenes/j_history.js';
import { drawClimax, drawSign } from './scenes/k_climax.js';
import { drawMotto, drawEnding } from './scenes/l_motto.js';

// ── 校名十六闪 ──────────────────────────────────────────
// 十六句都是原文：媒体标题、公函与章程的原句或其连续片段，逐条出处见 assets/credits.json。
// at：起始帧。校名“无锡学院”固定从同一位置起笔；pre / post 是同一行里校名前后的字，
// above 是主句上方的一行，sub 是下方的一行，label 是出处（媒体、文号、日期）。
// 断行只拆行，不增删原文的字。
export const FLASHES = [
  { at: 83, theme: 'paper', face: 'serif', deco: 'rule', label: '光明日报 · 2023.02.15 · 08 版', post: '：', sub: '构筑产教融合新高地', subSize: 80 },
  { at: 86, theme: 'dark', face: 'sans', color: 'gold', size: 96, label: '科技日报 · 2026.07.02', post: '：产教融合培养', sub: '车联网应用型人才', subSize: 68 },
  { at: 90, theme: 'paper', face: 'serif', deco: 'rule', label: '教育部 · 教发函〔2021〕12 号', above: '同意南京信息工程大学滨江学院', pre: '转设为' },
  { at: 94, theme: 'navy', face: 'sans', size: 88, label: '环境科学与工程学院 · 2026.10.09', post: '环境科学与工程学院', sub: '为第一单位', subSize: 68 },
  { at: 98, theme: 'dark', face: 'serif', deco: 'rule', label: '无锡日报 · 2026.05.15', post: '“十四五”', sub: '交出高质量发展答卷', subSize: 76 },
  { at: 101, theme: 'light', face: 'sans', size: 96, deco: 'rule', label: '《无锡学院章程》第二条', pre: '学校全称为“', post: '”，', sub: '英译为Wuxi University', subSize: 64 },
  { at: 105, theme: 'dark', face: 'sans', color: 'gold', size: 88, label: '官网 · 媒体聚焦 · 2026.09.18', pre: '转设五周年，', post: '与城市同频跃迁' },
  { at: 109, theme: 'paper', face: 'serif', deco: 'frame', label: '工信部中小企业发展促进中心 · 中小企函〔2023〕34 号', post: '：', sub: '你校申报“专精特新产业学院”来函收悉。', subSize: 54 },
  { at: 113, theme: 'paper', face: 'serif', deco: 'frame', label: '教育部 · 教发函〔2021〕12 号', post: '系独立设置的', sub: '本科层次公办普通高等学校', subSize: 68 },
  { at: 116, theme: 'teal', face: 'sans', size: 88, deco: 'dot', label: '新华日报 · 2023.10.18 · 11 版', post: '：深化校地校企合作', sub: '谱写产教融合新篇章', subSize: 68 },
  { at: 120, theme: 'mist', face: 'sans', size: 76, label: '官网 · 媒体聚焦 · 2023.08.12', post: '集成电路科学与工程学院', sub: '正式揭牌', subSize: 76 },
  { at: 124, theme: 'paper', face: 'serif', deco: 'rule', label: '现代快报 · 2022.06.28', above: '国家大学科技园', aboveSize: 84, pre: '“落户”' },
  { at: 128, theme: 'light', face: 'sans', size: 92, deco: 'redbar', label: '江苏省教育厅 · 2025.12.29', post: '深化“双高协同”', sub: '赋能区域产业创新发展', subSize: 68 },
  { at: 131, theme: 'light', face: 'sans', size: 80, deco: 'dot', label: '无锡市教育局 · 2026.10.12', post: '：学校首次以第一单位', sub: '在Nature子刊上发表高水平研究论文', subSize: 56 },
  { at: 135, theme: 'paper', face: 'serif', size: 92, deco: 'rule', label: '无锡日报 · 2021.10.19', post: '迎来转设后首批新生' },
  { at: 139, theme: 'paper', face: 'serif', deco: 'rule', label: '光明日报 · 2026.10.23', post: '：', sub: '人才培养扎根产业沃土', subSize: 80 },
];

const byId = Object.fromEntries(SCENES.map((s) => [s.id, s]));

export function sceneAt(f) {
  for (const s of SCENES) if (f >= s.start && f < s.end) return s;
  return SCENES[SCENES.length - 1];
}

// 标准色一镜的末帧在检索页上放大、淡出 4 帧，把两镜缝起来。
function brandDissolve(ctx, f, env) {
  const start = byId.search.start;
  const n = 4;
  if (f >= start + n) return;
  if (!env._brandLast) {
    const c = env.createCanvas(W, H);
    drawBrand(c.getContext('2d'), start - 1, env);
    env._brandLast = c;
  }
  const k = (f - start + 1) / (n + 1);
  const sc = 1 + 1.5 * k * k;
  ctx.save();
  ctx.globalAlpha = 1 - Math.pow(k, 1.5);
  ctx.translate(W / 2, H / 2);
  ctx.scale(sc, sc);
  ctx.drawImage(env._brandLast, -W / 2, -H / 2, W, H);
  ctx.restore();
}

export function drawFrame(ctx, frame, env) {
  const f = Math.max(0, Math.min(TOTAL - 1, Math.floor(frame)));
  const s = sceneAt(f);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.filter = 'none';
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  switch (s.id) {
    case 'opening':
      drawOpening(ctx, f, env);
      break;
    case 'flash':
      drawFlash(ctx, f, env, FLASHES, byId.flash.end);
      break;
    case 'reveal':
      drawReveal(ctx, f, env);
      break;
    case 'four':
      drawFour(ctx, f, env);
      break;
    case 'brand':
      drawBrand(ctx, f, env);
      break;
    case 'search':
      drawSearch(ctx, f, env);
      brandDissolve(ctx, f, env);
      break;
    case 'stars':
      drawStars(ctx, f, env);
      break;
    case 'paper':
    case 'project':
      drawPages(ctx, f, env);
      break;
    case 'matrix':
      drawMatrix(ctx, f, env);
      break;
    case 'dots':
      drawDots(ctx, f, env);
      break;
    case 'history':
      drawHistory(ctx, f, env);
      break;
    case 'board':
      drawBoard(ctx, f, env);
      break;
    case 'climax':
      drawClimax(ctx, f, env);
      break;
    case 'sign':
      drawSign(ctx, f, env);
      break;
    case 'motto':
      drawMotto(ctx, f, env);
      break;
    case 'ending':
      drawEnding(ctx, f, env);
      break;
    default:
      break;
  }
  ctx.restore();
}
