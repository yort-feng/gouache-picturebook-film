<div align="center">

# gouache-picturebook-film
### 面向轻量 / Flash 编程模型的 100% 纯代码绘本动画 Agent Skill

**简体中文** | [English](./README.en.md)

</div>

![9-Shot Pure-Code Contact Sheet](./docs/preview_contact_sheet.jpg)

这是一个面向 AI 编程智能体的 **Agent Skill**（包含完整创作流程、防错规范、干笔水粉引擎、角色与群像组件库、反 PPT 质量门禁与 1080p 导出管线），核心目标是：**让轻量级 / Flash 编程模型在安装本 Skill 后，也能零外部素材稳定复刻或创作出同风格、电影级质感的治愈系绘本短片。**

### 为什么需要这个 Skill？

直接让大模型裸写 HTML5 Canvas 动画通常会遇到四个典型翻车点：
1. **画风塑料感**：退化成平滑 `linearGradient` 和生硬 `fillRect`，没有纸张肌理与手绘笔触；
2. **角色每幕崩坏**：不同分镜里主角头身比失调、脸型漂移、配角与主角画风割裂；
3. **长文件截断**：轻量模型单次输出长度受限，把全片塞进单个 HTML 极易写崩；
4. **退化成静态 PPT**：只做简单的画面缩放平移，缺少真实动态与物理接触校验。

本 Skill 将上述难题全部前置沉淀为**标准化规则（`SKILL.md`）+ 视觉配方卡（`docs/style_recipe_gouache.md`）+ 模块化底层引擎（`engine/`）+ 自动化门禁（`film_gate.mjs`）**，模型只需遵循规范按幕拼装，即可稳定输出原生 `1920×1080 @ 30fps` 干净成片。

## 一、如何安装与使用（Skill 接入）

### 安装 Skill
将本仓库目录作为 Skill 导入或复制到支持 `SKILL.md` 规范的 AI 编程工具（如 Claude Code、Cursor、Codex、Gemini CLI 等）的 Skills 目录中，确保工具可以读取根目录的 [`SKILL.md`](./SKILL.md) 以及同级的 `docs/`、`engine/` 目录。

### 给轻量 / Flash 模型的提示词示例

- **复刻与验证参考短片**：
  > 请阅读 `SKILL.md` 和 `docs/style_recipe_gouache.md`，运行 `engine/qa/film_gate.mjs` 校验 `film/dali_wind_film.html`，确认 9 幕全部通过后导出 1080p 干净母版。
- **创作全新同风格短片**：
  > 使用 `gouache-picturebook-film` skill，创作一部 45 秒、8 幕的《京都雨后咖啡馆》治愈绘本短片。严格复用 `pf_engine.js` 笔刷与 `XuHongdouRig` 角色体系，按幕拆分为 `film/shots/` 模块，必须全部通过 `film_gate.mjs` 运动量门禁并导出 `1920×1080 @ 30fps` MP4。

## 二、标准生产流程（6-Step Agent Pipeline）

本 Skill 强制要求模型按以下 6 步闭环执行，避免跳步导致的视觉回归：

1. **读取规范与配方**：先读 [`SKILL.md`](./SKILL.md) 锁定工程边界，再读 [`docs/style_recipe_gouache.md`](./docs/style_recipe_gouache.md) 获取调色板、纸张类型与笔刷参数。
2. **分镜节奏规划（`8–9` 幕 · `45–52s`）**：采用「`3.5–4.0s` 触感特写/空镜 + `5.0–7.0s` 呼吸中远景」交替节拍，用一条统一视觉线索（如风与飘落花瓣）串联三幕结构。
3. **模块化分幕实现**：主舞台 `film/*.html` 仅做时间轴调度与 `0.45s` `smoothstep` 双缓冲叠化（约 10KB），每个分镜文件（`shots_act1.js`–`shots_act3.js`）只承载 3 幕代码，彻底规避轻量模型上下文与输出截断。
4. **反 PPT 自动化门禁（必过）**：运行 `engine/qa/film_gate.mjs`，校验每一幕的帧间像素差分运动量（`motion >= 1.2`）与对比度（`lumaStd >= 12.0`），并生成单幕关键帧与 3×3 九宫格供视觉抽查。
5. **程序化背景音乐合成**：通过纯 Node.js 脚本 `engine/generate_bgm.mjs` 生成零版权风险的治愈系占位 WAV（正式发布时也可替换为任意外部配乐）。
6. **原生 1080p 导出与终验**：调用 `engine/render_film.mjs` 逐帧渲染并封装为 `H.264 (yuv420p) + AAC (+faststart)`，最后用 `ffprobe` 校验分辨率、帧率、时长与编码格式。

