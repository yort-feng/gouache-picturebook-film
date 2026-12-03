<div align="center">

# gouache-picturebook-film
### A 100% Pure-Code Picture-Book Animation Agent Skill Built for Lightweight / Flash Coding Models

[简体中文](./README.md) | **English**

</div>

![9-Shot Pure-Code Contact Sheet](./docs/preview_contact_sheet.jpg)

An installable **Agent Skill** packaging a complete production workflow, strict style/engineering guardrails, a dry-brush gouache Canvas 2D engine, a unified character & cast rig, an automated anti-slideshow QA gate, and a native 1080p MP4 exporter.

Its core purpose is simple: **enable even lightweight / Flash coding models to reliably reproduce or author brand-new healing picture-book short films in the exact same editorial style—with zero external images, zero fonts, and zero AI video models.**

### Why This Skill Exists

Asking an LLM to code an HTML5 Canvas animation from scratch usually fails in four predictable ways:
1. **Plastic Digital Look**: Collapses into smooth `linearGradient` fills and flat `fillRect` boxes with no paper tooth or hand-drawn texture.
2. **Character Drift Across Shots**: Head-to-body proportions break between shots, faces lose consistency, and supporting characters clash stylistically.
3. **Output Truncation**: Lightweight models truncate or lose coherence when trying to pack an entire multi-shot film into one monolithic HTML file.
4. **Static Slideshow (PPT) Motion**: Falls back to cheap pan/zoom over frozen scenes with broken physical contacts (floating hands, clipping props).

This skill eliminates those failure modes up front by combining **prescriptive rules (`SKILL.md`) + a visual recipe card (`docs/style_recipe_gouache.md`) + a modular gouache engine (`engine/`) + an automated motion QA gate (`film_gate.mjs`)** into a deterministic end-to-end pipeline.

## 1. Install & Use as an Agent Skill

### Installation
Import or copy this repository directory into the Skills folder of any AI coding agent supporting the `SKILL.md` standard (such as Claude Code, Cursor, Codex, or Gemini CLI), ensuring the agent can read [`SKILL.md`](./SKILL.md) alongside `docs/` and `engine/`.

### Example Prompts for Lightweight / Flash Models

- **Reproduce & Verify the Reference Film**:
  > Read `SKILL.md` and `docs/style_recipe_gouache.md`, run `engine/qa/film_gate.mjs` on `film/dali_wind_film.html`, confirm all 9 shots pass, and export the clean 1080p master MP4.
- **Create a Brand-New Film in the Same Style**:
  > Using the `gouache-picturebook-film` skill, create a 45-second, 8-shot healing picture-book short titled *Kyoto Cafe After Rain*. Reuse `pf_engine.js` brushes and the `XuHongdouRig` character system, split shots into modular `film/shots/` act files, pass `film_gate.mjs` 100%, and export a `1920×1080 @ 30fps` MP4.

## 2. End-to-End Production Workflow (6-Step Pipeline)

The skill enforces a deterministic 6-step loop to prevent visual regressions:

1. **Load Rules & Style Recipe**: Read [`SKILL.md`](./SKILL.md) for engineering boundaries and [`docs/style_recipe_gouache.md`](./docs/style_recipe_gouache.md) for curated palettes, paper stocks, and brush recipes.
2. **Storyboard Pacing (`8–9` Shots · `45–52s`)**: Alternate `3.5–4.0s` tactile inserts/close-ups with `5.0–7.0s` breathing wide/medium shots, linked by one recurring visual thread (e.g., wind + drifting petals).
3. **Modular Act Implementation**: Keep `film/*.html` as a lightweight timeline compositor with `0.45s` `smoothstep` dual-buffer cross-dissolves (~10KB). Split shot code into small act files (`shots_act1.js`–`shots_act3.js`, 3 shots each) so lightweight models never hit output truncation.
4. **Automated Anti-Slideshow QA Gate (Mandatory)**: Run `engine/qa/film_gate.mjs` to enforce real inter-frame pixel motion (`motion >= 1.2`) and luminance contrast (`lumaStd >= 12.0`), generating per-shot keyframes and a 3×3 contact sheet for visual review.
5. **Procedural Placeholder BGM**: Synthesize a zero-copyright healing WAV track via pure Node.js (`engine/generate_bgm.mjs`), or swap in your own score during final edit.
6. **Native 1080p Export & Verification**: Render frame-by-frame via `engine/render_film.mjs` into `H.264 (yuv420p) + AAC (+faststart)` and verify resolution, frame rate, codec, and duration with `ffprobe`.

