#!/usr/bin/env node
/* End-to-end test of the stage with the real pose model and no human.

   A drawn figure (a paper doll) stands in for the person in front of the camera:
   getUserMedia is replaced with a canvas stream, and the page reads that stream
   with MediaPipe exactly as it would read a webcam. The doll takes each pose in
   the alphabet, performs tutorial examples, jumps, leans and ducks.

   Needs: Playwright with Chromium, and the three MediaPipe files, which are fetched
   once into tools/.cache (about 20 MB, not committed).

     node apl-off-the-chain/tools/e2e.js            # everything
     node apl-off-the-chain/tools/e2e.js poses      # only the per-pose check

   A drawn figure is not a person: this proves the plumbing and the geometry, not
   how the model copes with real bodies, clothes and rooms. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), https = require('https');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..', '..');
const CACHE = path.join(__dirname, '.cache');
const LIB = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
const FILES = { 'vision_bundle.mjs': LIB + '/vision_bundle.mjs', 'vision_wasm_internal.js': LIB + '/wasm/vision_wasm_internal.js', 'vision_wasm_internal.wasm': LIB + '/wasm/vision_wasm_internal.wasm', 'pose_landmarker_lite.task': MODEL };
/* one photograph of a real person, from MediaPipe's own test data: a man holding both arms out level */
const PHOTO = 'https://storage.googleapis.com/mediapipe-assets/pose.jpg';
const TYPES = { '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript', '.js': 'text/javascript', '.wasm': 'application/wasm', '.task': 'application/octet-stream', '.png': 'image/png' };

let fails = 0;
function check(name, cond, extra) {
  if (!cond) { fails++; }
  console.log((cond ? 'ok   ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : ''));
}
function fetchTo(url, file) {
  return new Promise((resolve, reject) => {
    const get = (u, n) => https.get(u, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && n < 5) { res.resume(); return get(res.headers.location, n + 1); }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error(url + ' → ' + res.statusCode)); }
      const out = fs.createWriteStream(file + '.part');
      res.pipe(out); out.on('finish', () => { fs.renameSync(file + '.part', file); resolve(); });
    }).on('error', reject);
    get(url, 0);
  });
}

