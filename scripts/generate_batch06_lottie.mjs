import fs from 'node:fs';
import path from 'node:path';

const JSON_DIR = path.resolve('02_production/batch_06/lottie_json');
fs.mkdirSync(JSON_DIR, { recursive: true });

const W = 1920;
const H = 1080;
const FR = 30;
const OP = 300; // 10.00s @ 30fps

function hex(h) {
  const n = parseInt(h.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
}

function kf(t, s, e, ox = 0.35, oy = 0, ix = 0.25, iy = 1) {
  const k = { t, s };
  if (e !== undefined) {
    k.e = e;
    k.o = { x: Array.isArray(s) ? s.map(() => ox) : [ox], y: Array.isArray(s) ? s.map(() => oy) : [oy] };
    k.i = { x: Array.isArray(s) ? s.map(() => ix) : [ix], y: Array.isArray(s) ? s.map(() => iy) : [iy] };
  }
  return k;
}

function staticProp(v) {
  return { a: 0, k: v };
}

function solidRectLayer(ind, name, w, h, pos, colorHex, roundness = 0, opacity = 100, scaleProp = null, posProp = null, rotProp = null, anchor = [0, 0]) {
  return {
    ddd: 0, ind, ty: 4, nm: name, sr: 1,
    ks: {
      o: typeof opacity === 'number' ? staticProp(opacity) : opacity,
      r: rotProp || staticProp(0),
      p: posProp || staticProp([pos[0], pos[1], 0]),
      a: staticProp([anchor[0], anchor[1], 0]),
      s: scaleProp || staticProp([100, 100, 100]),
    },
    ao: 0,
    shapes: [{
      ty: 'gr', nm: 'Group',
      it: [
        { ty: 'rc', d: 1, s: staticProp([w, h]), p: staticProp([0, 0]), r: staticProp(roundness) },
        { ty: 'fl', c: staticProp(hex(colorHex)), o: staticProp(100), r: 1 },
        { ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) },
      ],
    }],
    ip: 0, op: OP, st: 0,
  };
}

function ellipseLayer(ind, name, diameter, pos, colorHex, strokeW = 0, strokeHex = null, opacity = 100, trimStartProp = null, trimEndProp = null, rotProp = null, scaleProp = null, posProp = null) {
  const items = [{ ty: 'el', d: 1, s: staticProp([diameter, diameter]), p: staticProp([0, 0]) }];
  if (colorHex) items.push({ ty: 'fl', c: staticProp(hex(colorHex)), o: staticProp(100), r: 1 });
  if (strokeW > 0 && strokeHex) {
    items.push({ ty: 'st', c: staticProp(hex(strokeHex)), o: staticProp(100), w: staticProp(strokeW), lc: 2, lj: 2 });
  }
  if (trimStartProp || trimEndProp) {
    items.push({ ty: 'tm', s: trimStartProp || staticProp(0), e: trimEndProp || staticProp(100), o: staticProp(0), m: 1 });
  }
  items.push({ ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) });

  return {
    ddd: 0, ind, ty: 4, nm: name, sr: 1,
    ks: {
      o: typeof opacity === 'number' ? staticProp(opacity) : opacity,
      r: rotProp || staticProp(0),
      p: posProp || staticProp([pos[0], pos[1], 0]),
      a: staticProp([0, 0, 0]),
      s: scaleProp || staticProp([100, 100, 100]),
    },
    ao: 0,
    shapes: [{ ty: 'gr', nm: 'Group', it: items }],
    ip: 0, op: OP, st: 0,
  };
}

