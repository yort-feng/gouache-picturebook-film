/**
 * Exact 1:1 Paper Flow Girl & Puffin Module (pf_girl_exact.js)
 * Extracted directly from the user-approved Paper Flow prototype (100% pure Canvas 2D).
 */
(function (root) {
  'use strict';
const PR = {};

// ---------- randomness -------------------------------------------------------
PR.rng = seed => {
  let a = (seed >>> 0) || 1;
  const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.range = (lo, hi) => lo + (hi - lo) * f();
  f.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * f());
  f.pick = arr => arr[Math.floor(f() * arr.length)];
  f.gauss = () => { let u = 0, v = 0; while (!u) u = f(); while (!v) v = f(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  f.chance = p => f() < p;
  return f;
};

// ---------- value noise (deterministic, resolution independent) --------------
const hash2 = (x, y, s) => {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};
PR.hash2 = hash2;
PR.noise = (x, y, s = 0) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
PR.fbm = (x, y, oct = 4, s = 0) => {
  let sum = 0, amp = 0.5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) { sum += amp * PR.noise(x * f, y * f, s + i * 17); norm += amp; amp *= 0.5; f *= 2.03; }
  return sum / norm;
};

// ---------- maths ------------------------------------------------------------
PR.clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
PR.lerp = (a, b, t) => a + (b - a) * t;
PR.smoothstep = (a, b, x) => { const t = PR.clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
PR.v = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
  mul: (a, s) => [a[0] * s, a[1] * s], len: a => Math.hypot(a[0], a[1]),
  norm: a => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; },
  perp: a => [-a[1], a[0]], lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
  rot: (a, ang) => { const c = Math.cos(ang), s = Math.sin(ang); return [a[0] * c - a[1] * s, a[0] * s + a[1] * c]; },
  dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
  angle: a => Math.atan2(a[1], a[0]),
};
PR.deg = d => (d * Math.PI) / 180;

// ---------- colour -----------------------------------------------------------
PR.rgb = hex => { const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
PR.hex = ([r, g, b]) => '#' + [r, g, b].map(v => Math.round(PR.clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
PR.mix = (a, b, t) => { const A = typeof a === 'string' ? PR.rgb(a) : a, B = typeof b === 'string' ? PR.rgb(b) : b; return PR.hex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]); };
PR.rgba = (hex, a) => { const [r, g, b] = PR.rgb(hex); return `rgba(${r},${g},${b},${a})`; };
PR.shade = (hex, f) => (f >= 0 ? PR.mix(hex, '#ffffff', f) : PR.mix(hex, '#000000', -f));
PR.jitter = (hex, rng, amt = 0.06) => { const [r, g, b] = PR.rgb(hex); const j = () => 1 + (rng() - 0.5) * 2 * amt; const k = j(); return PR.hex([r * k * j() ** 0.3, g * k * j() ** 0.3, b * k * j() ** 0.3]); };
PR.lum = hex => { const [r, g, b] = PR.rgb(hex); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };

// ---------- canvases ---------------------------------------------------------
PR.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
// An offscreen canvas that shares the tile's 1000-unit space at a chosen pixel resolution.


// Run fn(data, w, h, k) over the whole tile in device pixels; k = px per unit.

// Paper / surface grain: lightness noise in unit space, so it looks the same at any size.



// ---------- paths ------------------------------------------------------------
// Catmull-Rom spline through points, emitted as cubic beziers into a Path2D (or ctx).
PR.spline = (pts, closed = false, tension = 0.5, target = new Path2D(), moveFirst = true) => {
  const n = pts.length; if (n < 2) return target;
  const P = i => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  if (moveFirst) target.moveTo(pts[0][0], pts[0][1]); else target.lineTo(pts[0][0], pts[0][1]);
  const segs = closed ? n : n - 1, k = tension / 3 * 2;
  for (let i = 0; i < segs; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    target.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k / 2, p1[1] + (p2[1] - p0[1]) * k / 2, p2[0] - (p3[0] - p1[0]) * k / 2, p2[1] - (p3[1] - p1[1]) * k / 2, p2[0], p2[1]);
  }
  if (closed) target.closePath();
  return target;
};
// Sample a Catmull-Rom spline into a dense polyline (for offsets, hatching, pecking...).
PR.splinePts = (pts, closed = false, per = 8, tension = 0.5) => {
  const n = pts.length, out = [], P = i => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const segs = closed ? n : n - 1, k = tension;
  for (let i = 0; i < segs; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    for (let j = 0; j < per; j++) {
      const t = j / per, t2 = t * t, t3 = t2 * t;
      const m1 = [(p2[0] - p0[0]) * k, (p2[1] - p0[1]) * k], m2 = [(p3[0] - p1[0]) * k, (p3[1] - p1[1]) * k];
      const h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
      out.push([h00 * p1[0] + h10 * m1[0] + h01 * p2[0] + h11 * m2[0], h00 * p1[1] + h10 * m1[1] + h01 * p2[1] + h11 * m2[1]]);
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
};
PR.poly = (pts, closed = true, target = new Path2D()) => { target.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) target.lineTo(pts[i][0], pts[i][1]); if (closed) target.closePath(); return target; };
PR.circle = (x, y, r, target = new Path2D()) => { target.moveTo(x + r, y); target.arc(x, y, r, 0, Math.PI * 2); target.closePath(); return target; };
PR.ellipse = (x, y, rx, ry, rot = 0, target = new Path2D()) => { target.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); target.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); target.closePath(); return target; };
PR.star = (x, y, r1, r2, n = 5, rot = -Math.PI / 2) => { const p = []; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = rot + (i * Math.PI) / n; p.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } return PR.poly(p); };
PR.rrect = (x, y, w, h, r, target = new Path2D()) => { target.roundRect ? target.roundRect(x, y, w, h, r) : target.rect(x, y, w, h); return target; };
// Transform a list of points with a 2x3 affine [a, b, c, d, e, f] (canvas order).
PR.tf = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
PR.tfPts = (m, pts) => pts.map(p => PR.tf(m, p));
PR.mat = (x = 0, y = 0, s = 1, rot = 0, sx = 1, sy = 1) => { const c = Math.cos(rot) * s, n = Math.sin(rot) * s; return [c * sx, n * sx, -n * sy, c * sy, x, y]; };
PR.matMul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
PR.pathT = (path, m) => { const p = new Path2D(); p.addPath(path, new DOMMatrix(m)); return p; };

// Rasterise a set of filled paths into an alpha mask (Uint8Array) at res x res over the tile.
// ============================================================================
(() => {
const K = (PR.kit = {});
const { clamp, lerp, noise, fbm, rng } = PR;

PR.W = 1920; PR.H = 1080; PR.TR = 2.8;          // frame in units, overlap between scenes in seconds
PR.scenes = {};
PR.scene = def => (PR.scenes[def.n] = def);

// ---------- geometry ----------------------------------------------------------
K.bbox = pts => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }; };
K.circlePts = (cx, cy, r, n = 28, a0 = 0, a1 = Math.PI * 2, ry = r) => { const o = []; const full = Math.abs(a1 - a0) >= Math.PI * 2 - 1e-6; const m = full ? n : n + 1; for (let i = 0; i < m; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * ry]); } return o; };
// Evenly spaced points along a polyline.
K.resample = (pts, step = 8, closed = false) => {
  const src = closed ? pts.concat([pts[0]]) : pts; const out = [[src[0][0], src[0][1]]]; let carry = 0;
  for (let i = 1; i < src.length; i++) {
    const a = src[i - 1], b = src[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (!L) continue;
    let d = step - carry; while (d <= L) { out.push([a[0] + dx * d / L, a[1] + dy * d / L]); d += step; } carry = L - (d - step);
  }
  if (!closed) { const e = src[src.length - 1], l = out[out.length - 1]; if (Math.hypot(e[0] - l[0], e[1] - l[1]) > step * 0.35 || out.length < 2) out.push([e[0], e[1]]); else out[out.length - 1] = [e[0], e[1]]; }
  return out;
};
// The hand: resample, then drift every point off its ideal position (slow wander + fast tremor).
// closed + over: the stroke runs past its own start by `over` units, as a pencil does.
K.hand = (pts, o = {}) => {
  const { wob = 2.5, tremor = 0.6, seed = 1, closed = false, step = 7, scale = 90, over = 0 } = o;
  const q = K.resample(pts, step, closed), n = q.length; if (n < 2) return q;
  const out = new Array(n), s0 = seed * 37.13 + 0.71;
  for (let i = 0; i < n; i++) {
    const a = q[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = q[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
    const s = i * step, d = (noise(s / scale, s0) - 0.5) * 2 * wob + (noise(s / (scale * 0.11), s0 + 71) - 0.5) * 2 * tremor;
    out[i] = [q[i][0] + nx * d, q[i][1] + ny * d];
  }
  if (closed) {
    if (over > 0) { const m = Math.min(n - 1, Math.max(1, Math.round(over / step))); for (let i = 0; i <= m; i++) out.push([out[i][0] + (noise(i * 0.7, s0 + 5) - 0.5) * wob * 1.6, out[i][1] + (noise(i * 0.7, s0 + 9) - 0.5) * wob * 1.6]); }
    else out.push([out[0][0], out[0][1]]);
  }
  return out;
};
// A variable-width band along a polyline. wfn(t, i) -> full width at that point.
K.ribbon = (pts, wfn) => {
  const n = pts.length, L = new Array(n), R = new Array(n);
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1;
    const h = wfn(n > 1 ? i / (n - 1) : 0, i) / 2; nx = nx / l * h; ny = ny / l * h;
    L[i] = [pts[i][0] + nx, pts[i][1] + ny]; R[i] = [pts[i][0] - nx, pts[i][1] - ny];
  }
  const p = new Path2D(); p.moveTo(L[0][0], L[0][1]); for (let i = 1; i < n; i++) p.lineTo(L[i][0], L[i][1]); for (let i = n - 1; i >= 0; i--) p.lineTo(R[i][0], R[i][1]); p.closePath(); return p;
};
// Same band as a closed point list (for fills, hatching, washes).
K.band = (pts, wfn) => { const n = pts.length, L = [], R = []; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; const h = (typeof wfn === 'number' ? wfn : wfn(n > 1 ? i / (n - 1) : 0, i)) / 2; nx = nx / l * h; ny = ny / l * h; L.push([pts[i][0] + nx, pts[i][1] + ny]); R.push([pts[i][0] - nx, pts[i][1] - ny]); } return L.concat(R.reverse()); };

// ---------- the line ------------------------------------------------------------
// One hand-drawn stroke. w = width, taper = [start, middle, end] pressure, pn = pressure
// noise, passes > 1 = the line is gone over again (sketchy). raw: pts are used as given.
K.line = (g, pts, o = {}) => {
  const closed = !!o.closed;
  const { w = 3, color = '#222', alpha = 1, taper = [0.35, 1, 0.45], pn = 0.22, seed = 1, wob = 1.6, tremor = 0.5, passes = 1, spread = 0.8, step = 6, over = closed ? 14 : 0, scale = 90, raw = false } = o;
  if (!pts || pts.length < 2) return;
  g.fillStyle = color;
  for (let k = 0; k < passes; k++) {
    const sd = seed + k * 101;
    const q = raw ? pts : K.hand(pts, { wob: wob * (k ? 1 + spread : 1), tremor, seed: sd, closed, step, over, scale });
    if (q.length < 2) continue;
    g.globalAlpha = alpha * (passes > 1 ? (k ? 0.55 : 0.8) : 1);
    const s1 = sd * 5.77;
    g.fill(K.ribbon(q, (t, i) => {
      const prof = t < 0.5 ? lerp(taper[0], taper[1], Math.min(1, t / 0.18)) : lerp(taper[2], taper[1], Math.min(1, (1 - t) / 0.18));
      return Math.max(0.25, w * prof * (1 + pn * (noise(i * 0.35, s1) - 0.5) * 2));
    }));
  }
  g.globalAlpha = 1;
};
// A blobby hand-made dot.
K.dot = (g, x, y, r, o = {}) => { const { color = '#222', alpha = 1, seed = 1, wob = 0.18 } = o; const pts = K.circlePts(x, y, r, 10).map((p, i) => [p[0] + (noise(i * 1.3, seed * 3.1) - 0.5) * 2 * wob * r, p[1] + (noise(i * 1.3, seed * 3.1 + 40) - 0.5) * 2 * wob * r]); g.globalAlpha = alpha; g.fillStyle = color; g.fill(PR.spline(pts, true)); g.globalAlpha = 1; };

// Scribble / hatch fill of a closed polygon. Lines are found by scanline, so they can
// stop short of the outline or run over it (spill) the way a real hand does.
// zig: one continuous back-and-forth scribble (crayon); otherwise separate strokes.
K.hatch = (g, poly, o = {}) => {
  const { angle = -0.9, gap = 9, w = 3, color = '#333', alpha = 0.8, seed = 1, wob = 2, zig = false, spill = 4, jitter = 0.35, pn = 0.3, taper = [0.6, 1, 0.6], skip = 0, step = 7 } = o;
  const r = rng(seed * 7919 + 13), c = Math.cos(-angle), s = Math.sin(-angle);
  const P = poly.map(p => [p[0] * c - p[1] * s, p[0] * s + p[1] * c]), b = K.bbox(P), segs = [];
  for (let y = b.y0 + gap * r(); y < b.y1; y += gap * Math.max(0.3, 1 + (r() - 0.5) * 2 * jitter)) {
    const xs = []; for (let i = 0, n = P.length; i < n; i++) { const a = P[i], d = P[(i + 1) % n]; if ((a[1] <= y) !== (d[1] <= y)) xs.push(a[0] + (y - a[1]) / (d[1] - a[1]) * (d[0] - a[0])); }
    xs.sort((m, n2) => m - n2);
    for (let i = 0; i + 1 < xs.length; i += 2) { if (skip && r() < skip) continue; const e0 = xs[i] - spill * (r() * 1.4 - 0.4), e1 = xs[i + 1] + spill * (r() * 1.4 - 0.4); if (e1 - e0 > 1) segs.push([e0, e1, y + (r() - 0.5) * gap * 0.3, y + (r() - 0.5) * gap * 0.3]); }
  }
  const back = (x, y) => [x * c + y * s, -x * s + y * c];
  if (zig) {
    let line = [], flip = false, lastY = -1e9, cnt = 0;
    const flush = () => { if (line.length > 1) K.line(g, line, { w, color, alpha, seed: seed + (cnt++) * 17, wob, pn, taper: [0.8, 1, 0.8], step }); line = []; };
    for (const q of segs) { if (q[2] - lastY > gap * 2.2) flush(); const A = back(q[0], q[2]), B = back(q[1], q[3]); if (flip) line.push(B, A); else line.push(A, B); flip = !flip; lastY = q[2]; }
    flush();
  } else segs.forEach((q, i) => K.line(g, [back(q[0], q[2]), back(q[1], q[3])], { w, color, alpha: alpha * (0.75 + 0.25 * r()), seed: seed + i * 3, wob, pn, taper, step }));
};

// ---------- surfaces: tooth, grain, paper ----------------------------------------
// Tileable 256 px grain tiles. 'alpha' tiles carve dry media (destination-out);
// 'grey' tiles darken (multiply) for paper grain and pigment granulation.
const tiles = {};
const pnoise = (x, y, P, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const h = (a, b) => PR.hash2(((a % P) + P) % P, ((b % P) + P) % P, s); const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
K.toothTile = (kind = 'rough', mode = 'alpha') => {
  const key = kind + ':' + mode; if (tiles[key]) return tiles[key];
  const N = 256, c = PR.canvas(N, N), x = c.getContext('2d'), img = x.createImageData(N, N), d = img.data;
  const cfg = { fine: [0.56, 3.4, 11], rough: [0.5, 3.0, 23], coarse: [0.44, 2.6, 37], canvas: [0.5, 2.8, 41], laid: [0.52, 3.0, 53] }[kind] || [0.5, 3, 23];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let n = 0.42 * PR.hash2(i, j, cfg[2]) + 0.36 * pnoise(i / 4, j / 4, 64, cfg[2] + 1) + 0.22 * pnoise(i / 16, j / 16, 16, cfg[2] + 2);
    if (kind === 'coarse') n = 0.3 * PR.hash2(i, j, cfg[2]) + 0.4 * pnoise(i / 5.12, j / 5.12, 50, cfg[2] + 1) + 0.3 * pnoise(i / 16, j / 16, 16, cfg[2] + 2);
    if (kind === 'canvas') n = n * 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(i * Math.PI / 4 + 0.6 * Math.sin(j * Math.PI / 32)) * Math.sin(j * Math.PI / 4));
    if (kind === 'laid') n = n * 0.8 + 0.2 * (0.5 + 0.5 * Math.sin(j * Math.PI / 4));
    const a = clamp((n - cfg[0]) * cfg[1] + 0.5), q = (j * N + i) * 4;
    if (mode === 'alpha') { d[q] = d[q + 1] = d[q + 2] = 0; d[q + 3] = a * 255; }
    else { const v = 255 - a * 150; d[q] = d[q + 1] = d[q + 2] = v; d[q + 3] = 255; }
  }
  x.putImageData(img, 0, 0); return (tiles[key] = c);
};
const patFill = (g, tile, strength, op, o) => {
  const k = o.k || g.k || 1, sc = (o.scale || 1) * 0.75 * k; const pat = g.createPattern(tile, 'repeat');
  pat.setTransform(new DOMMatrix().translate((o.ox || 0) * k, (o.oy || 0) * k).scale(sc));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = op; g.globalAlpha = strength; g.fillStyle = pat; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore();
};
// Bite the paper's tooth out of everything drawn so far on this context (dry media skip the
// valleys of the paper). Use on a scratch layer or the hero sprite, never on a painted sheet.
K.applyTooth = (g, kind = 'rough', strength = 0.5, o = {}) => patFill(g, K.toothTile(kind, 'alpha'), strength, 'destination-out', o);
// Darken the whole context with a grain (paper texture under paint, granulating pigment).
K.texture = (g, kind = 'fine', strength = 0.15, o = {}) => patFill(g, K.toothTile(kind, 'grey'), strength, o.op || 'multiply', o);

// A scratch layer in unit space. K.stamp puts it onto another context.
K.layer = (w, h, k = 1) => { const c = PR.canvas(Math.ceil(w * k), Math.ceil(h * k)), g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.k = k; return { c, g, k, w, h }; };
K.stamp = (g, L, x = 0, y = 0, o = {}) => { g.save(); g.globalAlpha = o.alpha == null ? 1 : o.alpha; g.globalCompositeOperation = o.op || 'source-over'; g.imageSmoothingEnabled = true; g.drawImage(L.c || L, x, y, o.w || L.w, o.h || L.h); g.restore(); };
// Draw dry-media strokes on a scratch layer, bite the tooth, stamp the result at (x, y).
K.dry = (g, x, y, w, h, fn, o = {}) => { const L = K.layer(w, h, g.k || 1); L.g.translate(-x, -y); fn(L.g, L); K.applyTooth(L.g, o.tooth || 'rough', o.strength == null ? 0.5 : o.strength, { ox: (o.seed || 0) * 37 % 190, oy: (o.seed || 0) * 91 % 190, scale: o.scale || 1 }); K.stamp(g, L, x, y, o); };
// Soft (blurred) copy of a layer; works without ctx.filter (Safari).
K.soft = (L, r = 8) => { const k = L.k || 1, f = clamp(r * k / 2.2, 1, 24), w = Math.max(2, Math.round(L.c.width / f)), h = Math.max(2, Math.round(L.c.height / f)); const a = PR.canvas(w, h), ax = a.getContext('2d'); ax.imageSmoothingEnabled = true; ax.imageSmoothingQuality = 'high'; ax.drawImage(L.c, 0, 0, w, h); const o = K.layer(L.w, L.h, k); o.g.imageSmoothingEnabled = true; o.g.imageSmoothingQuality = 'high'; o.g.drawImage(a, 0, 0, L.w, L.h); return o; };

// A sheet of paper filling (x, y, w, h): tone, slow mottling, fibres, specks, grain.
// If the paper does not cover the whole context, pass toothAmt: 0 and texture it yourself.
K.paper = (g, w, h, o = {}) => {
  const { base = '#f2eadb', seed = 1, mottle = 0.05, fibre = 0.6, speck = 0.5, tooth = 'fine', toothAmt = 0.1, x = 0, y = 0, fibreCol = ['#6b5a44', '#ffffff'] } = o;
  const r = rng(seed * 97 + 5); g.save(); g.fillStyle = base; g.fillRect(x, y, w, h);
  const mw = Math.max(2, Math.ceil(w / 24)), mh = Math.max(2, Math.ceil(h / 24)), m = PR.canvas(mw, mh), mx = m.getContext('2d'), im = mx.createImageData(mw, mh);
  for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) { const n = fbm(i / 9, j / 9, 3, seed + 3), q = (j * mw + i) * 4; im.data[q] = im.data[q + 1] = im.data[q + 2] = n < 0.5 ? 0 : 255; im.data[q + 3] = Math.min(255, Math.abs(n - 0.5) * 4 * mottle * 255); }
  mx.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(m, x, y, w, h);
  g.lineCap = 'round';
  for (let i = 0, nf = Math.round(w * h / 5200 * fibre); i < nf; i++) { const fx = x + r() * w, fy = y + r() * h, a = r() * 6.283, L = 4 + r() * 16, cv = (r() - 0.5) * 8; g.strokeStyle = r() < 0.6 ? fibreCol[0] : fibreCol[1]; g.globalAlpha = 0.05 + r() * 0.1; g.lineWidth = 0.4 + r() * 0.7; g.beginPath(); g.moveTo(fx, fy); g.quadraticCurveTo(fx + Math.cos(a) * L / 2 + cv, fy + Math.sin(a) * L / 2 + cv, fx + Math.cos(a) * L, fy + Math.sin(a) * L); g.stroke(); }
  g.fillStyle = fibreCol[0];
  for (let i = 0, ns = Math.round(w * h / 9000 * speck); i < ns; i++) { g.globalAlpha = 0.06 + r() * 0.2; g.beginPath(); g.arc(x + r() * w, y + r() * h, 0.4 + r() * 1.2, 0, 6.283); g.fill(); }
  g.restore();
  if (toothAmt) K.texture(g, tooth, toothAmt);
};

// ---------- wet media ---------------------------------------------------------------
// A watercolour-ish wash of a closed polygon: uneven double layer + pigment pooled at the edge.
K.wash = (g, pts, o = {}) => {
  const { color = '#5b8fb0', alpha = 0.45, edge = 0.5, seed = 1, wob = 5, layers = 2, edgeW = 7, step = 10 } = o;
  g.save();
  for (let k = 0; k < layers; k++) {
    const p = PR.poly(K.hand(pts, { wob: wob * (1 + k * 0.8), tremor: 1.2, seed: seed + k * 31, closed: true, step }));
    g.globalAlpha = Math.min(1, alpha / layers * 1.15); g.fillStyle = color; g.fill(p);
    if (k === 0 && edge) { g.save(); g.clip(p); g.strokeStyle = color; g.lineJoin = 'round'; for (let e = 0; e < 3; e++) { g.globalAlpha = Math.min(1, alpha * edge * (0.22 + e * 0.16)); g.lineWidth = edgeW * 2 * (1 - e * 0.3); g.stroke(p); } g.restore(); }
  }
  g.restore();
};
// Flecks of paint or dust inside a rectangle.
K.spatter = (g, x, y, w, h, o = {}) => { const { n = 60, color = '#333', alpha = 0.5, seed = 1, r0 = 0.5, r1 = 2.6 } = o; const r = rng(seed * 53 + 1); g.fillStyle = color; for (let i = 0; i < n; i++) { g.globalAlpha = alpha * (0.3 + 0.7 * r()); const rr = r0 + (r1 - r0) * r() * r(); g.beginPath(); g.ellipse(x + r() * w, y + r() * h, rr, rr * (0.6 + r() * 0.6), r() * 3, 0, 6.283); g.fill(); } g.globalAlpha = 1; };
// A line of illegible handwriting (notes in a margin).
K.scrawl = (g, x, y, w, o = {}) => {
  const { size = 13, seed = 1, color = '#4a4038', alpha = 0.8, lw = 1.3, slant = 0.25 } = o; const r = rng(seed * 331 + 7); let cx = x, i = 0;
  while (cx < x + w - size) {
    const wl = Math.min(x + w - cx, size * (1.2 + r() * 3.2)), word = [];
    for (let px = 0; px < wl; px += size * 0.28) { const up = r() < 0.14 ? -size * (0.9 + r() * 0.5) : r() < 0.1 ? size * 0.6 : 0; word.push([cx + px - up * slant * 0.3, y + Math.sin(px * 2.6 / size + r() * 0.8) * size * 0.28 + up]); }
    if (word.length > 1) K.line(g, PR.splinePts(word, false, 4), { w: lw, color, alpha, seed: seed + (i++) * 7, wob: 0.4, tremor: 0.2, taper: [0.6, 1, 0.6], step: 3 });
    cx += wl + size * (0.5 + r() * 0.5);
  }
};
// The re-drawing tick: an integer that changes `fps` times a second (seed your wobble with it).
K.boil = (t, fps = 8) => Math.floor(t * fps);
})();
    const K = PR.kit, { clamp, lerp, noise, rng } = PR;
    const ss = PR.smoothstep, TAU = Math.PI * 2;
    const DX = 292, DY = -4;
    let R = null;
