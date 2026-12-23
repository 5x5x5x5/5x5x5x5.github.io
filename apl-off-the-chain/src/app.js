/* APL, off the chain — the page.

   The pose alphabet and its reader are in poses.js (window.OTC). The engine glue,
   symbol table, backtick keys, example dependencies and Life grid are the same
   code as "APL, out loud": tools/build.py copies them in from ../apl/index.html
   where the SHARED marks are. What is written here is the rest: the reference
   charts, the Run and Perform buttons, and the stage. */
'use strict';
var O = window.OTC;
function $(id) { return document.getElementById(id); }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

/*@SHARED:vocab@*/

/*@SHARED:engine@*/

/*@SHARED:keys@*/

/*@SHARED:deps@*/

/*@SHARED:life@*/

/* ---------- stick figures ---------- */
/* one drawing routine for the chart, the next-move panel and the step strip, from the same
   skeleton the recogniser is tested on. full: draw the legs too. */
function figureSVG(spec, full) {
  var j = O.skeleton(spec), top = 1.8, bottom = full ? -3.8 : -1.95;
  function pt(n) { return j[n][0].toFixed(2) + ',' + (-j[n][1]).toFixed(2); }
  function poly(cls, names) { return '<polyline' + (cls ? ' class="' + cls + '"' : '') + ' points="' + names.map(pt).join(' ') + '"/>'; }
  var sx = (j.lSh[0] + j.rSh[0]) / 2, sy = (j.lSh[1] + j.rSh[1]) / 2, hx = (j.lHip[0] + j.rHip[0]) / 2, hy = (j.lHip[1] + j.rHip[1]) / 2;
  var s = poly('', ['lSh', 'rSh']) +
    '<line x1="' + sx.toFixed(2) + '" y1="' + (-sy).toFixed(2) + '" x2="' + hx.toFixed(2) + '" y2="' + (-hy).toFixed(2) + '"/>' +
    poly('', ['lHip', 'rHip']);
  if (full) {
    s += poly('', ['lHip', 'lKn', 'lAn']) + poly('', ['rHip', 'rKn', 'rAn']) + '<line class="floor" x1="-2" y1="3.7" x2="2" y2="3.7"/>';
  }
  s += poly('arm', ['lSh', 'lEl', 'lWr']) + poly('arm', ['rSh', 'rEl', 'rWr']);
  s += '<circle class="head" cx="' + j.nose[0].toFixed(2) + '" cy="' + (-j.nose[1] - 0.06).toFixed(2) + '" r="0.3"/>';
  return '<svg class="fig" viewBox="-2.2 ' + (-top) + ' 4.4 ' + (top - bottom).toFixed(2) + '" focusable="false" aria-hidden="true">' + s + '</svg>';
}
function specOf(k) { var p = O.BY_KEY[k]; return p ? { l: p.l, r: p.r, wide: !!p.wide } : {}; }
function shown(k) { return k === 'NAME' ? 'name' : k; }

/* ---------- reference: the chart of poses ---------- */
var FAMILIES = [
  ['digits', 'Numbers', 'The right arm climbs: low, level, high, straight up is 1, 2, 3, 4. The left arm straight up is five, a high five, and the right arm adds to it. Both hands on your head make the ring, 0. Keep your arms up between digits to build one number, and lower them to start the next.'],
  ['marks', 'Marks: the left arm alone', 'Low is the point, level is the dash, high is the raised dash that marks a negative number.'],
  ['straight', 'Both arms straight', 'Your arms draw the symbol.'],
  ['elbows', 'One elbow', 'One arm bent and the other down. The left arm opens a bracket and stands for the left argument; the right arm closes it and stands for the right.'],
  ['both', 'Both elbows', 'Both arms bent.'],
  ['ring', 'The ring', 'Your left hand on your head is the ring. The right arm draws the stroke through it.'],
  ['grade', 'The grades', 'Left hand on your waist, and point the way the order goes.'],
  ['body', 'The whole body', 'When the camera can see your feet, × has a pose of its own.']
];
function buildPoseChart() {
  $('pose-chart').innerHTML = FAMILIES.map(function (f) {
    var cards = O.POSES.filter(function (p) { return p.fam === f[0]; }).map(function (p) {
      return '<div class="card" title="' + esc(p.why) + '">' + figureSVG(specOf(p.k), !!p.wide) +
        '<span class="g">' + esc(shown(p.k)) + '</span><span class="how">' + esc(p.how) + '</span></div>';
    }).join('');
    return '<div class="fam"><h3>' + esc(f[1]) + '</h3><p>' + esc(f[2]) + '</p><div class="cards">' + cards + '</div></div>';
  }).join('');
}
function buildOverChart() {
  $('over-chart').innerHTML = '<table><thead><tr><th>first</th><th>then</th><th>makes</th><th>because</th></tr></thead><tbody>' +
    O.OVERSTRIKES.map(function (o) {
      return '<tr><td class="apl">' + esc(o[0]) + '</td><td class="apl">' + esc(o[1]) + '</td><td class="apl">' + esc(o[2]) + '</td><td>' + esc(o[3]) + '</td></tr>';
    }).join('') + '</tbody></table>';
}
/* how to strike a symbol, in words */
function howTo(g) {
  var p = O.BY_KEY[g], parts = O.PARTS[g];
  if (p && !p.wide) { return p.how; }
  if (parts) { return parts[0] + ' then ' + parts[1] + (p ? ', or ' + p.how : ''); }
  return '';
}
function buildTable() {
  var rows = VOCAB.filter(function (v) { return v.g; }).map(function (v) {
    return '<tr><td class="apl">' + esc(v.g) + '</td><td>' + esc(v.name) + '</td>' +
      '<td class="apl">' + (v.key ? '`' + esc(v.key) : '') + '</td>' +
      '<td>' + esc(howTo(v.g)) + '</td><td>' + esc(v.hint || '') + '</td></tr>';
  }).join('');
  $('vocab-table').innerHTML =
    '<table><thead><tr><th>symbol</th><th>name</th><th>type</th><th>pose</th><th>meaning</th></tr></thead><tbody>' +
    rows + '</tbody></table>';
}

