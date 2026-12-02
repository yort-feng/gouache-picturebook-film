/**
 * Paper Flow Unified Picture-Book Medium Engine (pf_engine.js)
 * 100% Pure HTML5 Canvas 2D — zero external images, fonts, SVG URLs, or base64 textures.
 *
 * Implements the authentic dry-brush gouache × wax-crayon cold-press paper architecture:
 *  - Deterministic PRNG & 2-octave cold-press paper tooth (toothTile / applyTooth)
 *  - Pixel-level dry-brush edge thresholding (grit) for organic painted edges
 *  - Clipped directional hog-bristle drags (streaks)
 *  - Wax-crayon broken strokes (scumble / crayon)
 *  - Variable-pressure hand-drawn graphite/ink ribbons (K.line / shaky / pencil)
 *  - Organic directional meadow/foliage brush (field)
 *  - Pre-baked 3-frame hand-drawn boil sprites (V3) & lazy static-layer baking (bakeLayer)
 */
(function (root) {
  'use strict';

  // =========================================================================
  // 1. DETERMINISTIC PRNG, NOISE, COLOR & GEOMETRY (PR)
  // =========================================================================
  function rng(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hash2(x, y, s = 0) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function noise(x, y, s = 0) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi, s);
    const b = hash2(xi + 1, yi, s);
    const c = hash2(xi, yi + 1, s);
    const d = hash2(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function fbm(x, y, oct = 3, s = 0) {
    let val = 0, amp = 0.5, freq = 1, norm = 0;
    for (let i = 0; i < oct; i++) {
      val += amp * noise(x * freq, y * freq, s + i * 31);
      norm += amp;
      amp *= 0.5;
      freq *= 2.04;
    }
    return val / norm;
  }

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const deg = (d) => (d * Math.PI) / 180;

  function rgb(hex) {
    if (Array.isArray(hex)) return hex;
    if (typeof hex !== 'string') return [0, 0, 0];
    if (hex[0] === '#') {
      let h = hex.slice(1);
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      const n = parseInt(h, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const m = hex.match(/[\d.]+/g);
    return m && m.length >= 3 ? [+m[0], +m[1], +m[2]] : [0, 0, 0];
  }

  function hex(r, g, b) {
    const h = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
    return '#' + h(r) + h(g) + h(b);
  }

  function mix(c1, c2, t) {
    const a = rgb(c1), b = rgb(c2);
    return hex(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
  }

  function rgba(c, a = 1) {
    const [r, g, b] = rgb(c);
    return `rgba(${r | 0},${g | 0},${b | 0},${a.toFixed(3)})`;
  }

  function shade(c, amt) {
    return amt >= 0 ? mix(c, '#ffffff', amt) : mix(c, '#141216', -amt);
  }

  function jitter(c, r, amt = 14) {
    const [R, G, B] = rgb(c);
    const d = (r() - 0.5) * 2 * amt;
    return hex(R + d + (r() - 0.5) * amt * 0.4, G + d, B + d - (r() - 0.5) * amt * 0.4);
  }

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }

  function splinePts(pts, closed = false, tension = 0.5, segsPerSpan = 8) {
    if (!pts || pts.length < 2) return pts ? pts.slice() : [];
    const n = pts.length;
    const spans = closed ? n : n - 1;
    const out = [];
    for (let i = 0; i < spans; i++) {
      const p0 = closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % n];
      const p3 = closed ? pts[(i + 2) % n] : pts[Math.min(n - 1, i + 2)];
      const m1x = (p2[0] - p0[0]) * 0.5 * tension;
      const m1y = (p2[1] - p0[1]) * 0.5 * tension;
      const m2x = (p3[0] - p1[0]) * 0.5 * tension;
      const m2y = (p3[1] - p1[1]) * 0.5 * tension;
      for (let s = 0; s < segsPerSpan; s++) {
        const t = s / segsPerSpan, t2 = t * t, t3 = t2 * t;
        out.push([
          (2 * t3 - 3 * t2 + 1) * p1[0] + (t3 - 2 * t2 + t) * m1x + (-2 * t3 + 3 * t2) * p2[0] + (t3 - t2) * m2x,
          (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1y + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2y
        ]);
      }
    }
    if (!closed) out.push([pts[n - 1][0], pts[n - 1][1]]);
    return out;
  }

  function tracePoly(g, pts, closed = true) {
    if (!pts || !pts.length) return;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    if (closed) g.closePath();
  }

  function ellipsePts(cx, cy, rx, ry, n = 20, rot = 0) {
    const pts = [];
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      pts.push([cx + x * cr - y * sr, cy + x * sr + y * cr]);
    }
    return pts;
  }

  function bbox(pts, pad = 0) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const x = pts[i][0], y = pts[i][1];
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    return { x: x0 - pad, y: y0 - pad, w: (x1 - x0) + pad * 2, h: (y1 - y0) + pad * 2, cx: (x0 + x1) * 0.5, cy: (y0 + y1) * 0.5 };
  }

  function resample(pts, step = 6, closed = false) {
    if (!pts || pts.length < 2) return pts ? pts.slice() : [];
    const src = closed ? pts.concat([pts[0]]) : pts;
    const out = [src[0]];
    let carry = 0;
    for (let i = 1; i < src.length; i++) {
      const a = src[i - 1], b = src[i];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy);
      if (len < 1e-4) continue;
      let d = step - carry;
      while (d <= len) {
        const u = d / len;
        out.push([a[0] + dx * u, a[1] + dy * u]);
        d += step;
      }
      carry = len - (d - step);
    }
    if (!closed) out.push(src[src.length - 1]);
    return out;
  }

  // Hand-wobble displacement along polygon / polyline
  function hand(pts, rough = 1.6, seed = 1, closed = true, step = 12) {
    const rs = resample(pts, step, closed);
    const out = [];
    for (let i = 0; i < rs.length; i++) {
      const p = rs[i];
      const n1 = (noise(p[0] * 0.045 + seed * 3.1, p[1] * 0.045, seed) - 0.5) * 2;
      const n2 = (noise(p[0] * 0.045, p[1] * 0.045 + seed * 5.7, seed + 19) - 0.5) * 2;
      out.push([p[0] + n1 * rough, p[1] + n2 * rough]);
    }
    return out;
  }

  // =========================================================================
  // 2. SEAMLESS 2-OCTAVE COLD-PRESS PAPER TOOTH & PAPER GROUNDS
  // =========================================================================
  const TOOTH_SZ = 256;
  const TOOTH_DATA = new Float32Array(TOOTH_SZ * TOOTH_SZ);
  let TOOTH_CANVAS = null;
  let KNOCKOUT_LIGHT = null;
  let KNOCKOUT_MED = null;

  function initTooth() {
    if (TOOTH_CANVAS) return;
    // Periodic 2-octave cold-press paper tooth (seamless tiling)
    for (let y = 0; y < TOOTH_SZ; y++) {
      const v = y / TOOTH_SZ;
      for (let x = 0; x < TOOTH_SZ; x++) {
        const u = x / TOOTH_SZ;
        const samplePeriodic = (sc, s) => {
          const n00 = noise(x * sc, y * sc, s);
          const n10 = noise((x - TOOTH_SZ) * sc, y * sc, s);
          const n01 = noise(x * sc, (y - TOOTH_SZ) * sc, s);
          const n11 = noise((x - TOOTH_SZ) * sc, (y - TOOTH_SZ) * sc, s);
          return n00 * (1 - u) * (1 - v) + n10 * u * (1 - v) + n01 * (1 - u) * v + n11 * u * v;
        };
        const coarse = samplePeriodic(0.085, 11);
        const mid = samplePeriodic(0.24, 37);
        const grain = hash2(x, y, 73);
        TOOTH_DATA[y * TOOTH_SZ + x] = clamp(coarse * 0.44 + mid * 0.34 + grain * 0.22, 0, 1);
      }
    }

    // Multiply emboss tile for final paper lock
    TOOTH_CANVAS = makeCanvas(TOOTH_SZ, TOOTH_SZ);
    const tg = TOOTH_CANVAS.getContext('2d');
    const tid = tg.createImageData(TOOTH_SZ, TOOTH_SZ);

    // Pre-baked alpha knockout masks for fast live-frame dry-brush tooth breakthrough
    KNOCKOUT_LIGHT = makeCanvas(TOOTH_SZ, TOOTH_SZ);
    KNOCKOUT_MED = makeCanvas(TOOTH_SZ, TOOTH_SZ);
    const lg = KNOCKOUT_LIGHT.getContext('2d'), lid = lg.createImageData(TOOTH_SZ, TOOTH_SZ);
    const mg = KNOCKOUT_MED.getContext('2d'), mid = mg.createImageData(TOOTH_SZ, TOOTH_SZ);

    for (let y = 0; y < TOOTH_SZ; y++) {
      const yn = (y + 1) & (TOOTH_SZ - 1);
      for (let x = 0; x < TOOTH_SZ; x++) {
        const xn = (x + 1) & (TOOTH_SZ - 1);
        const idx = y * TOOTH_SZ + x;
        const p = idx * 4;
        const t = TOOTH_DATA[idx];
        const dx = TOOTH_DATA[y * TOOTH_SZ + xn] - t;
        const dy = TOOTH_DATA[yn * TOOTH_SZ + x] - t;
        const lum = clamp(Math.round(248 + (dx + dy) * 36 + (t - 0.5) * 18), 218, 255);
        tid.data[p] = lum;
        tid.data[p + 1] = clamp(lum - 2, 214, 255);
        tid.data[p + 2] = clamp(lum - 5, 208, 255);
        tid.data[p + 3] = 255;

        // Light tooth skip (gouache body pinpricks)
        const aL = t < 0.30 ? clamp((0.30 - t) * 4.2, 0, 0.72) : 0;
        lid.data[p + 3] = (aL * 255) | 0;

        // Medium tooth skip (dry wax-crayon breakthrough)
        const aM = t < 0.44 ? clamp((0.44 - t) * 5.6, 0, 0.90) : 0;
        mid.data[p + 3] = (aM * 255) | 0;
      }
    }
    tg.putImageData(tid, 0, 0);
    lg.putImageData(lid, 0, 0);
    mg.putImageData(mid, 0, 0);
  }
  initTooth();

  function sampleTooth(x, y, scale = 1) {
    const sx = ((Math.floor(x / scale) % TOOTH_SZ) + TOOTH_SZ) % TOOTH_SZ;
    const sy = ((Math.floor(y / scale) % TOOTH_SZ) + TOOTH_SZ) % TOOTH_SZ;
    return TOOTH_DATA[sy * TOOTH_SZ + sx];
  }

  /**
   * Generates a 300g cold-press cotton paper sheet with subtle mottle, paper relief & organic fibers.
   */
  function makePaperSheet(w, h, baseHex = '#F7F3E9', opts = {}) {
    const c = makeCanvas(w, h);
    const g = c.getContext('2d');
    const [r0, g0, b0] = rgb(baseHex);
    const id = g.createImageData(w, h);
    const d = id.data;
    const seed = opts.seed || 91;
    const mottleAmt = opts.mottle ?? 7;
    const reliefAmt = opts.relief ?? 14;
    const rngF = rng(seed + 777);

    for (let y = 0; y < h; y++) {
      const ty = y & (TOOTH_SZ - 1), tyn = (y + 1) & (TOOTH_SZ - 1);
      for (let x = 0; x < w; x++) {
        const tx = x & (TOOTH_SZ - 1), txn = (x + 1) & (TOOTH_SZ - 1);
        const t = TOOTH_DATA[ty * TOOTH_SZ + tx];
        const dx = TOOTH_DATA[ty * TOOTH_SZ + txn] - t;
        const dy = TOOTH_DATA[tyn * TOOTH_SZ + tx] - t;
        const mot = (noise(x * 0.0055, y * 0.0055, seed) - 0.5) * mottleAmt * 2;
        const rel = (dx + dy) * reliefAmt + (t - 0.5) * 8;
        const speck = rngF() > 0.9985 ? -14 : 0;
        const p = (y * w + x) * 4;
        d[p] = clamp(r0 + mot + rel + speck, 0, 255) | 0;
        d[p + 1] = clamp(g0 + mot * 0.96 + rel + speck, 0, 255) | 0;
        d[p + 2] = clamp(b0 + mot * 0.90 + rel + speck, 0, 255) | 0;
        d[p + 3] = 255;
      }
    }
    g.putImageData(id, 0, 0);

    // Subtle paper fiber flecks
    const r2 = rng(seed + 303);
    g.save();
    g.strokeStyle = rgba(shade(baseHex, -0.18), 0.16);
    g.lineWidth = 0.7;
    for (let i = 0; i < Math.round((w * h) / 14000); i++) {
      const fx = r2() * w, fy = r2() * h, ang = r2() * Math.PI * 2, len = 3 + r2() * 7;
      g.beginPath();
      g.moveTo(fx, fy);
      g.lineTo(fx + Math.cos(ang) * len, fy + Math.sin(ang) * len);
      g.stroke();
    }
    g.restore();

    if (opts.washFn) opts.washFn(g, w, h);
    return c;
  }

  // =========================================================================
  // 3. PAPER FLOW PAINTERLY PRIMITIVES: GRIT, STREAKS, GOUACHE, SCUMBLE, SHAKY
  // =========================================================================

  /**
   * Pixel-level dry-brush alpha thresholding against 2-octave cold-press tooth!
   * Turns any drawn shape on a scratch canvas into authentic crumbly dry gouache / wax crayon.
   */
  function applyGrit(canvas, opts = {}) {
    const g = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    const id = g.getImageData(0, 0, w, h);
    const d = id.data;
    const thresh = opts.thresh ?? 0.36;
    const lo = opts.lo ?? 0.16;
    const hi = opts.hi ?? 0.72;
    const scale = opts.scale ?? 1.0;
    const ox = opts.ox ?? 0;
    const oy = opts.oy ?? 0;
    const edgeBoost = opts.edgeBoost ?? 0.35;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = (y * w + x) * 4;
        const a = d[p + 3] / 255;
        if (a <= 0.01) continue;
        const tooth = sampleTooth(x + ox, y + oy, scale);
        // Semi-transparent feathered edges break up heavily; solid cores get subtle cold-press pinpricks
        const eff = a * (1 + edgeBoost) - tooth * (1 - a * 0.55) - thresh * (1 - a * 0.72);
        const na = clamp((eff - lo) / Math.max(0.01, hi - lo), 0, 1);
        d[p + 3] = Math.round(na * Math.min(1, a * 1.15) * 255);
      }
    }
    g.putImageData(id, 0, 0);
  }

  /**
   * Directional hog-bristle streaks clipped inside current path.
   */
  function streaks(g, box, angle, color, opts = {}) {
    const r = rng(opts.seed || 17);
    const count = opts.count ?? 22;
    const alpha = opts.alpha ?? 0.28;
    const width = opts.width ?? 6;
    const curve = opts.curve ?? 9;
    const span = Math.hypot(box.w, box.h) * 0.65;

    g.save();
    g.translate(box.cx, box.cy);
    g.rotate(angle);
    g.strokeStyle = color;
    g.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const sy = (r() - 0.5) * span * 1.85;
      const sx0 = -span + r() * span * 0.42;
      const sx1 = sx0 + span * (0.45 + r() * 1.05);
      const cv = (r() - 0.5) * curve;
      const bw = width * (0.42 + r() * 0.9);
      const ba = alpha * (0.52 + r() * 0.75);
      g.lineWidth = bw;
      g.globalAlpha = ba;
      g.beginPath();
      g.moveTo(sx0, sy);
      g.quadraticCurveTo((sx0 + sx1) * 0.5, sy + cv, sx1, sy + cv * 0.45);
      g.stroke();
      // Split bristle hair
      if (bw > 2.8) {
        const off = (r() - 0.5) * bw * 0.95;
        g.lineWidth = Math.max(0.9, bw * 0.24);
        g.globalAlpha = ba * 0.75;
        g.beginPath();
        g.moveTo(sx0 + (sx1 - sx0) * 0.1, sy + off);
        g.quadraticCurveTo((sx0 + sx1) * 0.5, sy + cv + off, sx1 - (sx1 - sx0) * 0.08, sy + cv * 0.45 + off);
        g.stroke();
      }
    }
    g.restore();
  }

  /**
   * Variable-pressure hand-drawn tapered ribbon stroke (Paper Flow K.line / shaky / pencil!).
   */
  function handLine(g, pts, opts = {}) {
    if (!pts || pts.length < 2) return;
    const color = opts.color || '#221E1C';
    const width = opts.width ?? 2.0;
    const alpha = opts.alpha ?? 0.88;
    const rough = opts.rough ?? 0.85;
    const seed = opts.seed || 7;
    const closed = !!opts.closed;
    const taper = opts.taper !== false && !closed;
    const step = opts.step ?? Math.max(3, width * 1.6);

    const base = opts.smooth ? splinePts(pts, closed, 0.55, 5) : pts;
    const rs = resample(base, step, closed);
    if (rs.length < 2) return;
    const r = rng(seed);

    g.save();
    g.strokeStyle = color;
    g.lineCap = 'round';
    g.lineJoin = 'round';

    for (let i = 0; i < rs.length - 1; i++) {
      const u = i / Math.max(1, rs.length - 1);
      const p0 = rs[i], p1 = rs[i + 1];
      // Slight paper tooth skip on thin pencil lines
      if (width < 1.8 && sampleTooth(p0[0], p0[1], 1) < 0.14) continue;
      const w0x = (noise(p0[0] * 0.08 + seed, p0[1] * 0.08, seed) - 0.5) * rough * 2;
      const w0y = (noise(p0[0] * 0.08, p0[1] * 0.08 + seed, seed + 5) - 0.5) * rough * 2;
      const w1x = (noise(p1[0] * 0.08 + seed, p1[1] * 0.08, seed) - 0.5) * rough * 2;
      const w1y = (noise(p1[0] * 0.08, p1[1] * 0.08 + seed, seed + 5) - 0.5) * rough * 2;

      let env = 1.0;
      if (taper) {
        if (u < 0.14) env *= 0.35 + 0.65 * (u / 0.14);
        if (u > 0.84) env *= 0.30 + 0.70 * ((1 - u) / 0.16);
      }
      const press = 0.76 + 0.44 * noise(i * 0.35 + seed, seed * 0.7, seed);
      g.lineWidth = Math.max(0.55, width * env * press);
      g.globalAlpha = clamp(alpha * (0.78 + 0.28 * r()), 0, 1);
      g.beginPath();
      g.moveTo(p0[0] + w0x, p0[1] + w0y);
      g.lineTo(p1[0] + w1x, p1[1] + w1y);
      g.stroke();
    }
    g.restore();
  }

  /**
   * Wax-crayon / dry-pastel broken scumble stroke along a path!
   * Creates crumbly, textured pigment dabs that skip across cold-press paper valleys.
   */
  function scumble(g, pts, opts = {}) {
    if (!pts || pts.length < 2) return;
    const color = opts.color || '#E8907E';
    const width = opts.width ?? 10;
    const alpha = opts.alpha ?? 0.55;
    const seed = opts.seed || 41;
    const closed = !!opts.closed;
    const density = opts.density ?? 1.0;
    const base = opts.smooth ? splinePts(pts, closed, 0.5, 5) : pts;
    const rs = resample(base, Math.max(2.5, width * 0.32), closed);
    const r = rng(seed);

    g.save();
    g.fillStyle = color;
    for (let i = 0; i < rs.length; i++) {
      const p = rs[i];
      const dots = Math.max(2, Math.round((width * 0.55) * density));
      for (let k = 0; k < dots; k++) {
        const ox = (r() - 0.5) * width;
        const oy = (r() - 0.5) * width;
        const x = p[0] + ox, y = p[1] + oy;
        const t = sampleTooth(x, y, 1.0);
        if (t < 0.34) continue; // skip paper valleys!
        const rad = (0.9 + r() * 1.9) * Math.min(1.6, width * 0.14);
        g.globalAlpha = alpha * clamp((t - 0.25) * 1.4, 0.15, 1) * (0.55 + r() * 0.55);
        g.beginPath();
        g.arc(x, y, rad, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
  }

  /**
   * Soft wax-crayon circular blush / highlight dab (tooth-broken, zero digital gradient banding!).
   */
  function crayonBlush(g, cx, cy, rx, ry, color, alpha = 0.45, seed = 53) {
    const r = rng(seed);
    const count = Math.min(340, Math.max(45, Math.round((rx * ry) / 8)));
    g.save();
    g.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const a = r() * Math.PI * 2;
      const rad = Math.sqrt(r());
      const x = cx + Math.cos(a) * rx * rad;
      const y = cy + Math.sin(a) * ry * rad;
      const t = sampleTooth(x, y, 1.0);
      if (t < 0.30) continue;
      const falloff = 1 - rad * rad;
      g.globalAlpha = alpha * falloff * clamp((t - 0.2) * 1.35, 0.2, 1) * (0.5 + r() * 0.65);
      const sz = 1.3 + r() * 2.4;
      g.beginPath();
      g.arc(x, y, sz, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  /**
   * Dry-brush multi-bristle stroke (great for Erhai lake ripples, clouds, woodgrain, hair sheen).
   */
  function bristle(g, x0, y0, x1, y1, opts = {}) {
    const color = opts.color || '#6E95B8';
    const width = opts.width ?? 10;
    const alpha = opts.alpha ?? 0.42;
    const hairs = opts.hairs ?? 7;
    const seed = opts.seed || 29;
    const curve = opts.curve ?? 6;
    const r = rng(seed);
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;

    g.save();
    g.strokeStyle = color;
    g.lineCap = 'round';
    for (let i = 0; i < hairs; i++) {
      const off = ((i / Math.max(1, hairs - 1)) - 0.5) * width + (r() - 0.5) * 1.4;
      const sx = x0 + nx * off + (r() - 0.5) * 4;
      const sy = y0 + ny * off + (r() - 0.5) * 4;
      const ex = x1 + nx * off + (r() - 0.5) * 4;
      const ey = y1 + ny * off + (r() - 0.5) * 4;
      const mx = (sx + ex) * 0.5 + nx * ((r() - 0.5) * curve);
      const my = (sy + ey) * 0.5 + ny * ((r() - 0.5) * curve);
      g.lineWidth = Math.max(0.8, (width / hairs) * (0.6 + r() * 0.9));
      g.globalAlpha = alpha * (0.45 + r() * 0.65);
      g.beginPath();
      g.moveTo(sx, sy);
      g.quadraticCurveTo(mx, my, ex, ey);
      g.stroke();
    }
    g.restore();
  }

  /**
   * Full Paper Flow Gouache Shape Painter!
   * Supports BOTH:
   *  - `grit: true` (pixel-accurate dry-brush edge thresholding on a tight bbox scratch canvas — use inside bakeLayer / V3!)
   *  - `grit: false` (fast live-frame mode using pre-baked tooth knockout + bristle streaks + crayon scumble rim)
   */
  function gouache(g, pts, opts = {}) {
    if (!pts || pts.length < 3) return;
    const color = opts.color || '#88A4BE';
    const seed = opts.seed || 17;
    const rough = opts.rough ?? 1.8;
    const alpha = opts.alpha ?? 1.0;
    const smooth = !!opts.smooth;
    const useGrit = !!opts.grit;
    const angle = opts.angle ?? -0.15;

    const poly0 = smooth ? splinePts(pts, true, 0.55, 5) : pts;
    const poly = rough > 0 ? hand(poly0, rough, seed, true, smooth ? 10 : 14) : poly0;
    const box = bbox(poly, 14);
    if (box.w < 2 || box.h < 2) return;

    if (useGrit) {
      // Render on tight local offscreen canvas, apply true pixel-level Paper Flow grit!
      const ox = Math.floor(box.x), oy = Math.floor(box.y);
      const cw = Math.ceil(box.w), ch = Math.ceil(box.h);
      const tmp = makeCanvas(cw, ch);
      const tg = tmp.getContext('2d');

      tg.save();
      tg.translate(-ox, -oy);

      // Soft feathered edge halo so grit thresholding produces organic dry-brush tooth!
      tracePoly(tg, poly, true);
      tg.fillStyle = color;
      tg.fill();
      tg.strokeStyle = rgba(color, 0.52);
      tg.lineWidth = opts.feather ?? 4.5;
      tg.lineJoin = 'round';
      tg.stroke();

      // Clipped internal directional bristle streaks & color variation
      tg.save();
      tracePoly(tg, poly, true);
      tg.clip();
      const stList = opts.streaks || [
        { color: shade(color, -0.14), count: 16, width: 7, alpha: 0.28 },
        { color: shade(color, 0.14), count: 12, width: 6, alpha: 0.24 }
      ];
      for (let i = 0; i < stList.length; i++) {
        const s = stList[i];
        streaks(tg, box, s.angle ?? angle, s.color, {
          seed: seed + 101 + i * 29,
          count: s.count ?? 18,
          width: s.width ?? 7,
          alpha: s.alpha ?? 0.30,
          curve: s.curve ?? 10
        });
      }
      if (opts.scumbleColor) {
        scumble(tg, poly, { color: opts.scumbleColor, width: opts.scumbleW ?? 11, alpha: opts.scumbleAlpha ?? 0.45, seed: seed + 404 });
      }
      if (opts.customClip) opts.customClip(tg);
      tg.restore();
      tg.restore();

      // Pixel-level Paper Flow grit!
      applyGrit(tmp, {
        ox, oy,
        thresh: opts.gritThresh ?? 0.30,
        lo: opts.gritLo ?? 0.14,
        hi: opts.gritHi ?? 0.68,
        scale: opts.gritScale ?? 1.0
      });

      g.save();
      g.globalAlpha = alpha;
      g.drawImage(tmp, ox, oy);
      if (opts.outline) {
        handLine(g, poly, {
          color: opts.outline,
          width: opts.outlineWidth ?? 1.6,
          alpha: opts.outlineAlpha ?? 0.62,
          rough: rough * 0.7,
          seed: seed + 71,
          closed: true
        });
      }
      g.restore();
      return;
    }

    // Fast live-frame mode (zero getImageData per frame, still rich Paper Flow texture!)
    g.save();
    g.globalAlpha = alpha;
    tracePoly(g, poly, true);
    g.fillStyle = color;
    g.fill();

    g.save();
    g.clip();
    const stList = opts.streaks || [];
    for (let i = 0; i < stList.length; i++) {
      const s = stList[i];
      streaks(g, box, s.angle ?? angle, s.color, {
        seed: seed + 101 + i * 29,
        count: s.count ?? 14,
        width: s.width ?? 6,
        alpha: s.alpha ?? 0.28,
        curve: s.curve ?? 9
      });
    }
    if (opts.customClip) opts.customClip(g);
    g.restore();

    if (opts.pastelEdge !== false) {
      scumble(g, poly, {
        color: opts.edgeScumble || color,
        width: opts.featherWidth ?? 5.5,
        alpha: alpha * 0.46,
        seed: seed + 37,
        closed: true,
        density: 0.7
      });
    }
    if (opts.outline) {
      handLine(g, poly, {
        color: opts.outline,
        width: opts.outlineWidth ?? 1.6,
        alpha: opts.outlineAlpha ?? 0.52,
        rough: rough * 0.7,
        seed: seed + 71,
        closed: true
      });
    }
    g.restore();
  }

  /**
   * Organic Paper Flow directional meadow / hillside / foliage field brush!
   */
  function field(g, poly, colors, opts = {}) {
    const box = bbox(poly, 4);
    const seed = opts.seed || 301;
    const r = rng(seed);
    const angle = opts.angle ?? -0.15;
    const count = opts.count ?? 140;
    const lenMin = opts.lenMin ?? 16;
    const lenMax = opts.lenMax ?? 48;
    const wMin = opts.wMin ?? 4;
    const wMax = opts.wMax ?? 13;

    g.save();
    tracePoly(g, poly, true);
    g.clip();

    // Base gouache wash
    g.fillStyle = colors[0];
    g.fillRect(box.x, box.y, box.w, box.h);

    // Sweeping painterly meadow strokes
    g.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const x = box.x + r() * box.w;
      const y = box.y + r() * box.h;
      const len = lerp(lenMin, lenMax, r());
      const ang = angle + (r() - 0.5) * 0.55;
      const w = lerp(wMin, wMax, r());
      g.strokeStyle = jitter(colors[i % colors.length], r, 10);
      g.lineWidth = w;
      g.globalAlpha = 0.28 + r() * 0.36;
      g.beginPath();
      g.moveTo(x - Math.cos(ang) * len * 0.5, y - Math.sin(ang) * len * 0.5);
      g.quadraticCurveTo(x, y - (r() - 0.3) * 8, x + Math.cos(ang) * len * 0.5, y + Math.sin(ang) * len * 0.5);
      g.stroke();
    }

    // Subtle sunlit wildflowers & blade flecks
    if (opts.flowers) {
      const fCols = opts.flowerColors || ['#FFFDF4', '#F4D66D', '#EC8AA8'];
      for (let i = 0; i < opts.flowers; i++) {
        const fx = box.x + r() * box.w;
        const fy = box.y + r() * box.h;
        g.fillStyle = fCols[i % fCols.length];
        g.globalAlpha = 0.72 + r() * 0.24;
        g.beginPath();
        g.arc(fx, fy, 1.8 + r() * 2.4, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
  }

  /**
   * Pre-bake 3 hand-drawn boil frames (boilIdx = 0, 1, 2) for silky 30fps playback
   * with authentic 6–8fps picture-book hand-painted line & texture boil!
   */
  function V3(w, h, drawFn) {
    const frames = [0, 1, 2].map((b) => {
      const c = makeCanvas(w, h);
      drawFn(c.getContext('2d'), b, w, h);
      return c;
    });
    return frames;
  }

  /**
   * Lazy static-layer cache: bakes a heavy full-grit background ONCE on first render!
   */
  const LAYER_CACHE = new Map();
  function bakeLayer(key, w, h, drawFn) {
    let c = LAYER_CACHE.get(key);
    if (!c) {
      c = makeCanvas(w, h);
      drawFn(c.getContext('2d'), w, h);
      LAYER_CACHE.set(key, c);
    }
    return c;
  }

  function applyPaperMultiply(g, w, h, alpha = 0.22) {
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.globalAlpha = alpha;
    for (let y = 0; y < h; y += TOOTH_SZ) {
      for (let x = 0; x < w; x += TOOTH_SZ) {
        g.drawImage(TOOTH_CANVAS, x, y);
      }
    }
    g.restore();
  }

  root.PF = {
    rng, hash2, noise, fbm, clamp, lerp, smoothstep, deg,
    rgb, hex, mix, rgba, shade, jitter,
    makeCanvas, splinePts, tracePoly, ellipsePts, bbox, resample, hand,
    TOOTH_SZ, TOOTH_CANVAS, KNOCKOUT_LIGHT, KNOCKOUT_MED,
    sampleTooth, makePaperSheet, applyGrit, streaks, handLine, scumble, crayonBlush, bristle, gouache, field,
    V3, bakeLayer, applyPaperMultiply
  };
})(window);