## 三、核心规范与防错护栏（Guardrails）

为了保证轻量 / Flash 模型不跑偏，`SKILL.md` 内置了 6 条硬约束：

| 规范项 | 强制要求 | 解决的问题 |
| :--- | :--- | :--- |
| **100% 纯代码** | 零外部图片、零外部字体、零 SVG/Base64、零 AI 视频模型 | 跨平台 100% 可复现，无资源失效或版权风险 |
| **严禁降级媒介** | 所有色块与笔触必须走 `PF.gouache` / `PF.field` / `PF.handLine` / `PF.bristle` | 杜绝模型偷懒写 `fillRect` 或塑料平滑渐变 |
| **主角锁脸与头身比** | 严禁在分镜里重画主角五官，统一调用 `XuHongdouRig` / `PFGirlExact` | 保证全片 9 幕主角形象与比例 1:1 稳定 |
| **群像风格统一** | 所有配角必须复用 `dali_cast.js` 中的 `paintPFStyleHead` 面部管线 | 杜绝配角出现违和黑描边或头宽失调 |
| **强制真实动效** | 每幕必须包含视差、水流、落花、车轮、呼吸、眨眼、雨滴或灯火等程序化运动 | 防止退化成静态缩放 PPT，硬性通过 `film_gate.mjs` |
| **开源与个人隔离** | 严禁将字幕硬编码进开源 HTML；个人字幕/配音/封面统一放入 `personal/` | 保持开源母版纯净，个人发布通过 `--subtitles` 按需挂载 |

### 舞台契约（Stage Contract）与模块加载顺序
任何基于本 Skill 新建的短片 HTML 必须按以下顺序依次引入引擎与分镜模块：

1. `engine/lib/gouache/pf_engine.js`（核心纸纹与干笔水粉笔刷引擎）
2. `engine/lib/gouache/pf_girl_exact.js`（1:1 锁定主角与海鹦鹉组件）
3. `engine/lib/gouache/core.js`（确定性 PRNG、缓动与纸张资产）
4. `engine/lib/gouache/dali_world.js`（山海、建筑、花丛、单车、橘猫等世界道具）
5. `engine/lib/gouache/xu_hongdou.js`（多姿态主角封装）
6. `engine/lib/gouache/dali_cast.js`（统一画风配角与自由海鹦鹉）
7. `engine/lib/gouache/subtitles.js`（可选外挂字幕渲染器）
8. `film/shots/shots_act1.js` → `shots_act2.js` → `shots_act3.js`（分幕脚本）

同时必须暴露 5 个全局钩子，供 QA 门禁与 1080p 导出器直接调用：
- `window.__render(tSec)`：确定性渲染任意时间点 `tSec`
- `window.__renderFrame(frameIdx)`：确定性渲染第 `frameIdx` 帧（`frameIdx / 30`）
- `window.__SET_SUBTITLES(cues)`：运行时可选字幕注入接口（默认 `null`）
- `window.__STAGE_READY = true`：舞台就绪标记
- `window.__STAGE_INFO`：`{ totalFrames, totalSec, fps: 30, width, height, shots: [{ id, title, start, end }] }`

## 四、技术实现细节（Engine Deep Dive）

### 1. 干笔水粉 × 粗粉彩渲染引擎（`engine/lib/gouache/pf_engine.js`）
- **冷压纸纹底层**：程序化生成双倍频冷压水彩纸资产（日光 `warmPaper`、雨夜 `coolPaper`、黄昏 `duskPaper`），并在每幕结束时调用 `applyPaperFinish(..., 0.22)` 将颜料“吃”进纸纹肌理中。
- **确定性笔刷体系**：基于固定种子 PRNG（`core.js`）驱动 `PF.gouache`（干笔颗粒 `grit` + 暗/亮双层叠色 `streaks`）、`PF.field`（多色草坡与野花）、`PF.bristle`（5 束硬毛水波笔刷）与 `PF.crayonBlush`（蜡笔晕染），确保任意时刻回放或多线程分帧渲染完全一致。
- **手绘线条呼吸感（Line Boil）**：通过 `setBoilFrame(t, 8)` 与 `PF.V3` 以 8fps 驱动 3 帧微幅轮廓抖动，模拟传统手工逐帧绘本的有机生命力。
- **离屏图层烘焙（`PF.bakeLayer`）**：将高开销的干笔建筑、山体、地面静态层在首次调用时烘焙进离屏 Canvas 缓存，逐帧渲染时仅动态叠加云层、花瓣、角色动作与光影，使 1080p 渲染速度提升数倍。