function polyStarLayer(ind, name, points, rOuter, rInner, pos, fillHex, strokeW = 0, strokeHex = null, opacity = 100, rotProp = null, scaleProp = null, posProp = null) {
  const items = [{
    ty: 'sr', sy: 1, d: 1,
    pt: staticProp(points),
    p: staticProp([0, 0]),
    r: staticProp(0),
    ir: staticProp(rInner),
    is: staticProp(0),
    or: staticProp(rOuter),
    os: staticProp(0),
  }];
  if (fillHex) items.push({ ty: 'fl', c: staticProp(hex(fillHex)), o: staticProp(100), r: 1 });
  if (strokeW > 0 && strokeHex) items.push({ ty: 'st', c: staticProp(hex(strokeHex)), o: staticProp(100), w: staticProp(strokeW), lc: 2, lj: 2 });
  items.push({ ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) });

  return {
    ddd: 0, ind, ty: 4, nm: name, sr: 1,
    ks: {
      o: typeof opacity === 'number' ? staticProp(opacity) : opacity,
      r: rotProp || staticProp(0),
      p: posProp || staticProp([pos[0], pos[1], 0]),
      a: staticProp([0, 0, 0]),
      s: scaleProp || staticProp([100, 100, 100]),
    },
    ao: 0,
    shapes: [{ ty: 'gr', nm: 'Group', it: items }],
    ip: 0, op: OP, st: 0,
  };
}

function pathStrokeLayer(ind, name, vertices, strokeW, strokeHex, trimStartProp = null, trimEndProp = null, opacity = 100, closed = false, fillHex = null, pos = [0, 0], rotProp = null, scaleProp = null) {
  const items = [{
    ty: 'sh', d: 1,
    ks: staticProp({
      c: closed,
      v: vertices,
      i: vertices.map(() => [0, 0]),
      o: vertices.map(() => [0, 0]),
    }),
  }];
  if (fillHex) items.push({ ty: 'fl', c: staticProp(hex(fillHex)), o: staticProp(100), r: 1 });
  if (strokeW > 0 && strokeHex) items.push({ ty: 'st', c: staticProp(hex(strokeHex)), o: staticProp(100), w: staticProp(strokeW), lc: 2, lj: 2 });
  if (trimStartProp || trimEndProp) {
    items.push({ ty: 'tm', s: trimStartProp || staticProp(0), e: trimEndProp || staticProp(100), o: staticProp(0), m: 1 });
  }
  items.push({ ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) });

  return {
    ddd: 0, ind, ty: 4, nm: name, sr: 1,
    ks: {
      o: typeof opacity === 'number' ? staticProp(opacity) : opacity,
      r: rotProp || staticProp(0),
      p: staticProp([pos[0], pos[1], 0]),
      a: staticProp([0, 0, 0]),
      s: scaleProp || staticProp([100, 100, 100]),
    },
    ao: 0,
    shapes: [{ ty: 'gr', nm: 'Group', it: items }],
    ip: 0, op: OP, st: 0,
  };
}