/* ---------- tutorial code blocks: Run and Perform ---------- */
var BLOCKS = [];      /* { pre, title, inputs: [{ src, expect: [lines] }] } */
function headingBefore(el) {
  for (var n = el.previousElementSibling; n; n = n.previousElementSibling) {
    if (/^H[1-3]$/.test(n.tagName)) { return n.textContent; }
  }
  return '';
}
function enhanceBlocks() {
  document.querySelectorAll('#tutorial pre').forEach(function (pre) {
    var code = pre.querySelector('code');
    if (!code) { return; }
    var inputs = [];
    code.textContent.replace(/\n$/, '').split('\n').forEach(function (l) {
      if (/^ {6}\S/.test(l)) { inputs.push({ src: l.trim(), expect: [] }); }
      else if (inputs.length) { inputs[inputs.length - 1].expect.push(l); }
    });
    if (inputs.length) { BLOCKS.push({ pre: pre, title: headingBefore(pre), inputs: inputs }); }
  });
  BLOCKS.forEach(function (blk, b) {
    blk.inputs.forEach(function (inp) {
      var m = /^([A-Za-z_∆⍙][A-Za-z_0-9∆⍙]*)\s*←/.exec(inp.src);
      if (m) { (DEFS[m[1]] = DEFS[m[1]] || []).push({ b: b, src: inp.src }); }
    });
  });
  BLOCKS.forEach(function (blk, b) {
    var pre = blk.pre, box = document.createElement('div');
    box.className = 'blk-btns';
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'run-btn'; btn.textContent = 'Run';
    btn.setAttribute('aria-label', 'run this example');
    var per = document.createElement('button');
    per.type = 'button'; per.className = 'run-btn perform'; per.textContent = 'Perform';
    per.setAttribute('aria-label', 'perform this example with your body');
    box.appendChild(btn); box.appendChild(per);
    var out = document.createElement('div');
    out.className = 'live-out'; out.hidden = true;
    out.setAttribute('aria-live', 'polite');
    pre.after(out); pre.appendChild(box);
    function show(src, r, note) {
      var s = document.createElement('div');
      s.className = 'live-src'; s.textContent = '      ' + src + (note ? '   ⍝ ' + note : '');
      out.appendChild(s);
      (r.quad || []).forEach(function (q) { var qd = document.createElement('div'); qd.textContent = q; out.appendChild(qd); });
      if (!r.shy) {
        var d = document.createElement('div');
        d.className = r.ok ? '' : 'log-err';
        d.textContent = (r.text === '' ? '(no display)' : r.text);
        out.appendChild(d);
      }
      logEntry(src, r);
    }
    btn.addEventListener('click', async function () {
      if (btn.disabled) { return; }
      btn.disabled = true; btn.textContent = '…';
      out.hidden = false; out.innerHTML = '';
      for (var k = 0; k < blk.inputs.length; k++) {
        var r = await runWithDeps(blk.inputs[k].src, b, show, 0);
        show(blk.inputs[k].src, r);
      }
      btn.disabled = false; btn.textContent = 'Run';
    });
    per.addEventListener('click', function () { openStage(b); });
  });
}
/* The buttons sit in the top-right corner of their block. Where the first line of code is long
   enough to reach them, move the code down a row instead of covering it. A block that scrolls
   sideways is made focusable so the keyboard can scroll it too. */
function fitRunButtons() {
  document.querySelectorAll('#tutorial pre').forEach(function (pre) {
    var box = pre.querySelector('.blk-btns'), code = pre.querySelector('code');
    if (!box || !code) { return; }
    pre.classList.remove('clear-run');
    var b = box.getBoundingClientRect(), range = document.createRange(), hit = false;
    range.selectNodeContents(code);
    var rects = range.getClientRects();
    for (var i = 0; i < rects.length; i++) {
      if (rects[i].width > 0 && rects[i].right > b.left - 6 && rects[i].bottom > b.top && rects[i].top < b.bottom) { hit = true; break; }
    }
    if (hit) { pre.classList.add('clear-run'); }
    if (code.scrollWidth > code.clientWidth + 1) { code.tabIndex = 0; } else { code.removeAttribute('tabindex'); }
  });
}

/* ================= the stage ================= */
var typist = new O.Typist({ nameFor: nameFor });
var reader = new O.Reader(typist, { dwell: 650 });
var body = new O.Body();
var source = null;        /* null: stage closed · 'mann': the mannequin · 'cam': the camera */
var perf = null;          /* the example being performed: { b, k, src, expect, ch, states, done }, or null for freestyle */
var stageOpener = null, rafId = 0, busyRun = false, advanceTimer = 0, deafUntil = 0;
var ghost = null;         /* the pose to make next, drawn over you in the view: { l, r, wide } or null */
var canvas, g2, video, viewEl;

