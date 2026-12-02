/**
 * Dali Wind Film — Act 3 Shots (S07–S09) — Multi-Character & Rich Acting Edition
 * S07 (29.5–35.0s): 暮色草坡 · 结伴写生 (Protagonist sharing sketchbook + caramel-beret friend laughing + free puffin by basket!)
 * S08 (35.0–41.5s): 洱海日落 · 扶帽背影 (Solitary hat-holding silhouette + free puffin soaring into golden sunset!)
 * S09 (41.5–48.0s): 星夜暖灯 · 窗内欢聚 (Warm silhouettes of friends sharing tea inside window + free puffin perched on eaves!)
 */
(function (root) {
  'use strict';

  function createAct3Shots(deps) {
    const { PF, Core, World, Rig, Cast, ASSETS, W, H } = deps;
    const {
      mulberry32, lerp, smoothstep,
      gouacheFill, softWash, ell, handLine
    } = Core;

    // =========================================================================
    // S07 (29.5–35.0s): 暮色草坡 · 结伴写生 (SHARING SKETCHBOOK + PICNIC FRIEND + FREE PUFFIN!)
    // =========================================================================
    function drawShot07(g, lt, dur) {
      const pan = lerp(-34, 34, smoothstep(0, dur, lt));
      g.drawImage(ASSETS.duskPaper, 0, 0);
      World.drawCloud(g, ASSETS, 220, 102, 155, 34, 18, lt, 8101, '#FFF3DF', '#E2B49E');
      World.drawCloud(g, ASSETS, 840, 118, 175, 36, 15, lt, 8102, '#FFF0D8', '#D9A89C');

      World.drawCangshanAndErhai(g, ASSETS, lt, { mood: 'dusk', panX: pan, horizonY: 368, lakeBottom: 515 });

      const gDrift = lerp(0, -180, lt / dur);
      World.drawTinyBird(g, 890 + gDrift, 255, 1.15, 0.4, lt, '#4E4152');
      World.drawTinyBird(g, 1025 + gDrift * 1.1, 290, 0.92, 1.8, lt, '#4E4152');
      World.drawTinyBird(g, 1140 + gDrift * 0.9, 240, 0.78, 2.9, lt, '#4E4152');

      const duskHill = PF.bakeLayer('s07_hill', 1520, 310, (hg) => {
        PF.field(hg, [[0, 15], [415, 36], [775, 94], [1135, 80], [1500, 58], [1500, 310], [0, 310]],
          ['#8DA36C', '#697E52', '#C6BF86', '#5A6D47', '#D9C792'],
          { seed: 8110, angle: -0.10, count: 185, lenMin: 22, lenMax: 64, wMin: 6, wMax: 14, flowers: 30, flowerColors: ['#FFF4D6', '#F4CA74', '#E89298'] }
        );
      });
      const hOff = pan * 0.6;
      g.drawImage(duskHill, -95 + hOff, 430);

      const sbX = hOff * 0.5;

      // Cozy plaid picnic blanket on the dusk grass
      PF.gouache(g, [[275 + sbX, 585], [845 + sbX, 578], [895 + sbX, 668], [230 + sbX, 675]], {
        color: '#F3E7D2', rough: 1.8, grit: true, seed: 8115,
        streaks: [{ color: '#D49A7A', count: 18, width: 6, alpha: 0.34 }]
      });

      // Acting beats: sketch (0-2.6s) -> hold up & share sketchbook toward friend (2.6-5.5s)!
      const shareAmt = smoothstep(2.5, 3.6, lt);
      const laughAmt = smoothstep(3.1, 4.2, lt);

      // Caramel-beret companion leaning in curiously to see her sketch, then laughing!
      Cast.drawCompanionPicnic(g, 735 + sbX, 504, 1.18, lt, laughAmt);

      // Protagonist sketching & turning to share sketchbook with friend (NO hat puffin!)
      Rig.drawXuEditorialFigure(g, ASSETS, 455 + sbX, 504, 1.18, lt, {
        mode: 'sit',
        lookX: lerp(1.5, 7.0, shareAmt),
        lookY: lerp(4.2, 0.2, shareAmt),
        wind: 0.65,
        smile: lerp(0.75, 1.15, laughAmt),
        eyesClosed: laughAmt * 0.8,
        showHat: true,
        showPuffin: false,
        shareAmt,
        headTilt: lerp(0.06, -0.05, shareAmt)
      });

      // Sketchbook moves smoothly toward the companion as she shares it!
      const bookX = lerp(472, 548, shareAmt) + sbX;
      const bookY = lerp(552, 528, shareAmt);
      const pageFlip = Math.sin(lt * 2.8) * 14 * (1 - shareAmt * 0.7);
      gouacheFill(g, ASSETS, [[bookX - 48, bookY], [bookX + 54, bookY - 6], [bookX + 62, bookY + 66], [bookX - 42, bookY + 72]], '#FAF5E8', {
        rough: 1.2, edgeColor: '#B8A68E', edgeWidth: 1.8, seed: 8120
      });
      gouacheFill(g, ASSETS, [[bookX + 4, bookY - 3], [bookX + 56, bookY - 16 - Math.max(0, pageFlip)], [bookX + 64, bookY + 56 - Math.max(0, pageFlip * 0.5)], [bookX + 8, bookY + 68]], '#FFFDF7', {
        rough: 1.2, edgeColor: '#C4B39B', edgeWidth: 1.4, seed: 8121
      });
      const sketchU = smoothstep(0.3, 2.8, lt);
      // Real miniature watercolor painting of Cangshan, Erhai & fluffy clouds inside her sketchbook!
      if (sketchU > 0.15) {
        gouacheFill(g, ASSETS, [[bookX - 36, bookY + 10], [bookX + 46, bookY + 6], [bookX + 50, bookY + 38], [bookX - 34, bookY + 42]], '#B6D2E4', { rough: 0.8, pastelEdge: false, alpha: 0.72 * sketchU, seed: 8122 });
        gouacheFill(g, ASSETS, [[bookX - 34, bookY + 40], [bookX - 12, bookY + 20], [bookX + 8, bookY + 30], [bookX + 30, bookY + 16], [bookX + 48, bookY + 36]], '#7A8EA8', { rough: 0.8, pastelEdge: false, alpha: 0.85 * sketchU, seed: 8123 });
        gouacheFill(g, ASSETS, [[bookX - 34, bookY + 38], [bookX + 48, bookY + 34], [bookX + 50, bookY + 54], [bookX - 32, bookY + 58]], '#7BA4C4', { rough: 0.8, pastelEdge: false, alpha: 0.78 * sketchU, seed: 8124 });
        gouacheFill(g, ASSETS, ell(bookX + 18, bookY + 16, 12, 5, 8), '#FFFDF8', { smooth: true, pastelEdge: false, alpha: 0.9 * sketchU, seed: 8128 });
      }

      // Woven rattan picnic basket with arched handle & cross-hatch weave!
      PF.handLine(g, [[304 + sbX, 578], [337 + sbX, 536], [370 + sbX, 578]], { color: '#8F6232', width: 4.5, alpha: 0.94, seed: 8129, smooth: true });
      gouacheFill(g, ASSETS, [[292 + sbX, 578], [382 + sbX, 578], [372 + sbX, 648], [302 + sbX, 648]], '#CFA168', {
        rough: 1.6, edgeColor: '#8F6232', edgeWidth: 1.8, seed: 8125, streaks: [{ color: '#9E703C', count: 10, width: 4, alpha: 0.4 }]
      });
      for (let by = 594; by <= 634; by += 14) PF.handLine(g, [[296 + sbX, by], [378 + sbX, by]], { color: '#8F6232', width: 1.5, alpha: 0.55, seed: 8130 + by });
      for (let bx = 312; bx <= 362; bx += 16) PF.handLine(g, [[bx + sbX, 580], [bx + sbX, 646]], { color: '#8F6232', width: 1.4, alpha: 0.50, seed: 8135 + bx });
      World.drawGouacheRose(g, ASSETS, 318 + sbX, 566, 13, '#DF6273', '#F5A3AE', '#A83244', 8126);
      World.drawGouacheRose(g, ASSETS, 350 + sbX, 562, 14, '#F3A762', '#FCE0B2', '#C77234', 8127);
      Cast.drawFreePuffin(g, 242 + sbX, 608, 0.95, lt, { pose: 'perch', dir: -1 });

      const duskGrass = ['#556842', '#7E8D56', '#465838'];
      [[62, 686], [164, 712], [755, 696], [892, 710], [1038, 684], [1185, 706]].forEach(([x, y], i) => {
        World.drawGrassTuft(g, x + hOff, y, 7, 36, 86, 1.3, lt, 8140 + i * 7, duskGrass);
      });
      for (let i = 0; i < 4; i++) {
        const px = ((140 + i * 310 + lt * 145) % 1420) - 60;
        const py = 240 + i * 85 + Math.sin(lt * 2.5 + i) * 26;
        World.drawPetal(g, ASSETS, px, py, 11, 7.2, lt * 2.3 + i, '#E0527A', 0.86, 8160 + i);
      }
    }

    // =========================================================================
    // S08 (35.0–41.5s): 洱海日落 · 扶帽背影 (SOLITARY SILHOUETTE + PUFFIN SOARING INTO SUNSET!)
    // =========================================================================
    function drawShot08(g, lt, dur) {
      g.drawImage(ASSETS.duskPaper, 0, 0);

      softWash(g, 640, 300, 440, 230, '#FFD48A', 0.65);
      World.drawCloud(g, ASSETS, 210, 118, 175, 38, 8, lt, 9101, '#FFD2A6', '#B37B98');
      World.drawCloud(g, ASSETS, 760, 96, 210, 42, 7, lt, 9102, '#FFCAA0', '#9E6E92');
      World.drawCloud(g, ASSETS, 1080, 165, 145, 32, 9, lt, 9103, '#FFD9B2', '#B8809A');

      const sunY = lerp(262, 304, smoothstep(0, dur, lt));
      gouacheFill(g, ASSETS, ell(642, sunY, 54, 54, 20), '#FFF2BE', { smooth: true, chalk: false, seed: 9105 });
      softWash(g, 642, sunY, 195, 155, '#FFB86C', 0.48);

      World.drawCangshanAndErhai(g, ASSETS, lt, { mood: 'dusk', horizonY: 386, lakeBottom: 562 });

      // Free puffin soaring gracefully from lower-left out into the golden sunset sky!
      const fU = smoothstep(0.2, dur - 0.3, lt);
      Cast.drawFreePuffin(g, lerp(160, 960, fU), lerp(360, 185, fU) - Math.sin(fU * Math.PI) * 35, lerp(0.92, 0.56, fU), lt, { pose: 'fly', dir: -1, tilt: -0.14 });

      g.save();
      g.strokeStyle = '#FFE8A6'; g.lineCap = 'round';
      for (let i = 0; i < 24; i++) {
        const y = 398 + i * 7;
        const w = 34 + i * 5 + Math.sin(lt * 3.4 + i) * 14;
        g.lineWidth = 2.6 + (i / 24) * 2.2;
        g.globalAlpha = 0.45 + 0.35 * Math.sin(lt * 2.8 + i * 0.9);
        g.beginPath(); g.moveTo(642 - w, y); g.lineTo(642 + w, y); g.stroke();
      }
      g.restore();

      const ridgeLayer = PF.bakeLayer('s08_ridge', W, 220, (rg) => {
        PF.field(rg, [[-15, 18], [380, 32], [880, 30], [1295, 8], [1295, 220], [-15, 220]],
          ['#647650', '#4B5B3E', '#9FA16A', '#3E4C34'],
          { seed: 9110, angle: -0.05, count: 165, lenMin: 24, lenMax: 62, wMin: 6, wMax: 13 }
        );
      });
      g.drawImage(ridgeLayer, 0, 516);

      const bx = 640, by = 528;
      const wind = 1.15 + 0.45 * Math.sin(lt * 2.6);
      const handLift = smoothstep(0.5, 2.2, lt);
      const skirtW = Math.sin(lt * 3.8) * 16 * wind;

      g.save();
      g.translate(bx, by);
      gouacheFill(g, ASSETS, [
        [-64, 34], [64, 34], [92 + wind * 14, 118], [116 + wind * 28 + skirtW * 0.5, 212],
        [46 + skirtW, 218], [-18 + skirtW * 0.6, 212], [-86 + skirtW * 0.3, 216], [-78, 120]
      ], '#7492AE', {
        rough: 2.0, smooth: true, boil: true, seed: 9120,
        streaks: [
          { color: '#53708E', count: 16, width: 7, alpha: 0.42 },
          { color: '#A0BACF', count: 12, width: 6, alpha: 0.34 },
          { color: '#F5C49E', count: 10, width: 5, alpha: 0.30 }
        ]
      });
      gouacheFill(g, ASSETS, [
        [-84, -66], [-48, -90], [48, -90], [84, -66], [92, 48], [-88, 48]
      ], '#EEB51D', {
        rough: 2.0, smooth: true, angle: 1.54, boil: true, seed: 9122,
        streaks: [{ color: '#C98A0B', count: 18, width: 6, alpha: 0.38 }, { color: '#F8D65A', count: 14, width: 5, alpha: 0.42 }],
        edgeColor: '#9C6D0A', edgeWidth: 1.6,
        customClip: (cg) => {
          PF.gouache(cg, [[-98, 6], [98, 6], [98, 30], [-98, 30]], { color: '#8A3FD0', rough: 1.2, pastelEdge: false, seed: 9123 });
        }
      });
      handLine(g, [[-74, -56], [-92, 6], [-86, 54]], '#EEB51D', 24, 0.98, 9123);
      const elbowX = lerp(84, 126, handLift), elbowY = lerp(-20, -76, handLift);
      const handX = lerp(76, 98, handLift), handY = lerp(30, -148, handLift);
      handLine(g, [[70, -64], [elbowX, elbowY], [handX, handY]], '#EEB51D', 24, 0.98, 9124);
      gouacheFill(g, ASSETS, ell(handX, handY - 6, 11, 9, 10), '#F9D6C0', { smooth: true, seed: 9125 });

      const hairW = Math.sin(lt * 3.5) * 10 * wind;
      gouacheFill(g, ASSETS, [
        [-54, -142], [54, -142], [68 + wind * 8, -76], [72 + wind * 14 + hairW, -28],
        [24 + hairW * 0.6, -22], [-24 + hairW * 0.4, -24], [-66 + hairW * 0.2, -32], [-60, -80]
      ], '#15171D', {
        rough: 2.0, smooth: true, angle: 1.52, boil: true, seed: 9126,
        streaks: [
          { color: '#2B6E94', count: 12, width: 5, alpha: 0.52, curve: 10 },
          { color: '#A36648', count: 10, width: 5, alpha: 0.48, curve: 10 }
        ]
      });

      if (root.PFGirlExact && root.PFGirlExact.drawHatOnly) {
        root.PFGirlExact.drawHatOnly(g, lt, 0, -162, 0.40);
      } else {
        Rig.drawStrawHat(g, ASSETS, 0, -166, 0.72, lt, { showBow: true });
      }
      g.restore();

      const silGrass = ['#3D4B33', '#526342', '#313D29'];
      [[54, 712], [156, 720], [278, 704], [1005, 706], [1128, 718], [1228, 708]].forEach(([x, y], i) => {
        World.drawGrassTuft(g, x, y, 8, 42, 96, 1.35, lt, 9140 + i * 7, silGrass);
      });
    }

    // =========================================================================
    // S09 (41.5–48.0s): 星夜小院 · 暖灯欢聚 (FRIENDS SILHOUETTES INSIDE WINDOW + PUFFIN ON EAVES!)
    // =========================================================================
    function drawShot09(g, lt, dur) {
      const nightLayer = PF.bakeLayer('s09_night', W, H, (ng) => {
        PF.gouache(ng, [[-10, -10], [1290, -10], [1290, 735], [-10, 735]], {
          color: '#1F2A44', rough: 1.4, grit: true, gritThresh: 0.20, angle: -0.08, seed: 10100,
          streaks: [
            { color: '#151D33', count: 48, width: 16, alpha: 0.45, curve: 14 },
            { color: '#33466E', count: 36, width: 12, alpha: 0.34, curve: 12 }
          ]
        });
        PF.gouache(ng, [[-10, 390], [190, 305], [440, 278], [720, 315], [1020, 290], [1290, 350], [1290, 440], [-10, 440]], {
          color: '#293754', rough: 2.0, grit: true, gritThresh: 0.24, seed: 10112
        });
        PF.gouache(ng, [[-10, 560], [1290, 560], [1290, 735], [-10, 735]], {
          color: '#3C4452', rough: 2.0, grit: true, gritThresh: 0.26, seed: 10115,
          streaks: [{ color: '#2B323E', count: 28, width: 10, alpha: 0.42 }, { color: '#58606E', count: 18, width: 8, alpha: 0.30 }]
        });
        PF.gouache(ng, [[262, 286], [1018, 286], [1018, 578], [262, 578]], {
          color: '#DDD7C8', rough: 1.8, grit: true, gritThresh: 0.26, seed: 10120,
          streaks: [{ color: '#B7B3A8', count: 26, width: 10, alpha: 0.36 }, { color: '#9BA0AC', count: 18, width: 9, alpha: 0.24 }]
        });
        PF.gouache(ng, [[256, 526], [1024, 526], [1024, 582], [256, 582]], { color: '#646A74', rough: 1.6, grit: true, seed: 10122 });
        PF.gouache(ng, [[545, 572], [735, 572], [755, 616], [525, 616]], { color: '#7E828A', rough: 1.4, grit: true, seed: 10123 });
        PF.gouache(ng, [
          [194, 294], [252, 250], [346, 212], [640, 194], [934, 212], [1028, 250], [1086, 294], [1024, 304], [256, 304]
        ], {
          color: '#2C3648', rough: 1.8, grit: true, gritThresh: 0.26, seed: 10125,
          streaks: [{ color: '#1E2534', count: 24, width: 7, alpha: 0.45 }, { color: '#4C5B76', count: 18, width: 5, alpha: 0.34 }]
        });
        PF.handLine(ng, [[196, 292], [346, 212], [640, 194], [934, 212], [1084, 292]], { color: '#A6B0C0', width: 3.0, alpha: 0.65, seed: 10126 });
      });
      g.drawImage(nightLayer, 0, 0);

      // Free puffin resting peacefully on the upturned left Bai roof eaves!
      Cast.drawFreePuffin(g, 286, 214, 0.72, lt, { pose: 'perch', dir: -1 });

      const srng = mulberry32(10105);
      for (let i = 0; i < 46; i++) {
        const sx = srng() * W, sy = 24 + srng() * 255;
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(lt * (2.2 + srng() * 3) + i));
        const rStar = 1.3 + srng() * 1.8;
        // Never draw stars on top of the Bai house roof tiles!
        if (sx > 185 && sx < 1095 && sy > 186) continue;
        g.fillStyle = '#FFF8DC'; g.globalAlpha = tw;
        g.beginPath(); g.arc(sx, sy, rStar, 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;
      softWash(g, 214, 118, 86, 86, '#FBE9B2', 0.18);
      g.save();
      g.fillStyle = '#FDF2C6';
      g.beginPath();
      g.arc(218, 118, 28, 0.65, Math.PI * 2 - 1.15, false);
      g.quadraticCurveTo(198, 116, 218 + Math.cos(0.65) * 28, 118 + Math.sin(0.65) * 28);
      g.closePath();
      g.fill();
      g.restore();

      softWash(g, 640, 620, 290, 95, '#FFCC7A', 0.28 + Math.sin(lt * 2.2) * 0.04);

      const glowPulse = 0.88 + Math.sin(lt * 2.5) * 0.08;
      softWash(g, 640, 422, 235, 165, '#FFB85C', 0.34 * glowPulse);
      gouacheFill(g, ASSETS, [[532, 348], [748, 348], [748, 496], [532, 496]], '#6B432C', { rough: 1.2, seed: 10130 });
      gouacheFill(g, ASSETS, [[544, 360], [736, 360], [736, 484], [544, 484]], '#FFD98E', {
        rough: 1.0, seed: 10131,
        streaks: [{ color: '#FFF0C2', count: 14, width: 8, alpha: 0.55 }, { color: '#F5AC54', count: 10, width: 7, alpha: 0.36 }]
      });

      // Warm cozy silhouettes of 3 friends gathered around tea inside the glowing window!
      const nod1 = Math.sin(lt * 2.1) * 2.5;
      const nod2 = Math.sin(lt * 2.4 + 1.4) * 2.5;
      // Left friend silhouette (protagonist)
      gouacheFill(g, ASSETS, ell(582, 434 + nod1, 14, 15, 12), '#9C5C34', { smooth: true, alpha: 0.68, seed: 10190 });
      gouacheFill(g, ASSETS, [[558, 452], [606, 452], [612, 484], [552, 484]], '#9C5C34', { smooth: true, alpha: 0.68, seed: 10191 });
      // Right friend silhouette (companion)
      gouacheFill(g, ASSETS, ell(698, 430 + nod2, 14, 15, 12), '#9C5C34', { smooth: true, alpha: 0.68, seed: 10192 });
      gouacheFill(g, ASSETS, [[674, 448], [722, 448], [728, 484], [668, 484]], '#9C5C34', { smooth: true, alpha: 0.68, seed: 10193 });
      // Center steaming teapot silhouette between them
      gouacheFill(g, ASSETS, [[624, 460], [656, 460], [652, 480], [628, 480]], '#8A4E2A', { smooth: true, alpha: 0.72, seed: 10132 });
      g.save(); g.strokeStyle = '#FFF7DE'; g.lineWidth = 3.2; g.globalAlpha = 0.68; g.lineCap = 'round';
      g.beginPath(); g.moveTo(640, 456); g.quadraticCurveTo(630 + Math.sin(lt * 2) * 8, 426, 646, 398); g.stroke();
      g.restore();

      handLine(g, [[640, 360], [640, 484]], '#6B432C', 3.2, 0.92, 10134);
      handLine(g, [[544, 422], [736, 422]], '#6B432C', 3.2, 0.92, 10135);
      handLine(g, [[592, 360], [592, 484]], '#7D5136', 1.8, 0.72, 10136);
      handLine(g, [[688, 360], [688, 484]], '#7D5136', 1.8, 0.72, 10137);

      const drawLantern = (lx, ly, ph, seed) => {
        const sw = Math.sin(lt * 1.9 + ph) * 0.10;
        g.save();
        g.translate(lx, ly);
        g.rotate(sw);
        handLine(g, [[0, 0], [0, 34]], '#3A2C24', 2.2, 0.9, seed);
        softWash(g, 0, 58, 92, 92, '#FFB552', 0.44 * glowPulse);
        gouacheFill(g, ASSETS, ell(0, 58, 26, 32, 16), '#F8AC4C', {
          rough: 1.4, smooth: true, seed: seed + 1,
          streaks: [{ color: '#FFE496', count: 8, width: 5, alpha: 0.55 }, { color: '#D96B32', count: 6, width: 4, alpha: 0.36 }]
        });
        gouacheFill(g, ASSETS, [[-12, 26], [12, 26], [12, 33], [-12, 33]], '#4A3022', { rough: 0.6, pastelEdge: false, seed: seed + 2 });
        gouacheFill(g, ASSETS, [[-11, 86], [11, 86], [11, 92], [-11, 92]], '#4A3022', { rough: 0.6, pastelEdge: false, seed: seed + 3 });
        handLine(g, [[0, 92], [Math.sin(lt * 2.4 + ph) * 5, 118]], '#C94E45', 3.2, 0.88, seed + 4);
        g.restore();
      };
      drawLantern(382, 300, 0.0, 10140);
      drawLantern(898, 300, 1.3, 10148);

      World.drawBougainvilleaSpray(g, ASSETS, 102, 365, 145, 105, 32, lt, 10155, true);
      World.drawBougainvilleaSpray(g, ASSETS, 1182, 378, 145, 105, 32, lt, 10165, true);

      for (let i = 0; i < 9; i++) {
        const fx = 240 + i * 102 + Math.sin(lt * 1.2 + i * 1.7) * 34;
        const fy = 450 + (i % 3) * 65 + Math.cos(lt * 1.5 + i) * 22;
        const fa = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(lt * 3.1 + i * 2.1));
        softWash(g, fx, fy, 14, 14, '#FFE58A', 0.45 * fa);
        g.fillStyle = '#FFF9D4'; g.globalAlpha = fa;
        g.beginPath(); g.arc(fx, fy, 2.3, 0, Math.PI * 2); g.fill();
        g.globalAlpha = 1;
      }

      const pU = smoothstep(0.6, 3.4, lt);
      const px = lerp(410, 622, pU);
      const py = lerp(290, 594, pU) + Math.sin(pU * Math.PI * 2.5) * (1 - pU) * 22;
      World.drawPetal(g, ASSETS, px, py, 13, 8.6, lerp(-0.9, 0.22, pU), '#DF4E76', 0.94, 10180);

      const fadeOut = smoothstep(dur - 1.0, dur, lt);
      if (fadeOut > 0.005) {
        g.fillStyle = `rgba(18, 22, 34, ${fadeOut * 0.92})`;
        g.fillRect(0, 0, W, H);
      }
    }

    return [
      { id: 'S07', title: '草坡手账', start: 29.5, end: 35.0, draw: drawShot07 },
      { id: 'S08', title: '日落扶帽', start: 35.0, end: 41.5, draw: drawShot08 },
      { id: 'S09', title: '星夜暖灯', start: 41.5, end: 48.0, draw: drawShot09 }
    ];
  }

  root.DaliFilmAct3 = { createAct3Shots };
})(window);
