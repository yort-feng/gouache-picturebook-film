/**
 * Dali World Modules — Paper Flow Unified Picture-Book Edition
 * Cangshan 19 Peaks, Jade-Belt Cloud, Dry-Brush Erhai Lake, Bougainvillea Sprays,
 * Courtyard Dove, Dali Orange Cat, Vintage Bicycle, Wildflowers & Drifting Petals.
 * Uses lazy-baked pixel-level `grit` layers & V3 boil sprites for museum-grade craft at 30fps.
 */
(function (root) {
  'use strict';

  function getCore() { return root.GouacheCore; }
  function getPF() { return root.PF; }

  const SPRITE_CACHE = new Map();

  function getCachedV3(key, w, h, drawFn) {
    let frames = SPRITE_CACHE.get(key);
    if (!frames) {
      frames = getPF().V3(w, h, drawFn);
      SPRITE_CACHE.set(key, frames);
    }
    return frames[getCore().getBoilFrame() % 3];
  }

  // =========================================================================
  // 1. FLUFFY PAPER-FLOW CLOUDS (V3 GRIT-BAKED)
  // =========================================================================
  function drawCloud(g, assets, x0, y, sx, sy, spd, t, seed, tint = '#FFFDF7', under = '#C6D7E5') {
    const PF = getPF();
    const x = (((x0 + t * spd) % 1600) + 1600) % 1600 - 160;
    const key = `cloud_${sx | 0}_${sy | 0}_${tint}_${under}_${seed}`;
    const cw = Math.ceil(sx * 2.5) + 40;
    const ch = Math.ceil(sy * 2.8) + 40;
    const cx = cw * 0.5, cy = ch * 0.56;

    const spr = getCachedV3(key, cw, ch, (cg, b) => {
      const s = seed + b * 17;
      PF.gouache(cg, PF.ellipsePts(cx - sx * 0.34, cy - sy * 0.36, sx * 0.44, sy * 0.82, 16), {
        color: tint, smooth: true, rough: 3.0, grit: true, gritThresh: 0.28, seed: s + 1,
        streaks: [{ color: under, count: 5, width: 6, alpha: 0.14 }]
      });
      PF.gouache(cg, PF.ellipsePts(cx + sx * 0.30, cy - sy * 0.40, sx * 0.48, sy * 0.88, 16), {
        color: tint, smooth: true, rough: 3.0, grit: true, gritThresh: 0.28, seed: s + 2,
        streaks: [{ color: under, count: 5, width: 6, alpha: 0.14 }]
      });
      PF.gouache(cg, PF.ellipsePts(cx, cy - sy * 0.08, sx * 0.92, sy * 0.78, 18), {
        color: tint, smooth: true, rough: 3.2, grit: true, gritThresh: 0.26, seed: s,
        streaks: [{ color: under, count: 8, width: 7, alpha: 0.20 }]
      });
      PF.scumble(cg, [
        [cx - sx * 0.72, cy + sy * 0.42],
        [cx, cy + sy * 0.48],
        [cx + sx * 0.70, cy + sy * 0.42]
      ], { color: under, width: 8, alpha: 0.38, seed: s + 9, smooth: true });
    });

    g.save();
    g.globalAlpha = 0.92;
    g.drawImage(spr, x - cx, y - cy);
    g.restore();
  }

  function drawTinyBird(g, bx, by, sc, ph, t, col = '#2E313B') {
    const x = bx + Math.sin(t * 0.7 + ph) * 18;
    const y = by + Math.cos(t * 1.1 + ph) * 6;
    const w = Math.sin(t * 6.8 + ph) * 5.2 * sc;
    g.save();
    g.strokeStyle = col;
    g.lineWidth = 2.3 * sc;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - 10 * sc, y + w);
    g.quadraticCurveTo(x - 3 * sc, y - 6 * sc, x, y);
    g.quadraticCurveTo(x + 3 * sc, y - 6 * sc, x + 10 * sc, y + w);
    g.stroke();
    g.restore();
  }

  function drawPetal(g, assets, x, y, rx, ry, rot, col, alpha, seed) {
    const PF = getPF();
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.globalAlpha = alpha;
    PF.gouache(g, [
      [-rx, 0], [-rx * 0.3, -ry], [rx * 0.7, -ry * 0.6],
      [rx, 0], [rx * 0.4, ry * 0.85], [-rx * 0.5, ry * 0.6]
    ], {
      color: col, rough: 0.8, smooth: true, seed, pastelEdge: false,
      streaks: [{ color: '#F9A9C0', count: 3, width: 2.2, alpha: 0.45 }]
    });
    g.restore();
  }

  function drawGrassTuft(g, tx, ty, count, hMin, hMax, scaleW, t, seed, palette) {
    const { mulberry32, softWash } = getCore();
    const cols = palette || ['#4D6E3D', '#6F9355', '#3E5B32', '#8AA96B'];
    const tr = mulberry32(seed);
    softWash(g, tx + 4, ty - 2, 16 * scaleW, 6 * scaleW, cols[1], 0.24);
    g.save();
    g.lineCap = 'round';
    for (let b = 0; b < count; b++) {
      const ox = (tr() - 0.5) * 40 * scaleW;
      const oy = (tr() - 0.5) * 10 * scaleW;
      const bh = hMin + tr() * (hMax - hMin);
      const dir = (tr() - 0.24) * 26 + 6;
      const sway = Math.sin(t * 2.3 + tx * 0.015 + b * 0.7) * (5 + bh * 0.14);
      g.strokeStyle = cols[b % cols.length];
      g.lineWidth = (1.5 + tr() * 2.2) * scaleW;
      g.globalAlpha = 0.58 + tr() * 0.34;
      g.beginPath();
      g.moveTo(tx + ox, ty + oy);
      g.quadraticCurveTo(tx + ox + (dir + sway) * 0.38, ty + oy - bh * 0.62, tx + ox + dir + sway, ty + oy - bh);
      g.stroke();
    }
    g.restore();
  }

  // =========================================================================
  // 2. BOUGAINVILLEA SPRAYS (V3 GRIT-BAKED WITH 3-BRACT PAPERY FLOWERS)
  // =========================================================================
  function drawBougainvilleaSpray(g, assets, cx0, cy0, radiusX, radiusY, density, t, seed, leafDark = false) {
    const PF = getPF();
    const swayB = Math.sin(t * 1.9 + seed * 0.1) * 5.5;
    const key = `boug_${radiusX | 0}_${radiusY | 0}_${density}_${seed}_${leafDark ? 1 : 0}`;
    const cw = Math.ceil(radiusX * 2.4) + 60;
    const ch = Math.ceil(radiusY * 2.4) + 60;
    const ox = cw * 0.5, oy = ch * 0.5;

    const spr = getCachedV3(key, cw, ch, (cg, b) => {
      const br = PF.rng(seed + b * 31);
      const leafCols = leafDark ? ['#203A34', '#2C4E43', '#3C6553'] : ['#356244', '#4A7C56', '#659467'];
      // Leaves with Paper Flow grit
      for (let i = 0; i < Math.round(density * 1.15); i++) {
        const ang = br() * Math.PI * 2;
        const dist = Math.sqrt(br());
        const lx = ox + Math.cos(ang) * radiusX * dist;
        const ly = oy + Math.sin(ang) * radiusY * dist;
        const lr = 10 + br() * 13;
        PF.gouache(cg, PF.ellipsePts(lx, ly, lr, lr * 0.56, 10, (br() - 0.5) * 2.4), {
          color: leafCols[i % 3], rough: 1.4, smooth: true, grit: i % 2 === 0, gritThresh: 0.30, alpha: 0.90, seed: seed + i * 3 + b
        });
      }
      // Woody stems
      for (let s = 0; s < 3; s++) {
        PF.handLine(cg, [
          [ox - radiusX * 0.62, oy + (s - 1) * 18],
          [ox, oy - radiusY * 0.25 + s * 16],
          [ox + radiusX * 0.72, oy + s * 22]
        ], { color: '#533E33', width: 2.1, alpha: 0.55, seed: seed + 90 + s, smooth: true });
      }
      // 3-bract papery magenta flowers
      const palette = leafDark
        ? ['#9A284C', '#861F41', '#B33B61', '#A83056']
        : ['#D83B68', '#C42C59', '#E75D85', '#E04973', '#B62751', '#F280A2'];
      for (let i = 0; i < density; i++) {
        const ang = br() * Math.PI * 2;
        const dist = Math.pow(br(), 0.66);
        const bx = ox + Math.cos(ang) * radiusX * 0.92 * dist;
        const by = oy + Math.sin(ang) * radiusY * 0.92 * dist;
        const sz = 6.2 + br() * 7.2;
        const col = palette[Math.floor(br() * palette.length)];
        for (let p = 0; p < 3; p++) {
          const pa = (p / 3) * Math.PI * 2 + br() * 0.7;
          const px = bx + Math.cos(pa) * sz * 0.55;
          const py = by + Math.sin(pa) * sz * 0.55;
          PF.gouache(cg, PF.ellipsePts(px, py, sz * 0.78, sz * 0.56, 8, pa), {
            color: col, rough: 1.0, smooth: true, grit: i % 3 === 0, gritThresh: 0.32, pastelEdge: false, seed: seed + 500 + i * 4 + p
          });
        }
        if (!leafDark && br() > 0.42) {
          cg.fillStyle = '#FDF2C0';
          cg.globalAlpha = 0.88;
          cg.beginPath();
          cg.arc(bx, by, 1.9, 0, Math.PI * 2);
          cg.fill();
          cg.globalAlpha = 1;
        }
      }
    });

    g.drawImage(spr, cx0 - ox + swayB * 0.55, cy0 - oy);
  }

  function drawGouacheRose(g, assets, rx0, ry0, r, baseCol, lightCol, deepCol, seed) {
    const PF = getPF();
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 + seed;
      PF.gouache(g, PF.ellipsePts(rx0 + Math.cos(a) * r * 0.42, ry0 + Math.sin(a) * r * 0.38, r * 0.68, r * 0.54, 10, a), {
        color: baseCol, rough: 0.9, smooth: true, pastelEdge: false, seed: seed + p
      });
    }
    PF.gouache(g, PF.ellipsePts(rx0, ry0, r * 0.55, r * 0.48, 10), { color: lightCol, smooth: true, pastelEdge: false, seed: seed + 10 });
    g.save();
    g.strokeStyle = deepCol;
    g.lineWidth = 1.6;
    g.globalAlpha = 0.75;
    g.lineCap = 'round';
    g.beginPath(); g.arc(rx0, ry0, r * 0.28, 0.3, Math.PI * 1.6); g.stroke();
    g.beginPath(); g.arc(rx0, ry0, r * 0.48, 2.2, Math.PI * 1.9); g.stroke();
    g.restore();
  }

  // =========================================================================
  // 3. CANGSHAN 19 PEAKS + JADE-BELT CLOUD + DRY-BRUSH ERHAI LAKE (GRIT-BAKED!)
  // =========================================================================
  function drawCangshanAndErhai(g, assets, t, opts = {}) {
    const PF = getPF();
    const { mulberry32 } = getCore();
    const mood = opts.mood || 'day';
    const panX = opts.panX || 0;
    const horizonY = opts.horizonY ?? 398;
    const lakeBot = opts.lakeBottom ?? 590;

    const pal = mood === 'dusk' ? {
      mtn: '#7E6A8E', mtnD: '#5A496D', mtnL: '#C494A2',
      foot: '#6D6575', footD: '#4C4658', footL: '#A4878C',
      belt: '#FCE3CC',
      lake: '#8B7F9E', lakeD: '#5F5A7D', lakeL: '#E7AB90', shimmer: '#FFE6B8'
    } : mood === 'dawn' ? {
      mtn: '#89A4BD', mtnD: '#68839E', mtnL: '#C2D4E3',
      foot: '#759A8F', footD: '#597D75', footL: '#A5C1B4',
      belt: '#FFFBF2',
      lake: '#79A2C4', lakeD: '#5982A8', lakeL: '#B6D3E8', shimmer: '#FFF9EC'
    } : {
      mtn: '#8DA6BD', mtnD: '#6B86A2', mtnL: '#B8CBD9',
      foot: '#789A8D', footD: '#5A7D74', footL: '#9FB9A6',
      belt: '#FCF9F2',
      lake: '#76A0C3', lakeD: '#5480A8', lakeL: '#A6C7E1', shimmer: '#FDF9EE'
    };

    const yOff = horizonY - 398;
    // Bake Cangshan peaks once per (mood, horizonY) onto a wide 1640px layer!
    const mtnLayer = PF.bakeLayer(`cangshan_${mood}_${horizonY}`, 1640, 480, (mg) => {
      const shift = 180;
      PF.gouache(mg, [
        [shift - 160, 398 + yOff], [shift + 35, 286 + yOff], [shift + 205, 240 + yOff],
        [shift + 375, 284 + yOff], [shift + 540, 224 + yOff], [shift + 712, 270 + yOff],
        [shift + 872, 244 + yOff], [shift + 1045, 296 + yOff], [shift + 1245, 265 + yOff],
        [shift + 1460, 342 + yOff], [shift + 1460, 420 + yOff], [shift - 160, 420 + yOff]
      ], {
        color: pal.mtn, rough: 2.2, angle: -0.22, grit: true, gritThresh: 0.28, seed: 140,
        streaks: [
          { color: pal.mtnD, count: 40, width: 13, alpha: 0.34, curve: 14 },
          { color: pal.mtnL, count: 30, width: 11, alpha: 0.32, curve: 12 }
        ]
      });
      // Foothill ridge
      PF.gouache(mg, [
        [shift - 160, 408 + yOff], [shift + 118, 338 + yOff], [shift + 310, 354 + yOff],
        [shift + 492, 324 + yOff], [shift + 682, 350 + yOff], [shift + 884, 334 + yOff],
        [shift + 1095, 360 + yOff], [shift + 1460, 376 + yOff], [shift + 1460, 422 + yOff],
        [shift - 160, 422 + yOff]
      ], {
        color: pal.foot, rough: 2.0, angle: -0.10, grit: true, gritThresh: 0.30, seed: 145,
        streaks: [
          { color: pal.footD, count: 30, width: 11, alpha: 0.36 },
          { color: pal.footL, count: 26, width: 9, alpha: 0.34 }
        ]
      });

    });

    // Bake Erhai Lake once per (mood, horizonY, lakeBot) using Paper Flow bristle strokes + grit!
    const lakeH = Math.max(80, lakeBot - horizonY + 12);
    const lakeLayer = PF.bakeLayer(`erhai_${mood}_${horizonY}_${lakeBot}`, 1280, lakeH, (lg) => {
      PF.gouache(lg, [[-8, 2], [1288, 2], [1288, lakeH], [-8, lakeH]], {
        color: pal.lake, rough: 1.4, angle: 0.0, grit: true, gritThresh: 0.24, seed: 200,
        streaks: [
          { color: pal.lakeD, count: 54, width: 8, alpha: 0.38, curve: 4 },
          { color: pal.lakeL, count: 46, width: 6, alpha: 0.38, curve: 4 }
        ]
      });
      const rL = PF.rng(209);
      for (let i = 0; i < 48; i++) {
        const y = 6 + rL() * (lakeH - 14);
        const x0 = rL() * 1160 - 40;
        const len = 55 + rL() * 140;
        PF.bristle(lg, x0, y, x0 + len, y, {
          color: i % 3 === 0 ? pal.shimmer : i % 2 === 0 ? pal.lakeL : pal.lakeD,
          width: 4 + rL() * 6, alpha: i % 3 === 0 ? 0.36 : 0.28, hairs: 5, seed: 220 + i
        });
      }
    });

    // Blit pre-baked mountains with gentle parallax
    const ox = ((panX * 0.28) % 240);
    g.drawImage(mtnLayer, -180 + ox, 0);

    // Iconic Jade-Belt Cloud (玉带云) gently drifting across Cangshan waist
    const beltX = Math.sin(t * 0.4) * 16 + ox;
    PF.gouache(g, [
      [10 + beltX, 290 + yOff], [290 + beltX, 284 + yOff], [560 + beltX, 292 + yOff],
      [880 + beltX, 286 + yOff], [930 + beltX, 304 + yOff], [520 + beltX, 310 + yOff],
      [240 + beltX, 306 + yOff], [-10 + beltX, 304 + yOff]
    ], {
      color: pal.belt, rough: 3.2, smooth: true, alpha: mood === 'dusk' ? 0.62 : 0.78, seed: 148
    });

    // Blit pre-baked Erhai Lake + live animated water shimmer highlights
    g.drawImage(lakeLayer, 0, horizonY - 2);

    const wrng = mulberry32(205);
    g.save();
    g.strokeStyle = pal.shimmer;
    g.lineCap = 'round';
    for (let i = 0; i < 38; i++) {
      const wx = (((wrng() * 1360 + panX * 0.55) % 1360) + 1360) % 1360 - 40;
      const wy = horizonY + 12 + wrng() * Math.max(40, lakeBot - horizonY - 40);
      const wl = 22 + wrng() * 58;
      const dx = Math.sin(t * 1.4 + i) * 10;
      g.lineWidth = 1.4 + wrng() * 1.8;
      g.globalAlpha = 0.26 + 0.38 * (0.5 + 0.5 * Math.sin(t * 2.2 + i));
      g.beginPath();
      g.moveTo(wx + dx, wy);
      g.lineTo(wx + dx + wl, wy);
      g.stroke();
    }
    g.restore();
  }

  // =========================================================================
  // 4. PAPER-FLOW STYLIZED COURTYARD DOVE (V3 GRIT-BAKED)
  // =========================================================================
  function drawCourtyardDove(g, assets, dx, dy, t, flutterAmt = 0) {
    const PF = getPF();
    const { softWash } = getCore();
    const bob = flutterAmt > 0.05 ? -Math.abs(Math.sin(t * 14)) * 4 * flutterAmt : Math.sin(t * 2.2) * 1.4;
    const headTurn = Math.sin(t * 1.2) * 0.08 - flutterAmt * 0.12;

    const bodySpr = getCachedV3('dove_body', 130, 86, (cg, b) => {
      const cx = 60, cy = 46;
      PF.gouache(cg, [[cx + 18, cy + 2], [cx + 52, cy + 14], [cx + 44, cy + 24], [cx + 12, cy + 14]], {
        color: '#D8E0E8', rough: 1.0, grit: true, seed: 391 + b
      });
      PF.gouache(cg, PF.ellipsePts(cx, cy, 31, 22, 16, -0.08), {
        color: '#FCF9F3', rough: 1.3, smooth: true, grit: true, gritThresh: 0.28, seed: 390 + b,
        streaks: [{ color: '#D8E1E8', count: 8, width: 4.5, alpha: 0.36 }],
        outline: '#B8C2CC', outlineWidth: 1.2, outlineAlpha: 0.45
      });
      PF.gouache(cg, PF.ellipsePts(cx + 4, cy + 3, 19, 11, 12, 0.18), {
        color: '#C0D0DE', rough: 1.1, smooth: true, grit: true, seed: 392 + b
      });
    });

    g.save();
    g.translate(dx, dy + bob);
    softWash(g, 0, 21, 26, 5, '#252C36', 0.32);
    if (flutterAmt > 0.05) {
      g.save();
      g.translate(6, -6);
      g.rotate(-0.45 - Math.sin(t * 18) * 0.32 * flutterAmt);
      PF.gouache(g, [[0, 0], [34 * flutterAmt, -24 * flutterAmt], [42 * flutterAmt, -8 * flutterAmt], [18 * flutterAmt, 6]], {
        color: '#EBF0F4', rough: 1.0, smooth: true, outline: '#A6B5C4', outlineWidth: 1.3, seed: 388
      });
      g.restore();
    }
    g.drawImage(bodySpr, -60, -46);
    g.save();
    g.translate(-19, -14);
    g.rotate(headTurn);
    PF.gouache(g, PF.ellipsePts(0, 0, 14, 13.5, 14), { color: '#FFFDF8', smooth: true, pastelEdge: false, outline: '#C6CED6', outlineWidth: 1.1, seed: 393 });
    g.fillStyle = '#1E1D1C'; g.beginPath(); g.arc(-5, -2, 2.7, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(-6, -3, 0.95, 0, Math.PI * 2); g.fill();
    PF.crayonBlush(g, -2, 3, 4.5, 3, '#E8928C', 0.42, 395);
    PF.gouache(g, [[-12, -3], [-24, 0], [-12, 4.5]], { color: '#E8954A', rough: 0.7, pastelEdge: false, seed: 394 });
    g.restore();
    g.restore();
  }

  // =========================================================================
  // 5. PAPER-FLOW DALI ORANGE CAT (WITH GRIT FUR & SCUMBLE STRIPES)
  // =========================================================================
  function drawDaliOrangeCat(g, assets, cx, cy, t, wakeAmt, stretchAmt) {
    const PF = getPF();
    const { softWash, lerp } = getCore();
    g.save();
    g.translate(cx, cy);
    softWash(g, 0, 26, 62, 10, '#6B5A48', 0.30);

    // Expressive curled swishing ginger tail
    const tailSwing = Math.sin(t * 2.8) * 16 + stretchAmt * 22;
    g.save();
    g.strokeStyle = '#DE863D';
    g.lineWidth = 13;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(46, 12);
    g.quadraticCurveTo(84, -8 - tailSwing * 0.4, 72 + tailSwing * 0.4, -42 - stretchAmt * 18);
    g.stroke();
    g.strokeStyle = '#B45E22';
    g.lineWidth = 5;
    g.setLineDash([7, 10]);
    g.stroke();
    g.setLineDash([]);
    g.restore();

    // Plump arched back when stretching
    const archY = -stretchAmt * 18;
    PF.gouache(g, [
      [-52, 24], [-42, -16 + archY * 0.4], [8, -28 + archY], [54, -8 + archY * 0.5], [56, 24], [-52, 24]
    ], {
      color: '#E89447', rough: 1.8, smooth: true, seed: 710 + (getCore().getBoilFrame() % 3) * 7,
      streaks: [
        { color: '#C06824', count: 14, width: 6, alpha: 0.42 },
        { color: '#F6BE78', count: 12, width: 5, alpha: 0.38 }
      ],
      outline: '#9C521D', outlineWidth: 1.4, outlineAlpha: 0.48
    });
    // Cream belly & front paws stretching forward
    PF.gouache(g, PF.ellipsePts(-10, 16, 36, 13, 12), { color: '#FBF3E4', smooth: true, pastelEdge: false, seed: 712 });
    const pawExt = stretchAmt * 28;
    PF.gouache(g, [[-34, 14], [-58 - pawExt, 20], [-56 - pawExt, 30], [-28, 28]], { color: '#FBF3E4', smooth: true, seed: 713 });
    PF.gouache(g, [[-20, 16], [-42 - pawExt * 0.7, 22], [-40 - pawExt * 0.7, 32], [-14, 30]], { color: '#F7EAD2', smooth: true, seed: 714 });

    // Expressive round cat head looking left toward protagonist
    g.save();
    g.translate(-44, -12 + stretchAmt * 8);
    g.rotate(lerp(0.08, -0.14, wakeAmt));
    PF.gouache(g, [[-22, -16], [-28, -42], [-6, -24]], { color: '#DE853C', rough: 1.2, seed: 715 });
    PF.gouache(g, [[8, -24], [24, -42], [24, -14]], { color: '#DE853C', rough: 1.2, seed: 716 });
    PF.gouache(g, [[-19, -20], [-23, -34], [-10, -24]], { color: '#F2B2A4', rough: 0.8, pastelEdge: false, seed: 717 });
    PF.gouache(g, [[11, -24], [20, -34], [20, -18]], { color: '#F2B2A4', rough: 0.8, pastelEdge: false, seed: 718 });
    PF.gouache(g, PF.ellipsePts(0, 0, 32, 27, 16), {
      color: '#EC994D', rough: 1.6, smooth: true, seed: 720,
      streaks: [{ color: '#C46B27', count: 8, width: 4.5, alpha: 0.36 }],
      outline: '#9E541E', outlineWidth: 1.3, outlineAlpha: 0.45
    });
    PF.gouache(g, PF.ellipsePts(-3, 10, 17, 11, 12), { color: '#FCF6EA', smooth: true, pastelEdge: false, seed: 721 });
    PF.crayonBlush(g, -18, 8, 8, 5, '#E88A7E', 0.42, 735);
    PF.crayonBlush(g, 14, 8, 8, 5, '#E88A7E', 0.42, 736);
    PF.handLine(g, [[-6, -24], [-5, -14]], { color: '#AE571C', width: 2.5, alpha: 0.82, seed: 722 });
    PF.handLine(g, [[0, -25], [0, -13]], { color: '#AE571C', width: 2.7, alpha: 0.86, seed: 723 });
    PF.handLine(g, [[6, -24], [5, -14]], { color: '#AE571C', width: 2.5, alpha: 0.82, seed: 724 });
    if (wakeAmt < 0.35) {
      PF.handLine(g, [[-18, -2], [-12, 2], [-6, -2]], { color: '#2B211C', width: 2.6, alpha: 0.88, seed: 725 });
      PF.handLine(g, [[4, -2], [10, 2], [16, -2]], { color: '#2B211C', width: 2.6, alpha: 0.88, seed: 726 });
    } else {
      [[-12, -3], [10, -3]].forEach(([ex, ey], i) => {
        PF.gouache(g, PF.ellipsePts(ex, ey, 8.2, 8.5, 12), { color: '#FFFDF7', smooth: true, pastelEdge: false, outline: '#2B211C', outlineWidth: 1.2, seed: 727 + i });
        g.fillStyle = '#241D1A'; g.beginPath(); g.arc(ex - 2, ey - 1, 4.4, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(ex - 3.5, ey - 2.5, 1.5, 0, Math.PI * 2); g.fill();
      });
    }
    g.fillStyle = '#E07A7A'; g.beginPath(); g.arc(-2, 6, 3.2, 0, Math.PI * 2); g.fill();
    PF.handLine(g, [[-8, 11], [-2, 13], [4, 11]], { color: '#6E4A3A', width: 1.8, alpha: 0.78, seed: 729 });
    PF.handLine(g, [[-22, 6], [-42, 3]], { color: '#524036', width: 1.2, alpha: 0.65, seed: 730 });
    PF.handLine(g, [[-22, 11], [-40, 13]], { color: '#524036', width: 1.2, alpha: 0.65, seed: 731 });
    PF.handLine(g, [[18, 6], [38, 3]], { color: '#524036', width: 1.2, alpha: 0.65, seed: 732 });
    PF.handLine(g, [[18, 11], [36, 13]], { color: '#524036', width: 1.2, alpha: 0.65, seed: 733 });
    g.restore();
    g.restore();
  }

  // =========================================================================
  // 6. VINTAGE CREAM DALI BICYCLE (HAND-DRAWN PAPER-FLOW LINES & ROSE BASKET)
  // =========================================================================
  function drawVintageBicycle(g, assets, bx, by, wheelAngle, t) {
    const PF = getPF();
    const drawWheel = (wx, wy, r) => {
      g.save();
      g.translate(wx, wy);
      g.strokeStyle = '#2E2B2A'; g.lineWidth = 7.5; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#E4D5BC'; g.lineWidth = 3.2; g.beginPath(); g.arc(0, 0, r - 4, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#6E665E'; g.lineWidth = 1.4; g.globalAlpha = 0.72;
      for (let i = 0; i < 10; i++) {
        const a = wheelAngle + (i / 10) * Math.PI * 2;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * (r - 5), Math.sin(a) * (r - 5)); g.stroke();
      }
      g.fillStyle = '#574E46'; g.beginPath(); g.arc(0, 0, 5.5, 0, Math.PI * 2); g.fill();
      g.restore();
    };

    const r = 64;
    const rearX = bx - 92, frontX = bx + 98, wheelY = by;
    drawWheel(rearX, wheelY, r);
    drawWheel(frontX, wheelY, r);

    const frameCol = '#6DA399';
    PF.handLine(g, [[rearX, wheelY], [bx - 12, wheelY + 6], [bx - 42, wheelY - 82], [rearX, wheelY]], { color: frameCol, width: 6.5, alpha: 0.96, seed: 760, taper: false });
    PF.handLine(g, [[bx - 12, wheelY + 6], [bx + 62, wheelY - 78]], { color: frameCol, width: 6.5, alpha: 0.96, seed: 761, taper: false });
    PF.handLine(g, [[bx - 36, wheelY - 70], [bx + 54, wheelY - 62]], { color: frameCol, width: 5.5, alpha: 0.96, seed: 762, taper: false });
    PF.handLine(g, [[frontX, wheelY], [bx + 60, wheelY - 106]], { color: frameCol, width: 6.5, alpha: 0.96, seed: 763, taper: false });
    PF.handLine(g, [[bx + 60, wheelY - 106], [bx + 42, wheelY - 118], [bx + 26, wheelY - 114]], { color: '#524D49', width: 5.2, alpha: 0.95, seed: 764, taper: false });
    PF.handLine(g, [[bx + 36, wheelY - 116], [bx + 22, wheelY - 113]], { color: '#8F5836', width: 7.2, alpha: 0.98, seed: 765, taper: false });
    PF.gouache(g, [[bx - 64, wheelY - 92], [bx - 22, wheelY - 92], [bx - 26, wheelY - 78], [bx - 58, wheelY - 80]], { color: '#8F5634', smooth: true, seed: 766 });

    const px = bx - 12 + Math.cos(wheelAngle) * 24;
    const py = wheelY + 6 + Math.sin(wheelAngle) * 24;
    PF.handLine(g, [[bx - 12, wheelY + 6], [px, py]], { color: '#4A4542', width: 4.2, alpha: 0.92, seed: 767, taper: false });
    PF.gouache(g, [[px - 10, py - 4], [px + 10, py - 4], [px + 10, py + 4], [px - 10, py + 4]], { color: '#363230', rough: 0.6, pastelEdge: false, seed: 768 });

    const bSway = Math.sin(t * 5.2) * 3;
    [[bx + 86, wheelY - 128, -0.5], [bx + 108, wheelY - 134, 0.3], [bx + 124, wheelY - 122, 0.6]].forEach(([lx, ly, rot], i) => {
      PF.gouache(g, PF.ellipsePts(lx + bSway, ly, 12, 6, 8, rot), { color: '#55855E', smooth: true, pastelEdge: false, seed: 770 + i });
    });
    drawGouacheRose(g, assets, bx + 92 + bSway, wheelY - 132, 13, '#DF6273', '#F5A3AE', '#A83244', 775);
    drawGouacheRose(g, assets, bx + 114 + bSway, wheelY - 138, 14, '#F3A762', '#FCE0B2', '#C77234', 777);
    drawGouacheRose(g, assets, bx + 128 + bSway, wheelY - 122, 11, '#E87E8C', '#FAD1D6', '#B54759', 779);
    PF.gouache(g, [[bx + 70, wheelY - 118], [bx + 132, wheelY - 118], [bx + 124, wheelY - 68], [bx + 76, wheelY - 68]], {
      color: '#CFA168', rough: 1.5, seed: 780,
      streaks: [{ color: '#A37640', count: 10, width: 4, alpha: 0.42 }, { color: '#E8C58E', count: 8, width: 3.5, alpha: 0.38 }],
      outline: '#8C6233', outlineWidth: 1.4, outlineAlpha: 0.55
    });
  }

  root.DaliWorld = {
    drawCloud,
    drawTinyBird,
    drawPetal,
    drawGrassTuft,
    drawBougainvilleaSpray,
    drawGouacheRose,
    drawCangshanAndErhai,
    drawCourtyardDove,
    drawDaliOrangeCat,
    drawVintageBicycle
  };
})(window);