/* the last name given a value in this session */
function lastName() {
  for (var i = replayLog.length - 1; i >= 0; i--) {
    var all = replayLog[i].match(/[A-Za-z_∆⍙][A-Za-z_0-9∆⍙]*(?=\s*(\[[^\]]*\]\s*)?←)/g);
    if (all) { return all[all.length - 1]; }
  }
  return null;
}
/* what the hands-on-chest pose writes: the name the example wants next, else the last one defined */
function nameFor(t) {
  if (perf) {
    var cells = perf.ch.cells, i;
    for (i = t.cells.length; i < cells.length; i++) { if (cells[i].t === 'name') { return cells[i].v; } }
    for (i = cells.length - 1; i >= 0; i--) { if (cells[i].t === 'name') { return cells[i].v; } }
  }
  return lastName() || 'x';
}

/* ---------- open, close ---------- */
/* b: the number of a tutorial example to perform, or null for freestyle */
function openStage(b) {
  var el = $('stage');
  if (source === null) {
    stageOpener = document.activeElement;
    if (el.showModal) { el.showModal(); } else { el.setAttribute('open', ''); }
    document.body.classList.add('stage-open');
    source = 'mann';
    body = new O.Body();
    mannGo({}, 1);
    sizeCanvas();
    if (!rafId) { rafId = requestAnimationFrame(tick); }
  }
  /* coming back to freestyle keeps the line you left there */
  if (b == null && !perf) { changed(); } else { setPerf(b == null ? null : b, 0); }
  $('st-close').focus();
}
function closeStage() { var el = $('stage'); if (el.close && el.open) { el.close(); } else { stageClosed(); } }
/* whatever closed the dialog (the button, Esc), stop everything */
function stageClosed() {
  if (source === null) { return; }
  cancelDemo(); clearTimeout(advanceTimer);
  stopCamera();
  cancelAnimationFrame(rafId); rafId = 0;
  source = null;
  $('stage').removeAttribute('open');
  document.body.classList.remove('stage-open');
  if (stageOpener && stageOpener.focus) { stageOpener.focus(); }
  stageOpener = null;
}
function stageKeys(ev) {
  var tag = ev.target.tagName;
  if (ev.key === 'Enter' && tag !== 'BUTTON' && tag !== 'SELECT' && tag !== 'SUMMARY') { ev.preventDefault(); doRun(); return; }
  if (ev.key === 'Backspace' && tag !== 'INPUT') { ev.preventDefault(); rubOut(); }
}

/* ---------- what is being performed ---------- */
function statesOf(ch) {      /* the line after each step of a choreography */
  var names = ch.cells.filter(function (c) { return c.t === 'name'; }).map(function (c) { return c.v; }), ni = 0;
  var t = new O.Typist({ nameFor: function () { return names[ni++] || 'x'; } }), out = [''];
  ch.steps.forEach(function (s) { if (s.rest) { t.rest(); } else { t.strike(s.k); } out.push(t.line()); });
  return out;
}
function setPerf(b, k) {
  cancelDemo(); clearTimeout(advanceTimer);
  if (b == null || !BLOCKS[b]) { perf = null; }
  else {
    var inp = BLOCKS[b].inputs[k || 0], ch = O.choreograph(inp.src);
    perf = { b: b, k: k || 0, src: inp.src, expect: inp.expect.join('\n'), ch: ch, states: statesOf(ch), done: false };
  }
  typist.clear();
  showResult(null);
  if (source === 'mann') { mannGo({}, 200); }
  $('st-title').textContent = perf ? (BLOCKS[b].title || 'Example') : 'Freestyle';
  $('st-sub').textContent = perf ? 'example ' + (b + 1) + ' of ' + BLOCKS.length + (BLOCKS[b].inputs.length > 1 ? ' · line ' + (perf.k + 1) + ' of ' + BLOCKS[b].inputs.length : '') : 'strike any pose · jump to run';
  changed();
}
function nextInput() {
  if (!perf) { return; }
  if (perf.k + 1 < BLOCKS[perf.b].inputs.length) { setPerf(perf.b, perf.k + 1); }
  else if (BLOCKS[perf.b + 1]) { setPerf(perf.b + 1, 0); }
  else { setPerf(null); }
}
function madeOf(whole, part) {
  if (whole === part) { return true; }
  var p = O.PARTS[whole];
  return !!p && (madeOf(p[0], part) || madeOf(p[1], part));
}
/* where the typed line stands against the example: { next: index of the next step, off, complete, cells: how many are done } */
function progress() {
  var line = typist.line(), st = perf.states, steps = perf.ch.steps, tc = typist.cells, cc = perf.ch.cells, i, n = -1, cells = 0;
  while (cells < tc.length && cells < cc.length && tc[cells].v === cc[cells].v) { cells++; }
  for (i = 0; i < st.length; i++) { if (st[i] === line) { n = i; break; } }
  if (n >= 0) {
    if (steps[n] && steps[n].rest && !typist.open) { n++; }
    return { next: n, off: false, complete: n >= steps.length, cells: cells };
  }
  /* not a state on the usual path: fine if the last cell is on its way to the right one by another order of strokes */
  var last = tc[tc.length - 1], ok = !!last && tc.length <= cc.length && cells >= tc.length - 1;
  if (ok) {
    var want = cc[tc.length - 1];
    ok = last.t === 'g' && want.t === 'g' && madeOf(want.v, last.v);
    if (ok) {
      for (i = 0; i < steps.length; i++) {
        if (!steps[i].rest && steps[i].cell === tc.length - 1 && last.strokes.indexOf(steps[i].k) < 0) { return { next: i, off: false, complete: false, cells: cells }; }
      }
    }
  }
  return { next: -1, off: true, complete: false, cells: cells };
}

