// 分镜边界、各镜文案与校史。帧号从 0 起，end 属于下一镜。
// 换校时先改这里：校名、简称、四景、星图单位、校史八卡与高潮项目。
// 每条上屏事实的原文与出处见 assets/credits.json 与 docs/素材出处.md。

export const FPS = 30;
export const TOTAL = 1165; // 38.83 秒

export const SCHOOL = {
  zh: '无锡学院',
  en: 'WUXI UNIVERSITY',
  abbr: 'WXU',
  color: '#6F2B75', // 视觉识别系统 A-15 标准色
};

export const SCENES = [
  { id: 'opening', name: '开场／校长', start: 0, end: 83 },
  { id: 'flash', name: '校名十六闪', start: 83, end: 143 },
  { id: 'reveal', name: '简称显现', start: 143, end: 188 },
  { id: 'four', name: '校园四景', start: 188, end: 218 },
  { id: 'brand', name: '标准色／校名', start: 218, end: 272 },
  { id: 'search', name: '科研检索／论文落拍', start: 272, end: 321 },
  { id: 'stars', name: '学院星图', start: 321, end: 383 },
  { id: 'paper', name: '研究页（多光标）', start: 383, end: 449 },
  { id: 'project', name: '工程页（多光标）', start: 449, end: 503 },
  { id: 'matrix', name: '科研矩阵', start: 503, end: 561 },
  { id: 'dots', name: '点阵地标', start: 561, end: 684 },
  { id: 'history', name: '八张校史卡', start: 684, end: 814 },
  { id: 'board', name: '场景任务牌', start: 814, end: 874 },
  { id: 'climax', name: '车路协同：起步到交接', start: 874, end: 961 },
  { id: 'sign', name: '轨迹／简称署名', start: 961, end: 1032 },
  { id: 'motto', name: '校训', start: 1032, end: 1103 },
  { id: 'ending', name: '校园落版', start: 1103, end: 1165 },
];

// ── 开场 ────────────────────────────────────────────────
export const OPENING = {
  end: 83,
  shots: [
    { start: 0, img: 'open_wide', fx: 0.5, fy: 0.5, z0: 1.03, z1: 1.09, dim: 0.06 },
    { start: 23, img: 'open_president', fx: 0.5, fy: 0.47, z0: 1.04, z1: 1.1, dim: 0.1, caption: ['校长  孙雁飞', '2025 年毕业典礼暨学位授予仪式 · 2025.06.20'] },
    { start: 38, img: 'open_lm1', fx: 0.5, fy: 0.5, z0: 1.05, z1: 1.11, dim: 0.14 },
    { start: 53, img: 'open_lm2', fx: 0.5, fy: 0.5, z0: 1.04, z1: 1.13, dim: 0.16 },
  ],
  // 校徽分档：at 起跳帧，h 高度（像素），rot 角度，y 纵向位置（占画面高度的比例，默认居中）。
  // 校长一镜把校徽放到胸前，不挡脸；最后一档归正并收在 477 像素。
  emblemSteps: [
    { at: 0, h: 96, rot: -4 },
    { at: 23, h: 140, rot: 5, y: 0.63 },
    { at: 38, h: 214, rot: -5 },
    { at: 53, h: 300, rot: 4 },
    { at: 74, h: 477, rot: 0 },
  ],
};

// ── 简称显现 ────────────────────────────────────────────
export const REVEAL = {
  start: 143,
  abbr: 'WXU',
  full: 'WUXI UNIVERSITY',
  unfoldAt: 168,
  unfoldEnd: 184,
};

// ── 校园四景 ────────────────────────────────────────────
export const FOUR = {
  end: 218,
  cuts: [188, 196, 203, 211],
  label: 'CAMPUS',
  names: ['体育馆', '滨江大礼堂', '大学生活动中心', '图书馆'],
};