// =========================================================================
// V18: Christmas Snowflakes & Golden Ornaments (Deep Pine Green & Gold)
// =========================================================================
function buildV18Lottie() {
  const layers = [];
  let ind = 1;

  // Hanging golden baubles on left & right (clean center copy space for "Merry Christmas")
  const ornaments = [
    { x: 210,  cordH: 210, r: 74, col: '#eab308', accent: '#fef08a', swing: 4.5 },
    { x: 375,  cordH: 120, r: 52, col: '#dc2626', accent: '#fca5a5', swing: -5.5 },
    { x: 1545, cordH: 135, r: 56, col: '#dc2626', accent: '#fca5a5', swing: 5.0 },
    { x: 1710, cordH: 230, r: 78, col: '#eab308', accent: '#fef08a', swing: -4.0 },
  ];

  ornaments.forEach((o, idx) => {
    const rotSwing = {
      a: 1,
      k: [
        kf(0, [o.swing], [-o.swing], 0.45, 0, 0.55, 1),
        kf(150, [-o.swing], [o.swing], 0.45, 0, 0.55, 1),
        kf(OP, [o.swing]),
      ],
    };
    const items = [
      // Hanging gold string from [0,0] down to [0, cordH]
      { ty: 'sh', d: 1, ks: staticProp({ c: false, v: [[0, 0], [0, o.cordH]], i: [[0,0],[0,0]], o: [[0,0],[0,0]] }) },
      { ty: 'st', c: staticProp(hex('#fde047')), o: staticProp(75), w: staticProp(3), lc: 2, lj: 2 },
      { ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) },
    ];
    const capGroup = {
      ty: 'gr', nm: 'Cap',
      it: [
        { ty: 'rc', d: 1, s: staticProp([o.r * 0.48, 22]), p: staticProp([0, o.cordH + 6]), r: staticProp(5) },
        { ty: 'fl', c: staticProp(hex('#fde047')), o: staticProp(100), r: 1 },
        { ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) },
      ],
    };
    const ballGroup = {
      ty: 'gr', nm: 'Ball',
      it: [
        { ty: 'el', d: 1, s: staticProp([o.r * 2, o.r * 2]), p: staticProp([0, o.cordH + o.r + 12]) },
        { ty: 'fl', c: staticProp(hex(o.col)), o: staticProp(100), r: 1 },
        { ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) },
      ],
    };
    const shineGroup = {
      ty: 'gr', nm: 'Shine',
      it: [
        { ty: 'el', d: 1, s: staticProp([o.r * 0.55, o.r * 0.55]), p: staticProp([-o.r * 0.34, o.cordH + o.r * 0.72 + 12]) },
        { ty: 'fl', c: staticProp(hex(o.accent)), o: staticProp(55), r: 1 },
        { ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) },
      ],
    };
    layers.push({
      ddd: 0, ind: ind++, ty: 4, nm: `Ornament_${idx}`, sr: 1,
      ks: { o: staticProp(100), r: rotSwing, p: staticProp([o.x, 0, 0]), a: staticProp([0, 0, 0]), s: staticProp([100, 100, 100]) },
      ao: 0, shapes: [shineGroup, ballGroup, capGroup, { ty: 'gr', nm: 'Cord', it: items }],
      ip: 0, op: OP, st: 0,
    });
  });

  // Rotating crisp 6-point geometric snowflakes drifting softly
  const flakes = [
    { x: 160,  y: 780, r: 44, op: 55, dx: 30, dy: 25 },
    { x: 480,  y: 910, r: 34, op: 45, dx: -25, dy: -20 },
    { x: 1420, y: 890, r: 40, op: 50, dx: 25, dy: -25 },
    { x: 1750, y: 740, r: 48, op: 60, dx: -30, dy: 20 },
    { x: 640,  y: 170, r: 28, op: 40, dx: 20, dy: 18 },
    { x: 1260, y: 190, r: 30, op: 42, dx: -22, dy: 20 },
  ];
  flakes.forEach((fl, idx) => {
    const rot = { a: 1, k: [kf(0, [0], [180], 0.33, 0.33, 0.67, 0.67), kf(OP, [180])] };
    const posP = {
      a: 1,
      k: [
        kf(0, [fl.x, fl.y, 0], [fl.x + fl.dx, fl.y + fl.dy, 0], 0.45, 0, 0.55, 1),
        kf(150, [fl.x + fl.dx, fl.y + fl.dy, 0], [fl.x, fl.y, 0], 0.45, 0, 0.55, 1),
        kf(OP, [fl.x, fl.y, 0]),
      ],
    };
    layers.push(polyStarLayer(ind++, `Flake_${idx}`, 6, fl.r, fl.r * 0.32, [fl.x, fl.y], null, 4, '#fef9c3', fl.op, rot, null, posP));
  });

  // Twinkling winter snow dots
  for (let i = 0; i < 18; i++) {
    const sx = 95 + ((i * 217) % 1740);
    const sy = 90 + ((i * 151) % 900);
    const d = 10 + (i % 4) * 6;
    const opP = {
      a: 1,
      k: [
        kf(0, [25], [80], 0.45, 0, 0.55, 1),
        kf(150, [80], [25], 0.45, 0, 0.55, 1),
        kf(OP, [25]),
      ],
    };
    layers.push(ellipseLayer(ind++, `SnowDot_${i}`, d, [sx, sy], '#fefce8', 0, null, opP));
  }

  // Thin luxury gold border frame
  layers.push(pathStrokeLayer(ind++, 'Frame', [[70, 70], [W - 70, 70], [W - 70, H - 70], [70, H - 70]], 3, '#eab308', null, null, 38, true));

  // Deep Christmas pine green background + soft warm center glow
  layers.push(ellipseLayer(ind++, 'BgGlow', 1150, [W / 2, H / 2], '#15803d', 0, null, 28));
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [W / 2, H / 2], '#052e16', 0, 100));

  return { v: '5.12.2', fr: FR, ip: 0, op: OP, w: W, h: H, nm: 'V18_christmas_snowflakes_gold_ornaments', ddd: 0, assets: [], layers };
}