/* ---------- drawing the paper ---------- */
function stepButton(s, cls) {
  var p = s.rest ? null : O.BY_KEY[s.k];
  var label = s.rest ? 'rest' : s.again ? '+1' : shown(s.k);
  var title = s.rest ? 'lower your arms' : s.again ? 'hold the pose for another beat' : p.how;
  return '<button type="button" class="step' + (s.rest ? ' rest' : '') + cls + '" data-k="' + (s.rest ? 'REST' : s.again ? 'AGAIN' : esc(s.k)) + '" title="' + esc(title) + '">' + esc(label) + '</button>';
}
function changed() {
  var line = typist.line(), lineEl = $('st-line'), hint = '', pr = null;
  lineEl.textContent = line;
  ['st-target-label', 'st-target', 'st-next-label', 'st-next', 'st-steps'].forEach(function (id) { $(id).hidden = !perf; });
  $('st-watch').hidden = !perf; $('st-skip').hidden = !perf;
  if (perf) {
    pr = progress();
    var cc = perf.ch.cells, html = '', prev = '';
    cc.forEach(function (c, i) {
      var gap = /[0-9A-Za-z_]$/.test(prev) && /^[0-9A-Za-z_¯]/.test(c.v);
      var now = !pr.off && !pr.complete && perf.ch.steps[pr.next] && (perf.ch.steps[pr.next].cell === i || (perf.ch.steps[pr.next].rest && perf.ch.steps[pr.next + 1] && perf.ch.steps[pr.next + 1].cell === i));
      html += '<span class="' + (i < pr.cells && !now ? 'done' : '') + (now ? ' now' : '') + (gap ? ' gap' : '') + '">' + (gap ? ' ' : '') + esc(c.v) + '</span>';
      prev = c.v;
    });
    $('st-target').innerHTML = html;
    $('st-steps').innerHTML = perf.ch.steps.map(function (s, i) {
      return stepButton(s, (!pr.off && i < pr.next) || pr.complete ? ' done' : (i === pr.next ? ' now' : ''));
    }).join('');
    var nx = $('st-next'), step = pr.off ? null : perf.ch.steps[pr.next];
    if (perf.done) {
      nx.innerHTML = figureSVG({}, false) + '<div><div class="how">Done.</div><div class="why">Next ▸ moves on.</div></div>';
    } else if (pr.complete) {
      nx.innerHTML = figureSVG({ lift: 0.45 }, true) + '<div><div class="g">⍎</div><div class="how">Jump to run it.</div><div class="why">or press Run, or Enter</div></div>';
      hint = '<b>Jump!</b> The line is ready.';
    } else if (pr.off) {
      nx.innerHTML = figureSVG({ lean: 20 }, false) + '<div><div class="how">Lean to your left to rub out.</div><div class="why">or press Rub out, or Backspace</div></div>';
      hint = '<b>Off the script.</b> Rub out the last stroke and try it again.';
    } else if (step.rest) {
      nx.innerHTML = figureSVG({}, false) + '<div><div class="how">Lower your arms.</div><div class="why">that moves on to the next place</div></div>';
    } else if (step.again) {
      nx.innerHTML = figureSVG(specOf(step.k), false) + '<div><div class="g">' + esc(shown(step.k)) + '</div><div class="how">Hold it for another beat.</div><div class="why">a held pose strikes again</div></div>';
    } else {
      var p = O.BY_KEY[step.k];
      nx.innerHTML = figureSVG(specOf(step.k), !!p.wide) + '<div><div class="g">' + esc(step.k === 'NAME' ? nameFor(typist) : step.k) + '</div><div class="how">' + esc(p.how) + '</div><div class="why">' + esc(p.why) + '</div></div>';
    }
    if (!perf.ch.ok) { hint = 'This line has a symbol with no pose. Type it in the dock instead.'; }
  } else if (!line) {
    hint = 'Strike a pose, or open “Every move” below. Jump to run.';
  }
  var gs = pr && !pr.off && !pr.complete && !perf.done ? perf.ch.steps[pr.next] : null;
  ghost = gs ? (gs.rest ? {} : specOf(gs.k)) : null;
  lineEl.classList.toggle('off', !!(pr && pr.off));
  $('st-hint').innerHTML = hint;
  $('st-run').disabled = !line; $('st-bs').disabled = !line; $('st-clear').disabled = !line;
}
function showResult(r) {
  var el = $('st-result');
  el.textContent = r ? (r.quad || []).concat(r.shy ? [] : [r.text]).join('\n') : '';
  el.classList.toggle('err', !!r && !r.ok);
  $('st-verdict').textContent = '';
}

/* ---------- the three things the body can do to a line ---------- */
async function doRun() {
  var src = typist.line();
  if (!src || busyRun) { return; }
  busyRun = true; clearTimeout(advanceTimer);
  var r = perf ? await runWithDeps(src, perf.b, function (dsrc, dr) { logEntry(dsrc, dr); }, 0) : await execAPL(src);
  busyRun = false;
  logEntry(src, r);
  showResult(r);
  typist.fresh = true;
  if (perf) {
    if (O.canon(src) === O.canon(perf.src)) {
      var out = (r.quad || []).concat(r.shy ? [] : [r.text]).join('\n'), last = perf.k + 1 >= BLOCKS[perf.b].inputs.length;
      perf.done = true;
      $('st-verdict').textContent = !r.ok ? 'The engine objected.' :
        (out === perf.expect ? (out ? '✓ Just as the tutorial prints it.' : '✓ Stored.') : 'It ran. The tutorial prints: ' + perf.expect) +
        (last ? ' That is the whole example.' : ' Next line coming up.');
      if (!last && r.ok) { advanceTimer = setTimeout(nextInput, 1900); }
    } else {
      $('st-verdict').textContent = 'That ran, but it is not the line above.';
    }
  }
  changed();
}
function rubOut() { cancelDemo(); if (typist.backspace()) { changed(); } }
function clearLine() { cancelDemo(); typist.clear(); showResult(null); changed(); }
function flash(text) {
  var el = $('hud-flash');
  el.textContent = text; el.classList.remove('on');
  void el.offsetWidth;                 /* restart the animation */
  el.classList.add('on');
}

