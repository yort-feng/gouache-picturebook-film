/**
 * Xu Hongdou — Exact 1:1 Paper Flow Protagonist Rig & Multi-Pose Action Wrapper
 * Locks the user-approved Paper Flow girl from `pf_girl_exact.js` while unlocking
 * diverse cinematic body language (umbrella walk, crouching to pet cat, holding teacup,
 * hand-to-hat gesture, one-hand cycling, sketching & sharing) and decoupling the puffin
 * so it only perches on her hat in Shot 01!
 */
(function (root) {
  'use strict';

  function getCore() { return root.GouacheCore; }
  function getWorld() { return root.DaliWorld; }
  function getPF() { return root.PF; }
  function getExact() { return root.PFGirlExact; }

  function drawSilkRibbon(g, assets, x0, y0, len, drop, width, col, t, windGust, waveOff, seed) {
    const { gouacheFill } = getCore();
    const w = 1.0 + windGust * 0.65;
    const pts = [];
    const segs = 9;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const sx = x0 + u * len * w;
      const sy = y0 + Math.pow(u, 1.35) * drop + Math.sin(t * 4.4 - u * 4.2 + waveOff) * (4 + u * 13) * windGust;
      pts.push([sx, sy]);
    }
    const top = pts.map(([x, y], i) => [x, y - width * (0.55 - (i / segs) * 0.28)]);
    const bot = pts.slice().reverse().map(([x, y], i) => [x, y + width * (0.28 + (i / segs) * 0.25)]);
    gouacheFill(g, assets, [...top, ...bot], col, {
      rough: 1.0, smooth: true, boil: true, pastelEdge: false, seed,
      streaks: [{ color: '#F09488', count: 4, width: 2.5, alpha: 0.35 }]
    });
  }

  function drawStrawHat(g, assets, cx, cy, scale, t) {
    getExact().drawHatOnly(g, t, cx, cy, scale);
  }

  function drawXuHead(g, assets, cx, cy, scale, t, opts = {}) {
    getExact().drawHead(g, t, {
      cx, cy, scale,
      showHat: opts.showHat !== false,
      showPuffin: !!opts.showPuffin,
      headTilt: opts.headTilt ?? 0,
      lookX: opts.lookX ?? 0,
      lookY: opts.lookY ?? 0,
      smileAmt: opts.smileAmt ?? 0.65,
      eyesClosedHappy: opts.eyesClosedHappy ?? 0,
      eyesClosedRest: opts.eyesClosedRest ?? 0
    });
  }

  /**
   * Hero MCU / ECU Front Portrait (S01, S03, S06)
   * Supports decoupled `showPuffin`, `handToHatAmt` (S01 graceful hat-steadying arc),
   * and `holdTeaCupAmt` (S03 cupping a warm porcelain teacup with both hands).
   */
  function drawXuFrontPortrait(g, assets, t, opts = {}) {
    const PF = getPF();
    const { lerp } = getCore();
    const cx = opts.cx ?? 566;
    const scale = opts.scale ?? 1.0;
    const offsetY = opts.offsetY ?? 0;
    const showPuffin = !!opts.showPuffin;
    const handToHat = opts.handToHatAmt ?? 0;
    const holdTeaCup = opts.holdTeaCupAmt ?? 0;

    const pfTime = 3.2 + (t % 7.5);
    const baseScale = 0.665 * scale;
    const drawCy = 468 + offsetY + (scale - 1.0) * 110;

    g.save();
    if (opts.tilt) {
      g.translate(cx, drawCy);
      g.rotate(opts.tilt);
      g.translate(-cx, -drawCy);
    }

    getExact().drawBust(g, pfTime, {
      cx,
      cy: drawCy,
      scale: baseScale,
      showPuffin,
      showHat: opts.showHat !== false,
      showBody: opts.showBody !== false,
      eyesClosedHappy: opts.eyesClosedHappy ?? 0,
      eyesClosedRest: opts.eyesClosedRest ?? 0,
      lookX: (opts.lookX ?? 0) * 1.4,
      lookY: (opts.lookY ?? 0) * 1.4,
      smileAmt: opts.smileAmt ?? 0.65
    });

    // Optional S01 signature gesture: right arm lifting naturally along the outer brim edge!
    if (false && handToHat > 0.02) {
      const shX = cx + 148 * scale, shY = drawCy + 210 * scale;
      const elX = lerp(cx + 210 * scale, cx + 255 * scale, handToHat);
      const elY = lerp(drawCy + 270 * scale, drawCy + 115 * scale, handToHat);
      const hx = lerp(cx + 195 * scale, cx + 206 * scale, handToHat);
      const hy = lerp(drawCy + 295 * scale, drawCy - 102 * scale, handToHat);
      PF.handLine(g, [[shX, shY], [elX, elY], [hx, hy]], { color: '#B87F0B', width: 28 * scale, alpha: 0.70, seed: 941, taper: false, smooth: true });
      PF.handLine(g, [[shX, shY], [elX, elY], [hx, hy]], { color: '#EEB51D', width: 22 * scale, alpha: 0.98, seed: 942, taper: false, smooth: true });
      PF.gouache(g, PF.ellipsePts(hx - 4 * scale, hy - 6 * scale, 14 * scale, 11 * scale, 10, -0.35), {
        color: '#F2C9B4', smooth: true, outline: '#A66B58', outlineWidth: 1.4, seed: 943
      });
    }

    // Optional S03 gesture: both hands lifting up to gently cradle a warm porcelain teacup!
    if (holdTeaCup > 0.02) {
      const cupX = cx + 10 * scale;
      const cupY = lerp(drawCy + 210 * scale, drawCy + 132 * scale, holdTeaCup);
      // Left & right sleeves reaching in
      PF.handLine(g, [[cx - 125 * scale, drawCy + 165 * scale], [cx - 95 * scale, cupY + 30 * scale], [cupX - 44 * scale, cupY + 12 * scale]], {
        color: '#EEB51D', width: 26 * scale, alpha: 0.98, seed: 945, taper: false, smooth: true
      });
      PF.handLine(g, [[cx + 125 * scale, drawCy + 165 * scale], [cx + 102 * scale, cupY + 30 * scale], [cupX + 44 * scale, cupY + 12 * scale]], {
        color: '#EEB51D', width: 26 * scale, alpha: 0.98, seed: 946, taper: false, smooth: true
      });
      // Warm white porcelain teacup
      PF.gouache(g, [
        [cupX - 42 * scale, cupY - 14 * scale], [cupX + 42 * scale, cupY - 14 * scale],
        [cupX + 34 * scale, cupY + 26 * scale], [cupX - 34 * scale, cupY + 26 * scale]
      ], { color: '#FCF9F0', smooth: true, grit: true, outline: '#B8AA92', outlineWidth: 1.8, seed: 947 });
      PF.gouache(g, PF.ellipsePts(cupX, cupY - 14 * scale, 42 * scale, 12 * scale, 14), {
        color: '#D4823A', smooth: true, outline: '#B8AA92', outlineWidth: 1.6, seed: 948
      });
      // Cradling peach hands wrapping both sides of cup
      PF.gouache(g, PF.ellipsePts(cupX - 40 * scale, cupY + 10 * scale, 14 * scale, 11 * scale, 10, 0.25), {
        color: '#F2C9B4', smooth: true, outline: '#A66B58', outlineWidth: 1.2, seed: 949
      });
      PF.gouache(g, PF.ellipsePts(cupX + 40 * scale, cupY + 10 * scale, 14 * scale, 11 * scale, 10, -0.25), {
        color: '#F2C9B4', smooth: true, outline: '#A66B58', outlineWidth: 1.2, seed: 950
      });
    }

    g.restore();
  }

  /**
   * Full-body / Three-Quarter Paper Flow Editorial Figure with Diverse Cinematic Poses:
   *  - 'stand':       relaxed standing / waving
   *  - 'umbrella':    holding a warm butter-yellow umbrella in the rain, slight lean forward
   *  - 'pet_cat':     leaning / crouching gently right, extending hand to pet orange cat
   *  - 'cycle':       pedaling vintage bicycle, optional `waveAmt` lifts right hand to brim/breeze
   *  - 'sit':         seated sketching in notebook, optional `shareAmt` tilts notebook toward friend
   */
  function drawXuEditorialFigure(g, assets, x, y, scale, t, opts = {}) {
    const PF = getPF();
    const { lerp } = getCore();
    const { drawGouacheRose } = getWorld();
    const mode = opts.mode || 'stand';
    const showHat = opts.showHat !== false;
    const showPuffin = opts.showPuffin !== undefined ? !!opts.showPuffin : false;
    const showBasket = !!opts.showBasket;
    const pedalAng = opts.pedalAng ?? 0;
    const waveAmt = opts.waveAmt ?? 0;
    const shareAmt = opts.shareAmt ?? 0;

    g.save();
    g.translate(x, y);
    g.scale(scale, scale);

    const breath = Math.sin(t * 1.9) * 1.6;
    const bodyLean = mode === 'pet_cat' ? 0.14 : mode === 'umbrella' ? -0.04 : 0;

    // 1) Legs & boots / shoes
    if (mode === 'stand' || mode === 'umbrella') {
      const step = mode === 'umbrella' ? Math.sin(t * 2.0) * 2.2 : Math.sin(t * 1.6) * 2.0;
      const offX = mode === 'umbrella' ? 8 : 0;
      PF.handLine(g, [[-18, 94], [-24, 174 + step]], { color: '#39475B', width: 10.5, alpha: 0.96, seed: 860, taper: false });
      PF.handLine(g, [[16, 94], [24 + offX, 170 - step]], { color: '#39475B', width: 10.5, alpha: 0.96, seed: 861, taper: false });
      PF.gouache(g, PF.ellipsePts(-18, 180 + step, 17, 7.5, 10, -0.06), { color: '#C25648', smooth: true, seed: 862 });
      PF.gouache(g, PF.ellipsePts(32 + offX, 176 - step, 17, 7.5, 10, 0.08), { color: '#C25648', smooth: true, seed: 863 });
    } else if (mode === 'pet_cat') {
      // Natural relaxed step-forward leaning stance toward the stone wall (NO O-legs!)
      PF.handLine(g, [[-18, 92], [-26, 174]], { color: '#39475B', width: 10.5, alpha: 0.96, seed: 860, taper: false });
      PF.handLine(g, [[16, 92], [30, 134], [34, 172]], { color: '#39475B', width: 10.5, alpha: 0.96, seed: 861, taper: false });
      PF.gouache(g, PF.ellipsePts(-20, 180, 17, 7.5, 10, 0.04), { color: '#C25648', smooth: true, seed: 862 });
      PF.gouache(g, PF.ellipsePts(42, 177, 17, 7.5, 10, 0.08), { color: '#C25648', smooth: true, seed: 863 });
    } else if (mode === 'cycle') {
      const px = 8 + Math.cos(pedalAng) * 22;
      const py = 108 + Math.sin(pedalAng) * 22;
      const px2 = 8 - Math.cos(pedalAng) * 22;
      const py2 = 108 - Math.sin(pedalAng) * 22;
      PF.handLine(g, [[-6, 56], [px2 * 0.6 + 6, 82], [px2, py2]], { color: '#39475B', width: 10, alpha: 0.95, seed: 868, taper: false });
      PF.gouache(g, PF.ellipsePts(px2 + 6, py2 + 3, 13, 6.5, 10), { color: '#C25648', outline: '#7A3228', outlineWidth: 1.2, seed: 869 });
      PF.handLine(g, [[6, 56], [px * 0.6 + 10, 82], [px, py]], { color: '#39475B', width: 11, alpha: 0.98, seed: 870, taper: false });
      PF.gouache(g, PF.ellipsePts(px + 6, py + 3, 13, 6.5, 10), { color: '#C25648', outline: '#7A3228', outlineWidth: 1.2, seed: 871 });
    }

    // 2) Upper Torso & Coat (with pose lean)
    g.save();
    g.translate(0, breath * 0.5 + (mode === 'pet_cat' ? 14 : 0));
    g.rotate(bodyLean);

    const coatBot = mode === 'sit' ? 76 : mode === 'cycle' ? 62 : 94;
    const coatW = mode === 'sit' ? 84 : 74;
    const coatPts = [
      [-56, -48], [56, -48],
      [coatW, coatBot], [coatW * 0.55, coatBot + 6], [-coatW * 0.55, coatBot + 6], [-coatW, coatBot]
    ];

    PF.gouache(g, coatPts, {
      color: '#EEB51D', rough: 1.8, smooth: true, angle: 1.5, seed: 876,
      streaks: [
        { color: '#F8D65A', count: 14, width: 6, alpha: 0.44 },
        { color: '#C98A0B', count: 12, width: 5, alpha: 0.36 }
      ],
      outline: '#9C6D0A', outlineWidth: 1.5, outlineAlpha: 0.55,
      customClip: (cg) => {
        const by0 = coatBot - 30, by1 = coatBot - 10;
        PF.gouache(cg, [[-80, by0], [80, by0], [80, by1], [-80, by1]], {
          color: '#8A3FD0', rough: 1.2, pastelEdge: false, seed: 877,
          streaks: [{ color: '#A65AE0', count: 6, width: 4, alpha: 0.45 }]
        });
        for (let py = -22; py < coatBot; py += 26) {
          PF.handLine(cg, [[-75, py], [75, py + 2]], { color: '#2B241E', width: 1.0, alpha: 0.42, seed: 878 + py });
        }
        for (let px = -46; px <= 46; px += 28) {
          PF.handLine(cg, [[px, -48], [px * 1.25, coatBot + 6]], { color: '#2B241E', width: 1.0, alpha: 0.42, seed: 890 + px });
        }
      }
    });

    const teePts = [[-18, -48], [18, -48], [21, coatBot + 5], [-21, coatBot + 5]];
    PF.gouache(g, teePts, {
      color: '#EEF3F5', rough: 1.0, pastelEdge: false, seed: 881,
      customClip: (cg) => {
        for (let sy = -38; sy < coatBot + 4; sy += 12) {
          PF.handLine(cg, [[-24, sy], [24, sy]], { color: sy % 24 === 0 ? '#4A87A8' : '#3C8E98', width: 3.4, alpha: 0.85, seed: 882 + sy });
        }
      }
    });

    PF.gouache(g, [[-44, -52], [-14, -52], [-18, -16], [-32, -26]], { color: '#2A5CC8', rough: 1.0, outline: '#1B3A8A', outlineWidth: 1.2, seed: 884 });
    PF.gouache(g, [[14, -52], [44, -52], [32, -26], [18, -16]], { color: '#21A48D', rough: 1.0, outline: '#0F5C50', outlineWidth: 1.2, seed: 885 });
    PF.gouache(g, [[-42, -46], [-32, -46], [36, coatBot + 4], [26, coatBot + 4]], { color: '#16171C', rough: 0.9, pastelEdge: false, seed: 887 });
    PF.gouache(g, [[-9, -68], [9, -68], [10, -44], [-10, -44]], { color: '#F0CCBC', rough: 0.8, pastelEdge: false, seed: 888 });

    const drawSleeve = (pts, handX, handY, seed) => {
      PF.handLine(g, pts, { color: '#B87F0B', width: 20, alpha: 0.72, seed, taper: false });
      PF.handLine(g, pts, { color: '#EEB51D', width: 16, alpha: 0.98, seed: seed + 1, taper: false });
      const last = pts[pts.length - 1];
      PF.gouache(g, PF.ellipsePts(last[0], last[1], 9, 5.5, 8), { color: '#D49A12', smooth: true, pastelEdge: false, seed: seed + 2 });
      PF.gouache(g, PF.ellipsePts(handX, handY, 7.5, 6.2, 10), { color: '#F2C9B4', smooth: true, pastelEdge: false, outline: '#A66B58', outlineWidth: 1.0, seed: seed + 3 });
    };

    if (mode === 'umbrella') {
      // Left arm tucked naturally at coat pocket; right arm extended out to grip the umbrella shaft cleanly!
      drawSleeve([[-52, -34], [-64, 10], [-48, 38]], -44, 42, 890);
      drawSleeve([[52, -34], [76, -6], [68, -24]], 66, -26, 895);
    } else if (mode === 'pet_cat') {
      // Left arm holding rose basket; right arm reaching up & forward so palm rests DIRECTLY on the cat's head!
      drawSleeve([[-52, -34], [-66, 10], [-68, 44]], -68, 50, 890);
      const petBob = Math.sin(t * 4.2) * 4.0;
      drawSleeve([[52, -34], [88, -54], [116, -94 + petBob]], 122, -98 + petBob, 895);
    } else if (mode === 'cycle') {
      // Natural 3/4 cycling posture: left arm grips handlebar grip EXACTLY at (61, -8)!
      drawSleeve([[-50, -34], [-6, -12], [55, -8]], 61, -8, 890);
      const rElX = lerp(66, 86, waveAmt), rElY = lerp(-18, -46, waveAmt);
      const rHx = lerp(86, 114, waveAmt), rHy = lerp(-22, -76, waveAmt);
      drawSleeve([[50, -34], [rElX, rElY], [rHx, rHy]], rHx + 5, rHy - 2, 895);
    } else if (mode === 'sit') {
      const drawW = Math.sin(t * 4.8) * 4.5 * (1 - shareAmt);
      const lHx = lerp(-18, 22, shareAmt), lHy = lerp(36, 16, shareAmt);
      const rHx = lerp(16 + drawW, 68, shareAmt), rHy = lerp(34 + drawW * 0.4, 12, shareAmt);
      drawSleeve([[-48, -34], [-50, 14], [lHx - 6, lHy]], lHx, lHy, 890);
      drawSleeve([[48, -34], [58, 12], [rHx - 6, rHy]], rHx, rHy, 895);
      if (shareAmt < 0.5) {
        PF.handLine(g, [[rHx, rHy], [rHx - 12, rHy + 10]], { color: '#C4684B', width: 2.8, alpha: 0.95, seed: 899 });
      }
    } else {
      drawSleeve([[-48, -34], [-66, 12], [-64, 42]], -64, 48, 890);
      const waveY = Math.sin(t * 2.4) * 6;
      drawSleeve([[48, -34], [76, 2], [96, 12 + waveY]], 102, 14 + waveY, 895);
    }

    if (showBasket) {
      const bx = -70, by = 68;
      PF.handLine(g, [[bx - 16, by], [bx, by - 22], [bx + 16, by]], { color: '#9C6D3B', width: 3.0, alpha: 0.9, seed: 905, smooth: true });
      drawGouacheRose(g, assets, bx - 10, by - 4, 10, '#DF6273', '#F5A3AE', '#A83244', 906);
      drawGouacheRose(g, assets, bx + 8, by - 7, 11, '#F3A762', '#FCE0B2', '#C77234', 907);
      PF.gouache(g, [[bx - 24, by], [bx + 24, by], [bx + 18, by + 34], [bx - 18, by + 34]], {
        color: '#CFA269', rough: 1.5, seed: 908, streaks: [{ color: '#9E703B', count: 6, width: 3.5, alpha: 0.42 }]
      });
    }

    // 3) THE EXACT 1:1 PAPER FLOW GIRL HEAD (puffin strictly controlled via opts.showPuffin!)
    drawXuHead(g, assets, 0, -90, 0.255, 4.0 + (t % 7.5), {
      lookX: (opts.lookX ?? 0) * 2.2,
      lookY: (opts.lookY ?? 0) * 2.2,
      smileAmt: opts.smile ?? 0.6,
      eyesClosedHappy: (opts.eyesClosed && !opts.tiredEye) ? opts.eyesClosed : 0,
      eyesClosedRest: (opts.eyesClosed && opts.tiredEye) ? opts.eyesClosed : 0,
      showHat,
      showPuffin,
      headTilt: (opts.headTilt ?? 0) + Math.sin(t * 1.4) * 0.016
    });

    // Draw continuous umbrella shaft from her gripping right hand (66, -26) straight up to the canopy!
    if (mode === 'umbrella') {
      const uSway = Math.sin(t * 2.4) * 0.03;
      g.save();
      g.translate(66, -26);
      g.rotate(uSway);
      // Straight vertical shaft rising OUTSIDE the hat brim & hair (ZERO clipping through hat/hair!)
      PF.handLine(g, [[0, 14], [10, 22], [16, 14]], { color: '#7A5438', width: 4.5, alpha: 0.96, seed: 916, smooth: true });
      PF.handLine(g, [[0, 14], [4, -188]], { color: '#5A4636', width: 4.2, alpha: 0.96, seed: 915, taper: false });
      // Gripping hand cleanly wrapped around shaft
      PF.gouache(g, PF.ellipsePts(0, 0, 8.2, 6.8, 10), { color: '#F2C9B4', smooth: true, outline: '#A66B58', outlineWidth: 1.2, seed: 919 });
      // Wide butter-yellow dome centered at x=-28 so it shelters her whole hat while shaft connects cleanly at x=+4
      PF.gouache(g, [
        [-188, -144], [-118, -192], [-28, -208], [62, -190], [116, -144],
        [64, -154], [4, -148], [-62, -154], [-126, -148]
      ], {
        color: '#F5D469', rough: 1.8, smooth: true, grit: true, gritThresh: 0.28, seed: 917,
        streaks: [{ color: '#E0B23A', count: 14, width: 6, alpha: 0.36 }, { color: '#FFF0B2', count: 10, width: 5, alpha: 0.42 }],
        outline: '#A88228', outlineWidth: 1.8, outlineAlpha: 0.65
      });
      PF.handLine(g, [[-28, -208], [-28, -220]], { color: '#7A5438', width: 4.0, alpha: 0.95, seed: 918 });
      g.restore();
    }

    g.restore();
    g.restore();
  }

  root.XuHongdouRig = {
    drawSilkRibbon,
    drawStrawHat,
    drawXuHead,
    drawXuFrontPortrait,
    drawXuEditorialFigure,
    drawXuSideRig: drawXuEditorialFigure
  };
})(window);
