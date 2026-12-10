// 218–272 帧　标准色与组合标识：校徽分两次加速长大，向左让位，右侧揭出标准字；检索框边线提前出现。
import { W, H, PAL, lerp, tw, ease, hexA, rrect, clamp, prog } from '../lib.js';
import { BRAND, SEARCH } from '../content.js';

// 官方横式组合图中，校徽占图宽的比例（按视觉识别系统 A-07 的矢量外框量得）。
const EMBLEM_FRAC = 0.2525;

export function drawBrand(ctx, f, env) {
  ctx.fillStyle = PAL.purple;
  ctx.fillRect(0, 0, W, H);

  const img = env.img.combo_white;
  if (!img) return;
  const ar = img.width / img.height;

  // 校徽是竖椭圆，以长轴（高度）对应母版的“直径”：约为画布宽度的 4.4% → 8.6% → 12.8%。
  const [t1, t2, t3] = BRAND.grow; // 三段的起止
  const [h1, h2, h3] = BRAND.sizes.map((p) => W * p);
  let eh = h1 * lerp(0.6, 1, tw(f, t1[0], t1[1], ease.outCubic));
  eh = lerp(eh, h2, tw(f, t2[0], t2[1], ease.inOutCubic));
  eh = lerp(eh, h3, tw(f, t3[0], t3[1], ease.inOutCubic));
  // 每次到位后的轻微回弹。
  eh *= 1 + 0.035 * Math.sin(prog(f, t2[1], t2[1] + 5) * Math.PI) + 0.035 * Math.sin(prog(f, t3[1], t3[1] + 5) * Math.PI);

  // 组合图与校徽等高，校徽在其最左侧。
  const ch = eh;
  const cw = ch * ar;
  const ew = cw * EMBLEM_FRAC;
  const rv = tw(f, BRAND.reveal[0], BRAND.reveal[1], ease.inOutCubic);

  // 揭字前：校徽居中；揭字后：整组居中，校徽略向左让位。
  const xEmblemCentered = W / 2 - ew / 2;
  const xGroupCentered = W / 2 - cw / 2;
  const x = lerp(xEmblemCentered, xGroupCentered, rv);
  const y = H / 2 - ch / 2;
  const clipW = lerp(ew * 1.02, cw, rv);

  ctx.save();
  ctx.globalAlpha = tw(f, t1[0], t1[0] + 4);
  ctx.beginPath();
  ctx.rect(x - 4, y - 10, clipW + 8, ch + 20);
  ctx.clip();
  ctx.drawImage(img, x, y, cw, ch);
  ctx.restore();

  // 检索界面的边框提前隐约出现，并向下一镜的窗口位置张开。
  const fr = tw(f, BRAND.frame[0], BRAND.frame[1], ease.inOutCubic);
  if (fr > 0) {
    const win = SEARCH.win;
    const bx = lerp(xGroupCentered - 60, win.x, fr * fr);
    const by = lerp(y - 50, win.y, fr * fr);
    const bw = lerp(cw + 120, win.w, fr * fr);
    const bh = lerp(ch + 100, win.h, fr * fr);
    ctx.save();
    ctx.strokeStyle = hexA('#3d1642', 0.75 * clamp(fr * 2));
    ctx.lineWidth = 3;
    rrect(ctx, bx, by, bw, bh, 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx, by + 58);
    ctx.lineTo(bx + bw, by + 58);
    ctx.stroke();
    // 窗口左上的三个圆点。
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(bx + 30 + i * 22, by + 29, 5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}