/* runs in the page before its own scripts: a doll on a canvas, served as the camera */
function dollCamera() {
  const c = document.createElement('canvas'); c.width = 640; c.height = 480;
  const g = c.getContext('2d');
  const doll = window.__doll = { spec: {}, lift: 0, tick: 0, canvas: c, from: null, to: null, t0: 0 };
  /* move to a pose over 450 ms, as a person would: a figure that jumps from one pose to the next
     in a single frame throws the model's tracking off in a way no real body can */
  doll.go = spec => { doll.from = doll.now ? doll.now() : null; doll.spec = spec; doll.to = window.OTC.skeleton(spec); doll.t0 = performance.now(); };
  doll.now = () => { const O = window.OTC; if (!doll.to) { doll.to = O.skeleton(doll.spec); } if (!doll.from) { return doll.to; } let k = Math.min(1, (performance.now() - doll.t0) / 450); k = k * k * (3 - 2 * k); return O.mix(doll.from, doll.to, k); };
  /* a jump is half a second in the air, by the clock: however slowly this machine runs the model,
     the doll moves in real time, as a person does */
  doll.jump = () => { doll.jumpT0 = performance.now(); };
  doll.liftNow = () => {
    if (!doll.jumpT0) { return doll.lift; }
    const u = (performance.now() - doll.jumpT0) / 500;
    if (u >= 1) { doll.jumpT0 = 0; return doll.lift; }
    return doll.lift + 0.85 * Math.sin(Math.PI * u);
  };
  function draw() {
    const O = window.OTC; if (!O) { return requestAnimationFrame(draw); }
    const j = doll.now(), S = 62, ox = 320, oy = 165 - doll.liftNow() * S;
    /* camera view: not mirrored, so the doll's left arm is on the right of the picture */
    const P = p => [ox - p[0] * S, oy - p[1] * S];
    if (doll.photo) {                                   /* a photograph instead of the doll */
      g.fillStyle = '#000'; g.fillRect(0, 0, 640, 480);
      const s = Math.min(640 / doll.photo.width, 480 / doll.photo.height), w = doll.photo.width * s, h = doll.photo.height * s;
      g.drawImage(doll.photo, (640 - w) / 2, (480 - h) / 2, w, h);
      g.fillStyle = (doll.tick++ % 2) ? '#000' : '#010101'; g.fillRect(0, 0, 3, 3);
      return requestAnimationFrame(draw);
    }
    g.fillStyle = '#b9c4cc'; g.fillRect(0, 0, 640, 480);
    g.fillStyle = '#8d8478'; g.fillRect(0, 400, 640, 80);
    g.fillStyle = (doll.tick++ % 2) ? '#b9c4cc' : '#b8c3cb'; g.fillRect(0, 0, 3, 3);      /* a new frame every time */
    const limb = (a, b, w, col) => { const A = P(a), B = P(b); g.strokeStyle = col; g.lineWidth = w * S; g.lineCap = 'round'; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); };
    const skin = '#d9a37e', shirt = '#2f5d8a', pants = '#33363d', shoe = '#1d1d1f';
    limb(j.lHip, j.lKn, 0.36, pants); limb(j.lKn, j.lAn, 0.3, pants); limb(j.rHip, j.rKn, 0.36, pants); limb(j.rKn, j.rAn, 0.3, pants);
    limb(j.lAn, [j.lAn[0] - 0.25, j.lAn[1] - 0.06], 0.2, shoe); limb(j.rAn, [j.rAn[0] + 0.25, j.rAn[1] - 0.06], 0.2, shoe);
    const q = [[j.lSh[0] - 0.12, j.lSh[1] + 0.12], [j.rSh[0] + 0.12, j.rSh[1] + 0.12], [j.rHip[0] + 0.16, j.rHip[1] - 0.1], [j.lHip[0] - 0.16, j.lHip[1] - 0.1]].map(P);
    g.fillStyle = shirt; g.beginPath(); g.moveTo(q[0][0], q[0][1]); q.slice(1).forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fill();
    limb(j.lSh, j.lEl, 0.3, shirt); limb(j.rSh, j.rEl, 0.3, shirt);
    limb(j.lEl, j.lWr, 0.22, skin); limb(j.rEl, j.rWr, 0.22, skin);
    [j.lWr, j.rWr].forEach(w => { const W = P(w); g.fillStyle = skin; g.beginPath(); g.arc(W[0], W[1], 0.15 * S, 0, 7); g.fill(); });
    const ms = [(j.lSh[0] + j.rSh[0]) / 2, (j.lSh[1] + j.rSh[1]) / 2];
    limb([ms[0], ms[1] + 0.05], [j.nose[0] * 0.5 + ms[0] * 0.5, ms[1] + 0.2], 0.26, skin);
    const H = P(j.nose);
    g.fillStyle = skin; g.beginPath(); g.ellipse(H[0], H[1], 0.3 * S, 0.38 * S, 0, 0, 7); g.fill();
    g.fillStyle = '#3a2a1e'; g.beginPath(); g.ellipse(H[0], H[1] - 0.2 * S, 0.31 * S, 0.24 * S, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#222'; g.beginPath(); g.arc(H[0] - 0.11 * S, H[1] - 0.02 * S, 0.035 * S, 0, 7); g.arc(H[0] + 0.11 * S, H[1] - 0.02 * S, 0.035 * S, 0, 7); g.fill();
    g.strokeStyle = '#7a3b2e'; g.lineWidth = 2; g.beginPath(); g.arc(H[0], H[1] + 0.12 * S, 0.1 * S, 0.2, Math.PI - 0.2); g.stroke();
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  navigator.mediaDevices.getUserMedia = async () => c.captureStream(30);
}

(async () => {
  const only = process.argv[2] || 'all';
  fs.mkdirSync(CACHE, { recursive: true });
  for (const [name, url] of Object.entries(FILES)) {
    if (!fs.existsSync(path.join(CACHE, name))) { process.stdout.write('fetching ' + name + ' … '); await fetchTo(url, path.join(CACHE, name)); console.log('done'); }
  }
  /* serve the site as it is in the repository */
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) { p += 'index.html'; }
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/apl-off-the-chain/';

  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  /* the pose library and model come from the cache, at the addresses the page asks for */
  await ctx.route(/cdn\.jsdelivr\.net|storage\.googleapis\.com/, route => {
    const name = route.request().url().split('/').pop();
    const f = path.join(CACHE, name);
    if (!fs.existsSync(f)) { return route.abort(); }
    route.fulfill({ status: 200, headers: { 'content-type': TYPES[path.extname(f)], 'access-control-allow-origin': '*' }, body: fs.readFileSync(f) });
  });
  await ctx.addInitScript(dollCamera);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) { errors.push(m.text().slice(0, 200)); } });
  await page.addInitScript(() => { window.__viol = []; document.addEventListener('securitypolicyviolation', e => window.__viol.push(e.violatedDirective + ' ' + e.blockedURI)); });
  await page.goto(base);

  /* Everything the doll does is sequenced inside the page, so that the timing is the doll's and
     not this script's: strike a pose and wait for the line to change, rest, hold on, jump. */
  const play = (steps, opts) => page.evaluate(async ([steps, opts]) => {
    const D = window.__doll, sleep = ms => new Promise(r => setTimeout(r, ms));
    const until = async (fn, ms) => { const t0 = performance.now(); while (performance.now() - t0 < ms) { if (fn()) { return true; } await sleep(30); } return false; };
    const rest = async () => { D.go({}); await until(() => reader.cand === 'REST' && reader.fired, 3000); };
    if (opts && opts.clear) { await rest(); typist.clear(); showResult(null); changed(); }
    for (const s of steps) {
      const before = typist.line();
      if (s === 'rest' || s.rest) { await rest(); }
      else if (s === 'jump') {
        const had = document.getElementById('st-result').textContent;
        /* On a machine that reads only a few frames a second, half a second in the air can fall
           between two frames. A person would jump again; so does the doll, once. */
        let seen = false;
        for (let n = 1; n <= 2 && !seen; n++) {
          D.jump();
          seen = await until(() => document.getElementById('st-result').textContent !== had || (perf && perf.done), 2500);
          if (!seen || n > 1) { window.__jumpRetries = (window.__jumpRetries || 0) + 1; }
        }
        /* read the verdict at once: a performed line moves on to the next by itself */
        return { line: typist.line(), result: document.getElementById('st-result').textContent, verdict: document.getElementById('st-verdict').textContent, src: perf ? perf.src : null };
      }
      else if (s === 'again' || s.again) { await until(() => typist.line() !== before, 7000); }
      else if (s.spec) {
        D.go(s.spec); await (s.until != null ? until(() => typist.line() === s.until, 6000) : sleep(s.ms));
        if (s.spec.lean || s.spec.duck) { D.go({}); await sleep(900); }        /* straighten up before the next thing */
      }
      else { D.go(specOf(s.k || s)); await until(() => typist.line() !== before, 7000); }
    }
    return { line: typist.line(), result: document.getElementById('st-result').textContent, arms: document.getElementById('hud-l').textContent + ' / ' + document.getElementById('hud-r').textContent };
  }, [steps, opts || {}]);
  const line = () => page.evaluate(() => typist.line());

  await page.click('#open-free');
  await page.selectOption('#st-tempo', '450');
  await page.click('#st-cam');
  const up = await page.waitForFunction(() => source === 'cam', null, { timeout: 60000 }).then(() => true, () => false);
  check('the camera path starts with the real model', up, await page.textContent('#st-msg'));
  await page.waitForTimeout(1500);
  const arms0 = (await play([])).arms;
  check('the doll is seen as a person, arms at rest', arms0 === 'left arm: down / right arm: down', arms0);

  if (only === 'all' || only === 'poses') {
    /* every pose in the alphabet, read by the model from the picture */
    const keys = await page.evaluate(() => OTC.POSES.map(p => p.k));
    const wrong = [];
    for (const k of keys) {
      const r = await play([k], { clear: true });
      if (r.line !== (k === 'NAME' ? 'x' : k)) { wrong.push(k + '→' + JSON.stringify(r.line) + ' [' + r.arms + ']'); }
    }
    check('all ' + keys.length + ' poses are read correctly from the picture by the real model', wrong.length === 0, wrong);
  }

  if (only === 'all' || only === 'flow') {
    let r = await play(['+', '/', '⍳', '1', '0', 'rest'], { clear: true });
    check('freestyle: the doll types +/⍳10', r.line === '+/⍳10', r.line);
    r = await play(['jump']);
    check('a jump runs it: 55', r.result === '55', r.result);
    r = await play(['8', 'again', 'rest']);
    check('the next stroke starts a new line, and holding 8 for a second beat types 88', r.line === '88', r.line);
    r = await play(['2', 'rest']);
    check('after a rest, a new number', r.line === '88 2', r.line);
    r = await play(['/', '\\', 'rest']);
    check('/ then \\ without resting overstrikes to ×', r.line === '88 2×', r.line);
    r = await play([{ spec: { lean: 20 }, until: '88 2/' }, 'rest']);
    check('leaning left rubs out one stroke', r.line === '88 2/', r.line);
    r = await play([{ spec: { duck: 0.95 }, until: '' }, 'rest']);
    check('ducking clears the line', r.line === '', r.line);
    r = await play([{ spec: {}, ms: 3000 }]);
    check('standing still types nothing', r.line === '', r.line);
    r = await play([{ spec: { l: 'UO', r: 'UO', wide: true }, until: '×' }, 'rest'], { clear: true });
    check('arms high with feet wide is ×', r.line === '×', r.line);
  }

  if (only === 'all' || only === 'perform') {
    /* Perform a tutorial example from start to finish: the calculator block (four lines) */
    await page.click('#st-close');
    await page.locator('.run-btn.perform').nth(1).click();
    await page.selectOption('#st-tempo', '450');
    await page.click('#st-cam');
    await page.waitForFunction(() => source === 'cam', null, { timeout: 60000 });
    await page.waitForTimeout(1200);
    const n = await page.evaluate(() => BLOCKS[1].inputs.length);
    const got = [];
    for (let i = 0; i < n; i++) {
      await page.waitForFunction(k => perf && perf.k === k && !perf.done, i, { timeout: 8000 });
      const steps = await page.evaluate(() => perf.ch.steps);
      const r = await play(steps.concat(['rest'])), j = await play(['jump']);
      got.push({ src: j.src, typed: r.line, result: j.result, verdict: j.verdict.slice(0, 34) });
    }
    check('the calculator example, performed line by line', got.length === 4 && got.every(g => /^✓ Just as the tutorial prints it/.test(g.verdict)), got);
  }

  if (only === 'all' || only === 'photo') {
    /* the same path with a photograph of a person in front of the camera */
    const file = path.join(CACHE, 'pose.jpg');
    if (!fs.existsSync(file)) { await fetchTo(PHOTO, file).catch(() => {}); }
    if (!fs.existsSync(file)) { console.log('skip the photograph could not be fetched'); }
    else {
      await page.click('#st-close').catch(() => {});
      await page.click('#open-free'); await page.click('#st-cam');
      await page.waitForFunction(() => source === 'cam', null, { timeout: 60000 });
      await play([], { clear: true });
      const r = await page.evaluate(async (b64) => {
        const img = new Image(); img.src = 'data:image/jpeg;base64,' + b64; await img.decode();
        window.__doll.photo = img;
        const t0 = performance.now(); while (performance.now() - t0 < 8000 && typist.line() === '') { await new Promise(r => setTimeout(r, 50)); }
        const out = { line: typist.line(), arms: document.getElementById('hud-l').textContent + ' / ' + document.getElementById('hud-r').textContent, wide: body.wide };
        window.__doll.photo = null;
        return out;
      }, fs.readFileSync(file).toString('base64'));
      check('a photograph of a man with both arms out level reads as +', r.line === '+', r);
    }
  }

  /* The pose library tries to post usage statistics to Google about once a minute. The page's
     security policy must refuse that, and must have had nothing else to refuse. */
  const fps = await page.evaluate(() => new Promise(res => { const ts = []; let last = 0; const orig = window.onPose; window.onPose = function (lm, t, a) { if (last) { ts.push(t - last); } last = t; if (ts.length >= 20) { window.onPose = orig; res(Math.round(1000 / (ts.reduce((x, y) => x + y, 0) / ts.length) * 10) / 10); } return orig(lm, t, a); }; }));
  console.log('note the model read ' + fps + ' frames a second here; second jumps needed: ' + (await page.evaluate(() => window.__jumpRetries || 0)));
  const viol = await page.evaluate(() => window.__viol);
  const realErrors = errors.filter(e => !/odml\.pa\.googleapis\.com/.test(e));
  check('no page errors', realErrors.length === 0, realErrors);
  check('the only thing the security policy had to refuse was the library\'s usage log to Google', viol.every(v => v === 'connect-src https://odml.pa.googleapis.com/v1/log'), viol);
  if (process.env.SHOT) { await page.screenshot({ path: process.env.SHOT }); }
  await browser.close(); server.close();
  console.log(fails ? fails + ' failed' : 'all passed');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
