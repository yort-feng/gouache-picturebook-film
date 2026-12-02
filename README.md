<div align="center">

# Watercolor Picture-Book Film Engine
### 当代欧洲独立绘本 · 干笔水粉 × 粗粉彩 · 100% 纯代码动画短片引擎

**简体中文** | [English](./README.en.md)

</div>

![9-Shot Pure-Code Contact Sheet](./docs/preview_contact_sheet.jpg)

一个 **100% 纯代码**（`HTML5 Canvas 2D` + Node.js 程序化音频）的治愈系绘本动画引擎与 48 秒参考短片（*《允许自己停下来的一天 / A Day to Slow Down》· 许豆豆的大理一日手账 · 9 幕 · 1920×1080 @ 30fps*）。

全片**零外部图片、零外部字体、零 SVG/Base64、零 AI 视频模型、零硬编码字幕**。所有冷压水彩纸纹、干笔水粉笔触、蜡笔腮红、角色骨骼与多幕景别运动全部通过代码实时绘制，并内置面向 AI 编程智能体（包括轻量 / Flash 模型）的 [`SKILL.md`](./SKILL.md) 生产规范与自动化反 PPT 质量门禁。

## 核心特性

- **单一签名画风打磨到极致**：锁定「当代欧洲独立绘本 · 干笔水粉 × 粗粉彩」美学配方（详见 [`docs/style_recipe_gouache.md`](./docs/style_recipe_gouache.md)），具备冷压水彩纸纹、干笔颗粒（`grit`）、硬毛笔刷（`bristle`）与 6fps 线条呼吸感（`V3 boil`）。
- **角色与群像风格完全统一**：主角与海鹦鹉采用锁定比例的模块（`pf_girl_exact.js` / `xu_hongdou.js`），配角（白族茶室女主人、骑行/野餐同伴）共享同一套干笔水粉面部绘制管线（`dali_cast.js`），头宽 1:1 对齐、无违和描边。
- **开箱即用的反 PPT 质量门禁**：运行 `engine/qa/film_gate.mjs` 自动检测 9 幕动画的帧间像素运动量、自动生成 3×3 九宫格预览与单幕关键帧，防止画面退化成静态幻灯片。
- **零依赖原生 1080p 导出**：支持本地浏览器交互预览，并通过 `engine/render_film.mjs` 与 `engine/generate_bgm.mjs` 一键渲染 `1920×1080 @ 30fps`（`H.264 yuv420p` + `AAC`）干净母版（macOS 沙盒环境下自动支持原生 CoreGraphics 渲染回退）。
- **面向 AI Agent / Flash 编程模型友好**：仓库内自带 [`SKILL.md`](./SKILL.md) 与模块化分镜架构，支持轻量编程模型复用笔刷库与角色组件快速扩展新剧集。

## 目录结构

```text
watercolor-picturebook/
├── README.md                         # 项目说明（默认中文）
├── README.en.md                      # Project documentation (English)
├── SKILL.md                          # AI Agent / Flash 编程模型工作流与防错规范
├── .gitignore                        # 严格隔离 personal/ 与 output/ 等个人与渲染产物
├── docs/
│   ├── style_recipe_gouache.md       # v1 干笔水粉 × 粗粉彩视觉配方卡
│   └── preview_contact_sheet.jpg     # 9 幕纯代码成片九宫格预览图
├── engine/
│   ├── lib/gouache/
│   │   ├── pf_engine.js              # 冷压纸纹、干笔颗粒、硬毛笔刷、线条呼吸与图层烘焙
│   │   ├── pf_girl_exact.js          # 锁定 1:1 比例的主角与海鹦鹉组件
│   │   ├── core.js                   # 确定性伪随机数、缓动曲线与基础纸张工具
│   │   ├── dali_world.js             # 苍山、洱海、三角梅、白鸽、橘猫、单车等场景库
│   │   ├── xu_hongdou.js             # 主角多姿态封装（站立、撑伞、喝茶、摸猫、骑行、写生）
│   │   ├── dali_cast.js              # 统一画风配角库与自由飞翔/栖息海鹦鹉
│   │   └── subtitles.js              # 可选外挂字幕渲染器（默认关闭，开源母版保持纯净）
│   ├── qa/
│   │   └── film_gate.mjs             # 自动化反 PPT 运动量检测 + 关键帧与九宫格生成
│   ├── generate_bgm.mjs              # 纯 Node.js 治愈系占位 WAV 配乐合成器
│   └── render_film.mjs               # 原生 1920×1080 @ 30fps H.264 + AAC 导出器
└── film/
    ├── dali_wind_film.html           # 舞台合成器、0.45s 叠化转场与交互播放器
    └── shots/
        ├── shots_act1.js             # S01 有风小院 · S02 雨夜街角 · S03 露台清茶
        ├── shots_act2.js             # S04 花巷橘猫 · S05 洱海骑行 · S06 金光闭眼
        └── shots_act3.js             # S07 草坡手账 · S08 日落扶帽 · S09 星夜暖灯
```