// ── 标准色／组合标识 ────────────────────────────────────
export const BRAND = {
  sizes: [0.044, 0.086, 0.128],
  grow: [
    [218, 224],
    [229, 235],
    [243, 250],
  ],
  reveal: [254, 266],
  frame: [260, 272],
};

// ── 科研检索 ────────────────────────────────────────────
export const SEARCH = {
  win: { x: 163, y: 146, w: 1594, h: 788 },
};
Object.assign(SEARCH, {
  crumb: 'wxu.research  /  search',
  title: '成果检索',
  titleEn: 'WXU RESEARCH INDEX',
  query: '全氟化合物  光催化脱氟',
  typeFrames: 11,
  rows: [
    { k: '期刊', v: 'Nature Communications' },
    { k: '第一单位', v: '无锡学院' },
    { k: '课题组', v: '钱杰书 教授课题组' },
    { k: 'PFOA 脱氟率', v: '58.4% → 90.2%', hi: true },
  ],
  rowAt: [286, 290, 294, 298],
  img: 'pfas_fig1',
  imgFit: 'contain',
  imgAt: 288,
  caption: '论文 FIG. 1 原图  ·  CC BY-NC-ND 4.0',
  found: 'RECORD FOUND  ·  DOI 10.1038/s41467-026-78192-7',
  foundAt: 301,
  dropAt: 306,
  pushAt: 313,
  card: {
    journal: 'Nature Communications',
    kind: 'ARTICLE  ·  2026',
    title: 'MOF-mediated cascade photoreactions under nanoconfinement for defluorination of per- and polyfluoroalkyl substances',
    img: 'pfas_fig3',
    doi: 'doi.org/10.1038/s41467-026-78192-7',
    note: '论文 Fig. 3 原图 · CC BY-NC-ND 4.0',
  },
});

// ── 学院星图 ────────────────────────────────────────────
// u、v 为星盘上的位置（-1 到 1），batch 为点亮批次，side 为名称在星点的哪一侧。
export const STARS = {
  start: 321,
  end: 383,
  boostAt: 336,
  center: '无锡学院',
  centerAt: 329,
  batchAt: [336, 351, 366],
  nodes: [
    { name: '物联网工程学院', u: -0.28, v: -0.38, batch: 0, side: 'l' },
    { name: '电子信息工程学院', u: 0.26, v: -0.5, batch: 0, side: 'r' },
    { name: '环境科学与工程学院', u: 0.3, v: 0.36, batch: 0, side: 'r' },
    { name: '自动化学院', u: -0.36, v: 0.4, batch: 0, side: 'l' },
    { name: '网络空间安全学院', u: -0.52, v: -0.06, batch: 1, side: 'l' },
    { name: '集成电路科学与工程学院', u: 0.44, v: -0.1, batch: 1, side: 'r' },
    { name: '大气与遥感学院', u: 0.06, v: 0.72, batch: 1, side: 'r' },
    { name: '交通与车辆工程学院', u: -0.08, v: -0.8, batch: 1, side: 'l' },
    { name: '数字经济与管理学院', u: -0.5, v: 0.74, batch: 2, side: 'l' },
    { name: '应急管理学院', u: 0.56, v: 0.7, batch: 2, side: 'r' },
    { name: '传媒与艺术学院', u: 0.54, v: -0.66, batch: 2, side: 'r' },
  ],
};