// ---------- palette (sampled from refs/ref1) ---------------------------------------
const C = {
  paper: '#f8f5ec', ink: '#15161c',
  skin: '#f0ccbc', skinL: '#f8dfd2', skinD: '#e4b5a2', skinSh: '#d49d89',
  blush: '#e8847d', blush2: '#e2686a', nose: '#db5867', noseL: '#f09199', noseD: '#b23f4f', lip: '#d65d66', lipD: '#8f2735',
  hair: '#0e1017', hairL: '#2a2e3a', hairB: '#2f72d4', hairT: '#1f9a8c',
  eye: '#fdfdfb', pupil: '#14151a',
  brim: '#9a4fd6', brimD: '#6a2e9e', brimL: '#bb8ced', crayY: '#ebb92c',
  crown: '#1f56ba', crownL: '#4b84da', crownLL: '#9cbbe6', crownD: '#163d8c', teal: '#22a092', tealD: '#167a72', tealL: '#64c8b6',
  pB: '#0f1118', pBL: '#2c313e', pW: '#f6f5f0', beak: '#ee5f45', beakL: '#f8a47c', beakBase: '#3d6186', beakY: '#e6b13a',
  wingB: '#2378c0', wingT: '#169086', feet: '#e5583a', feetD: '#a83c2a',
  earring: '#f4c636', earringD: '#d29d12',
  coat: '#eeb51d', coatL: '#f8d65a', coatLL: '#fcebaa', coatD: '#c98a0b',
  band: '#8a40c2', bandD: '#66289a', bandL: '#a96ae0',
  colB: '#2d68d0', colBD: '#1b469a', colBL: '#5b8fe2', colT: '#1fa39a', colTD: '#137a73', colTL: '#69cbbd',
  shirt: '#eef3f5', stripe: '#4a87a8', stripe2: '#3c8e98', navy: '#1c2c66',
  strap: '#131419', bino: '#2d6ad2', binoD: '#1a3f8f', binoL: '#6a9ae8', cap: '#ea5f4d', lens: '#3cb2a5', lensD: '#10303a', tag: '#f2c330', tagD: '#c5880f',
  sea: '#72a6c0', seaL: '#a9cad8', seaD: '#5f98b5', sky: '#c4dbe5', grass: '#b9cf8e', grassL: '#d3e0b2', grassD: '#7f9d5a', grass2: '#a7c27d', ochre: '#c9a64a',
  rock: '#ad9a86', rockD: '#7f6d5d', thrift: '#e58fb0',
};

// ---------- the medium ---------------------------------------------------------------
let TOOTH = null;
const tooth = () => { if (TOOTH) return TOOTH; const d = K.toothTile('rough', 'alpha').getContext('2d').getImageData(0, 0, 256, 256).data, a = new Uint8Array(65536); for (let i = 0; i < 65536; i++) a[i] = d[i * 4 + 3]; return (TOOTH = a); };

// Dry-brush rim: the shape's alpha is thresholded against (blurred alpha + paper grain), so the
// edge breaks up into the paper's tooth the way gouache dragged over rough paper does.
const grit = (L, o = {}) => {
  const { r = 8, edge = 2.4, grain = 1.3, inner = 0.3, seed = 1 } = o;
  const W = L.c.width, H = L.c.height, T = tooth(); if (W < 3 || H < 3) return;
  const sm = K.soft(L, r), im = L.g.getImageData(0, 0, W, H), d = im.data, sd = sm.g.getImageData(0, 0, W, H).data;
  const q = 1 / (0.75 * L.k), q2 = q * 0.43, ox = (seed * 61) & 255, oy = (seed * 113) & 255;
  for (let y = 0; y < H; y++) {
    const r1 = (((y * q + oy) | 0) & 255) << 8, r2 = (((y * q2 + oy * 3) | 0) & 255) << 8;
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, a = d[i + 3]; if (!a) continue;
      const gr = (T[r1 | (((x * q + ox) | 0) & 255)] * 0.6 + T[r2 | (((x * q2 + ox * 3) | 0) & 255)] * 0.4) / 255;
      let v = (sd[i + 3] / 255 - 0.5) * edge + 0.5 - (gr - 0.5) * grain;
      v = v < 0 ? 0 : v > 1 ? 1 : v;
      d[i + 3] = a * v;
      // the paper's tooth shows in the paint as a lighter speck (opaque: never a hole onto what lies beneath)
      const p = inner * gr * gr * gr * gr; if (p > 0.01) { d[i] += (248 - d[i]) * p; d[i + 1] += (245 - d[i + 1]) * p; d[i + 2] += (236 - d[i + 2]) * p; }
    }
  }
  L.g.putImageData(im, 0, 0);
};

// Bristle streaks inside a clipped shape: broken dry strokes whose tone drifts across the shape.
const streaks = (s, b, o) => {
  const { color, light, dark, seed = 1, ang = 0, density = 1, sw = [0.6, 2.6], alpha = 0.28, drift = 0.6, len = 1 } = o;
  const r = rng(seed * 131 + 7), ca = Math.cos(ang), sa = Math.sin(ang), half = Math.hypot(b.w, b.h) / 2 + 4;
  const n = Math.round(half * 2 / 3.0 * density); s.lineCap = 'round'; s.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    const v = (r() * 2 - 1) * half, px = b.cx - sa * v, py = b.cy + ca * v;
    const tv = clamp((PR.fbm(px / 150, py / 150, 3, seed) - 0.5) * 2.4 * drift + (r() - 0.5) * 0.9 + 0.5);
    s.strokeStyle = tv < 0.5 ? PR.mix(dark, color, tv * 2) : PR.mix(color, light, (tv - 0.5) * 2);
    s.globalAlpha = alpha * (0.35 + r() * 0.8); s.lineWidth = sw[0] + (sw[1] - sw[0]) * r() * r();
    const L = half * (0.3 + r() * 1.1) * len, u0 = (r() - 0.5) * half * 1.7 - L / 2;
    s.beginPath(); let pen = false;
    for (let u = 0; u <= L; u += 7) {
      const uu = u0 + u, wv = (noise(uu / 70, i * 0.37, seed) - 0.5) * 7;
      if (noise(uu / 13, i * 1.7, seed + 5) < 0.3) { pen = false; continue; }
      const x = px + ca * uu - sa * wv, y = py + sa * uu + ca * wv;
      if (!pen) { s.moveTo(x, y); pen = true; } else s.lineTo(x, y);
    }
    s.stroke();
  }
  s.globalAlpha = 1;
};

// One opaque gouache shape: hand edge, bristle streaks, tone drift, dry grainy rim.
const gouache = (g, pts, o = {}) => {
  const { color, seed = 1, wob = 2, pad = 14, r = 8, grain = 1.3, edge = 2.4, inner = 0.3, extra, step = 5 } = o;
  const light = o.light || PR.shade(color, 0.16), dark = o.dark || PR.shade(color, -0.16);
  const q = K.hand(pts, { wob, tremor: 0.7, seed, closed: true, step });
  const b = K.bbox(q), x0 = Math.floor(b.x0 - pad), y0 = Math.floor(b.y0 - pad), w = Math.ceil(b.w + pad * 2), h = Math.ceil(b.h + pad * 2);
  const L = K.layer(w, h, g.k || 1), s = L.g; s.translate(-x0, -y0);
  const P = PR.poly(q); s.fillStyle = color; s.fill(P);
  s.save(); s.clip(P);
  if (o.streak !== false) streaks(s, b, { color, light, dark, seed, ang: o.ang || 0, density: o.density || 1, sw: o.sw, alpha: o.salpha == null ? 0.3 : o.salpha, drift: o.drift == null ? 0.6 : o.drift, len: o.slen || 1 });
  if (extra) extra(s, b, q);
  s.restore();
  if (r > 0) grit(L, { r, grain, edge, inner, seed });
  K.stamp(g, L, x0, y0);
  return q;
};

// Crayon: short strokes scumbled in a disc, later bitten by the tooth.
const scumble = (s, cx, cy, rx, ry, o) => {
  const { color, n = 200, w = [1.2, 3], len = [5, 16], ang = -0.9, angJ = 0.35, alpha = 0.55, seed = 1, fall = 0.85 } = o;
  const r = rng(seed * 29 + 11); s.strokeStyle = color; s.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, d = Math.sqrt(r()), f = 1 - d * d * fall;
    const x = cx + Math.cos(a) * d * rx, y = cy + Math.sin(a) * d * ry, L = len[0] + r() * (len[1] - len[0]), an = ang + (r() - 0.5) * angJ * 2;
    s.globalAlpha = alpha * f * (0.35 + 0.65 * r()); s.lineWidth = w[0] + r() * (w[1] - w[0]);
    s.beginPath(); s.moveTo(x - Math.cos(an) * L / 2, y - Math.sin(an) * L / 2); s.lineTo(x + Math.cos(an) * L / 2, y + Math.sin(an) * L / 2); s.stroke();
  }
  s.globalAlpha = 1;
};
const crayon = (g, box, fn, o = {}) => K.dry(g, box[0], box[1], box[2], box[3], fn, { tooth: o.kind || 'rough', strength: o.strength == null ? 0.6 : o.strength, seed: o.seed || 1 });
// Pencil lines (Catmull-Rom through the given points), bitten lightly by the tooth.
const pencil = (g, lines, o = {}) => {
  const all = [].concat(...lines), b = K.bbox(all), pad = 12;
  K.dry(g, b.x0 - pad, b.y0 - pad, b.w + pad * 2, b.h + pad * 2, s => lines.forEach((l, i) => K.line(s, l.length > 2 ? PR.splinePts(l, false, 6) : l, { w: o.w || 1.7, color: o.color || C.ink, alpha: o.alpha == null ? 0.92 : o.alpha, seed: (o.seed || 1) + i * 13, wob: o.wob == null ? 1.1 : o.wob, tremor: 0.45, taper: o.taper || [0.3, 1, 0.4], pn: 0.35, step: 4 })), { tooth: 'fine', strength: o.tooth == null ? 0.35 : o.tooth, seed: o.seed || 1 });
};
const blobPts = (cx, cy, rx, ry, seed, j = 0.06, n = 22, rot = 0) => { const o = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, m = 1 + (noise(i * 0.6, seed * 0.13) - 0.5) * 2 * j, x = Math.cos(a) * rx * m, y = Math.sin(a) * ry * m; o.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]); } return o; };

// layers in reference space
const mkL = (x, y, w, h, k, fn) => { const L = K.layer(w, h, k); L.g.translate(-x, -y); L.x = x; L.y = y; fn(L.g); return L; };
const V3 = (box, k, fn) => [0, 1, 2].map(v => mkL(box[0], box[1], box[2], box[3], k, g => fn(g, 3 + v * 977, v)));
const put = (g, L, a) => { if (a != null) g.globalAlpha = a; g.drawImage(L.c, L.x, L.y, L.w, L.h); if (a != null) g.globalAlpha = 1; };

// ---------- geometry of the girl (reference pixels) -------------------------------------
const FACE = [[445, 326], [560, 320], [652, 328], [702, 358], [729, 408], [742, 458], [745, 515], [736, 565], [712, 601], [675, 626], [620, 639], [548, 643], [480, 637], [425, 621], [388, 596], [365, 561], [356, 515], [358, 465], [372, 420], [400, 368]];
const EYE = [{ x: 462, y: 468, rx: 43, ry: 40, pr: 15.5 }, { x: 623, y: 453, rx: 49.5, ry: 45, pr: 16.5 }];   // whites +8%, viewer-left eye sits 5 lower
const PIV = [547, 688];                                  // the head turns about the top of the neck
const PF = [482, 207];                                   // puffin's feet on the crown
const CROWN_BASE = [540, 296];

// hem: soft, rounded, irregular lobes hanging down, each a different size, sharp little notches between (ref1c/1d)
// The hem: 11 irregular points of different width (44-75) and depth (14-34), cut with a brush so each one has a
// slightly bellied side and a straighter side, the tip skewed off-centre; the outer ones flick outward (ref1c/1d).
const HEM_W = [72, 50, 66, 44, 75, 58, 70, 46, 64, 56, 61];                 // right -> left, 662 units in all
const HEM_D = [30, 17, 26, 34, 15, 28, 21, 33, 14, 25, 22];
const HEM_SK = [0.2, 0.3, 0.42, 0.56, 0.44, 0.62, 0.5, 0.64, 0.7, 0.76, 0.82];   // tip position along the point (0 = its right end)
const hemPts = () => { const o = []; let x = 882;
  for (let i = 0; i < HEM_W.length; i++) { const w = HEM_W[i], cy0 = 682 + 9 * (noise(i * 0.9, 4.1) - 0.5) * 2 + (x - 550) * 0.012, cy1 = 682 + 9 * (noise((i + 1) * 0.9, 4.1) - 0.5) * 2 + (x - w - 550) * 0.012, dep = HEM_D[i], sk = HEM_SK[i], pw = 0.8 + 0.6 * noise(i * 0.77, 9.3);
    for (let j = 0; j < 16; j++) { const u = j / 16, side = u < sk ? u / sk : (1 - u) / (1 - sk);
      // convex on one flank, nearly straight on the other: reads as a brush-cut point, not a stamped scallop
      const bulge = Math.pow(side, u < sk ? pw : 1.25 - 0.3 * pw);
      o.push([x - w * u + (j === 0 ? 0 : (noise(i * 3 + j, 2.7) - 0.5) * 3), lerp(cy0, cy1, u) + dep * bulge + (noise(i, j * 0.7) - 0.5) * 2.4]); }
    x -= w; }
  o.push([x + 4, 670 + (x - 550) * 0.012]); return o; };
