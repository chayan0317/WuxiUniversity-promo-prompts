// 导出单帧或拼版，用于逐帧复核。
//   node scripts/still.mjs 306 313 320            → output/tmp/f0306.png …
//   node scripts/still.mjs --sheet a.jpg --cols 4 83,86,90,94
//   node scripts/still.mjs --sheet a.jpg --range 0:83:6
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createEnv, createCanvas, ROOT } from './env.mjs';
import { drawFrame } from '../src/film.js';
import { W, H, FPS } from '../src/lib.js';

const args = process.argv.slice(2);
let sheet = null;
let cols = 4;
let cellW = 480;
const frames = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--sheet') sheet = args[++i];
  else if (a === '--cols') cols = +args[++i];
  else if (a === '--cell') cellW = +args[++i];
  else if (a === '--range') {
    const [s, e, st = 1] = args[++i].split(':').map(Number);
    for (let f = s; f < e; f += st) frames.push(f);
  } else for (const p of a.split(',')) if (p !== '') frames.push(+p);
}

const env = await createEnv();
const canvas = createCanvas(W, H);
const ctx = canvas.getContext('2d');
const outDir = path.join(ROOT, 'output/tmp');
await mkdir(outDir, { recursive: true });

if (sheet) {
  const cellH = Math.round((cellW * H) / W);
  const rows = Math.ceil(frames.length / cols);
  const sc = createCanvas(cols * cellW, rows * cellH);
  const sx = sc.getContext('2d');
  frames.forEach((f, i) => {
    drawFrame(ctx, f, env);
    const x = (i % cols) * cellW;
    const y = Math.floor(i / cols) * cellH;
    sx.drawImage(canvas, x, y, cellW, cellH);
    sx.fillStyle = 'rgba(0,0,0,0.75)';
    sx.fillRect(x, y, 86, 18);
    sx.fillStyle = '#ff0';
    sx.font = '13px monospace';
    sx.fillText(`${f}  ${(f / FPS).toFixed(2)}s`, x + 4, y + 13);
  });
  const p = path.isAbsolute(sheet) ? sheet : path.join(outDir, sheet);
  await writeFile(p, sc.toBuffer('image/jpeg', 86));
  console.log(p);
} else {
  for (const f of frames) {
    drawFrame(ctx, f, env);
    const p = path.join(outDir, `f${String(f).padStart(4, '0')}.png`);
    await writeFile(p, canvas.toBuffer('image/png'));
    console.log(p);
  }
}
