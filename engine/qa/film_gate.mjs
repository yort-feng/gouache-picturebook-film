#!/usr/bin/env node
/**
 * Automated Anti-Slideshow & Visual QA Gate (`film_gate.mjs`)
 * Verifies every shot in a pure-code Canvas film stage:
 *  1. Zero blank or solid-color broken frames
 *  2. Real intra-shot motion (pixel MAD between 22%, 52%, 78% of each shot > threshold)
 *  3. Exports crisp per-shot hero keyframes (S01.png..S09.png) + 2xN contact sheet!
 *
 * Usage:
 *   node engine/qa/film_gate.mjs --html ./film/dali_wind_film.html [--subtitles ./personal/subtitles.json] [--out-dir ./output/qa]
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, execFileSync } from 'node:child_process';

function parseArgs(argv) {
  const args = {
    html: './film/dali_wind_film.html',
    subtitles: '',
    outDir: './output/qa',
    minMotion: 1.2
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--html' && argv[i + 1]) args.html = argv[++i];
    else if (k === '--subtitles' && argv[i + 1]) args.subtitles = argv[++i];
    else if (k === '--out-dir' && argv[i + 1]) args.outDir = argv[++i];
    else if (k === '--min-motion' && argv[i + 1]) args.minMotion = Number(argv[++i]);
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
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'film-gate-'));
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

function buildContactSheet(shots, shotsDir, outDir) {
  if (shots.length < 2) return;
  const cols = 2;
  const rows = Math.ceil(shots.length / cols);
  const inputs = [];
  for (const s of shots) inputs.push('-i', path.join(shotsDir, `${s.id}.png`));
  const labels = shots.map((_, i) => `[${i}:v]scale=640:360[v${i}]`).join(';');
  const concatIn = shots.map((_, i) => `[v${i}]`).join('');
  const contactPath = path.join(outDir, 'contact_sheet.png');
  execFileSync('ffmpeg', [
    '-y', ...inputs,
    '-filter_complex', `${labels};${concatIn}concat=n=${shots.length}:v=1:a=0,tile=${cols}x${rows}:padding=8:margin=8:color=0x1A1816`,
    contactPath
  ], { stdio: 'ignore' });
  console.log(`Contact sheet saved: ${contactPath}`);
}

function runSwiftFallback(htmlAbs, subAbs, outDir, minMotion) {
  const runner = process.env.FILM_RUNNER_BIN || '/tmp/film_runner_bin';
  if (!fs.existsSync(runner)) throw new Error(`Fallback runner not found: ${runner}`);
  const cliArgs = [htmlAbs, '--qa', outDir, String(minMotion)];
  if (subAbs) cliArgs.push(subAbs);
  const res = execFileSync(runner, cliArgs, { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'] });
  if (res) process.stdout.write(res);
  const repPath = path.join(outDir, 'film_gate_report.json');
  const rep = JSON.parse(fs.readFileSync(repPath, 'utf-8'));
  buildContactSheet(rep.shots || [], path.join(outDir, 'shots'), outDir);
  if (!rep.passed) {
    console.error(`FILM GATE FAILED: ${rep.failed} shot(s) below motion/contrast bar.`);
    process.exitCode = 1;
  } else {
    console.log(`FILM GATE PASSED: all ${rep.shots.length} shots verified with real motion & contrast.`);
  }
}

async function main() {
  const args = parseArgs(process.argv);
  const root = process.cwd();
  const htmlAbs = path.resolve(root, args.html);
  const relHtml = '/' + path.relative(root, htmlAbs).split(path.sep).join('/');
  const outDir = path.resolve(root, args.outDir);
  const shotsDir = path.join(outDir, 'shots');
  fs.mkdirSync(shotsDir, { recursive: true });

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
    ({ proc, ws, userDataDir } = await launchChrome(findChrome(), 1280, 720));
  } catch (e) {
    if (server) server.close();
    if (fs.existsSync(process.env.FILM_RUNNER_BIN || '/tmp/film_runner_bin')) {
      console.log(`Chrome/HTTP unavailable (${e.code || e.message}); running native CoreGraphics QA fallback...`);
      runSwiftFallback(htmlAbs, subAbs, outDir, args.minMotion);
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
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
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
    if (!info) throw new Error('Stage did not become ready');

    if (subtitleCues) {
      await cdp.send('Runtime.evaluate', {
        expression: `window.__SET_SUBTITLES && window.__SET_SUBTITLES(${JSON.stringify(subtitleCues)});`,
        returnByValue: true
      });
    }

    const shots = info.shots || [{ id: 'S01', title: 'Full', start: 0, end: info.totalSec }];
    const report = [];
    let failed = 0;

    for (const s of shots) {
      const dur = s.end - s.start;
      const tA = s.start + dur * 0.22;
      const tMid = s.start + dur * 0.52;
      const tB = s.start + dur * 0.78;

      const evalExpr = `(() => {
        const src = document.getElementById('c');
        const tmp = document.createElement('canvas'); tmp.width = 160; tmp.height = 90;
        const tg = tmp.getContext('2d', { willReadFrequently: true });
        const grab = (tt) => {
          window.__render(tt);
          tg.drawImage(src, 0, 0, 160, 90);
          return tg.getImageData(0, 0, 160, 90).data;
        };
        const a = grab(${tA});
        const m = grab(${tMid});
        const b = grab(${tB});
        let diffAM = 0, diffMB = 0, sum = 0, sumSq = 0;
        const n = 160 * 90;
        for (let i = 0; i < a.length; i += 4) {
          const lum = 0.299 * m[i] + 0.587 * m[i + 1] + 0.114 * m[i + 2];
          sum += lum; sumSq += lum * lum;
          diffAM += (Math.abs(a[i] - m[i]) + Math.abs(a[i+1] - m[i+1]) + Math.abs(a[i+2] - m[i+2])) / 3;
          diffMB += (Math.abs(m[i] - b[i]) + Math.abs(m[i+1] - b[i+1]) + Math.abs(m[i+2] - b[i+2])) / 3;
        }
        const mean = sum / n;
        const std = Math.sqrt(Math.max(0, sumSq / n - mean * mean));
        window.__render(${tMid});
        return JSON.stringify({
          motionAM: Number((diffAM / n).toFixed(2)),
          motionMB: Number((diffMB / n).toFixed(2)),
          lumaStd: Number(std.toFixed(1))
        });
      })()`;

      const r = await cdp.send('Runtime.evaluate', { expression: evalExpr, returnByValue: true });
      const metrics = JSON.parse(r.result.value);
      const maxMotion = Math.max(metrics.motionAM, metrics.motionMB);
      const pass = metrics.lumaStd >= 12 && maxMotion >= args.minMotion;
      if (!pass) failed++;

      const shotPng = await cdp.send('Page.captureScreenshot', { format: 'png' });
      const fp = path.join(shotsDir, `${s.id}.png`);
      fs.writeFileSync(fp, Buffer.from(shotPng.data, 'base64'));

      report.push({
        id: s.id,
        title: s.title,
        span: `${s.start.toFixed(1)}s-${s.end.toFixed(1)}s`,
        ...metrics,
        pass
      });
      console.log(`[${pass ? 'PASS' : 'FAIL'}] ${s.id} (${s.title}) | motion=${metrics.motionAM}/${metrics.motionMB} | lumaStd=${metrics.lumaStd} -> ${fp}`);
    }

    buildContactSheet(shots, shotsDir, outDir);
    fs.writeFileSync(path.join(outDir, 'film_gate_report.json'), JSON.stringify({ passed: failed === 0, failed, shots: report }, null, 2));
    if (failed > 0) {
      console.error(`FILM GATE FAILED: ${failed} shot(s) below motion/contrast bar.`);
      process.exitCode = 1;
    } else {
      console.log(`FILM GATE PASSED: all ${shots.length} shots verified with real motion & contrast.`);
    }
  } finally {
    if (cdp) cdp.close();
    if (proc) proc.kill('SIGKILL');
    if (server) server.close();
    if (userDataDir) fs.rmSync(userDataDir, { recursive: true, force: true });
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