// ── 研究页 ──────────────────────────────────────────────
// 论文：Yang C., Xu L., Su L., Wu Y., Advanced Science 13(7), e17994，DOI 10.1002/advs.202517994。
export const PAPER = {
  crumb: 'wxu.research  /  electronic-information  /  paper',
  dept: '电子信息工程学院',
  nav: ['RESEARCH', 'PEOPLE', 'DEVICES'],
  section: 'RESEARCH ARTICLE  /  ADVANCED SCIENCE',
  title1: '神经形态器件',
  title2: '短时与长时记忆融合',
  title1Size: 104,
  title2Size: 76,
  byline: '杨成东 副教授等 · 无锡学院为唯一署名单位',
  pill: 'ADV. SCI.  ·  2025',
  pillW: 392,
  img: 'paper_fig',
  imgFit: 'contain',
  imgCaption: '论文 FIG. 1 原图  ·  CC BY 4.0',
  stat: { k: '软科中国大学排名', v: '第 319 位', src: 'SHANGHAIRANKING  ·  2026', note: '主榜；较 2022 年（第 494 位）上升 175 位' },
  t: {
    header: [386, 392],
    section: [391, 396],
    title: [395, 402],
    figure: [400, 410],
    subtitle: [407, 413],
    byline: [413, 418],
    journal: [418, 423],
    panel: [423, 431],
    index: [430, 437],
  },
};

// ── 工程页 ──────────────────────────────────────────────
export const PROJECT = {
  start: 449,
  overlayAt: 443,
  crumb: 'wxu.engineering  /  science-park',
  img: 'project_main',
  imgFx: 0.5,
  imgFy: 0.42,
  layers: ['园区实景', '标题', '依托高校', '指标'],
  label: 'NATIONAL UNIVERSITY SCIENCE PARK  /  WUXI',
  title: '传感网科技园',
  titleSize: 112,
  titleW: 760,
  subtitle: '无锡传感网国家大学科技园',
  byline: '依托高校：无锡学院 · 2022 年与无锡高新区签约共建',
  stat: { big: '2014', bigSize: 92, l1: '国家大学科技园', l2: '获评年份', s1: '出处：科技园官网', s2: 'SP.CWXU.EDU.CN' },
  t: {
    image: [448, 456],
    shade: [456, 462],
    label: [458, 463],
    title: [461, 468],
    subtitle: [467, 473],
    byline: [472, 478],
    rows: [454, 462, 469, 476],
    statBig: [478, 484],
    statText: [483, 489],
    statSrc: [488, 494],
  },
};

// ── 科研矩阵 ────────────────────────────────────────────
export const MATRIX = {
  start: 503,
  end: 561,
  cards: [
    { at: '0,1', label: 'INTEGRATED CIRCUITS  /  2023', title: '集成电路', sub: '集成电路科学与工程学院 · 2023 年揭牌', art: 'grid', tint: '#C38FBE' },
    { at: '1,1', label: 'CYBERSECURITY  /  TRAINING', title: '网络安全', sub: '江苏省网络空间安全实训基地', art: 'rings', tint: '#FDD469' },
  ],
  photos: [
    { img: 'open_lm2', label: '图书馆' },
    { img: 'motto_4', label: '车联网产业学院 · 实训' },
    { img: 'lm_gym', label: '体育馆' },
    { img: 'motto_1', label: '耕云种月' },
    { img: 'h_2023', label: '雷达车实训场' },
    { img: 'lm_hall', label: '滨江大礼堂' },
    { img: 'motto_2', label: '涤心廊' },
    { img: 'lm_center', label: '大学生活动中心' },
    { img: 'motto_3', label: '抱朴桥' },
    { img: 'open_lm1', label: '学校南门' },
  ],
};

// ── 点阵地标 ────────────────────────────────────────────
export const DOTS = {
  start: 561,
  end: 684,
  beats: [561, 576, 591, 606, 621],
  hotAt: 591,
  linesAt: 596,
  fillAt: 625,
  drawAt: 627,
  drawEnd: 662,
  pushAt: 672,
  links: [
    [0, -2],
    [1, -1.4],
    [2, -0.5],
    [3, 0],
    [1.4, 1.2],
    [-1.3, -1.3],
    [0.6, -3],
    [-1, 0.8],
  ],
};