## 3. Guardrails & Stage Contract

`SKILL.md` locks six non-negotiable guardrails for Flash / lightweight models:

| Guardrail | Requirement | Failure Prevented |
| :--- | :--- | :--- |
| **100% Pure Code** | Zero external images, fonts, SVG/Base64 assets, or AI video models | 100% deterministic reproducibility, zero broken assets |
| **No Medium Downgrades** | Paint through `PF.gouache`, `PF.field`, `PF.handLine`, `PF.bristle`, `PF.crayonBlush` | Prevents flat `fillRect` boxes and glossy digital gradients |
| **Locked Protagonist Rig** | Never redraw the protagonist's face in shot files; call `XuHongdouRig` / `PFGirlExact` | Preserves 1:1 facial likeness & editorial head-to-body ratio |
| **Unified Supporting Cast** | All side characters share `paintPFStyleHead` in `dali_cast.js` | Prevents mismatched outlines or inconsistent head widths |
| **Real Procedural Motion** | Every shot requires live motion (parallax, rain, steam, wheels, petals, eye tracking) | Blocks static slideshow / Ken-Burns PPT outputs |
| **Clean Open-Source Split** | Never hardcode subtitles in HTML; isolate personal assets in gitignored `personal/` | Keeps public masters clean; inject subtitles via `--subtitles` |

### Required Module Load Order & Stage Contract
Every film HTML must load engine and act modules in this exact sequence:

1. `engine/lib/gouache/pf_engine.js` (paper tooth & dry-brush gouache core)
2. `engine/lib/gouache/pf_girl_exact.js` (locked 1:1 protagonist & puffin rig)
3. `engine/lib/gouache/core.js` (deterministic PRNG, easing, paper stocks)
4. `engine/lib/gouache/dali_world.js` (mountains, lake, architecture, flora, props)
5. `engine/lib/gouache/xu_hongdou.js` (multi-pose protagonist wrappers)
6. `engine/lib/gouache/dali_cast.js` (unified-style cast & free-flying puffin)
7. `engine/lib/gouache/subtitles.js` (optional external subtitle renderer)
8. `film/shots/shots_act1.js` → `shots_act2.js` → `shots_act3.js` (modular act scripts)

And expose five global hooks so the QA gate and 1080p exporter attach cleanly:
- `window.__render(tSec)` — deterministic render at timestamp `tSec`
- `window.__renderFrame(frameIdx)` — deterministic render at `frameIdx / 30`
- `window.__SET_SUBTITLES(cues)` — optional runtime subtitle overlay (default `null`)
- `window.__STAGE_READY = true` — readiness flag
- `window.__STAGE_INFO` — `{ totalFrames, totalSec, fps: 30, width, height, shots: [{ id, title, start, end }] }`

## 4. Technical Implementation Details

### 1. Dry-Brush Gouache × Wax Crayon Engine (`engine/lib/gouache/pf_engine.js`)
- **Cold-Press Paper Foundation**: Procedurally synthesizes 2-octave cold-press paper stocks (`warmPaper`, `coolPaper`, `duskPaper`) and applies `applyPaperFinish(..., 0.22)` per shot so pigment settles into paper grain.
- **Deterministic Brush Primitives**: Seeded PRNG (`core.js`) drives `PF.gouache` (dry-brush `grit` + dual shadow/highlight `streaks`), `PF.field` (multi-tone meadows & wildflowers), `PF.bristle` (5-hair water/sky strokes), and `PF.crayonBlush`, guaranteeing identical pixels across interactive playback and parallel offline rendering.
- **Hand-Drawn Line Boil**: `setBoilFrame(t, 8)` + `PF.V3` cycles subtle 3-frame contour boil at 8fps for authentic traditional picture-book warmth.
- **Offscreen Layer Baking (`PF.bakeLayer`)**: Heavy static `grit` backgrounds (hills, architecture, walls) are baked once into offscreen canvases while clouds, petals, ripples, lighting, and characters animate live at 30fps.

