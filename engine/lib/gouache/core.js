/**
 * European Editorial Gouache & Dry-Pastel Picture-Book Engine — Core Primitives
 * Upgraded to the unified Paper Flow (pf_engine.js) cold-press dry-brush gouache × wax-crayon medium.
 * 100% Pure HTML5 Canvas, zero external dependencies, deterministic per-frame rendering.
 */
(function (root) {
  'use strict';

  function mulberry32(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, u) => a + (b - a) * clamp01(u);
  const smoothstep = (a, b, x) => {
    const u = clamp01((x - a) / (b - a));
    return u * u * (3 - 2 * u);
  };
  const easeOutCubic = (u) => 1 - Math.pow(1 - clamp01(u), 3);

  const STATE = { boil: 0 };

  function setBoilFrame(t, boilFps = 8) {
    STATE.boil = Math.floor(t * boilFps);
  }

  function getBoilFrame() {
    return STATE.boil;
  }

  /**
   * Pre-bake 300g cold-press cotton papers (warm/cool/dusk/night) & tooth patterns via Paper Flow.
   */
  function createPaperAssets(ctx, W = 1280, H = 720) {
    const PF = root.PF;

    const warmPaper = PF.makePaperSheet(W, H, '#FAF6EC', {
      seed: 91, mottle: 6, relief: 15,
      washFn: (cg, w, h) => {
        const sun = cg.createRadialGradient(w * 0.24, h * 0.14, 30, w * 0.28, h * 0.22, w * 0.62);
        sun.addColorStop(0, 'rgba(255, 244, 212, 0.45)');
        sun.addColorStop(0.55, 'rgba(253, 246, 228, 0.16)');
        sun.addColorStop(1, 'rgba(250, 246, 236, 0)');
        cg.fillStyle = sun;
        cg.fillRect(0, 0, w, h);
      }
    });

    const coolPaper = PF.makePaperSheet(W, H, '#E6ECF1', {
      seed: 137, mottle: 5, relief: 13,
      washFn: (cg, w, h) => {
        const gr = cg.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, 'rgba(176, 194, 212, 0.30)');
        gr.addColorStop(1, 'rgba(220, 226, 234, 0.08)');
        cg.fillStyle = gr;
        cg.fillRect(0, 0, w, h);
      }
    });

    const duskPaper = PF.makePaperSheet(W, H, '#F7E1CA', {
      seed: 211, mottle: 7, relief: 14,
      washFn: (cg, w, h) => {
        const gr = cg.createLinearGradient(0, 0, 0, h * 0.72);
        gr.addColorStop(0, 'rgba(134, 112, 158, 0.38)');
        gr.addColorStop(0.45, 'rgba(232, 152, 126, 0.44)');
        gr.addColorStop(1, 'rgba(252, 216, 158, 0.38)');
        cg.fillStyle = gr;
        cg.fillRect(0, 0, w, h);
      }
    });

    // Chalk tooth pattern (for legacy callers / fast overlays)
    const sz = 192;
    const rng = mulberry32(91827);
    const cTile = document.createElement('canvas');
    cTile.width = sz; cTile.height = sz;
    const cg = cTile.getContext('2d');
    const cImg = cg.createImageData(sz, sz);
    for (let y = 0; y < sz; y++) {
      for (let x = 0; x < sz; x++) {
        const i = (y * sz + x) * 4;
        const tooth = PF.sampleTooth(x, y, 1);
        const hit = tooth < 0.34;
        cImg.data[i] = 252;
        cImg.data[i + 1] = 248;
        cImg.data[i + 2] = 239;
        cImg.data[i + 3] = hit ? Math.round(Math.min(1, (0.34 - tooth) * 3.8) * 215) : 0;
      }
    }
    cg.putImageData(cImg, 0, 0);

    return {
      warmPaper,
      coolPaper,
      duskPaper,
      grainPat: ctx.createPattern(PF.TOOTH_CANVAS, 'repeat'),
      chalkPat: ctx.createPattern(cTile, 'repeat'),
      toothPat: null
    };
  }

  function traceRoughPoly(g, pts, rough, seed, smooth = false) {
    const PF = root.PF;
    const base = smooth ? PF.splinePts(pts, true, 0.55, 5) : pts;
    const j = rough > 0 ? PF.hand(base, rough, seed, true, smooth ? 10 : 14) : base;
    PF.tracePoly(g, j, true);
  }

  /**
   * Unified Paper Flow Dry-Brush Gouache Fill.
   * Uses pixel-level `grit` when `opts.grit` is true (ideal inside bakeLayer / V3),
   * and fast Paper Flow `streaks` + `scumble` + cold-press tooth for live animated elements.
   */
  function gouacheFill(g, assets, pts, baseColor, opts = {}) {
    const PF = root.PF;
    const seed = (opts.seed || 17) + (opts.boil ? (STATE.boil % 3) * 13 : 0);
    const rough = opts.rough ?? 1.8;

    PF.gouache(g, pts, {
      color: baseColor,
      seed,
      rough,
      alpha: opts.alpha ?? 1.0,
      smooth: !!opts.smooth,
      angle: opts.angle ?? -0.15,
      grit: !!opts.grit,
      gritThresh: opts.gritThresh ?? 0.30,
      feather: opts.featherWidth ?? 4.5,
      streaks: opts.streaks,
      pastelEdge: opts.pastelEdge !== false,
      featherWidth: opts.featherWidth ?? 5.2,
      outline: opts.edgeColor || opts.outline || null,
      outlineWidth: opts.edgeWidth ?? 1.7,
      outlineAlpha: opts.edgeAlpha ?? 0.50,
      scumbleColor: opts.scumbleColor,
      scumbleW: opts.scumbleW,
      scumbleAlpha: opts.scumbleAlpha,
      customClip: (cg) => {
        if (opts.chalk !== false && !opts.grit && assets && assets.chalkPat) {
          const box = PF.bbox(pts, 12);
          cg.save();
          cg.translate((seed * 17) % 192, (seed * 31) % 192);
          cg.globalAlpha = opts.chalkAlpha ?? 0.24;
          cg.fillStyle = assets.chalkPat;
          cg.fillRect(box.x - 200, box.y - 200, box.w + 400, box.h + 400);
          cg.restore();
        }
        if (opts.customClip) opts.customClip(cg);
      }
    });
  }

  function softWash(g, x, y, rx, ry, color, alpha, rot = 0) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(1, ry / Math.max(1, rx));
    const gr = g.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
    gr.addColorStop(0, color);
    gr.addColorStop(0.55, color);
    gr.addColorStop(1, 'rgba(250,247,239,0)');
    g.globalAlpha = alpha;
    g.fillStyle = gr;
    g.beginPath();
    g.arc(0, 0, rx, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  function ell(cx, cy, rx, ry, n = 18, rot = 0) {
    return root.PF.ellipsePts(cx, cy, rx, ry, n, rot);
  }

  function handLine(g, pts, color, width, alpha, seed) {
    root.PF.handLine(g, pts, {
      color,
      width,
      alpha,
      rough: 0.75,
      seed: seed || 11,
      taper: pts.length <= 4
    });
  }

  function applyPaperFinish(g, assets, W = 1280, H = 720, alpha = 0.20) {
    root.PF.applyPaperMultiply(g, W, H, alpha);
  }

  root.GouacheCore = {
    mulberry32,
    clamp01,
    lerp,
    smoothstep,
    easeOutCubic,
    setBoilFrame,
    getBoilFrame,
    createPaperAssets,
    traceRoughPoly,
    gouacheFill,
    softWash,
    ell,
    handLine,
    applyPaperFinish
  };
})(window);