// the bob flares out from the ear line into an A-line, wider than the brim at the hem on both sides (ref1c/1d)
const HAIR = [[262, 440], [282, 394], [322, 358], [382, 336], [450, 326], [548, 318], [650, 326], [724, 342], [788, 374], [830, 420], [852, 474], [862, 532], [870, 592], [878, 646], [884, 684]].concat(hemPts(), [[218, 680], [226, 630], [234, 578], [242, 528], [250, 480]]);
// blue / teal crayon bands in the black hair, each following the hair's contour (ref1a/1b)
const HAIR_STRANDS = [
  { p: [[338, 364], [308, 390], [290, 428], [281, 474], [276, 520]], w: 13, c: ['#2e6fd6', '#5b92e8'] },
  { p: [[284, 470], [276, 530], [268, 590], [260, 646], [254, 684]], w: 11, c: ['#1f9e86', '#4cc0a8'] },
  { p: [[318, 560], [310, 610], [304, 652], [300, 690]], w: 9, c: ['#2e6fd6', '#5b92e8'] },
  { p: [[386, 604], [374, 640], [366, 672], [362, 698]], w: 9, c: ['#1f9e86', '#4cc0a8'] },
  { p: [[712, 350], [762, 372], [806, 410], [834, 456], [848, 508]], w: 13, c: ['#2e6fd6', '#5b92e8'] },
  { p: [[846, 486], [856, 546], [862, 604], [868, 660], [872, 694]], w: 11, c: ['#1f9e86', '#4cc0a8'] },
  { p: [[806, 540], [818, 592], [828, 640], [834, 694]], w: 10, c: ['#2e6fd6', '#5b92e8'] },
  { p: [[742, 588], [758, 626], [770, 664], [776, 700]], w: 9, c: ['#1f9e86', '#4cc0a8'] },
];
// one crayon band: 4-7 waxy strands side by side that pinch at both ends and skip on the tooth
const strandBand = (s, P, W, cols, sd) => {
  const q = PR.splinePts(P, false, 8), n = q.length, r = rng(sd), nh = 4 + Math.round(W / 4); s.lineCap = 'round';
  for (let h = 0; h < nh; h++) {
    const off = (h / (nh - 1) - 0.5) * W + (r() - 0.5) * 2, st = Math.floor(r() * n * 0.12), en = n - Math.floor(r() * n * 0.15);
    s.strokeStyle = r() < 0.7 ? cols[0] : cols[1]; s.globalAlpha = 0.42 + r() * 0.42; s.lineWidth = 1.1 + r() * 1.7; s.beginPath(); let pen = false;
    for (let i = st; i < en; i++) {
      if (noise(i * 0.45, h * 3.7, sd) < 0.33) { pen = false; continue; }
      const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
      const pf = Math.pow(Math.sin(Math.PI * i / (n - 1)), 0.6), d = off * pf + (noise(i * 0.2, h, sd + 3) - 0.5) * 2;
      const x = q[i][0] + nx * d, y = q[i][1] + ny * d; if (!pen) { s.moveTo(x, y); pen = true; } else s.lineTo(x, y);
    }
    s.stroke();
  }
  s.globalAlpha = 1;
};
// ---------- painting the girl -----------------------------------------------------------
const paintHairBack = (g, sd) => {
  gouache(g, HAIR, { color: '#0f1016', light: '#2a2c38', dark: '#07080b', seed: sd, ang: Math.PI / 2 + 0.05, salpha: 0.62, sw: [0.8, 3.4], density: 1.7, drift: 0.9, slen: 1.3, r: 6, wob: 1.6, inner: 0.06, extra: s => {
    // vertical dry-brush streaks with lighter gaps
    const r = rng(sd + 3); s.lineCap = 'round';
    for (let i = 0; i < 110; i++) { const x = 222 + r() * 666, y0 = 330 + r() * 210, L = 80 + r() * 260; s.strokeStyle = r() < 0.7 ? '#2a2c38' : '#1b1d27'; s.globalAlpha = 0.25 + r() * 0.45; s.lineWidth = 1 + r() * 3.2; s.beginPath(); let pen = false; for (let y = y0; y < y0 + L; y += 9) { if (noise(y / 15, i * 1.3, sd) < 0.32) { pen = false; continue; } const xx = x + (y - 330) * (x < 548 ? -0.09 : 0.07) + (noise(y / 60, i, sd + 2) - 0.5) * 6; if (!pen) { s.moveTo(xx, y); pen = true; } else s.lineTo(xx, y); } s.stroke(); }
    s.globalAlpha = 1;
    // coloured crayon bands running with the hair: long curves from the crown down to the scalloped ends
    HAIR_STRANDS.forEach((l, i) => strandBand(s, l.p, l.w, l.c, sd * 7 + i * 31));
  } });
  // a couple of hem points broken by single stray strokes, and short wisps
  // four loose strands slipping out below the points, hanging 30-60 u, thin and skipping on the tooth
  pencil(g, [[[468, 688], [472, 712], [470, 732], [476, 748]], [[716, 684], [720, 708], [717, 730], [722, 746], [726, 756]], [[284, 690], [279, 716], [282, 738], [278, 762]], [[846, 694], [852, 722], [849, 744], [855, 764]]], { w: 1.5, seed: sd + 3, alpha: 0.85, taper: [0.6, 1, 0.1] });
};
const paintNeck = (g, sd) => {
  gouache(g, [[518, 606], [576, 606], [577, 700], [579, 766], [562, 772], [548, 774], [534, 772], [516, 766], [518, 700]], { color: C.skin, light: C.skinL, dark: C.skinD, seed: sd, ang: Math.PI / 2, r: 4, wob: 1.2, extra: s => {
    scumble(s, 545, 652, 40, 18, { color: '#c98d79', n: 160, w: [1.5, 3.5], len: [8, 20], ang: 0, alpha: 0.7, seed: sd + 1 });
    scumble(s, 524, 720, 8, 50, { color: C.skinD, n: 60, ang: Math.PI / 2, alpha: 0.5, seed: sd + 2 });
  } });
  pencil(g, [[[505, 768], [528, 775], [548, 777], [570, 774], [592, 766]]], { w: 1.7, seed: sd + 4 });
  const r = rng(sd + 9), tk = []; for (let x = 510; x < 590; x += 9) { const y = 772 + Math.sin((x - 505) / 87 * Math.PI) * 3; tk.push([[x, y], [x + 0.5, y + 4.5 + r() * 2]]); } pencil(g, tk, { w: 1.4, seed: sd + 5, wob: 0.3 });
};
const paintFace = (g, sd) => {
  gouache(g, FACE, { color: C.skin, light: C.skinL, dark: C.skinD, seed: sd, ang: -1.15, salpha: 0.22, density: 1.1, r: 6, wob: 2.2, drift: 0.8, inner: 0.16, grain: 1.5, extra: s => {
    // tone drift: warmer centre, darker jaw and sides; a broken cool mauve shadow under the brim (thick at the sides)
    scumble(s, 548, 470, 150, 110, { color: '#f5d2bf', n: 420, w: [1.5, 4], len: [10, 26], ang: -1.1, angJ: 0.3, alpha: 0.45, seed: sd + 6, fall: 0.9 });
    scumble(s, 548, 625, 190, 26, { color: '#ecbca6', n: 300, w: [1.5, 4], len: [10, 24], ang: -0.2, angJ: 0.3, alpha: 0.55, seed: sd + 7, fall: 0.6 });
    scumble(s, 372, 500, 22, 120, { color: '#ecbca6', n: 160, w: [1.5, 3.5], len: [8, 20], ang: -1.3, alpha: 0.5, seed: sd + 8 });
    scumble(s, 728, 490, 22, 120, { color: '#ecbca6', n: 160, w: [1.5, 3.5], len: [8, 20], ang: -1.3, alpha: 0.5, seed: sd + 9 });
    scumble(s, 420, 338, 85, 14, { color: '#d9a8a0', n: 200, w: [1.2, 3.2], len: [8, 22], ang: 0.1, angJ: 0.25, alpha: 0.5, seed: sd + 1, fall: 0.7 });
    scumble(s, 676, 340, 85, 14, { color: '#d9a8a0', n: 200, w: [1.2, 3.2], len: [8, 22], ang: -0.1, angJ: 0.25, alpha: 0.5, seed: sd + 10, fall: 0.7 });
    scumble(s, 548, 330, 60, 6, { color: '#d9a8a0', n: 50, w: [1, 2.4], len: [6, 16], ang: 0, angJ: 0.3, alpha: 0.3, seed: sd + 11, fall: 0.9 });
    scumble(s, 405, 585, 40, 24, { color: '#fbe9e0', n: 90, w: [1, 2.5], len: [8, 20], ang: -0.6, alpha: 0.55, seed: sd + 2 });
    scumble(s, 700, 590, 40, 30, { color: C.skinD, n: 70, w: [1, 2.5], len: [8, 18], ang: -0.6, alpha: 0.35, seed: sd + 3 });
  } });
  crayon(g, [350, 450, 400, 140], s => {
    scumble(s, 420, 522, 50, 42, { color: C.blush, n: 750, w: [1, 2.8], len: [4, 14], ang: -1.0, alpha: 0.7, seed: sd + 4, fall: 0.95 });
    scumble(s, 668, 508, 54, 42, { color: C.blush, n: 800, w: [1, 2.8], len: [4, 14], ang: -1.0, alpha: 0.7, seed: sd + 5, fall: 0.95 });
  }, { strength: 0.7, seed: sd });
};
const paintBlush2 = (g, sd) => crayon(g, [350, 450, 400, 140], s => {
  scumble(s, 420, 522, 38, 30, { color: C.blush2, n: 300, w: [1, 2.4], len: [4, 11], ang: -1.0, alpha: 0.55, seed: sd + 14 });
  scumble(s, 666, 508, 40, 30, { color: C.blush2, n: 300, w: [1, 2.4], len: [4, 11], ang: -1.0, alpha: 0.55, seed: sd + 15 });
}, { strength: 0.65, seed: sd + 3 });
// nose: a larger, rounder pink bulb (+12%), crayon highlight top-left, two small nostril ticks
const NS = p => [545 + (p[0] - 545) * 1.12, 492 + (p[1] - 492) * 1.12];
const paintNose = (g, sd) => {
  const P = [[543, 449], [550, 460], [557, 477], [564, 492], [570, 503], [570, 512], [562, 519], [549, 522], [535, 521], [523, 516], [519, 506], [523, 493], [530, 479], [537, 463]].map(NS);
  gouache(g, P, { color: '#e46e7b', light: '#f08d97', dark: '#c4505f', seed: sd, ang: Math.PI / 2 - 0.2, salpha: 0.32, r: 4, wob: 0.9, grain: 1.4, extra: s => {
    scumble(s, ...NS([538, 478]), 7, 18, { color: '#f4a9b0', n: 110, w: [1.2, 2.8], len: [4, 11], ang: 1.25, alpha: 0.85, seed: sd + 1 });
    scumble(s, ...NS([533, 505]), 7, 6, { color: '#f4a9b0', n: 40, w: [1, 2.4], len: [3, 8], ang: 0.8, alpha: 0.6, seed: sd + 6 });
    scumble(s, ...NS([552, 514]), 18, 6, { color: '#b9475a', n: 70, ang: 0, alpha: 0.4, seed: sd + 2 });
    // the white highlight dab, top left of the bulb (ref1a): dense pale crayon over the pink
    scumble(s, ...NS([536, 482]), 3.4, 5.6, { color: '#fbe3e3', n: 90, w: [1.2, 2.6], len: [3, 8], ang: 1.3, angJ: 0.25, alpha: 0.95, seed: sd + 7, fall: 0.6 });
    scumble(s, ...NS([535, 481]), 2, 3.5, { color: '#ffffff', n: 18, w: [0.8, 1.6], len: [2, 5], ang: 1.3, alpha: 0.45, seed: sd + 8 });
  } });
  pencil(g, [[[536, 466], [528, 484], [520, 500], [519, 511], [527, 517]].map(NS)], { w: 1.6, seed: sd + 3 });
  // a firm dark line under the tip and two '^' nostril ticks
  pencil(g, [[[525, 517], [536, 522], [549, 523], [561, 519], [568, 512]].map(NS), [[529, 513], [534, 506.5], [539, 512.5]].map(NS), [[549, 513], [554, 506.5], [559, 512]].map(NS)], { w: 1.6, color: '#7a2e2e', seed: sd + 9, alpha: 0.95, taper: [0.35, 1, 0.35], tooth: 0.25 });
  const fr = [[499, 505], [486, 511], [513, 513], [520, 503], [578, 502], [596, 506], [606, 511], [586, 512]].map(p => [p[0] + (p[0] < 545 ? -4 : 4), p[1]]);
  fr.forEach((p, i) => K.dot(g, p[0], p[1], 1.5 + (i % 3) * 0.3, { color: '#c4705f', alpha: 0.85, seed: sd + i }));
};
const paintEars = (g, sd) => {
  const ear = (pts, inner, lines, s0) => {
    gouache(g, pts, { color: C.skin, light: C.skinL, dark: C.skinD, seed: s0, ang: 1.2, r: 4, wob: 1, extra: s => scumble(s, inner[0], inner[1], 14, 14, { color: '#eba494', n: 90, w: [1, 2.5], len: [4, 10], alpha: 0.6, seed: s0 + 1 }) });
    pencil(g, lines, { w: 1.6, seed: s0 + 2 });
  };
  ear([[360, 486], [338, 478], [313, 484], [298, 505], [300, 531], [313, 549], [336, 556], [360, 548]], [342, 518], [[[318, 507], [333, 505], [350, 513]], [[333, 534], [348, 534]]], sd);
  ear([[740, 466], [760, 458], [783, 466], [794, 492], [790, 521], [778, 545], [758, 553], [741, 546]], [762, 508], [[[748, 500], [764, 495], [779, 501]], [[749, 519], [763, 518]]], sd + 50);
};
const paintEarring = (g, sd, cx, cy, rx, ry) => {
  gouache(g, blobPts(cx, cy, rx, ry, sd, 0.07, 18), { color: C.earring, light: '#fbdd6a', dark: C.earringD, seed: sd, ang: 1.1, r: 3, wob: 0.8, extra: s => scumble(s, cx + rx * 0.35, cy + ry * 0.3, rx * 0.5, ry * 0.5, { color: C.earringD, n: 40, alpha: 0.5, seed: sd + 1 }) });
  gouache(g, blobPts(cx - 1, cy + 1, 3.6, 4.4, sd + 3, 0.1, 10), { color: C.ink, seed: sd + 3, r: 0, streak: false, wob: 0.3 });
};
const paintEyeWhite = (g, sd, e, lid) => {
  const pts = blobPts(e.x, e.y, e.rx, e.ry, sd + e.x, 0.035, 26, 0.1);
  const q = gouache(g, pts, { color: C.eye, light: '#ffffff', dark: '#e3e4e0', seed: sd, ang: -0.5, salpha: 0.18, r: 3, grain: 0.9, wob: 0.9 });
  pencil(g, [lid], { w: 2.1, seed: sd + 4, taper: [0.2, 1, 0.2] });
  return q;
};
const paintPupil = (g, sd, r) => gouache(g, blobPts(0, 0, r, r * 1.03, sd, 0.07, 16), { color: C.pupil, light: '#2a2c35', seed: sd, r: 2.5, wob: 0.5, salpha: 0.2 });
const paintHairFront = (g, sd) => {
  const hp = { color: C.hair, light: C.hairL, dark: '#050609', seed: sd, ang: 1.1, salpha: 0.4, sw: [0.5, 1.6], r: 5, wob: 1.2, inner: 0.06 };
  gouache(g, [[325, 345], [456, 333], [440, 350], [416, 372], [398, 395], [380, 420], [368, 448], [358, 470], [345, 470], [330, 420]], hp);
  gouache(g, [[618, 333], [705, 336], [752, 370], [782, 420], [794, 458], [742, 456], [726, 420], [700, 384], [664, 356], [636, 343]], { ...hp, seed: sd + 1, ang: 0.7 });
  crayon(g, [320, 330, 480, 140], s => { [[[340, 400], [372, 370], [418, 348]], [[352, 430], [380, 392], [410, 365]], [[690, 352], [722, 372], [750, 400]], [[742, 392], [765, 425]]].forEach((l, i) => K.line(s, PR.splinePts(l, false, 5), { w: 3, color: i % 2 ? C.hairT : C.hairB, alpha: 0.8, seed: sd + i * 3, taper: [0.2, 1, 0.2] })); }, { strength: 0.5, seed: sd });
  pencil(g, [[[544, 330], [553, 360], [551, 392], [545, 412]], [[380, 352], [400, 338]]], { w: 1.4, seed: sd + 7 });
};
const CROWN = [[358, 298], [364, 262], [382, 230], [414, 207], [470, 196], [540, 192], [600, 193], [650, 203], [690, 225], [712, 258], [722, 298]];
const paintCrown = (g, sd) => {
  gouache(g, CROWN, { color: C.crown, light: C.crownL, dark: C.crownD, seed: sd, ang: -0.15, salpha: 0.32, r: 7, wob: 1.6, extra: s => {
    scumble(s, 385, 262, 30, 40, { color: C.crownLL, n: 220, w: [1, 2.6], len: [10, 26], ang: -0.9, angJ: 0.2, alpha: 0.8, seed: sd + 1, fall: 0.5 });
    gouache(s, [[577, 189], [630, 196], [668, 210], [700, 234], [716, 262], [726, 302], [598, 302], [590, 262]], { color: C.teal, light: C.tealL, dark: C.tealD, seed: sd + 2, ang: 0.5, r: 4, wob: 1.2, extra: s2 => scumble(s2, 690, 250, 30, 40, { color: C.tealL, n: 80, alpha: 0.45, ang: -0.9, seed: sd + 3 }) });
  } });
  crayon(g, [350, 185, 380, 40], s => { const r = rng(sd + 6); for (let i = 0; i < 70; i++) { const a = r(), x = lerp(380, 712, a), y = 196 + Math.pow(Math.abs(a - 0.5) * 2, 2) * 50 - 2 + r() * 4; K.line(s, [[x, y], [x + 6 + r() * 8, y + (a - 0.5) * 6]], { w: 2, color: a > 0.65 ? C.tealD : C.crownD, alpha: 0.7, seed: i, wob: 0.5 }); } }, { strength: 0.6, seed: sd });
  pencil(g, [[[580, 200], [586, 232], [592, 262]], [[445, 222], [441, 236], [437, 252]], [[478, 220], [475, 238], [472, 256]], [[604, 210], [610, 236], [614, 258]]], { w: 1.5, seed: sd + 8 });
};
const brimTop = x => { const P = BRIM.slice(0, 14); if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
// a thin flaring disc (ref1a/1b): the band is slim over the brow, the left end curls down by the ear, the right end
// runs well past the hair and droops; first 14 points are the top (back) edge left -> right, the rest the front edge back
const BRIM = [[266, 432], [257, 404], [266, 366], [302, 330], [370, 302], [450, 287], [540, 282], [625, 284], [700, 291], [758, 308], [814, 340], [856, 382], [880, 420], [892, 452], [884, 474], [856, 470], [806, 438], [756, 402], [692, 368], [616, 343], [540, 333], [465, 339], [405, 357], [352, 387], [308, 418], [282, 436]];
const BRIM_TOP = () => K.resample(BRIM.slice(0, 14), 6), BRIM_BOT = () => K.resample(BRIM.slice(13).concat([BRIM[0]]).reverse(), 6);
// a point between the back edge (f = 0) and the front edge (f = 1) at fraction u along the brim
const brimAt = (T, B, u, f) => { const a = T[Math.min(T.length - 1, Math.round(u * (T.length - 1)))], b = B[Math.min(B.length - 1, Math.round(u * (B.length - 1)))]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; };
const paintBrim = (g, sd) => {
  const T = BRIM_TOP(), B = BRIM_BOT();
  gouache(g, BRIM, { color: C.brim, light: C.brimL, dark: C.brimD, seed: sd, ang: 0.08, salpha: 0.46, density: 1.9, sw: [0.6, 2.4], slen: 1.4, r: 4, grain: 1.3, edge: 3, inner: 0.14, wob: 1.6, extra: s => {
    // bristle drags following the curve of the disc, light on the back half, darker toward the front edge
    const r = rng(sd + 21); s.lineCap = 'round';
    for (let i = 0; i < 150; i++) { const f = Math.pow(r(), 0.9), u0 = r() * 0.9, u1 = Math.min(1, u0 + 0.12 + r() * 0.35), pts = [];
      for (let u = u0; u <= u1; u += 0.02) { const p = brimAt(T, B, u, f); pts.push([p[0], p[1] + (noise(u * 9, i, sd) - 0.5) * 3]); }
      if (pts.length < 2) continue; s.strokeStyle = f < 0.4 ? (r() < 0.6 ? C.brimL : '#c9a2f2') : f > 0.75 ? (r() < 0.7 ? C.brimD : '#7a3cb4') : (r() < 0.5 ? '#a35ce0' : '#8e45cc');
      s.globalAlpha = 0.25 + r() * 0.45; s.lineWidth = 0.8 + r() * 2.6; s.beginPath(); let pen = false;
      for (let j = 0; j < pts.length; j++) { if (noise(j * 0.7, i * 1.9, sd + 4) < 0.28) { pen = false; continue; } if (!pen) { s.moveTo(pts[j][0], pts[j][1]); pen = true; } else s.lineTo(pts[j][0], pts[j][1]); }
      s.stroke(); }
    s.globalAlpha = 1;
    scumble(s, 836, 440, 46, 34, { color: C.brimD, n: 200, w: [1.5, 3.5], len: [12, 28], ang: 0.75, angJ: 0.15, alpha: 0.55, seed: sd + 1, fall: 0.6 });
    scumble(s, 290, 404, 34, 28, { color: C.brimD, n: 120, w: [1.5, 3.5], len: [12, 26], ang: -0.9, angJ: 0.15, alpha: 0.5, seed: sd + 2, fall: 0.6 });
    scumble(s, 520, 300, 170, 12, { color: C.brimL, n: 220, w: [1, 3], len: [16, 40], ang: -0.02, angJ: 0.1, alpha: 0.4, seed: sd + 3, fall: 0.6 });
    scumble(s, 320, 342, 36, 22, { color: '#d8b5f2', n: 100, w: [1, 2.5], len: [10, 24], ang: -0.6, angJ: 0.2, alpha: 0.55, seed: sd + 4 });
    // the under-rim: a dark violet lip along the whole front edge, wider where the ends droop and show their underside
    // painted as dry-brush hairs dragged along the edge from just outside it to rw(u) inside (the brim clips the outside)
    { const rim = K.resample(B, 3), n = rim.length, rr = rng(sd + 33), rw = u => 12 + 14 * Math.pow(Math.abs(u - 0.5) * 2, 2.2);
      for (let h = 0; h < 60; h++) { const fo = Math.pow(rr(), 0.8), cols = ['#4a2a8a', '#3a1f74', '#4a2a8a', '#57349c'];
        s.strokeStyle = cols[h % 4]; s.globalAlpha = (0.85 + rr() * 0.15) * (1 - 0.25 * fo * fo); s.lineWidth = 2 + rr() * 2.6; s.beginPath(); let pen = false;
        const st = Math.floor(rr() * n * 0.2), en = n - Math.floor(rr() * n * 0.2);
        for (let i = (h < 10 ? 0 : st); i < (h < 10 ? n : en); i++) {
          if (noise(i * 0.31, h * 2.3, sd + 6) < 0.08 + 0.3 * fo * fo) { pen = false; continue; }
          const a = rim[Math.max(0, i - 1)], b = rim[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L;
          const d = -1 + fo * rw(i / (n - 1)) + (noise(i * 0.15, h, sd + 8) - 0.5) * 2.5, x = rim[i][0] + nx * d, y = rim[i][1] + ny * d;
          if (!pen) { s.moveTo(x, y); pen = true; } else s.lineTo(x, y); }
        s.stroke(); }
      s.globalAlpha = 1; }
  } });
  // yellow crayon flecks along the top edge, thickening on the right end where the light catches the droop
  crayon(g, [246, 268, 660, 220], s => {
    const r = rng(sd + 8); s.lineCap = 'round';
    for (let i = 0; i < 420; i++) { const a = r(), x = lerp(282, 860, a), yt = brimTop(x) + 3; s.globalAlpha = 0.5 + r() * 0.5; s.strokeStyle = r() < 0.8 ? C.crayY : '#f3d36a'; s.lineWidth = 1 + r() * 2.2; const y = yt + Math.abs(r() + r() - 1) * 11, L = 3 + r() * 9, an = Math.atan2(brimTop(x + 6) - brimTop(x), 6); s.beginPath(); s.moveTo(x, y); s.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L + (r() - 0.5) * 3); s.stroke(); }
    for (let i = 0; i < 150; i++) { const x = 800 + r() * 70, y = brimTop(x) + 6 + r() * 34; s.globalAlpha = 0.55 * r(); s.strokeStyle = C.crayY; s.lineWidth = 1 + r() * 1.8; s.beginPath(); s.moveTo(x, y); s.lineTo(x + 3 + r() * 5, y + 4 + r() * 5); s.stroke(); }
  }, { strength: 0.75, seed: sd });
  // three dark pressure lines running round the disc, none quite parallel, the front one hugging the under-rim
  const pl = [[0.04, 0.9, 0.42, 0.52], [0.1, 0.97, 0.66, 0.7], [0.02, 0.99, 0.86, 0.88]].map(([u0, u1, f0, f1], i) => { const o = []; for (let u = u0; u <= u1 + 1e-6; u += 0.05) o.push(brimAt(T, B, u, lerp(f0, f1, (u - u0) / (u1 - u0)) + 0.03 * Math.sin(u * 7 + i))); return o; });
  pencil(g, pl, { w: 1.7, color: '#2a1a4a', seed: sd + 9, alpha: 0.88, taper: [0.15, 1, 0.25] });
};

// ---------- the body --------------------------------------------------------------
const COAT = [[378, 742], [330, 758], [282, 792], [250, 840], [228, 900], [212, 960], [196, 1020], [176, 1070], [160, 1100], [950, 1100], [926, 1062], [902, 1010], [882, 950], [862, 890], [838, 830], [800, 782], [750, 752], [712, 738], [600, 745], [548, 760], [495, 745]];
// the band's edge: a smile-shaped sag across the cape plus a slow wander of the brush
const bandEdge = (x, y0, sag, sd) => y0 + sag * (1 - Math.pow((x - 540) / 420, 2)) + (noise(x / 70, sd * 0.37) - 0.5) * 4;
// one plaid pencil line: bowed (sag u at its middle, + = to its right-hand side), pressure 0.6-1.4, 2-3 skips where the
// pencil hops the tooth, and on some lines a second, lighter pass 3-5 u off that wanders back toward the first
const capeLine = (s, a, b, o) => {
  const { sag = 6, seed = 1, w = 1.5, color = '#1d1a17', alpha = 0.88, dbl = false } = o, r = rng(seed * 17 + 3);
  const dx = b[0] - a[0], dy = b[1] - a[1], Ln = Math.hypot(dx, dy), nx = -dy / Ln, ny = dx / Ln, n = Math.max(6, Math.round(Ln / 4));
  const at = (u, off) => { const bw = 4 * u * (1 - u) * sag + off; return [a[0] + dx * u + nx * bw, a[1] + dy * u + ny * bw]; };
  const run = (off, u0, u1, sd2, al, ww) => { const nk = 2 + (r() < 0.5 ? 1 : 0), gaps = []; for (let k = 0; k < nk; k++) { const c = u0 + 0.08 + r() * (u1 - u0 - 0.16); gaps.push([c, c + (4 + r() * 9) / Ln]); }
    let cur = [], cnt = 0; const flush = () => { if (cur.length > 1) K.line(s, cur, { w: ww, color, alpha: al, seed: sd2 + (cnt++) * 5, wob: 1.1, tremor: 0.45, step: 4, pn: 0.4, taper: [0.5 + r() * 0.4, 1, 0.4 + r() * 0.5] }); cur = []; };
    for (let i = 0; i <= n; i++) { const u = lerp(u0, u1, i / n); if (gaps.some(gp => u > gp[0] && u < gp[1])) flush(); else cur.push(at(u, off * Math.sin(Math.PI * (u - u0) / (u1 - u0)) + off * 0.3)); }
    flush(); };
  run(0, -0.01, 1.01, seed, alpha, w);
  if (dbl) { const off = (3 + r() * 2) * (r() < 0.5 ? -1 : 1), u0 = r() * 0.2, u1 = 0.65 + r() * 0.35; run(off, u0, u1, seed + 50, alpha * 0.6, w * 0.8); }
};
const paintBody = (g, sd) => {
  gouache(g, [[384, 688], [548, 682], [712, 688], [716, 720], [548, 716], [380, 720]], { color: C.navy, seed: sd + 1, r: 4 });
  gouache(g, COAT, { color: C.coat, light: C.coatL, dark: C.coatD, seed: sd + 2, ang: -1.3, density: 1.1, salpha: 0.24, sw: [0.8, 3.2], r: 14, grain: 1.7, wob: 2.5, inner: 0.12, extra: s => {
    { const r = rng(sd + 40); s.lineCap = 'round';
      for (let i = 0; i < 900; i++) { const side = r() < 0.5 ? -1 : 1, cx = side < 0 ? 330 : 770, a = -Math.PI / 2 + side * (0.15 + r() * 1.25), rad = 80 + r() * 260, x = cx + Math.cos(a) * rad * 1.1, y = 1010 + Math.sin(a) * rad * 0.95, top = clamp(1 - (rad - 80) / 260), edge = clamp((Math.abs(a + Math.PI / 2) - 0.8) / 0.6);
        const col = r() < top * 0.8 ? '#f8d860' : r() < edge * 0.9 ? '#e3a21c' : r() < 0.5 ? '#f2bf2a' : '#eab01e', L = 14 + r() * 40, ta = a + Math.PI / 2 + (r() - 0.5) * 0.3;
        s.strokeStyle = col; s.globalAlpha = 0.25 + r() * 0.45; s.lineWidth = 1.5 + r() * 4.5; s.beginPath(); s.moveTo(x - Math.cos(ta) * L / 2, y - Math.sin(ta) * L / 2); s.lineTo(x + Math.cos(ta) * L / 2, y + Math.sin(ta) * L / 2); s.stroke(); }
      s.globalAlpha = 1; }
    scumble(s, 300, 880, 90, 140, { color: C.coatLL, n: 700, w: [1.5, 4], len: [8, 30], ang: -1.3, angJ: 0.3, alpha: 0.6, seed: sd + 3, fall: 0.7 });
    scumble(s, 795, 860, 50, 80, { color: C.coatL, n: 220, w: [1.5, 4], len: [8, 26], ang: -1.3, alpha: 0.6, seed: sd + 4 });
    scumble(s, 255, 1060, 60, 40, { color: C.coatLL, n: 160, w: [1.5, 4], len: [8, 26], ang: -1.2, alpha: 0.5, seed: sd + 5 });
    scumble(s, 470, 920, 26, 170, { color: C.coatD, n: 260, w: [1.5, 4], len: [10, 30], ang: -1.45, angJ: 0.2, alpha: 0.55, seed: sd + 6 });
    scumble(s, 618, 900, 26, 160, { color: C.coatD, n: 240, w: [1.5, 4], len: [10, 30], ang: -1.45, angJ: 0.2, alpha: 0.55, seed: sd + 7 });
    scumble(s, 700, 1070, 60, 30, { color: '#b97d14', n: 120, w: [1.5, 3.5], len: [10, 26], ang: -1.3, alpha: 0.4, seed: sd + 8 });
    // the band wraps the bell of the cape: both edges sag 6-8 u in the middle and wander with the brush
    { const top = [], bot = []; for (let x = 140; x <= 930; x += 30) top.push([x, bandEdge(x, 963, 7, sd + 1)]); for (let x = 930; x >= 140; x -= 30) bot.push([x, bandEdge(x, 1038, 8, sd + 2)]);
      gouache(s, top.concat(bot), { color: '#8a3fd0', light: '#a65ae0', dark: C.bandD, seed: sd + 9, ang: 0.01, density: 2.2, salpha: 0.5, sw: [1, 4], r: 6, wob: 2.4, inner: 0.08 }); }
    // plaid: bowed pencil lines with pressure, doubled on some, skipping on the tooth (ref1c); band edges follow the paint
    K.dry(s, 140, 740, 800, 360, s2 => {
      const L = [[[236, 846], [470, 844], 5, 1], [[218, 917], [470, 916], 6, 0], [[610, 845], [845, 848], 5, 0], [[612, 915], [868, 917], 6, 1],
        [[190, bandEdge(190, 963, 7, sd + 1) + 2], [905, bandEdge(905, 963, 7, sd + 1) + 1], 7, 1], [[186, bandEdge(186, 1038, 8, sd + 2) - 2], [912, bandEdge(912, 1038, 8, sd + 2) - 1], 8, 0],
        [[352, 790], [290, 1092], 7, 0], [[290, 820], [246, 1092], 5, 1], [[640, 800], [736, 930], -4, 0], [[712, 760], [790, 1092], -8, 1], [[805, 800], [858, 1092], -6, 0], [[430, 800], [404, 1092], 4, 0]];
      L.forEach(([a, b, sag, dbl], i) => capeLine(s2, a, b, { sag, seed: sd + 10 + i * 7, dbl: !!dbl }));
    }, { tooth: 'fine', strength: 0.4, seed: sd + 10 });
  } });
  gouache(g, [[505, 756], [592, 756], [600, 800], [604, 860], [602, 940], [598, 1100], [478, 1100], [474, 980], [480, 880], [494, 800]], { color: C.shirt, light: '#ffffff', dark: '#d7e3ea', seed: sd + 11, ang: 0, r: 4, wob: 1.4, extra: s => {
    for (let y = 788, i = 0; y < 1100; y += 26, i++) K.line(s, [[468, y + (i % 2) * 2], [520, y - 1], [560, y + 1], [612, y]], { w: 6.5, color: i % 2 ? C.stripe : C.stripe2, alpha: 0.8, seed: sd + 20 + i, wob: 1.6, taper: [0.8, 1, 0.8], pn: 0.35 });
  } });
  K.applyTooth(g, 'fine', 0.0); // (no-op placeholder for symmetry; tooth is local)
  gouache(g, K.band([[366, 742], [386, 830], [408, 920], [428, 1000], [446, 1100]], 27), { color: C.strap, light: '#2b2f3a', dark: '#000000', seed: sd + 30, ang: 1.35, r: 4, wob: 1.2 });
  pencil(g, [[[388, 868], [414, 862]], [[387, 876], [413, 870]]], { w: 2.2, color: '#d9b034', seed: sd + 31, tooth: 0.5 });
  gouache(g, [[690, 893], [790, 924], [781, 963], [680, 932]], { color: C.tag, light: '#f8d968', dark: C.tagD, seed: sd + 32, ang: 0.3, r: 3, wob: 1.2, extra: s => scumble(s, 735, 952, 50, 8, { color: C.tagD, n: 120, ang: 0.3, angJ: 0.1, alpha: 0.7, seed: sd + 33 }) });
  pencil(g, [[[690, 893], [740, 908], [790, 924], [781, 963], [730, 948], [680, 932], [690, 893]]], { w: 1.4, seed: sd + 34, alpha: 0.8 });
  K.dot(g, 735, 933, 5, { color: C.ink, seed: sd + 35 });
};
// Collars: two folded flaps, ~18% larger than before, pointed tips lying over the jacket. Each has a navy rim
// stroke on its outer edge, a fold crease, a darker wedge where the flap turns under, broken crayon on top.
const scl = (P, a, f) => P.map(p => [a[0] + (p[0] - a[0]) * f, a[1] + (p[1] - a[1]) * f]);
const CB_A = [506, 702], CT_A = [596, 702], CF = 1.18;
const paintCollarB = (g, sd) => {
  const P = scl([[382, 703], [450, 699], [516, 704], [521, 722], [514, 770], [503, 820], [492, 858], [483, 874], [470, 856], [448, 828], [422, 792], [398, 752]], CB_A, CF);
  gouache(g, P, { color: '#2a5cc8', light: C.colBL, dark: C.colBD, seed: sd, ang: 1.25, salpha: 0.45, sw: [0.8, 3.2], density: 1.3, r: 6, grain: 1.6, wob: 1.6, extra: s => {
    // darker wedge where the flap turns under (along the neck side) and a dark top stand
    gouache(s, scl([[500, 706], [517, 706], [521, 724], [514, 770], [503, 820], [492, 858], [486, 846], [494, 800], [500, 750]], CB_A, CF), { color: '#1d3f96', light: '#2a52b0', dark: '#142c6e', seed: sd + 5, ang: 1.4, r: 3, wob: 1.2, salpha: 0.4 });
    scumble(s, 470, 820, 30, 70, { color: C.colBD, n: 160, w: [1.5, 3.5], len: [8, 22], ang: 1.3, alpha: 0.5, seed: sd + 1 });
    scumble(s, 420, 730, 30, 20, { color: '#6d9be6', n: 90, w: [1.2, 3], len: [8, 20], ang: 1.2, alpha: 0.45, seed: sd + 6 });
    // three rows of broken crayon stripes, pink / light blue / pink, each gone over twice
    crayon(s, [340, 700, 200, 200], s2 => [[740, '#e88ab6', 372, 512], [778, '#7fb4e6', 386, 508], [818, '#e88ab6', 410, 500], [852, '#7fb4e6', 436, 494]].forEach((st, i) => { for (let k = 0; k < 3; k++) K.line(s2, [[st[2] + k * 3, st[0] + k * 3.2], [lerp(st[2], st[3], 0.5), st[0] + k * 3.2 + 1.5], [st[3] - k * 2, st[0] + k * 3.2 - 1]], { w: 3.6, color: st[1], alpha: 0.95, seed: sd + i * 7 + k, wob: 1.6, taper: [0.7, 1, 0.6], pn: 0.5 }); }), { strength: 0.62, seed: sd + 2 });
  } });
  // navy rim along the outer edge, the fold crease from the stand to the tip
  pencil(g, [scl([[382, 706], [398, 754], [422, 794], [448, 830], [470, 858], [484, 876]], CB_A, CF)], { w: 3.6, color: '#1c2c85', seed: sd + 3, alpha: 0.9, taper: [0.5, 1, 0.3] });
  pencil(g, [scl([[446, 702], [460, 756], [474, 812], [484, 860]], CB_A, CF), scl([[386, 703], [450, 699], [514, 704]], CB_A, CF)], { w: 1.5, color: '#152466', seed: sd + 4, alpha: 0.8 });
};
const paintCollarT = (g, sd) => {
  const P = scl([[578, 704], [640, 699], [700, 699], [713, 712], [714, 738], [702, 776], [678, 816], [650, 852], [628, 874], [618, 852], [606, 806], [596, 762], [588, 724]], CT_A, CF);
  gouache(g, P, { color: '#21a48d', light: C.colTL, dark: C.colTD, seed: sd, ang: -1.0, salpha: 0.45, sw: [0.8, 3.2], density: 1.3, r: 6, grain: 1.6, wob: 1.6, extra: s => {
    // darker inner edge where it folds under, a pale dry-brush highlight up top-right
    gouache(s, scl([[578, 706], [594, 706], [600, 740], [610, 790], [622, 836], [628, 872], [618, 852], [606, 806], [596, 762], [588, 724]], CT_A, CF), { color: '#137f6c', light: '#1a9480', dark: '#0d6455', seed: sd + 5, ang: 1.3, r: 3, wob: 1.2, salpha: 0.4 });
    const r = rng(sd + 8); s.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const x = 664 + r() * 52, y = 712 + r() * 46 - (x - 664) * 0.3; s.strokeStyle = r() < 0.6 ? '#9fe0d2' : '#c4efe6'; s.globalAlpha = 0.35 + r() * 0.45; bristle(s, x, y, 14 + r() * 26, 1.5 + r() * 2.5, -1.05 + (r() - 0.5) * 0.3, sd * 50 + i); }
    s.globalAlpha = 1;
    scumble(s, 650, 832, 34, 34, { color: C.colTD, n: 150, w: [1.5, 3.5], len: [8, 20], ang: -0.9, alpha: 0.5, seed: sd + 2 });
  } });
  pencil(g, [scl([[702, 700], [714, 712], [715, 740], [703, 778], [679, 818], [652, 854], [630, 876]], CT_A, CF)], { w: 3.6, color: '#0e4f48', seed: sd + 3, alpha: 0.85, taper: [0.5, 1, 0.3] });
  pencil(g, [scl([[600, 712], [660, 708], [700, 712]], CT_A, CF), scl([[612, 714], [622, 770], [636, 830], [630, 870]], CT_A, CF)], { w: 1.5, color: '#0d3f3a', seed: sd + 4, alpha: 0.75 });
};
const paintBinos = (g, sd) => {
  const barrel = (pts, cap, lens, s0) => {
    gouache(g, pts, { color: C.bino, light: C.binoL, dark: C.binoD, seed: s0, ang: Math.PI / 2, salpha: 0.45, r: 4, wob: 1, extra: s => { const b = K.bbox(pts); scumble(s, b.x1 - 10, b.cy, 9, b.h * 0.45, { color: C.binoD, n: 90, w: [1.5, 3.5], len: [8, 20], ang: Math.PI / 2, alpha: 0.6, seed: s0 + 1 }); scumble(s, b.x0 + 12, b.cy - 10, 8, b.h * 0.3, { color: '#8fb4f0', n: 50, ang: Math.PI / 2, alpha: 0.5, seed: s0 + 2 }); } });
    gouache(g, cap, { color: C.cap, light: '#f58b72', dark: '#c4402f', seed: s0 + 3, ang: 0, r: 3, wob: 0.8 });
    gouache(g, blobPts(lens[0], lens[1], 29, 14, s0 + 4, 0.04, 20), { color: C.lensD, seed: s0 + 4, r: 2, wob: 0.6, streak: false });
    gouache(g, blobPts(lens[0], lens[1] + 1, 22, 9.5, s0 + 5, 0.05, 18), { color: C.lens, light: '#7fd6c8', dark: '#22857a', seed: s0 + 5, r: 2, wob: 0.5 });
    pencil(g, [[[lens[0] - 10, lens[1] - 3], [lens[0], lens[1] - 6], [lens[0] + 10, lens[1] - 4]]], { w: 1.8, color: '#e8fbf6', seed: s0 + 6, tooth: 0.2 });
  };
  gouache(g, [[526, 940], [568, 937], [570, 970], [526, 973]], { color: C.ink, seed: sd + 20, r: 2, wob: 0.8 });
  K.dot(g, 547, 962, 6, { color: C.earring, seed: sd + 21 });
  barrel([[481, 932], [528, 929], [535, 975], [539, 1024], [474, 1030], [474, 980]], [[481, 922], [528, 919], [531, 933], [528, 941], [481, 943], [478, 932]], [506, 1027], sd);
  barrel([[561, 925], [610, 922], [616, 970], [620, 1016], [557, 1020], [557, 975]], [[561, 915], [609, 912], [613, 925], [610, 934], [561, 936], [558, 925]], [589, 1017], sd + 40);
};

