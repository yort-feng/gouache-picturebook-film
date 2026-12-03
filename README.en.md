<div align="center">

# gouache-picturebook-film

**Paint a European indie picture-book animated short in 100% pure code—an Agent Skill engineered for lightweight / Flash coding models.**

[简体中文](./README.md) | **English**

</div>

![9-Shot Pure-Code Contact Sheet](./docs/preview_contact_sheet.jpg)

## Overview

**`gouache-picturebook-film`** is an installable **Agent Skill** that bundles a procedural dry-brush gouache × wax-crayon Canvas 2D engine, a locked-proportion character & supporting-cast library, strict authoring guardrails, and an automated anti-slideshow QA gate.

With **zero external images, zero fonts, and zero AI video models**, any `SKILL.md`-compatible coding agent—including lightweight / Flash models—can reliably reproduce or author brand-new `1920×1080 @ 30fps` healing picture-book short films in pure code.

### Why This Skill?

Asking an LLM to write HTML5 Canvas animations from scratch typically breaks in four ways: **plastic gradients**, **character drift across shots**, **output truncation on long files**, and **static Ken-Burns slideshows**. This skill turns brush craft, character locks, modular acts, motion QA, and 1080p export into a deterministic pipeline so lightweight models ship consistent results on the first pass.

## Quick Start

### 1. Install the Skill for Your AI Agent (One Command)

Install directly via the skills CLI:

```bash
npx skills add yort-feng/gouache-picturebook-film
```

Once installed, prompt your coding agent directly:

> Using the `gouache-picturebook-film` skill, create a 45-second, 8-shot healing picture-book short titled *Kyoto Cafe After Rain*. Pass `film_gate.mjs` 100% and export a 1080p MP4.

### 2. Try the Built-In Reference Film Locally (30 Seconds)

The repo ships with a complete 9-shot, 48-second reference film (*A Day to Slow Down*):

```bash
# 1. Interactive browser preview (scrub & jump by shot)
npx serve .
# Open http://localhost:3000/film/dali_wind_film.html

# 2. Run automated anti-slideshow QA (outputs output/qa/contact_sheet.png)
node engine/qa/film_gate.mjs --html ./film/dali_wind_film.html

# 3. Synthesize placeholder WAV BGM and export native 1080p @ 30fps MP4 (requires FFmpeg)
node engine/generate_bgm.mjs ./assets/bgm/dali_9shot_48s.wav 48
node engine/render_film.mjs \
  --html ./film/dali_wind_film.html \
  --out ./output/dali_wind_opensource_clean.mp4 \
  --bgm ./assets/bgm/dali_9shot_48s.wav
```

## How It Works

Four loosely coupled layers keep both visual craft and Flash-model reliability rock solid:

| Layer | Location | What It Solves |
| :--- | :--- | :--- |
| **Workflow & Guardrails** | `SKILL.md` / `docs/style_recipe_gouache.md` | Enforces the 6-step loop, palettes, brush parameters, and anti-truncation rules |
| **Gouache & Cast Engine** | `engine/lib/gouache/` | Cold-press paper tooth, dry-brush grit, bristle ripples, 8fps line boil, locked hero & unified cast |
| **Anti-Slideshow QA Gate** | `engine/qa/film_gate.mjs` | Verifies real inter-frame pixel motion (`motion >= 1.2`) and contrast (`lumaStd >= 12.0`) per shot |
| **Dual-Backend Exporter** | `engine/render_film.mjs` | Uses Headless Chrome by default with automatic macOS CoreGraphics fallback, muxing H.264 + AAC |

<details>
<summary><strong>Expand Technical Implementation Details (Layout, Stage Contract & Contact Math)</strong></summary>

### Repository Layout
```text
gouache-picturebook-film/
├── SKILL.md                          # Core Agent Skill entry point
├── README.md / README.en.md          # Bilingual documentation
├── LICENSE                           # MIT License
├── .gitignore                        # Isolates personal/ and output/
├── docs/
│   ├── style_recipe_gouache.md       # v1 Dry-Brush Gouache x Wax Crayon recipe card
│   └── preview_contact_sheet.jpg     # 9-shot reference film contact sheet
├── engine/
│   ├── lib/gouache/                  # pf_engine / pf_girl_exact / xu_hongdou / dali_cast / dali_world / core / subtitles
│   ├── qa/film_gate.mjs              # Automated motion QA & keyframe extractor
│   ├── generate_bgm.mjs              # Pure-Node gentle healing WAV synthesizer
│   └── render_film.mjs               # Native 1920x1080 @ 30fps exporter
└── film/
    ├── dali_wind_film.html           # Lightweight stage compositor (~10KB, 0.45s cross-dissolves)
    └── shots/                        # Modular act scripts (shots_act1.js / act2.js / act3.js)
```

