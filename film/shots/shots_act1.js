/**
 * Dali Wind Film — Act 1 Shots (S01–S03) — Multi-Character & Rich Acting Edition
 * S01 (0.0–6.0s):  有风小院 · 花瓣掠帽 (ONLY shot with puffin perched on hat + graceful hand-to-hat arc!)
 * S02 (6.0–9.5s):  雨街倒影 · 伞影匆匆 (NO puffin! Protagonist holding butter-yellow umbrella + 3 hurrying commuters)
 * S03 (9.5–13.5s): 露台清茶 · 双人对视 (NO hat puffin! Bai hostess pouring tea, protagonist cradling warm cup, free puffin on railing)
 */
(function (root) {
  'use strict';

  function createAct1Shots(deps) {
    const { PF, Core, World, Rig, Cast, ASSETS, W, H } = deps;
    const {
      mulberry32, clamp01, lerp, smoothstep,
      gouacheFill, softWash, ell
    } = Core;

    // =========================================================================
    // S01 (0.0–6.0s): 有风小院 · 花瓣掠帽 (ONLY HAT-PUFFIN SHOT + HAND-TO-HAT ACTING!)
    // =========================================================================
    function drawShot01(g, lt, dur) {
      g.drawImage(ASSETS.warmPaper, 0, 0);
      World.drawCloud(g, ASSETS, 180, 96, 130, 34, 4.2, lt, 101);
      World.drawCloud(g, ASSETS, 760, 82, 165, 36, 3.6, lt, 102);
      World.drawCloud(g, ASSETS, 1090, 152, 120, 32, 5.0, lt, 103);
      World.drawTinyBird(g, 330, 142, 0.92, 0.3, lt);
      World.drawTinyBird(g, 418, 168, 0.74, 1.5, lt);
      World.drawTinyBird(g, 835, 134, 0.65, 2.4, lt);

      World.drawCangshanAndErhai(g, ASSETS, lt, { mood: 'day', horizonY: 398, lakeBottom: 585 });

      const courtLayer = PF.bakeLayer('s01_courtyard', W, H, (cg) => {
        PF.field(cg, [[-15, 512], [210, 524], [430, 560], [720, 558], [940, 495], [1295, 455], [1295, 735], [-15, 735]],
          ['#9AB67E', '#78965E', '#BAD098', '#6B8853', '#E4E7B6'],
          { seed: 230, angle: -0.14, count: 195, lenMin: 22, lenMax: 64, wMin: 6, wMax: 14, flowers: 38 }
        );
        PF.gouache(cg, [[916, 362], [1295, 352], [1295, 578], [916, 586]], {
          color: '#F6F0E3', rough: 1.8, grit: true, gritThresh: 0.26, angle: 1.5, seed: 240,
          streaks: [{ color: '#E2D6C1', count: 24, width: 9, alpha: 0.36 }, { color: '#FCF9F2', count: 16, width: 8, alpha: 0.38 }]
        });
        PF.gouache(cg, [[916, 366], [1295, 358], [1295, 378], [916, 386]], { color: '#577899', rough: 1.2, alpha: 0.56, grit: true, seed: 241 });
        PF.gouache(cg, [[910, 356], [1295, 348], [1295, 362], [910, 370]], { color: '#6D4832', rough: 1.2, grit: true, seed: 243 });
        PF.gouache(cg, [[912, 514], [1295, 506], [1295, 584], [912, 592]], {
          color: '#9A958A', rough: 1.8, grit: true, gritThresh: 0.28, seed: 242,
          streaks: [{ color: '#78746A', count: 16, width: 6, alpha: 0.40 }, { color: '#BAB5A9', count: 12, width: 5, alpha: 0.32 }]
        });
        PF.gouache(cg, [[868, 354], [902, 332], [944, 304], [1055, 286], [1295, 276], [1295, 350], [922, 360], [886, 364]], {
          color: '#4B5665', rough: 1.6, grit: true, gritThresh: 0.26, angle: -0.05, seed: 244,
          streaks: [{ color: '#313A47', count: 22, width: 6, alpha: 0.44 }, { color: '#79889B', count: 18, width: 5, alpha: 0.34 }]
        });
        PF.handLine(cg, [[870, 352], [906, 329], [946, 304], [1055, 286], [1295, 276]], { color: '#F5EFE2', width: 3.6, alpha: 0.85, seed: 246 });
        for (let tx = 936; tx <= 1280; tx += 26) PF.handLine(cg, [[tx, 290], [tx - 10, 352]], { color: '#2D3440', width: 1.7, alpha: 0.58, seed: 245 + tx });

        PF.gouache(cg, [[1046, 412], [1156, 409], [1156, 492], [1046, 495]], { color: '#845438', rough: 1.2, grit: true, seed: 250 });
        PF.gouache(cg, [[1056, 421], [1146, 419], [1146, 483], [1056, 485]], { color: '#ECCB8E', rough: 1.0, alpha: 0.84, grit: true, seed: 251 });
        PF.handLine(cg, [[1101, 419], [1101, 484]], { color: '#72462D', width: 2.4, alpha: 0.85, seed: 252 });
        PF.handLine(cg, [[1056, 452], [1146, 451]], { color: '#72462D', width: 2.4, alpha: 0.85, seed: 253 });

        PF.gouache(cg, [[-15, 446], [198, 458], [218, 558], [-15, 566]], { color: '#A69E91', rough: 2.0, grit: true, gritThresh: 0.28, seed: 260 });
        PF.gouache(cg, [[-15, 434], [206, 446], [206, 460], [-15, 450]], { color: '#868076', rough: 1.4, grit: true, seed: 262 });
      });
      g.drawImage(courtLayer, 0, 0);

      const doveFlutter = smoothstep(1.2, 1.5, lt) * (1 - smoothstep(2.6, 2.95, lt));
      World.drawCourtyardDove(g, ASSETS, 954, 292, lt, doveFlutter);
      World.drawBougainvilleaSpray(g, ASSETS, 1185, 292, 138, 56, 36, lt, 285);
      World.drawBougainvilleaSpray(g, ASSETS, 1252, 355, 68, 58, 18, lt, 295);
      World.drawBougainvilleaSpray(g, ASSETS, 62, 275, 138, 108, 46, lt, 270);
      World.drawBougainvilleaSpray(g, ASSETS, 178, 365, 86, 66, 24, lt, 278);
      World.drawBougainvilleaSpray(g, ASSETS, 58, 412, 92, 54, 22, lt, 282);

      [[28, 650, 7], [105, 696, 8], [192, 712, 7], [888, 698, 8], [982, 714, 8], [1078, 692, 7], [1168, 716, 8], [1246, 672, 8]].forEach(([x, y, c], i) => {
        World.drawGrassTuft(g, x, y, c, 36, 86, 1.3, lt, 330 + i * 11);
      });

      // Signature opening acting: track petal -> lift hand to steady hat brim -> warm smile!
      const trackPhase = smoothstep(0.95, 1.35, lt) * (1 - smoothstep(3.15, 3.55, lt));
      const petalProgress = clamp01((lt - 0.9) / 2.6);
      const lookX = trackPhase > 0.02 ? lerp(-10, 10, smoothstep(0.08, 0.85, petalProgress)) * trackPhase : Math.sin(lt * 0.8) * 2;
      const lookY = trackPhase > 0.02 ? lerp(-4, -10, Math.sin(petalProgress * Math.PI)) * trackPhase : -1;
      const smileAmt = smoothstep(3.3, 4.1, lt);
      const handToHatAmt = smoothstep(2.0, 2.75, lt) * (1 - smoothstep(4.6, 5.4, lt) * 0.45);
      const windGust = 1 + 0.52 * Math.sin(lt * 2.4) + 0.24 * Math.sin(lt * 4.8);

      Rig.drawXuFrontPortrait(g, ASSETS, lt, {
        cx: 566, lookX, lookY, smileAmt, windGust,
        showPuffin: true,
        handToHatAmt
      });

      const u = (lt - 0.85) / 2.75;
      if (u >= 0 && u <= 1.05) {
        const px = lerp(195, 920, u);
        const py = lerp(265, 295, u) - Math.sin(u * Math.PI) * 68 + Math.sin(u * 11) * 14;
        const a = smoothstep(0, 0.08, u) * (1 - smoothstep(0.90, 1.05, u));
        World.drawPetal(g, ASSETS, px, py, 14, 9.5, u * 4.2, '#E24B74', a * 0.95, 600);
      }

      const fadeIn = 1 - smoothstep(0, 0.55, lt);
      if (fadeIn > 0.005) {
        g.fillStyle = `rgba(250, 246, 236, ${fadeIn * 0.92})`;
        g.fillRect(0, 0, W, H);
      }
    }

    // =========================================================================
    // S02 (6.0–9.5s): 雨夜街角 · 暖灯与疾行 (CINEMATIC EUROPEAN PICTURE-BOOK RAINY STREET!)
    // =========================================================================
    function drawShot02(g, lt, dur) {
      // Pre-baked high-craft European picture-book rainy street with real perspective,
      // warm glowing bookshop/cafe windows, vintage iron streetlamps, trees & wet cobblestones!
      const streetLayer = PF.bakeLayer('s02_euro_rain_street_v5', W, H, (sg) => {
        sg.drawImage(ASSETS.coolPaper, 0, 0);
        // Atmospheric indigo-slate rainy twilight sky
        PF.gouache(sg, [[-10, -10], [1290, -10], [1290, 480], [-10, 480]], {
          color: '#7D92AC', rough: 1.6, grit: true, gritThresh: 0.22, angle: -0.05, seed: 3200,
          streaks: [
            { color: '#5F748F', count: 36, width: 16, alpha: 0.36 },
            { color: '#A6BACF', count: 28, width: 12, alpha: 0.32 }
          ]
        });
        softWash(sg, 720, 290, 560, 240, '#C6D4E3', 0.34);

        // Distant soft European skyline & clocktower silhouette vanishing into rainy mist
        PF.gouache(sg, [
          [420, 470], [420, 285], [475, 250], [535, 285], [585, 260], [640, 295],
          [682, 295], [692, 195], [712, 162], [732, 195], [742, 295],
          [820, 268], [890, 298], [970, 256], [1050, 295], [1050, 470]
        ], {
          color: '#6B7F98', rough: 2.0, grit: true, gritThresh: 0.28, seed: 3204
        });

        // Left perspective row of storybook buildings (roofs, cornices, awnings & warm glowing shop windows!)
        PF.gouache(sg, [[-10, 52], [445, 168], [445, 528], [-10, 588]], {
          color: '#5B6D84', rough: 2.0, grit: true, gritThresh: 0.26, seed: 3206,
          streaks: [{ color: '#47576C', count: 26, width: 10, alpha: 0.36 }, { color: '#788BA3', count: 16, width: 8, alpha: 0.28 }]
        });
        // Steep slate roof & chimney on left building
        PF.gouache(sg, [[-10, -10], [460, 148], [445, 174], [-10, 60]], {
          color: '#3C485A', rough: 1.8, grit: true, seed: 3207
        });
        // Warm glowing bookshop / café front window (left foreground)
        PF.gouache(sg, [[28, 304], [254, 336], [254, 522], [28, 546]], { color: '#4A382E', rough: 1.2, grit: true, seed: 3208 });
        PF.gouache(sg, [[40, 316], [242, 344], [242, 510], [40, 532]], {
          color: '#F5C97B', rough: 1.2, grit: true, seed: 3209,
          streaks: [{ color: '#FFE6AD', count: 12, width: 8, alpha: 0.48 }, { color: '#DC9A4A', count: 10, width: 7, alpha: 0.36 }]
        });
        PF.handLine(sg, [[142, 330], [142, 520]], { color: '#5A4133', width: 4.0, alpha: 0.88, seed: 3210 });
        PF.handLine(sg, [[40, 424], [242, 434]], { color: '#5A4133', width: 3.5, alpha: 0.85, seed: 3211 });
        // Striped terracotta rain awning over shop window
        PF.gouache(sg, [[12, 268], [278, 306], [262, 354], [6, 320]], {
          color: '#B65B54', rough: 1.6, grit: true, seed: 3212,
          streaks: [{ color: '#F2E5D2', count: 10, width: 9, alpha: 0.55 }]
        });
        // Upper warm apartment windows
        [[56, 148, 66, 86], [164, 170, 58, 78], [308, 224, 56, 74], [308, 368, 74, 114]].forEach(([wx, wy, ww, wh], idx) => {
          PF.gouache(sg, [[wx, wy], [wx + ww, wy + 8], [wx + ww, wy + wh + 8], [wx, wy + wh]], {
            color: idx === 3 ? '#F4C678' : '#EBC17B', rough: 1.1, grit: true, alpha: 0.90, outline: '#433A36', outlineWidth: 2.4, seed: 3215 + idx,
            streaks: [{ color: '#FFE8B6', count: 5, width: 6, alpha: 0.42 }]
          });
          PF.handLine(sg, [[wx + ww * 0.5, wy + 4], [wx + ww * 0.5, wy + wh + 4]], { color: '#4A382E', width: 2.2, alpha: 0.85, seed: 3250 + idx });
          PF.handLine(sg, [[wx, wy + wh * 0.5], [wx + ww, wy + wh * 0.5 + 8]], { color: '#4A382E', width: 2.2, alpha: 0.85, seed: 3255 + idx });
        });

        // Right perspective building facade + rainy park foliage
        PF.gouache(sg, [[990, 142], [1295, 62], [1295, 575], [990, 505]], {
          color: '#586A82', rough: 2.0, grit: true, gritThresh: 0.26, seed: 3220,
          streaks: [{ color: '#455469', count: 22, width: 10, alpha: 0.36 }]
        });
        [[1055, 225, 68, 86], [1165, 195, 76, 94], [1055, 362, 82, 108]].forEach(([wx, wy, ww, wh], idx) => {
          PF.gouache(sg, [[wx, wy], [wx + ww, wy - 8], [wx + ww, wy + wh - 8], [wx, wy + wh]], {
            color: '#F2C578', rough: 1.1, grit: true, alpha: 0.88, outline: '#433A36', outlineWidth: 2.4, seed: 3222 + idx,
            streaks: [{ color: '#FFE8B6', count: 5, width: 6, alpha: 0.42 }]
          });
          PF.handLine(sg, [[wx + ww * 0.5, wy - 4], [wx + ww * 0.5, wy + wh - 4]], { color: '#4A382E', width: 2.2, alpha: 0.85, seed: 3260 + idx });
          PF.handLine(sg, [[wx, wy + wh * 0.5], [wx + ww, wy + wh * 0.5 - 8]], { color: '#4A382E', width: 2.2, alpha: 0.85, seed: 3265 + idx });
        });
        // Multi-cluster painterly storybook rain tree with organic branches (NO stiff green ball!)
        PF.handLine(sg, [[938, 508], [934, 340], [902, 290]], { color: '#3B3432', width: 11, alpha: 0.92, seed: 3227, taper: false });
        PF.handLine(sg, [[934, 372], [974, 316]], { color: '#3B3432', width: 7, alpha: 0.88, seed: 3228, taper: false });
        [[895, 308, 62, 48, '#36504D', 3221], [964, 294, 68, 54, '#3F5C56', 3222], [928, 256, 72, 46, '#4B6B62', 3223], [984, 342, 52, 38, '#2F4745', 3224]].forEach(([tx, ty, rx, ry, col, sd]) => {
          PF.gouache(sg, ell(tx, ty, rx, ry, 14), {
            color: col, rough: 3.0, smooth: true, grit: true, gritThresh: 0.28, seed: sd,
            streaks: [{ color: '#618276', count: 6, width: 5, alpha: 0.26 }]
          });
        });

        // Wet perspective street & sidewalk curb (protagonist stands DRY on the left sidewalk!)
        // Roadway
        PF.gouache(sg, [[-10, 470], [1290, 470], [1290, 735], [-10, 735]], {
          color: '#5B6C82', rough: 2.0, grit: true, gritThresh: 0.24, seed: 3230,
          streaks: [{ color: '#46566B', count: 44, width: 12, alpha: 0.38 }, { color: '#8CA1B8', count: 32, width: 8, alpha: 0.32 }]
        });
        // Left cobblestone sidewalk slab (where protagonist stands dry & safe!)
        PF.gouache(sg, [[-10, 540], [450, 495], [565, 735], [-10, 735]], {
          color: '#8694A4', rough: 1.8, grit: true, gritThresh: 0.26, seed: 3231,
          streaks: [{ color: '#6E7D8E', count: 24, width: 8, alpha: 0.36 }, { color: '#B4C0CC', count: 18, width: 7, alpha: 0.34 }]
        });
        PF.handLine(sg, [[450, 495], [565, 735]], { color: '#536070', width: 4.5, alpha: 0.82, seed: 3232 });

        // Shimmering rainwater puddle ON THE ROAD beside the sidewalk curb (NOT under her feet!)
        PF.gouache(sg, ell(825, 622, 235, 48, 22), {
          color: '#8EA7C2', smooth: true, grit: true, alpha: 0.82, seed: 3235
        });
        // Warm shop-window & streetlamp reflections on wet road
        softWash(sg, 210, 610, 175, 48, '#F6C876', 0.32);
        softWash(sg, 845, 622, 130, 32, '#F7CD7C', 0.44);
        softWash(sg, 1085, 585, 110, 34, '#F5C474', 0.36);

        // Vintage dark-iron curved streetlamps WITH REAL POLES & LANTERN HEADS!
        const drawIronLamp = (lx, baseY, topY, armDir, seed) => {
          PF.handLine(sg, [[lx, baseY], [lx, topY]], { color: '#2B3440', width: 7.5, alpha: 0.96, seed, taper: false });
          PF.handLine(sg, [[lx, topY + 12], [lx + armDir * 36, topY - 12], [lx + armDir * 56, topY + 6]], {
            color: '#2B3440', width: 5.5, alpha: 0.96, seed: seed + 1, smooth: true, taper: false
          });
          PF.gouache(sg, ell(lx + armDir * 56, topY + 18, 12, 15, 10), { color: '#FFF4C8', smooth: true, outline: '#2B3440', outlineWidth: 2.0, seed: seed + 2 });
        };
        drawIronLamp(468, 515, 192, 1, 3240);
        drawIronLamp(996, 512, 215, -1, 3245);
      });
      g.drawImage(streetLayer, 0, 0);

      // Gently pulsing warm streetlamp halos
      const lampPulse = 0.90 + Math.sin(lt * 2.6) * 0.10;
      softWash(g, 524, 210, 130, 130, '#FFD98E', 0.42 * lampPulse);
      softWash(g, 940, 233, 125, 125, '#FFD98E', 0.38 * lampPulse);
      softWash(g, 145, 425, 195, 165, '#FFD488', 0.24 * lampPulse);

      // Passing car headlights & red tail-light streak rushing across the wet road ("city moved too fast")!
      const carU = (lt * 0.48) % 1;
      const carX = lerp(1280, 420, carU);
      const carAlpha = Math.sin(carU * Math.PI) * 0.45;
      softWash(g, carX, 540, 185, 36, '#FFF2C6', carAlpha);
      softWash(g, carX + 115, 535, 95, 28, '#E85A5A', carAlpha * 0.85);
      softWash(g, carX - 40, 622, 145, 22, '#FFE8A6', carAlpha * 0.72);

      // Animated expanding raindrop ripples in the roadside puddle
      g.save();
      g.strokeStyle = '#F2F8FC'; g.lineWidth = 2.0;
      [[720, 624, 0.0], [835, 610, 0.33], [945, 632, 0.66], [785, 640, 0.50]].forEach(([rx, ry, ph]) => {
        const u = (lt * 0.90 + ph) % 1;
        const rad = 8 + u * 44;
        g.globalAlpha = (1 - u) * 0.72;
        g.beginPath(); g.ellipse(rx, ry, rad, rad * 0.26, 0, 0, Math.PI * 2); g.stroke();
      });
      g.restore();

      // Clean painterly flowing umbrellas gliding past in the mid-ground (classic European picture-book silhouettes, NO weird floating eggs!)
      const drawCleanUmbrellaSilhouette = (ux, uy, sc, umbCol, coatCol, phase, seed) => {
        const bob = Math.abs(Math.sin(lt * 8.2 + phase)) * 4.5 * sc;
        g.save();
        g.translate(ux, uy - bob);
        g.scale(sc, sc);
        // Soft long rainy-coat silhouette gliding through mist (gentle footsteps, no stiff stick-forks!)
        PF.gouache(g, [[-20, 8], [20, 8], [34, 134], [-30, 134]], { color: coatCol, smooth: true, grit: true, alpha: 0.82, seed });
        const st = Math.sin(lt * 7.6 + phase) * 8;
        PF.gouache(g, ell(-8 - st * 0.6, 140, 10, 5.5, 8), { color: '#283240', smooth: true, alpha: 0.78, seed: seed + 1 });
        PF.gouache(g, ell(10 + st * 0.6, 140, 10, 5.5, 8), { color: '#283240', smooth: true, alpha: 0.78, seed: seed + 2 });
        // Wide graceful umbrella dome covering head & shoulders cleanly
        PF.gouache(g, [
          [-76, 12], [-44, -30], [0, -40], [44, -30], [76, 12],
          [38, 4], [0, 8], [-38, 4]
        ], {
          color: umbCol, rough: 1.5, smooth: true, grit: true, seed: seed + 3,
          streaks: [{ color: '#222E3C', count: 6, width: 5, alpha: 0.30 }]
        });
        g.restore();
      };
      const p1x = (((1120 - lt * 175) % 1200) + 1200) % 1200 + 380;
      const p2x = (((560 + lt * 145) % 1050) + 1050) % 1050 + 420;
      const p3x = (((940 - lt * 215) % 1250) + 1250) % 1250 + 360;
      drawCleanUmbrellaSilhouette(p1x, 428, 0.72, '#3B5672', '#445468', 0.2, 3260);
      drawCleanUmbrellaSilhouette(p2x, 446, 0.78, '#7A4654', '#4B5B6E', 1.7, 3265);
      drawCleanUmbrellaSilhouette(p3x, 438, 0.80, '#365A5E', '#3E4D5E', 2.9, 3270);

      // Protagonist standing DRY on the left cobblestone sidewalk by the warm bookshop window,
      // eyes OPEN (wistful, watching the rushing rainy street -> subtle blink, NOT standing at attention with eyes shut!)
      const glanceRight = smoothstep(0.5, 2.4, lt);
      const softBlink = Math.abs(lt - 2.15) < 0.11 ? 1 : 0;
      Rig.drawXuEditorialFigure(g, ASSETS, 335, 456, 1.26, lt, {
        mode: 'umbrella',
        lookX: lerp(2.5, 7.5, glanceRight),
        lookY: lerp(2.5, 0.5, glanceRight),
        wind: 0.42 + Math.sin(lt * 2.5) * 0.16,
        smile: 0.08,
        eyesClosed: softBlink,
        tiredEye: true,
        showHat: true,
        showPuffin: false,
        headTilt: lerp(0.03, -0.02, glanceRight)
      });

      // Live falling slanted storybook rain
      const rr = mulberry32(3280);
      g.save(); g.lineCap = 'round';
      for (let i = 0; i < 90; i++) {
        const rx0 = rr() * 1420, ry0 = rr() * 720;
        const spd = 310 + rr() * 195, len = 24 + rr() * 34;
        const y = (ry0 + lt * spd) % 760 - 30;
        const x = ((rx0 - lt * spd * 0.24) % 1420 + 1420) % 1420 - 40;
        g.strokeStyle = i % 3 === 0 ? '#F4F9FC' : '#D5E4F0';
        g.lineWidth = 1.4 + rr() * 1.4; g.globalAlpha = 0.34 + rr() * 0.32;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x - len * 0.24, y + len); g.stroke();
      }
      g.restore();

      const warmBridge = smoothstep(dur - 0.85, dur, lt);
      if (warmBridge > 0.01) softWash(g, 920, 240, 620, 440, '#FFE4A8', warmBridge * 0.44);
    }

    // =========================================================================
    // S03 (9.5–13.5s): 露台清茶 · 双人对视 (BAI HOSTESS + CUPPING TEA + FREE PUFFIN ON RAILING!)
    // =========================================================================
    function drawShot03(g, lt, dur) {
      g.drawImage(ASSETS.warmPaper, 0, 0);
      World.drawCloud(g, ASSETS, 210, 92, 145, 34, 4.5, lt, 3401);
      World.drawCloud(g, ASSETS, 890, 108, 165, 36, 3.8, lt, 3402);
      World.drawTinyBird(g, 640, 148, 0.82, 0.6, lt);
      World.drawCangshanAndErhai(g, ASSETS, lt, { mood: 'day', horizonY: 382, lakeBottom: 560 });

      World.drawBougainvilleaSpray(g, ASSETS, 85, 138, 165, 110, 40, lt, 3410);
      World.drawBougainvilleaSpray(g, ASSETS, 1195, 150, 160, 108, 38, lt, 3412);

      // Grounded Bai wooden terrace balustrade with vertical posts & lower rail (NO floating stick!)
      PF.handLine(g, [[1035, 468], [1035, 558]], { color: '#8A613C', width: 12, alpha: 0.96, seed: 3413, taper: false });
      PF.handLine(g, [[1145, 468], [1145, 558]], { color: '#8A613C', width: 10, alpha: 0.94, seed: 3414, taper: false });
      PF.handLine(g, [[1248, 468], [1248, 558]], { color: '#8A613C', width: 12, alpha: 0.96, seed: 3416, taper: false });
      PF.handLine(g, [[1022, 514], [1290, 514]], { color: '#946B44', width: 7.5, alpha: 0.92, seed: 3417, taper: false });
      PF.handLine(g, [[1018, 468], [1290, 468]], { color: '#A87C52', width: 13, alpha: 0.98, seed: 3415, taper: false });
      Cast.drawFreePuffin(g, 1152, 420, 1.05, lt, { pose: 'perch', dir: 1 });

      // Two-person tea interaction:
      const pourU = smoothstep(0.30, 0.85, lt) * (1 - smoothstep(2.65, 3.25, lt));
      const eyesMeet = smoothstep(2.2, 3.1, lt);

      // Left: Protagonist cradling warm teacup with BOTH hands (NO puffin on hat!)
      Rig.drawXuFrontPortrait(g, ASSETS, lt, {
        cx: 410, scale: 0.56, offsetY: -42,
        lookX: lerp(7, 11, eyesMeet),
        lookY: lerp(7, 1, eyesMeet),
        smileAmt: lerp(0.55, 1.15, eyesMeet),
        eyesClosedHappy: smoothstep(3.1, 3.6, lt) * 0.85,
        showPuffin: false,
        holdTeaCupAmt: 0
      });

      // Right: Warm Bai indigo-vest courtyard hostess pouring tea & smiling back!
      Cast.drawTeaHostess(g, 885, 428, 145, lt, pourU);

      // Airy cream-wood terrace table edge along bottom 24%
      const tableLayer = PF.bakeLayer('s03_terrace_table_3a_v2', W, H, (tg) => {
        PF.gouache(tg, [[-10, 548], [1290, 548], [1290, 735], [-10, 735]], {
          color: '#EADAC0', rough: 1.8, grit: true, gritThresh: 0.24, seed: 3420,
          streaks: [{ color: '#D2BC9A', count: 30, width: 9, alpha: 0.34 }, { color: '#F9F2E4', count: 24, width: 8, alpha: 0.42 }]
        });
        PF.handLine(tg, [[-10, 548], [1290, 548]], { color: '#BFA47E', width: 3.0, alpha: 0.65, seed: 3421 });

        const cx = 640, cy = 598;
        PF.gouache(tg, ell(cx, cy + 30, 66, 18, 18), { color: '#D4B484', smooth: true, grit: true, seed: 3425 });
        PF.gouache(tg, [[cx - 50, cy - 20], [cx + 50, cy - 20], [cx + 40, cy + 26], [cx - 40, cy + 26]], {
          color: '#FCF9F0', smooth: true, grit: true, outline: '#B8AA92', outlineWidth: 1.6, seed: 3426
        });
        PF.gouache(tg, ell(cx, cy - 20, 50, 15, 16), { color: '#EDE5D5', smooth: true, outline: '#B8AA92', outlineWidth: 1.6, seed: 3427 });
      });
      g.drawImage(tableLayer, 0, 0);

      const cx = 640, cy = 598;
      const fillLevel = smoothstep(0.35, 2.95, lt);
      const teaY = lerp(cy - 12, cy - 19, fillLevel);
      const teaRx = lerp(36, 46, fillLevel);
      gouacheFill(g, ASSETS, ell(cx, teaY, teaRx, 11, 16), '#D07D38', {
        smooth: true, seed: 3428,
        streaks: [{ color: '#F0AE62', count: 6, width: 3.5, alpha: 0.45 }]
      });
      if (pourU > 0.05) {
        const rr = 8 + ((lt * 34) % 28);
        g.save(); g.strokeStyle = '#FCE2AA'; g.lineWidth = 1.8; g.globalAlpha = (1 - rr / 38) * pourU * 0.82;
        g.beginPath(); g.ellipse(cx + 4, teaY, rr, rr * 0.30, 0, 0, Math.PI * 2); g.stroke();
        g.restore();
      }

      // Terracotta teapot held & tilted by the Bai hostess!
      const potSpr = PF.bakeLayer('s03_pot_3a', 260, 180, (pg) => {
        const ox = 135, oy = 90;
        PF.gouache(pg, [[ox - 58, oy - 8], [ox - 108, oy - 26], [ox - 102, oy - 10], [ox - 54, oy + 10]], {
          color: '#96513B', smooth: true, grit: true, seed: 3431
        });
        pg.save(); pg.strokeStyle = '#8F4E38'; pg.lineWidth = 12; pg.lineCap = 'round';
        pg.beginPath(); pg.moveTo(ox + 60, oy - 20); pg.bezierCurveTo(ox + 108, oy - 28, ox + 112, oy + 32, ox + 56, oy + 30); pg.stroke();
        pg.restore();
        PF.gouache(pg, ell(ox, oy + 6, 68, 52, 16), {
          color: '#A35C44', rough: 1.8, smooth: true, grit: true, gritThresh: 0.28,
          streaks: [{ color: '#7D3E2A', count: 12, width: 5, alpha: 0.38 }, { color: '#CA7E60', count: 10, width: 5, alpha: 0.36 }],
          outline: '#6E3624', outlineWidth: 1.5, seed: 3430
        });
        PF.gouache(pg, ell(ox, oy - 42, 36, 11, 12), { color: '#8C4B36', smooth: true, grit: true, seed: 3432 });
        PF.gouache(pg, ell(ox, oy - 54, 9, 8, 10), { color: '#733A27', smooth: true, seed: 3433 });
      });
      const potX = lerp(805, 782, pourU);
      const potY = lerp(572, 496, pourU);
      const tilt = lerp(-0.08, -0.52, pourU);
      g.save(); g.translate(potX, potY); g.rotate(tilt); g.drawImage(potSpr, -135, -90); g.restore();
      // Bai hostess's forearm & hand gripping the EXACT rotated teapot handle on top!
      const hLocX = 90, hLocY = 4;
      const gripX = potX + hLocX * Math.cos(tilt) - hLocY * Math.sin(tilt);
      const gripY = potY + hLocX * Math.sin(tilt) + hLocY * Math.cos(tilt);
      PF.handLine(g, [[812, 504], [lerp(828, 845, pourU), lerp(532, 488, pourU)], [gripX + 8, gripY + 4]], {
        color: '#D6C6B0', width: 28, alpha: 0.72, seed: 1320, taper: false, smooth: true
      });
      PF.handLine(g, [[812, 504], [lerp(828, 845, pourU), lerp(532, 488, pourU)], [gripX + 8, gripY + 4]], {
        color: '#F4EDE0', width: 23, alpha: 0.98, seed: 1321, taper: false, smooth: true
      });
      PF.gouache(g, ell(gripX, gripY, 15, 11.5, 10, tilt), {
        color: '#F4CEBA', smooth: true, outline: '#A66B58', outlineWidth: 1.4, seed: 1322
      });

      if (pourU > 0.08) {
        const sx0 = -104, sy0 = -18;
        const tipX = potX + sx0 * Math.cos(tilt) - sy0 * Math.sin(tilt);
        const tipY = potY + sx0 * Math.sin(tilt) + sy0 * Math.cos(tilt);
        g.save();
        g.strokeStyle = '#CE7834'; g.lineWidth = 7.5 * pourU; g.lineCap = 'round'; g.globalAlpha = 0.92;
        g.beginPath(); g.moveTo(tipX, tipY);
        g.quadraticCurveTo(lerp(tipX, cx + 4, 0.62), lerp(tipY, teaY, 0.28), cx + 4, teaY); g.stroke();
        g.strokeStyle = '#FCE2AA'; g.lineWidth = 2.4 * pourU; g.globalAlpha = 0.72;
        g.beginPath(); g.moveTo(tipX - 1.5, tipY + 1.5);
        g.quadraticCurveTo(lerp(tipX, cx + 3, 0.62), lerp(tipY, teaY, 0.28), cx + 3, teaY - 1); g.stroke();
        g.restore();
      }

      // 4 curling white steam ribbons
      g.save(); g.strokeStyle = '#FFFDF8'; g.lineCap = 'round';
      for (let s = 0; s < 4; s++) {
        const phase = (lt * 0.58 + s * 0.25) % 1;
        const sx = cx - 22 + s * 15, sy = teaY - 10 - phase * 165;
        g.globalAlpha = Math.sin(phase * Math.PI) * 0.65 * (0.35 + 0.65 * fillLevel);
        g.lineWidth = 4.2 + phase * 4.5;
        g.beginPath(); g.moveTo(sx, sy + 48);
        g.bezierCurveTo(sx - 18, sy + 24, sx + 22, sy - 6, sx + Math.sin(lt * 2.2 + s) * 14, sy - 38); g.stroke();
      }
      g.restore();

      // Protagonist's own warm teacup on the table in front of her + her hands gently cradling it!
      const hCupX = 415, hCupY = 600;
      const cupReach = smoothstep(0.4, 1.6, lt);
      PF.gouache(g, ell(hCupX, hCupY + 26, 56, 15, 16), { color: '#D4B484', smooth: true, grit: true, seed: 3440 });
      // Soft rounded coat cuffs resting naturally on the table edge beside her warm cup (NO thin yellow chopsticks!)
      PF.gouache(g, [[334, 548], [374, 548], [386, 606], [352, 608]], { color: '#EEB51D', rough: 1.4, smooth: true, outline: '#A67810', outlineWidth: 1.4, seed: 3441 });
      PF.gouache(g, [[456, 548], [496, 548], [478, 608], [444, 606]], { color: '#EEB51D', rough: 1.4, smooth: true, outline: '#A67810', outlineWidth: 1.4, seed: 3442 });
      PF.gouache(g, [[hCupX - 38, hCupY - 14], [hCupX + 38, hCupY - 14], [hCupX + 30, hCupY + 22], [hCupX - 30, hCupY + 22]], {
        color: '#FCF9F0', smooth: true, grit: true, outline: '#B8AA92', outlineWidth: 1.6, seed: 3443
      });
      PF.gouache(g, ell(hCupX, hCupY - 14, 38, 12, 14), { color: '#D07D38', smooth: true, outline: '#B8AA92', outlineWidth: 1.5, seed: 3444 });
      PF.gouache(g, ell(hCupX - 36, hCupY + 8, 12, 9.5, 10, 0.2), { color: '#F2C9B4', smooth: true, outline: '#A66B58', outlineWidth: 1.2, seed: 3445 });
      PF.gouache(g, ell(hCupX + 36, hCupY + 8, 12, 9.5, 10, -0.2), { color: '#F2C9B4', smooth: true, outline: '#A66B58', outlineWidth: 1.2, seed: 3446 });
      // Soft steam rising from her warm cup too
      g.save(); g.strokeStyle = '#FFFDF8'; g.lineWidth = 3.2; g.globalAlpha = 0.50 * cupReach; g.lineCap = 'round';
      for (let s = 0; s < 2; s++) {
        const ph = (lt * 0.52 + s * 0.45) % 1;
        g.beginPath(); g.moveTo(hCupX - 8 + s * 16, hCupY - 20 - ph * 65);
        g.quadraticCurveTo(hCupX - 18 + s * 20, hCupY - 52 - ph * 65, hCupX + Math.sin(lt * 2 + s) * 10, hCupY - 82 - ph * 65); g.stroke();
      }
      g.restore();

      const pU = smoothstep(0.55, 2.55, lt);
      World.drawPetal(g, ASSETS, lerp(220, 540, pU), lerp(230, 622, pU) + Math.sin(pU * Math.PI * 2) * (1 - pU) * 26, 14, 9.2, lerp(-0.8, 0.30, pU), '#E04B74', 0.94, 3435);
    }

    return [
      { id: 'S01', title: '花瓣掠帽', start: 0.0, end: 6.0, draw: drawShot01 },
      { id: 'S02', title: '雨街倒影', start: 6.0, end: 9.5, draw: drawShot02 },
      { id: 'S03', title: '露台清茶', start: 9.5, end: 13.5, draw: drawShot03 }
    ];
  }

  root.DaliFilmAct1 = { createAct1Shots };
})(window);