// ---------- the puffin (reference pixels; feet at PF) -------------------------------------
// soft egg silhouette: smooth splines (24+ points), a dry-brush fringe of bristle hairs on the black edge
const smooth = (P, per = 4) => PR.splinePts(P, true, per);
const fringe = (g, pts, o) => {
  const { color = C.pB, seed = 1, len = [1.5, 3.8], every = 3.2, skip = null } = o;
  const q = K.resample(pts, every, true), n = q.length, b = K.bbox(q), r = rng(seed * 41 + 3);
  K.dry(g, b.x0 - 10, b.y0 - 10, b.w + 20, b.h + 20, s => {
    s.strokeStyle = color; s.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const [x, y] = q[i]; if (skip && skip(x, y)) continue; if (noise(i * 0.4, seed, 3) < 0.42) continue;
      const a = q[(i - 1 + n) % n], c = q[(i + 1) % n]; let nx = c[1] - a[1], ny = -(c[0] - a[0]); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      if ((x - b.cx) * nx + (y - b.cy) * ny < 0) { nx = -nx; ny = -ny; }
      const L = len[0] + r() * (len[1] - len[0]), tw = (r() - 0.5) * 0.9, ca = Math.cos(tw), sa = Math.sin(tw), dx = nx * ca - ny * sa, dy = nx * sa + ny * ca;
      s.globalAlpha = 0.45 + r() * 0.45; s.lineWidth = 0.7 + r() * 0.9; s.beginPath(); s.moveTo(x - dx * 2, y - dy * 2); s.lineTo(x + dx * L, y + dy * L); s.stroke();
    }
    s.globalAlpha = 1;
  }, { tooth: 'fine', strength: 0.35, seed });
};
const P_BODY = [[470, 74], [440, 80], [418, 92], [402, 108], [393, 128], [391, 150], [397, 172], [410, 191], [430, 204], [458, 210], [500, 211], [538, 207], [561, 194], [575, 174], [580, 150], [577, 124], [567, 101], [548, 85], [520, 76]];
const P_HEAD = [[562, 80], [548, 64], [528, 54], [504, 50], [480, 53], [458, 62], [441, 76], [429, 94], [423, 116], [425, 138], [434, 154], [452, 162], [478, 163], [504, 158], [530, 148], [556, 141], [576, 138], [578, 112], [572, 92]];
const P_FACE = [[476, 88], [488, 76], [506, 69], [527, 69], [545, 76], [556, 90], [559, 110], [560, 132], [562, 152], [552, 160], [534, 158], [513, 150], [494, 138], [479, 122], [471, 104]];
const P_BELLY = [[448, 192], [452, 176], [466, 164], [490, 156], [516, 150], [540, 140], [560, 132], [574, 138], [579, 154], [575, 174], [563, 193], [540, 206], [505, 210], [474, 207], [455, 200]];
const whiteCrayon = (s, b, sd) => { s.lineCap = 'round'; const r = rng(sd); for (let i = 0; i < b.w * b.h / 14; i++) { const x = b.x0 + r() * b.w, y = b.y0 + r() * b.h, a = -0.9 + (r() - 0.5) * 0.5, L = 4 + r() * 9; s.strokeStyle = r() < 0.5 ? '#fbf9f3' : '#e9e6de'; s.globalAlpha = 0.3 + r() * 0.4; s.lineWidth = 0.8 + r() * 1.4; s.beginPath(); s.moveTo(x, y); s.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); s.stroke(); } s.globalAlpha = 1; };
const paintPuffBody = (g, sd) => {
  gouache(g, [[400, 128], [356, 130], [374, 150], [358, 176], [406, 166]], { color: C.pB, light: C.pBL, seed: sd + 1, r: 3, wob: 1, inner: 0.08 });
  fringe(g, [[400, 128], [356, 130], [374, 150], [358, 176], [406, 166]], { seed: sd + 9, len: [1.5, 3.5], skip: x => x > 396 });
  const body = smooth(P_BODY);
  gouache(g, body, { color: C.pB, light: C.pBL, dark: '#000', seed: sd + 2, ang: 0.4, salpha: 0.35, r: 4, wob: 0.8, inner: 0.08, step: 4 });
  fringe(g, body, { seed: sd + 10, skip: (x, y) => y < 92 && x > 430 });
  // one continuous white front, crayon-grained, a grey scumble on its lower third
  gouache(g, smooth(P_BELLY), { color: '#f4f1ea', light: '#ffffff', dark: '#e3e0d8', seed: sd + 3, ang: -0.9, salpha: 0.2, r: 3.5, wob: 0.8, inner: 0.12, step: 4, extra: (s, b) => { whiteCrayon(s, b, sd + 4); scumble(s, 510, 198, 58, 12, { color: '#d9d6cf', n: 160, w: [1, 2.6], len: [6, 16], ang: -0.25, angJ: 0.3, alpha: 0.55, seed: sd + 5, fall: 0.7 }); } });
  // wing patch (ref1a): a soft, ragged dark-cobalt crayon blot, an irregular teardrop ~95 x 80 whose tail runs back
  // toward the tail feathers; fbm-wobbled edge (+-6 u), lighter dry crayon dragged over it, a teal heart scumbled in,
  // the paper tooth biting through, and a few black crayon strokes eating into its rim where it meets the body
  { const cx = 436, cy = 147, wp = [];
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, ca = Math.cos(a), sa = Math.sin(a);
      // teardrop: round front (+x), drawn-out point at the back (-x), slightly down toward the tail
      const tip = Math.pow(Math.max(0, -ca), 3), rx = 40 + 16 * tip, ry = 40 * (1 - 0.72 * tip), m = (PR.fbm(ca * 1.4 + 5, sa * 1.4 + 5, 3, sd + 3) - 0.5) * 12;
      wp.push([cx + ca * (rx + m) - 4, cy + sa * (ry + m * 0.8) + 6 * tip]); }
    K.dry(g, 370, 92, 130, 112, s => {
      gouache(s, wp, { color: '#1e3f8f', light: '#2c58ad', dark: '#14306e', seed: sd + 60, ang: -0.7, salpha: 0.4, sw: [0.8, 2.6], r: 7, grain: 2.6, edge: 1.5, inner: 0.24, wob: 2.6, step: 4, extra: s2 => {
        scumble(s2, cx - 6, cy - 8, 38, 30, { color: '#2a64b8', n: 380, w: [1.2, 3.2], len: [6, 18], ang: -0.8, angJ: 0.35, alpha: 0.75, seed: sd + 61, fall: 0.8 });
        scumble(s2, cx - 14, cy - 14, 18, 14, { color: '#4a86d0', n: 90, w: [1, 2.4], len: [5, 12], ang: -0.8, angJ: 0.3, alpha: 0.5, seed: sd + 62 });
        scumble(s2, cx + 6, cy + 9, 15, 11, { color: '#1d9a86', n: 150, w: [1.2, 3], len: [5, 14], ang: -0.9, angJ: 0.4, alpha: 0.85, seed: sd + 63, fall: 0.8 });
        scumble(s2, cx - 6, cy + 2, 12, 9, { color: '#1d9a86', n: 80, w: [1, 2.6], len: [4, 12], ang: -0.5, angJ: 0.5, alpha: 0.7, seed: sd + 66, fall: 0.9 });
        scumble(s2, cx - 22, cy + 16, 30, 12, { color: '#122a5e', n: 140, w: [1.2, 3], len: [8, 18], ang: -0.4, angJ: 0.3, alpha: 0.6, seed: sd + 67, fall: 0.7 });
        scumble(s2, cx + 6, cy + 10, 9, 8, { color: '#3cbfa6', n: 50, w: [1, 2.2], len: [4, 9], ang: -0.9, alpha: 0.55, seed: sd + 64 });
      } });
      // black crayon dragged back over the rim, so the blot melts into the body instead of sitting on it
      const r = rng(sd + 65); s.strokeStyle = C.pB; s.lineCap = 'round';
      for (let i = 0; i < 80; i++) { const p = wp[Math.floor(r() * wp.length)], dx = p[0] - cx, dy = p[1] - cy, L = Math.hypot(dx, dy) || 1, d0 = 1 - (-3 + r() * 11) / L, an = -0.8 + (r() - 0.5) * 0.5, ln = 4 + r() * 8;
        const x = cx + dx * d0, y = cy + dy * d0; s.globalAlpha = 0.45 + r() * 0.5; s.lineWidth = 1 + r() * 2.2; s.beginPath(); s.moveTo(x - Math.cos(an) * ln / 2, y - Math.sin(an) * ln / 2); s.lineTo(x + Math.cos(an) * ln / 2, y + Math.sin(an) * ln / 2); s.stroke(); }
      s.globalAlpha = 1;
    }, { tooth: 'rough', strength: 0.4, seed: sd }); }
  pencil(g, [[[570, 170], [562, 190], [544, 204], [508, 209]]], { w: 1.3, seed: sd + 8, alpha: 0.55 });
};
const paintPuffHead = (g, sd) => {
  const head = smooth(P_HEAD);
  gouache(g, head, { color: C.pB, light: C.pBL, dark: '#000', seed: sd, ang: 0.6, salpha: 0.35, r: 4, wob: 0.8, inner: 0.08, step: 4 });
  fringe(g, head, { seed: sd + 11, skip: (x, y) => x > 552 || y > 150 });
  gouache(g, smooth(P_FACE), { color: '#f4f1ea', light: '#ffffff', dark: '#e6e3dc', seed: sd + 1, ang: -1.2, salpha: 0.2, r: 3, wob: 0.7, inner: 0.12, step: 4, extra: (s, b) => { whiteCrayon(s, b, sd + 12); scumble(s, 499, 128, 12, 8, { color: '#eba6a4', n: 70, w: [1, 2.2], len: [3, 8], alpha: 0.7, seed: sd + 2 }); } });
  gouache(g, [[553, 83], [572, 86], [575, 146], [554, 149]], { color: C.beakBase, light: '#5d7fa2', dark: '#2b4664', seed: sd + 3, ang: Math.PI / 2, r: 2.5, wob: 0.7 });
  gouache(g, [[572, 87], [580, 89], [580, 145], [574, 146]], { color: C.beakY, seed: sd + 4, ang: Math.PI / 2, r: 2, wob: 0.5 });
  gouache(g, [[578, 88], [600, 96], [620, 107], [637, 124], [618, 133], [592, 142], [578, 146]], { color: C.beak, light: '#f6866a', dark: '#cf4230', seed: sd + 5, ang: 0.3, salpha: 0.35, r: 3, wob: 0.8, extra: s => { for (const x of [597, 608, 619]) K.line(s, [[x, 92 + (x - 590) * 0.8], [x + 1, 140 - (x - 590) * 0.5]], { w: 1.6, color: C.beakL, alpha: 0.9, seed: sd + x, wob: 0.4 }); } });
  pencil(g, [[[579, 128], [600, 128], [628, 126]], [[579, 89], [604, 98], [636, 123]]], { w: 1.3, seed: sd + 6, alpha: 0.8 });
  gouache(g, blobPts(519, 110, 8.5, 8, sd + 7, 0.05, 12), { color: '#ffffff', seed: sd + 7, r: 0, streak: false, wob: 0.3 });
  pencil(g, [[[511, 113], [513, 119], [520, 120], [527, 116]]], { w: 2.2, color: '#e0553e', seed: sd + 8, tooth: 0.2 });
};
const paintFeet = (g, sd) => {
  gouache(g, [[428, 203], [446, 199], [470, 203], [472, 212], [452, 214], [430, 212]], { color: C.feet, dark: C.feetD, seed: sd, r: 2.5, wob: 0.8 });
  gouache(g, [[498, 202], [520, 198], [540, 203], [540, 212], [518, 214], [497, 211]], { color: C.feet, dark: C.feetD, seed: sd + 1, r: 2.5, wob: 0.8 });
  pencil(g, [[[452, 203], [452, 212]], [[521, 202], [521, 212]]], { w: 1.2, color: C.feetD, seed: sd + 2, alpha: 0.8 });
};
const paintWing = (g, sd) => {
  gouache(g, [[-16, 10], [20, 8], [20, -40], [8, -100], [-14, -150], [-30, -168], [-40, -160], [-40, -110], [-36, -50], [-30, -12]], { color: C.pB, light: '#3a4050', seed: sd, ang: -1.4, salpha: 0.4, r: 3, wob: 1.2, extra: s => scumble(s, -6, -30, 14, 30, { color: '#2b4f86', n: 80, ang: -1.4, alpha: 0.5, seed: sd + 2 }) });
  pencil(g, [[[20, 6], [18, -50], [4, -110], [-22, -160]]], { w: 1.6, color: '#7a8296', seed: sd + 3, alpha: 0.8 });
  pencil(g, [[[-38, -80], [-26, -84]], [[-40, -110], [-28, -116]], [[-40, -140], [-30, -146]]], { w: 1.3, color: '#6a7080', seed: sd + 1, alpha: 0.7 });
};
// Flight wing: five painted drawings of one flap (bird faces +x, shoulder at 0,0):
// 0 full upstroke (spread, fingers fanned back), 1 mid-down (foreshortened, open), 2 full downstroke,
// 3 tucked along the back, 4 mid-up (wrist leads, hand trails). Each primary is its own gouache feather,
// so the tips separate into fingers; cobalt/teal sponge stipple sits at the root as in ref1a.
const WPOSE = [
  { a: -97, L: 58, h: -104, sp: 58, sg: -1, f: 96, sw: 44 },
  { a: -150, L: 30, h: -168, sp: 46, sg: -1, f: 72, sw: 40 },
  { a: 80, L: 58, h: 96, sp: 56, sg: 1, f: 92, sw: 44 },
  { a: 166, L: 48, h: 174, sp: 12, sg: 1, f: 58, sw: 38 },
  { a: -64, L: 52, h: -148, sp: 22, sg: -1, f: 74, sw: 42 },
];
const D2R = Math.PI / 180;
const leaf = (B, ang, L, w, bend, seed) => {
  const d = [Math.cos(ang), Math.sin(ang)], nrm = [-d[1], d[0]], l = [], r = [];
  for (let j = 0; j <= 10; j++) { const u = j / 10, hw = w / 2 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.08 + u * 0.95)), 0.75) * (u > 0.85 ? 0.8 : 1), bo = bend * u * u * L;
    const cx = B[0] + d[0] * L * u + nrm[0] * bo, cy = B[1] + d[1] * L * u + nrm[1] * bo; l.push([cx + nrm[0] * hw, cy + nrm[1] * hw]); r.push([cx - nrm[0] * hw, cy - nrm[1] * hw]); }
  return l.concat(r.reverse());
};
const paintFlightWing = (g, sd, P) => {
  const ra = P.a * D2R, W = [Math.cos(ra) * P.L, Math.sin(ra) * P.L], hd = P.h * D2R, tn = hd + P.sg * Math.PI / 2;
  const blk = { color: '#15171c', light: '#2c3140', dark: '#050507', salpha: 0.42, sw: [0.5, 1.8], r: 2.6, grain: 1.2, wob: 0.5, inner: 0.06, step: 3 };
  const prim = [];
  // secondaries along the trailing edge of the arm, then primaries (innermost first, leading one on top)
  for (let i = 0; i < 4; i++) { const u = 0.2 + i * 0.24, B = [W[0] * u, W[1] * u], ang = hd + P.sg * (P.sp + 18) * D2R * (0.9 - i * 0.12);
    gouache(g, leaf(B, ang, P.f * (0.42 + 0.05 * i), 24, P.sg * 0.05, sd + i), { ...blk, seed: sd + 20 + i, ang }); }
  for (let i = 4; i >= 0; i--) { const ang = hd + P.sg * P.sp * D2R * i / 4, B = [W[0] + Math.cos(hd) * (8 - i * 3) + Math.cos(tn) * i * 4, W[1] + Math.sin(hd) * (8 - i * 3) + Math.sin(tn) * i * 4], L = P.f * (1 - 0.1 * i) * (0.94 + 0.12 * noise(i, sd));
    const q = leaf(B, ang, L, 17 - i * 0.6, -P.sg * 0.04, sd + 40 + i); prim.push([B, ang, L]);
    gouache(g, q, { ...blk, seed: sd + 40 + i, ang }); }
  // the arm (leading edge) and a round shoulder
  const mid = [W[0] * 0.5 - Math.cos(tn) * 4, W[1] * 0.5 - Math.sin(tn) * 4];
  gouache(g, K.band(PR.splinePts([[0, 0], mid, W], false, 4), u => lerp(P.sw, 26, u)), { ...blk, seed: sd + 60, ang: ra, r: 3 });
  gouache(g, blobPts(0, 0, P.sw * 0.55, P.sw * 0.52, sd + 61, 0.06, 16), { ...blk, seed: sd + 61, r: 3 });
  // sponge patch at the root: cobalt with a teal heart, ragged stipple edge
  K.dry(g, -60, -60, 120, 120, s => {
    const r = rng(sd + 7), cx = W[0] * 0.2, cy = W[1] * 0.2, rr = P.sw * 0.46;
    for (let i = 0; i < 320; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 1.05; if (d > 0.8 && r() < (d - 0.8) * 4) continue;
      const x = cx + Math.cos(a) * d * rr, y = cy + Math.sin(a) * d * rr * 0.85;
      s.fillStyle = d < 0.4 + r() * 0.15 ? (r() < 0.8 ? '#1a9a86' : '#2a5fc0') : r() < 0.6 ? '#2a5fc0' : r() < 0.8 ? '#2b7fc0' : '#163f7a';
      s.globalAlpha = 0.6 + r() * 0.4; const k2 = 0.7 + r() * 1.4; s.beginPath(); s.ellipse(x, y, k2, k2 * (0.6 + r() * 0.5), r() * 3, 0, TAU); s.fill(); }
    s.globalAlpha = 1;
  }, { tooth: 'rough', strength: 0.4, seed: sd });
  { const lead = [[0, 0], [W[0] * 0.5, W[1] * 0.5], W].map(p => [p[0] - Math.cos(tn) * 12, p[1] - Math.sin(tn) * 12]), tip = prim[prim.length - 1]; lead.push([tip[0][0] + Math.cos(tip[1]) * tip[2] * 0.95 - Math.cos(tn) * 6, tip[0][1] + Math.sin(tip[1]) * tip[2] * 0.95 - Math.sin(tn) * 6]);
    pencil(g, [lead], { w: 1.5, color: '#7d88a3', seed: sd + 75, alpha: 0.8, wob: 0.6 }); }
  // feather vanes: thin grey shafts that keep the fingers apart where they overlap
  pencil(g, prim.slice(0, 4).map(([B, ang, L]) => [[B[0] + Math.cos(ang) * L * 0.18, B[1] + Math.sin(ang) * L * 0.18], [B[0] + Math.cos(ang) * L * 0.86, B[1] + Math.sin(ang) * L * 0.86]]), { w: 1.0, color: '#545c70', seed: sd + 70, alpha: 0.75, wob: 0.4 });
};
// feet tucked back under the tail in flight
const paintFeetTucked = (g, sd) => {
  gouache(g, [[446, 194], [422, 190], [398, 193], [388, 201], [406, 206], [444, 204]], { color: C.feet, dark: C.feetD, seed: sd, r: 2.5, wob: 0.7 });
  gouache(g, [[462, 202], [436, 199], [410, 203], [402, 211], [424, 214], [460, 212]], { color: '#e8553a', dark: C.feetD, seed: sd + 1, r: 2.5, wob: 0.7 });
  pencil(g, [[[400, 200], [420, 199]], [[414, 209], [434, 208]]], { w: 1, color: C.feetD, seed: sd + 2, alpha: 0.7 });
};
// wind-ruffled feathers lifting off the back and the chest edge
const paintRuffle = (g, sd) => {
  // three short crayon flicks that hug the back edge (rooted inside the black, lifting 1-3 u off it), one on the chest
  const r = rng(sd), back = [[398, 104], [404, 88], [416, 76]];
  K.dry(g, 370, 20, 230, 200, s => {
    back.forEach((p, i) => { const tx = 0.35 + 0.15 * i, L = 7 + r() * 3; K.line(s, [[p[0] + 3, p[1] + 4], [p[0] - 1.5, p[1] - L * 0.45], [p[0] - 2.5 + tx * 4, p[1] - L]], { w: 2 + r() * 0.5, color: C.pB, seed: sd + i, wob: 0.35, tremor: 0.3, step: 2, taper: [1, 0.9, 0.2], pn: 0.4 }); });
    K.line(s, [[572, 170], [578, 176], [579, 184]], { w: 2, color: C.pW, seed: sd + 20, wob: 0.3, step: 2, taper: [1, 0.9, 0.2] });
  }, { tooth: 'fine', strength: 0.45, seed: sd });
};
// Her arm (only at the very end, when her hand goes up to the brim). Sleeves are cape gouache with the cape's
// plaid pencil carried across them; a turned-back cuff; a peach mitten hand. All sprites point along +x.
const sleeve = (g, sd, len, w0, w1, cuff) => {
  const cl = K.resample([[0, 0], [len * 0.5, 1.5], [len, 0]], 6), n = cl.length, wf = i => lerp(w0, w1, i / (n - 1));
  const top = cl.map((p, i) => [p[0], p[1] - wf(i) / 2]), bot = cl.map((p, i) => [p[0], p[1] + wf(i) / 2]).reverse();
  const cap0 = [], cap1 = []; for (let a = Math.PI / 2; a <= Math.PI * 1.5 + 1e-3; a += 0.26) cap0.push([Math.cos(a) * w0 * 0.52, Math.sin(a) * w0 * 0.5]);
  for (let a = -Math.PI / 2; a <= Math.PI / 2 + 1e-3; a += 0.3) cap1.push([len + Math.cos(a) * w1 * 0.22, Math.sin(a) * w1 * 0.5]);
  const P = top.concat(cap1.slice(1, -1), bot, cap0.slice(1, -1));
  gouache(g, P, { color: C.coat, light: '#f8d860', dark: '#e3a21c', seed: sd, ang: 0.03, salpha: 0.38, sw: [0.8, 3.2], r: 6, grain: 1.6, wob: 1.8, inner: 0.2, extra: s => {
    scumble(s, len * 0.45, -w0 * 0.22, len * 0.4, w0 * 0.16, { color: C.coatLL, n: 160, w: [1.5, 3.5], len: [8, 22], ang: 0.05, angJ: 0.2, alpha: 0.5, seed: sd + 1, fall: 0.7 });
    scumble(s, len * 0.5, w0 * 0.3, len * 0.45, w0 * 0.14, { color: C.coatD, n: 160, w: [1.5, 3.5], len: [8, 22], ang: 0.05, angJ: 0.2, alpha: 0.45, seed: sd + 2, fall: 0.7 });
  } });
  // the cape's plaid: two long lines down the sleeve, cross lines every ~75 u, thin ink that misses the paint a little
  const pl = [[[6, -w0 * 0.17], [len * 0.5, -lerp(w0, w1, 0.5) * 0.17 + 1], [len - 8, -w1 * 0.17]], [[10, w0 * 0.2], [len * 0.5, lerp(w0, w1, 0.5) * 0.2 + 1.5], [len - 10, w1 * 0.2]]];
  for (let x = 62; x < len - 20; x += 76) { const hw = lerp(w0, w1, x / len) / 2 - 3; pl.push([[x - 2, -hw], [x + 1, 0], [x + 3, hw]]); }
  pencil(g, pl, { w: 1.5, color: '#2b2b2b', seed: sd + 3, alpha: 0.85 });
  pencil(g, [[[4, -w0 / 2 + 1], [len * 0.5, -lerp(w0, w1, 0.5) / 2 + 1.5], [len - 2, -w1 / 2 + 1]], [[6, w0 / 2 - 1], [len * 0.5, lerp(w0, w1, 0.5) / 2 + 0.5], [len - 4, w1 / 2 - 1]]], { w: 1.3, color: '#6b4a10', seed: sd + 4, alpha: 0.55 });
  if (cuff) {   // turned-back cuff: a slightly wider ragged band at the wrist end, darker ochre, its own pencil edge
    const x0 = len - 26, cw = w1 + 6;
    gouache(g, [[x0, -cw / 2], [x0 + 14, -cw / 2 - 1], [len + 4, -cw / 2 + 1], [len + 7, -cw / 4], [len + 8, cw / 4], [len + 4, cw / 2 - 1], [x0 + 12, cw / 2 + 1], [x0 - 1, cw / 2]], { color: '#e9a91c', light: '#f6cf4c', dark: '#c98a0b', seed: sd + 5, ang: Math.PI / 2, salpha: 0.5, r: 4, wob: 1.4, inner: 0.15 });
    pencil(g, [[[x0 + 1, -cw / 2 + 1], [x0 - 1, 0], [x0 + 1, cw / 2 - 1]], [[len + 5, -cw / 2 + 2], [len + 9, 0], [len + 5, cw / 2 - 2]]], { w: 1.4, color: '#2b2b2b', seed: sd + 6, alpha: 0.85 });
  }
};
const paintUpperArm = (g, sd) => sleeve(g, sd, 230, 72, 62, false);
const paintForearm = (g, sd) => sleeve(g, sd, 214, 62, 55, true);
// a peach mitten hand, about 60 x 50: thumb on -y, three finger strokes at the tip, knuckle blush
const paintHand = (g, sd) => {
  const palm = [[0, -20], [16, -24], [34, -25], [50, -22], [60, -14], [64, -3], [63, 9], [57, 19], [42, 25], [22, 25], [6, 22], [-2, 12], [-3, -6]];
  const sk = { color: '#f2c4ae', light: '#f9dccd', dark: '#dfa892', seed: sd, ang: 0.1, salpha: 0.24, r: 3.5, wob: 1, inner: 0.1 };
  gouache(g, [[14, -20], [22, -33], [32, -40], [41, -39], [43, -31], [36, -22], [26, -16]], { ...sk, seed: sd + 2, ang: -0.9 });
  gouache(g, palm, { ...sk, extra: s => { scumble(s, 48, -2, 13, 15, { color: '#eba494', n: 80, w: [1, 2.2], len: [3, 8], alpha: 0.5, seed: sd + 1 }); scumble(s, 20, 14, 14, 8, { color: '#dfa892', n: 50, w: [1, 2], len: [3, 8], alpha: 0.45, seed: sd + 7 }); } });
  pencil(g, [[[44, -12], [56, -11], [63, -9]], [[46, 0], [57, 1], [64, 2]], [[44, 11], [54, 13], [60, 14]]], { w: 1.3, color: '#7a3e33', seed: sd + 3, alpha: 0.85 });
  pencil(g, [[[-2, 13], [8, 23], [26, 26], [44, 25], [58, 19], [64, 7], [64, -5], [58, -16], [46, -23], [40, -25]], [[16, -20], [24, -34], [34, -41], [42, -38], [41, -29], [34, -22]]], { w: 1.4, color: '#7a3e33', seed: sd + 4, alpha: 0.8 });
};
// The forearm that comes up from under the cape: her striped shirt sleeve (the tee under the cape), tapered
// 40 -> 34 u, a hand edge that wobbles ~6 u, stripes that curve round the arm, shadowed where the cape covers it.
const FORE_L = 330;
const paintForeSleeve = (g, sd) => {
  const n = 14, top = [], bot = [];
  for (let i = 0; i <= n; i++) { const u = i / n, x = u * FORE_L, hw = lerp(20, 17, u) + (u > 0.9 ? 1.5 : 0), wt = (noise(u * 5, 1.3, sd) - 0.5) * 6, wb = (noise(u * 5, 4.1, sd) - 0.5) * 6;
    top.push([x, -hw + wt * 0.5]); bot.push([x, hw + wb * 0.5]); }
  const P = top.concat([[FORE_L + 5, -8], [FORE_L + 6, 8]], bot.reverse(), [[-6, 10], [-7, -10]]);
  gouache(g, P, { color: C.shirt, light: '#ffffff', dark: '#d2dee6', seed: sd, ang: 0.02, salpha: 0.3, r: 4, wob: 1.6, inner: 0.14, extra: s => {
    // stripes run round the arm: each one bows toward the wrist, pressure-thick in the middle
    for (let x = 18, i = 0; x < FORE_L - 14; x += 24, i++) { const hw = lerp(20, 17, x / FORE_L) + 1;
      K.line(s, [[x - 2, -hw], [x + 3, -hw * 0.3], [x + 4, hw * 0.3], [x - 1, hw]], { w: 5.5, color: i % 2 ? C.stripe : C.stripe2, alpha: 0.82, seed: sd + 20 + i, wob: 1.2, taper: [0.6, 1, 0.6], pn: 0.35 }); }
    // cool shade on the underside, and the darker part that was under the cape
    scumble(s, FORE_L * 0.55, 12, FORE_L * 0.5, 6, { color: '#b9c9d4', n: 160, w: [1.2, 3], len: [8, 22], ang: 0.02, angJ: 0.15, alpha: 0.5, seed: sd + 2, fall: 0.6 });
    scumble(s, 50, 0, 60, 22, { color: '#a9b6bf', n: 150, w: [1.4, 3.4], len: [8, 20], ang: 0.1, angJ: 0.3, alpha: 0.55, seed: sd + 3, fall: 0.7 });
  } });
  // a turned cuff at the wrist, and the pencil edges that miss the paint a little
  gouache(g, [[FORE_L - 20, -20], [FORE_L + 6, -21], [FORE_L + 9, -6], [FORE_L + 9, 8], [FORE_L + 6, 21], [FORE_L - 20, 20]], { color: '#e6eef2', light: '#ffffff', dark: '#c9d6de', seed: sd + 5, ang: Math.PI / 2, salpha: 0.35, r: 3, wob: 1.2, inner: 0.1,
    extra: s => K.line(s, [[FORE_L - 10, -20], [FORE_L - 7, 0], [FORE_L - 10, 20]], { w: 5, color: C.stripe, alpha: 0.85, seed: sd + 6, wob: 0.8 }) });
  pencil(g, [top.slice(1).map(p => [p[0], p[1] - 1.2]), bot.slice(0, -1).map(p => [p[0], p[1] + 1])], { w: 1.4, color: '#2b3440', seed: sd + 7, alpha: 0.75 });
  pencil(g, [[[FORE_L - 20, -21], [FORE_L - 22, 0], [FORE_L - 20, 21]]], { w: 1.3, color: '#2b3440', seed: sd + 8, alpha: 0.7 });
};
// a peach mitten hand (#f2c9b4), fingers along +x, thumb on +y, crayon knuckle blush (#e58a8a)
const paintMitten = (g, sd) => {
  const sk = { color: '#f2c9b4', light: '#f9dccd', dark: '#e0ab96', seed: sd, ang: 0.1, salpha: 0.24, r: 3.5, wob: 1.1, inner: 0.1 };
  gouache(g, [[10, 16], [18, 30], [28, 37], [37, 36], [40, 28], [33, 19], [22, 13]], { ...sk, seed: sd + 2, ang: 0.9 });
  const palm = [[-2, -16], [14, -22], [32, -24], [48, -21], [58, -13], [63, -2], [61, 9], [54, 17], [38, 21], [20, 21], [4, 18], [-3, 8]];
  gouache(g, palm, { ...sk, extra: s => {
    scumble(s, 47, -6, 12, 14, { color: '#e58a8a', n: 110, w: [1, 2.4], len: [3, 8], ang: -1.0, alpha: 0.6, seed: sd + 1 });
    scumble(s, 18, 10, 13, 7, { color: '#e0ab96', n: 50, w: [1, 2], len: [3, 8], alpha: 0.45, seed: sd + 7 }); } });
  pencil(g, [[[42, -15], [54, -14], [61, -10]], [[44, -3], [55, -2], [62, 0]], [[42, 8], [52, 10], [58, 12]]], { w: 1.3, color: '#7a3e33', seed: sd + 3, alpha: 0.85 });
  pencil(g, [[[-2, -15], [12, -22], [32, -25], [48, -22], [58, -14], [63, -2], [62, 9], [55, 17], [40, 21]], [[20, 20], [27, 33], [36, 36], [40, 28], [34, 20]]], { w: 1.4, color: '#7a3e33', seed: sd + 4, alpha: 0.8 });
};
// puffin head in-betweens for a turn: a 3/4 view (beak foreshortened to 60 %) and a front view (beak at camera)
const paintPuffHead3q = (g, sd) => {
  const head = smooth(P_HEAD.map(p => [p[0] > 500 ? 500 + (p[0] - 500) * 0.88 : p[0] + (500 - p[0]) * 0.06, p[1]]));
  gouache(g, head, { color: C.pB, light: C.pBL, dark: '#000', seed: sd, ang: 0.6, salpha: 0.35, r: 4, wob: 0.8, inner: 0.08, step: 4 });
  fringe(g, head, { seed: sd + 11, skip: (x, y) => x > 540 || y > 150 });
  gouache(g, smooth(P_FACE.map(p => [470 + (p[0] - 470) * 0.92 - 6, p[1] + 2])), { color: '#f4f1ea', light: '#ffffff', dark: '#e6e3dc', seed: sd + 1, ang: -1.2, salpha: 0.2, r: 3, wob: 0.7, inner: 0.12, step: 4, extra: (s, b) => { whiteCrayon(s, b, sd + 12); scumble(s, 492, 130, 11, 8, { color: '#eba6a4', n: 60, w: [1, 2.2], len: [3, 8], alpha: 0.7, seed: sd + 2 }); } });
  const bx = x => 540 + (x - 553) * 0.6;
  gouache(g, [[bx(553), 85], [bx(574), 87], [bx(576), 146], [bx(554), 148]], { color: C.beakBase, light: '#5d7fa2', dark: '#2b4664', seed: sd + 3, ang: Math.PI / 2, r: 2.5, wob: 0.6 });
  gouache(g, [[bx(574), 88], [bx(580), 89], [bx(580), 145], [bx(575), 146]], { color: C.beakY, seed: sd + 4, ang: Math.PI / 2, r: 2, wob: 0.4 });
  gouache(g, [[578, 88], [600, 96], [620, 107], [637, 124], [618, 133], [592, 142], [578, 146]].map(p => [bx(p[0]), p[1]]), { color: C.beak, light: '#f6866a', dark: '#cf4230', seed: sd + 5, ang: 0.3, salpha: 0.35, r: 3, wob: 0.7, extra: s => { for (const x of [597, 612]) K.line(s, [[bx(x), 94 + (x - 590) * 0.8], [bx(x) + 1, 140 - (x - 590) * 0.5]], { w: 1.5, color: C.beakL, alpha: 0.9, seed: sd + x, wob: 0.3 }); } });
  pencil(g, [[[bx(579), 128], [bx(628), 126]], [[bx(579), 89], [bx(604), 98], [bx(636), 123]]], { w: 1.3, seed: sd + 6, alpha: 0.8 });
  gouache(g, blobPts(512, 110, 8, 8, sd + 7, 0.05, 12), { color: '#ffffff', seed: sd + 7, r: 0, streak: false, wob: 0.3 });
  pencil(g, [[[504, 113], [506, 119], [513, 120], [520, 116]]], { w: 2.2, color: '#e0553e', seed: sd + 8, tooth: 0.2 });
};
const paintPuffHeadFront = (g, sd) => {
  const head = smooth(blobPts(500, 104, 60, 57, sd, 0.04, 22));
  gouache(g, head, { color: C.pB, light: C.pBL, dark: '#000', seed: sd, ang: 0.5, salpha: 0.35, r: 4, wob: 0.8, inner: 0.08, step: 4 });
  fringe(g, head, { seed: sd + 11, skip: (x, y) => y > 140 });
  // white mask: two cheek lobes meeting under the beak, a black peak down the brow between them
  const mask = [[452, 92], [462, 78], [480, 74], [494, 86], [500, 98], [506, 86], [520, 74], [538, 78], [548, 92], [552, 114], [546, 136], [530, 152], [500, 160], [470, 152], [454, 136], [448, 114]];
  gouache(g, smooth(mask), { color: '#f4f1ea', light: '#ffffff', dark: '#e6e3dc', seed: sd + 1, ang: -1.2, salpha: 0.2, r: 3, wob: 0.7, inner: 0.12, step: 4, extra: (s, b) => { whiteCrayon(s, b, sd + 12); scumble(s, 466, 130, 10, 7, { color: '#eba6a4', n: 50, w: [1, 2.2], len: [3, 8], alpha: 0.7, seed: sd + 2 }); scumble(s, 534, 130, 10, 7, { color: '#eba6a4', n: 50, w: [1, 2.2], len: [3, 8], alpha: 0.7, seed: sd + 3 }); } });
  // the beak head-on: a tall narrow wedge, slate base plate, yellow seam, orange point
  const bk = [[500, 92], [512, 102], [515, 124], [508, 146], [500, 152], [492, 146], [485, 124], [488, 102]];
  gouache(g, bk, { color: C.beak, light: '#f6866a', dark: '#cf4230', seed: sd + 5, ang: Math.PI / 2, salpha: 0.35, r: 3, wob: 0.6, extra: s => {
    gouache(s, [[488, 98], [500, 90], [512, 98], [514, 112], [500, 116], [486, 112]], { color: C.beakBase, light: '#5d7fa2', dark: '#2b4664', seed: sd + 6, r: 2, wob: 0.5 });
    K.line(s, [[486, 113], [500, 118], [514, 113]], { w: 2.6, color: C.beakY, alpha: 0.95, seed: sd + 7, wob: 0.3 });
    K.line(s, [[500, 122], [501, 146]], { w: 1.4, color: C.beakL, alpha: 0.85, seed: sd + 8, wob: 0.3 }); } });
  pencil(g, [[[489, 104], [486, 124], [493, 146], [500, 152], [507, 146], [514, 124], [511, 104]]], { w: 1.2, seed: sd + 9, alpha: 0.7 });
  // two grumpy eyes: white, pupil, heavy lid slanting down toward the beak, red rim under
  [[472, 104, 1], [528, 104, -1]].forEach(([x, y, sgn], i) => {
    gouache(g, blobPts(x, y, 7.5, 7, sd + 20 + i, 0.06, 12), { color: '#ffffff', seed: sd + 20 + i, r: 0, streak: false, wob: 0.3 });
    K.dot(g, x + sgn * 1.5, y + 2, 4.4, { color: C.pupil, seed: sd + 22 + i });
    gouache(g, [[x - 8, y - 9], [x + 8, y - 9], [x + 8, y - 1 + sgn * 2.5], [x - 8, y - 1 - sgn * 2.5]], { color: '#f4f1ea', seed: sd + 24 + i, r: 0, streak: false, wob: 0.3 });
    pencil(g, [[[x - 9, y - 1 - sgn * 3], [x, y - 1], [x + 9, y - 1 + sgn * 3]], [[x - 10, y - 9 - sgn * 3], [x + 10, y - 7 + sgn * 3]]], { w: 2.4, color: C.pB, seed: sd + 26 + i, alpha: 0.95, wob: 0.3, tooth: 0.15 });
    pencil(g, [[[x - 6, y + 7], [x, y + 9], [x + 6, y + 7]]], { w: 1.8, color: '#e0553e', seed: sd + 28 + i, tooth: 0.2 });
  });
};
// an upper eyelid: a painted skin patch (gouache, streaked, dry rim) that is clipped to the eye at draw time
const paintLid = (g, sd, e) => gouache(g, blobPts(e.x, e.y, e.rx * 1.3, e.ry * 1.35, sd, 0.04, 20), { color: C.skin, light: C.skinL, dark: C.skinD, seed: sd, ang: -1.1, salpha: 0.3, r: 0, wob: 0.6, extra: s => {
  scumble(s, e.x, e.y + e.ry * 0.55, e.rx * 0.9, e.ry * 0.3, { color: '#e3ad99', n: 120, w: [1, 2.8], len: [6, 16], ang: 0, angJ: 0.2, alpha: 0.55, seed: sd + 1, fall: 0.6 });
  scumble(s, e.x, e.y - e.ry * 0.3, e.rx * 0.8, e.ry * 0.4, { color: '#f6d6c7', n: 80, w: [1, 2.4], len: [6, 14], ang: -0.2, angJ: 0.2, alpha: 0.45, seed: sd + 2, fall: 0.7 }); } });