/* ---------- one frame of pose, from the camera or the mannequin ---------- */
var hudLast = {};
function setText(id, text) { if (hudLast[id] !== text) { hudLast[id] = text; $(id).textContent = text; } }
function onPose(lm, t, aspect) {
  var m = lm ? O.measure(lm, aspect) : null;
  var events = t < deafUntil ? [] : body.update(t, m);
  var busy = body.busy(t);
  if (busy) { reader.pause(t + 250); }
  var key = m && !busy ? O.readPose(m, body.wide) : null;
  var r = reader.update(t, key);
  events.forEach(function (e) {
    if (e === 'jump') { flash('RUN'); doRun(); }
    else if (e === 'lean') { flash('RUB OUT'); if (typist.backspace()) { changed(); } }
    else if (e === 'duck') { flash('CLEAR'); typist.clear(); showResult(null); changed(); }
  });
  if (r.struck) { changed(); struckAt = t; if (strikeWaiter) { var w = strikeWaiter; strikeWaiter = null; w(r.struck); } }
  /* the ring, the symbol in it, and what each arm reads as */
  var hg = $('hud-glyph'), on = !!r.cand && r.cand !== 'REST';
  if (on) {
    var pv = r.again ? { how: 'again', v: shown(r.cand) === 'name' ? nameFor(typist) : r.cand } : typist.preview(r.cand);
    setText('hud-g', pv.v);
    $('hud-g').style.fontSize = pv.v.length > 2 ? Math.max(0.9, 2.9 * 2.2 / pv.v.length) + 'rem' : '';
    hg.style.setProperty('--p', r.frac.toFixed(3));
    setText('hud-note', r.again ? 'hold on for another' : pv.how === 'over' ? 'struck over the last one' : pv.how === 'append' ? 'same number' : '');
  } else { setText('hud-note', ''); }
  hg.classList.toggle('on', on);
  hg.classList.toggle('again', on && r.again);
  hg.classList.toggle('struck', on && t - struckAt < 260);
  var ls = m ? O.armShape(m.l) : null, rs = m ? O.armShape(m.r) : null;
  setText('hud-l', m ? 'left arm: ' + (ls ? O.ARM[ls].say : (m.l.seen ? 'in between' : 'out of sight')) : '');
  setText('hud-r', m ? 'right arm: ' + (rs ? O.ARM[rs].say : (m.r.seen ? 'in between' : 'out of sight')) : '');
  draw(lm, aspect, on);
  return m;
}
var struckAt = -1e9, strikeWaiter = null;

