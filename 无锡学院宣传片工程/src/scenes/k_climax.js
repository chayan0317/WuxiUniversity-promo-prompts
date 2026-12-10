// 874–961 帧　高潮：路口盲区的 C-AEB 场景。876 帧车辆驶向路口，891 帧路侧提前感知到遮挡物后的两轮车，
// 906 帧向车辆预警，921 帧自动制动、两轮车通过；936 帧交给路侧节点；951 帧通信圈打开。
// 961–1032 帧　966／981 帧两批网联节点点亮，996 帧推进，随后简称署名。
// 全段为示意动画：不是实拍，不含车速、距离等实测参数。
import { W, H, SERIF, SANS, MONO, PAL, text, measure, rrect, hexA, clamp, lerp, tw, ease, prog, night, pulse, rng, mixHex } from '../lib.js';
import { CLIMAX, SIGN, SCHOOL } from '../content.js';

const P0 = [487, 925];
const P1 = [560, 520];
const P2 = [1177, 245];

function pathAt(t) {
  const u = 1 - t;
  return [u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]];
}
function tangentAt(t) {
  const dx = 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]);
  const dy = 2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]);
  return Math.atan2(dy, dx);
}

// 冲突点：车道与横向道路的交点。横向道路沿车道法线方向，s 为沿它的位移（正值在车道右侧）。
const TC = 0.86;
const [CX, CY] = pathAt(TC);
const CA = tangentAt(TC);
const NX = -Math.sin(CA);
const NY = Math.cos(CA);
const crossAt = (s) => [CX + NX * s, CY + NY * s];

// 前三拍一拍比一拍快，第四拍急刹，停在冲突点之前。
function travel(f) {
  const b = CLIMAX.beats;
  const stops = [0.015, 0.2, 0.43, 0.66, 0.755];
  if (f <= b[0]) return stops[0] * prog(f, CLIMAX.start, b[0]);
  for (let i = 0; i < 3; i++) {
    if (f < b[i + 1]) {
      const k = prog(f, b[i], b[i + 1]);
      return lerp(stops[i], stops[i + 1], 0.62 * ease.outCubic(k) + 0.38 * k);
    }
  }
  return lerp(stops[3], stops[4], ease.outQuart(prog(f, b[3], b[3] + 11)));
}

// 两轮车：先在遮挡物后缓行，制动一拍后横穿路口。
function riderS(f) {
  const b = CLIMAX.beats;
  if (f < b[3]) return lerp(300, 150, prog(f, CLIMAX.start, b[3]));
  return lerp(150, -210, ease.inOutQuad(prog(f, b[3], CLIMAX.handoff + 4)));
}

function roads(ctx, a) {
  if (a <= 0) return;
  ctx.save();
  ctx.lineCap = 'butt';
  ctx.strokeStyle = hexA('#B9A8D0', 0.055 * a);
  ctx.lineWidth = 92;
  ctx.beginPath();
  ctx.moveTo(P0[0], P0[1] + 200);
  ctx.lineTo(P0[0], P0[1]);
  ctx.quadraticCurveTo(P1[0], P1[1], P2[0], P2[1]);
  const [ex, ey] = [P2[0] + Math.cos(CA) * 900, P2[1] + Math.sin(CA) * 900];
  ctx.lineTo(ex, ey);
  ctx.stroke();
  const [ax, ay] = crossAt(-560);
  const [bx, by] = crossAt(900);
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();
  // 横向道路的中线。
  ctx.strokeStyle = hexA('#CFC6DC', 0.26 * a);
  ctx.lineWidth = 2;
  ctx.setLineDash([14, 16]);
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();
  ctx.restore();
}

