// Node 端的绘制环境：注册字体、读入 assets/manifest.json 里的全部图片。
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const FONTS = [
  ['NotoSerifSC-Medium.otf', 'WX Serif'],
  ['NotoSerifSC-Bold.otf', 'WX Serif'],
  ['NotoSansSC-Regular.otf', 'WX Sans'],
  ['NotoSansSC-Medium.otf', 'WX Sans'],
  ['NotoSansSC-Bold.otf', 'WX Sans'],
  ['JetBrainsMono-Regular.ttf', 'WX Mono'],
  ['JetBrainsMono-Medium.ttf', 'WX Mono'],
  ['JetBrainsMono-Bold.ttf', 'WX Mono'],
];

export async function createEnv({ quiet = false } = {}) {
  for (const [file, family] of FONTS) {
    GlobalFonts.registerFromPath(path.join(ROOT, 'assets/fonts', file), family);
  }
  const manifest = JSON.parse(await readFile(path.join(ROOT, 'assets/manifest.json'), 'utf8'));
  const img = {};
  const missing = [];
  await Promise.all(
    Object.entries(manifest.images).map(async ([key, rel]) => {
      const p = path.join(ROOT, 'assets', rel);
      if (!existsSync(p)) {
        missing.push(`${key} → ${rel}`);
        return;
      }
      img[key] = await loadImage(p);
    }),
  );
  if (missing.length && !quiet) console.warn(`缺少图片 ${missing.length} 张：\n  ` + missing.join('\n  '));
  return { img, createCanvas: (w, h) => createCanvas(w, h), missing };
}

export { createCanvas };