// =========================================================================
// V19: New Year Fireworks & Golden Confetti Burst (Midnight Navy & Gold)
// =========================================================================
function buildV19Lottie() {
  const layers = [];
  let ind = 1;

  // 4 Elegant starburst vector fireworks blooming sequentially on left & right (clean center copy space!)
  const bursts = [
    { cx: 280,  cy: 310, r: 190, col: '#fde047', tStart: 0 },
    { cx: 1640, cy: 290, r: 210, col: '#fbbf24', tStart: 50 },
    { cx: 340,  cy: 790, r: 165, col: '#38bdf8', tStart: 100 },
    { cx: 1580, cy: 770, r: 185, col: '#f472b6', tStart: 150 },
  ];

  bursts.forEach((b, bIdx) => {
    const rays = 12;
    for (let r = 0; r < rays; r++) {
      const ang = (r * Math.PI * 2) / rays;
      const x1 = Math.cos(ang) * (b.r * 0.18);
      const y1 = Math.sin(ang) * (b.r * 0.18);
      const x2 = Math.cos(ang) * b.r;
      const y2 = Math.sin(ang) * b.r;

      // Seamless burst timing (wraps nicely inside 300 frames)
      const t0 = b.tStart;
      const t1 = Math.min(t0 + 45, 290);
      const t2 = Math.min(t0 + 95, 298);
      const trimE = { a: 1, k: [kf(0, [0], [0]), kf(t0, [0], [100], 0.15, 0, 0.2, 1), kf(t1, [100], [100]), kf(t2, [100])] };
      const trimS = { a: 1, k: [kf(0, [0], [0]), kf(t0 + 18, [0], [100], 0.2, 0, 0.25, 1), kf(t2, [100])] };
      const opP = {
        a: 1,
        k: [
          kf(0, [0], [0]),
          kf(t0, [0], [95], 0.2, 0, 0.2, 1),
          kf(t0 + 12, [95], [95]),
          kf(t2, [0]),
        ],
      };
      layers.push(pathStrokeLayer(ind++, `Burst_${bIdx}_${r}`, [[x1, y1], [x2, y2]], 6, b.col, trimS, trimE, opP, false, null, [b.cx, b.cy]));
    }
    // Soft bloom halo at firework center
    const haloOp = {
      a: 1,
      k: [
        kf(0, [0], [0]),
        kf(b.tStart, [0], [28], 0.2, 0, 0.2, 1),
        kf(b.tStart + 35, [28], [0], 0.4, 0, 0.6, 1),
        kf(Math.min(b.tStart + 95, 298), [0]),
      ],
    };
    layers.push(ellipseLayer(ind++, `BurstHalo_${bIdx}`, b.r * 1.4, [b.cx, b.cy], b.col, 0, null, haloOp));
  });

  // Floating celebratory golden confetti pills & sparkles (seamless loop)
  for (let i = 0; i < 20; i++) {
    const cx = 110 + ((i * 193) % 1700);
    const cy = 120 + ((i * 137) % 840);
    const col = ['#fde047', '#f59e0b', '#fef08a', '#38bdf8', '#f472b6'][i % 5];
    const rot = { a: 1, k: [kf(0, [0], [360], 0.33, 0.33, 0.67, 0.67), kf(OP, [360])] };
    const posP = {
      a: 1,
      k: [
        kf(0, [cx, cy, 0], [cx + 28 * (i % 2 ? 1 : -1), cy - 35, 0], 0.45, 0, 0.55, 1),
        kf(150, [cx + 28 * (i % 2 ? 1 : -1), cy - 35, 0], [cx, cy, 0], 0.45, 0, 0.55, 1),
        kf(OP, [cx, cy, 0]),
      ],
    };
    layers.push(solidRectLayer(ind++, `Confetti_${i}`, 22, 10, [cx, cy], col, 5, 70, null, posP, rot));
  }

  // Luxury subtle golden top/bottom celebration accent lines
  layers.push(pathStrokeLayer(ind++, 'TopLine', [[220, 95], [1700, 95]], 3, '#fbbf24', null, null, 45));
  layers.push(pathStrokeLayer(ind++, 'BotLine', [[220, 985], [1700, 985]], 3, '#fbbf24', null, null, 45));

  // Deep midnight navy celebratory backdrop
  layers.push(ellipseLayer(ind++, 'BgGlow', 1100, [W / 2, H / 2], '#1d4ed8', 0, null, 20));
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [W / 2, H / 2], '#070b24', 0, 100));

  return { v: '5.12.2', fr: FR, ip: 0, op: OP, w: W, h: H, nm: 'V19_new_year_fireworks_gold_confetti', ddd: 0, assets: [], layers };
}

