// 成片体检：规格、帧数、音轨、黑尾、硬切帧与定格。
//   npm run check                         → 检查 output/无锡学院宣传片_1080p.mp4
//   npm run check -- path/to/file.mp4
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { ROOT } from './env.mjs';
import { TOTAL, FPS, SCENES, OPENING, REVEAL, FOUR, BRAND, SIGN, MOTTO, ENDING } from '../src/content.js';
import { FLASHES } from '../src/film.js';

const file = path.resolve(process.argv[2] ?? path.join(ROOT, 'output/无锡学院宣传片_1080p.mp4'));
if (!existsSync(file)) {
  console.error(`找不到成片：${file}\n先运行 npm run render。`);
  process.exit(1);
}

const probe = (args) => execFileSync('ffprobe', ['-v', 'error', ...args, file], { encoding: 'utf8' }).trim();
const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

const v = JSON.parse(probe(['-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=width,height,r_frame_rate,nb_read_frames,pix_fmt,codec_name,duration', '-of', 'json'])).streams[0];
const a = JSON.parse(probe(['-select_streams', 'a:0', '-show_entries', 'stream=codec_name,sample_rate,channels,duration', '-of', 'json'])).streams[0];

check('分辨率 1920×1080', v.width === 1920 && v.height === 1080, `${v.width}×${v.height}`);
check(`帧率 ${FPS} fps`, v.r_frame_rate === `${FPS}/1`, v.r_frame_rate);
check(`帧数 ${TOTAL}`, Number(v.nb_read_frames) === TOTAL, v.nb_read_frames);
check('编码 H.264 / yuv420p', v.codec_name === 'h264' && v.pix_fmt === 'yuv420p', `${v.codec_name} / ${v.pix_fmt}`);
check('含音轨', Boolean(a), a ? `${a.codec_name} ${a.sample_rate} Hz ${a.channels} 声道` : '无');
if (a) {
  const drift = Math.abs(Number(a.duration) - Number(v.duration));
  check('音画时长差小于 0.1 秒', drift < 0.1, `视频 ${Number(v.duration).toFixed(3)} 秒，音频 ${Number(a.duration).toFixed(3)} 秒`);
}

// 整片解码成 64×36 灰度小图，逐帧比对。
const SW = 64;
const SH = 36;
const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-vf', `scale=${SW}:${SH},format=gray`, '-f', 'rawvideo', 'pipe:1'], { maxBuffer: 1 << 26 });
const frameAt = (n) => raw.subarray(n * SW * SH, (n + 1) * SW * SH);
const mean = (buf) => buf.reduce((s, b) => s + b, 0) / buf.length;
const diff = (n) => {
  const x = frameAt(n - 1);
  const y = frameAt(n);
  let d = 0;
  for (let i = 0; i < x.length; i++) d += Math.abs(x[i] - y[i]);
  return d / x.length;
};

check('末帧不是黑场', mean(frameAt(TOTAL - 1)) > 24, `平均亮度 ${mean(frameAt(TOTAL - 1)).toFixed(1)}`);

// 硬切帧：画面必须在这一帧换掉。其余分镜边界是物件交接，画面连续，不在此列。
const hard = [
  ...OPENING.shots.slice(1).map((x) => x.start),
  ...FLASHES.map((x) => x.at),
  REVEAL.start,
  ...FOUR.cuts,
  BRAND.grow[0][0],
  SCENES.find((x) => x.id === 'search').start,
  SIGN.cutAt,
  ...MOTTO.cuts,
  ENDING.start,
];
const weak = hard.filter((n) => diff(n) < 1.5);
check(`${hard.length} 个硬切帧都换了画面`, weak.length === 0, weak.length ? `未换画面：${weak.join('、')}` : `最小变化 ${Math.min(...hard.map(diff)).toFixed(1)}`);

// 定格：母版最长停 12 帧（黑底简称署名）；更长多半是漂移或黑尾。
let still = 0;
let worst = 0;
let worstAt = 0;
for (let n = 1; n < TOTAL; n++) {
  still = diff(n) < 0.02 ? still + 1 : 0;
  if (still > worst) {
    worst = still;
    worstAt = n;
  }
}
check('没有超过 12 帧的定格', worst <= 12, `最长 ${worst} 帧${worst ? `（止于第 ${worstAt} 帧）` : ''}`);

let failed = 0;
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`${r.ok ? '通过' : '未过'}  ${r.name}  —  ${r.detail}`);
}
process.exit(failed ? 1 : 0);
