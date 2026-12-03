<div align="center">

# gouache-picturebook-film

**用 100% 纯代码画一部欧洲独立绘本风动画短片——专为轻量 / Flash 编程模型打造的 Agent Skill**

**简体中文** | [English](./README.en.md)

</div>

![9-Shot Pure-Code Contact Sheet](./docs/preview_contact_sheet.jpg)

## 简介

**`gouache-picturebook-film`** 是一个可安装的 **Agent Skill**，内置干笔水粉 × 粗粉彩渲染引擎、锁定比例的角色与群像组件库、防翻车制作规范以及反 PPT 自动化质检工具。

你不需要准备任何外部图片、字体或 AI 视频模型——只要让支持 `SKILL.md` 的 AI 编程助手（哪怕是轻量级 / Flash 模型）安装本 Skill，它就能用 **100% 纯 HTML5 Canvas 2D 代码**，稳定复刻或从零创作出 `1920×1080 @ 30fps` 的治愈系绘本动画短片。

### 为什么做这个项目？

直接让大模型从零写 Canvas 动画，通常会踩四个坑：**塑料渐变画风**、**角色跨镜头崩脸**、**单文件太长被截断**、**退化成静态缩放 PPT**。这个 Skill 把「笔刷质感、角色锁脸、分幕模块化、运动量门禁、1080p 导出」全部封装成标准工作流，让轻量模型也能一次稳定出片。

## 快速开始（Quick Start）

### 1. 一行命令给你的 AI Agent 安装 Skill

在你的终端或 Agent 环境中通过 skills CLI 一行安装：

```bash
npx skills add yort-feng/gouache-picturebook-film
```

安装完成后，直接对你的编程助手说：

> 使用 `gouache-picturebook-film` skill，帮我创作一部 45 秒、8 幕的《京都雨后咖啡馆》治愈绘本短片，必须通过 `film_gate.mjs` 质检并导出 1080p MP4。

### 2. 30 秒本地体验内置参考短片

仓库内置了一部完整的 9 幕 48 秒参考短片《允许自己停下来的一天》（*A Day to Slow Down*），进入项目目录后可直接运行：

```bash
# 1. 浏览器实时预览（支持拖动进度条与按幕跳转）
npx serve .
# 访问 http://localhost:3000/film/dali_wind_film.html

# 2. 运行反 PPT 自动化质检（输出 3x3 九宫格预览到 output/qa/contact_sheet.png）
node engine/qa/film_gate.mjs --html ./film/dali_wind_film.html

# 3. 合成占位治愈配乐并导出原生 1080p @ 30fps MP4（需本机已安装 FFmpeg）
node engine/generate_bgm.mjs ./assets/bgm/dali_9shot_48s.wav 48
node engine/render_film.mjs \
  --html ./film/dali_wind_film.html \
  --out ./output/dali_wind_opensource_clean.mp4 \
  --bgm ./assets/bgm/dali_9shot_48s.wav
```

## 核心能力与工作原理

整个 Skill 由 4 层松耦合模块组成，兼顾视觉质感与轻量模型的执行稳定性：

| 模块 | 路径 | 解决什么问题 |
| :--- | :--- | :--- |
| **流程与护栏** | `SKILL.md` / `docs/style_recipe_gouache.md` | 锁定 6 步生产闭环、调色板、笔刷配方与防截断规范 |
| **水粉与角色引擎** | `engine/lib/gouache/` | 冷压纸纹、干笔颗粒、硬毛水波、8fps 线条呼吸感、主角锁脸与统一画风群像 |
| **反 PPT 门禁** | `engine/qa/film_gate.mjs` | 自动检测每幕帧间像素运动量（`motion >= 1.2`）与对比度，拦截静态幻灯片 |
| **双引擎导出器** | `engine/render_film.mjs` | 优先 Headless Chrome，macOS 沙盒受限时自动回退原生 CoreGraphics，输出标准 H.264 + AAC |

<details>
<summary><strong>展开查看技术实现细节（目录结构、舞台契约与物理接触机制）</strong></summary>

### 目录结构
```text
gouache-picturebook-film/
├── SKILL.md                          # Agent Skill 主入口（规则、契约与工作流）
├── README.md / README.en.md          # 中英双语说明文档
├── LICENSE                           # MIT 开源协议
├── .gitignore                        # 严格隔离 personal/ 与 output/
├── docs/
│   ├── style_recipe_gouache.md       # v1 干笔水粉 × 粗粉彩视觉配方卡
│   └── preview_contact_sheet.jpg     # 9 幕参考成片九宫格
├── engine/
│   ├── lib/gouache/                  # pf_engine / pf_girl_exact / xu_hongdou / dali_cast / dali_world / core / subtitles
│   ├── qa/film_gate.mjs              # 自动化运动量门禁与关键帧抓取
│   ├── generate_bgm.mjs              # 纯 Node.js 治愈系占位 WAV 合成器
│   └── render_film.mjs               # 原生 1920x1080 @ 30fps 离线渲染导出器
└── film/
    ├── dali_wind_film.html           # 轻量舞台合成器（仅 ~10KB，负责 0.45s 叠化转场）
    └── shots/                        # 分幕脚本（shots_act1.js / act2.js / act3.js，防模型截断）
```