// 遮挡物：停在路口右前方，挡住车辆看向横向道路的视线。
function occluder(ctx, a) {
  if (a <= 0) return;
  const [ox, oy] = crossAt(196);
  ctx.save();
  ctx.translate(ox - Math.cos(CA) * 124, oy - Math.sin(CA) * 124);
  ctx.rotate(CA);
  ctx.globalAlpha = a;
  rrect(ctx, -92, -78, 184, 156, 12);
  ctx.fillStyle = '#1F1D29';
  ctx.fill();
  ctx.strokeStyle = 'rgba(207,198,220,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  rrect(ctx, -92, -78, 184, 156, 12);
  ctx.clip();
  ctx.strokeStyle = 'rgba(207,198,220,0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = -300; i < 300; i += 18) {
    ctx.moveTo(i, -90);
    ctx.lineTo(i + 180, 90);
  }
  ctx.stroke();
  ctx.restore();
  ctx.rotate(-CA);
  text(ctx, '遮挡物', 0, 2, { size: 22, family: SANS, weight: 500, color: '#A9A4B4', align: 'center', baseline: 'middle', ls: 3 });
  ctx.restore();
}

function rider(ctx, x, y, a, seen) {
  if (a <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = a;
  if (seen > 0) {
    ctx.strokeStyle = hexA(PAL.gold, 0.9 * seen);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 34 + 10 * (1 - seen), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.rotate(CA - Math.PI / 2);
  ctx.fillStyle = seen > 0 ? PAL.gold : '#8D8896';
  ctx.beginPath();
  ctx.roundRect(-21, -5, 42, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#F4F0F8';
  ctx.beginPath();
  ctx.arc(-2, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function car(ctx, x, y, ang, s, glow, brake = 0, warn = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (glow > 0) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 90 * s);
    g.addColorStop(0, hexA(warn > 0 ? PAL.gold : PAL.purple4, 0.55 * glow));
    g.addColorStop(1, hexA(warn > 0 ? PAL.gold : PAL.purple4, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 90 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.rotate(ang);
  ctx.scale(s, s);
  if (brake > 0) {
    // 制动：尾灯红光与两道短拖痕。
    const g = ctx.createRadialGradient(-34, 0, 0, -34, 0, 46);
    g.addColorStop(0, `rgba(255,70,70,${0.75 * brake})`);
    g.addColorStop(1, 'rgba(255,70,70,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(-34, 0, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(233,226,242,${0.5 * brake})`;
    ctx.fillRect(-34 - 58 * brake, -13, 58 * brake, 3);
    ctx.fillRect(-34 - 58 * brake, 10, 58 * brake, 3);
  }
  // 俯视车身：长 64、宽 30，车头朝 +x。
  ctx.fillStyle = '#F4F0F8';
  ctx.beginPath();
  ctx.roundRect(-32, -15, 64, 30, [9, 13, 13, 9]);
  ctx.fill();
  ctx.fillStyle = '#2A2434';
  ctx.beginPath();
  ctx.roundRect(-14, -11, 30, 22, 5);
  ctx.fill();
  ctx.fillStyle = brake > 0 ? '#FF4646' : PAL.purple3;
  ctx.fillRect(-32, -13, 4, 8);
  ctx.fillRect(-32, 5, 4, 8);
  ctx.fillStyle = PAL.gold;
  ctx.fillRect(29, -13, 3, 7);
  ctx.fillRect(29, 6, 3, 7);
  ctx.restore();
}

// 路侧节点到目标的一束信号：gold 细线上跑着短划。
function beam(ctx, f, x0, y0, x1, y1, k, a) {
  if (k <= 0 || a <= 0) return;
  ctx.save();
  ctx.strokeStyle = hexA(PAL.gold, 0.85 * a);
  ctx.lineWidth = 2.5;
  ctx.setLineDash([12, 10]);
  ctx.lineDashOffset = -f * 5;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(lerp(x0, x1, k), lerp(y0, y1, k));
  ctx.stroke();
  ctx.restore();
}

// 三步：提前感知、主动预警、自动制动，随 891／906／921 帧逐个点亮。
function chips(ctx, f, x, y, a) {
  if (a <= 0) return;
  const C = CLIMAX;
  let cx = x;
  C.steps.forEach((s, i) => {
    const on = tw(f, C.beats[i + 1], C.beats[i + 1] + 3);
    const hit = pulse(f, C.beats[i + 1], 8);
    const w = measure(ctx, s, { size: 26, family: SANS, weight: 700, ls: 2 }) + 44;
    ctx.save();
    ctx.globalAlpha = a;
    rrect(ctx, cx, y, w, 50, 25);
    ctx.fillStyle = on > 0 ? mixHex(PAL.purple, '#FFFFFF', 0.55 * hit) : 'rgba(255,255,255,0.03)';
    ctx.fill();
    ctx.strokeStyle = on > 0 ? PAL.purple4 : 'rgba(207,198,220,0.28)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, s, cx + 22, y + 26, { size: 26, family: SANS, weight: 700, color: on > 0 ? '#FFFFFF' : '#6A6474', baseline: 'middle', ls: 2 });
    ctx.restore();
    cx += w + 14;
  });
}

function node(ctx, x, y, r, a = 1) {
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(x, y);
  ctx.fillStyle = '#EADFB6';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3A3020';
  ctx.lineWidth = r * 0.11;
  ctx.lineCap = 'round';
  // 天线与两道电波。
  ctx.beginPath();
  ctx.moveTo(0, r * 0.5);
  ctx.lineTo(0, -r * 0.12);
  ctx.stroke();
  ctx.fillStyle = '#3A3020';
  ctx.beginPath();
  ctx.arc(0, -r * 0.18, r * 0.12, 0, Math.PI * 2);
  ctx.fill();
  for (const k of [0.34, 0.56]) {
    ctx.beginPath();
    ctx.arc(0, -r * 0.18, r * k, -Math.PI * 0.82, -Math.PI * 0.18);
    ctx.stroke();
  }
  ctx.restore();
}

function trail(ctx, t, alpha) {
  if (t <= 0 || alpha <= 0) return;
  ctx.save();
  const n = Math.ceil(t * 150);
  for (let i = 0; i < n; i++) {
    const u = (i / 150) * 1;
    if (u > t) break;
    const [x, y] = pathAt(u);
    const dash = i % 4 < 2;
    ctx.globalAlpha = alpha * (0.35 + 0.65 * (u / Math.max(t, 0.001)));
    ctx.fillStyle = dash ? '#E9E2F2' : PAL.purple3;
    ctx.beginPath();
    ctx.arc(x, y, dash ? 2.6 : 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

const RING_ROT = -0.3;
const RINGS = [
  [150, 62],
  [270, 112],
  [390, 162],
  [510, 212],
  [630, 262],
];

function ringPoint(cx, cy, i, th) {
  const [rx, ry] = RINGS[i];
  const x = Math.cos(th) * rx;
  const y = Math.sin(th) * ry;
  const c = Math.cos(RING_ROT);
  const s = Math.sin(RING_ROT);
  return [cx + x * c - y * s, cy + x * s + y * c];
}

function rings(ctx, f, cx, cy, open, lit1, lit2, scale) {
  ctx.save();
  RINGS.forEach(([rx, ry], i) => {
    const k = clamp(open * 1.5 - i * 0.12);
    if (k <= 0) return;
    const sweep = Math.PI * 2 * ease.outCubic(k);
    const bright = i === 1 || i === 3;
    ctx.strokeStyle = bright ? `rgba(255,255,255,${0.92})` : `rgba(215,205,230,${0.36})`;
    ctx.lineWidth = (bright ? 3.4 : 1.6) / Math.sqrt(scale);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, RING_ROT, -0.5, -0.5 + sweep);
    ctx.stroke();
  });
  // 网联节点：第一批落在内圈，第二批落在外圈。
  const draw = (list, lit, at) => {
    list.forEach(([ri, th], j) => {
      const a = clamp(lit * 1.6 - j * 0.12);
      if (a <= 0) return;
      const [x, y] = ringPoint(cx, cy, ri, th);
      const fl = pulse(f, at + j, 8);
      ctx.strokeStyle = hexA(PAL.purple4, 0.5 * a);
      ctx.lineWidth = 1.4 / Math.sqrt(scale);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(lerp(cx, x, a), lerp(cy, y, a));
      ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.beginPath();
      ctx.arc(x, y, (6 + 7 * fl) / Math.sqrt(scale), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hexA(PAL.gold, 0.8 * a);
      ctx.lineWidth = 2 / Math.sqrt(scale);
      ctx.beginPath();
      ctx.arc(x, y, (13 + 12 * fl) / Math.sqrt(scale), 0, Math.PI * 2);
      ctx.stroke();
    });
  };
  draw(SIGN.group1, lit1, SIGN.lightAt[0]);
  draw(SIGN.group2, lit2, SIGN.lightAt[1]);
  ctx.restore();
}

function stars(ctx, alpha) {
  const r = rng(874);
  ctx.save();
  for (let i = 0; i < 60; i++) {
    ctx.globalAlpha = alpha * (0.12 + r() * 0.3);
    ctx.fillStyle = '#CFC6DC';
    ctx.fillRect(r() * W, r() * H, 2, 2);
  }
  ctx.restore();
}

function label(ctx, L, x, y, a) {
  if (a <= 0) return;
  if (L.kicker) text(ctx, L.kicker, x, y - 50, { size: 18, family: MONO, weight: 500, color: hexA('#8D8896', a), ls: 4 });
  text(ctx, L.title, x, y, { size: 44, family: SERIF, weight: 700, color: hexA('#F7F4EE', a) });
  text(ctx, L.sub, x, y + 44, { size: 22, family: SANS, weight: 500, color: hexA('#B9B4C4', a) });
  ctx.fillStyle = hexA('#6A6474', a);
  ctx.fillRect(x, y + 68, 96 * a, 2);
}

function note(ctx, a) {
  text(ctx, CLIMAX.note, W - 70, H - 56, { size: 20, family: MONO, weight: 500, color: hexA('#6A6474', a), align: 'right', ls: 3 });
}

// 交接后的节点位置：951 帧起移到通信圈的圆心。
const NODE_HOME = [W / 2 + 40, H / 2 + 10];

export function drawClimax(ctx, f, env) {
  const C = CLIMAX;
  const b = C.beats;
  night(ctx, { color: '#101016' });
  stars(ctx, 1);
  const t = travel(f);
  const [x, y] = pathAt(t);
  const openK = tw(f, C.openAt - 1, C.end + 4, ease.outCubic);
  const move = tw(f, C.openAt - 1, C.end, ease.inOutCubic);
  const nx = lerp(P2[0], NODE_HOME[0], move);
  const ny = lerp(P2[1], NODE_HOME[1], move);
  // 路口场景在交接后淡出，只留下路侧节点。
  const scene = 1 - tw(f, C.handoff + 2, C.openAt - 3);

  roads(ctx, scene * tw(f, C.start, C.start + 5));
  trail(ctx, t, scene);
  occluder(ctx, scene * tw(f, C.start + 1, C.start + 6));

  const [rx, ry] = crossAt(riderS(f));
  const seen = tw(f, b[1], b[1] + 5, ease.outCubic);
  const warn = tw(f, b[2], b[2] + 6, ease.outCubic);
  const brake = tw(f, b[3], b[3] + 3);
  beam(ctx, f, P2[0], P2[1], rx, ry, seen, scene);
  beam(ctx, f, P2[0], P2[1], x, y, warn, scene * (1 - tw(f, b[3] + 10, C.handoff)));
  rider(ctx, rx, ry, scene * (0.55 + 0.45 * seen), seen);

  if (scene > 0) {
    let beat = 0;
    for (const k of b) beat = Math.max(beat, pulse(f, k, 9));
    ctx.save();
    ctx.globalAlpha = scene;
    car(ctx, x, y, tangentAt(t), 1.5 * tw(f, C.start, C.start + 3, ease.outCubic), 0.35 + 0.65 * beat, brake, warn);
    ctx.restore();
  }

  // 路侧节点：全程都在，交接一拍放大、变亮。
  const sw = pulse(f, C.handoff, 8);
  const sense = Math.max(pulse(f, b[1], 9), pulse(f, b[2], 9));
  const own = tw(f, C.handoff, C.handoff + 2);
  if (f >= C.openAt) rings(ctx, f, nx, ny, openK, 0, 0, 1);
  const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, 150);
  g.addColorStop(0, hexA(PAL.gold, 0.5 * sw + 0.3 * sense + 0.12 * own));
  g.addColorStop(1, hexA(PAL.gold, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(nx, ny, 150, 0, Math.PI * 2);
  ctx.fill();
  node(ctx, nx, ny, lerp(20, 30, own) * (1 + 0.35 * sw + 0.18 * sense), lerp(0.78, 1, Math.max(own, seen)));

  const la = tw(f, C.labelAt, C.labelAt + 6) * (1 - tw(f, C.handoff + 3, C.handoff + 10));
  label(ctx, C.label, 150, 236, la);
  chips(ctx, f, 150, 330, la);
  note(ctx, tw(f, C.start + 4, C.start + 10));
}

export function drawSign(ctx, f, env) {
  const S = SIGN;
  if (f >= S.cutAt) {
    night(ctx, { color: '#0D0D12' });
    const a = tw(f, S.cutAt, S.cutAt + 12, ease.lin);
    const size = 132;
    const w = measure(ctx, SCHOOL.abbr, { size, family: SANS, weight: 700, ls: 6 });
    const x0 = W / 2 - (w + 42) / 2;
    text(ctx, SCHOOL.abbr, x0, H / 2, { size, family: SANS, weight: 700, color: mixHex('#55525E', '#F7F4EE', a), baseline: 'middle', ls: 6 });
    const k = tw(f, S.cutAt + 2, S.cutAt + 13, ease.outQuad);
    ctx.save();
    ctx.strokeStyle = PAL.purple3;
    ctx.lineWidth = 9;
    ctx.lineCap = 'butt';
    const sx = x0 + w + 12;
    ctx.beginPath();
    ctx.moveTo(sx, H / 2 - 58);
    ctx.lineTo(sx + 26 * k, H / 2 - 58 + 116 * k);
    ctx.stroke();
    ctx.restore();
    return;
  }
  night(ctx, { color: '#101016' });
  const push = tw(f, S.pushAt, S.cutAt, ease.inCubic);
  // 996 帧先顶一下，再加速推近。
  const sc = lerp(1, 1.04, prog(f, S.start, S.pushAt)) * lerp(1, 2.5, push) * (1 + 0.07 * tw(f, S.pushAt - 1, S.pushAt + 2, ease.outCubic));
  const [nx, ny] = NODE_HOME;
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(sc, sc);
  ctx.translate(-lerp(W / 2, nx, push), -lerp(H / 2, ny, push));
  stars(ctx, 1);
  const lit1 = tw(f, S.lightAt[0] - 1, S.lightAt[0] + 9, ease.outCubic);
  const lit2 = tw(f, S.lightAt[1] - 1, S.lightAt[1] + 9, ease.outCubic);
  rings(ctx, f, nx, ny, 1, lit1, lit2, sc);
  const beat = Math.max(pulse(f, S.lightAt[0], 9), pulse(f, S.lightAt[1], 9), pulse(f, S.pushAt, 9));
  const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, 170);
  g.addColorStop(0, hexA(PAL.gold, 0.14 + 0.45 * beat));
  g.addColorStop(1, hexA(PAL.gold, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(nx, ny, 170, 0, Math.PI * 2);
  ctx.fill();
  node(ctx, nx, ny, 30 * (1 + 0.25 * beat));
  ctx.restore();

  const la = tw(f, S.lightAt[0] - 1, S.lightAt[0] + 4, ease.outCubic) * (1 - tw(f, S.pushAt + 4, S.pushAt + 10));
  label(ctx, S.label, 150, 236, la);
  note(ctx, 1 - push);
  if (push > 0.8) {
    ctx.save();
    ctx.globalAlpha = (push - 0.8) / 0.2;
    ctx.fillStyle = '#0D0D12';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}
