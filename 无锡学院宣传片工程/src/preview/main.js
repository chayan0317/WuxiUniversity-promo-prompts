// 浏览器预览：与 scripts/render.mjs 调用同一个 drawFrame，画面逐帧一致。
// 播放时以音轨时间为准取帧，暂停时可逐帧步进。
import './style.css';
import manifest from '../../assets/manifest.json';
import audioUrl from '../../assets/audio/master.m4a?url';
import { drawFrame, sceneAt } from '../film.js';
import { SCENES, TOTAL, FPS } from '../content.js';

const imageUrls = import.meta.glob('../../assets/img/**/*.{png,jpg,jpeg,webp}', { eager: true, query: '?url', import: 'default' });

const $ = (id) => document.getElementById(id);
const canvas = $('film');
const ctx = canvas.getContext('2d');
const status = $('status');
const controls = ['play', 'prev', 'next', 'save', 'scrub'].map($);

const audio = new Audio(audioUrl);
audio.preload = 'auto';

let frame = 0;
let playing = false;
let env = null;
let raf = 0;

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error(url));
    im.src = url;
  });
}

async function createEnv() {
  const img = {};
  const missing = [];
  await Promise.all(
    Object.entries(manifest.images).map(async ([key, rel]) => {
      const url = imageUrls[`../../assets/${rel}`];
      if (!url) {
        missing.push(rel);
        return;
      }
      try {
        img[key] = await loadImage(url);
      } catch {
        missing.push(rel);
      }
    }),
  );
  const fonts = ['500 40px "WX Serif"', '700 40px "WX Serif"', '400 40px "WX Sans"', '500 40px "WX Sans"', '700 40px "WX Sans"', '400 40px "WX Mono"', '500 40px "WX Mono"', '700 40px "WX Mono"'];
  await Promise.all(fonts.map((f) => document.fonts.load(f, '无锡学院 WXU 0123')));
  return {
    img,
    missing,
    createCanvas(w, h) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      return c;
    },
  };
}

function show(f) {
  frame = Math.max(0, Math.min(TOTAL - 1, Math.round(f)));
  drawFrame(ctx, frame, env);
  const s = sceneAt(frame);
  $('scrub').value = String(frame);
  $('frameNo').textContent = `帧 ${frame}`;
  $('timecode').textContent = `${(frame / FPS).toFixed(2).padStart(5, '0')} s`;
  $('sceneName').textContent = s.name;
  document.querySelectorAll('[data-scene]').forEach((el) => el.classList.toggle('on', el.dataset.scene === s.id));
}

function tick() {
  if (!playing) return;
  let f = Math.floor(audio.currentTime * FPS + 0.0001);
  if ($('loop').checked) {
    const s = sceneAt(frame);
    if (f >= s.end || f < s.start) {
      audio.currentTime = s.start / FPS;
      f = s.start;
    }
  }
  if (f >= TOTAL || audio.ended) {
    pause();
    show(TOTAL - 1);
    return;
  }
  if (f !== frame) show(f);
  raf = requestAnimationFrame(tick);
}

async function play() {
  if (frame >= TOTAL - 1) frame = 0;
  audio.currentTime = frame / FPS;
  try {
    await audio.play();
  } catch {
    status.hidden = false;
    status.classList.add('error');
    status.textContent = '音轨无法播放。请点一下页面后重试。';
    return;
  }
  status.hidden = true;
  playing = true;
  $('play').textContent = '暂停';
  raf = requestAnimationFrame(tick);
}

function pause() {
  playing = false;
  audio.pause();
  cancelAnimationFrame(raf);
  $('play').textContent = '播放';
}

function seek(f) {
  if (playing) pause();
  show(f);
}

function buildSceneList() {
  const list = $('sceneList');
  const bands = $('bands');
  SCENES.forEach((s, i) => {
    const li = document.createElement('li');
    li.dataset.scene = s.id;
    const b = document.createElement('button');
    b.innerHTML = `<span class="no">${String(i + 1).padStart(2, '0')}</span><span>${s.name}</span><span class="fr">${s.start}–${s.end}</span>`;
    b.addEventListener('click', () => seek(s.start));
    li.append(b);
    list.append(li);
    const band = document.createElement('span');
    band.dataset.scene = s.id;
    band.style.flex = String(s.end - s.start);
    band.title = `${s.name}（${s.start}–${s.end} 帧）`;
    band.addEventListener('click', () => seek(s.start));
    bands.append(band);
  });
}

$('play').addEventListener('click', () => (playing ? pause() : play()));
$('prev').addEventListener('click', () => seek(frame - 1));
$('next').addEventListener('click', () => seek(frame + 1));
$('scrub').addEventListener('input', (e) => seek(Number(e.target.value)));
$('mute').addEventListener('change', (e) => (audio.muted = e.target.checked));
$('save').addEventListener('click', () => {
  canvas.toBlob((blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `wxu_f${String(frame).padStart(4, '0')}.png`;
    a.click();
    URL.revokeObjectURL(a.href);
  }, 'image/png');
});
window.addEventListener('keydown', (e) => {
  if (!env || e.target.matches('input[type="checkbox"]')) return;
  const step = e.shiftKey ? 15 : 1;
  if (e.code === 'Space') {
    e.preventDefault();
    playing ? pause() : play();
  } else if (e.code === 'ArrowLeft') {
    e.preventDefault();
    seek(frame - step);
  } else if (e.code === 'ArrowRight') {
    e.preventDefault();
    seek(frame + step);
  }
});

buildSceneList();
createEnv()
  .then((e) => {
    env = e;
    controls.forEach((c) => (c.disabled = false));
    if (e.missing.length) {
      status.classList.add('error');
      status.textContent = `有 ${e.missing.length} 张素材没有载入：${e.missing.slice(0, 3).join('、')}${e.missing.length > 3 ? ' 等' : ''}。画面中对应位置会显示灰块。`;
      setTimeout(() => (status.hidden = true), 4000);
    } else {
      status.hidden = true;
    }
    show(0);
  })
  .catch((err) => {
    status.classList.add('error');
    status.textContent = `载入失败：${err.message}。请确认 assets 目录完整后刷新。`;
  });
