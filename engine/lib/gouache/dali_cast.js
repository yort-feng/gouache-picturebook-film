/**
 * Dali Cast & Free-Flying Puffin — Unified Paper Flow Craft Edition
 * Every supporting character uses the EXACT same `paintPFStyleHead` facial language
 * as `pf_girl_exact.js` (same wide-cheek proportions, large expressive eye whites,
 * off-center pupils, coral-red nose, freckles, wax-crayon blush, multi-tone hair streaks,
 * dry-brush gouache grit & ink contours) and strict 1:1 head-width parity with the protagonist!
 */
(function (root) {
  'use strict';

  function getPF() { return root.PF; }
  function getCore() { return root.GouacheCore; }
  function getWorld() { return root.DaliWorld; }

  function smoothstepLocal(a, b, x) {
    const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }

  // ===========================================================================
  // SHARED PAPER-FLOW EDITORIAL HEAD PAINTER (100% SAME ARTIST AS pf_girl_exact!)
  // ===========================================================================
  function paintPFStyleHead(g, cx, cy, faceW, t, opts = {}) {
    const PF = getPF();
    const { ell } = getCore();
    const rw = faceW * 0.5;
    const rh = faceW * 0.415; // matches pf_girl_exact 323/389 aspect ratio
    const seed = opts.seed || 2000;
    const hairCol = opts.hairCol || '#1B1C22';
    const hairHi1 = opts.hairHi1 || '#3E5F82';
    const hairHi2 = opts.hairHi2 || '#5C4438';
    const skinCol = opts.skinCol || '#F5D5C4';
    const noseCol = opts.noseCol || '#DF7A78';
    const lookX = opts.lookX ?? 0;
    const lookY = opts.lookY ?? 0;
    const happyEyes = opts.happyEyes ?? 0;
    const smileAmt = opts.smileAmt ?? 0.65;
    const earRing = opts.earRing || '';
    const hatType = opts.hatType || 'none';
    const hairStyle = opts.hairStyle || 'bun';

    g.save();
    g.translate(cx, cy);
    if (opts.tilt) g.rotate(opts.tilt);

    // 1) Back hair mass with colored pastel streaks
    if (hairStyle === 'bun') {
      PF.gouache(g, ell(rw * 0.62, -rh * 0.96, rw * 0.48, rh * 0.46, 14), {
        color: hairCol, rough: 1.8, smooth: true, grit: true, seed: seed + 1
      });
      PF.gouache(g, [
        [-rw * 1.18, -rh * 0.45], [-rw * 0.95, -rh * 1.18], [0, -rh * 1.32],
        [rw * 0.95, -rh * 1.18], [rw * 1.18, -rh * 0.45],
        [rw * 1.12, rh * 0.55], [rw * 0.68, rh * 0.92], [-rw * 0.68, rh * 0.92], [-rw * 1.12, rh * 0.55]
      ], {
        color: hairCol, rough: 2.0, smooth: true, grit: true, gritThresh: 0.28, seed: seed + 2,
        streaks: [{ color: hairHi1, count: 10, width: rw * 0.08, alpha: 0.44 }]
      });
    } else {
      PF.gouache(g, [
        [-rw * 1.24, -rh * 0.42], [-rw * 1.02, -rh * 1.16], [0, -rh * 1.28],
        [rw * 1.02, -rh * 1.16], [rw * 1.26, -rh * 0.35],
        [rw * 1.32, rh * 1.05], [rw * 0.72, rh * 1.18], [-rw * 0.72, rh * 1.18], [-rw * 1.30, rh * 1.02]
      ], {
        color: hairCol, rough: 2.0, smooth: true, grit: true, gritThresh: 0.28, seed: seed + 2,
        streaks: [
          { color: hairHi2, count: 12, width: rw * 0.09, alpha: 0.46 },
          { color: hairHi1, count: 8, width: rw * 0.07, alpha: 0.36 }
        ]
      });
    }

    // 2) Ears + inner crease + optional earrings
    [[-rw * 0.98, rh * 0.08, -1], [rw * 0.98, rh * 0.08, 1]].forEach(([ex, ey, side], idx) => {
      PF.gouache(g, ell(ex, ey, rw * 0.19, rh * 0.27, 12, side * 0.12), {
        color: skinCol, smooth: true, grit: true, outline: '#A37060', outlineWidth: 1.3, outlineAlpha: 0.55, seed: seed + 5 + idx
      });
      PF.handLine(g, [[ex - side * rw * 0.05, ey - rh * 0.08], [ex + side * rw * 0.05, ey + rh * 0.06]], {
        color: '#8E5C4E', width: 1.4, alpha: 0.65, seed: seed + 7 + idx
      });
      if (earRing) {
        PF.gouache(g, ell(ex + side * rw * 0.02, ey + rh * 0.30, rw * 0.095, rw * 0.095, 10), {
          color: earRing, smooth: true, outline: '#7A6432', outlineWidth: 1.2, seed: seed + 9 + idx
        });
      }
    });

    // 3) Wide-cheek European picture-book face contour
    PF.gouache(g, [
      [-rw * 0.58, -rh * 0.96], [0, -rh * 1.02], [rw * 0.58, -rh * 0.96],
      [rw * 0.92, -rh * 0.62], [rw * 1.00, 0], [rw * 0.94, rh * 0.58],
      [rw * 0.66, rh * 0.92], [0, rh * 1.02], [-rw * 0.66, rh * 0.92],
      [-rw * 0.94, rh * 0.58], [-rw * 1.00, 0], [-rw * 0.92, -rh * 0.62]
    ], {
      color: skinCol, rough: 1.5, smooth: true, grit: true, gritThresh: 0.34, seed: seed + 12,
      streaks: [{ color: '#FFF0E6', count: 10, width: rw * 0.16, alpha: 0.30 }]
    });

    // 4) Wax-crayon rosy cheeks
    PF.crayonBlush(g, -rw * 0.56, rh * 0.34, rw * 0.28, rh * 0.21, '#E27E7A', 0.52, seed + 15);
    PF.crayonBlush(g, rw * 0.56, rh * 0.34, rw * 0.28, rh * 0.21, '#E27E7A', 0.52, seed + 16);

    // 5) Large expressive eyes (0.115 * faceW radius)
    const eyes = [
      { x: -rw * 0.42, y: -rh * 0.06, rx: faceW * 0.108, ry: faceW * 0.100, pr: faceW * 0.040 },
      { x: rw * 0.38, y: -rh * 0.11, rx: faceW * 0.116, ry: faceW * 0.106, pr: faceW * 0.042 }
    ];
    eyes.forEach((e, idx) => {
      if (happyEyes > 0.45) {
        PF.handLine(g, [
          [e.x - e.rx * 0.9, e.y + e.ry * 0.2],
          [e.x, e.y - e.ry * 0.48],
          [e.x + e.rx * 0.9, e.y + e.ry * 0.2]
        ], { color: '#1A191C', width: Math.max(2.2, faceW * 0.022), alpha: 0.94, seed: seed + 20 + idx, smooth: true });
      } else {
        PF.gouache(g, ell(e.x, e.y, e.rx, e.ry, 16), {
          color: '#FFFDF8', smooth: true, pastelEdge: false, seed: seed + 22 + idx
        });
        const px = e.x + lookX * e.rx * 0.36;
        const py = e.y + lookY * e.ry * 0.32;
        g.fillStyle = '#18181C'; g.beginPath(); g.arc(px, py, e.pr, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(px - e.pr * 0.32, py - e.pr * 0.32, e.pr * 0.32, 0, Math.PI * 2); g.fill();
      }
      const browLift = happyEyes * rh * 0.08;
      PF.handLine(g, [
        [e.x - e.rx * 0.85, e.y - e.ry * 1.25 - browLift],
        [e.x, e.y - e.ry * 1.48 - browLift],
        [e.x + e.rx * 0.85, e.y - e.ry * 1.18 - browLift]
      ], { color: '#1E1B1A', width: Math.max(2.0, faceW * 0.020), alpha: 0.90, seed: seed + 26 + idx, smooth: true });
    });

    // 6) Sculpted coral-red nose + freckles
    const nw = faceW * 0.068, nh = faceW * 0.095;
    PF.gouache(g, [
      [0, -nh * 0.72], [nw * 0.92, nh * 0.45], [nw * 0.42, nh * 0.85],
      [-nw * 0.42, nh * 0.85], [-nw * 0.92, nh * 0.45]
    ], {
      color: noseCol, rough: 1.0, smooth: true, grit: true,
      streaks: [{ color: '#F6B8B0', count: 3, width: nw * 0.45, alpha: 0.48 }],
      outline: '#9C4848', outlineWidth: 1.0, outlineAlpha: 0.45, seed: seed + 30
    });
    g.fillStyle = '#A86254'; g.globalAlpha = 0.55;
    [[-0.26, 0.22], [-0.34, 0.28], [-0.20, 0.30], [0.24, 0.22], [0.33, 0.27], [0.19, 0.30]].forEach(([fx, fy]) => {
      g.beginPath(); g.arc(fx * rw, fy * rh, Math.max(1.1, faceW * 0.009), 0, Math.PI * 2); g.fill();
    });
    g.globalAlpha = 1;

    // 7) Delicate rosy mouth
    const mw = faceW * (0.065 + smileAmt * 0.055);
    const my = rh * 0.54;
    PF.handLine(g, [
      [-mw, my - smileAmt * rh * 0.04],
      [0, my + smileAmt * rh * 0.09],
      [mw, my - smileAmt * rh * 0.04]
    ], { color: '#B44B4E', width: Math.max(2.2, faceW * 0.021), alpha: 0.94, seed: seed + 35, smooth: true });

    // 8) Bangs & organic stray hair strands
    PF.gouache(g, [
      [-rw * 1.02, -rh * 0.55], [-rw * 0.45, -rh * 1.06], [rw * 0.55, -rh * 1.05],
      [rw * 1.04, -rh * 0.45], [rw * 0.84, -rh * 0.42], [rw * 0.35, -rh * 0.72],
      [-rw * 0.22, -rh * 0.68], [-rw * 0.76, -rh * 0.36]
    ], { color: hairCol, rough: 1.4, smooth: true, grit: true, seed: seed + 40 });
    PF.handLine(g, [[-rw * 0.95, -rh * 0.32], [-rw * 1.32, -rh * 0.54]], { color: hairCol, width: 1.3, alpha: 0.75, seed: seed + 41 });
    PF.handLine(g, [[rw * 0.95, -rh * 0.28], [rw * 1.34, -rh * 0.46]], { color: hairCol, width: 1.3, alpha: 0.75, seed: seed + 42 });

    // 9) Optional signature headwear
    if (hatType === 'bai_scarf') {
      PF.gouache(g, [
        [-rw * 1.04, -rh * 0.78], [0, -rh * 1.18], [rw * 1.04, -rh * 0.78],
        [rw * 0.94, -rh * 0.54], [0, -rh * 0.88], [-rw * 0.94, -rh * 0.54]
      ], {
        color: '#3F6EA8', rough: 1.6, smooth: true, grit: true, gritThresh: 0.26,
        streaks: [{ color: '#78A6D4', count: 8, width: rw * 0.10, alpha: 0.45 }, { color: '#274978', count: 6, width: rw * 0.08, alpha: 0.36 }],
        outline: '#223B60', outlineWidth: 1.5, outlineAlpha: 0.65, seed: seed + 50
      });
      g.fillStyle = '#FAF5E8'; g.globalAlpha = 0.85;
      [-0.45, 0, 0.45].forEach((bx) => {
        g.beginPath(); g.arc(bx * rw, -rh * 0.88 + Math.abs(bx) * rh * 0.16, faceW * 0.022, 0, Math.PI * 2); g.fill();
      });
      g.globalAlpha = 1;
    } else if (hatType === 'beret') {
      PF.gouache(g, [
        [-rw * 1.18, -rh * 0.72], [-rw * 0.72, -rh * 1.48], [rw * 0.28, -rh * 1.56],
        [rw * 1.24, -rh * 1.05], [rw * 1.02, -rh * 0.58], [0, -rh * 0.82], [-rw * 0.98, -rh * 0.56]
      ], {
        color: '#C87842', rough: 1.8, smooth: true, grit: true, gritThresh: 0.26,
        streaks: [{ color: '#E49E66', count: 12, width: rw * 0.12, alpha: 0.44 }, { color: '#944D22', count: 10, width: rw * 0.10, alpha: 0.38 }],
        outline: '#7A3E1A', outlineWidth: 1.6, outlineAlpha: 0.65, seed: seed + 55
      });
      PF.handLine(g, [[rw * 0.06, -rh * 1.50], [rw * 0.18, -rh * 1.72]], { color: '#7A3E1A', width: Math.max(3.0, faceW * 0.028), alpha: 0.92, seed: seed + 56 });
    }

    g.restore();
  }

  // ===========================================================================
  // 1. FREE PUFFIN
  // ===========================================================================
  function drawFreePuffin(g, x, y, scale, t, opts = {}) {
    const PF = getPF();
    const { ell } = getCore();
    const pose = opts.pose || 'perch';
    const dir = opts.dir ?? 1;
    const tilt = opts.tilt ?? 0;

    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    g.scale(dir * scale, scale);

    if (pose === 'fly') {
      const glide = Math.sin(t * 1.7) > 0.40;
      const flap = glide ? 0.18 * Math.sin(t * 4.5) : Math.sin(t * 11.5);
      g.translate(0, flap * -4.0);
      // Graceful swept-back far wing
      PF.gouache(g, [
        [-4, -6], [18, -22 + flap * 18], [52, -28 + flap * 28], [46, -12 + flap * 20], [16, -2]
      ], { color: '#2A313E', smooth: true, seed: 811 });
      // Streamlined white belly & sleek black back + spread tail feathers
      PF.gouache(g, [[28, 0], [50, -6], [48, 8], [26, 8]], { color: '#1A1E27', smooth: true, seed: 810 });
      PF.gouache(g, ell(0, 6, 34, 16, 16, -0.06), { color: '#FCFBF7', smooth: true, outline: '#22242A', outlineWidth: 1.4, seed: 812 });
      PF.gouache(g, [[-28, 0], [-2, -13], [32, -7], [36, 5], [8, 8], [-22, 5]], { color: '#1A1E27', smooth: true, seed: 813 });
      // Graceful arched near wing sweeping smoothly back
      PF.gouache(g, [
        [-8, -2], [16, -24 - flap * 22], [58, -18 - flap * 30], [42, -2 - flap * 18], [14, 8]
      ], { color: '#171B24', smooth: true, outline: '#2E3A4E', outlineWidth: 1.2, seed: 814 });
      PF.gouache(g, ell(-26, -6, 17, 15, 14), { color: '#1A1E27', smooth: true, seed: 815 });
      PF.gouache(g, ell(-29, -4, 11, 9.5, 12), { color: '#FAF8F2', smooth: true, seed: 816 });
      g.fillStyle = '#18181A'; g.beginPath(); g.arc(-29, -6, 2.4, 0, Math.PI * 2); g.fill();
      PF.gouache(g, [[-39, -11], [-48, -9], [-48, 1], [-39, 1]], { color: '#4E82B4', rough: 0.6, seed: 817 });
      PF.gouache(g, [[-48, -9], [-62, -3], [-48, 1]], { color: '#EE6C3B', rough: 0.6, seed: 818 });
      PF.handLine(g, [[24, 12], [38, 16]], { color: '#E8763C', width: 3.0, alpha: 0.9, seed: 819 });
    } else {
      const headTurn = Math.sin(t * 2.1 + x * 0.02) * 0.14;
      const blink = Math.abs((t % 3.4) - 2.1) < 0.11;
      const flutter = Math.max(0, Math.sin(t * 3.2)) * 3.5;
      PF.handLine(g, [[-6, 32], [-10, 46], [-18, 46]], { color: '#E8763C', width: 3.5, alpha: 0.95, seed: 808 });
      PF.handLine(g, [[8, 32], [10, 46], [2, 46]], { color: '#E8763C', width: 3.5, alpha: 0.95, seed: 809 });
      PF.gouache(g, ell(0, 12, 34, 24, 16), { color: '#FCFBF7', smooth: true, grit: true, outline: '#22242A', outlineWidth: 1.5, seed: 801 });
      PF.gouache(g, [[-34, 6], [-10, -10], [28, -4], [36, 14 + flutter * 0.3], [10, 22], [-26, 20]], { color: '#1B1E26', smooth: true, grit: true, seed: 802 });
      g.save();
      g.translate(-17, -15);
      g.rotate(headTurn);
      PF.gouache(g, ell(0, 0, 22, 20, 16), { color: '#1B1E26', smooth: true, seed: 803 });
      PF.gouache(g, ell(-4, 3, 14, 12, 14), { color: '#FAF8F2', smooth: true, seed: 804 });
      if (blink) {
        PF.handLine(g, [[-8, 0], [-2, 0]], { color: '#18181A', width: 2.0, alpha: 0.9, seed: 820 });
      } else {
        g.fillStyle = '#18181A'; g.beginPath(); g.arc(-5, 0, 3.0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(-6, -1, 1.0, 0, Math.PI * 2); g.fill();
      }
      PF.crayonBlush(g, 1, 7, 5, 3.2, '#E88B85', 0.45, 805);
      PF.gouache(g, [[-16, -6], [-25, -4], [-25, 9], [-16, 9]], { color: '#4E82B4', rough: 0.7, seed: 806 });
      PF.gouache(g, [[-25, -4], [-42, 3], [-25, 9]], { color: '#EE6C3B', rough: 0.7, seed: 807 });
      g.restore();
    }
    g.restore();
  }

  // ===========================================================================
  // 2. S02 RAINY STREET HURRYING CITY COMMUTERS
  // ===========================================================================
  function drawCityCommuter(g, x, y, scale, t, opts = {}) {
    const PF = getPF();
    const { ell } = getCore();
    const variant = opts.variant || 'briefcase';
    const dir = opts.dir ?? -1;
    const phase = opts.phase ?? 0;
    const stride = Math.sin(t * 9.5 + phase);
    const bob = Math.abs(stride) * 5.5;

    g.save();
    g.translate(x, y - bob);
    g.scale(dir * scale, scale);

    PF.handLine(g, [[-6, 78], [-6 - stride * 26, 152]], { color: '#333F4F', width: 11, alpha: 0.92, seed: 1201, taper: false });
    PF.handLine(g, [[8, 78], [8 + stride * 26, 152]], { color: '#26303E', width: 11, alpha: 0.94, seed: 1202, taper: false });

    const coatCol = variant === 'briefcase' ? '#6B7D92' : variant === 'scarf_girl' ? '#58717E' : '#4A5A70';
    const umbCol = variant === 'briefcase' ? '#3B516B' : variant === 'scarf_girl' ? '#8A4F5B' : '#3E5E68';

    PF.gouache(g, [[-26, -34], [24, -34], [38, 86], [-34, 86]], {
      color: coatCol, rough: 1.8, smooth: true, grit: true, seed: 1205,
      streaks: [{ color: '#3B4A5E', count: 8, width: 5, alpha: 0.34 }]
    });
    PF.gouache(g, ell(4, -56, 17, 18, 12), { color: '#EAD0C0', smooth: true, seed: 1206 });
    PF.gouache(g, [[-12, -62], [18, -72], [22, -52], [-14, -46]], { color: '#242933', smooth: true, seed: 1207 });

    if (variant === 'briefcase') {
      PF.handLine(g, [[-14, -14], [-22 - stride * 12, 34]], { color: coatCol, width: 12, alpha: 0.95, seed: 1208 });
      PF.gouache(g, [[-38 - stride * 12, 32], [-4 - stride * 12, 32], [-4 - stride * 12, 62], [-38 - stride * 12, 62]], { color: '#5B4236', rough: 1.2, seed: 1209 });
    } else if (variant === 'scarf_girl') {
      const sw = Math.sin(t * 7 + phase) * 8;
      PF.gouache(g, [[-14, -38], [18, -38], [16, -24], [-18, -24]], { color: '#B24B5A', smooth: true, seed: 1210 });
      PF.gouache(g, [[-14, -34], [-54, -22 + sw], [-48, -8 + sw], [-10, -22]], { color: '#9E3E4D', smooth: true, seed: 1211 });
    }

    PF.handLine(g, [[16, -12], [30, -24]], { color: coatCol, width: 12, alpha: 0.95, seed: 1212 });
    PF.handLine(g, [[30, -18], [44, -126]], { color: '#383C44', width: 3.2, alpha: 0.9, seed: 1213 });
    PF.gouache(g, [[-58, -96], [-18, -128], [44, -134], [98, -112], [116, -78], [62, -90], [8, -94], [-34, -92]], {
      color: umbCol, rough: 1.6, smooth: true, grit: true, seed: 1214,
      streaks: [{ color: '#273545', count: 8, width: 5, alpha: 0.36 }]
    });
    g.restore();
  }

  // ===========================================================================
  // 3. S03 COURTYARD TEA HOSTESS — EXACT 1:1 HEAD PARITY WITH PROTAGONIST!
  // ===========================================================================
  function drawTeaHostess(g, x, y, faceW, t, pourAmt) {
    const PF = getPF();
    const { ell, lerp } = getCore();
    const sc = faceW / 145;
    const breath = Math.sin(t * 1.7 + 1.0) * 1.8;

    g.save();
    g.translate(x, y + breath);

    const bw = 104 * sc;
    PF.gouache(g, [[-bw, 26 * sc], [bw, 26 * sc], [bw * 1.24, 215 * sc], [-bw * 1.20, 215 * sc]], {
      color: '#F4EDE0', rough: 1.8, smooth: true, grit: true,
      streaks: [{ color: '#DDD0BC', count: 14, width: 8 * sc, alpha: 0.34 }],
      outline: '#A8967C', outlineWidth: 1.5, outlineAlpha: 0.55, seed: 1301
    });
    PF.gouache(g, [[-bw * 0.78, 28 * sc], [bw * 0.78, 28 * sc], [bw * 0.96, 215 * sc], [-bw * 0.92, 215 * sc]], {
      color: '#3F6EA8', rough: 1.8, smooth: true, grit: true, gritThresh: 0.26, seed: 1302,
      streaks: [{ color: '#2B4E7A', count: 18, width: 7 * sc, alpha: 0.38 }, { color: '#78A6D4', count: 14, width: 6 * sc, alpha: 0.34 }],
      outline: '#223B60', outlineWidth: 1.5, outlineAlpha: 0.58
    });
    PF.handLine(g, [[-10 * sc, 32 * sc], [-10 * sc, 205 * sc]], { color: '#FAF5E8', width: 3.4 * sc, alpha: 0.85, seed: 1303 });
    PF.handLine(g, [[10 * sc, 32 * sc], [10 * sc, 205 * sc]], { color: '#FAF5E8', width: 3.4 * sc, alpha: 0.85, seed: 1304 });
    PF.gouache(g, [[-36 * sc, 24 * sc], [0, 48 * sc], [36 * sc, 24 * sc], [26 * sc, 16 * sc], [-26 * sc, 16 * sc]], {
      color: '#FAF5E8', smooth: true, outline: '#223B60', outlineWidth: 1.3, seed: 1306
    });
    PF.gouache(g, [[-17 * sc, -18 * sc], [17 * sc, -18 * sc], [19 * sc, 30 * sc], [-19 * sc, 30 * sc]], {
      color: '#ECC3B2', rough: 0.9, smooth: true, seed: 1305
    });

    // Pouring hand drawn cleanly on top of teapot handle in shot compositor

    const eyesMeet = smoothstepLocal(2.2, 3.1, t);
    paintPFStyleHead(g, 0, -64 * sc, faceW, t, {
      seed: 1350,
      hairCol: '#1C1B20',
      hairHi1: '#3F6EA8',
      hairStyle: 'bun',
      hatType: 'bai_scarf',
      earRing: '#E8EDF2',
      lookX: lerp(-0.65, -0.85, eyesMeet),
      lookY: lerp(0.55, 0.05, eyesMeet),
      happyEyes: smoothstepLocal(2.6, 3.3, t),
      smileAmt: lerp(0.65, 1.05, eyesMeet),
      tilt: lerp(-0.06, -0.02, eyesMeet)
    });

    g.restore();
  }

  // ===========================================================================
  // 4. S04 FLOWER ALLEY BAI FLOWER GRANNY
  // ===========================================================================
  function drawFlowerGranny(g, x, y, scale, t) {
    const PF = getPF();
    const { ell } = getCore();
    const { drawGouacheRose } = getWorld();
    const step = Math.sin(t * 3.8);
    const bob = Math.abs(step) * 3.5;

    g.save();
    g.translate(x, y - bob);
    g.scale(scale, scale);

    PF.gouache(g, [[12, -24], [62, -28], [52, 44], [14, 42]], {
      color: '#C89B62', rough: 1.6, grit: true, seed: 1401,
      streaks: [{ color: '#9C703B', count: 8, width: 3.5, alpha: 0.42 }]
    });
    drawGouacheRose(g, null, 28, -32, 11, '#DF5A72', '#F7A4B4', '#A62D46', 1402);
    drawGouacheRose(g, null, 48, -36, 12, '#F29F5E', '#FCE0B2', '#C26C2E', 1403);
    drawGouacheRose(g, null, 38, -46, 10, '#E24B74', '#F8A2BA', '#A8294C', 1404);

    PF.handLine(g, [[-8, 64], [-10 - step * 14, 122]], { color: '#2F3B4D', width: 9, alpha: 0.94, seed: 1405 });
    PF.handLine(g, [[8, 64], [10 + step * 14, 122]], { color: '#253040', width: 9, alpha: 0.94, seed: 1406 });
    PF.gouache(g, [[-26, -24], [24, -24], [32, 72], [-30, 72]], { color: '#456B94', smooth: true, grit: true, seed: 1407 });
    PF.gouache(g, [[-26, 20], [10, 20], [14, 72], [-28, 72]], { color: '#F6F1E5', smooth: true, seed: 1408 });

    PF.gouache(g, ell(-4, -48, 17, 17, 12), { color: '#F0C8B4', smooth: true, seed: 1409 });
    PF.gouache(g, [[-24, -56], [0, -72], [22, -56], [14, -44], [-18, -46]], { color: '#395C84', smooth: true, seed: 1410 });
    PF.handLine(g, [[-18, -54], [14, -54]], { color: '#D45258', width: 3.5, alpha: 0.9, seed: 1411 });
    PF.handLine(g, [[-14, -48], [-10, -51], [-6, -48]], { color: '#2B221E', width: 1.8, alpha: 0.88, seed: 1412 });
    g.restore();
  }

  // ===========================================================================
  // 5. S05 COMPANION CYCLIST — EXACT 1:1 HEAD PARITY WITH PROTAGONIST!
  // ===========================================================================
  function drawCompanionCyclist(g, assets, x, y, scale, t, wheelAng, lookAmt) {
    const PF = getPF();
    const { ell } = getCore();
    const bounce = Math.abs(Math.sin(t * 7.2 + 1.2)) * 3.5;

    g.save();
    g.translate(x, y - bounce);
    g.scale(scale, scale);

    const drawWheel = (wx, wy, r) => {
      g.save(); g.translate(wx, wy);
      g.strokeStyle = '#3A3430'; g.lineWidth = 6.5; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#ECE1CE'; g.lineWidth = 2.8; g.beginPath(); g.arc(0, 0, r - 4, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#7A7066'; g.lineWidth = 1.2; g.globalAlpha = 0.7;
      for (let i = 0; i < 8; i++) {
        const a = wheelAng + (i / 8) * Math.PI * 2;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * (r - 5), Math.sin(a) * (r - 5)); g.stroke();
      }
      g.restore();
    };
    const r = 58, rearX = -86, frontX = 90, wy = 104;
    drawWheel(rearX, wy, r);
    drawWheel(frontX, wy, r);
    const frameCol = '#D48A5A';
    PF.handLine(g, [[rearX, wy], [-10, wy + 5], [-38, wy - 74], [rearX, wy]], { color: frameCol, width: 5.5, alpha: 0.95, seed: 1501, taper: false });
    PF.handLine(g, [[-10, wy + 5], [54, wy - 70]], { color: frameCol, width: 5.5, alpha: 0.95, seed: 1502, taper: false });
    PF.handLine(g, [[frontX, wy], [52, wy - 96]], { color: frameCol, width: 5.5, alpha: 0.95, seed: 1503, taper: false });
    PF.handLine(g, [[52, wy - 96], [34, wy - 106]], { color: '#524A44', width: 4.5, alpha: 0.95, seed: 1504, taper: false });

    // Both pedaling olive-green trousers legs!
    const px = -10 + Math.cos(wheelAng + 1.0) * 20, py = wy + 4 + Math.sin(wheelAng + 1.0) * 20;
    const px2 = -10 - Math.cos(wheelAng + 1.0) * 20, py2 = wy + 4 - Math.sin(wheelAng + 1.0) * 20;
    PF.handLine(g, [[-26, 26], [px2 * 0.55, 64], [px2, py2]], { color: '#465A45', width: 10.5, alpha: 0.94, seed: 1505, taper: false });
    PF.gouache(g, ell(px2 + 6, py2 + 3, 12, 6, 8), { color: '#5E3D2B', smooth: true, seed: 1508 });
    PF.handLine(g, [[-20, 28], [px * 0.55 + 4, 64], [px, py]], { color: '#586E56', width: 11.5, alpha: 0.98, seed: 1506, taper: false });
    PF.gouache(g, ell(px + 6, py + 3, 12, 6, 8), { color: '#6E4A36', smooth: true, seed: 1507 });

    // Sculpted 3/4 leaning cream cardigan (NO blocky white pillow!) with terracotta inner stripe & waist contour
    PF.gouache(g, [[-44, -46], [28, -46], [36, 36], [10, 42], [-46, 38]], {
      color: '#F5ECE0', rough: 1.8, smooth: true, grit: true, outline: '#B8A286', outlineWidth: 1.5, seed: 1510,
      streaks: [{ color: '#DECBB4', count: 10, width: 5, alpha: 0.36 }]
    });
    PF.gouache(g, [[-6, -46], [18, -46], [22, 38], [-4, 38]], { color: '#E69B74', rough: 1.0, seed: 1509 });
    // Slender neck
    PF.gouache(g, [[-14, -66], [4, -66], [6, -44], [-14, -44]], { color: '#ECC3B2', smooth: true, seed: 1514 });
    // Fluttering coral scarf streaming behind in the Erhai wind!
    const scWave = Math.sin(t * 5.2) * 8;
    PF.gouache(g, [[-34, -48], [20, -48], [18, -34], [-34, -34]], { color: '#D86C5C', smooth: true, grit: true, seed: 1511 });
    PF.gouache(g, [[-28, -42], [-88, -32 + scWave], [-82, -16 + scWave], [-24, -30]], { color: '#C65B4B', smooth: true, seed: 1519 });
    // Both arms reaching clearly forward so hands grip handlebar bar-ends at (34, -2) & (44, -6)!
    PF.handLine(g, [[12, -34], [26, -18], [40, -6]], { color: '#DECBB4', width: 13, alpha: 0.95, seed: 1518, taper: false });
    PF.gouache(g, ell(42, -6, 7, 5.5, 8), { color: '#E8BCAA', smooth: true, seed: 1523 });
    PF.handLine(g, [[-24, -34], [4, -14], [32, -2]], { color: '#B8A286', width: 17, alpha: 0.65, seed: 1512, taper: false });
    PF.handLine(g, [[-24, -34], [4, -14], [32, -2]], { color: '#F5ECE0', width: 14, alpha: 0.98, seed: 1522, taper: false });
    PF.gouache(g, ell(34, -2, 7.8, 6.2, 8), { color: '#F2C9B4', smooth: true, outline: '#A66B58', outlineWidth: 1.1, seed: 1513 });

    paintPFStyleHead(g, -6, -90, 99, t, {
      seed: 1550,
      hairCol: '#3B2820',
      hairHi1: '#684634',
      hairHi2: '#8B5A3C',
      hairStyle: 'short_wave',
      hatType: 'beret',
      lookX: 0.65,
      lookY: -0.1,
      happyEyes: lookAmt,
      smileAmt: 0.85 + lookAmt * 0.2,
      tilt: Math.sin(t * 2.1) * 0.03
    });

    g.restore();
  }

  // ===========================================================================
  // 6. S07 PICNIC COMPANION — EXACT 1:1 HEAD & BODY PARITY WITH PROTAGONIST!
  // ===========================================================================
  function drawCompanionPicnic(g, x, y, scale, t, laughAmt) {
    const PF = getPF();
    const { ell, lerp } = getCore();
    const breath = Math.sin(t * 2.0 + 0.7) * 1.6;
    const leanIn = lerp(-0.04, -0.11, laughAmt);

    g.save();
    g.translate(x, y + breath);
    g.scale(scale, scale);

    PF.gouache(g, [[-68, 58], [62, 56], [74, 86], [-72, 88]], {
      color: '#556C56', rough: 1.8, smooth: true, grit: true, outline: '#3A4D3B', outlineWidth: 1.4, seed: 1601,
      streaks: [{ color: '#3E5340', count: 10, width: 6, alpha: 0.36 }]
    });

    g.save();
    g.rotate(leanIn);
    // Tailored knit cardigan silhouette (clear shoulders & natural waist — NO rice-ball cone!)
    PF.gouache(g, [[-48, -48], [48, -48], [58, 68], [34, 74], [-34, 74], [-56, 68]], {
      color: '#F5ECE0', rough: 1.8, smooth: true, grit: true, gritThresh: 0.26,
      streaks: [{ color: '#DECBB4', count: 14, width: 6, alpha: 0.38 }, { color: '#FFFBF4', count: 10, width: 5, alpha: 0.36 }],
      outline: '#B8A286', outlineWidth: 1.5, outlineAlpha: 0.60, seed: 1602,
      customClip: (cg) => {
        for (let kx = -36; kx <= 36; kx += 24) {
          PF.handLine(cg, [[kx, -44], [kx * 1.08, 72]], { color: '#CBB89E', width: 1.1, alpha: 0.45, seed: 1620 + kx });
        }
      }
    });
    PF.gouache(g, [[-16, -48], [16, -48], [18, 72], [-18, 72]], { color: '#E8A07A', rough: 1.0, seed: 1603 });
    PF.gouache(g, [[-40, -52], [40, -52], [36, -30], [-36, -30]], {
      color: '#D86C5C', rough: 1.4, smooth: true, grit: true, outline: '#9C4236', outlineWidth: 1.3, seed: 1604
    });
    PF.gouache(g, [[-10, -68], [10, -68], [11, -44], [-11, -44]], { color: '#ECC3B2', smooth: true, seed: 1605 });

    // Left arm actively reaching over toward the sketchbook to point & admire it!
    const pointX = lerp(-96, -112, laughAmt), pointY = lerp(24, 10, laughAmt);
    PF.handLine(g, [[-46, -34], [-72, 2], [pointX, pointY]], { color: '#DECBB4', width: 18, alpha: 0.72, seed: 1606, taper: false, smooth: true });
    PF.handLine(g, [[-46, -34], [-72, 2], [pointX, pointY]], { color: '#F5ECE0', width: 14, alpha: 0.98, seed: 1607, taper: false, smooth: true });
    PF.gouache(g, ell(pointX - 6, pointY - 2, 8.5, 6.2, 10, -0.2), { color: '#F2C9B4', smooth: true, outline: '#A66B58', outlineWidth: 1.1, seed: 1608 });

    // Right arm gracefully planted on the picnic blanket supporting her lean toward the sketchbook!
    PF.handLine(g, [[46, -34], [72, 16], [84, 72]], { color: '#DECBB4', width: 18, alpha: 0.72, seed: 1609, taper: false, smooth: true });
    PF.handLine(g, [[46, -34], [72, 16], [84, 72]], { color: '#F5ECE0', width: 14, alpha: 0.98, seed: 1610, taper: false, smooth: true });
    PF.gouache(g, ell(86, 76, 9.0, 6.2, 10, 0.1), { color: '#F2C9B4', smooth: true, outline: '#A66B58', outlineWidth: 1.1, seed: 1611 });

    paintPFStyleHead(g, 0, -90, 99, t, {
      seed: 1650,
      hairCol: '#3B2820',
      hairHi1: '#684634',
      hairHi2: '#8B5A3C',
      hairStyle: 'short_wave',
      hatType: 'beret',
      earRing: '#E8B848',
      lookX: -0.78,
      lookY: lerp(0.35, 0.05, laughAmt),
      happyEyes: laughAmt,
      smileAmt: lerp(0.65, 1.10, laughAmt),
      tilt: -0.05
    });

    g.restore();
    g.restore();
  }

  root.DaliCast = {
    paintPFStyleHead,
    drawFreePuffin,
    drawCityCommuter,
    drawTeaHostess,
    drawFlowerGranny,
    drawCompanionCyclist,
    drawCompanionPicnic
  };
})(window);
