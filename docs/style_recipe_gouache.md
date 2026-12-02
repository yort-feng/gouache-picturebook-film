# Style Recipe Card — Contemporary European Indie Picture-Book (Dry-Brush Gouache × Wax Crayon)

This recipe card defines the exact visual parameters for the **v1 signature style** powered by `engine/lib/gouache/pf_engine.js` and `engine/lib/gouache/pf_girl_exact.js`.

---

## 1. Medium & Paper Tooth Foundation

- **Paper Stock**: 2-octave cold-press watercolor paper (`ASSETS.warmPaper` for daylight, `ASSETS.coolPaper` for rainy flashbacks, `ASSETS.duskPaper` for sunset).
- **Final Finish**: Apply `applyPaperFinish(ctx, ASSETS, W, H, 0.22)` at the end of every shot so paint sits *inside* the paper tooth rather than floating on a digital screen.
- **Line Boil (Hand-Drawn Life)**: Call `setBoilFrame(t, 8)` once per frame (8fps subtle 3-frame cycle via `PF.V3`) to give clouds, foliage, and character contours organic editorial warmth without jitter.

---

## 2. Core Brush API Recipes

| Visual Role | Recommended API | Key Parameters |
| :--- | :--- | :--- |
| **Solid Gouache Shapes** (walls, roofs, hills, props) | `PF.gouache(g, pts, opts)` | `rough: 1.4–2.2`, `grit: true`, `gritThresh: 0.24–0.30`, plus 1–2 `streaks` layers (darker shadow + lighter highlight) |
| **Meadows & Grassy Hills** | `PF.field(g, poly, colors, opts)` | 4–5 muted olive/sage greens, `count: 140–210`, `flowers: 24–56` |
| **Dry-Brush Contours & Wood/Tile Lines** | `PF.handLine(g, pts, opts)` | `width: 1.6–4.0`, `alpha: 0.55–0.92`, deterministic `seed` |
| **Soft Wax-Crayon Blush / Cloud Undertone** | `PF.crayonBlush(...)` / `PF.scumble(...)` | Low alpha (`0.35–0.45`) to avoid harsh vector edges |
| **Water Ripples & Sky Streaks** | `PF.bristle(g, x0, y0, x1, y1, opts)` | `hairs: 5`, `width: 4–10`, `alpha: 0.28–0.38` |
| **Static Background Performance** | `PF.bakeLayer(key, w, h, fn)` | Pre-render heavy `grit` architecture/hills once; animate clouds, petals, water shimmer, and characters live on top |

---

## 3. Curated Color Palettes

- **Warm Daylight (Dali Courtyard / Erhai Lake)**:
  - Paper Cream `#FAF8F1`, Sky Mist `#C6D7E5`, Cangshan Blue-Grey `#8DA6BD`, Erhai Cerulean `#76A0C3`, Meadow Sage `#9AB67E` / `#78965E`, Bai Plaster `#F6F0E3`, Roof Tile Slate `#4B5665`, Bougainvillea Accent `#E04B74`.
- **Cool Rainy Flashback (Old City Train Window)**:
  - Cool Mist `#B9CAD9`, Distant Skyline `#A8B9C9`, Near Concrete `#6F849A`, Cabin Wall `#ECE6D8`, Ochre Wood Frame `#B8803F`.
- **Golden Sunset / Dusk**:
  - Apricot Glow `#FFD48A`, Dusk Lavender `#7E6A8E`, Molten Shimmer `#FFE8A6`, Backlit Olive `#647650`.
- **Starry Indigo Night**:
  - Deep Sky `#1F2A44` / `#151D33`, Moonlight Cream `#FDF2C6`, Lantern Amber `#F8AC4C`, Window Warmth `#FFD98E`.

---

## 4. Character Lock & Scale Discipline

- **Hero Model (`pf_girl_exact.js`)**: Signature purple-blue-teal bucket hat, perched puffin, ink-black bob hair with cerulean streaks, yellow-purple plaid coat.
- **Framing Rules**:
  - `MCU / ECU` portraits: `Rig.drawXuFrontPortrait(g, ASSETS, lt, { cx, scale, lookX, lookY, smileAmt, eyesClosedHappy, windGust })`
  - `MS / MLS` standing, cycling, sitting: `Rig.drawXuEditorialFigure(g, ASSETS, x, y, scale, lt, { mode, showHat: true, ... })`
  - `WS` back view: draw matching yellow-purple coat + ink bob + `PFGirlExact.drawHatOnly(g, lt, 0, -162, 0.40)` (note exact argument order: `(ctx, t, cx, cy, scale)`).
- **Hard Guardrail**: Never draw hatless bald-forehead portraits or stiff single-eye side profiles.

---

## 5. Cinematic Rhythm & Transitions

- **Target Duration**: `45–52s`, `8–9` shots.
- **Pacing**: Alternate `3.5–4.0s` tactile inserts (rainy window, tea pour, wind close-up) with `5.0–7.0s` breathing wide/medium shots.
- **Cross-Dissolve**: `0.45s` `smoothstep` blend between consecutive shots via dual offscreen buffers (`bufA` / `bufB`).
- **QA Floor**: Every shot must score `max(motionAM, motionMB) >= 1.2` and `lumaStd >= 12.0` in `engine/qa/film_gate.mjs`.
