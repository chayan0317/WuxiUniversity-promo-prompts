// 点阵地标的线稿：明湖畔的图书馆（圆形主楼、逐层出挑的环廊、顶部圆鼓与桅杆拉索）。
// 依据招生网“校园风光·图书馆”照片的轮廓手工归纳，正立面略作对称处理。
// 坐标原点在主楼底边中点，x 向右、y 向下；strokes 的先后就是落笔的先后。
// 换校时重画这一份：每一笔是一条折线，dot 是紫点落在线稿上的位置。

const arc = (cx, cy, rx, ry, a0, a1, n = 28) => {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return pts;
};

const FLOORS = 5;
const floorY = (i) => -52 - i * 31;
const floorW = (i) => 170 + i * 5;

const strokes = [];

// 桅杆与拉索。
strokes.push([[0, -262], [0, -330]]);
strokes.push([[-84, -256], [0, -330], [84, -256]]);
strokes.push([[-42, -263], [0, -330], [42, -263]]);
// 顶部圆鼓。
strokes.push([...arc(0, -256, 84, 9, 180, 360, 20)]);
strokes.push([[-84, -256], [-84, -222]]);
strokes.push([[84, -256], [84, -222]]);
// 屋面挑檐。
strokes.push([...arc(0, -212, 200, 13, 180, 360, 30)]);
strokes.push([...arc(0, -212, 200, 13, 180, 0, 30)]);
// 五层环廊：自上而下，一层比一层收进。
for (let i = FLOORS - 1; i >= 0; i--) {
  const y = floorY(i);
  const w = floorW(i);
  strokes.push([[-w - 4, y - 27], [-w, y], ...arc(0, y, w, 9, 180, 0, 26).slice(1), [w + 4, y - 27]]);
}
// 窗格：每层一排短竖线。
for (let i = FLOORS - 1; i >= 0; i--) {
  const y = floorY(i);
  const w = floorW(i);
  const row = [];
  for (let k = -4; k <= 4; k++) {
    const x = (k / 5) * w;
    const sag = 9 * Math.sqrt(Math.max(0, 1 - (x / w) ** 2));
    row.push([[x, y + sag - 20], [x, y + sag - 7]]);
  }
  strokes.push(...row);
}
// 基座与两处拱形入口。
strokes.push([[-170, -52], [-166, 0]]);
strokes.push([[170, -52], [166, 0]]);
strokes.push([...arc(-96, 0, 44, 30, 180, 360, 16)]);
strokes.push([...arc(88, 0, 62, 42, 180, 360, 18)]);
strokes.push([[60, -30], [60, 0]]);
strokes.push([[88, -42], [88, 0]]);
strokes.push([[116, -30], [116, 0]]);
// 右侧裙楼的弧顶。
strokes.push([[206, 0], ...arc(290, 0, 84, 50, 180, 360, 20), [374, 0]]);
strokes.push([...arc(300, 0, 44, 30, 180, 360, 14)]);
// 左侧的教学楼剪影。
strokes.push([[-470, 0], [-470, -74], [-300, -74], [-300, 0]]);
strokes.push([[-470, -50], [-300, -50]]);
strokes.push([[-470, -26], [-300, -26]]);
// 湖岸。
strokes.push([[-560, 0], [560, 0]]);
// 水面与倒影。
strokes.push([[-150, 26], [150, 26]]);
strokes.push([[-110, 48], [110, 48]]);
strokes.push([[-64, 70], [64, 70]]);
// 两只天鹅。
const swan = (x, y, s, flip = 1) => [
  [x - 34 * s * flip, y],
  [x - 20 * s * flip, y - 12 * s],
  [x + 6 * s * flip, y - 12 * s],
  [x + 16 * s * flip, y - 4 * s],
  [x + 18 * s * flip, y - 26 * s],
  [x + 26 * s * flip, y - 36 * s],
  [x + 36 * s * flip, y - 30 * s],
];
strokes.push(swan(-330, 78, 1, 1));
strokes.push([[-372, 80], [-286, 80]]);
strokes.push(swan(300, 62, 0.8, -1));
strokes.push([[266, 64], [336, 64]]);

export const LANDMARK = {
  name: '图书馆',
  scale: 1.45,
  dy: 170,
  dot: [0, -238],
  caption: 'LIBRARY   /   MINGHU LAKE',
  captionY: 128,
  strokes,
};