// =========================================================================
// V20: Ramadan Burgundy & Gold Modern Flat Vector Lanterns & Stars
// =========================================================================
function buildV20Lottie() {
  const layers = [];
  let ind = 1;

  // Modern flat editorial hanging gold lanterns (Left & Right, clean center copy space)
  const lanterns = [
    { x: 220,  cord: 185, s: 1.05, swing: 4 },
    { x: 380,  cord: 105, s: 0.72, swing: -5 },
    { x: 1540, cord: 115, s: 0.76, swing: 4.5 },
    { x: 1700, cord: 195, s: 1.05, swing: -3.8 },
  ];

  lanterns.forEach((l, idx) => {
    const rotSwing = {
      a: 1,
      k: [
        kf(0, [l.swing], [-l.swing], 0.45, 0, 0.55, 1),
        kf(150, [-l.swing], [l.swing], 0.45, 0, 0.55, 1),
        kf(OP, [l.swing]),
      ],
    };
    const cordGrp = {
      ty: 'gr', nm: 'Cord',
      it: [
        { ty: 'sh', d: 1, ks: staticProp({ c: false, v: [[0, 0], [0, l.cord]], i: [[0,0],[0,0]], o: [[0,0],[0,0]] }) },
        { ty: 'st', c: staticProp(hex('#f5d07a')), o: staticProp(80), w: staticProp(3), lc: 2, lj: 2 },
        { ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) },
      ],
    };
    const bodyGrp = {
      ty: 'gr', nm: 'LanternBody',
      it: [
        { ty: 'rc', d: 1, s: staticProp([74 * l.s, 118 * l.s]), p: staticProp([0, l.cord + 82 * l.s]), r: staticProp(16 * l.s) },
        { ty: 'fl', c: staticProp(hex('#fde68a')), o: staticProp(95), r: 1 },
        { ty: 'st', c: staticProp(hex('#d97706')), o: staticProp(100), w: staticProp(6 * l.s), lc: 2, lj: 2 },
        { ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) },
      ],
    };
    const domeGrp = {
      ty: 'gr', nm: 'Dome',
      it: [
        { ty: 'sh', d: 1, ks: staticProp({ c: true, v: [[0, l.cord], [40 * l.s, l.cord + 28 * l.s], [-40 * l.s, l.cord + 28 * l.s]], i: [[0,0],[0,0],[0,0]], o: [[0,0],[0,0],[0,0]] }) },
        { ty: 'fl', c: staticProp(hex('#eab308')), o: staticProp(100), r: 1 },
        { ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) },
      ],
    };
    const auraGrp = {
      ty: 'gr', nm: 'Aura',
      it: [
        { ty: 'el', d: 1, s: staticProp([240 * l.s, 240 * l.s]), p: staticProp([0, l.cord + 82 * l.s]) },
        { ty: 'fl', c: staticProp(hex('#f59e0b')), o: staticProp(22), r: 1 },
        { ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) },
      ],
    };
    layers.push({
      ddd: 0, ind: ind++, ty: 4, nm: `BurgundyLantern_${idx}`, sr: 1,
      ks: { o: staticProp(100), r: rotSwing, p: staticProp([l.x, 0, 0]), a: staticProp([0, 0, 0]), s: staticProp([100, 100, 100]) },
      ao: 0, shapes: [domeGrp, bodyGrp, cordGrp, auraGrp],
      ip: 0, op: OP, st: 0,
    });
  });

  // Rotating 8-point gold geometric stars in bottom corners
  const rotSlow = { a: 1, k: [kf(0, [0], [90], 0.33, 0.33, 0.67, 0.67), kf(OP, [90])] };
  const rotSlowRev = { a: 1, k: [kf(0, [0], [-90], 0.33, 0.33, 0.67, 0.67), kf(OP, [-90])] };
  layers.push(polyStarLayer(ind++, 'StarBL', 8, 240, 130, [140, 960], null, 4, '#f5d07a', 32, rotSlow));
  layers.push(polyStarLayer(ind++, 'StarBR', 8, 240, 130, [1780, 960], null, 4, '#f5d07a', 32, rotSlowRev));

  // Twinkling gold stars
  for (let i = 0; i < 16; i++) {
    const sx = 140 + ((i * 229) % 1640);
    const sy = 140 + ((i * 157) % 800);
    const sc = { a: 1, k: [kf(0, [70, 70, 100], [120, 120, 100], 0.45, 0, 0.55, 1), kf(150, [120, 120, 100], [70, 70, 100], 0.45, 0, 0.55, 1), kf(OP, [70, 70, 100])] };
    layers.push(polyStarLayer(ind++, `Twinkle_${i}`, 4, 16, 5, [sx, sy], '#fef08a', 0, null, 65, null, sc));
  }

  // Thin luxury gold border
  layers.push(pathStrokeLayer(ind++, 'GoldBorder', [[75, 75], [W - 75, 75], [W - 75, H - 75], [75, H - 75]], 3, '#f5d07a', null, null, 42, true));

  // Deep royal burgundy-plum gradient feel (100% distinct from emerald V04 & royal blue V07!)
  layers.push(ellipseLayer(ind++, 'BgGlow', 1150, [W / 2, H / 2], '#881337', 0, null, 45));
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [W / 2, H / 2], '#2d0618', 0, 100));

  return { v: '5.12.2', fr: FR, ip: 0, op: OP, w: W, h: H, nm: 'V20_ramadan_burgundy_gold_lanterns', ddd: 0, assets: [], layers };
}