/* ---------- drawing the view ---------- */
function sizeCanvas() {
  var r = viewEl.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.max(2, Math.round(r.width * d)); canvas.height = Math.max(2, Math.round(r.height * d));
}
function draw(lm, aspect, live) {
  var W = canvas.width, H = canvas.height, w = W, h = W / aspect;
  if (h > H) { h = H; w = H * aspect; }
  var fx = (W - w) / 2, fy = (H - h) / 2, cam = source === 'cam';
  g2.fillStyle = '#0E0E10'; g2.fillRect(0, 0, W, H);
  if (cam && video.readyState >= 2) {
    g2.save(); g2.translate(fx + w, fy); g2.scale(-1, 1);      /* mirror: you see yourself as in a looking glass */
    g2.drawImage(video, 0, 0, w, h);
    g2.restore();
  }
  if (!lm) { return; }
  function P(i) { return [fx + (1 - lm[i].x) * w, fy + lm[i].y * h]; }
  function seen(i) { return (lm[i].visibility == null ? 1 : lm[i].visibility) >= 0.5; }
  var L = O.LM, a = P(L.lSh), b = P(L.rSh), sw = Math.hypot(a[0] - b[0], a[1] - b[1]);
  var thick = cam ? Math.max(3, sw * 0.06) : sw * 0.2;
  var bodyCol = cam ? 'rgba(244, 244, 240, 0.8)' : '#CFCFC6', armCol = live ? '#FF8A7E' : '#F4F4F0';
  function bone(names, col) {
    var pts = names.filter(function (n) { return seen(L[n]); }).map(function (n) { return P(L[n]); });
    if (pts.length !== names.length) { return; }
    g2.strokeStyle = col; g2.lineWidth = thick; g2.lineCap = 'round'; g2.lineJoin = 'round';
    g2.beginPath(); g2.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) { g2.lineTo(pts[i][0], pts[i][1]); }
    g2.stroke();
  }
  if (!cam) {                                            /* the floor the mannequin stands on */
    var fl = fy + (0.36 + 3.6 * 0.15) * h + thick * 0.7;
    g2.strokeStyle = '#3A3A40'; g2.lineWidth = Math.max(1, thick * 0.12);
    g2.beginPath(); g2.moveTo(fx + w * 0.2, fl); g2.lineTo(fx + w * 0.8, fl); g2.stroke();
  }
  bone(['lHip', 'lKn', 'lAn'], bodyCol); bone(['rHip', 'rKn', 'rAn'], bodyCol);
  bone(['lSh', 'rSh', 'rHip', 'lHip', 'lSh'], bodyCol);
  if (!cam && [L.lSh, L.rSh, L.rHip, L.lHip].every(seen)) {            /* the mannequin has a solid body */
    g2.fillStyle = bodyCol; g2.beginPath();
    [L.lSh, L.rSh, L.rHip, L.lHip].forEach(function (i, n) { var p = P(i); if (n) { g2.lineTo(p[0], p[1]); } else { g2.moveTo(p[0], p[1]); } });
    g2.closePath(); g2.fill();
  }
  bone(['lSh', 'lEl', 'lWr'], armCol); bone(['rSh', 'rEl', 'rWr'], armCol);
  /* the next pose, as dashed arms hung from your own shoulders: match them */
  if (ghost && seen(L.lSh) && seen(L.rSh)) {
    var gj = O.skeleton(ghost), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    g2.save();
    g2.strokeStyle = 'rgba(255, 138, 126, 0.9)'; g2.fillStyle = 'rgba(255, 138, 126, 0.9)';
    g2.lineWidth = Math.max(2, sw * 0.045); g2.lineCap = 'round'; g2.setLineDash([sw * 0.12, sw * 0.12]);
    [['lSh', 'lEl', 'lWr'], ['rSh', 'rEl', 'rWr']].forEach(function (arm) {
      g2.beginPath();
      arm.forEach(function (n, i) { var x = mx + gj[n][0] * sw, y = my - gj[n][1] * sw; if (i) { g2.lineTo(x, y); } else { g2.moveTo(x, y); } });
      g2.stroke();
      var w = gj[arm[2]];
      g2.setLineDash([]); g2.beginPath(); g2.arc(mx + w[0] * sw, my - w[1] * sw, sw * 0.09, 0, Math.PI * 2); g2.fill(); g2.setLineDash([sw * 0.12, sw * 0.12]);
    });
    g2.restore();
  }
  if (!cam && seen(L.nose)) {
    var n = P(L.nose);
    g2.fillStyle = bodyCol; g2.beginPath(); g2.arc(n[0], n[1] - sw * 0.06, sw * 0.32, 0, Math.PI * 2); g2.fill();
  } else if (cam) {
    [L.lWr, L.rWr, L.lEl, L.rEl].forEach(function (i) {
      if (!seen(i)) { return; }
      var p = P(i); g2.fillStyle = armCol; g2.beginPath(); g2.arc(p[0], p[1], thick * 0.9, 0, Math.PI * 2); g2.fill();
    });
  }
}

/* ---------- the mannequin ---------- */
var MANN_FRAME = { aspect: 4 / 3, scale: 0.15, cx: 0.5, y0: 0.36 };
var mann = { a: O.skeleton({}), b: O.skeleton({}), t0: 0, dur: 1, jump: 0 };
function mannBlend(t) {
  var k = Math.min(1, Math.max(0, (t - mann.t0) / mann.dur));
  return O.mix(mann.a, mann.b, k * k * (3 - 2 * k));
}
function mannGo(spec, ms) {
  var t = performance.now();
  mann.a = mannBlend(t); mann.b = O.skeleton(spec); mann.t0 = t; mann.dur = ms || 240;
}
function mannFrame(t) {
  var j = mannBlend(t);
  if (mann.jump) {
    var u = (t - mann.jump) / 480;
    if (u >= 1) { mann.jump = 0; }
    else { var up = 0.85 * Math.sin(Math.PI * u); Object.keys(j).forEach(function (n) { j[n] = [j[n][0], j[n][1] + up]; }); }
  }
  onPose(O.toLandmarks(j, MANN_FRAME), t, MANN_FRAME.aspect);
}
/* tapping a move: the mannequin makes it and the reader reads it, the same as a camera frame.
   With the camera on, a tap just strikes. */
function tapMove(k) {
  cancelDemo();
  if (k === 'AGAIN') { return; }
  if (source === 'cam') {
    if (k === 'REST') { typist.rest(); } else { typist.strike(k); changed(); }
    return;
  }
  mannGo(k === 'REST' ? {} : specOf(k), 240);
}
function buildPalette() {
  var html = '';
  FAMILIES.forEach(function (f, i) {
    html += (i ? '<span class="sep"></span>' : '') + O.POSES.filter(function (p) { return p.fam === f[0]; }).map(function (p) { return stepButton({ k: p.k }, ''); }).join('');
  });
  $('st-palette').innerHTML = html;
}

/* ---------- "Watch it done": the mannequin performs the line ---------- */
var demo = null;
function cancelDemo() { if (demo) { demo.on = false; demo = null; } if (strikeWaiter) { var w = strikeWaiter; strikeWaiter = null; w(null); } }
function waitStrike(ms) {
  return new Promise(function (resolve) {
    var timer = setTimeout(function () { if (strikeWaiter === done) { strikeWaiter = null; } resolve(null); }, ms);
    function done(k) { clearTimeout(timer); resolve(k); }
    strikeWaiter = done;
  });
}
async function watch() {
  if (!perf || demo) { return; }
  if (source === 'cam') { stopCamera(); }
  var d = demo = { on: true }, steps = perf.ch.steps;
  typist.clear(); showResult(null); perf.done = false; changed();
  mannGo({}, 200); await sleep(420);
  for (var i = 0; i < steps.length && d.on; i++) {
    var s = steps[i];
    if (s.rest) { mannGo({}, 220); await sleep(220 + reader.restMs + reader.grace + 140); }
    else if (s.again) { await waitStrike(reader.repeatMs() + 800); }
    else { mannGo(specOf(s.k), 260); await waitStrike(260 + reader.dwell + reader.grace + 900); }
  }
  if (!d.on) { return; }
  mannGo({}, 220); await sleep(560);
  if (!d.on) { return; }
  mann.jump = performance.now();                 /* the reader sees the jump and runs the line */
  await sleep(900);
  if (demo === d) { demo = null; }
}