### 关键工程设计
- **离屏图层烘焙（`PF.bakeLayer`）**：高开销的干笔建筑与山体静景只在首帧烘焙一次，每帧仅重绘云朵、花瓣、水波与角色，确保 1080p 流畅导出。
- **世界坐标物理接触防穿帮**：针对撑伞、倒茶握柄、前倾摸猫、双人骑行握把等高频穿帮点，统一用旋转矩阵反算世界坐标并控制遮挡层级，杜绝“隔空交互”。
- **舞台契约（Stage Contract）**：所有新剧集 HTML 只需暴露 `window.__render(tSec)`、`window.__renderFrame(frameIdx)`、`window.__SET_SUBTITLES(cues)`、`window.__STAGE_READY` 与 `window.__STAGE_INFO`，即可直接接入 QA 与导出流水线（完整加载顺序见 [`SKILL.md`](./SKILL.md)）。

</details>

## 内置参考作品（Showcase）

仓库自带 9 幕 48 秒完整示范短片《允许自己停下来的一天》（`film/dali_wind_film.html`），展示从开场抓人到情绪收尾的完整节奏：

1. **S01 有风小院**（`0.0–6.0s`）：花瓣轻掠草帽，海鹦鹉停驻帽顶（*In Medias Res* 开场）
2. **S02 雨夜街角**（`6.0–9.5s`）：欧洲绘本透视雨夜书店，匆匆伞影与水洼倒影
3. **S03 露台清茶**（`9.5–13.5s`）：远眺山海的木质露台，女主人倾倒热茶
4. **S04 花巷橘猫**（`13.5–18.5s`）：石墙晒太阳的小橘猫与轻抚互动
5. **S05 洱海骑行**（`18.5–25.5s`）：多层视差环湖骑行、满筐玫瑰与领航飞鸟
6. **S06 金光闭眼**（`25.5–29.5s`）：暖金逆光特写，感受微风拂面
7. **S07 草坡手账**（`29.5–35.0s`）：同伴相伴野餐，手账本里实时呈现云海小水彩
8. **S08 日落扶帽**（`35.0–41.5s`）：熔金色落日湖面，风吹裙摆扶帽远眺
9. **S09 星夜暖灯**（`41.5–48.0s`）：深蓝星空、摇曳灯笼与暖灯欢聚剪影

## 路线图（Roadmap）

- [x] **v1.0 — 干笔水粉 × 粗粉彩签名画风闭环**
  - 完整水粉笔刷引擎、主角锁脸与统一画风群像库
  - 9 幕 48s 参考短片、反 PPT 门禁与 1080p 原生导出
  - Agent Skill 规范（`SKILL.md`）与中英双语文档
- [ ] **v1.1 — 创作效率与音画打磨**
  - 一键生成新剧集骨架的脚手架命令（自动初始化舞台与 3 幕模板）
  - 支持外部配音与 BGM 自动 `-14 LUFS` 响度标准化混音参数
  - 角色配色/服饰配置化，无需手改绘制代码即可换装
- [ ] **v1.2 — 多画幅与新场景包**
  - 原生支持 `9:16` 竖屏、`3:4` 小红书比例与 `16:9` 横屏自适应构图
  - 新增通用绘本场景组件库（雨后咖啡馆、海边电车、冬日暖屋）
- [ ] **v2.0 — 多画风与轻量模型评测基准**
  - 扩展第二套签名画风（湿画法真水彩 / 手工剪纸拼贴）
  - 提供轻量 / Flash 模型自动化评测集，量化单次生成的 QA 一次通过率

## 参与贡献（Contributing）

欢迎提交 Issue 或 Pull Request！你可以从这些方向参与：
- 新增纯代码场景组件（建筑、植物、动物、天气特效）
- 优化角色动作库或补充新的视觉配色配方
- 分享你用轻量 / Flash 模型基于本 Skill 创作的新短片

提交代码请遵循 **Conventional Commits（阮一峰英文规范）**，例如 `feat(world): add coastal tram prop`、`fix(cast): align tea cup grip`。个人字幕、封面与导出视频请统一放在已被 `.gitignore` 忽略的 `personal/` 与 `output/` 目录中。

## 开源协议与致谢

- **License**：[MIT License](./LICENSE)（欢迎自由复用引擎与 Skill 创作新短片）
- **出品与导演**：Created by **阿序英语自习室** · Directed by **Bruce玩AI**
- **联合制作**：Built with **Google Gemini 4 Carbon & Neon**
- **人物形象灵感致谢**：参考短片主角「许豆豆」的人物形象灵感来源于 X 创作者 **Vamsi Batchu（`@vamsibatchuk`）** 发布的[原作品](https://x.com/vamsibatchuk/status/2121846407950639541/video/1)。
