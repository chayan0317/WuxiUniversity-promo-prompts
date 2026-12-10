// 逐帧渲染并合成成片。
//   npm run render                 → output/无锡学院宣传片_1080p.mp4
//   npm run render -- --from 272 --to 321 --out output/tmp/clip.mp4   （只出一段，无声）
// 画面由 src/film.js 的 drawFrame 逐帧画出，经管道送入 FFmpeg；音轨为 assets/audio/master.m4a。
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createEnv, createCanvas, ROOT } from './env.mjs';
import { drawFrame } from '../src/film.js';
import { TOTAL, FPS } from '../src/content.js';
import { W, H } from '../src/lib.js';

const args = process.argv.slice(2);
const opt = { from: 0, to: TOTAL, out: 'output/无锡学院宣传片_1080p.mp4', crf: 16, ffmpeg: process.env.FFMPEG || 'ffmpeg' };
for (let i = 0; i < args.length; i++) {
  const k = args[i].replace(/^--/, '');
  if (k in opt) opt[k] = ['from', 'to', 'crf'].includes(k) ? Number(args[++i]) : args[++i];
}
const full = opt.from === 0 && opt.to === TOTAL;
const out = path.isAbsolute(opt.out) ? opt.out : path.join(ROOT, opt.out);
await mkdir(path.dirname(out), { recursive: true });

const env = await createEnv();
if (env.missing.length && full) {
  console.error('素材不全，已中止。');
  process.exit(1);
}
const canvas = createCanvas(W, H);
const ctx = canvas.getContext('2d');

const ff = [
  '-y', '-loglevel', 'error',
  '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', 'pipe:0',
];
if (full) ff.push('-i', path.join(ROOT, 'assets/audio/master.m4a'));
ff.push(
  '-map', '0:v:0',
  ...(full ? ['-map', '1:a:0', '-c:a', 'copy'] : []),
  '-c:v', 'libx264', '-preset', 'slow', '-crf', String(opt.crf),
  '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.2',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
  '-r', String(FPS), '-frames:v', String(opt.to - opt.from),
  '-movflags', '+faststart',
  out,
);
const proc = spawn(opt.ffmpeg, ff, { stdio: ['pipe', 'inherit', 'inherit'] });
const done = new Promise((resolve, reject) => {
  proc.on('error', reject);
  proc.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg 退出码 ${code}`))));
});

const t0 = Date.now();
for (let f = opt.from; f < opt.to; f++) {
  drawFrame(ctx, f, env);
  const buf = Buffer.from(ctx.getImageData(0, 0, W, H).data.buffer);
  if (!proc.stdin.write(buf)) await new Promise((r) => proc.stdin.once('drain', r));
  if ((f - opt.from) % 100 === 0) process.stdout.write(`\r${f - opt.from}/${opt.to - opt.from} 帧`);
}
proc.stdin.end();
await done;
console.log(`\r${opt.to - opt.from} 帧，用时 ${((Date.now() - t0) / 1000).toFixed(1)} 秒 → ${path.relative(ROOT, out)}`);