/* ---------- the camera ---------- */
var POSE_LIB = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0';
var POSE_MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_NAME/float16/1/pose_landmarker_NAME.task';
var landmarker = null, landmarkerPromise = null, usingGPU = false, stream = null, lastVideoTime = -1, smooth = null, smoothT = 0, lostSince = 0, unseenSince = 0;
function say(html) { if (hudLast.msg !== html) { hudLast.msg = html; $('st-msg').innerHTML = html; } }
function makeLandmarker(delegate) {
  return landmarkerPromise.vision.PoseLandmarker.createFromOptions(landmarkerPromise.files, {
    baseOptions: { modelAssetPath: landmarkerPromise.model, delegate: delegate }, runningMode: 'VIDEO', numPoses: 1
  });
}
/* the library and the model are fetched once, the first time the camera is turned on */
function loadLandmarker() {
  if (!landmarkerPromise) {
    var which = /[?&]model=(full|heavy)\b/.exec(location.search);
    var p = landmarkerPromise = import(POSE_LIB + '/vision_bundle.mjs').then(function (vision) {
      p.vision = vision; p.model = POSE_MODEL.replace(/NAME/g, which ? which[1] : 'lite');
      return vision.FilesetResolver.forVisionTasks(POSE_LIB + '/wasm');
    }).then(function (files) {
      p.files = files;
      return makeLandmarker('GPU').then(function (lmk) { usingGPU = true; return lmk; }, function () { usingGPU = false; return makeLandmarker('CPU'); });
    });
    p.catch(function () { if (landmarkerPromise === p) { landmarkerPromise = null; } });
  }
  return landmarkerPromise;
}
async function startCamera() {
  cancelDemo();
  var btn = $('st-cam');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    say('This browser will not give a page the camera here (it needs https, or localhost).<p class="fine">The mannequin still works: tap a move.</p>');
    return;
  }
  btn.disabled = true;
  try {
    say('Asking for the camera…');
    var s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } } });
    if (source === null) { s.getTracks().forEach(function (t) { t.stop(); }); btn.disabled = false; return; }
    stream = s; video.srcObject = s;
    await video.play();
    say('Fetching the pose model (about 10 MB, the first time only)…');
    landmarker = await loadLandmarker();
    if (!stream) { btn.disabled = false; return; }          /* turned off while loading */
    source = 'cam'; body = new O.Body(); smooth = null; lastVideoTime = -1; lostSince = unseenSince = 0;
    reader.pause(performance.now() + 400);
    btn.textContent = 'Turn the camera off'; btn.classList.remove('hot');
    say('');
  } catch (e) {
    stopCamera();
    var name = e && e.name;
    say((name === 'NotAllowedError' || name === 'SecurityError' ? 'The camera is blocked. Allow it for this page in the address bar, then try again.' :
         name === 'NotFoundError' || name === 'OverconstrainedError' ? 'No camera was found.' :
         name === 'NotReadableError' || name === 'AbortError' ? 'The camera is busy in another program.' :
         'The pose model could not be loaded (' + esc(String(e && e.message || e).slice(0, 120)) + ').') +
      '<p class="fine">The mannequin still works: tap a move, or press Watch it done.</p>');
  }
  btn.disabled = false;
}
function stopCamera() {
  if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
  if (video) { video.srcObject = null; }
  if (source === 'cam') { source = 'mann'; body = new O.Body(); mannGo({}, 1); reader.pause(performance.now() + 300); }
  var btn = $('st-cam');
  btn.textContent = 'Turn on the camera'; btn.classList.add('hot');
  say('');
}
function camFrame(t) {
  if (!landmarker || video.readyState < 2) { draw(null, 4 / 3, false); return; }
  if (video.currentTime === lastVideoTime) { return; }
  lastVideoTime = video.currentTime;
  var res;
  try { res = landmarker.detectForVideo(video, t); }
  catch (e) {
    /* a graphics driver that cannot run the model: fall back to the processor once */
    if (usingGPU) { usingGPU = false; landmarker = null; makeLandmarker('CPU').then(function (l) { landmarker = l; }, function () { stopCamera(); say('The pose model stopped working in this browser.'); }); }
    else { stopCamera(); say('The pose model stopped working in this browser.'); }
    return;
  }
  var raw = res && res.landmarks && res.landmarks[0], lm = null;
  if (raw) {
    /* a little smoothing: the picture jitters more than a person does. It is by the clock, not by
       the frame, so that a slow machine does not get a laggier skeleton on top of fewer frames. */
    var k = smooth ? 1 - Math.exp(-(t - smoothT) / 60) : 1;
    if (!smooth) { smooth = raw.map(function (p) { return { x: p.x, y: p.y, z: p.z, visibility: p.visibility }; }); }
    else { raw.forEach(function (p, i) { var q = smooth[i]; q.x += (p.x - q.x) * k; q.y += (p.y - q.y) * k; q.visibility = p.visibility; }); }
    smoothT = t;
    lm = smooth;
  } else { smooth = null; }
  var m = onPose(lm, t, (video.videoWidth / video.videoHeight) || 4 / 3);
  /* a word when nobody, or not enough of somebody, is in the picture */
  if (!lm) { if (!lostSince) { lostSince = t; } } else { lostSince = 0; }
  if (lm && !(m && m.l.seen && m.r.seen)) { if (!unseenSince) { unseenSince = t; } } else { unseenSince = 0; }
  say(lostSince && t - lostSince > 1200 ? 'Step into the picture.' :
      unseenSince && t - unseenSince > 1500 ? 'Step back until both arms fit in the picture.' : '');
}
function tick(t) {
  rafId = requestAnimationFrame(tick);
  if (source === 'cam') { camFrame(t); } else if (source === 'mann') { mannFrame(t); }
}