### Key Engineering Choices
- **Offscreen Layer Baking (`PF.bakeLayer`)**: Heavy static `grit` hills and architecture bake once; clouds, petals, water shimmer, and characters animate live at 30fps.
- **World-Space Contact Geometry**: High-risk interactions (umbrella shaft clearance, rotated teapot handle grip, inverse-rotated cat petting, bicycle handlebars) are solved in world coordinates to eliminate floating hands and prop clipping.
- **Stage Contract**: Any new film HTML only needs to expose `window.__render(tSec)`, `window.__renderFrame(frameIdx)`, `window.__SET_SUBTITLES(cues)`, `window.__STAGE_READY`, and `window.__STAGE_INFO` to plug directly into QA and 1080p export (see [`SKILL.md`](./SKILL.md) for the exact script load order).

</details>

## Reference Showcase

The included 9-shot, 48-second short *A Day to Slow Down* (`film/dali_wind_film.html`) demonstrates a complete healing arc:

1. **S01 Courtyard Petal** (`0.0–6.0s`) — Bougainvillea petal brushes the hat brim; puffin perched on top (*In Medias Res*)
2. **S02 Rainy Street Corner** (`6.0–9.5s`) — European picture-book rainy bookshop flashback & puddle ripples
3. **S03 Terrace Tea** (`9.5–13.5s`) — Sunlit wooden balcony overlooking lake & mountains; hostess pouring warm tea
4. **S04 Flower Alley Cat** (`13.5–18.5s`) — Gentle interaction with a sunbathing orange cat on the stone wall
5. **S05 Lakeside Cycling** (`18.5–25.5s`) — Multi-layer parallax ride with rose baskets, companion, and soaring puffin
6. **S06 Golden Breeze** (`25.5–29.5s`) — Warm backlit close-up, eyes closed in the soft wind
7. **S07 Hillside Sketch** (`29.5–35.0s`) — Green hill picnic with friend and miniature watercolor clouds in the notebook
8. **S08 Sunset Silhouette** (`35.0–41.5s`) — Molten-gold dusk lake and wind-swept hat-holding silhouette
9. **S09 Starry Courtyard** (`41.5–48.0s`) — Deep indigo night sky, swaying lanterns, and warm window silhouettes

## Roadmap

- [x] **v1.0 — Signature Dry-Brush Gouache × Wax Crayon Pipeline**
  - Procedural gouache brush engine, locked protagonist rig & unified supporting cast
  - 9-shot 48s reference short, anti-slideshow QA gate & native 1080p MP4 export
  - Agent Skill specification (`SKILL.md`) & bilingual documentation
- [ ] **v1.1 — Authoring Ergonomics & Audio Polish**
  - One-command episode scaffolding CLI (stage + 3-act starter templates)
  - Built-in `-14 LUFS` loudness normalization for external voiceover + BGM mixing
  - Configurable character outfits & seasonal palettes without touching rig internals
- [ ] **v1.2 — Multi-Aspect Ratios & Scene Packs**
  - Native responsive framing for `9:16` (vertical), `3:4` (social cover), and `16:9`
  - Reusable picture-book prop packs (rainy cafe, coastal tram, winter cabin)
- [ ] **v2.0 — Additional Styles & Flash-Model Benchmarks**
  - Second signature medium (wet-on-wet watercolor / cut-paper collage)
  - Automated benchmark suite measuring first-pass QA rates across lightweight models

## Contributing

Issues and PRs are welcome! Great ways to contribute include new pure-code props/scenes, character poses, curated palettes, or new shorts authored with lightweight models.

Please follow **Conventional Commits** (English only, e.g., `feat(world): add coastal tram prop`, `fix(cast): align tea cup grip`) and keep personal subtitles, covers, or rendered videos inside gitignored `personal/` and `output/`.

## License & Credits

- **License**: [MIT License](./LICENSE)
- **Created & Directed by**: **阿序英语自习室** · Directed by **Bruce玩AI**
- **Built with**: **Google Gemini 4 Carbon & Neon**
- **Character Visual Inspiration**: Reference protagonist inspired by [original artwork shared by Vamsi Batchu (`@vamsibatchuk`) on X](https://x.com/vamsibatchuk/status/2121846407950639541/video/1).
