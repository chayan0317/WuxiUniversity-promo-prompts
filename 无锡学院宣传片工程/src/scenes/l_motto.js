// 1032–1103 帧　校训：六幅校园画面每 12 帧一换，前三幅压前半句，后三幅压后半句。
// 1103–1165 帧　落版：安静的校园画面压暗，白色组合标识居中，停到最后一帧。
import { W, H, SERIF, text, lerp, tw, ease, prog, cover, logo, wash } from '../lib.js';
import { MOTTO, ENDING } from '../content.js';

export function drawMotto(ctx, f, env) {
  const M = MOTTO;
  let i = 0;
  for (let k = 0; k < M.cuts.length; k++) if (f >= M.cuts[k]) i = k;
  const shot = M.shots[i];
  const start = M.cuts[i];
  const end = M.cuts[i + 1] ?? M.end;
  const t = prog(f, start, end);
  const z = lerp(shot.z0 ?? 1.04, shot.z1 ?? 1.09, t);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  cover(ctx, env.img[shot.img], 0, 0, W, H, { fx: shot.fx ?? 0.5, fy: shot.fy ?? 0.5, zoom: z });
  wash(ctx, '#0D0A12', shot.dim ?? 0.32);
  const flash = 1 - tw(f, start, start + 3);
  if (flash > 0) wash(ctx, '#FFFFFF', 0.16 * flash);

  const phrase = i < 3 ? M.phrases[0] : M.phrases[1];
  const phraseStart = i < 3 ? M.cuts[0] : M.cuts[3];
  const pop = tw(f, phraseStart - 1, phraseStart + 5, (x) => ease.outBack(x, 1.6));
  const size = 150 * lerp(0.9, 1, pop) * (1 + 0.012 * (f - phraseStart) / 12);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 30;
  text(ctx, phrase, W / 2, H / 2, { size, family: SERIF, weight: 700, color: '#FFFFFF', align: 'center', baseline: 'middle', ls: 10 });
  ctx.restore();
}

export function drawEnding(ctx, f, env) {
  const E = ENDING;
  const t = prog(f, E.start, E.end);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  cover(ctx, env.img[E.img], 0, 0, W, H, { fx: E.fx ?? 0.5, fy: E.fy ?? 0.5, zoom: lerp(1.03, 1.07, t) });
  wash(ctx, '#0D0A12', E.dim ?? 0.46);
  const a = tw(f, E.start, E.start + 5, ease.outCubic);
  logo(ctx, env.img[E.logo], W / 2, H * (E.logoY ?? 0.5), E.logoH, a);
}
