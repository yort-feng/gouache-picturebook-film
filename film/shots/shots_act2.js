/**
 * Dali Wind Film — Act 2 Shots (S04–S06) — Multi-Character & Rich Acting Edition
 * S04 (13.5–18.5s): 花巷橘猫 · 俯身逗猫 (Crouching pet_cat pose + Bai flower granny + free puffin facing cat on wall!)
 * S05 (18.5–25.5s): 洱海骑行 · 并肩同行 (One-hand breeze wave + caramel-beret companion cyclist + flying puffin leading ahead!)
 * S06 (25.5–29.5s): 金光闭眼 · 仰风释怀 (NO hat puffin! Tilted chin-up golden breeze close-up + puffin soaring across sky)
 */
(function (root) {
  'use strict';

  function createAct2Shots(deps) {
    const { PF, Core, World, Rig, Cast, ASSETS, W, H } = deps;
    const { lerp, smoothstep, gouacheFill, softWash } = Core;

    // =========================================================================
    // S04 (13.5–18.5s): 花巷橘猫 · 俯身逗猫 + 卖花阿婆 + 石墙海鹦对望
    // =========================================================================
    function drawShot04(g, lt, dur) {
      g.drawImage(ASSETS.warmPaper, 0, 0);
      World.drawCangshanAndErhai(g, ASSETS, lt, { mood: 'day', horizonY: 365, lakeBottom: 515 });

      const alleyLayer = PF.bakeLayer('s04_alley_v2', W, H, (ag) => {
        PF.gouache(ag, [[640, 86], [1295, 76], [1295, 550], [640, 515]], {
          color: '#F7F1E4', rough: 1.8, grit: true, gritThresh: 0.26, angle: 1.5, seed: 5104,
          streaks: [{ color: '#E3D7C3', count: 24, width: 10, alpha: 0.36 }]
        });
        PF.gouache(ag, [[590, 88], [648, 38], [1295, 18], [1295, 86], [616, 98]], {
          color: '#4D5868', rough: 1.6, grit: true, gritThresh: 0.26, seed: 5102,
          streaks: [{ color: '#333C49', count: 16, width: 6, alpha: 0.42 }]
        });
        PF.gouache(ag, [[640, 92], [1295, 82], [1295, 108], [640, 118]], { color: '#5B7C9D', alpha: 0.54, rough: 1.2, grit: true, seed: 5105 });
        // Rich Bai carved wooden lattice window on the sunlit whitewashed courtyard wall!
        PF.gouache(ag, [[815, 168], [985, 164], [985, 294], [815, 298]], { color: '#7D4E34', rough: 1.3, grit: true, seed: 5106 });
        PF.gouache(ag, [[828, 180], [972, 176], [972, 282], [828, 286]], { color: '#E6C68E', rough: 1.0, alpha: 0.85, grit: true, seed: 5107 });
        PF.handLine(ag, [[900, 178], [900, 284]], { color: '#693F29', width: 3.0, alpha: 0.88, seed: 5108 });
        PF.handLine(ag, [[828, 232], [972, 230]], { color: '#693F29', width: 3.0, alpha: 0.88, seed: 5109 });
        PF.handLine(ag, [[864, 179], [864, 285]], { color: '#693F29', width: 1.8, alpha: 0.72, seed: 5118 });
        PF.handLine(ag, [[936, 177], [936, 283]], { color: '#693F29', width: 1.8, alpha: 0.72, seed: 5119 });

        // Cobblestone lane + left lakeside low stone embankment parapet (NO hard cut into water!)
        PF.gouache(ag, [[-10, 488], [650, 488], [650, 520], [-10, 520]], { color: '#9D968A', rough: 1.8, grit: true, seed: 5116 });
        PF.gouache(ag, [[-10, 476], [655, 476], [655, 492], [-10, 492]], { color: '#BEB4A3', rough: 1.4, grit: true, seed: 5117 });
        for (let bx = 35; bx < 610; bx += 135) {
          PF.gouache(ag, [[bx, 456], [bx + 24, 456], [bx + 26, 492], [bx - 2, 492]], { color: '#C8BFAE', rough: 1.2, grit: true, outline: '#8A8174', outlineWidth: 1.4, seed: 5140 + bx });
        }

        PF.gouache(ag, [[-10, 510], [1295, 510], [1295, 735], [-10, 735]], {
          color: '#C6BEB0', rough: 2.0, grit: true, gritThresh: 0.26, seed: 5110,
          streaks: [{ color: '#A1998B', count: 34, width: 10, alpha: 0.38 }, { color: '#E2DACB', count: 24, width: 8, alpha: 0.36 }]
        });
        for (let r = 0; r < 4; r++) {
          const ry = 545 + r * 48;
          PF.handLine(ag, [[0, ry], [1280, ry + 8]], { color: '#8E8577', width: 1.8, alpha: 0.48, seed: 5112 + r });
        }

        // Textured Dali stone courtyard wall with subtle stone-block mortar lines
        PF.gouache(ag, [[685, 422], [1295, 412], [1295, 650], [685, 632]], {
          color: '#A59E91', rough: 2.0, grit: true, gritThresh: 0.28, seed: 5120,
          streaks: [{ color: '#7D766A', count: 22, width: 8, alpha: 0.40 }, { color: '#C8C0B1', count: 16, width: 6, alpha: 0.32 }]
        });
        PF.handLine(ag, [[690, 488], [1288, 478]], { color: '#7D766B', width: 1.8, alpha: 0.45, seed: 5124 });
        PF.handLine(ag, [[690, 558], [1288, 548]], { color: '#7D766B', width: 1.8, alpha: 0.45, seed: 5125 });
        PF.gouache(ag, [[675, 404], [1295, 394], [1295, 424], [675, 434]], {
          color: '#C4B9A6', rough: 1.6, grit: true, gritThresh: 0.26, seed: 5122
        });
      });
      g.drawImage(alleyLayer, 0, 0);

      World.drawBougainvilleaSpray(g, ASSETS, 1135, 148, 175, 98, 40, lt, 5130);
      World.drawBougainvilleaSpray(g, ASSETS, 95, 165, 145, 92, 32, lt, 5135);

      // Plump Dali orange cat waking & stretching on stone wall
      const wakeAmt = smoothstep(1.0, 1.8, lt);
      const stretchAmt = smoothstep(2.0, 3.2, lt) * (1 - smoothstep(4.2, 4.9, lt) * 0.4);
      World.drawDaliOrangeCat(g, ASSETS, 822, 382, lt, wakeAmt, stretchAmt);

      // Free puffin perched on the far right end of the stone wall staring curiously at the cat!
      Cast.drawFreePuffin(g, 1110, 355, 0.96, lt, { pose: 'perch', dir: 1 });

      // Protagonist leaning & crouching forward gently to pet the orange cat (NO puffin on hat!)
      const happySmile = smoothstep(1.0, 2.4, lt);
      const happyEyes = smoothstep(2.9, 3.5, lt);
      Rig.drawXuEditorialFigure(g, ASSETS, 612, 446, 1.28, lt, {
        mode: 'pet_cat',
        lookX: 6.5, lookY: 1.0, wind: 0.45,
        smile: 0.6 + happySmile * 0.65,
        eyesClosed: happyEyes,
        showHat: true,
        showPuffin: false,
        showBasket: true,
        headTilt: 0.08
      });

      World.drawGrassTuft(g, 82, 705, 8, 36, 78, 1.25, lt, 5160);
      World.drawGrassTuft(g, 1185, 708, 8, 38, 82, 1.3, lt, 5165);
      const px = ((260 + lt * 125) % 1360) - 40;
      World.drawPetal(g, ASSETS, px, 235 + Math.sin(lt * 2.5) * 24, 11, 7.2, lt * 2.2, '#E04B74', 0.88, 5170);
    }

    // =========================================================================
    // S05 (18.5–25.5s): 洱海骑行 · 并肩同行 (COMPANION CYCLIST + FLYING PUFFIN + ONE-HAND WAVE!)
    // =========================================================================
    function drawShot05(g, lt, dur) {
      g.drawImage(ASSETS.warmPaper, 0, 0);
      const speed = 215;
      const scroll = lt * speed;

      World.drawCloud(g, ASSETS, 120, 82, 145, 36, -18, lt, 6101);
      World.drawCloud(g, ASSETS, 640, 96, 170, 38, -14, lt, 6102);
      World.drawCloud(g, ASSETS, 1140, 74, 130, 34, -20, lt, 6103);

      World.drawCangshanAndErhai(g, ASSETS, lt, { mood: 'day', panX: -scroll * 0.25, horizonY: 356, lakeBottom: 506 });

      // Free puffin flapping & gliding joyfully ahead of the two cyclists over Erhai Lake!
      const puffX = lerp(740, 1080, smoothstep(0, dur, lt)) + Math.sin(lt * 1.8) * 35;
      const puffY = 235 + Math.sin(lt * 2.4) * 24;
      Cast.drawFreePuffin(g, puffX, puffY, 0.92, lt, { pose: 'fly', dir: -1, tilt: -0.06 });

      const roadLayer = PF.bakeLayer('s05_road', W, 250, (rg) => {
        PF.field(rg, [[-10, 0], [1290, 0], [1290, 78], [-10, 78]],
          ['#9AB87E', '#78985E', '#BED59B', '#6A8851'],
          { seed: 6110, angle: -0.02, count: 130, lenMin: 24, lenMax: 60, wMin: 6, wMax: 12, flowers: 24 }
        );
        PF.gouache(rg, [[-10, 68], [1290, 68], [1290, 250], [-10, 250]], {
          color: '#DFCBB0', rough: 1.8, grit: true, gritThresh: 0.24, seed: 6140,
          streaks: [{ color: '#C4AA88', count: 44, width: 10, alpha: 0.36 }, { color: '#F4E8D4', count: 34, width: 8, alpha: 0.36 }]
        });
      });
      g.drawImage(roadLayer, 0, 490);

      for (let i = 0; i < 8; i++) {
        const px = (((i * 210 - scroll * 0.72) % 1680) + 1680) % 1680 - 160;
        gouacheFill(g, ASSETS, [[px, 476], [px + 18, 476], [px + 20, 536], [px - 2, 536]], '#ECE6D8', {
          rough: 1.0, edgeColor: '#9C9486', edgeWidth: 1.4, seed: 6120 + i
        });
        if (i % 3 === 0) World.drawBougainvilleaSpray(g, ASSETS, px + 88, 492, 68, 36, 14, lt, 6130 + i);
      }

      g.save();
      g.strokeStyle = '#FAF5E8'; g.lineWidth = 4; g.globalAlpha = 0.65;
      for (let i = 0; i < 10; i++) {
        const lx = (((i * 180 - scroll * 1.15) % 1800) + 1800) % 1800 - 140;
        g.beginPath(); g.moveTo(lx, 648); g.lineTo(lx + 72, 648); g.stroke();
      }
      g.restore();

      const wheelAng = lt * 6.8;
      const laughBeat = smoothstep(2.4, 3.3, lt) * (1 - smoothstep(5.4, 6.2, lt));

      // Companion cyclist in caramel beret riding alongside slightly behind & higher on the lane!
      const compX = lerp(310, 470, smoothstep(0, dur, lt));
      softWash(g, compX, 614, 130, 14, '#8B7963', 0.30);
      Cast.drawCompanionCyclist(g, ASSETS, compX, 462, 0.94, lt, wheelAng * 0.96, laughBeat);

      // Protagonist cycling alongside, lifting right hand to steady hat / feel the wind! (NO hat puffin!)
      const bikeX = lerp(585, 735, smoothstep(0, dur, lt));
      const bounce = Math.abs(Math.sin(lt * 7.2)) * 4;
      softWash(g, bikeX, 654, 155, 16, '#8B7963', 0.36);

      const waveAmt = smoothstep(1.8, 2.7, lt) * (1 - smoothstep(5.2, 6.1, lt));
      g.save();
      g.translate(0, -bounce);
      Rig.drawXuEditorialFigure(g, ASSETS, bikeX - 20, 480, 1.02, lt, {
        mode: 'cycle',
        lookX: lerp(4.5, -5.5, laughBeat),
        lookY: -1.0,
        wind: 1.45,
        smile: 0.95 + laughBeat * 0.25,
        eyesClosed: laughBeat * 0.85,
        showHat: true,
        showPuffin: false,
        waveAmt,
        headTilt: lerp(0.04, -0.05, laughBeat),
        pedalAng: wheelAng
      });
      World.drawVintageBicycle(g, ASSETS, bikeX + 16, 586, wheelAng, lt);
      g.restore();

      for (let i = 0; i < 7; i++) {
        const fx = (((i * 230 - scroll * 1.45) % 1610) + 1610) % 1610 - 120;
        World.drawGrassTuft(g, fx, 718, 6, 36, 78, 1.3, lt, 6160 + i);
      }
      for (let i = 0; i < 8; i++) {
        const px = (((i * 190 - scroll * 1.35) % 1520) + 1520) % 1520 - 80;
        const py = 190 + (i % 4) * 115 + Math.sin(lt * 3.5 + i) * 28;
        World.drawPetal(g, ASSETS, px, py, 11, 7.2, -lt * 3.2 + i, '#E24B74', 0.88, 6180 + i);
      }
    }

    // =========================================================================
    // S06 (25.5–29.5s): 金光逆风 · 仰风闭眼 (NO HAT PUFFIN! FREE PUFFIN SOARING IN BACKLIT SKY!)
    // =========================================================================
    function drawShot06(g, lt, dur) {
      g.drawImage(ASSETS.warmPaper, 0, 0);
      softWash(g, 920, 190, 480, 340, '#FFE4A8', 0.56);
      softWash(g, 280, 520, 560, 260, '#8FB8D6', 0.34);
      World.drawCloud(g, ASSETS, 180, 120, 180, 44, 14, lt, 7101);
      World.drawCloud(g, ASSETS, 980, 180, 190, 46, 12, lt, 7102);

      // Free puffin soaring diagonally across the golden backlit sky behind her!
      const pU = smoothstep(0.1, dur - 0.1, lt);
      Cast.drawFreePuffin(g, lerp(1120, 120, pU), lerp(190, 88, pU) + Math.sin(lt * 3) * 14, 0.78, lt, { pose: 'fly', dir: 1, tilt: 0.12 });

      // Tilted chin-up breathing-in-the-wind extreme close-up (NO puffin glued to hat!)
      const closeAmt = smoothstep(0.18, 0.62, lt) * (1 - smoothstep(2.15, 2.65, lt));
      const smileAmt = lerp(0.55, 1.15, smoothstep(1.5, 3.2, lt));
      const breathTilt = lerp(-0.07, 0.02, smoothstep(1.8, 3.5, lt));
      const breathLift = Math.sin(smoothstep(0.2, 2.2, lt) * Math.PI) * -12;
      const driftScale = lerp(1.26, 1.33, smoothstep(0, dur, lt));

      Rig.drawXuFrontPortrait(g, ASSETS, lt, {
        cx: 640, scale: driftScale, offsetY: 56 + breathLift,
        tilt: breathTilt,
        lookX: lerp(2, 0, smoothstep(2.5, 3.6, lt)), lookY: -4,
        smileAmt, eyesClosedHappy: closeAmt,
        showHat: true,
        showPuffin: false
      });

      softWash(g, 1020, 140, 360, 260, '#FFF0C2', 0.34);
      for (let i = 0; i < 6; i++) {
        const px = ((120 + i * 240 + lt * 240) % 1460) - 90;
        const py = 180 + (i % 3) * 175 + Math.sin(lt * 3.2 + i) * 32;
        World.drawPetal(g, ASSETS, px, py, 14, 9.2, lt * 2.8 + i, '#E4527A', 0.85, 7120 + i);
      }
    }

    return [
      { id: 'S04', title: '花巷橘猫', start: 13.5, end: 18.5, draw: drawShot04 },
      { id: 'S05', title: '洱海骑行', start: 18.5, end: 25.5, draw: drawShot05 },
      { id: 'S06', title: '金光闭眼', start: 25.5, end: 29.5, draw: drawShot06 }
    ];
  }

  root.DaliFilmAct2 = { createAct2Shots };
})(window);