### 2. Multi-Pose Rig & World-Space Contact Math (`xu_hongdou.js` / `dali_cast.js`)
- **Multi-Pose Wrappers**: Built-in `idle`, `umbrella`, `tea`, `pet_cat`, `cycle`, and `sketch` poses, with the puffin decoupled from the hat after S01 so it perches on rails, walls, baskets, or glides across the sky.
- **Zero-Clipping Contact Geometry**: Critical interactions (holding an umbrella outside the hat brim, hostess hand gripping the rotated teapot handle on top of the pot, inverse-rotated palm resting directly on the orange cat's head, cyclists gripping handlebars) are solved in world coordinates rather than eyeballed offsets.

### 3. Automated QA Gate & Dual-Backend 1080p Exporter (`film_gate.mjs` / `render_film.mjs`)
- **Motion & Contrast Gate**: Samples start/mid/end frames per shot, computing mean absolute pixel delta (`motionAM`, `motionMB`) and luminance standard deviation (`lumaStd`), exporting `film_gate_report.json`, per-shot PNGs, and a 3×3 contact sheet.
- **Dual-Backend Export**: Uses local HTTP + Headless Chrome by default, with an automatic native macOS CoreGraphics multi-threaded fallback when Chrome/localhost ports are sandboxed (`EPERM`), muxing final `H.264 (crf 18, yuv420p) + AAC (192k, +faststart)` via FFmpeg.

## 5. Repository Layout & Quickstart

```text
gouache-picturebook-film/
├── SKILL.md                          # Core Skill definition (Agent entry point)
├── README.md                         # Project documentation (Chinese, default)
├── README.en.md                      # Project documentation (English)
├── .gitignore                        # Strictly isolates personal/ and output/
├── docs/
│   ├── style_recipe_gouache.md       # v1 Dry-Brush Gouache x Wax Crayon recipe card
│   └── preview_contact_sheet.jpg     # 9-shot reference film contact sheet
├── engine/
│   ├── lib/gouache/                  # Brush engine, character/cast rigs, world props, optional subtitles
│   ├── qa/film_gate.mjs              # Automated anti-slideshow motion & contrast gate
│   ├── generate_bgm.mjs              # Pure-Node gentle healing WAV synthesizer
│   └── render_film.mjs               # Native 1920x1080 @ 30fps H.264 + AAC exporter
└── film/
    ├── dali_wind_film.html           # 9-shot reference film compositor & interactive player
    └── shots/                        # Modular act scripts (shots_act1.js / act2.js / act3.js)
```

### Verify Locally with the Built-In 9-Shot Reference Film

```bash
# 1. Interactive browser preview
npx serve .
# Open http://localhost:3000/film/dali_wind_film.html

# 2. Run automated anti-slideshow QA (generates output/qa/contact_sheet.png)
node engine/qa/film_gate.mjs --html ./film/dali_wind_film.html

# 3. Synthesize 48s procedural placeholder WAV BGM
node engine/generate_bgm.mjs ./assets/bgm/dali_9shot_48s.wav 48

# 4. Export native 1080p @ 30fps clean master (optionally pass --subtitles)
node engine/render_film.mjs \
  --html ./film/dali_wind_film.html \
  --out ./output/dali_wind_opensource_clean.mp4 \
  --bgm ./assets/bgm/dali_9shot_48s.wav
```

## Credits & Visual Inspiration

- **Created & Directed by**: **阿序英语自习室** · Directed by **Bruce玩AI**
- **Built with**: **Google Gemini 4 Carbon & Neon**
- **Character Visual Inspiration**: The reference protagonist design is inspired by [original artwork shared by Vamsi Batchu (`@vamsibatchuk`) on X](https://x.com/vamsibatchuk/status/2121846407950639541/video/1).
