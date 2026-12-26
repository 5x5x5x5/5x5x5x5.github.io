/* APL, off the chain — the pose alphabet and everything that reads it.

   Pure logic, no DOM. One table (POSES) drives the recogniser, the reference
   chart, the mannequin, the choreography for each tutorial example and the
   tests, the way one VOCAB table drives "APL, out loud".

   Conventions
   - Everything is in mirror view, as you see yourself on screen: your left
     arm is on the left of the picture.
   - Lengths are in shoulder widths. The origin is the midpoint between the
     shoulders, x to the right of the screen, y up.
   - An arm is described by the shape it makes (ARM below), not by raw angles,
     so a pose is just a pair of shapes: one for the left arm, one for the right. */
(function (root) {
'use strict';

/* ---------- arm shapes ---------- */
/* Where the elbow (e) and wrist (w) sit for the LEFT arm, as [outward, up]
   offsets from the shoulder. The right arm is the mirror image. These draw
   the mannequin and the chart, and generate the skeletons the tests feed in. */
var ARM = {
  D:     { e: [0.06, -0.80], w: [0.09, -1.50], say: 'down' },
  DO:    { e: [0.57, -0.57], w: [1.06, -1.06], say: 'low' },
  O:     { e: [0.80,  0.00], w: [1.50,  0.00], say: 'level' },
  UO:    { e: [0.57,  0.57], w: [1.06,  1.06], say: 'high' },
  U:     { e: [0.10,  0.80], w: [0.16,  1.49], say: 'straight up' },
  HIP:   { e: [0.50, -0.60], w: [-0.04, -1.10], say: 'hand on waist' },
  HEAD:  { e: [0.45,  0.45], w: [-0.15,  0.78], say: 'hand on head' },
  CACT:  { e: [0.80,  0.00], w: [0.80,  0.70], say: 'forearm up' },
  SCARE: { e: [0.80,  0.00], w: [0.80, -0.70], say: 'forearm down' },
  CHEST: { e: [0.12, -0.78], w: [-0.36, -0.30], say: 'hand on chest' },
  FOLD:  { e: [0.45,  0.02], w: [-0.22,  0.04], say: 'forearm across' }
};
/* direction of a straight left arm, degrees anticlockwise from screen-right */
var STRAIGHT = { D: 270, DO: 225, O: 180, UO: 135, U: 90 };

/* ---------- the alphabet ---------- */
/* k: what the pose types · l, r: left and right arm shapes · wide: needs feet apart
   fam: chart family · how: the pose in words · why: the mnemonic */
var POSES = [
  /* digits: the right arm climbs 1-4, the left arm straight up is five */
  { k: '1', l: 'D', r: 'DO', fam: 'digits', how: 'right arm low', why: 'the right arm climbs: 1, 2, 3, 4' },
  { k: '2', l: 'D', r: 'O',  fam: 'digits', how: 'right arm level', why: '' },
  { k: '3', l: 'D', r: 'UO', fam: 'digits', how: 'right arm high', why: '' },
  { k: '4', l: 'D', r: 'U',  fam: 'digits', how: 'right arm straight up', why: '' },
  { k: '5', l: 'U', r: 'D',  fam: 'digits', how: 'left arm straight up', why: 'a high five' },
  { k: '6', l: 'U', r: 'DO', fam: 'digits', how: 'left arm up, right arm low', why: 'five and one' },
  { k: '7', l: 'U', r: 'O',  fam: 'digits', how: 'left arm up, right arm level', why: 'five and two' },
  { k: '8', l: 'U', r: 'UO', fam: 'digits', how: 'left arm up, right arm high', why: 'five and three' },
  { k: '9', l: 'U', r: 'U',  fam: 'digits', how: 'both arms straight up', why: 'five and four' },
  { k: '0', l: 'HEAD', r: 'HEAD', fam: 'digits', how: 'both hands on your head, elbows out', why: 'a ring' },

  /* marks: the left arm alone */
  { k: '.', l: 'DO', r: 'D', fam: 'marks', how: 'left arm low', why: 'a point, down low' },
  { k: '-', l: 'O',  r: 'D', fam: 'marks', how: 'left arm level', why: 'a dash' },
  { k: '¯', l: 'UO', r: 'D', fam: 'marks', how: 'left arm high', why: 'the dash, raised' },

  /* both arms straight */
  { k: '+', l: 'O',  r: 'O',  fam: 'straight', how: 'both arms level', why: 'you are the plus sign' },
  { k: '∨', l: 'UO', r: 'UO', fam: 'straight', how: 'both arms high', why: 'a V' },
  { k: '∧', l: 'DO', r: 'DO', fam: 'straight', how: 'both arms low', why: 'the V upside down' },
  { k: '/', l: 'DO', r: 'UO', fam: 'straight', how: 'left arm low, right arm high', why: 'one line, rising' },
  { k: '\\', l: 'UO', r: 'DO', fam: 'straight', how: 'left arm high, right arm low', why: 'one line, falling' },
  { k: ',', l: 'O',  r: 'DO', fam: 'straight', how: 'left arm level, right arm low', why: 'a dash with a tail' },

  /* one elbow: the left arm opens, the right arm closes */
  { k: '<', l: 'HIP',   r: 'D', fam: 'elbows', how: 'left hand on your waist', why: 'the elbow is the point of the <' },
  { k: '>', l: 'D', r: 'HIP',   fam: 'elbows', how: 'right hand on your waist', why: 'the elbow is the point of the >' },
  { k: '(', l: 'HEAD',  r: 'D', fam: 'elbows', how: 'left hand on your head', why: 'a curve on the left' },
  { k: ')', l: 'D', r: 'HEAD',  fam: 'elbows', how: 'right hand on your head', why: 'a curve on the right' },
  { k: '[', l: 'FOLD',  r: 'D', fam: 'elbows', how: 'left forearm across, at shoulder height', why: 'a square corner on the left' },
  { k: ']', l: 'D', r: 'FOLD',  fam: 'elbows', how: 'right forearm across, at shoulder height', why: 'a square corner on the right' },
  { k: '⍺', l: 'CHEST', r: 'D', fam: 'elbows', how: 'left hand on your chest', why: 'the left argument' },
  { k: '⍵', l: 'D', r: 'CHEST', fam: 'elbows', how: 'right hand on your chest', why: 'the right argument' },
  { k: '↑', l: 'CACT',  r: 'D', fam: 'elbows', how: 'left elbow out, forearm up', why: 'an arrow up' },
  { k: '↓', l: 'SCARE', r: 'D', fam: 'elbows', how: 'left elbow out, forearm down', why: 'an arrow down' },
  { k: '⍳', l: 'D', r: 'CACT',  fam: 'elbows', how: 'right elbow out, forearm up', why: 'raise your hand and count off' },
  { k: '⍴', l: 'D', r: 'SCARE', fam: 'elbows', how: 'right elbow out, forearm down', why: 'rho has a tail that hangs' },

  /* both elbows */
  { k: '⌈', l: 'CACT',  r: 'CACT',  fam: 'both', how: 'both elbows out, forearms up', why: 'raise the roof: ceiling, and the larger' },
  { k: '⌊', l: 'SCARE', r: 'SCARE', fam: 'both', how: 'both elbows out, forearms down', why: 'push the floor: floor, and the smaller' },
  { k: '=', l: 'FOLD',  r: 'FOLD',  fam: 'both', how: 'both forearms across, stacked', why: 'two bars' },
  { k: '⋄', l: 'HIP',   r: 'HIP',   fam: 'both', how: 'both hands on your waist', why: '< and > together make the diamond' },
  { k: '~', l: 'SCARE', r: 'CACT',  fam: 'both', how: 'left forearm down, right forearm up', why: 'a wave' },
  { k: '¨', l: 'CACT',  r: 'SCARE', fam: 'both', how: 'left forearm up, right forearm down', why: 'each: the wave, the other way' },
  { k: '≢', l: 'HIP',   r: 'HEAD',  fam: 'both', how: 'left hand on your waist, right hand on your head', why: 'a headcount' },
  { k: 'NAME', l: 'CHEST', r: 'CHEST', fam: 'both', how: 'both hands on your chest', why: 'a name: point at yourself' },

  /* the ring: left hand on your head, and the right arm draws the stroke through it */
  { k: '⌽', l: 'HEAD', r: 'UO', fam: 'ring', how: 'left hand on your head, right arm high', why: 'a ring with a stroke standing up through it' },
  { k: '⊖', l: 'HEAD', r: 'O',  fam: 'ring', how: 'left hand on your head, right arm level', why: 'a ring with a bar through it' },
  { k: '⍉', l: 'HEAD', r: 'DO', fam: 'ring', how: 'left hand on your head, right arm low', why: 'a ring with a falling stroke' },

  /* grades: left hand on your waist, and point where the order goes */
  { k: '⍋', l: 'HIP', r: 'UO', fam: 'grade', how: 'left hand on your waist, right arm high', why: 'grade up: point up' },
  { k: '⍒', l: 'HIP', r: 'DO', fam: 'grade', how: 'left hand on your waist, right arm low', why: 'grade down: point down' },

  /* the whole body */
  { k: '×', l: 'UO', r: 'UO', wide: true, fam: 'body', how: 'arms high and feet wide apart', why: 'you are the ×' }
];

/* Two strokes in the same place make one symbol, as on the APL typeball, where
   ⌽ was ○ struck over |. Strike the first, and without lowering your arms the second. */
var OVERSTRIKES = [
  ['/', '\\', '×', 'the two diagonals'],
  ['-', '.', '÷', 'a dash and a point'],
  ['×', '+', '*', 'every stroke at once'],
  ['=', '/', '≠', 'equals, struck through'],
  ['<', '=', '≤', 'as you would type it'],
  ['>', '=', '≥', 'as you would type it'],
  ['<', '-', '←', 'an arrowhead and a shaft'],
  ['-', '>', '→', 'a shaft and an arrowhead'],
  ['(', '<', '{', 'a curve with a kink'],
  [')', '>', '}', 'a curve with a kink'],
  ['(', ')', '∘', 'two curves close the ring'],
  ['(', '=', '⊂', 'a curve with flat ends'],
  [')', '=', '⊃', 'a curve with flat ends'],
  ['(', '-', '∊', 'a curve with a bar in it'],
  ['[', ']', '⎕', 'two corners close the box'],
  ['↑', '↓', '|', 'up and down make an upright'],
  ['.', ',', ';', 'a point over a comma'],
  ['=', '-', '≡', 'three bars'],
  ['≡', '/', '≢', 'three bars, struck through'],
  ['/', '-', '⌿', 'a slash with a bar'],
  ['\\', '-', '⍀', 'a backslash with a bar'],
  ['∨', '~', '⍱', 'or, with a not'],
  ['∧', '~', '⍲', 'and, with a not']
];

var BY_KEY = {}, BY_ARMS = {}, OVER = {}, PARTS = {};
POSES.forEach(function (p) {
  if (!BY_KEY[p.k]) { BY_KEY[p.k] = p; }
  BY_ARMS[p.l + '|' + p.r + (p.wide ? '|wide' : '')] = p;
});
OVERSTRIKES.forEach(function (o) {
  OVER[o[0] + '\u0001' + o[1]] = o[2];
  OVER[o[1] + '\u0001' + o[0]] = o[2];
  PARTS[o[2]] = [o[0], o[1]];
});
function overstrike(a, b) { return OVER[a + '\u0001' + b] || null; }

/* ---------- geometry ---------- */
function deg(dx, dy) { var a = Math.atan2(dy, dx) * 180 / Math.PI; return a < 0 ? a + 360 : a; }
function angDiff(a, b) { var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }

/* MediaPipe pose landmark numbers (the person's own left and right) */
var LM = { nose: 0, lEar: 7, rEar: 8, lSh: 11, rSh: 12, lEl: 13, rEl: 14, lWr: 15, rWr: 16,
           lHip: 23, rHip: 24, lKn: 25, rKn: 26, lAn: 27, rAn: 28 };

/* ---------- skeleton for a pose (mannequin, chart icons, test input) ---------- */
/* spec: { l, r, wide, lift (jump height), duck (how far the body drops), lean (degrees, to screen-left) } */
function skeleton(spec) {
  spec = spec || {};
  var j = {}, lift = spec.lift || 0, duck = spec.duck || 0;
  function arm(shape, sx, name) {
    var g = ARM[shape || 'D'], s = [sx * 0.5, 0];
    j[name + 'Sh'] = s;
    j[name + 'El'] = [s[0] + sx * g.e[0], g.e[1]];
    j[name + 'Wr'] = [s[0] + sx * g.w[0], g.w[1]];
  }
  arm(spec.l, -1, 'l'); arm(spec.r, 1, 'r');
  j.nose = [0, 0.62]; j.lEar = [-0.2, 0.66]; j.rEar = [0.2, 0.66]; j.headTop = [0, 0.98];
  j.lHip = [-0.3, -1.4]; j.rHip = [0.3, -1.4];
  /* lean: rotate everything above the hips about the middle of the hips */
  if (spec.lean) {
    var a = spec.lean * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    ['lSh', 'lEl', 'lWr', 'rSh', 'rEl', 'rWr', 'nose', 'lEar', 'rEar', 'headTop'].forEach(function (n) {
      var x = j[n][0], y = j[n][1] + 1.4;
      j[n] = [x * c - y * s, x * s + y * c - 1.4];
    });
    /* arms that are at rest keep hanging straight down */
    [['l', spec.l], ['r', spec.r]].forEach(function (p) {
      if (!p[1] || p[1] === 'D') {
        j[p[0] + 'El'] = [j[p[0] + 'Sh'][0], j[p[0] + 'Sh'][1] - 0.8];
        j[p[0] + 'Wr'] = [j[p[0] + 'Sh'][0], j[p[0] + 'Sh'][1] - 1.5];
      }
    });
  }
  /* legs: the feet stay on the floor. Seen from the front, a duck brings the hips down and
     bows the knees out a little; the thighs point at the camera and look short. */
  var footX = spec.wide ? 0.98 : 0.3, floor = -3.6;
  ['l', 'r'].forEach(function (n) {
    var sx = n === 'l' ? -1 : 1, hip = [sx * 0.3, -1.4 - duck], foot = [sx * footX, floor];
    j[n + 'Hip'] = hip; j[n + 'An'] = foot;
    j[n + 'Kn'] = [(hip[0] + foot[0]) / 2 + sx * 0.3 * Math.min(1, duck), (hip[1] + foot[1]) / 2 + 0.1 * Math.min(1, duck)];
  });
  if (duck) {
    ['lSh', 'lEl', 'lWr', 'rSh', 'rEl', 'rWr', 'nose', 'lEar', 'rEar', 'headTop'].forEach(function (n) { j[n] = [j[n][0], j[n][1] - duck]; });
  }
  if (lift) { Object.keys(j).forEach(function (n) { j[n] = [j[n][0], j[n][1] + lift]; }); }
  return j;
}

/* blend two skeletons (for the mannequin's movement) */
function mix(a, b, t) {
  var o = {};
  Object.keys(a).forEach(function (n) { o[n] = [a[n][0] + (b[n][0] - a[n][0]) * t, a[n][1] + (b[n][1] - a[n][1]) * t]; });
  return o;
}

/* skeleton → 33 camera landmarks (image coordinates: NOT mirrored, y down, 0..1),
   so that the mannequin exercises exactly the path a camera frame takes */
function toLandmarks(j, frame) {
  frame = frame || {};
  var aspect = frame.aspect || 4 / 3, scale = frame.scale || 0.155, cx = frame.cx == null ? 0.5 : frame.cx,
      y0 = frame.y0 == null ? 0.34 : frame.y0;
  var out = [];
  for (var i = 0; i < 33; i++) { out.push({ x: 0.5, y: 0.5, z: 0, visibility: 0 }); }
  Object.keys(LM).forEach(function (n) {
    var p = j[n];
    out[LM[n]] = { x: 1 - (cx + p[0] * scale / aspect), y: y0 - p[1] * scale, z: 0, visibility: 1 };
  });
  return out;
}

/* ---------- reading a camera frame ---------- */
var VIS = 0.5;
/* landmarks → the body in mirror view, in shoulder widths. null if the shoulders are not in view. */
function measure(lm, aspect) {
  if (!lm || lm.length < 29) { return null; }
  aspect = aspect || 4 / 3;
  function P(i) { var p = lm[i]; return { x: (1 - p.x) * aspect, y: -p.y, v: p.visibility == null ? 1 : p.visibility }; }
  var ls = P(LM.lSh), rs = P(LM.rSh);
  if (ls.v < VIS || rs.v < VIS) { return null; }
  var sw = Math.hypot(rs.x - ls.x, rs.y - ls.y);
  if (!(sw > 1e-4)) { return null; }
  var c = { x: (ls.x + rs.x) / 2, y: (ls.y + rs.y) / 2 };
  function B(p) { return { x: (p.x - c.x) / sw, y: (p.y - c.y) / sw, v: p.v }; }
  function arm(sh, el, wr, side) {
    var s = B(P(sh)), e = B(P(el)), w = B(P(wr));
    var seen = e.v >= VIS && w.v >= VIS;
    /* work in left-arm terms (180 is outward): for the right arm, flip left-right */
    var U = deg((e.x - s.x) * -side, e.y - s.y), F = deg((w.x - e.x) * -side, w.y - e.y);
    return { seen: seen, U: U, F: F, bend: angDiff(U, F), dir: deg((w.x - s.x) * -side, w.y - s.y),
             e: { o: e.x * side, y: e.y }, w: { o: w.x * side, y: w.y } };
  }
  var m = { sw: sw, c: c, l: arm(LM.lSh, LM.lEl, LM.lWr, -1), r: arm(LM.rSh, LM.rEl, LM.rWr, 1) };
  var lh = P(LM.lHip), rh = P(LM.rHip);
  m.hips = lh.v >= VIS && rh.v >= VIS;
  /* lean to screen-left, in degrees: from the hips if they show, else from the slope of the shoulders */
  if (m.hips) {
    var hx = (lh.x + rh.x) / 2, hy = (lh.y + rh.y) / 2;
    m.lean = Math.atan2(hx - c.x, c.y - hy) * 180 / Math.PI;
  } else {
    m.lean = Math.atan2(rs.y - ls.y, rs.x - ls.x) * 180 / Math.PI;
  }
  var la = P(LM.lAn), ra = P(LM.rAn);
  m.feet = la.v >= VIS && ra.v >= VIS;
  m.spread = m.feet ? Math.hypot(ra.x - la.x, ra.y - la.y) / sw : 0;
  return m;
}

/* one arm → the name of the shape it makes, or null when it is between shapes.
   Hand-on-something shapes are judged by where the hand is; the rest by direction. */
function armShape(a) {
  if (!a || !a.seen) { return null; }
  var e = a.e, w = a.w, b = a.bend;
  /* hand on head: wrist beside or on the head, elbow out */
  if (w.y >= 0.40 && w.y <= 1.05 && w.o <= 0.70 && e.o >= 0.55 && b >= 50) { return 'HEAD'; }
  /* forearm across at shoulder height: the wrist has come back in past the shoulder */
  if (Math.abs(e.y) <= 0.40 && e.o >= 0.75 && Math.abs(w.y) <= 0.45 && w.o <= 0.60 && b >= 100) { return 'FOLD'; }
  /* hand on chest: wrist near the breastbone, elbow down */
  if (w.o <= 0.33 && w.o >= -0.20 && w.y >= -0.75 && w.y <= -0.05 && e.y <= -0.35 && b >= 60) { return 'CHEST'; }
  /* hand on waist: wrist at the side of the waist, elbow well out (thumbs in a belt do not count) */
  if (w.y <= -0.85 && w.y >= -1.75 && w.o >= 0.25 && w.o <= 0.85 && e.o >= 0.80 && e.o >= w.o + 0.18 && b >= 55) { return 'HIP'; }
  /* upper arm level, elbow out, forearm upright or hanging */
  if (e.o >= 0.85 && Math.abs(e.y) <= 0.45 && angDiff(a.U, 180) <= 32) {
    if (angDiff(a.F, 90) <= 40 && w.y >= e.y + 0.2) { return 'CACT'; }
    if (angDiff(a.F, 270) <= 40 && w.y <= e.y - 0.2) { return 'SCARE'; }
  }
  /* at rest: generous, so that hands in pockets or clasped in front still count as down */
  if (w.y <= -0.95 && angDiff(a.dir, 270) <= 30 && b <= 48 && e.o <= 0.82) { return 'D'; }
  /* a straight arm, pointing one of four ways */
  if (b <= 38) {
    var best = null, k;
    for (k in STRAIGHT) { if (k !== 'D' && angDiff(a.dir, STRAIGHT[k]) <= 20) { best = k; } }
    return best;
  }
  /* an arm held up is rarely quite straight: allow more bend when the hand is well above the head */
  if (b <= 50 && w.y >= 1.15 && angDiff(a.dir, STRAIGHT.U) <= 20) { return 'U'; }
  return null;
}

/* a measured body → 'REST', a pose key, or null (no pose, or between poses) */
function readPose(m, wide) {
  if (!m) { return null; }
  var L = armShape(m.l), R = armShape(m.r);
  if (!L || !R) { return null; }
  if (L === 'D' && R === 'D') { return 'REST'; }
  var p = (wide && BY_ARMS[L + '|' + R + '|wide']) || BY_ARMS[L + '|' + R];
  return p ? p.k : null;
}

/* ---------- the typist: strokes → cells → a line of APL ---------- */
/* A cell is one number, one name or one symbol. Lowering your arms moves on
   to the next cell; strokes made without lowering them land in the same cell:
   digits build a number, two strokes overstrike into one symbol. */
function Typist(opts) {
  opts = opts || {};
  this.cells = []; this.open = false; this.fresh = false;
  this.nameFor = opts.nameFor || function () { return 'x'; };
}
Typist.prototype.clone = function () {
  var t = new Typist({ nameFor: this.nameFor });
  t.cells = this.cells.map(function (c) { return { t: c.t, v: c.v, strokes: c.strokes.slice() }; });
  t.open = this.open; t.fresh = this.fresh;
  return t;
};
/* returns 'append' (digit added to a number), 'over' (overstrike) or 'new' */
Typist.prototype.strike = function (key) {
  if (this.fresh) { this.cells = []; this.fresh = false; this.open = false; }
  var last = this.cells[this.cells.length - 1], digit = /^[0-9]$/.test(key);
  if (this.open && last) {
    if (last.t === 'num' && (digit || (key === '.' && /[0-9]$/.test(last.v) && last.v.indexOf('.') < 0))) {
      last.v += key; last.strokes.push(key); return 'append';
    }
    if (last.t === 'g' && overstrike(last.v, key)) {
      last.v = overstrike(last.v, key); last.strokes.push(key); return 'over';
    }
  }
  if (digit || key === '¯') { this.cells.push({ t: 'num', v: key, strokes: [key] }); }
  else if (key === 'NAME') { this.cells.push({ t: 'name', v: this.nameFor(this), strokes: [key] }); }
  else { this.cells.push({ t: 'g', v: key, strokes: [key] }); }
  this.open = true;
  return 'new';
};
Typist.prototype.rest = function () { this.open = false; };
Typist.prototype.clear = function () { this.cells = []; this.open = false; this.fresh = false; };
/* rub out the last stroke. A cell that still has strokes left stays open, so the next stroke carries on in it. */
Typist.prototype.backspace = function () {
  this.fresh = false;
  var last = this.cells[this.cells.length - 1];
  if (!last) { return false; }
  last.strokes.pop();
  if (!last.strokes.length) { this.cells.pop(); this.open = false; return true; }
  if (last.t === 'num') { last.v = last.v.slice(0, -1); }
  else { last.v = last.strokes.reduce(function (acc, k) { return acc === null ? k : (overstrike(acc, k) || k); }, null); }
  this.open = true;
  return true;
};
/* cells → text, with a space only where two numbers or names would otherwise run together */
Typist.prototype.line = function () {
  var out = '';
  this.cells.forEach(function (c) {
    if (/[0-9A-Za-z_]$/.test(out) && /^[0-9A-Za-z_¯]/.test(c.v)) { out += ' '; }
    out += c.v;
  });
  return out;
};
/* what a stroke would do, without doing it (for the on-screen preview) */
Typist.prototype.preview = function (key) {
  var t = this.clone(), how = t.strike(key);
  return { how: how, v: t.cells[t.cells.length - 1].v };
};

/* ---------- the reader: poses over time → strokes ---------- */
/* A pose has to be held for `dwell` ms to strike. Keep holding and it strikes
   again every `repeat` ms, like a held key (that is how 88 is typed). Arms down
   for `restMs` closes the cell. A reading that differs for less than `grace` ms
   (a dropped or misread frame) does not restart the count. */
function Reader(typist, opts) {
  opts = opts || {};
  this.typist = typist; this.dwell = opts.dwell || 650; this.restMs = opts.restMs || 160; this.grace = opts.grace || 180;
  this.repeat = opts.repeat || 0;                 /* 0: work it out from the dwell */
  this.minFrames = opts.minFrames || 3;           /* a pose must be seen this many times as well as held this long */
  this.frames = 0;
  this.cand = null; this.since = 0; this.fired = 0; this.nextAt = 0; this.holdUntil = 0;
  this.hasAlt = false; this.alt = null; this.altSince = 0; this.altFrames = 0;   /* a different reading, not yet believed */
  this.onStrike = opts.onStrike || function () {};
}
/* long enough that nobody repeats by accident while reading the screen */
Reader.prototype.repeatMs = function () { return this.repeat || Math.max(1600, this.dwell * 2.4); };
Reader.prototype.pause = function (until) { this.holdUntil = Math.max(this.holdUntil, until); this.cand = null; this.fired = 0; this.hasAlt = false; };
/* returns { cand, frac (0..1 towards the next strike), again (true once it has struck and is counting to a repeat),
             struck (a key, when this frame struck) } */
Reader.prototype.update = function (t, key) {
  var out = { cand: null, frac: 0, again: false, struck: null };
  if (t < this.holdUntil) { return out; }
  if (key === this.cand) { this.hasAlt = false; this.frames++; }
  else {
    if (!this.hasAlt || this.alt !== key) { this.hasAlt = true; this.alt = key; this.altSince = t; this.altFrames = 0; }
    this.altFrames++;
    /* believe the new reading once it has lasted `grace` ms, and count it from when it first appeared */
    if (this.cand === null || t - this.altSince >= this.grace) {
      this.cand = key; this.since = this.altSince; this.frames = this.altFrames; this.fired = 0; this.hasAlt = false;
    }
  }
  if (this.cand === null) { return out; }
  var held = t - this.since;
  if (this.cand === 'REST') {
    if (!this.fired && held >= this.restMs) { this.typist.rest(); this.fired = 1; }
    out.cand = 'REST'; out.frac = 1;
    return out;
  }
  out.cand = this.cand;
  if (!this.fired) {
    out.frac = Math.min(1, held / this.dwell, this.frames / this.minFrames);
    if (held >= this.dwell && this.frames >= this.minFrames) { this.nextAt = t + this.repeatMs(); this.strikeNow(out); }
  } else {
    out.again = true;
    out.frac = Math.min(1, 1 - (this.nextAt - t) / this.repeatMs());
    if (t >= this.nextAt) { this.nextAt = t + this.repeatMs(); this.strikeNow(out); }
  }
  return out;
};
Reader.prototype.strikeNow = function (out) {
  this.fired++;
  var how = this.typist.strike(this.cand);
  out.struck = this.cand;
  this.onStrike(this.cand, how);
};

/* ---------- the body: jump, lean, duck, and how wide the feet are ---------- */
/* jump → run the line · lean to your left → rub out · duck → clear the line

   Heights are measured from where the shoulders rest. That resting place is only
   ever taken from a body that has stood still for a moment, so one bad frame in
   the middle of a jump cannot move it; and if you walk somewhere else and stand
   there, it follows you. */
function Body(opts) {
  opts = opts || {};
  this.base = null; this.wide = false;
  this.jumpAt = opts.jump || 0.36;      /* a hop of about 15 cm is enough */
  this.duckAt = opts.duck || 0.60; this.leanAt = opts.lean || 13;
  this.up = 0;              /* 0 on the ground · 1 in the air · 2 went up and stayed there (not a jump) */
  this.upAt = 0; this.down = false; this.downSince = 0; this.leanSince = 0; this.leanFired = 0; this.busyUntil = 0;
  this.lastT = -1e9; this.prev = null; this.stillSince = 0;
  this.lastH = 0; this.lastHT = -1e9;      /* the last height that could be trusted, and when */
}
Body.prototype.settle = function (m) {
  this.base = { y: m.c.y, sw: m.sw }; this.up = 0; this.down = false; this.downSince = 0; this.lastH = 0; this.lastHT = -1e9;
};
/* t in ms, m from measure(). Returns the events that fired on this frame. */
Body.prototype.update = function (t, m) {
  var ev = [];
  /* a frame or two without a body is the model blinking; only a real absence forgets where you stood */
  if (!m) {
    if (t - this.lastT > 400) { this.base = null; this.prev = null; this.stillSince = 0; this.up = 0; this.down = false; this.downSince = 0; }
    this.leanSince = 0;
    return ev;
  }
  var joined = t - this.lastT <= 400;                /* this frame follows the last one closely */
  /* feet: wide beyond 1.6 shoulder widths, back to narrow under 1.3 */
  if (m.feet) { if (m.spread > 1.6) { this.wide = true; } else if (m.spread < 1.3) { this.wide = false; } }
  else { this.wide = false; }
  /* how long the body has been standing still: within a tenth of a shoulder width of where it was
     when the count began (a camera picture never holds perfectly still, so this is a band, not a point) */
  if (!(this.prev && joined && Math.abs(m.c.y - this.prev.y) / m.sw < 0.10 && Math.abs(m.sw / this.prev.sw - 1) < 0.06)) {
    this.prev = { y: m.c.y, sw: m.sw }; this.stillSince = t;
  }
  var still = t - this.stillSince;
  if (!this.base) {
    if (still >= 250) { this.settle(m); }
    this.lastT = t;
    return ev;
  }
  var h = (m.c.y - this.base.y) / this.base.sw;            /* how far the shoulders are above where they rest */
  var sameSize = Math.abs(m.sw / this.base.sw - 1) < 0.18;   /* walking to or from the camera changes size; a jump does not */
  /* standing still somewhere new for a while: that is where you rest now */
  if (still >= 900 && (Math.abs(h) > 0.12 || !sameSize)) { this.settle(m); h = 0; sameSize = true; }
  this.lastT = t;
  if (!sameSize) { return ev; }                      /* a frame at the wrong size says nothing about height */
  /* jump: up past the mark and back down again within 0.8 s. It counts when you land. */
  if (this.up === 0 && h >= this.jumpAt && this.lastH < this.jumpAt && t - this.lastHT <= 400) { this.up = 1; this.upAt = t; }
  else if (this.up === 1) {
    if (h < 0.15) { this.up = 0; ev.push('jump'); this.busyUntil = t + 350; }
    else if (t - this.upAt > 800) { this.up = 2; }
  } else if (this.up === 2 && h < 0.15) { this.up = 0; }
  /* duck: down and held */
  if (h <= -this.duckAt) {
    if (!this.downSince) { this.downSince = t; }
    if (!this.down && t - this.downSince >= 350) { this.down = true; ev.push('duck'); }
    this.busyUntil = t + 400;
  } else { this.downSince = 0; if (h > -0.2) { this.down = false; } }
  /* the resting height follows slowly while nothing is going on */
  if (Math.abs(h) < 0.12) { this.base.y += (m.c.y - this.base.y) * 0.04; this.base.sw += (m.sw - this.base.sw) * 0.04; }
  /* lean: only with both arms at rest, held 300 ms, then again every 650 ms */
  var resting = armShape(m.l) === 'D' && armShape(m.r) === 'D';
  var need = m.hips ? this.leanAt : this.leanAt + 3;
  if (resting && m.lean >= need && this.up !== 1 && !this.downSince && Math.abs(h) < 0.25) {
    if (!this.leanSince) { this.leanSince = t; this.leanFired = 0; }
    var due = this.leanFired ? this.leanFired + 650 : this.leanSince + 300;
    if (t >= due) { this.leanFired = t; ev.push('lean'); }
  } else if (m.lean < need - 5 || !resting) { this.leanSince = 0; }
  this.lastH = h; this.lastHT = t;
  return ev;
};
/* true while the body is busy jumping or ducking: arm poses are ignored then */
Body.prototype.busy = function (t) { return t < this.busyUntil || this.up === 1 || !!this.downSince; };

/* ---------- choreography: a line of APL → the strokes that type it ---------- */
function cellsOf(src) {
  var cells = [], m, re = /¯?[0-9]+(?:\.[0-9]+)?|[A-Za-z_∆⍙][A-Za-z_0-9∆⍙]*|\S/g;
  while ((m = re.exec(src))) {
    var s = m[0];
    cells.push({ t: /^[¯0-9]/.test(s) && /[0-9]/.test(s) ? 'num' : /^[A-Za-z_∆⍙]/.test(s) ? 'name' : 'g', v: s });
  }
  return cells;
}
/* the strokes for one symbol: itself if it has a pose anyone can make with their
   arms alone, else the strokes of its two parts (× can also be the feet-wide star) */
function strokesOf(g) {
  if (BY_KEY[g] && !BY_KEY[g].wide) { return [g]; }
  var p = PARTS[g];
  if (!p) { return null; }
  var a = strokesOf(p[0]), b = strokesOf(p[1]);
  return a && b ? a.concat(b) : null;
}
/* returns { cells, steps, ok }. A step is { k, cell }, { k, cell, again: true } (keep holding the
   pose for another beat) or { rest: true } (lower your arms). ok is false if a symbol has no pose. */
function choreograph(src) {
  var cells = cellsOf(src), steps = [], ok = true, names = [];
  var t = new Typist({ nameFor: function () { return names.length ? names[0] : 'x'; } });
  cells.forEach(function (c, i) {
    var ks = c.t === 'num' ? c.v.split('') : c.t === 'name' ? ['NAME'] : strokesOf(c.v);
    if (!ks) { ok = false; c.unposed = true; ks = []; t.cells.push({ t: 'g', v: c.v, strokes: [] }); t.open = false; }
    if (c.t === 'name') { names = [c.v]; }
    ks.forEach(function (k, n) {
      var prev = steps.length ? steps[steps.length - 1] : null;
      /* would this stroke land right without lowering the arms first? */
      var trial = t.clone(); trial.strike(k);
      var wantCells = i + 1, wantV = n === ks.length - 1 ? c.v : null;
      var lands = trial.cells.length === wantCells && (wantV === null || trial.cells[i].v === wantV) &&
                  (n === 0 || trial.cells[i].strokes.length === n + 1);
      var repeat = !!prev && !prev.rest && prev.k === k;
      if (steps.length && !lands && t.open) { steps.push({ rest: true }); t.rest(); repeat = false; }
      t.strike(k);
      steps.push(repeat ? { k: k, cell: i, again: true } : { k: k, cell: i });
    });
  });
  return { cells: cells, steps: steps, ok: ok, line: t.line() };
}
/* the same line with spaces only where the typist would put them, for comparing what was typed with what was asked */
function canon(src) {
  var t = new Typist(); t.cells = cellsOf(src).map(function (c) { return { t: c.t, v: c.v, strokes: [] }; });
  return t.line();
}

root.OTC = {
  ARM: ARM, STRAIGHT: STRAIGHT, POSES: POSES, OVERSTRIKES: OVERSTRIKES, BY_KEY: BY_KEY, BY_ARMS: BY_ARMS, PARTS: PARTS, LM: LM,
  overstrike: overstrike, deg: deg, angDiff: angDiff,
  skeleton: skeleton, mix: mix, toLandmarks: toLandmarks, measure: measure, armShape: armShape, readPose: readPose,
  Typist: Typist, Reader: Reader, Body: Body, cellsOf: cellsOf, strokesOf: strokesOf, choreograph: choreograph, canon: canon
};
})(typeof window !== 'undefined' ? window : (typeof self !== 'undefined' ? self : globalThis));
