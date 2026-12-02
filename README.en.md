<div align="center">

# Watercolor Picture-Book Film Engine
### Contemporary European Indie Picture Book · Dry-Brush Gouache × Wax Crayon · 100% Pure-Code Animation

[简体中文](./README.md) | **English**

</div>

![9-Shot Pure-Code Contact Sheet](./docs/preview_contact_sheet.jpg)

A **100% pure-code** (`HTML5 Canvas 2D` + procedural Node.js audio) animated picture-book short film engine and 48-second reference short (*A Day to Slow Down · 9 Shots · 1920×1080 @ 30fps*).

Built with **zero external images, zero external fonts, zero SVG/Base64 assets, zero AI video generation models, and zero hardcoded subtitles**. Every cold-press paper fiber, dry-brush gouache stroke, wax-crayon cheek blush, character pose, and multi-plane parallax camera move is procedurally painted in code—packaged with [`SKILL.md`](./SKILL.md) and an automated anti-slideshow QA gate so even lightweight / Flash coding agents can reliably produce broadcast-ready 1080p animations.

## Highlights

- **One Signature Style Nailed End-to-End**: Locked to a *Contemporary European Indie Picture-Book (Dry-Brush Gouache × Wax Crayon)* aesthetic (see [`docs/style_recipe_gouache.md`](./docs/style_recipe_gouache.md)), featuring cold-press paper tooth, dry-brush grit, bristle strokes, and subtle 6fps line boil (`V3 boil`).
- **Unified Character & Supporting Cast Rig**: Locked-proportion protagonist & puffin modules (`pf_girl_exact.js`, `xu_hongdou.js`) share the exact same dry-brush gouache facial pipeline with the supporting cast (`dali_cast.js`)—guaranteeing 1:1 head-width parity and cohesive brushwork across every shot.
- **Automated Anti-Slideshow QA Gate**: `engine/qa/film_gate.mjs` verifies real inter-frame pixel motion across all 9 shots and exports per-shot keyframes plus a 3×3 contact sheet to catch static frames or visual regressions automatically.
- **Zero-Dependency 1080p Export**: Preview interactively in any browser or export a clean `1920×1080 @ 30fps` (`H.264 yuv420p` + `AAC`) master via `engine/render_film.mjs` and `engine/generate_bgm.mjs` (with automatic native macOS CoreGraphics fallback when headless Chrome is restricted).
- **Agent-Ready Architecture**: Clean modular shot files (`shots_act1.js`–`shots_act3.js`) paired with [`SKILL.md`](./SKILL.md) make it easy for coding models to compose new episodes without style drift.

## Directory Layout

```text
watercolor-picturebook/
├── README.md                         # Project documentation (Chinese, default)
├── README.en.md                      # Project documentation (English)
├── SKILL.md                          # AI Agent / Flash coding model workflow & guardrails
├── .gitignore                        # Strictly isolates personal/ and output/
├── docs/
│   ├── style_recipe_gouache.md       # v1 Dry-Brush Gouache x Wax Crayon recipe card
│   └── preview_contact_sheet.jpg     # 9-shot pure-code reference contact sheet
├── engine/
│   ├── lib/gouache/
│   │   ├── pf_engine.js              # Cold-press paper tooth, grit, bristle, V3 boil, bakeLayer
│   │   ├── pf_girl_exact.js          # Locked 1:1 protagonist + puffin rig
│   │   ├── core.js                   # Deterministic PRNG, easing, paper utilities
│   │   ├── dali_world.js             # Mountains, Erhai lake, bougainvillea, dove, cat, bicycle
│   │   ├── xu_hongdou.js             # Multi-pose protagonist wrappers (idle, umbrella, tea, cat, cycle, sketch)
│   │   ├── dali_cast.js              # Unified-style supporting cast & free-flying puffin
│   │   └── subtitles.js              # Optional external subtitle overlay (OFF by default)
│   ├── qa/
│   │   └── film_gate.mjs             # Automated anti-slideshow motion QA + 3x3 contact sheet
│   ├── generate_bgm.mjs              # Pure-Node gentle healing WAV BGM synthesizer
│   └── render_film.mjs               # Native 1920x1080 @ 30fps H.264 + AAC exporter
└── film/
    ├── dali_wind_film.html           # Stage compositor, 0.45s cross-dissolves & interactive player
    └── shots/
        ├── shots_act1.js             # S01 Courtyard Petal · S02 Rainy Corner · S03 Terrace Tea
        ├── shots_act2.js             # S04 Flower Alley Cat · S05 Lakeside Ride · S06 Golden Breeze
        └── shots_act3.js             # S07 Hillside Sketch · S08 Sunset Silhouette · S09 Starry Night
```