// a deeper crayon blush for the shared gaze: extra #e8747a strokes scumbled over the cheeks
const paintBlush3 = (g, sd) => crayon(g, [350, 450, 400, 140], s => {
  scumble(s, 420, 520, 44, 34, { color: '#e8747a', n: 520, w: [1, 2.6], len: [4, 13], ang: -1.0, alpha: 0.6, seed: sd + 1, fall: 0.9 });
  scumble(s, 667, 506, 46, 34, { color: '#e8747a', n: 540, w: [1, 2.6], len: [4, 13], ang: -1.0, alpha: 0.6, seed: sd + 2, fall: 0.9 });
}, { strength: 0.6, seed: sd + 5 });
const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
// one short bristle stroke: slightly bowed, broken where the brush runs dry
const bristle = (s, x, y, L, w, ang, sd) => {
  const ca = Math.cos(ang), sa = Math.sin(ang), bow = (noise(sd * 0.37, 1.3) - 0.5) * L * 0.18;
  s.lineWidth = w; s.beginPath(); let pen = false;
  for (let u = 0; u <= L; u += Math.max(2, L / 6)) {
    if (noise(u / 6, sd * 0.71, 7) < 0.2) { pen = false; continue; }
    const f = u / L - 0.5, px = x + ca * (u - L / 2) - sa * bow * (1 - 4 * f * f), py = y + sa * (u - L / 2) + ca * bow * (1 - 4 * f * f);
    if (!pen) { s.moveTo(px, py); pen = true; } else s.lineTo(px, py);
  }
  s.stroke();
};
// desaturate a painted layer (keeps the hero the brightest thing in frame)
const desat = (L, amt) => { const im = L.g.getImageData(0, 0, L.c.width, L.c.height), d = im.data; for (let i = 0; i < d.length; i += 4) { const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; d[i] += (l - d[i]) * amt; d[i + 1] += (l - d[i + 1]) * amt; d[i + 2] += (l - d[i + 2]) * amt; } L.g.putImageData(im, 0, 0); };
// A loaded flat brush dragged once: 5-10 hairs side by side, each breaking on the tooth, running dry toward the end.
const brush = (s, x, y, L, W, ang, sd) => {
  const ca = Math.cos(ang), sa = Math.sin(ang), nh = Math.max(3, Math.round(W / 2.1)), r = rng(sd * 7 + 1), bow = (r() - 0.5) * L * 0.12, a0 = s.globalAlpha;
  for (let h = 0; h < nh; h++) {
    const v = (h / (nh - 1) - 0.5) * W, st = r() * L * 0.12, en = L * (0.78 + r() * 0.22), hw = 1.5 + r() * 1.5, dry = 0.12 + r() * 0.2;
    s.lineWidth = hw; s.globalAlpha = a0 * (0.6 + r() * 0.4); s.beginPath(); let pen = false;
    for (let u = st; u <= en; u += 4) { const f = u / L, gap = noise(u / 7 + h * 3.1, sd * 0.37 + h, 3) < dry + f * f * 0.45; if (gap) { pen = false; continue; }
      const b = bow * (1 - (2 * f - 1) * (2 * f - 1)), px = x + ca * (u - L / 2) - sa * (v + b), py = y + sa * (u - L / 2) + ca * (v + b);
      if (!pen) { s.moveTo(px, py); pen = true; } else s.lineTo(px, py); }
    s.stroke(); }
  s.globalAlpha = a0;
};
// a field of grass in the girl's hand: value structure first (dark crest band and front edge, sunlit slope,
// cool distance), then wide bristle strokes along the slope with gaps, dark olive crayon accents, dry rim, tooth.
const field = (g, P, sd, crest, o = {}) => {
  const q = K.hand(P, { wob: 3, tremor: 1, seed: sd, closed: true, step: 6 }), b = K.bbox(q), pad = 24;
  const L = K.layer(b.w + pad * 2, b.h + pad * 2, g.k || 1), s = L.g; s.translate(-(b.x0 - pad), -(b.y0 - pad)); s.lineCap = 'round';
  const cp = K.resample(crest, 6), crestAt = x => { let best = cp[0]; for (const c of cp) if (Math.abs(c[0] - x) < Math.abs(best[0] - x)) best = c; return best[1]; };
  const slopeAt = x => { const d = 30, a = crestAt(x - d), c = crestAt(x + d); return Math.atan2(c - a, 2 * d); };
  const far = o.far || (() => 0), r = rng(sd * 17 + 3), area = b.w * b.h, front = o.front || 1010;
  s.fillStyle = '#8db466'; s.fill(PR.poly(q));
  const paint = (n, pick, wr, lr, al) => { for (let i = 0; i < n; i++) { const x = b.x0 + r() * b.w, y = b.y0 + r() * b.h; if (!inPoly(q, x, y)) continue; const d = y - crestAt(x), fz = far(x, y), col = pick(d, x, y, fz); if (!col) continue;
    s.strokeStyle = col; s.globalAlpha = al[0] + r() * (al[1] - al[0]); const ang = lerp(slopeAt(x), -0.12, clamp(d / 260)) + (r() - 0.5) * 0.35;
    brush(s, x, y, (lr[0] + r() * (lr[1] - lr[0])) * (1 - 0.45 * fz), (wr[0] + r() * (wr[1] - wr[0])) * (1 - 0.4 * fz), ang, sd * 9000 + i); } };
  const coolMix = (c, fz) => fz > 0.01 ? PR.mix(c, '#9cb98a', fz * 0.85) : c;
  // 1 mid-tone body, drifting warm/cool in broad patches
  paint(area / 420, (d, x, y, fz) => coolMix(PR.fbm(x / 240, y / 240, 3, sd) > 0.5 ? '#86ad5f' : '#98bc6f', fz), [12, 20], [34, 80], [0.55, 0.9]);
  // 2 sunlit slope: light dry strokes, strongest on the upper-middle of the slope
  paint(area / 700, (d, x, y, fz) => (d > 26 && PR.fbm(x / 300, y / 300, 3, sd + 4) + 0.25 * (1 - clamp(d / 400)) > 0.55) ? coolMix(r() < 0.7 ? '#b8d389' : '#c9de9e', fz) : null, [12, 18], [30, 70], [0.5, 0.85]);
  // 3 dark band along the crest and the front edge
  paint(area / 600, (d, x, y, fz) => (d < 34 || y > front + r() * 40) ? coolMix(r() < 0.75 ? '#5e8c48' : '#6b9852', fz) : null, [10, 18], [26, 64], [0.6, 0.95]);
  // crest itself: strokes laid right along the ridge so the edge is bristled, never a clean curve
  for (let i = 0; i < cp.length * 2; i++) { const [x, y] = cp[i >> 1], fz = far(x, y); s.strokeStyle = coolMix(r() < 0.7 ? '#5e8c48' : '#4f7a3e', fz); s.globalAlpha = 0.7 + r() * 0.3; brush(s, x + (r() - 0.5) * 6, y + 5 + r() * 24 * (1 - 0.5 * fz), (24 + r() * 30) * (1 - 0.4 * fz), (10 + r() * 6) * (1 - 0.4 * fz), slopeAt(x) + (r() - 0.5) * 0.2, sd * 3000 + i); }
  // 4 a little ochre and paper showing through
  paint(area / 3200, () => r() < 0.6 ? '#c9b25a' : '#d6c47a', [8, 12], [20, 40], [0.35, 0.65]);
  paint(area / 2600, (d, x, y, fz) => d > 20 ? '#eef0dc' : null, [6, 12], [16, 40], [0.35, 0.6]);
  // 5 dark olive crayon accents: short tufts flicking up and right
  s.strokeStyle = '#4a6b38';
  for (let i = 0; i < area / 5200; i++) { const x = b.x0 + r() * b.w, y = b.y0 + r() * b.h; if (!inPoly(q, x, y) || y - crestAt(x) < 8 || r() < 0.3) continue; const fz = far(x, y), n = 1 + Math.floor(r() * r() * 4);
    for (let k = 0; k < n; k++) { const L2 = (8 + r() * 14) * (1 - 0.5 * fz), a = -1.25 + (r() - 0.3) * 0.7, x0 = x + k * 4 + (r() - 0.5) * 3; s.globalAlpha = (0.45 + r() * 0.45) * (1 - 0.5 * fz); s.lineWidth = 1.2 + r() * 1.4; s.beginPath(); s.moveTo(x0, y); s.quadraticCurveTo(x0 + Math.cos(a) * L2 * 0.5 - 1, y + Math.sin(a) * L2 * 0.5, x0 + Math.cos(a) * L2 + 2, y + Math.sin(a) * L2); s.stroke(); } }
  s.globalAlpha = 1;
  grit(L, { r: 7, edge: 2.6, grain: 1.8, inner: 0.5, seed: sd });
  K.applyTooth(s, 'rough', 0.16, { ox: sd * 13 % 190, oy: sd * 29 % 190 });
  K.stamp(g, L, b.x0 - pad, b.y0 - pad);
};
// a gouache shape drawn with the hand (2-3 u wobble) and a pencil outline that misses it by 1-3 u
const shaky = (g, pts, o) => { const q = gouache(g, pts, { wob: 2.5, r: 4, grain: 1.7, edge: 2.2, inner: 0.3, ...o }); const off = pts.map((p, i) => [p[0] + 1.5 + (noise(i, o.seed, 4) - 0.5) * 3, p[1] - 1.5 + (noise(i, o.seed, 8) - 0.5) * 3]); pencil(g, off.map((p, i) => { const q2 = off[(i + 1) % off.length], ov = 2 + noise(i, o.seed, 2) * 4, d = Math.hypot(q2[0] - p[0], q2[1] - p[1]) || 1; return [p, [q2[0] + (q2[0] - p[0]) / d * ov, q2[1] + (q2[1] - p[1]) / d * ov]]; }), { w: 1.25, seed: o.seed + 1, alpha: 0.7, wob: 1.4 }); return q; };
// tooth-bitten rim (no halo, no feathered alpha), a few short pale-blue crayon strokes tucked under the belly.
const cloudLobes = (sd, w, h, n, flat) => { const r = rng(sd), o = []; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5, hump = Math.sin(Math.PI * (0.08 + 0.84 * u));
  o.push([w * (0.1 + 0.8 * u) + (r() - 0.5) * 18, h * (0.68 - (flat ? 0.12 : 0.34) * hump) + (r() - 0.5) * h * 0.1, w / n * (0.62 + r() * 0.4), h * (flat ? 0.3 : 0.2 + 0.26 * hump) * (0.8 + r() * 0.35)]); } return o; };