/* ---------- wire up ---------- */
document.addEventListener('DOMContentLoaded', function () {
  logEl = $('log'); logBody = $('log-body');
  window.__aplQuadOut = function (s) { logEntry('⎕ output', { ok: true, text: String(s).replace(/\n$/, '') }); };
  canvas = $('hud'); g2 = canvas.getContext('2d'); video = $('cam'); viewEl = $('st-view');
  if (!engineOK) { $('apl-input').placeholder = 'the APL engine failed to load — Run will not work'; }

  buildBar();
  buildTable();
  buildPoseChart();
  buildOverChart();
  buildPalette();
  enhanceBlocks();
  buildLifeDemo();
  prefixSetup($('apl-input'));

  /* the embedded font changes line widths when it arrives, and so does resizing */
  fitRunButtons();
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(fitRunButtons); }
  var fitQueued = false;
  window.addEventListener('resize', function () {
    if (source !== null) { sizeCanvas(); }
    if (fitQueued) { return; }
    fitQueued = true;
    requestAnimationFrame(function () { fitQueued = false; fitRunButtons(); });
  });

  /* the dock: the same APL line as "APL, out loud" */
  $('apl-run').addEventListener('click', async function () {
    var src = $('apl-input').value.trim();
    if (!src || this.disabled) { return; }
    var btn = this;
    btn.disabled = true; btn.textContent = 'Running…';
    var r = await execAPL(src);
    btn.disabled = false; btn.textContent = 'Run';
    $('log').classList.add('open');
    $('log-toggle').setAttribute('aria-expanded', 'true');
    logEntry(src, r);
    $('sr-result').textContent = (r.quad || []).concat(r.shy ? [] : [r.text]).join('\n') || 'done, nothing to display';
  });
  $('apl-input').addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') { ev.preventDefault(); $('apl-run').click(); }
  });
  $('apl-copy').addEventListener('click', function () {
    var v = $('apl-input').value;
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(v); }
    else { var el = $('apl-input'); el.select(); try { document.execCommand('copy'); } catch (e) {} }
  });
  $('apl-back').addEventListener('click', function () {
    var el = $('apl-input'), a = el.selectionStart, b = el.selectionEnd;
    if (a === b && a > 0) { a--; }
    el.value = el.value.slice(0, a) + el.value.slice(b);
    el.selectionStart = el.selectionEnd = a;
    el.focus();
  });
  $('log-toggle').addEventListener('click', function () {
    this.setAttribute('aria-expanded', String($('log').classList.toggle('open')));
  });
  $('keys-toggle').addEventListener('click', function () {
    this.setAttribute('aria-expanded', String($('keys').classList.toggle('open')));
  });

  /* the stage */
  $('open-free').addEventListener('click', function () { openStage(null); });
  $('stage-toggle').addEventListener('click', function () { openStage(null); });
  $('st-close').addEventListener('click', closeStage);
  $('stage').addEventListener('close', stageClosed);
  $('stage').addEventListener('keydown', stageKeys);
  $('st-cam').addEventListener('click', function () { if (stream || source === 'cam') { stopCamera(); } else { startCamera(); } });
  $('st-tempo').addEventListener('change', function () { reader.dwell = +this.value || 650; });
  $('st-run').addEventListener('click', function () {
    cancelDemo();
    if (source === 'mann') { deafUntil = performance.now() + 700; mann.jump = performance.now(); }   /* a hop for show; the button does the running */
    doRun();
  });
  $('st-bs').addEventListener('click', rubOut);
  $('st-clear').addEventListener('click', clearLine);
  $('st-rest').addEventListener('click', function () { tapMove('REST'); });
  $('st-watch').addEventListener('click', watch);
  $('st-skip').addEventListener('click', function () { cancelDemo(); nextInput(); });
  function tap(ev) { var b = ev.target.closest('button[data-k]'); if (b) { tapMove(b.getAttribute('data-k')); } }
  $('st-steps').addEventListener('click', tap);
  $('st-palette').addEventListener('click', tap);
  if (window.ResizeObserver) { new ResizeObserver(function () { if (source !== null) { sizeCanvas(); } }).observe(viewEl); }
  /* leaving the tab stops the camera's work; coming back picks it up */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && source !== null) { cancelDemo(); reader.pause(performance.now() + 500); }
  });
  window.addEventListener('pagehide', function () { if (stream) { stopCamera(); } });

  /* keep the article clear of the fixed dock, whatever is open in it */
  var dockEl = $('dock');
  function fitDock() { document.documentElement.style.setProperty('--dock-h', dockEl.offsetHeight + 'px'); }
  fitDock();
  if (window.ResizeObserver) { new ResizeObserver(fitDock).observe(dockEl); }
});
