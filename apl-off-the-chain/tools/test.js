#!/usr/bin/env node
/* Unit tests for the pose logic (src/poses.js). No dependencies: node tools/test.js
   Covers the alphabet table, the recogniser on generated skeletons (clean and
   noisy), the typist, the dwell reader, jump / lean / duck, and the choreography
   for every example in the tutorial. */
'use strict';
const fs = require('fs'), path = require('path');
require('../src/poses.js');
const O = globalThis.OTC;

let fails = 0, passes = 0;
function check(name, cond, extra) {
  if (cond) { passes++; } else { fails++; }
  if (!cond || process.argv.includes('-v')) {
    console.log((cond ? 'ok   ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : ''));
  }
}
/* seeded random numbers so a failure can be reproduced */
let seed = 12345;
function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
function gauss() { let u = 0; for (let i = 0; i < 6; i++) { u += rnd(); } return (u - 3) / Math.sqrt(0.5); }

function read(spec, frame, jitter) {
  const j = O.skeleton(spec);
  if (jitter) { ['lEl', 'lWr', 'rEl', 'rWr', 'lSh', 'rSh'].forEach(n => { j[n] = [j[n][0] + gauss() * jitter, j[n][1] + gauss() * jitter]; }); }
  const lm = O.toLandmarks(j, frame);
  return O.readPose(O.measure(lm, (frame && frame.aspect) || 4 / 3), !!spec.wide);
}

/* ---- the table ---- */
const keys = O.POSES.map(p => p.k);
check('no two poses type the same thing', new Set(keys).size === keys.length, keys.filter((k, i) => keys.indexOf(k) !== i));
const arms = O.POSES.map(p => p.l + '|' + p.r + (p.wide ? '|wide' : ''));
check('no two poses use the same arms', new Set(arms).size === arms.length, arms.filter((k, i) => arms.indexOf(k) !== i));
check('every pose names real arm shapes', O.POSES.every(p => O.ARM[p.l] && O.ARM[p.r]));
check('every overstrike is made of strokes that can be struck', O.OVERSTRIKES.every(o => O.strokesOf(o[0]) && O.strokesOf(o[1])), O.OVERSTRIKES.filter(o => !(O.strokesOf(o[0]) && O.strokesOf(o[1]))));
check('no overstrike result is also a plain pose, except × and ≢ (two ways each)', O.OVERSTRIKES.filter(o => O.BY_KEY[o[2]]).map(o => o[2]).sort().join('') === '×≢');
const BAR = '⍳ ⍴ ⌽ ⊖ ≢ / \\ ∘ ⊂ ⊃ ↑ ↓ ⍋ ⍒ ⌈ ⌊ + - × ÷ * = ≠ < ≤ ≥ > ∧ ∨ ~ ¯ ← ⍵ ⍺ ¨ ⍉ ∊ , ⋄ ⎕ { } ( ) [ ] ;'.split(' ');
const unreachable = BAR.filter(g => !O.strokesOf(g));
check('every symbol on the "APL, out loud" symbol bar can be struck', unreachable.length === 0, unreachable);
check('all ten digits and the decimal point can be struck', '0123456789.'.split('').every(d => O.BY_KEY[d]));

/* ---- the recogniser ---- */
check('arms down is REST', read({ l: 'D', r: 'D' }) === 'REST');
let bad = [];
O.POSES.forEach(p => { const got = read({ l: p.l, r: p.r, wide: p.wide }); if (got !== p.k) { bad.push(p.k + '→' + got); } });
check('every pose reads back as itself', bad.length === 0, bad);
check('arms high with feet together is ∨, with feet wide is ×', read({ l: 'UO', r: 'UO' }) === '∨' && read({ l: 'UO', r: 'UO', wide: true }) === '×');

/* the same poses at other sizes, places and frame shapes */
bad = [];
[{ aspect: 16 / 9, scale: 0.12, cx: 0.4, y0: 0.4 }, { aspect: 3 / 4, scale: 0.1, cx: 0.5, y0: 0.3 }, { aspect: 4 / 3, scale: 0.2, cx: 0.55, y0: 0.45 }, { aspect: 1, scale: 0.06, cx: 0.3, y0: 0.5 }].forEach(f => {
  O.POSES.forEach(p => { const got = read({ l: p.l, r: p.r, wide: p.wide }, f); if (got !== p.k) { bad.push(p.k + '→' + got + ' @' + JSON.stringify(f)); } });
});
check('…at any size, position and frame shape', bad.length === 0, bad.slice(0, 6));

/* noisy joints: a pose may fail to read, but must never read as a different pose */
[[0.04, 0.98], [0.07, 0.90]].forEach(([sigma, floor]) => {
  let n = 0, hit = 0, wrong = [];
  O.POSES.forEach(p => {
    for (let i = 0; i < 300; i++) {
      n++;
      const got = read({ l: p.l, r: p.r, wide: p.wide }, { aspect: 4 / 3, scale: 0.1 + rnd() * 0.1, cx: 0.35 + rnd() * 0.3, y0: 0.3 + rnd() * 0.15 }, sigma);
      if (got === p.k) { hit++; } else if (got !== null && got !== 'REST') { wrong.push(p.k + '→' + got); }
    }
  });
  const tally = {}; wrong.forEach(w => { tally[w] = (tally[w] || 0) + 1; });
  check('jitter σ=' + sigma + ' shoulder widths: read correctly at least ' + (floor * 100) + '% of the time', hit / n >= floor, (100 * hit / n).toFixed(1) + '%');
  check('jitter σ=' + sigma + ': misread as another symbol under 0.3% of the time', wrong.length / n < 0.003, (100 * wrong.length / n).toFixed(2) + '% ' + JSON.stringify(tally).slice(0, 300));
});

/* things people do when they are not posing */
function custom(l, r) {     // arms given as explicit [elbow, wrist] offsets from the shoulder
  const j = O.skeleton({});
  [['l', -1, l], ['r', 1, r]].forEach(([n, sx, a]) => { j[n + 'El'] = [sx * (0.5 + a[0][0]), a[0][1]]; j[n + 'Wr'] = [sx * (0.5 + a[1][0]), a[1][1]]; });
  return O.readPose(O.measure(O.toLandmarks(j), 4 / 3), false);
}
const pockets = [[0.15, -0.75], [-0.05, -1.30]], clasped = [[-0.04, -0.75], [-0.42, -1.22]], bouncer = [[0.05, -0.75], [-0.85, -0.92]], thumbsBelt = [[0.22, -0.72], [-0.15, -1.28]];
check('hands in pockets is REST', custom(pockets, pockets) === 'REST', custom(pockets, pockets));
check('hands clasped in front is REST', custom(clasped, clasped) === 'REST', custom(clasped, clasped));
check('thumbs in belt is REST or nothing', [null, 'REST'].includes(custom(thumbsBelt, thumbsBelt)), custom(thumbsBelt, thumbsBelt));
check('arms folded low (the bouncer) types nothing', [null, 'REST'].includes(custom(bouncer, bouncer)), custom(bouncer, bouncer));
const lazyUp = [[0.25, 0.70], [-0.05, 1.25]];
check('lazy arms up with bent elbows is not read as 0', custom(lazyUp, lazyUp) !== '0', custom(lazyUp, lazyUp));
check('a body with an arm out of sight reads as nothing', (() => { const lm = O.toLandmarks(O.skeleton({ l: 'O', r: 'O' })); lm[O.LM.lWr].visibility = 0.1; return O.readPose(O.measure(lm, 4 / 3), false); })() === null);
check('no shoulders, no reading', O.measure(O.toLandmarks(O.skeleton({})).map(p => ({ x: p.x, y: p.y, z: 0, visibility: 0 })), 4 / 3) === null);

/* ---- the typist ---- */
function type(seq, opts) {         // seq: keys, with 'r' for rest, 'bs' for backspace
  const t = new O.Typist(opts);
  seq.forEach(k => { if (k === 'r') { t.rest(); } else if (k === 'bs') { t.backspace(); } else { t.strike(k); } });
  return t.line();
}
check('digits without a rest build one number', type(['1', '0']) === '10');
check('a rest starts a new number', type(['1', 'r', '2', 'r', '3']) === '1 2 3');
check('symbols need no rest', type(['+', '/', '⍳', '1', '0']) === '+/⍳10');
check('decimal point inside a number', type(['2', '.', '5']) === '2.5');
check('high minus then digits', type(['¯', '1', 'r', '0', 'r', '1']) === '¯1 0 1');
check('high minus, rest, digit still reads ¯3', type(['3', 'r', '¯', 'r', '3']) === '3 ¯3');
check('/ then \\ overstrikes to ×', type(['/', '\\']) === '×');
check('\\ then / too', type(['\\', '/']) === '×');
check('/ rest \\ stays two symbols', type(['/', 'r', '\\']) === '/\\');
check('× then + is *', type(['/', '\\', '+']) === '*');
check('< then - is ←, < then = is ≤', type(['<', '-']) === '←' && type(['<', '=']) === '≤');
check('( then < is {, ( then ) is ∘', type(['(', '<']) === '{' && type(['(', ')']) === '∘');
check('= - / builds ≡ then ≢', type(['=', '-']) === '≡' && type(['=', '-', '/']) === '≢');
check('- then . is ÷', type(['-', '.']) === '÷');
check('a dot after a number is a decimal point, not ÷', type(['2', '.']) === '2.');
check('names get spaces', type(['NAME', 'r', 'NAME'], { nameFor: () => 'life' }) === 'life life');
check('name then number', type(['NAME', '2'], { nameFor: () => 'x' }) === 'x 2');
check('backspace takes one digit off a number, and the number can go on', type(['1', '2', 'bs', '3']) === '13');
check('backspace that empties a cell closes it', type(['1', 'r', '2', 'bs', '3']) === '1 3');
check('backspace undoes one stroke of an overstrike', type(['/', '\\', 'bs']) === '/' && type(['/', '\\', 'bs', '\\']) === '×');
check('backspace on an empty line is harmless', type(['bs', '1']) === '1');
(() => { const t = new O.Typist(); t.strike('2'); t.strike('+'); t.strike('2'); t.fresh = true; t.strike('5'); check('after a run, the next stroke starts a new line', t.line() === '5'); })();
(() => { const t = new O.Typist(); t.strike('2'); t.fresh = true; t.backspace(); check('after a run, rubbing out edits the old line instead', t.line() === '' && !t.fresh); })();
(() => { const t = new O.Typist(); t.strike('/'); const p = t.preview('\\'); check('preview shows what a stroke would make without making it', p.how === 'over' && p.v === '×' && t.line() === '/'); })();

/* ---- the reader (dwell) ---- */
(() => {
  const t = new O.Typist(), r = new O.Reader(t, { dwell: 600, restMs: 150 });
  let now = 0; const feed = (key, ms) => { let s = null; for (const end = now + ms; now < end; now += 33) { const o = r.update(now, key); if (o.struck) { s = o.struck; } } return s; };
  check('a pose held less than the dwell does not strike', feed('+', 400) === null && t.line() === '');
  check('held past the dwell, it strikes once', feed('+', 400) === '+' && feed('+', 500) === null && t.line() === '+');
  check('passing through other poses on the way does not strike them', feed('∨', 200) === null && feed('9', 200) === null && t.line() === '+');
  check('rest, then the same pose strikes again', feed('REST', 300) === null && feed('+', 700) === '+' && t.line() === '++');
  feed('REST', 300); feed('1', 700); feed('0', 700);
  check('two digits with no rest are one number', t.line() === '++10', t.line());
  feed('REST', 300); feed('1', 700);
  check('…and after a rest, a new number', t.line() === '++10 1', t.line());
  feed('REST', 300); feed('2', 300); feed(null, 120); const s = feed('2', 300);
  check('a dropped frame or two does not restart the dwell', s === '2', t.line());
  feed('REST', 300); feed('3', 300); feed(null, 400); check('…but a real gap does', feed('3', 400) === null);
  (() => { const ts = new O.Typist(), rs = new O.Reader(ts, { dwell: 450 }); let hit = 0;
    [[0, 'REST'], [250, '∧'], [500, '∧'], [750, '+'], [1000, '+'], [1250, '+'], [1500, '+']].forEach(([ms, k]) => { if (rs.update(ms, k).struck) { hit++; } });
    check('at four frames a second, a pose seen twice in passing does not strike; one seen three times does', ts.line() === '+' && hit === 1, ts.line()); })();
  feed('REST', 300); feed('4', 300); feed('3', 100); check('a misread frame or two does not restart it either', feed('4', 300) === '4', t.line());
  const t2 = new O.Typist(), r2 = new O.Reader(t2, { dwell: 600 }); let n2 = 0;
  for (let ms = 0; ms < 600 + 1600 + 1600 + 500; ms += 33) { if (r2.update(ms, '8').struck) { n2++; } }
  check('a held pose strikes again every beat (8, 88, 888)', n2 === 3 && t2.line() === '888', t2.line());
  const before = t.line(); r.pause(now + 500); check('while paused nothing strikes', feed('+', 450) === null && t.line() === before);
})();

/* ---- the body: jump, lean, duck ---- */
function play(frames) {      // frames: [spec, ms, frame?] → list of events
  const b = new O.Body(); let t = 0; const ev = [];
  frames.forEach(([spec, ms, frame]) => { for (const end = t + ms; t < end; t += 33) { b.update(t, O.measure(O.toLandmarks(O.skeleton(spec), frame), (frame && frame.aspect) || 4 / 3)).forEach(e => ev.push(e)); } });
  return { ev, wide: b.wide };
}
const still = [{}, 800];
check('standing still: nothing happens', play([still, still]).ev.length === 0);
check('a jump fires once', play([still, [{ lift: 0.3 }, 100], [{ lift: 0.7 }, 150], [{ lift: 0.3 }, 100], [{}, 600]]).ev.join() === 'jump');
check('two jumps fire twice', play([still, [{ lift: 0.7 }, 200], [{}, 500], [{ lift: 0.7 }, 200], [{}, 500]]).ev.join() === 'jump,jump');
check('a small bounce is not a jump', play([still, [{ lift: 0.2 }, 200], [{}, 500]]).ev.length === 0);
check('a duck held fires once', play([still, [{ duck: 0.9 }, 900], [{}, 500]]).ev.join() === 'duck');
check('the dip before a jump is not a duck', play([still, [{ duck: 0.4 }, 150], [{ lift: 0.7 }, 200], [{ duck: 0.25 }, 120], [{}, 500]]).ev.join() === 'jump');
check('leaning left rubs out, and keeps rubbing while held', play([still, [{ lean: 20 }, 1300], [{}, 400]]).ev.join() === 'lean,lean');
check('a slight sway is not a lean', play([still, [{ lean: 6 }, 1500]]).ev.length === 0);
check('leaning right does nothing', play([still, [{ lean: -20 }, 1500]]).ev.length === 0);
check('leaning with an arm out does nothing (that is a pose)', play([still, [{ lean: 20, l: 'O' }, 1500]]).ev.length === 0);
check('walking towards the camera is not a jump', play([still, [{}, 300, { scale: 0.17, y0: 0.32 }], [{}, 300, { scale: 0.19, y0: 0.30 }], [{}, 300, { scale: 0.22, y0: 0.27 }], [{}, 600, { scale: 0.25, y0: 0.24 }]]).ev.length === 0);
check('feet apart is seen as wide, feet together is not', play([[{ wide: true }, 300]]).wide === true && play([[{}, 300]]).wide === false);
(() => { const b = new O.Body(), at = (t, spec) => b.update(t, spec ? O.measure(O.toLandmarks(O.skeleton(spec)), 4 / 3) : null); let ev = []; at(0, {}); at(33, {}); for (let t = 66; t < 700; t += 33) { at(t, null); } [700, 733, 766].forEach(t => at(t, { lift: 0.8 }).forEach(e => ev.push(e))); check('stepping back into view at a different height is not a jump', ev.length === 0, ev); })();
(() => { const b = new O.Body(), at = (t, spec) => b.update(t, spec ? O.measure(O.toLandmarks(O.skeleton(spec)), 4 / 3) : null); let ev = []; for (let t = 0; t < 400; t += 33) { at(t, {}); } let t = 400; for (; t < 600; t += 33) { at(t, { duck: 0.9 }).forEach(e => ev.push(e)); } at(t, null); t += 33; at(t, null); t += 33; for (; t < 1300; t += 33) { at(t, { duck: 0.9 }).forEach(e => ev.push(e)); } check('a duck survives the model losing the body for a frame or two', ev.join() === 'duck', ev); })();
check('standing up after a long duck is not a jump', play([still, [{ duck: 0.9 }, 2500], [{}, 1500]]).ev.join() === 'duck');
check('stepping up onto something and staying there is not a jump', play([still, [{ lift: 0.7 }, 2000]]).ev.length === 0);
check('one bad frame in mid-air does not move the resting place: a duck still works after a jump', play([still, [{ lift: 0.4 }, 66], [{ lift: 0.8 }, 33, { scale: 0.22 }], [{ lift: 0.8 }, 100], [{ lift: 0.3 }, 66], [{}, 700], [{ duck: 0.9 }, 800], [{}, 400]]).ev.join() === 'jump,duck');
check('walk closer, stand, then jump: the jump still counts', play([still, [{}, 300, { scale: 0.18, y0: 0.32 }], [{}, 1300, { scale: 0.21, y0: 0.3 }], [{ lift: 0.7 }, 200, { scale: 0.21, y0: 0.3 }], [{}, 500, { scale: 0.21, y0: 0.3 }]]).ev.join() === 'jump');

/* ---- choreography ---- */
function perform(src, names) {          // do the steps; return the line they type
  const ch = O.choreograph(src);
  let ni = 0; const order = ch.cells.filter(c => c.t === 'name').map(c => c.v);
  const t = new O.Typist({ nameFor: () => order[ni++] });
  ch.steps.forEach(s => { if (s.rest) { t.rest(); } else { t.strike(s.k); } });
  return { line: t.line(), ch };
}
[['+/⍳10', 5], ['3 4⍴⍳12', 7], ['×/⍳5', 5], ['1 2 3', 5], ['¯1 0 1', 6], ['2.5×4', 6], ['(⍳5)∘.×⍳5', 12], ['x←5', 4], ['⍳5', 2], ['88', 2], ['100', 3]].forEach(([src, n]) => {
  const p = perform(src);
  check('choreography types ' + src, p.line === O.canon(src) && p.ch.ok, p.line + ' steps=' + p.ch.steps.length);
  check('  …in ' + n + ' steps (rests included)', p.ch.steps.length === n, p.ch.steps.map(s => s.rest ? '·' : s.k).join(' '));
});
check('a rest is asked for between two numbers, not inside one', O.choreograph('10 20').steps.map(s => s.rest ? 'r' : s.k).join('') === '10r20');
check('a rest is asked for where two strokes would otherwise overstrike', O.choreograph('/\\').steps.map(s => s.rest ? 'r' : s.k).join('') === '/r\\');
check('a repeated pose is held for another beat, not rested', JSON.stringify(O.choreograph('++').steps.map(s => s.again ? 'again' : s.k)) === '["+","again"]' && O.choreograph('88').steps[1].again === true);
check('two equal numbers in a row still need the rest', O.choreograph('1 1').steps.map(s => s.rest ? 'r' : s.again ? 'a' : s.k).join('') === '1r1');
check('a symbol with no pose is reported', O.choreograph('2⍟8').ok === false);
check('canon ignores spacing that does not matter', O.canon('(+/ nums) ÷ ≢ nums') === '(+/nums)÷≢nums' && O.canon('1 2 3 + 10 20 30') === '1 2 3+10 20 30');

/* every runnable line in the tutorial can be performed */
const tut = fs.readFileSync(path.join(__dirname, '..', '..', 'apl', 'index.html'), 'utf8');
const inputs = [];
(tut.match(/<pre><code class="language-apl">[\s\S]*?<\/code><\/pre>/g) || []).forEach(b => {
  b.replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"')
    .split('\n').forEach(l => { if (/^ {6}\S/.test(l)) { inputs.push(l.trim()); } });
});
check('found the tutorial examples', inputs.length >= 30, inputs.length);
bad = [];
let totalSteps = 0;
inputs.forEach(src => { const p = perform(src); totalSteps += p.ch.steps.length; if (!p.ch.ok || p.line !== O.canon(src)) { bad.push(src + ' → ' + p.line); } });
check('all ' + inputs.length + ' tutorial lines can be performed (' + totalSteps + ' steps in all)', bad.length === 0, bad);
const life = inputs.find(s => /∨\.∧/.test(s));
check('the Game of Life one-liner is ' + (life ? O.choreograph(life).steps.filter(s => !s.rest).length : '?') + ' strokes', !!life && perform(life).line === O.canon(life));

console.log('\n' + passes + ' passed, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