## Reference Film Timeline (`9 Shots · 48.0s`)

| Shot | Timecode | Framing | Scene & Action |
| :--- | :--- | :--- | :--- |
| **S01** | `0.0–6.0s` | MCU | **Courtyard Petal**: In Medias Res opening; pink bougainvillea petal brushes hat brim with puffin perched on top |
| **S02** | `6.0–9.5s` | MS | **Rainy Street Corner**: European picture-book rainy flashback; glowing bookshop windows, hurrying umbrellas, puddle ripples |
| **S03** | `9.5–13.5s` | MCU | **Terrace Tea**: Sunlit wooden balcony overlooking lake & mountains; hostess pours terracotta tea while puffin perches on rail |
| **S04** | `13.5–18.5s` | MS | **Flower Alley Cat**: Cobblestone lakeside lane; protagonist gently pets an orange cat lounging on the sunlit stone wall |
| **S05** | `18.5–25.5s` | MLS | **Lakeside Cycling**: Multi-layer parallax ride along the lake with rose baskets, riding companion, and soaring puffin |
| **S06** | `25.5–29.5s` | ECU | **Golden Breeze**: Warm backlit close-up; eyes closed in the soft wind as the puffin glides across the sky |
| **S07** | `29.5–35.0s` | MLS | **Hillside Sketch**: Green hill picnic with friend pointing at miniature watercolor clouds in the sketchbook |
| **S08** | `35.0–41.5s` | WS | **Sunset Silhouette**: Molten-gold lake at dusk; wind-swept skirt folds and hat-holding silhouette |
| **S09** | `41.5–48.0s` | LS | **Starry Courtyard**: Deep indigo night sky, swaying warm lanterns, silhouettes of friends sharing tea indoors, puffin on eaves |

## Quickstart

### 1. Interactive Browser Preview
Serve the repo root with any static server (or open `film/dali_wind_film.html` directly in a browser) to scrub frames and jump between shots:

```bash
npx serve .
# Open http://localhost:3000/film/dali_wind_film.html
```

### 2. Run Automated Anti-Slideshow QA
```bash
node engine/qa/film_gate.mjs --html ./film/dali_wind_film.html
```
Outputs `output/qa/film_gate_report.json`, per-shot keyframes (`output/qa/shots/S01.png`–`S09.png`), and `output/qa/contact_sheet.png`.

### 3. Generate Procedural Placeholder BGM (WAV)
```bash
node engine/generate_bgm.mjs ./assets/bgm/dali_9shot_48s.wav 48
```

### 4. Export Native 1080p @ 30fps MP4 (Requires Node.js + FFmpeg)
```bash
# Clean open-source master (zero hardcoded subtitles)
node engine/render_film.mjs \
  --html ./film/dali_wind_film.html \
  --out ./output/dali_wind_opensource_clean.mp4 \
  --bgm ./assets/bgm/dali_9shot_48s.wav

# Optional: overlay an external gitignored subtitle JSON
node engine/render_film.mjs \
  --html ./film/dali_wind_film.html \
  --out ./output/dali_wind_subtitled.mp4 \
  --bgm ./assets/bgm/dali_9shot_48s.wav \
  --subtitles ./personal/subtitles.json
```

## Open-Source Hygiene

- `personal/` (personal subtitles, voiceovers, cover artwork, legacy archives) and `output/` (rendered `.mp4` files and QA frames) are strictly excluded via `.gitignore`.
- To extend this engine with an AI coding agent, point it to [`SKILL.md`](./SKILL.md) and [`docs/style_recipe_gouache.md`](./docs/style_recipe_gouache.md).

## Credits & Visual Inspiration

- **Created & Directed by**: **阿序英语自习室** · Directed by **Bruce玩AI**
- **Built with**: **Google Gemini 4 Carbon & Neon**
- **Character Visual Inspiration**: Inspired by [original artwork shared by Vamsi Batchu (`@vamsibatchuk`) on X](https://x.com/vamsibatchuk/status/2121846407950639541/video/1).