### 2. 角色骨骼与物理接触校准（`xu_hongdou.js` / `dali_cast.js`）
- **多姿态主角封装**：内置 `idle`、`umbrella`、`tea`、`pet_cat`、`cycle`、`sketch` 等动作模式，海鹦鹉默认与帽子解耦（仅在开场停驻帽顶，其余幕可自由停靠栏杆/墙头/屋檐或展翅滑翔）。
- **世界坐标物理接触防穿帮**：针对撑伞、倒茶、摸猫、骑行握把等高频穿帮点，采用旋转矩阵反算与层级重排（例如 S03 按茶壶倾角计算壶柄世界坐标 `(gripX, gripY)` 并将手部绘于壶柄之上；S04 按主角前倾角 `bodyLean` 反算手掌落点，精准贴合猫头），消除隔空交互与模型穿插。

### 3. 自动化 QA 门禁与双路径离线导出（`film_gate.mjs` / `render_film.mjs`）
- **反 PPT 门禁（`film_gate.mjs`）**：对每幕采样前、中、后 3 个时间点，计算像素平均绝对差（`motionAM` / `motionMB`）与亮度标准差（`lumaStd`），自动输出 JSON 报告、单幕 PNG 与 3×3 九宫格预览图。
- **双引擎无头渲染**：优先启动本地 HTTP + Headless Chrome 逐帧截取；当检测到沙盒端口受限（`EPERM`）或无 Chrome 环境时，在 macOS 下自动无缝回退至原生 CoreGraphics 多线程渲染管线，并通过 FFmpeg 合成 `H.264 (crf 18, yuv420p) + AAC (192k, +faststart)` 标准成片。

## 五、目录结构与本地复现

```text
gouache-picturebook-film/
├── SKILL.md                          # 核心 Skill 定义（Agent 入口）
├── README.md                         # 项目说明（默认中文）
├── README.en.md                      # Project documentation (English)
├── .gitignore                        # 严格隔离 personal/ 与 output/
├── docs/
│   ├── style_recipe_gouache.md       # v1 干笔水粉 × 粗粉彩视觉配方卡
│   └── preview_contact_sheet.jpg     # 9 幕参考成片九宫格预览图
├── engine/
│   ├── lib/gouache/                  # 笔刷引擎、主角/配角组件、场景库、可选字幕器
│   ├── qa/film_gate.mjs              # 反 PPT 运动量与对比度自动化门禁
│   ├── generate_bgm.mjs              # 纯 Node.js 治愈系占位 WAV 合成器
│   └── render_film.mjs               # 原生 1920×1080 @ 30fps 成片导出器
└── film/
    ├── dali_wind_film.html           # 9 幕参考短片舞台合成器与交互播放器
    └── shots/                        # 分幕脚本（shots_act1.js / act2.js / act3.js）
```

### 本地快速验证（以内置 9 幕 48 秒参考短片为例）

```bash
# 1. 浏览器交互预览（支持拖动与按幕跳转）
npx serve .
# 打开 http://localhost:3000/film/dali_wind_film.html

# 2. 运行反 PPT 自动化 QA（生成 output/qa/contact_sheet.png）
node engine/qa/film_gate.mjs --html ./film/dali_wind_film.html

# 3. 生成 48 秒程序化占位 WAV 背景音乐
node engine/generate_bgm.mjs ./assets/bgm/dali_9shot_48s.wav 48

# 4. 导出原生 1080p @ 30fps 干净母版（可选 --subtitles 挂载本地字幕）
node engine/render_film.mjs \
  --html ./film/dali_wind_film.html \
  --out ./output/dali_wind_opensource_clean.mp4 \
  --bgm ./assets/bgm/dali_9shot_48s.wav
```

## 致谢与出品

- **出品与导演**：Created by **阿序英语自习室** · Directed by **Bruce玩AI**
- **联合制作**：Built with **Google Gemini 4 Carbon & Neon**
- **人物形象灵感致谢**：参考短片主角「许豆豆」的人物形象灵感来源于 X 创作者 **Vamsi Batchu（`@vamsibatchuk`）** 发布的[原作品](https://x.com/vamsibatchuk/status/2121846407950639541/video/1)。
