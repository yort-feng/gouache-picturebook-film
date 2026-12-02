/**
 * Optional External Subtitle Overlay Renderer (OFF by default in open-source core).
 * Only renders when an external subtitle array is explicitly supplied (e.g. personal publishing).
 * Layout: English on top (delicate editorial serif), Chinese below (clean Songti/PingFang).
 */
(function (root) {
  'use strict';

  function drawBilingualSubtitle(g, t, cues, W = 1280, H = 720) {
    if (!cues || !cues.length) return;
    const active = cues.find((c) => t >= c.start && t <= c.end);
    if (!active) return;

    const fadeIn = Math.min(1, Math.max(0, (t - active.start) / 0.45));
    const fadeOut = Math.min(1, Math.max(0, (active.end - t) / 0.45));
    const alpha = Math.min(fadeIn, fadeOut);
    if (alpha <= 0.01) return;

    g.save();
    // Subtle translucent bottom gradient scrim (soft readability without harsh black bars)
    const scrim = g.createLinearGradient(0, H - 150, 0, H);
    scrim.addColorStop(0, 'rgba(18, 16, 15, 0)');
    scrim.addColorStop(0.55, `rgba(18, 16, 15, ${0.26 * alpha})`);
    scrim.addColorStop(1, `rgba(18, 16, 15, ${0.52 * alpha})`);
    g.fillStyle = scrim;
    g.fillRect(0, H - 150, W, 150);

    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.globalAlpha = alpha;

    // English on top (refined warm-ivory editorial italic serif)
    if (active.en) {
      g.font = 'italic 500 22px "Georgia", "Palatino Linotype", "Times New Roman", serif';
      g.shadowColor = 'rgba(18, 15, 14, 0.65)';
      g.shadowBlur = 10;
      g.shadowOffsetY = 2;
      g.fillStyle = '#FFF9EC';
      g.fillText(active.en, W * 0.5, H - 78);
    }

    // Chinese below (warm crisp literary serif)
    if (active.zh) {
      g.font = '500 25px "Songti SC", "STSong", "PingFang SC", serif';
      g.shadowColor = 'rgba(18, 15, 14, 0.72)';
      g.shadowBlur = 10;
      g.shadowOffsetY = 2;
      g.fillStyle = '#FFFFFF';
      g.fillText(active.zh, W * 0.5, H - 42);
    }

    g.restore();
  }

  root.GouacheSubtitles = { drawBilingualSubtitle };
})(window);
