# 无锡学院全校综合宣传片

一支 38.83 秒的快剪宣传片和它的可编辑工程。按《高校快剪宣传片复刻手册》和清华第四版母版制作：沿用母版音乐、时长、17 段分镜和关键帧，内容全部换成无锡学院自己的校长、地标、科研与工程。

- 成片：`output/无锡学院宣传片_1080p.mp4`（1920×1080，30 fps，1165 帧，带母版音轨）
- 分镜与复核记录：[`docs/分镜.md`](docs/分镜.md)
- 素材与事实出处：[`docs/素材出处.md`](docs/素材出处.md)，机器可读版在 `assets/credits.json`
- 以本片为母版的复刻手册：[`docs/高校快剪宣传片复刻手册.md`](docs/高校快剪宣传片复刻手册.md)；对照母版的分镜说明：`docs/无锡学院宣传片分镜说明.docx`

公开发布前请先看 `docs/素材出处.md` 开头的“使用前须知”：学校网站的照片、校徽和母版音乐都需要向权利人确认授权，两张《Nature Communications》论文图是非商业、禁止改编的许可。

## 工程怎么工作

整支片子由 `src/film.js` 的 `drawFrame(ctx, frame, env)` 一帧一帧画在 1920×1080 的 Canvas 上，同一份代码既在浏览器里预览，也在 Node 里逐帧导出。画面只由帧号决定，任何一帧都能单独重画。

```
src/content.js      分镜边界、各镜文案、校史八卡、高潮项目   ← 换内容先改这里
src/film.js         十六闪文案、分镜调度
src/landmark.js     地标线稿（图书馆）的笔画
src/scenes/         17 段镜头的画法（a_opening … l_motto）
src/lib.js          缓动、文字、图片、镜头等公共函数
src/preview/        浏览器预览页
assets/img/         校徽标识与照片；assets/manifest.json 登记每张图的键名
assets/audio/       母版音轨
assets/fonts/       思源宋体、思源黑体、JetBrains Mono（均为 OFL）
assets/credits.json 每张图、每句十六闪、每条上屏事实的出处
scripts/render.mjs  逐帧渲染并经 FFmpeg 合成 MP4
scripts/still.mjs   导出单帧或拼版，用于核对
scripts/check.mjs   成片体检
```

## 运行

需要 Node 20 以上；导出和体检还需要系统里有 `ffmpeg` 和 `ffprobe`。

```bash
npm install

npm run dev       # 预览页：http://127.0.0.1:4317
npm run render    # 导出 output/无锡学院宣传片_1080p.mp4（约半分钟）
npm run check     # 体检：规格、帧数、音轨、硬切帧、定格与黑尾
```

预览页跟着音轨播放，可以拖动时间线、按分镜跳转、循环单个分镜、逐帧步进（← →，按住 Shift 一次 15 帧，空格播放或暂停），也可以把当前帧存成 PNG。

只导出一段或几帧：

```bash
npm run render -- --from 272 --to 321 --out output/tmp/clip.mp4   # 一段，无声
npm run still -- 306 321 336                                       # 单帧 PNG，存到 output/tmp/
npm run still -- --sheet beats.jpg --cols 4 876,891,906,921        # 拼版
```

## 改内容

| 要改的东西 | 位置 |
|---|---|
| 校名、简称、标准色 | `src/content.js` 的 `SCHOOL`、`REVEAL`；色板在 `src/lib.js` 的 `PAL` |
| 开场照片、校长身份说明、校徽分档 | `OPENING` |
| 十六闪的句子、字体、底色 | `src/film.js` 的 `FLASHES`；校名固定从同一位置起笔 |
| 四选项、星图学院 | `FOUR`、`STARS` |
| 检索页、研究页、工程页的文案和配图 | `SEARCH`、`PAPER`、`PROJECT` |
| 校史八卡 | `HISTORY.cards`；最后一张要对应任务牌和高潮 |
| 任务牌、高潮标签、署名 | `BOARD`、`CLIMAX`、`SIGN` |
| 校训与落版 | `MOTTO`、`ENDING` |
| 地标线稿 | `src/landmark.js` |
| 换图 | 把文件放进 `assets/img/photo/`，在 `assets/manifest.json` 登记键名，并在 `assets/credits.json` 和 `docs/素材出处.md` 记下出处 |

分镜边界和关键帧（`SCENES` 与各段里的帧号）跟着母版音乐的鼓点走，换内容时不要动。改完先在预览页看，再 `npm run render` 和 `npm run check`。

高潮一段（`src/scenes/k_climax.js`）是示意动画：公开资料里没有 C-AEB 场景的实车影像和参数，画面只表现“路口盲区：提前感知、主动预警、自动制动”，不含任何数值。拿到实拍素材后可以整段替换。

## 母版

分镜、节奏和音乐来自 [HaoYuanxinn/tsinghua-promo-prompts](https://github.com/HaoYuanxinn/tsinghua-promo-prompts) 的《高校快剪宣传片复刻手册》与 `清华大学宣传片_v4.mp4`。
