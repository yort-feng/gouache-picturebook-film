#!/usr/bin/env node
/**
 * Dual-Track Pure-Code 1080p Film Exporter (`render_film.mjs`)
 * Renders native 1920x1080 @ 30fps H.264 (yuv420p) + AAC gentle BGM via headless Chrome CDP + FFmpeg
 * (with automatic native CoreGraphics stream fallback when Chrome/localhost is sandboxed).
 * Supports optional external subtitles track (`--subtitles personal/subtitles.json`) without modifying open-source HTML.
 *
 * Usage:
 *   node engine/render_film.mjs --html ./film/dali_wind_film.html --out ./output/dali_wind_opensource_clean.mp4 --bgm ./assets/bgm/dali_9shot_48s.wav
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';

function parseArgs(argv) {
  const args = {
    html: './film/dali_wind_film.html',
    out: './output/dali_wind_opensource_clean.mp4',
    bgm: './assets/bgm/dali_9shot_48s.wav',
    subtitles: ''
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--html' && argv[i + 1]) args.html = argv[++i];
    else if (k === '--out' && argv[i + 1]) args.out = argv[++i];
    else if (k === '--bgm' && argv[i + 1]) args.bgm = argv[++i];
    else if (k === '--subtitles' && argv[i + 1]) args.subtitles = argv[++i];
  }
  return args;
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium'
  ].filter(Boolean);
  for (const p of candidates) if (fs.existsSync(p)) return p;
  throw new Error('Chrome/Chromium executable not found');
}

function startServer(rootDir) {
  return new Promise((resolve, reject) => {
    const mimeMap = {
      '.html': 'text/html; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8',
      '.json': 'application/json; charset=utf-8',
      '.css': 'text/css; charset=utf-8'
    };
    const s = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const full = path.resolve(rootDir, '.' + urlPath);
      if (!full.startsWith(rootDir) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404); res.end('404'); return;
      }
      const ext = path.extname(full);
      res.writeHead(200, { 'Content-Type': mimeMap[ext] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    s.on('error', reject);
    s.listen(0, '127.0.0.1', () => resolve({ server: s, port: s.address().port }));
  });
}

function launchChrome(chromePath, w, h) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'render-film-'));
  return new Promise((resolve, reject) => {
    const proc = spawn(chromePath, [
      '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${userDataDir}`,
      `--window-size=${w},${h}`, '--force-device-scale-factor=1', '--hide-scrollbars',
      '--no-first-run', '--no-default-browser-check', 'about:blank'
    ], { stdio: ['ignore', 'pipe', 'pipe'] });
    let err = '';
    const tm = setTimeout(() => reject(new Error(err || 'Chrome launch timeout')), 15000);
    proc.stderr.on('data', (c) => {
      const t = c.toString(); err += t;
      const m = t.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) { clearTimeout(tm); resolve({ proc, ws: m[1], userDataDir }); }
    });
  });
}

class CDP {
  constructor(url) { this.url = url; this.id = 1; this.map = new Map(); }
  connect() {
    return new Promise((res, rej) => {
      this.ws = new WebSocket(this.url);
      this.ws.addEventListener('open', res);
      this.ws.addEventListener('error', rej);
      this.ws.addEventListener('message', (e) => {
        const m = JSON.parse(typeof e.data === 'string' ? e.data : e.data.toString());
        if (m.id && this.map.has(m.id)) {
          const { res: r, rej: j } = this.map.get(m.id);
          this.map.delete(m.id);
          m.error ? j(new Error(m.error.message)) : r(m.result);
        }
      });
    });
  }
  send(method, params = {}) {
    const id = this.id++;
    return new Promise((res, rej) => {
      this.map.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() { if (this.ws) this.ws.close(); }
}

function runSwiftStreamFallback(htmlAbs, subAbs, bgmPath, outPath) {
  return new Promise((resolve, reject) => {
    const runner = process.env.FILM_RUNNER_BIN || '/tmp/film_runner_bin';
    if (!fs.existsSync(runner)) return reject(new Error(`Fallback runner not found: ${runner}`));
    const htmlTxt = fs.readFileSync(htmlAbs, 'utf-8');
    const durMatch = htmlTxt.match(/DUR\s*=\s*(\d+(?:\.\d+)?)/);
    const totalSec = durMatch ? Number(durMatch[1]) : 48.0;

    const ffArgs = [
      '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1920x1080', '-r', '30', '-i', 'pipe:0'
    ];
    if (bgmPath && fs.existsSync(bgmPath)) {
      ffArgs.push('-stream_loop', '-1', '-i', bgmPath);
      const foutStart = Math.max(0, totalSec - 1.6);
      ffArgs.push(
        '-filter_complex',
        `[1:a]atrim=0:${totalSec.toFixed(3)},volume=0.36,afade=t=in:st=0:d=1.0,afade=t=out:st=${foutStart.toFixed(3)}:d=1.6[aout]`,
        '-map', '0:v', '-map', '[aout]', '-c:a', 'aac', '-b:a', '192k'
      );
    }
    ffArgs.push(
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
      '-vf', 'format=yuv420p', '-pix_fmt', 'yuv420p', '-color_range', 'tv',
      '-movflags', '+faststart', '-shortest', outPath
    );

    const cliArgs = [htmlAbs, '--stream-raw'];
    if (subAbs) cliArgs.push(subAbs);
    const producer = spawn(runner, cliArgs, { stdio: ['ignore', 'pipe', 'pipe'] });
    const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'ignore', 'pipe'] });

    let ffErr = '';
    producer.stderr.on('data', (d) => process.stdout.write(d));
    ff.stderr.on('data', (d) => (ffErr += d.toString()));
    producer.stdout.pipe(ff.stdin);

    producer.on('error', reject);
    ff.on('error', reject);
    ff.on('close', (code) => {
      if (code === 0) {
        console.log(`Exported 1080p film: ${outPath}`);
        resolve();
      } else {
        reject(new Error(`FFmpeg failed (${code}): ${ffErr.slice(-800)}`));
      }
    });
  });
}

async function main() {
  const args = parseArgs(process.argv);
  const root = process.cwd();
  const htmlAbs = path.resolve(root, args.html);
  const relHtml = '/' + path.relative(root, htmlAbs).split(path.sep).join('/');
  const outPath = path.resolve(root, args.out);
  const bgmPath = args.bgm ? path.resolve(root, args.bgm) : '';
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  let subtitleCues = null;
  let subAbs = '';
  if (args.subtitles) {
    subAbs = path.resolve(root, args.subtitles);
    if (!fs.existsSync(subAbs)) throw new Error(`Subtitles not found: ${subAbs}`);
    const parsed = JSON.parse(fs.readFileSync(subAbs, 'utf-8'));
    subtitleCues = parsed.cues || parsed;
  }

  let server, port, proc, ws, userDataDir;
  try {
    ({ server, port } = await startServer(root));
    ({ proc, ws, userDataDir } = await launchChrome(findChrome(), 1920, 1080));
  } catch (e) {
    if (server) server.close();
    if (fs.existsSync(process.env.FILM_RUNNER_BIN || '/tmp/film_runner_bin')) {
      console.log(`Chrome/HTTP unavailable (${e.code || e.message}); streaming native 1080p frames to FFmpeg...`);
      await runSwiftStreamFallback(htmlAbs, subAbs, bgmPath, outPath);
      return;
    }
    throw e;
  }
  let cdp = null;

  try {
    const u = new URL(ws);
    const targets = await (await fetch(`http://${u.host}/json/list`)).json();
    const page = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
    cdp = new CDP(page.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}${relHtml}?headless=1` });

    let info = null;
    for (let i = 0; i < 150; i++) {
      const r = await cdp.send('Runtime.evaluate', {
        expression: `JSON.stringify({ ready: !!window.__STAGE_READY, info: window.__STAGE_INFO })`,
        returnByValue: true
      });
      const p = JSON.parse(r.result.value);
      if (p.ready && p.info) { info = p.info; break; }
      await new Promise((r) => setTimeout(r, 100));
    }
    if (!info) throw new Error('Stage not ready');

    if (subtitleCues) {
      await cdp.send('Runtime.evaluate', {
        expression: `window.__SET_SUBTITLES && window.__SET_SUBTITLES(${JSON.stringify(subtitleCues)});`,
        returnByValue: true
      });
    }

    const ffArgs = ['-y', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', String(info.fps), '-i', 'pipe:0'];
    if (bgmPath && fs.existsSync(bgmPath)) {
      ffArgs.push('-stream_loop', '-1', '-i', bgmPath);
      const foutStart = Math.max(0, info.totalSec - 1.6);
      ffArgs.push(
        '-filter_complex',
        `[1:a]atrim=0:${info.totalSec.toFixed(3)},volume=0.36,afade=t=in:st=0:d=1.0,afade=t=out:st=${foutStart.toFixed(3)}:d=1.6[aout]`,
        '-map', '0:v', '-map', '[aout]', '-c:a', 'aac', '-b:a', '192k'
      );
    }
    ffArgs.push(
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
      '-vf', 'format=yuv420p', '-pix_fmt', 'yuv420p', '-color_range', 'tv',
      '-movflags', '+faststart', '-shortest', outPath
    );

    const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
    let ffErr = '';
    ff.stderr.on('data', (c) => (ffErr += c.toString()));

    const t0 = Date.now();
    for (let f = 0; f < info.totalFrames; f++) {
      await cdp.send('Runtime.evaluate', { expression: `window.__renderFrame(${f});`, returnByValue: true });
      const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 94 });
      const buf = Buffer.from(shot.data, 'base64');
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if ((f + 1) % 120 === 0 || f === info.totalFrames - 1) {
        console.log(`Rendered ${f + 1}/${info.totalFrames} frames (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
      }
    }
    ff.stdin.end();
    await new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error(ffErr)))));
    console.log(`Exported 1080p film: ${outPath}`);
  } finally {
    if (cdp) cdp.close();
    if (proc) proc.kill('SIGKILL');
    if (server) server.close();
    if (userDataDir) { try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {} }
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