// =========================================================================
// V21: Eid Mubarak Sage Green & Ivory Minimalist Geometric Pattern
// =========================================================================
function buildV21Lottie() {
  const layers = [];
  let ind = 1;

  // Trendy Sage Green & Champagne Gold editorial Eid aesthetic (clean bright center copy space!)
  const rot45 = { a: 1, k: [kf(0, [0], [90], 0.33, 0.33, 0.67, 0.67), kf(OP, [90])] };
  const rotNeg45 = { a: 1, k: [kf(0, [0], [-90], 0.33, 0.33, 0.67, 0.67), kf(OP, [-90])] };

  // Left & right symmetrical sage/gold 8-point rosettes
  layers.push(polyStarLayer(ind++, 'RosetteL1', 8, 290, 175, [120, 540], null, 5, '#c8a15a', 75, rot45));
  layers.push(polyStarLayer(ind++, 'RosetteL2', 8, 210, 115, [120, 540], '#7a957e', 0, null, 28, rotNeg45));
  layers.push(polyStarLayer(ind++, 'RosetteR1', 8, 290, 175, [1800, 540], null, 5, '#c8a15a', 75, rotNeg45));
  layers.push(polyStarLayer(ind++, 'RosetteR2', 8, 210, 115, [1800, 540], '#7a957e', 0, null, 28, rot45));

  // Elegant centered double sage & gold editorial frame
  layers.push(solidRectLayer(ind++, 'InnerCard', 1120, 740, [W / 2, H / 2], '#fcfaf5', 40, 96));
  layers.push(pathStrokeLayer(ind++, 'GoldFrame', [[420, 190], [1500, 190], [1500, 890], [420, 890]], 4, '#c8a15a', null, null, 85, true));
  layers.push(pathStrokeLayer(ind++, 'SageFrame', [[440, 210], [1480, 210], [1480, 870], [440, 870]], 2, '#6f8b74', null, null, 55, true));

  // Floating golden sparkle diamonds around edges
  for (let i = 0; i < 12; i++) {
    const sx = (i % 2 === 0) ? 140 + (i * 29) % 180 : 1620 + (i * 31) % 180;
    const sy = 140 + ((i * 143) % 800);
    const sc = { a: 1, k: [kf(0, [65, 65, 100], [125, 125, 100], 0.45, 0, 0.55, 1), kf(150, [125, 125, 100], [65, 65, 100], 0.45, 0, 0.55, 1), kf(OP, [65, 65, 100])] };
    layers.push(polyStarLayer(ind++, `Spark_${i}`, 4, 18, 6, [sx, sy], '#c8a15a', 0, null, 70, null, sc));
  }

  // Soft sage green editorial backdrop
  layers.push(ellipseLayer(ind++, 'BgSoft1', 900, [260, 180], '#d5e0d4', 0, null, 75));
  layers.push(ellipseLayer(ind++, 'BgSoft2', 900, [1660, 920], '#d5e0d4', 0, null, 75));
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [W / 2, H / 2], '#e8eee6', 0, 100));

  return { v: '5.12.2', fr: FR, ip: 0, op: OP, w: W, h: H, nm: 'V21_eid_sage_green_ivory_geometric', ddd: 0, assets: [], layers };
}