## 参考短片分镜（9 幕 · 48.0 秒）

| 镜头 | 时间轴 | 景别 | 场景与核心动作 |
| :--- | :--- | :--- | :--- |
| **S01** | `0.0–6.0s` | MCU | **有风小院 · 花瓣掠帽**：三角梅花瓣飘落轻掠草帽，海鹦鹉栖息帽顶（In Medias Res 开场） |
| **S02** | `6.0–9.5s` | MS | **雨夜街角 · 暖灯疾行**：欧洲绘本透视雨夜书店街角，匆匆伞影与水洼倒影，主角持黄伞伫立 |
| **S03** | `9.5–13.5s` | MCU | **露台清茶 · 双人对视**：远眺苍山洱海的木质露台，白族女主人倾倒陶壶热茶，海鹦鹉落于木栏 |
| **S04** | `13.5–18.5s` | MS | **花巷石墙 · 橘猫伸腰**：青石花巷与白族雕花木窗，主角俯身轻抚石墙上晒太阳的小橘猫 |
| **S05** | `18.5–25.5s` | MLS | **洱海廊道 · 迎风骑行**：多层视差环湖骑行，满筐玫瑰花、同行伙伴与展翅领航的海鹦鹉 |
| **S06** | `25.5–29.5s` | ECU | **金光逆风 · 闭眼呼吸**：暖金逆光特写，发丝随风轻扬，海鹦鹉掠过云空 |
| **S07** | `29.5–35.0s` | MLS | **草坡手账 · 写生云朵**：绿坡野餐篮与同伴相伴，手账本里实时呈现苍山洱海小水彩 |
| **S08** | `35.0–41.5s` | WS | **洱海日落 · 扶帽背影**：熔金色落日湖面，风吹裙摆，主角抬手扶帽远眺 |
| **S09** | `41.5–48.0s` | LS | **星夜小院 · 暖灯欢聚**：深蓝星空与摇曳灯笼，窗内友人剪影、萤火微光与屋檐海鹦鹉 |

## 快速开始

### 1. 浏览器交互预览
在项目根目录启动任意静态服务（或直接用浏览器打开 `film/dali_wind_film.html`），即可自由拖动进度条、按镜头跳转预览：

```bash
npx serve .
# 打开 http://localhost:3000/film/dali_wind_film.html
```

### 2. 运行自动化质量门禁（QA）
```bash
node engine/qa/film_gate.mjs --html ./film/dali_wind_film.html
```
运行完成后会在 `output/qa/` 下生成检测报告 `film_gate_report.json`、单幕关键帧 `shots/S01.png`–`S09.png` 及 3×3 九宫格 `contact_sheet.png`。

### 3. 生成零依赖占位背景音乐（WAV）
```bash
node engine/generate_bgm.mjs ./assets/bgm/dali_9shot_48s.wav 48
```

### 4. 导出 1080p @ 30fps 成片（需要 Node.js + FFmpeg）
```bash
# 导出干净的开源母版（零硬编码字幕）
node engine/render_film.mjs \
  --html ./film/dali_wind_film.html \
  --out ./output/dali_wind_opensource_clean.mp4 \
  --bgm ./assets/bgm/dali_9shot_48s.wav

# 可选：挂载本地自定义字幕 JSON（personal/ 目录默认被 .gitignore 忽略）
node engine/render_film.mjs \
  --html ./film/dali_wind_film.html \
  --out ./output/dali_wind_subtitled.mp4 \
  --bgm ./assets/bgm/dali_9shot_48s.wav \
  --subtitles ./personal/subtitles.json
```

## 开源目录卫生说明

- `personal/`（个人字幕、配音、封面、历史实验归档）与 `output/`（导出的 `.mp4` 视频、QA 截图）已通过 `.gitignore` 严格隔离，不会污染开源仓库。
- 如需让 AI 编程助手基于本引擎续写新分镜，请直接引导它先阅读根目录下的 [`SKILL.md`](./SKILL.md) 与 [`docs/style_recipe_gouache.md`](./docs/style_recipe_gouache.md)。

## 致谢与出品

- **出品与导演**：Created by **阿序英语自习室** · Directed by **Bruce玩AI**
- **联合制作**：Built with **Google Gemini 4 Carbon & Neon**
- **人物形象灵感致谢**：片中主角许豆豆的人物形象灵感来源于 X 创作者 **Vamsi Batchu（`@vamsibatchuk`）** 发布的[原作品](https://x.com/vamsibatchuk/status/2121846407950639541/video/1)。
