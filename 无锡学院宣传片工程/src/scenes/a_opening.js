// 0–83 帧　开场：典礼全景 → 校长 → 两处地标；上层校徽阶梯放大、摆动、归正。
import { W, H, SANS, cover, logo, text, tw, ease, kick, clamp, lerp, prog, wash } from '../lib.js';
import { OPENING } from '../content.js';

export function drawOpening(ctx, f, env) {
  const shots = OPENING.shots;
  let idx = 0;
  for (let i = 0; i < shots.length; i++) if (f >= shots[i].start) idx = i;
  const s = shots[idx];
  const end = idx + 1 < shots.length ? shots[idx + 1].start : OPENING.end;
  const t = prog(f, s.start, end);

  // 换底图：横向短位移 + 轻微推近后回稳。
  const dx = idx === 0 ? 0 : kick(f, s.start, 26 * (idx % 2 ? 1 : -1), 7, 0.85);
  const punch = (idx === 0 ? 0.05 : 0.035) * Math.pow(1 - clamp((f - s.start) / 6), 2);
  const zoom = lerp(s.z0 ?? 1.04, s.z1 ?? 1.1, t) + punch;
  ctx.save();
  cover(ctx, env.img[s.img], -40, -40, W + 80, H + 80, { fx: s.fx ?? 0.5, fy: s.fy ?? 0.5, zoom, dx });
  ctx.restore();

  // 轻压暗，托住上层白色校徽。
  wash(ctx, '#140c18', s.dim ?? 0.12);
  if (idx > 0) wash(ctx, '#ffffff', 0.22 * Math.pow(1 - clamp((f - s.start) / 4), 2));

  // 画面左下的身份说明。
  if (s.caption) {
    const a = tw(f, s.start + 1, s.start + 4);
    const g = ctx.createLinearGradient(0, H - 220, 0, H);
    g.addColorStop(0, 'rgba(20,8,14,0)');
    g.addColorStop(1, `rgba(20,8,14,${0.55 * a})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, H - 220, W, 220);
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    ctx.fillRect(96, H - 124, 5, 58);
    text(ctx, s.caption[0], 120, H - 96, { size: 34, family: SANS, weight: 700, color: `rgba(255,255,255,${a})`, baseline: 'middle', ls: 2 });
    text(ctx, s.caption[1], 120, H - 58, { size: 22, family: SANS, weight: 500, color: `rgba(255,255,255,${0.86 * a})`, baseline: 'middle', ls: 1 });
  }

  // 校徽：每档快速放大后短停，角度来回摆，最后归正。
  const steps = OPENING.emblemSteps;
  let h = 0;
  let rot = 0;
  let alpha = 0;
  let y = 0.5;
  for (let i = 0; i < steps.length; i++) {
    const st = steps[i];
    if (f < st.at) break;
    const prev = i === 0 ? { h: st.h * 0.55, rot: 0, y: st.y } : steps[i - 1];
    const k = tw(f, st.at - 1, st.at + 5, (x) => ease.outBack(x, 2.2));
    h = lerp(prev.h, st.h, k);
    rot = lerp(prev.rot, st.rot, tw(f, st.at - 1, st.at + 6, ease.outCubic));
    y = lerp(prev.y ?? 0.5, st.y ?? 0.5, tw(f, st.at - 1, st.at + 5, ease.outCubic));
    alpha = i === 0 ? tw(f, st.at - 1, st.at + 5) : 1;
  }
  if (h > 0) {
    const em = env.img.emblem_white;
    ctx.save();
    ctx.shadowColor = 'rgba(30,10,35,0.45)';
    ctx.shadowBlur = 28;
    logo(ctx, em, W / 2, H * y, h, 0.93 * alpha, (rot * Math.PI) / 180);
    ctx.restore();
  }
}
