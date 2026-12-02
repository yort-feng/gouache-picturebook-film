---
name: gouache-picturebook-film
description: Build 100% pure-code HTML5 Canvas 2D healing picture-book short films in the Contemporary European Indie Picture-Book (Dry-Brush Gouache x Wax Crayon) style with modular shot files, locked character rig, and automated anti-slideshow QA.
---

# Gouache Picture-Book Film Creation Skill (v1)

Use this skill to create pure-code (`HTML5 Canvas 2D` + procedural WAV BGM) animated picture-book short films (`1920x1080 @ 30fps`) in the **Contemporary European Indie Picture-Book · Dry-Brush Gouache × Wax Crayon** style.

## Core Design Principles (Flash-Model Safe)

1. **100% Pure Code**: Zero external image URLs, zero external font URLs, zero base64 embedded assets, zero AI video generation, zero TTS/voiceover.
2. **Never Simplify the Medium**: Always render through `engine/lib/gouache/pf_engine.js` (`PF.gouache`, `PF.field`, `PF.handLine`, `PF.scumble`, `PF.crayonBlush`, `PF.bristle`, `PF.bakeLayer`, `PF.V3`). Never replace textured gouache polygons with flat `fillRect` or plain smooth gradients.
3. **Lock the Protagonist Rig**: Never redraw the protagonist's face from scratch in shot files. Always call `window.PFGirlExact` (via `window.XuHongdouRig.drawXuFrontPortrait` / `drawXuEditorialFigure`, or `PFGirlExact.drawHatOnly` for back views).
4. **Modular Shots (Small Files)**: Keep the main HTML stage (`film/*.html`) strictly as a timeline compositor + player (~10KB). Split shots into small act modules under `film/shots/` (`3–4` shots per file) so lightweight/Flash models never hit output truncation.
5. **Anti-Slideshow Mandate**: Every shot MUST contain real procedural motion (parallax, pouring/steam, drifting petals, cycling wheels, eye tracking, breathing, flickering lanterns, or rain). Static pan/zoom is forbidden and will fail `film_gate.mjs`.
6. **Clean Open-Source / Personal Split**: Never hardcode subtitles into open-source HTML. Keep optional personal bilingual subtitle cues in gitignored `personal/subtitles.json` and pass via `--subtitles` only when needed.

## Required Engine Load Order

Load scripts in this exact order in `film/<your_film>.html`:

```html
<script src="../engine/lib/gouache/pf_engine.js"></script>
<script src="../engine/lib/gouache/pf_girl_exact.js"></script>
<script src="../engine/lib/gouache/core.js"></script>
<script src="../engine/lib/gouache/dali_world.js"></script>
<script src="../engine/lib/gouache/xu_hongdou.js"></script>
<script src="../engine/lib/gouache/dali_cast.js"></script>
<script src="../engine/lib/gouache/subtitles.js"></script>
<script src="./shots/shots_act1.js"></script>
<script src="./shots/shots_act2.js"></script>
<script src="./shots/shots_act3.js"></script>
```

## Stage Contract (Required for QA & Export)

Every film HTML MUST expose these global hooks:

- `window.__render(tSec)` — deterministic render at timestamp `tSec`
- `window.__renderFrame(frameIdx)` — deterministic render at `frameIdx / FPS`
- `window.__SET_SUBTITLES(cues)` — optional runtime subtitle injection (default `null`)
- `window.__STAGE_READY = true`
- `window.__STAGE_INFO = { totalFrames, totalSec, fps: 30, width, height, shots: [{ id, title, start, end }] }`

## Workflow Checklist

1. **Plan Storyboard (`8–9` shots, `45–52s`)**: Alternate `3.5–4.0s` close-up/empty-shot inserts with `5.0–7.0s` breathing master shots. Use a single visual thread (e.g., wind + drifting petal) to connect acts. Read `docs/style_recipe_gouache.md` for color palettes and brush parameters.
2. **Implement Modular Shots**: Bake static backgrounds once via `PF.bakeLayer(key, W, H, fn)` for fast 30fps rendering, then layer live procedural animation on top.
3. **Run Automated Anti-Slideshow QA Gate**:
   ```bash
   node engine/qa/film_gate.mjs --html ./film/dali_wind_film.html
   ```
   Verify `100%` of shots pass (`motion >= 1.2`, `lumaStd >= 12.0`) and visually inspect `output/qa/contact_sheet.png` and `output/qa/shots/S01.png..S09.png` before rendering video.
4. **Generate Gentle Procedural BGM**:
   ```bash
   node engine/generate_bgm.mjs ./assets/bgm/dali_9shot_48s.wav 48
   ```
5. **Export 1080p @ 30fps Clean Open-Source Film**:
   ```bash
   node engine/render_film.mjs \
     --html ./film/dali_wind_film.html \
     --out ./output/dali_wind_opensource_clean.mp4 \
     --bgm ./assets/bgm/dali_9shot_48s.wav
   ```
   (Optional personal release with external subtitles: add `--subtitles ./personal/subtitles.json`.)
6. **Verify Output with `ffprobe`**: Confirm `1920x1080`, `30 fps`, `h264 (yuv420p)`, `aac` audio, and exact duration.