// ── 校史卡 ──────────────────────────────────────────────
export const HISTORY = {
  start: 684,
  end: 814,
  first: 692,
  cards: [
    { year: '2002', title: '滨江学院创建', note: '前身：南京信息工程大学滨江学院', art: { text: '滨江学院', bg: '#2A2630', color: '#EDE7F2', size: 58 } },
    { year: '2016', title: '市校签约共建', img: 'h_2016', note: '6 月 17 日 · 合作共建框架协议', fy: 0.4 },
    { year: '2018', title: '无锡校区启用', img: 'h_2018', note: '9 月 17 日 · 首批 2545 名新生', fy: 0.42 },
    { year: '2021', title: '转设为无锡学院', note: '教育部 · 教发函〔2021〕12 号', art: { logo: 'combo_white', bg: '#6F2B75' } },
    { year: '2022', title: '共建国家大学科技园', img: 'h_2022', note: '10 月 24 日 · 与无锡高新区签约', titleSize: 40 },
    { year: '2023', title: '专精特新产业学院', img: 'h_2023', note: '车联网方向 · 工信部中小企业发展促进中心', fx: 0.3 },
    { year: '2024', title: '碳源汇实验室', note: '获批中国气象局重点开放实验室 · 共同依托', art: { text: 'CO₂', bg: '#1E2B38', color: '#8FC79A', size: 96, mono: true } },
    { year: '2025', title: 'C-AEB 场景发布', img: 'h_2025', note: '10 月 31 日 · 车联网（无锡）产业发展大会' },
  ],
};

// ── 任务牌 ──────────────────────────────────────────────
export const BOARD = {
  start: 814,
  end: 874,
  locks: [815, 831, 846, 861],
  ticker: 'WUXI UNIVERSITY   /   V2X SCENE',
  kicker: 'SCENE RELEASE   /   2025',
  title: 'C-AEB 协作式紧急制动',
  titleSize: 124,
  fieldGap: 520,
  fields: [
    { v: '2025.10.31', k: '场景发布', mono: true, size: 56 },
    { v: '无锡 · 锡山', k: '第六届车联网（无锡）产业发展大会' },
    { v: '物联网工程学院', k: '团队推出 · 基于 C-AEB 的 V2X 场景', hi: true },
  ],
};

// ── 高潮与署名 ──────────────────────────────────────────
// 场景：路口盲区，两轮车从遮挡物后进入路口。steps 三词出自锡东新城对该场景的表述。
export const CLIMAX = {
  start: 874,
  end: 961,
  beats: [876, 891, 906, 921],
  handoff: 936,
  openAt: 951,
  labelAt: 878,
  label: { title: 'C-AEB 协作式紧急制动', sub: '路口盲区 · 基于 C-AEB 的 V2X 场景' },
  steps: ['提前感知', '主动预警', '自动制动'],
  note: 'SCHEMATIC  /  示意动画，非实拍',
};

export const SIGN = {
  start: 961,
  end: 1032,
  lightAt: [966, 981],
  pushAt: 996,
  cutAt: 1008,
  label: { kicker: 'KEY LABORATORY   /   2025', title: '车路多模态感知与控制', sub: '江苏高校重点实验室 · 2025 年获批' },
  group1: [
    [0, 0.6],
    [1, 2.5],
    [1, 4.4],
    [0, 3.6],
  ],
  group2: [
    [2, 1.2],
    [3, 2.9],
    [3, 5.2],
    [2, 4.0],
    [4, 0.2],
  ],
};

// ── 校训与落版 ──────────────────────────────────────────
export const MOTTO = {
  start: 1032,
  end: 1103,
  cuts: [1032, 1044, 1056, 1068, 1080, 1092],
  phrases: ['尚德笃行', '求是鼎新'],
  shots: [
    { img: 'motto_1', fy: 0.42 },
    { img: 'motto_2' },
    { img: 'motto_3' },
    { img: 'motto_4', fy: 0.4 },
    { img: 'motto_5', fy: 0.4 },
    { img: 'motto_6' },
  ],
};

export const ENDING = {
  start: 1103,
  end: 1165,
  img: 'end_bg',
  logo: 'combo_white',
  logoH: 220,
  logoY: 0.4,
  fy: 0,
  dim: 0.4,
};