const paintCloud = (g, sd, w, h, flat = false) => {
  const r = rng(sd + 5), n = flat ? 6 + Math.floor(w / 140) : 4 + Math.floor(w / 100), lobes = cloudLobes(sd, w, h, n, flat);
  const wg = { color: '#fbfaf5', light: '#ffffff', dark: '#e4e3da', ang: -0.06, salpha: 0.55, sw: [1, 3.6], density: 1.5, drift: 1, slen: 0.8, r: 9, grain: 2.5, edge: 1.7, inner: 0.5, wob: 3, step: 6 };
  // a flat-ish base first, then the lobes on top of it
  gouache(g, [[w * 0.06, h * 0.78], [w * 0.3, h * 0.72], [w * 0.62, h * 0.73], [w * 0.94, h * 0.79], [w * 0.8, h * 0.88], [w * 0.4, h * 0.9], [w * 0.14, h * 0.88]], { ...wg, seed: sd + 70 });
  lobes.forEach(([x, y, rx, ry], i) => gouache(g, blobPts(x, y, rx, ry, sd + i * 7, 0.12, 18), { ...wg, seed: sd + i * 7 }));
  // pale-blue crayon under each cloud: 3-5 short horizontal strokes, broken on the tooth
  crayon(g, [-20, -20, w + 40, h + 40], s => { const m = 3 + Math.floor(r() * 3); for (let i = 0; i < m; i++) { const x = w * (0.12 + 0.7 * r()), y = h * (0.8 + 0.12 * r()), L = w * (0.12 + 0.2 * r());
    K.line(s, [[x, y], [x + L * 0.5, y + (r() - 0.5) * 2], [x + L, y + (r() - 0.5) * 3]], { w: 3 + r() * 2.5, color: r() < 0.7 ? '#c6d4e6' : '#b5c7de', alpha: 0.85, seed: sd + i * 13, wob: 1, taper: [0.5, 1, 0.4], pn: 0.5 }); } }, { strength: 0.55, seed: sd });
};
// long low cloud band (crosses behind the hat)
const paintBand = (g, sd, w, h) => paintCloud(g, sd, w, h, true);
// a distant puffin in flight (two wing drawings), small gouache cut-outs
const paintDPuff = (g, sd, up) => {
  gouache(g, blobPts(0, 0, 13, 7, sd, 0.08, 14, -0.08), { color: C.pB, light: C.pBL, seed: sd, r: 1.6, wob: 0.4, salpha: 0.3 });
  gouache(g, blobPts(2, 3.4, 8, 3, sd + 1, 0.1, 12, -0.08), { color: '#f4f1ea', seed: sd + 1, r: 1.2, wob: 0.3, streak: false });
  gouache(g, [[12, -3], [20, -0.5], [12, 2.5]], { color: C.beak, seed: sd + 2, r: 0.8, wob: 0.3, streak: false });
  gouache(g, up ? [[-6, -3], [6, -3], [0, -17], [-8, -19]] : [[-6, 1], [6, 1], [2, 15], [-6, 17]], { color: C.pB, seed: sd + 3, r: 1.2, wob: 0.4, salpha: 0.3 });
  K.dot(g, -8, 4, 2.2, { color: C.feet, seed: sd + 4 });
};
// foreground blades: a dozen per clump, each a gouache stroke thick at the base, its own length and curve,
// a darker side and a lighter edge, a couple of dark olive crayon blades in front
const paintGrass = (g, sd) => {
  const r = rng(sd), cols = ['#5e8c48', '#86ad5f', '#4a6b38', '#98bc6f', '#6b9852', '#c9b25a', '#b8d389'];
  for (let i = 0; i < 12; i++) {
    const bx = (r() - 0.5) * 76, h = 34 + r() * r() * 86 + r() * 20, lean = (r() - 0.3) * 34, kink = (r() - 0.5) * 16, wb = 5 + r() * 5;
    const pts = PR.splinePts([[bx, 2], [bx + lean * 0.2 + kink * 0.4, -h * 0.35], [bx + lean * 0.55 + kink, -h * 0.7], [bx + lean, -h]], false, 5), c = cols[Math.floor(r() * cols.length)];
    K.line(g, pts, { w: wb, color: c, alpha: 0.95, seed: sd + i, wob: 0.8, taper: [1, 0.55, 0.04], pn: 0.3, step: 4 });
    K.line(g, pts.slice(0, Math.ceil(pts.length * (0.5 + r() * 0.4))).map(p => [p[0] + wb * 0.22, p[1]]), { w: wb * 0.32, color: PR.shade(c, 0.28), alpha: 0.7, seed: sd + i + 50, wob: 0.6, taper: [0.8, 0.6, 0.05], pn: 0.5, step: 4 });
  }
  for (let i = 0; i < 2; i++) { const bx = (r() - 0.5) * 50, h = 40 + r() * 50, lean = r() * 26; K.line(g, PR.splinePts([[bx, 2], [bx + lean * 0.4, -h * 0.5], [bx + lean, -h]], false, 5), { w: 2.6, color: '#3f5c30', alpha: 0.85, seed: sd + 90 + i, wob: 0.9, taper: [1, 0.7, 0.05], pn: 0.4, step: 4 }); }
};
const paintCap = (g, sd) => { const r = rng(sd); g.lineCap = 'round'; g.strokeStyle = '#ffffff'; for (let i = 0; i < 4; i++) { g.globalAlpha = 0.6 + 0.4 * r(); g.lineWidth = 1.5 + r() * 2; g.beginPath(); const x = r() * 10, y = 8 + r() * 6; g.moveTo(x, y); g.quadraticCurveTo(x + 12, y - 4, x + 24 + r() * 10, y); g.stroke(); } g.globalAlpha = 1; };

    const buildGirl = (k = 1) => {
      const o = {};
  o.body = V3([150, 678, 812, 412], k, paintBody);
  o.neck = V3([500, 596, 104, 196], k, paintNeck);
  o.colB = V3([330, 680, 214, 230], k, paintCollarB);
  o.colT = V3([560, 680, 210, 230], k, paintCollarT);
  o.binos = V3([458, 898, 176, 152], k, paintBinos);
  o.hairB = V3([192, 300, 712, 470], k, paintHairBack);
  o.ears = V3([285, 445, 520, 125], k, paintEars);
  o.ringL = V3([312, 548, 60, 72], k, (g, sd) => paintEarring(g, sd, 341, 583, 18, 23));
  o.ringR = V3([722, 530, 60, 72], k, (g, sd) => paintEarring(g, sd + 9, 750, 566, 17, 22));
  o.face = V3([338, 304, 424, 352], k, paintFace);
  o.blush2 = mkL(350, 450, 400, 140, k, g => paintBlush2(g, 7));
  o.nose = V3([460, 424, 170, 116], k, paintNose);
  o.eyeQ = [[], []];
  o.eyeL = V3([404, 412, 116, 116], k, (g, sd, v) => { const q = paintEyeWhite(g, sd, EYE[0], [[427, 448], [440, 433], [460, 427], [482, 430], [497, 440]].map(p => [462 + (p[0] - 462) * 1.08, 468 + (p[1] - 463) * 1.08])); o.eyeQ[0][v] = PR.poly(q.map(p => [EYE[0].x + (p[0] - EYE[0].x) * 1.13, EYE[0].y + (p[1] - EYE[0].y) * 1.16 - 1])); });
  o.eyeR = V3([560, 392, 126, 124], k, (g, sd, v) => { const q = paintEyeWhite(g, sd, EYE[1], [[585, 428], [600, 416], [622, 410], [645, 413], [660, 424]].map(p => [623 + (p[0] - 623) * 1.08, 453 + (p[1] - 453) * 1.08])); o.eyeQ[1][v] = PR.poly(q.map(p => [EYE[1].x + (p[0] - EYE[1].x) * 1.12, EYE[1].y + (p[1] - EYE[1].y) * 1.15 - 1])); });
  o.pupL = V3([-22, -22, 44, 44], k, (g, sd) => paintPupil(g, sd, EYE[0].pr));
  o.pupR = V3([-22, -22, 44, 44], k, (g, sd) => paintPupil(g, sd + 5, EYE[1].pr));
  o.hairF = V3([318, 322, 486, 150], k, paintHairFront);
  o.hairTop = V3([260, 210, 580, 185], k, (g, sd) => {
    gouache(g, [[288, 385], [312, 310], [375, 255], [460, 232], [548, 228], [636, 234], [718, 260], [776, 315], [798, 385], [740, 355], [648, 336], [548, 330], [448, 336], [356, 355]], {
      color: '#0f1016', light: '#2a2c38', dark: '#07080b', seed: sd, ang: 1.4, salpha: 0.52, sw: [0.8, 3.0], density: 1.5, r: 5, wob: 1.5, inner: 0.06,
      extra: s => {
        strandBand(s, [[410, 248], [360, 286], [326, 342]], 11, ['#2e6fd6', '#5b92e8'], sd + 11);
        strandBand(s, [[668, 250], [718, 288], [752, 344]], 11, ['#1f9e86', '#4cc0a8'], sd + 17);
      }
    });
  });
  o.crown = V3([344, 176, 392, 132], k, paintCrown);
  o.brim = V3([238, 262, 676, 238], k, paintBrim);
  o.pBody = V3([340, 66, 252, 156], k, paintPuffBody);
  o.pHead = V3([408, 32, 240, 138], k, paintPuffHead);
  o.pFeet = V3([418, 190, 130, 30], k, paintFeet);
  o.fw = WPOSE.map((P, i) => V3([-180, -180, 360, 360], k, (g, sd) => paintFlightWing(g, sd + i * 7, P)));
  o.pFeetT = V3([380, 180, 92, 42], k, paintFeetTucked);
  o.ruff = [0, 1].map(i => mkL(370, 20, 230, 200, k, g => paintRuffle(g, 500 + i * 41)));
  // paint grain for the live mouth shapes: dry streaks light and dark, bitten by the tooth
  o.lipTex = mkL(-40, -30, 80, 60, k, g => { const r = rng(777); g.lineCap = 'round'; for (let i = 0; i < 70; i++) { const x = -40 + r() * 80, y = -30 + r() * 60, L = 5 + r() * 14, a = -0.25 + (r() - 0.5) * 0.4; g.strokeStyle = r() < 0.5 ? '#f2a0a0' : r() < 0.6 ? '#7a1f2a' : '#e57b80'; g.globalAlpha = 0.25 + r() * 0.45; g.lineWidth = 0.8 + r() * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); } g.globalAlpha = 1; K.applyTooth(g, 'rough', 0.6); });
  // paper tooth showing through the lip paint: cream specks where the crayon skipped
  o.lipSpeck = mkL(-40, -30, 80, 60, k, g => { g.fillStyle = '#fbeee6'; g.fillRect(-40, -30, 80, 60); K.applyTooth(g, 'rough', 1); K.applyTooth(g, 'fine', 0.6, { ox: 40 }); });
  o.fore = V3([-24, -36, FORE_L + 44, 72], k, (g, sd) => paintForeSleeve(g, 610 + sd));
  o.mitt = V3([-16, -40, 92, 92], k, (g, sd) => paintMitten(g, 650 + sd));
  o.pHead3q = V3([408, 32, 240, 138], k, paintPuffHead3q);
  o.pHeadF = V3([420, 28, 160, 150], k, paintPuffHeadFront);
  o.lidL = V3([400, 408, 124, 124], k, (g, sd) => paintLid(g, sd + 1, EYE[0]));
  o.lidR = V3([556, 386, 136, 136], k, (g, sd) => paintLid(g, sd + 2, EYE[1]));
  o.blush3 = mkL(350, 450, 400, 140, k, g => paintBlush3(g, 11));
  return o;
      return o;
    };