// =========================================================================
// V22: Lunar New Year Vector Red Lanterns & Golden Clouds (Vermilion & Cream)
// =========================================================================
function buildV22Lottie() {
  const layers = [];
  let ind = 1;

  // Classic modern flat vector red & gold Chinese lanterns swaying on left & right
  const lanterns = [
    { x: 220,  cord: 150, w: 145, h: 120, swing: 4.5 },
    { x: 1700, cord: 150, w: 145, h: 120, swing: -4.5 },
    { x: 390,  cord: 80,  w: 96,  h: 82,  swing: -5.5 },
    { x: 1530, cord: 80,  w: 96,  h: 82,  swing: 5.5 },
  ];

  lanterns.forEach((l, idx) => {
    const rotSwing = {
      a: 1,
      k: [
        kf(0, [l.swing], [-l.swing], 0.45, 0, 0.55, 1),
        kf(150, [-l.swing], [l.swing], 0.45, 0, 0.55, 1),
        kf(OP, [l.swing]),
      ],
    };
    const cordGrp = {
      ty: 'gr', nm: 'Cord',
      it: [
        { ty: 'sh', d: 1, ks: staticProp({ c: false, v: [[0, 0], [0, l.cord]], i: [[0,0],[0,0]], o: [[0,0],[0,0]] }) },
        { ty: 'st', c: staticProp(hex('#fde047')), o: staticProp(90), w: staticProp(4), lc: 2, lj: 2 },
        { ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) },
      ],
    };
    const cy = l.cord + l.h / 2 + 12;
    const bodyGrp = {
      ty: 'gr', nm: 'Body',
      it: [
        { ty: 'el', d: 1, s: staticProp([l.w, l.h]), p: staticProp([0, cy]) },
        { ty: 'fl', c: staticProp(hex('#dc2626')), o: staticProp(100), r: 1 },
        { ty: 'st', c: staticProp(hex('#fbbf24')), o: staticProp(95), w: staticProp(5), lc: 2, lj: 2 },
        { ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) },
      ],
    };
    const ribGrp = {
      ty: 'gr', nm: 'Rib',
      it: [
        { ty: 'el', d: 1, s: staticProp([l.w * 0.52, l.h]), p: staticProp([0, cy]) },
        { ty: 'st', c: staticProp(hex('#fde047')), o: staticProp(70), w: staticProp(3), lc: 2, lj: 2 },
        { ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) },
      ],
    };
    const capsGrp = {
      ty: 'gr', nm: 'Caps',
      it: [
        { ty: 'rc', d: 1, s: staticProp([l.w * 0.44, 18]), p: staticProp([0, l.cord + 10]), r: staticProp(5) },
        { ty: 'rc', d: 1, s: staticProp([l.w * 0.44, 18]), p: staticProp([0, cy + l.h / 2 + 6]), r: staticProp(5) },
        { ty: 'fl', c: staticProp(hex('#fbbf24')), o: staticProp(100), r: 1 },
        { ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) },
      ],
    };
    const tasselGrp = {
      ty: 'gr', nm: 'Tassel',
      it: [
        { ty: 'sh', d: 1, ks: staticProp({ c: false, v: [[0, cy + l.h / 2 + 14], [0, cy + l.h / 2 + 78]], i: [[0,0],[0,0]], o: [[0,0],[0,0]] }) },
        { ty: 'st', c: staticProp(hex('#fde047')), o: staticProp(95), w: staticProp(5), lc: 2, lj: 2 },
        { ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) },
      ],
    };
    layers.push({
      ddd: 0, ind: ind++, ty: 4, nm: `LNYLantern_${idx}`, sr: 1,
      ks: { o: staticProp(100), r: rotSwing, p: staticProp([l.x, 0, 0]), a: staticProp([0, 0, 0]), s: staticProp([100, 100, 100]) },
      ao: 0, shapes: [capsGrp, ribGrp, bodyGrp, tasselGrp, cordGrp],
      ip: 0, op: OP, st: 0,
    });
  });

  // Stylized drifting auspicious golden cloud pills along bottom (seamless horizontal sway)
  const clouds = [
    { x: 260,  y: 920, w: 320, h: 64, dx: 45 },
    { x: 760,  y: 965, w: 280, h: 52, dx: -38 },
    { x: 1220, y: 950, w: 300, h: 56, dx: 42 },
    { x: 1680, y: 915, w: 340, h: 68, dx: -45 },
  ];
  clouds.forEach((c, idx) => {
    const posP = {
      a: 1,
      k: [
        kf(0, [c.x, c.y, 0], [c.x + c.dx, c.y, 0], 0.45, 0, 0.55, 1),
        kf(150, [c.x + c.dx, c.y, 0], [c.x, c.y, 0], 0.45, 0, 0.55, 1),
        kf(OP, [c.x, c.y, 0]),
      ],
    };
    layers.push(solidRectLayer(ind++, `Cloud_${idx}`, c.w, c.h, [c.x, c.y], '#fbbf24', c.h / 2, 26, null, posP));
  });

  // Warm cream-gold auspicious outer frame (100% distinct from V05 dark red silk waves!)
  layers.push(pathStrokeLayer(ind++, 'FrameOuter', [[68, 68], [W - 68, 68], [W - 68, H - 68], [68, H - 68]], 5, '#fbbf24', null, null, 72, true));
  layers.push(pathStrokeLayer(ind++, 'FrameInner', [[86, 86], [W - 86, 86], [W - 86, H - 86], [86, H - 86]], 2, '#fde047', null, null, 45, true));

  // Warm bright imperial vermilion-coral & cream center (editorial flat vector LNY look!)
  layers.push(ellipseLayer(ind++, 'CenterDisc', 820, [W / 2, H / 2], '#fef3c7', 0, null, 14));
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [W / 2, H / 2], '#991b1b', 0, 100));

  return { v: '5.12.2', fr: FR, ip: 0, op: OP, w: W, h: H, nm: 'V22_lunar_new_year_vector_lanterns', ddd: 0, assets: [], layers };
}

const files = [
  ['V18_christmas_snowflakes_gold_ornaments.json', buildV18Lottie()],
  ['V19_new_year_fireworks_gold_confetti.json', buildV19Lottie()],
  ['V20_ramadan_burgundy_gold_lanterns.json', buildV20Lottie()],
  ['V21_eid_sage_green_ivory_geometric.json', buildV21Lottie()],
  ['V22_lunar_new_year_vector_lanterns.json', buildV22Lottie()],
];

for (const [name, data] of files) {
  const p = path.join(JSON_DIR, name);
  fs.writeFileSync(p, JSON.stringify(data));
  console.log(`Generated Lottie JSON: ${p} (${(fs.statSync(p).size / 1024).toFixed(1)} KB)`);
}