// ---------- motion helpers ------------------------------------------------------------------
const bez = (a, b, c, d, u) => { const v = 1 - u; return [v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]]; };
const sp = (t, t0, amp, f, damp) => (t < t0 ? 0 : amp * Math.exp(-(t - t0) * damp) * Math.sin((t - t0) * f));
const spc = (t, t0, amp, f, damp) => (t < t0 ? 0 : amp * Math.exp(-(t - t0) * damp) * Math.cos((t - t0) * f));
const blinkAt = (t, t0, d = 0.2) => { const x = (t - t0) / d; if (x <= 0 || x >= 1) return 0; return x < 0.3 ? ss(0, 0.3, x) : x < 0.42 ? 1 : 1 - ss(0.42, 1, x); };
// keyed look targets with quick saccades
const keyed = (keys, t, dur = 0.09) => { let i = 0; while (i + 1 < keys.length && keys[i + 1][0] <= t) i++; const k = keys[i], p = keys[Math.max(0, i - 1)], f = ss(0, 1, (t - k[0]) / dur); return [lerp(p[1], k[1], f) + (f < 1 ? 0 : 0), lerp(p[2], k[2], f)]; };
// uniform Catmull-Rom through points, e in 0..1
const crEval = (P, e) => { const n = P.length - 1, f = clamp(e) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i, p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n, i + 2)], u2 = u * u, u3 = u2 * u; return [0, 1].map(k => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3)); };
// flap cycle -> wing slot. 8 slots per beat, always stepping through neighbours; slot 2 is the downstroke smear.
// slots: 0 up, 1 up-mid, 2 smear, 3 down-mid, 4 down, 5 down-mid, 6 mid, 7 up-mid
// flap cycle: five drawings on twos (15 drawings/s = 3 flaps/s); the body rises on the downstroke (drawings 0->1->2)
// flap cycle: four drawings in order up -> mid-down -> down -> mid-up, 4 beats/s (16 drawings/s); body rises on the downstroke
const FLAP_HZ = 4, FLAP_SEQ = [0, 1, 2, 4];
const flapPose = tt => FLAP_SEQ[((Math.floor(tt * FLAP_HZ * 4) % 4) + 4) % 4];
const flapBob = tt => { const ph = (((tt * FLAP_HZ) % 1) + 1) % 1; return -4 * (1 - Math.cos(TAU * (ph - 0.1))); };
const T_LAND = 2.3, T_GO = 12.45;
// hair: builds 5.95-6.8, holds the peak to 7.6, then swings back through two decaying oscillations, still by ~8.6
const hairGust = t => t < 7.6 ? ss(5.95, 6.8, t) : Math.exp(-(t - 7.6) * 2.4) * (0.55 + 0.45 * Math.cos(TAU * 2 * (t - 7.6)));
// drawings held on twos: a blink is half-lid, closed, half-lid
const blk = (t, t0, h, c) => (t < t0 || t >= t0 + 2 * h + c ? 0 : t < t0 + h || t >= t0 + h + c ? 0.5 : 1);
// two-bone arm: elbow on the left of the shoulder->wrist line
const ik = (S, Wp, L1, L2) => { const dx = Wp[0] - S[0], dy = Wp[1] - S[1], d = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.5), base = Math.atan2(dy, dx), a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), a1 = base - a, E = [S[0] + Math.cos(a1) * L1, S[1] + Math.sin(a1) * L1]; return [a1, Math.atan2(Wp[1] - E[1], Wp[0] - E[0]), E]; };
const CAPE_CLIP = [[352, 752], [333, 762], [286, 796], [255, 843], [233, 902], [217, 962], [201, 1021], [181, 1071], [165, 1100], [468, 1100], [468, 945], [404, 900], [404, 834], [352, 792]];
let CAPE_PATH = null;
// take-off path (film units, relative to the feet on the hat): 35 deg climb, flattening to a glide along the top
const GO_PTS = [[0, 0], [90, -56], [260, -66], [520, -60], [820, -56], [1150, -70], [1500, -100]];
let GO_TAB = null;
const goTab = () => { if (GO_TAB) return GO_TAB; const n = 400, d = [0]; let p = crEval(GO_PTS, 0); for (let i = 1; i <= n; i++) { const q = crEval(GO_PTS, i / n); d.push(d[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); p = q; } return (GO_TAB = d); };
const goAt = dist => { const d = goTab(), n = d.length - 1; let lo = 0, hi = n; if (dist >= d[n]) return crEval(GO_PTS, 1); while (hi - lo > 1) { const m = (lo + hi) >> 1; if (d[m] < dist) lo = m; else hi = m; } const e = (lo + (dist - d[lo]) / Math.max(1e-6, d[hi] - d[lo])) / n; return crEval(GO_PTS, e); };
// distance flown since push-off: 680 u/s easing to a 300 u/s glide
const goDist = tau => tau < 1.05 ? 680 * tau - 181 * tau * tau : 680 * 1.05 - 181 * 1.05 * 1.05 + 300 * (tau - 1.05);
// arrival path (film units, feet): in from the upper left, sinking under the hat line, swooping up onto the crown
const ARR_F = [PF[0] + DX, PF[1] + DY], ARR_P = [[-230, 110], [60, 230], [330, 320], [540, 270], [670, 172], ARR_F];
let ARR_TAB = null;
const arrTab = () => { if (ARR_TAB) return ARR_TAB; const n = 400, d = [0]; let p = crEval(ARR_P, 0); for (let i = 1; i <= n; i++) { const q = crEval(ARR_P, i / n); d.push(d[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); p = q; } return (ARR_TAB = d); };
const arrAt = dist => { const d = arrTab(), n = d.length - 1; let lo = 0, hi = n; if (dist >= d[n]) return crEval(ARR_P, 1); while (hi - lo > 1) { const m = (lo + hi) >> 1; if (d[m] < dist) lo = m; else hi = m; } return crEval(ARR_P, (lo + (dist - d[lo]) / Math.max(1e-6, d[hi] - d[lo])) / n); };
const gust = t => ss(5.9, 6.4, t) * (1 - ss(7.6, 8.5, t));                       // builds over 0.5 s, holds, releases
const lull = t => ss(5.35, 5.6, t) * (1 - ss(5.8, 5.95, t));                      // the air goes still just before it
const settleW = t => sp(t, 8.4, 1, 7.5, 2.6);                                      // follow-through wobble after it
const windAt = t => 0.16 - 0.13 * lull(t) + 0.1 * (noise(t * 0.8, 3.3) - 0.5) * 2 * (1 - lull(t)) + gust(t) * (0.82 + 0.22 * Math.sin(t * 7.3) + 0.25 * (noise(t * 3.1, 5.1) - 0.5));

// gust locks: root (reference px), length, width
const LOCKS = [[844, 470, 110, 2.6], [856, 540, 140, 3], [864, 598, 92, 2.2], [872, 648, 128, 2.8], [880, 688, 84, 2.2], [760, 700, 96, 2.2]];
// stray hairs: rest shape (reference px) + which way the wind bends them
const STRAYS = [
  { p: [[305, 410], [262, 394], [222, 368], [206, 346], [226, 336], [272, 348], [312, 372]], a: 22, up: 1 },
  { p: [[302, 424], [250, 410], [204, 398], [174, 386]], a: 34, up: 1 },
  { p: [[286, 480], [252, 528], [218, 580], [196, 622]], a: 30, up: 1 },
  { p: [[262, 590], [236, 640], [214, 692], [204, 728]], a: 26, up: 1 },
  { p: [[316, 676], [312, 712], [318, 748], [326, 770]], a: 16, up: 1 },
  { p: [[790, 398], [832, 380], [868, 362], [892, 352]], a: 70, up: -1 },
  { p: [[806, 448], [856, 480], [902, 530], [930, 582]], a: 80, up: -1 },
  { p: [[832, 540], [874, 596], [896, 650], [894, 724]], a: 70, up: -1 },
  { p: [[852, 630], [880, 676], [890, 722], [884, 752]], a: 60, up: -1 },
  { p: [[690, 690], [694, 722], [690, 752]], a: 40, up: -1 },
];


    // ========================================================================

    function drawGirl(g, tRaw, opts = {}) {
      if (!R) R = buildGirl(1);
      const t = ((tRaw % 15) + 15) % 15;
      const A = { boil: K.boil(t, 8) };
      const o = R, bv = A.boil % 3, bf = Math.floor(t * 5) % 3;
      const W = windAt(t), gu = gust(t);
      const showPuffin = opts.showPuffin !== false;
      const showBody = opts.showBody !== false;
      const showHat = opts.showHat !== false;
      const forceHappy = opts.eyesClosedHappy || 0;
      const forceRest = opts.eyesClosedRest || 0;
      g.save();
      if (opts.cx != null && opts.cy != null) {
        const sc = opts.scale ?? 0.667;
        g.translate(opts.cx, opts.cy);
        g.scale(sc, sc);
        g.translate(-(548 + DX), -(510 + DY));
      } else {
        g.scale(1 / 1.5, 1 / 1.5);
      }
    // ===== timing of the acting =====
    const land = t >= T_LAND, gone = t >= T_GO;
    // take-off anticipation 12.2-12.45 (crouch), push-off 12.45-12.55
    const crouch = ss(12.2, 12.4, t), push = ss(12.43, 12.5, t) * (1 - ss(12.5, 12.58, t));
    let csq = 0, dip = 0;
    // landing: contact squash in 2 frames (crown 0.88, brim 1.04), head dips 10 u, both recover with overshoot by ~2.7 s
    // contact: the crown squashes to 0.88 in one frame and holds 3 frames, springs through 1.04 and settles; her head dips 10 u over 0.2 s
    if (land) { const s = t - T_LAND;
      csq += s < 0.04 ? -0.135 * ss(0, 0.04, s) : s < 0.25 ? -0.135 : -0.135 * Math.exp(-(s - 0.25) * 4.5) * Math.cos((s - 0.25) * 13);
      dip += s < 0.2 ? 10 * Math.sin(Math.PI / 2 * s / 0.2) : 10 * Math.exp(-(s - 0.2) * 4.5) * Math.cos((s - 0.2) * 8); }
    // he presses down while crouching, then shoves off: crown dips 12 u, her head 6 u; spring-back 0.9 -> 1.06 -> 0.98 -> 1
    if (land && !gone) { csq -= 0.02 + 0.04 * crouch; dip += 2 * crouch; }
    if (gone) { const s0 = t - T_GO, inP = ss(0, 0.06, s0), s1 = Math.max(0, s0 - 0.1); csq += lerp(-0.06, -0.12, inP) * (s0 < 0.1 ? 1 : Math.exp(-s1 * 2.6) * Math.cos(s1 * 12)) * (s0 < 0.1 ? 1 : 1); dip += (s0 < 0.1 ? lerp(2, 6, inP) : 6 * Math.exp(-s1 * 4) * Math.cos(s1 * 11)); }
    const breath = Math.sin(t * TAU * 0.25);
    // shoulders: breathing at 0.25 Hz; the held breath raises them 7 u (with a 1 u tremble) 2.6-9.5 s; exhale at 9.5
    const held = ss(2.45, 2.9, t) * (1 - ss(9.35, 9.85, t));
    const sh = -7 * held + 0.8 * Math.sin(t * TAU * 2.1) * held + 2.5 * breath * (1 - 0.8 * held) + 2.5 * sp(t, 9.85, 1, 9, 4.5) + 3 * sp(t, T_LAND + 0.03, 1, 12, 6);
    const peek = ss(9.0, 9.7, t) * (1 - ss(12.0, 12.5, t)), follow = ss(12.6, 13.4, t) + sp(t, 13.4, 0.1, 9, 5);
    const still = ss(2.7, 3.0, t) * (1 - ss(5.9, 6.3, t));                                  // the freeze: only her eyes move
    const hr = -0.03 * peek + 0.07 * follow + 0.006 * Math.sin(t * 1.3) * (1 - 0.9 * still) - 0.004 * gu;      // 4 deg clockwise after the bird
    // neck pulled in during the freeze: the head rides only part of the shoulder rise
    const hx = 0.8 * Math.sin(t * 0.9) * (1 - 0.9 * still) + 10 * follow, hy = dip + (0.85 - 0.45 * held) * sh + 3 * held - 3 * peek - 7 * follow;
    const fy = -7 * peek - 4 * follow, fx = 2.5 * follow;
    const hc = Math.cos(hr), hs = Math.sin(hr);
    const headPt = p => { const x = p[0] - PIV[0], y = p[1] - PIV[1]; return [x * hc - y * hs + PIV[0] + hx + DX, x * hs + y * hc + PIV[1] + hy + DY]; };
    const csy = 1 + csq, csx = 1 - csq * 0.33, hatDy = -csq * 10;
    const feetH = [CROWN_BASE[0] + (PF[0] - CROWN_BASE[0]) * csx, CROWN_BASE[1] + (PF[1] - CROWN_BASE[1]) * csy + hatDy];
    const F = headPt(feetH);

    // ===== puffin pose (film space) =====
    let px, py, prot = hr, psx = 1, psy = 1, phead = 0, flying = false, wpose = null, tucked = false, ppx = 2.2, ppy = 0.5, plid = 0.32, pbrow = 0, pheadY = 0, pheadX = 0, hmir = false, hview = 0, feetFwd = 0, ruffOn = false, pbv = bv, wlift = 0, lookA = 0;
    if (t < T_LAND) {
      // arrival: flaps on twos along a descending arc, last downstroke, flare (25 deg, wings spread, feet forward), contact
      // in from the upper left along one arc (eased in and out), dipping ~40 u below the straight line, rising onto the hat
      // arc-length parameterised so he enters fast (~760 u/s) and brakes to nothing on the crown; he sinks from the
      // upper left to ~140 u below the hat-top and swoops back up onto it, trading speed for height
      const u = clamp(t / T_LAND), tf = T_LAND - t, D = arrTab(), Ltot = D[D.length - 1];
      const tb = Math.max(0, t - 1.7), dist = Ltot / 2.0 * (Math.min(t, 1.7) + tb - tb * tb / 1.2), pa = arrAt(dist), pb = arrAt(Math.min(Ltot, dist + 8)), blendF = ss(0.2, 1, u);
      px = pa[0] + (F[0] - ARR_F[0]) * blendF; py = pa[1] + (F[1] - ARR_F[1]) * blendF;
      const vang = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]), flare = ss(0.28, 0.1, tf), brake = ss(0.62, 0.5, tf);
      // flight drawings: 6 flaps/s, up and down drawings alternating on twos; the body rises on each downstroke
      const fk = Math.floor(t * 12), down = fk % 2 === 1;
      py += (down ? -4 : 3) * (1 - brake);
      prot = lerp(clamp(vang * 0.55, -0.3, 0.3), -0.45, flare) + (down ? 0.03 : -0.02) * (1 - brake);
      flying = true; plid = 0.15; tucked = tf > 0.28; feetFwd = 18 * flare;
      // brake (1.7-2.3): two big back-strokes, then the wings flare fully up and hold; legs drop forward for the hat
      const bk = Math.floor((t - (T_LAND - 0.6)) * 12);
      wpose = tf > 0.6 ? (down ? 2 : 0) : [0, 1, 2, 4, 0, 1, 0, 0][Math.min(7, bk)];
      // stretched long in flight (1.15 x 0.9), rounding up as he brakes and flares
      psx = lerp(1.15, 0.95, brake) - 0.04 * flare; psy = lerp(0.9, 1.0, brake) + 0.06 * flare;
      if (tf > 0.6) { psx += down ? -0.03 : 0.02; psy += down ? 0.04 : -0.02; }
    } else if (!gone) {
      [px, py] = F; const s = t - T_LAND;
      // settle: 2-frame squash on contact, pitch comes back down from the flare with a little overshoot
      // impact: three drawings squashed 1.2 x 0.8, then he springs up through 1.08 tall and settles by ~2.9 s
      const lsq = s < 0.25 ? 0.2 * ss(0, 0.04, s) : 0.2 * Math.exp(-(s - 0.25) * 5.5) * Math.cos((s - 0.25) * 15), chest = ss(5.75, 6.05, t) * (1 - ss(6.7, 7.0, t));
      psy = 1 - lsq + 0.012 * Math.sin(t * TAU / 1.9) + 0.04 * chest; psx = 1 + lsq;
      const upr = 1 - 0.55 * ss(9.0, 9.5, t) * (1 - ss(11.8, 12.1, t)) - 0.45 * ss(12.05, 12.25, t) - 0.55 * ss(11.8, 12.1, t) * ss(9.0, 9.5, t);
      prot += -0.17 * upr * ss(0, 0.3, s) - 0.44 * Math.exp(-s * 8) * Math.cos(s * 9);
      pheadY = -16 * upr; px += -6 * upr;
      feetFwd = 14 * (1 - ss(0, 0.12, s));
      // wings fold over 0.3 s: spread, mid-up, tucked, gone into the patch
      wpose = s < 0.17 ? 0 : s < 0.25 ? 4 : s < 0.33 ? 3 : null; flying = wpose != null;
      // shuffle 2.95-3.2: a dip, a little sideways hop, land
      const hop = a => Math.sin(Math.PI * clamp((t - a) / 0.16));
      psy -= 0.05 * ss(2.88, 2.95, t) * (1 - ss(2.95, 3.0, t)); py -= 5 * hop(2.97); px += 5 * ss(2.97, 3.13, t); prot += 0.05 * hop(2.97); psy -= 0.04 * sp(t, 3.13, 1, 30, 14);
      // ruffle at 3.4: draws in (3.3), puffs to 1.08 wide with the outline boiling hard (3.38-3.6), settles in 2 frames
      const rA = ss(3.28, 3.36, t) * (1 - ss(3.36, 3.4, t)), rP = ss(3.38, 3.43, t) * (1 - ss(3.66, 3.72, t));
      psx += -0.03 * rA + 0.08 * rP + 0.012 * rP * Math.sin(t * 50); psy += -0.04 * rA + 0.04 * rP - 0.035 * sp(t, 3.7, 1, 28, 12); prot += rP * 0.02 * Math.sin(t * 44);
      ruffOn = rP > 0.35; if (rP > 0.05) pbv = Math.floor(t * 16) % 3;
      // preen: anticipation (head up and back 3.78-3.9); the turn goes profile -> 3/4 -> front -> mirrored 3/4 -> mirrored
      // profile, one drawing each on twos (3.9-4.15); beak under the wing, three rocks of +-8 deg at 3 Hz (4.2-5.2);
      // the turn back through the same in-betweens (5.25-5.5); then a body ruffle 1.06 -> 1.0 with the fringe boiling
      const pa = ss(3.78, 3.88, t) * (1 - ss(3.9, 3.98, t));
      phead -= 0.14 * pa; pheadY -= 5 * pa;
      if (t >= 3.9 && t < 5.5) {
        const vi = t < 4.15 ? Math.floor((t - 3.9) / 0.0834) : t < 5.25 ? 3 : 2 - Math.floor((t - 5.25) / 0.0834);
        hview = vi === 1 ? 2 : vi === 3 ? 0 : 1; hmir = vi >= 2;
        const sw = ss(3.9, 4.15, t) * (1 - ss(5.25, 5.5, t)), dn = ss(4.1, 4.3, t) * (1 - ss(5.12, 5.3, t)), env = ss(4.2, 4.3, t) * (1 - ss(5.1, 5.2, t));
        pheadX = 46 * sw; pheadY = -16 * upr + 12 * dn; plid = 0.75 * dn + 0.32 * (1 - dn);
        phead = 0.3 * dn + 0.14 * Math.sin(TAU * 3 * (t - 4.2)) * env; prot += 0.06 * dn;
        // the near wing lifts off the back (drawn over the beak, so the beak is under it) and rocks with the preen
        wlift = ss(4.12, 4.26, t) * (1 - ss(5.02, 5.16, t)) + sp(t, 4.26, 0.25, 15, 7) * (t < 5.0 ? 1 : 0) + 0.12 * Math.sin(TAU * 3 * (t - 4.2) + 0.5) * env;
      }
      if (t >= 5.5) phead += -0.12 * Math.exp(-(t - 5.5) * 9) * Math.cos((t - 5.5) * 22);
      { const rq = ss(5.47, 5.52, t) * (1 - ss(5.52, 5.8, t)); psx += 0.06 * rq; psy += 0.035 * rq; if (rq > 0.02) { ruffOn = rq > 0.3; pbv = Math.floor(t * 16) % 3; } }
      // side-eye at 5.3: a flick away (5.2), then the pupil slides to her under a heavy lid and holds into the gust
      const se = ss(5.85, 6.0, t) * (1 - ss(6.95, 7.25, t)), seA = ss(5.76, 5.82, t) * (1 - ss(5.85, 5.91, t));
      if (!hmir && hview === 0) { ppx = 2.2 + 1.6 * seA - 5.2 * se; ppy = 0.5 + 2 * se; plid = 0.32 + 0.26 * ss(5.9, 6.1, t) * (1 - ss(7.0, 7.3, t)) - 0.08 * seA; phead += 0.09 * se + 0.015 * sp(t, 6.0, 1, 16, 9); pbrow -= 2 * se; }
      plid = Math.max(plid, 0.32 + 0.34 * gu); pbrow -= 0.9 * gu;                          // squint into the gust
      // gust: leans 14 deg into the wind (to the left), crown feathers flick
      prot += -0.21 * gu * (1 + 0.1 * Math.sin(t * 9)) + sp(t, 8.9, 0.07, 8, 3); px += -6 * gu;
      const look = ss(9.15, 9.75, t) * (1 - ss(11.7, 12.15, t));
      // he cranes his neck: only the head turns down (27 deg about the collar, dropping 10 u) with a small overshoot;
      // the body stays nearly level and follows 0.15 s later by 2 deg
      lookA = 0.47 * look + sp(t, 9.75, 0.07, 13, 6) * (t < 11.7 ? 1 : 0); pheadY += 10 * look; pheadX += 4 * look; prot += 0.035 * ss(9.3, 9.9, t) * (1 - ss(11.8, 12.2, t)); px += look * 5; ppx = lerp(ppx, 1.0, look); ppy = lerp(ppy, 2.6, look); pbrow += look * 0.6;
      { const pl = ss(10.22, 10.37, t) * (1 - ss(10.62, 10.82, t)); plid = lerp(plid, 1, pl); }      // he answers her slow blink: down 0.15 s, hold 0.25 s, up 0.2 s
      // crouch: squash to 0.85, tail tips down, head pulls in; wings come out and rise to the top of the stroke
      prot -= crouch * 0.16; psy -= crouch * 0.15; psx += crouch * 0.08; pheadY += 7 * crouch; phead += crouch * 0.05; py += 4 * crouch;
      // push-off frames: stretch to 1.15 before leaving
      psy += push * 0.3; psx -= push * 0.1; prot -= push * 0.2;
      if (t > 12.22) { flying = true; wpose = t < 12.3 ? 3 : t < 12.37 ? 4 : 0; }
    } else {
      // away on a 35 deg climb that flattens into a glide; 680 u/s slowing to 300 u/s; flaps on twos, shrinks with distance
      const tau = t - T_GO, d = goDist(tau), c = goAt(d), c2 = goAt(d + 6), F0 = [PF[0] + DX, PF[1] + DY], blend = 1 - ss(0, 0.12, tau);
      px = F0[0] + c[0] + (F[0] - F0[0]) * blend; py = F0[1] + c[1] + (F[1] - F0[1]) * blend + flapBob(tau + 0.1) * ss(0.05, 0.2, tau);
      const pang = Math.atan2(c2[1] - c[1], c2[0] - c[0]);
      prot = clamp(pang * 0.7, -0.45, 0.14) + 0.04 * Math.sin((tau + 0.1) * TAU * FLAP_HZ) * ss(0.1, 0.3, tau);
      const sc = lerp(1, 0.6, ss(0, 0.9, tau)), st = 0.15 * (1 - ss(0.05, 0.16, tau)) + spc(t, T_GO + 0.16, -0.04, 18, 9);
      psy = sc * (1 + st); psx = sc * (1 - st * 0.6);
      flying = true; wpose = tau < 0.05 ? 1 : tau < 0.1 ? 2 : flapPose(tau + 0.1); tucked = tau > 0.1; plid = 0.2;
    }

    // ===== the girl =====
    g.save(); g.translate(DX, DY);
    if (showBody) {
    // body (breathing)
    const bodyS = 1 + 0.006 * (1 + breath) * (1 - 0.65 * held) + 0.004 * sp(t, 9.85, 1, 6, 3);
    g.save(); g.translate(548, 1090 + sh); g.scale(1, bodyS); g.translate(-548, -1090);
    { const L = o.body[bv], kk = L.c.width / L.w, kx = 0.05 * hairGust(t - 0.1) * (1 + 0.25 * Math.sin(t * 6.3));
      if (Math.abs(kx) < 0.001) put(g, L);
      else { g.drawImage(L.c, 0, 0, L.c.width, (901 - L.y) * kk, L.x, L.y, L.w, 901 - L.y);
        g.save(); g.transform(1, 0, kx, 1, -kx * 900, 0); g.drawImage(L.c, 0, (900 - L.y) * kk, L.c.width, (L.y + L.h - 900) * kk, L.x, 900, L.w, L.y + L.h - 900); g.restore(); } }
    g.restore();
    } // end showBody
    // head group helper
    const headT = () => { g.translate(PIV[0] + hx, PIV[1] + hy); g.rotate(hr); g.translate(-PIV[0], -PIV[1]); };
    // hair back: follows with a lag, skewed by wind
    g.save(); headT();
    // the mass streams right in horizontal slices (more at the hem), left locks lift, right side trails out
    const stl = settleW(t), shearA = 34 * (W - 0.16 - 0.8 * gu) + 10 * stl, ky = 0.03 * gu + 0.006 * stl;
    g.translate(548, 600); g.transform(1, ky, 0, 1 + sp(t, T_LAND + 0.06, 0.012, 12, 4), 0, 0); g.translate(-548, -600);
    { const L = o.hairB[bf], kk = L.c.width / L.w, SH = 8, lag = sp(t, T_LAND + 0.17, 6, 12, 5);
      // gust: each band of hair lags the one above by 0.08 s; the left side is pressed in, the right side streams out
      // (up to ~28 u at the tips) and stretches, so the bob is combed to the right rather than slid
      const XS = [L.x, 420, 640, L.x + L.w];
      for (let y = L.y; y < L.y + L.h; y += SH) { const f = clamp((y + SH / 2 - 420) / 280), fe = Math.pow(f, 1.3), gl = hairGust(t - 0.08 * Math.floor(f * 6)), fl = gl * 4 * Math.sin(t * 9 - y * 0.035) * f, h = Math.min(SH + 1, L.y + L.h - y);
        const dL = shearA * fe + 8 * gl * fe + 0.5 * fl, dR = shearA * fe + 44 * gl * fe + fl, sy = (y - L.y) * kk, yy = y + lag * f, tip = -0.07 * gl * fe;
        if (dR - dL < 0.5) { g.drawImage(L.c, 0, sy, L.c.width, h * kk, L.x + dL, yy, L.w, h); continue; }
        for (let j = 0; j < 3; j++) { const xa = XS[j], xb = XS[j + 1], da = lerp(dL, dR, clamp((xa - 400) / 400)), db = lerp(dL, dR, clamp((xb - 400) / 400));
          if (j === 2 && Math.abs(tip) > 0.002) { g.save(); g.transform(1, tip, 0, 1, 0, -tip * (xa + da)); }
          g.drawImage(L.c, (xa - L.x) * kk, sy, (xb - xa) * kk, h * kk, xa + da, yy, xb - xa + db - da + 0.4, h);
          if (j === 2 && Math.abs(tip) > 0.002) g.restore(); } } }
    g.restore();
    // stray hairs (live)
    g.save(); headT();
    for (let i = 0; i < STRAYS.length; i++) {
      const s = STRAYS[i], n = s.p.length, pts = [];
      for (let j = 0; j < n; j++) { const f = Math.pow(j / (n - 1), 1.4), fl = Math.sin(t * (7 + i) + j * 0.9 + i) * (1.5 + 5 * gu) * f, a = s.a * (W - 0.16) * f;
        pts.push([s.p[j][0] + a + fl * 0.5 + 2 * Math.sin(t * 1.7 + i) * f, s.p[j][1] - (s.up > 0 ? a * 0.35 : a * 0.25) + fl]); }
      K.line(g, PR.splinePts(pts, false, 5), { w: 1.25, color: '#17171d', seed: A.boil * 3 + i, wob: 0.8, tremor: 0.3, taper: [0.6, 1, 0.15], pn: 0.4, step: 5 });
    }
    // locks pulled out of the mass by the gust: wax-crayon lines streaming right, redrawn at 8/s
    for (let i = 0; i < LOCKS.length; i++) { const [rx, ry, Lk, wk] = LOCKS[i], gl = hairGust(t - 0.06 * i); if (gl < 0.06) continue;
      const fe = Math.pow(clamp((ry - 420) / 280), 1.3), bx = rx + 40 * gl * fe, pts = [];
      for (let j = 0; j < 6; j++) { const f = j / 5, wv = Math.sin(t * 13 - j * 1.2 + i * 2) * 7 * f * gl;
        pts.push([bx + f * Lk * gl, ry - 14 * f * gl * fe + wv + 10 * f * f * (1 - gl)]); }
      K.line(g, PR.splinePts(pts, false, 5), { w: wk, color: '#111318', seed: A.boil * 5 + i * 3, wob: 0.9, tremor: 0.35, taper: [0.9, 1, 0.1], pn: 0.4, step: 5 }); }
    g.restore();
    // neck, then collars + binoculars (the body's front)
    if (showBody) {
    g.save(); g.translate(0, sh);
    put(g, o.neck[bv]);
    const bsw = 0.025 * Math.sin(t * 2.2) * 0.4 + gu * (0.05 + 0.04 * Math.sin(t * 5.5)) + sp(t, T_LAND + 0.05, 0.05, 8, 2.5) + sp(t, T_GO, -0.04, 8, 2.5);
    // binocular straps
    const bp = (x, y) => { const c = Math.cos(bsw), s = Math.sin(bsw); return [548 + (x - 548) * c - (y - 772) * s, 772 + (x - 548) * s + (y - 772) * c]; };
    K.line(g, [[512, 772], bp(497, 850), bp(490, 922)], { w: 1.6, color: C.ink, seed: A.boil, wob: 0.5, taper: [0.8, 1, 0.8] });
    K.line(g, [[584, 772], bp(598, 850), bp(605, 915)], { w: 1.6, color: C.ink, seed: A.boil + 1, wob: 0.5, taper: [0.8, 1, 0.8] });
    g.save(); g.translate(548, 772); g.rotate(bsw); g.translate(-548, -772); put(g, o.binos[bv]); g.restore();
    const flB = gu * (0.07 + 0.035 * Math.sin(t * 13)) + 0.006 * Math.sin(t * 2.3), flT = gu * (0.06 + 0.04 * Math.sin(t * 11 + 1)) + 0.006 * Math.sin(t * 2.1 + 1);
    g.save(); g.translate(400, 704); g.rotate(-flB); g.scale(1, 1 - flB * 0.9); g.translate(-400, -704); put(g, o.colB[bv]); g.restore();
    g.save(); g.translate(650, 702); g.rotate(-flT * 0.8); g.scale(1, 1 - flT * 0.8); g.translate(-650, -702); put(g, o.colT[bv]); g.restore();

    g.restore();
    } // end showBody front
    // the head
    g.save(); headT();
    put(g, o.ears[bf]);
    const ring = (L, x, y, ph) => { const a = 0.05 * Math.sin(t * 2.7 + ph) + W * 0.25 + sp(t, T_LAND + 0.04, 0.32, 9, 2.6) + sp(t, T_GO, -0.22, 9, 2.6) + gu * 0.08 * Math.sin(t * 8 + ph) - hr * 2; g.save(); g.translate(x, y); g.rotate(-a); g.translate(-x, -y); put(g, L); g.restore(); };
    ring(o.ringL[bf], 341, 562, 0); ring(o.ringR[bf], 750, 546, 1.3);
    put(g, o.face[bf]);
    // blush: a flush at the landing, warming with the smile (cheeks lift 3 u), deepening through the shared gaze
    const smK = ss(6.5, 9.0, t), bl2 = Math.min(0.75, 0.25 * ss(2.4, 3.2, t) * (1 - ss(6, 7, t)) + 0.45 * ss(6.8, 9.5, t) + 0.3 * ss(9.5, 11.5, t)), bl3 = 0.75 * ss(9.5, 11.5, t) * (1 - 0.3 * ss(13, 14.5, t));
    g.save(); g.translate(0, -3 * smK - 1.5 * ss(9.5, 11.5, t));
    if (bl2 > 0.01) put(g, o.blush2, bl2);
    if (bl3 > 0.01) put(g, o.blush3, bl3);
    g.restore();
    // features (shift together for the peek)
    g.save(); g.translate(fx, fy);
    put(g, o.nose[bf]);
    // gaze
    let look;
    const eyeFilm = [EYE[0].x + 80 + DX, EYE[0].y + DY - 10];
    // where the bird is at time tt (film units, its body centre), and the unit look vector from between her eyes to it
    const puffAt = tt => { if (tt < T_GO) return [px, py - 55]; const tau = tt - T_GO, c = goAt(goDist(tau)), sc = lerp(1, 0.6, ss(0, 0.9, tau)); return [PF[0] + DX + c[0], PF[1] + DY + c[1] - 55 * sc]; };
    const track = tt => { const ec = headPt([(EYE[0].x + EYE[1].x) / 2, (EYE[0].y + EYE[1].y) / 2]), b = puffAt(tt), dx = b[0] - ec[0], dy = b[1] - ec[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l - 0.2, m = Math.hypot(ux, uy) || 1; return [ux / m, uy / m]; };
    {
      look = keyed([[0, -0.3, 0.06], [0.78, -0.46, -0.16], [1.06, -0.3, 0.02], [1.42, -0.42, -0.24], [1.74, -0.2, -0.1], [1.98, -0.08, -0.32], [T_LAND, 0.05, -1], [3.3, -0.08, 0.12], [4.02, 0.3, -0.95], [4.75, 0.12, 0.1], [5.45, -0.2, -0.98], [5.95, -0.45, -0.92], [6.25, 0.22, -0.98], [7.0, 0.45, -0.88], [7.8, 0.05, -1], [8.6, -0.25, -0.97], [9.2, 0.04, -1]], t, 0.1);
      const jit = (noise(t * 2.5, 17) - 0.5) * 0.08; look[0] += jit;
      // shared gaze: every 0.8 s the pupils step ~4 u toward him and back (saccades, never a frozen stare)
      if (t > 9.7 && t < 12.4) { const k = Math.floor((t - 9.7) / 0.8), f = ss(0, 0.06, t - 9.7 - k * 0.8), d = j => j < 0 ? [0, 0] : [0.1 * (noise(j * 1.7, 23) - 0.5) * 2, j % 2 ? -0.17 : 0.06], a0 = d(k - 1), a1 = d(k);
        look[0] += lerp(a0[0], a1[0], f); look[1] += lerp(a0[1], a1[1], f) + 0.5 * ss(10.08, 10.22, t) * (1 - ss(10.68, 10.85, t)); }
      // take-off: the pupils chase the bird (0.15 s behind it), with small darts every 0.7 s
      if (t > 12.3) { const tr = track(t - 0.15), w = ss(12.3, 12.5, t), k = Math.floor(t / 0.7), f = ss(0, 0.05, t - k * 0.7), dj = j => [(noise(j * 2.3, 31) - 0.5) * 0.17, (noise(j * 2.3, 37) - 0.5) * 0.17], q0 = dj(k - 1), q1 = dj(k);
        look = [lerp(look[0], tr[0] + lerp(q0[0], q1[0], f), w), lerp(look[1], tr[1] + lerp(q0[1], q1[1], f), w)]; }
    }
    if (opts.lookX != null || opts.lookY != null) {
      look = [clamp((opts.lookX || 0) / 12, -0.85, 0.85), clamp((opts.lookY || 0) / 12, -0.85, 0.85)];
    }
    const wide = ss(T_LAND, T_LAND + 0.05, t) * (1 - 0.75 * ss(T_LAND + 0.5, T_LAND + 1.3, t));
    // blinks are drawings on twos: half lid, closed, half lid; the slow one at 10.2 holds each for two frames at 12 fps
    const blink = Math.max(blk(t, 0.7, 0.067, 0.083), blk(t, 5.3, 0.067, 0.083), blk(t, 7.45, 0.084, 0.084), blk(t, 10.2, 0.167, 0.167), blk(t, 11.3, 0.067, 0.083), blk(t, 14.08, 0.067, 0.1));
    for (let e = 0; e < 2; e++) {
      const E = EYE[e]; g.save(); g.translate(E.x, E.y); g.scale(1 + 0.04 * wide, 1 + 0.1 * wide); g.translate(-E.x, -E.y); put(g, (e ? o.eyeR : o.eyeL)[bf]);
      const mx = 24, my = 21; let lx = look[0], ly = look[1]; const ln = Math.hypot(lx, ly); if (ln > 1) { lx /= ln; ly /= ln; }
      const pxe = E.x + lx * mx + (e ? -1 : 1) * 0.8, pye = E.y + ly * my;
      const P = (e ? o.pupR : o.pupL)[bf]; g.drawImage(P.c, pxe - 22, pye - 22, P.w, P.h);
      // lid for blinks + a hint of a worried upper lid
      const b = (forceRest > 0.5 || forceHappy > 0.5) ? 1.0 : blink;
      if (b > 0.01) {
        const top = E.y - E.ry - 12, ly2 = E.y - E.ry - 4 + b * E.ry * 2.3;
        // the lid is a painted skin sprite, clipped to the eye and (half-closed) to the lid's curve
        g.save(); g.clip(o.eyeQ[e][bf]);
        if (b <= 0.6) { const lp = new Path2D(); lp.moveTo(E.x - E.rx - 8, top); lp.lineTo(E.x + E.rx + 8, top); lp.lineTo(E.x + E.rx + 8, ly2 - 4); lp.quadraticCurveTo(E.x, ly2 + 8 * (1 - b), E.x - E.rx - 8, ly2 - 4); lp.closePath(); g.clip(lp); }
        put(g, (e ? o.lidR : o.lidL)[bf]);
        g.restore();
        if (b > 0.6) {
          const cy = E.y + 2;
          if (forceHappy > 0.5) {
            K.line(g, [[E.x - E.rx + 6, cy + 8], [E.x - E.rx * 0.35, cy - 10], [E.x + E.rx * 0.35, cy - 10], [E.x + E.rx - 6, cy + 8]], { w: 3.4, color: C.ink, seed: A.boil + e * 5, wob: 0.5, taper: [0.3, 1, 0.3] });
          } else {
            K.line(g, [[E.x - E.rx + 4, cy - 5], [E.x - E.rx * 0.4, cy + 3], [E.x + E.rx * 0.4, cy + 3], [E.x + E.rx - 4, cy - 5]], { w: 3, color: C.ink, seed: A.boil + e * 5, wob: 0.5, taper: [0.3, 1, 0.3] });
          }
        }
        else if (b > 0.25) { K.line(g, [[E.x - E.rx + 2, ly2 - 4], [E.x, ly2 + 5 * (1 - b)], [E.x + E.rx - 2, ly2 - 4]], { w: 2.8, color: C.ink, seed: A.boil + e * 5, wob: 0.6, taper: [0.3, 1, 0.3] }); }
      }
      g.restore();
    }
    // brows: worry raises the inner ends, wonder lifts them all
    const worry = clamp(0.35 + 0.65 * ss(T_LAND + 0.25, T_LAND + 0.6, t) - 0.45 * ss(7.2, 9, t) - 0.25 * ss(12.2, 12.8, t));
    const raise = 0.75 * ss(T_LAND, T_LAND + 0.05, t) * (1 - ss(T_LAND + 0.6, T_LAND + 1.3, t)) + 0.45 * peek + 1.0 * ss(12.5, 12.9, t);
    const brL = [[424, 404], [446, 395], [468, 394], [488, 400]].map((p, i) => [p[0], p[1] - raise * 8 - worry * [0, 1, 3, 7][i] + worry * 2]);
    const hike = ss(2.7, 3.05, t) * (1 - ss(6.4, 7.6, t));
    const brR = [[588, 384], [604, 374], [632, 376], [660, 384]].map((p, i) => [p[0] + [3, 0, 0, 0][i] * hike, p[1] - raise * 8 - worry * [7, 3, 1, 0][i] + worry * 2 - hike * [13, 11, 7, 5][i]]);
    K.line(g, PR.splinePts(brL, false, 5), { w: 7.5, color: C.ink, seed: Math.floor(t * 5), wob: 0.7, taper: [0.55, 1, 0.3], pn: 0.25 });
    K.line(g, PR.splinePts(brR, false, 5), { w: 7.5, color: C.ink, seed: Math.floor(t * 5) + 3, wob: 0.7, taper: [0.3, 1, 0.55], pn: 0.25 });
    if (worry > 0.2) K.line(g, PR.splinePts([[583, 360 - raise * 6 - 4 * hike], [575, 372 - raise * 6 - 3 * hike], [580, 388 - raise * 6 - 2 * hike]], false, 4), { w: 2 + 0.6 * hike, color: C.ink, alpha: clamp((worry - 0.2) * 1.6), seed: Math.floor(t * 5) + 9, wob: 0.4, taper: [0.2, 1, 0.3] });
    if (hike > 0.5) K.line(g, PR.splinePts([[594, 352], [588, 362], [591, 372]], false, 4), { w: 1.5, color: C.ink, alpha: 0.85, seed: Math.floor(t * 5) + 12, wob: 0.4, taper: [0.2, 1, 0.3] });
    // mouth
    const gasp = ss(T_LAND + 0.03, T_LAND + 0.1, t) * (1 - ss(T_LAND + 0.6, T_LAND + 1.0, t)), wonder = ss(12.38, 12.5, t), spring = sp(t, T_GO, 1, 9, 4) > 0 ? Math.max(0, sp(t, T_GO, 0.35, 9, 4)) : 0;
    const open = Math.max(gasp * 0.4, wonder * (0.72 + 0.06 * Math.sin(t * 3) + spring));
    // the smile wins slowly: corners widen 0 -> 9 u each and turn up 4.5 u over 6.5-9 s, a touch more as they hold the gaze
    const smile = opts.smileAmt != null ? clamp(opts.smileAmt, 0, 1.1) : Math.max(0, smK + 0.15 * ss(9.5, 11, t) - 0.9 * wonder - 0.35 * ss(12.5, 13, t)), purse = opts.smileAmt != null ? 0 : ss(T_LAND + 0.8, T_LAND + 1.2, t) * (1 - ss(6.3, 7.6, t));
    const mcx = 546, mcy = 553, mw = 20.5 * (1 - 0.42 * purse) * (1 - 0.3 * open) + 9 * smile, sm = smile * 4.5;
    const ms = Math.floor(t * 5);
    if (open > 0.12) {
      const rx = 4.5 + open * 3, ry = 4 + open * 6.5, oy = mcy + open * 4;
      const pts = blobPts(mcx, oy, rx, ry, ms, 0.08, 14);
      const mp = PR.poly(K.hand(pts, { wob: 0.5, seed: ms, closed: true, step: 3 })); g.fillStyle = '#8e2a33'; g.fill(mp);
      g.save(); g.clip(mp); g.drawImage(o.lipTex.c, mcx - 40 + (ms % 3) * 3, oy - 30, 80, 60); g.restore();
      K.line(g, pts, { closed: true, w: 2.6, color: '#c8414b', seed: ms + 1, wob: 0.4, taper: [1, 1, 1], step: 3 });
      K.dot(g, mcx + 1, oy + ry * 0.45, rx * 0.45, { color: '#e98a8a', seed: ms + 2, alpha: 0.8 });
    } else {
      // two lobes (ref1a): an upper lip with a cupid's-bow dip, a fuller lower lip, a dark parting between them
      const L0 = [mcx - mw, mcy - sm], R0 = [mcx + mw, mcy - sm], q = mw / 17;
      const part = [L0, [mcx - 9 * q, mcy + 0.3 + sm * 0.2], [mcx, mcy + 0.9 + sm * 0.4], [mcx + 9 * q, mcy + 0.3 + sm * 0.2], R0];
      const up = [L0, [mcx - 10 * q, mcy - 3.8], [mcx - 4.5 * q, mcy - 5.6], [mcx - 0.5, mcy - 3.4], [mcx + 4 * q, mcy - 5.8], [mcx + 10 * q, mcy - 4], R0];
      const lo = [R0, [mcx + 10 * q, mcy + 4.4 + sm * 0.4], [mcx, mcy + 6.8 + sm * 0.5], [mcx - 10 * q, mcy + 4.2 + sm * 0.4], L0];
      const hp = (pts, sd2) => PR.poly(K.hand(PR.splinePts(pts, true, 3), { wob: 0.45, tremor: 0.25, seed: sd2, closed: true, step: 2.5 }));
      const pU = hp(up.concat(part.slice(1, -1).reverse()), ms), pL = hp(part.concat(lo.slice(1, -1)), ms + 7);
      g.fillStyle = '#d9455a'; g.fill(pU); g.fillStyle = '#df5466'; g.fill(pL);
      const all = new Path2D(); all.addPath(pU); all.addPath(pL);
      g.save(); g.clip(all); g.drawImage(o.lipTex.c, mcx - 40 + (ms % 3) * 3, mcy - 30, 80, 60);
      K.line(g, [[mcx - 7 * q, mcy + 3.4], [mcx + 1, mcy + 4.4], [mcx + 7 * q, mcy + 3.2]], { w: 1.8, color: '#f19a9e', alpha: 0.75, seed: ms + 3, wob: 0.3, taper: [0.3, 1, 0.3] });
      g.globalAlpha = 0.5; g.drawImage(o.lipSpeck.c, mcx - 40 - (ms % 3) * 4, mcy - 30, 80, 60); g.globalAlpha = 1; g.restore();
      // a crayon edge that misses the paint a little, then the parting stroke
      K.line(g, PR.splinePts(up.concat(lo.slice(1)), true, 3), { closed: true, w: 0.9, color: '#b5304a', alpha: 0.5, seed: ms + 4, wob: 0.6, tremor: 0.3, taper: [0.6, 1, 0.6], step: 3, over: 4 });
      K.line(g, PR.splinePts(part, false, 4), { w: 1.5, color: '#8a2030', seed: ms + 2, wob: 0.3, taper: [0.25, 1, 0.25] });
    }
    g.restore(); // features
    put(g, o.hairF[bf]);
    if (!showHat && o.hairTop) put(g, o.hairTop[bf]);
    const touch = ss(13.5, 13.6, t) + 0.4 * ss(14.0, 14.1, t) * (1 - ss(14.1, 14.35, t));     // her fingers press the brim edge down
    // hat: crown squash about its base, brim flutter
    if (showHat) {
    g.save(); g.translate(0, hatDy);
    g.save(); g.translate(CROWN_BASE[0], CROWN_BASE[1]); g.scale(csx, csy); g.translate(-CROWN_BASE[0], -CROWN_BASE[1]); put(g, o.crown[bf]); g.restore();
    const bshy = gu * 0.03 * Math.sin(t * 15) + 0.004 * Math.sin(t * 2.6) + csq * 0.05, bsy = 1 + csq * 0.12 + gu * 0.025 * Math.sin(t * 17 + 1);
    g.translate(548, 350); g.transform(1, bshy, 0, bsy, 0, 0); g.scale(1 - csq * 0.33, 1); g.translate(-548, -350);
    // brim: travelling ripple on the right edge in the wind, edges flap down on the landing
    const rip = t < 6.2 ? 0 : t < 7.6 ? ss(6.2, 6.8, t) : Math.exp(-(t - 7.6) * 3.2);
    { const L = o.brim[bf], kk = L.c.width / L.w, CW = 24, fd = sp(t, T_LAND + 0.02, 8, 14, 5) + sp(t, T_GO + 0.08, -5, 13, 5);
      for (let x = L.x; x < L.x + L.w; x += CW) { const xc = x + CW / 2, eR = clamp((xc - 600) / 232), eL = clamp((470 - xc) / 200), wv = Math.sin(TAU * 3 * t - xc * 0.03);
        const fl = 6.5 * rip * Math.pow(eR, 0.9) * Math.sin(TAU * (t - 6.2) / 0.35 - (xc - 600) * 0.03);
        const dy = -7 * rip * Math.pow(eR, 1.3) + 2.2 * rip * eL * Math.sin(TAU * 3 * t - xc * 0.03) + fl + stl * 3 * eR + fd * Math.pow(Math.abs(xc - 548) / 284, 1.5) - 5 * touch * Math.pow(eL, 0.7), w = Math.min(CW + 1, L.x + L.w - x);
        g.drawImage(L.c, (x - L.x) * kk, 0, w * kk, L.c.height, x, L.y + dy, w, L.h); } }
    g.restore();
    } // end showHat
    g.restore(); // head
    // ===== her hand to the hat (13.0-15): the arm comes out from under the cape's left edge on an arc (elbow low, then out),
    // lands its mitten on the brim's front edge with a 6 u overshoot, presses 2 u and settles, and stays to the end =====
    if (showBody && showHat && t > 13.0) {
      const hp = p => { const x = p[0] - PIV[0], y = p[1] - PIV[1]; return [x * hc - y * hs + PIV[0] + hx, x * hs + y * hc + PIV[1] + hy]; };
      // anticipation 13.0-13.16 (the hand sinks 8 u under the cape, the shoulder drops), the raise 13.12-13.56 on an
      // arc that swings out past the hair and in to the brim's curled left end, a 6 u overshoot, settle by 13.8
      const antic = ss(13.0, 13.08, t) * (1 - ss(13.1, 13.18, t)), e = ss(13.12, 13.56, t);
      const WB = hp([262, 506 - 2 * touch]), W0 = [312, 905 + sh], C1 = [306, 745 + sh], C2 = [206, 640];
      const W = bez(W0, C1, C2, WB, e), dU = PR.v.norm([WB[0] - C2[0], WB[1] - C2[1]]);
      const ov = 6 * Math.sin(Math.PI * clamp((t - 13.5) / 0.3)) * (t < 13.65 ? 1 : 0.6) + 0.8 * Math.sin(t * 2.3) * ss(13.9, 14.3, t);
      W[0] += dU[0] * ov; W[1] += dU[1] * ov + 8 * antic;
      const a = lerp(86, 82, e) * D2R, E = [W[0] + Math.cos(a) * FORE_L, W[1] + Math.sin(a) * FORE_L], armA = a + Math.PI;
      // the hand trails the raise (bent back to the outside), whips over at contact and springs to rest on the brim
      const drag = -0.55 * ss(13.14, 13.3, t) * (1 - ss(13.44, 13.56, t)), handA = armA - 0.2 + drag + sp(t, 13.54, 0.22, 17, 6) - 0.06 * touch;
      g.save(); g.translate(W[0], W[1]); g.rotate(handA); put(g, o.mitt[bv]); g.restore();
      g.save(); g.translate(E[0], E[1]); g.rotate(armA); g.translate(-1, 0); put(g, o.fore[bv]); g.restore();
      // the cape's left panel lifts on a soft hinge at the collar as the arm comes out from under it: horizontal strips
      // of the cape left of the strap, displaced up/out by `lift` (fading to nothing over 60 u toward the strap)
      const lift = 3 * antic + 34 * ss(13.08, 13.44, t) + 6 * sp(t, 13.44, 1, 14, 6);
      const L = o.body[bv], kk = L.c.width / L.w;
      g.save(); g.translate(548, 1090 + sh); g.scale(1, bodyS); g.translate(-548, -1090);
      for (let y = 742; y < 1100; y += 6) {
        const h = Math.min(6.6, 1100 - y), xs = 352 + (y - 742) * 0.2235, xm = xs - 60, fall = 1 - 0.5 * clamp((y - 780) / 320), dyF = -lift * fall, dxF = -0.3 * lift * fall, sy = (y - L.y) * kk;
        g.drawImage(L.c, (150 - L.x) * kk, sy, (xm - 150) * kk, h * kk, 150 + dxF, y + dyF, xm - 150 + 0.5, h);
        g.save(); g.transform(1 - dxF / 60, -dyF / 60, 0, 1, dxF * xs / 60, dyF * xs / 60); g.drawImage(L.c, (xm - L.x) * kk, sy, 60 * kk, h * kk, xm, y, 60, h); g.restore();
      }
      g.restore();
    }
    g.restore(); // girl space

    // ===== the puffin =====
    if (showPuffin && showHat) {
    g.save(); g.translate(px, py); g.rotate(prot); g.scale(psx, psy); g.translate(-PF[0], -PF[1]);
    const drawW = (slot, rx, ry, sc, dr) => { if (slot == null) return; g.save(); g.translate(rx, ry); g.rotate(dr); g.scale(sc, sc); put(g, o.fw[slot][pbv]); g.restore(); };
    if (flying) drawW(wpose, 484, 104, 1.08, -0.18);
    g.save(); g.translate(feetFwd, 0); put(g, (tucked ? o.pFeetT : o.pFeet)[pbv]); g.restore();
    put(g, o.pBody[pbv]);
    if (!flying && (ruffOn || (t > 6.2 && t < 6.6))) put(g, o.ruff[Math.floor(t * (ruffOn ? 16 : 8)) % 2]);
    g.save(); if (lookA) { g.translate(548, 146); g.rotate(lookA); g.translate(-548, -146); } g.translate(500 + pheadX, 152 + pheadY); if (hmir) g.scale(-1, 1); g.rotate(phead); g.translate(-500, -152);
    put(g, (hview === 2 ? o.pHeadF : hview === 1 ? o.pHead3q : o.pHead)[pbv]);
    // eye: pupil, grumpy half lid, brow (painted into the front-view drawing; shifted for the 3/4 one)
    if (hview !== 2) { g.save(); if (hview === 1) g.translate(-7, 0);
      K.dot(g, 520 + ppx, 110 + ppy, 6.2, { color: C.pupil, seed: A.boil });
      const lidY = 101 + plid * 17;
      g.fillStyle = C.pW; g.beginPath(); g.moveTo(507, 96); g.lineTo(533, 96); g.lineTo(533, lidY + 1); g.quadraticCurveTo(520, lidY + (plid > 0.8 ? 3 : -1), 507, lidY + 2); g.closePath(); g.fill();
      K.line(g, [[508, lidY + 2], [520, lidY + (plid > 0.8 ? 3 : 0)], [532, lidY + 1]], { w: 2.4, color: C.pB, seed: A.boil + 2, wob: 0.3, taper: [0.4, 1, 0.6] });
      K.line(g, [[499, 95 - pbrow * 2], [518, 99 - pbrow * 1], [539, 105 - pbrow * 0.5]], { w: 3.4, color: C.pB, seed: A.boil + 4, wob: 0.4, taper: [0.4, 1, 0.5] });
      g.restore(); }
    // head tufts whip in the wind; in the gust they are pressed flat back along the crown
    const tw = (W - 0.16) * 1.0 + 0.3 * flying;
    for (let i = 0; i < 3; i++) { const bx = [476, 492, 507][i] + (hview === 2 ? 14 : 0), by = [50, 47, 46][i], f = Math.sin(t * 9 + i * 1.7) * (2 + 4 * gu + 3 * flying);
      K.line(g, PR.splinePts([[bx, by], [bx - 5 + i * 3 + tw * 10 + 6 * gu, by - 16 + tw * 4 + 9 * gu], [bx + 4 + i * 8 + tw * 26 + f + 12 * gu, by - 30 + tw * 10 - i * 2 + 16 * gu]], false, 5), { w: 1.7, color: C.pB, seed: A.boil + i * 11, wob: 0.4, taper: [0.9, 1, 0.1] }); }
    g.restore();
    if (flying) drawW(wpose, 448, 128, 1.28, 0);
    if (wlift > 0.12) drawW(3, 458, 146, 0.85, -0.12 + 0.28 * wlift);
    g.restore();
    } // end showPuffin
      g.restore();
    }

  root.PFGirlExact = {
    draw: drawGirl,
    drawBust: (g, t, opts = {}) => drawGirl(g, t, { showBody: true, showHat: opts.showHat !== false, showPuffin: opts.showPuffin !== false, ...opts }),
    drawHead: (g, t, opts = {}) => drawGirl(g, t, { showBody: false, showHat: opts.showHat !== false, showPuffin: !!opts.showPuffin, ...opts }),
    drawHatOnly: (g, t, cx, cy, scale = 0.5) => {
      if (!R) R = buildGirl(1);
      const bf = Math.floor((((t % 15) + 15) % 15) * 5) % 3;
      g.save();
      g.translate(cx, cy);
      g.scale(scale, scale);
      g.translate(-548, -320);
      put(g, R.crown[bf]);
      put(g, R.brim[bf]);
      g.restore();
    }
  };
})(window);
