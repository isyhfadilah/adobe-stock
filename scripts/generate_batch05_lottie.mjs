import fs from 'node:fs';
import path from 'node:path';

const JSON_DIR = path.resolve('02_production/batch_05/lottie_json');
fs.mkdirSync(JSON_DIR, { recursive: true });

const W = 1920;
const H = 1080;
const FR = 30;
const OP = 300; // 10.00s @ 30fps

function hex(h) {
  const n = parseInt(h.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
}

function kf(t, s, e, ox = 0.25, oy = 0, ix = 0.2, iy = 1) {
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

function easeInOutLoop(tIn, tHoldEnd, tOut, vStart, vPeak) {
  return {
    a: 1,
    k: [
      kf(0, vStart, vStart),
      kf(tIn, vStart, vPeak, 0.3, 0, 0.15, 1),
      kf(tIn + 24, vPeak, vPeak),
      kf(tHoldEnd, vPeak, vStart, 0.55, 0, 0.25, 1),
      kf(tOut, vStart),
    ],
  };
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
    items.push({
      ty: 'tm',
      s: trimStartProp || staticProp(0),
      e: trimEndProp || staticProp(100),
      o: staticProp(0),
      m: 1,
    });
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

function pathStrokeLayer(ind, name, vertices, strokeW, strokeHex, trimStartProp = null, trimEndProp = null, opacity = 100, closed = false, fillHex = null) {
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
  if (strokeW > 0 && strokeHex) {
    items.push({ ty: 'st', c: staticProp(hex(strokeHex)), o: staticProp(100), w: staticProp(strokeW), lc: 2, lj: 2 });
  }
  if (trimStartProp || trimEndProp) {
    items.push({
      ty: 'tm',
      s: trimStartProp || staticProp(0),
      e: trimEndProp || staticProp(100),
      o: staticProp(0),
      m: 1,
    });
  }
  items.push({ ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) });

  return {
    ddd: 0, ind, ty: 4, nm: name, sr: 1,
    ks: {
      o: typeof opacity === 'number' ? staticProp(opacity) : opacity,
      r: staticProp(0),
      p: staticProp([0, 0, 0]),
      a: staticProp([0, 0, 0]),
      s: staticProp([100, 100, 100]),
    },
    ao: 0,
    shapes: [{ ty: 'gr', nm: 'Group', it: items }],
    ip: 0, op: OP, st: 0,
  };
}

// =========================================================================
// V13: Stock Market Candlestick Trading Chart & Moving Average Line
// =========================================================================
function buildV13Lottie() {
  const layers = [];
  let ind = 1;

  // 14 realistic bullish/bearish candlesticks trending upward
  const candles = [
    { x: 220,  top: 690, bot: 790, wTop: 650, wBot: 830, bull: true },
    { x: 335,  top: 630, bot: 720, wTop: 590, wBot: 760, bull: true },
    { x: 450,  top: 650, bot: 740, wTop: 610, wBot: 780, bull: false },
    { x: 565,  top: 570, bot: 680, wTop: 530, wBot: 715, bull: true },
    { x: 680,  top: 510, bot: 605, wTop: 470, wBot: 640, bull: true },
    { x: 795,  top: 540, bot: 630, wTop: 500, wBot: 670, bull: false },
    { x: 910,  top: 460, bot: 565, wTop: 420, wBot: 600, bull: true },
    { x: 1025, top: 410, bot: 495, wTop: 375, wBot: 530, bull: true },
    { x: 1140, top: 435, bot: 515, wTop: 400, wBot: 550, bull: false },
    { x: 1255, top: 350, bot: 455, wTop: 310, wBot: 490, bull: true },
    { x: 1370, top: 300, bot: 385, wTop: 265, wBot: 420, bull: true },
    { x: 1485, top: 325, bot: 395, wTop: 290, wBot: 430, bull: false },
    { x: 1600, top: 235, bot: 345, wTop: 195, wBot: 380, bull: true },
    { x: 1715, top: 180, bot: 270, wTop: 145, wBot: 305, bull: true },
  ];

  // Smooth glowing golden moving-average line sweeping across candles
  const maPts = candles.map((c) => [c.x, (c.top + c.bot) / 2 - 20]);
  const trimMA = {
    a: 1,
    k: [
      kf(0, [0], [0]),
      kf(24, [0], [100], 0.3, 0, 0.2, 1),
      kf(115, [100], [100]),
      kf(218, [100], [0], 0.5, 0, 0.2, 1),
      kf(276, [0]),
    ],
  };
  layers.push(pathStrokeLayer(ind++, 'MA_Line', maPts, 7, '#facc15', null, trimMA, 95));
  layers.push(pathStrokeLayer(ind++, 'MA_Glow', maPts, 20, '#f59e0b', null, trimMA, 24));

  // Candlesticks animating sequentially
  candles.forEach((c, idx) => {
    const col = c.bull ? '#10b981' : '#f43f5e';
    const bodyH = c.bot - c.top;
    const wickH = c.wBot - c.wTop;
    const tIn = 8 + idx * 6;
    const tOutStart = 215 - idx * 3;
    const sc = easeInOutLoop(tIn, tOutStart, tOutStart + 32, [100, 0, 100], [100, 100, 100]);
    layers.push(solidRectLayer(ind++, `CandleBody_${idx}`, 44, bodyH, [c.x, (c.top + c.bot) / 2], col, 8, 95, sc));
    layers.push(solidRectLayer(ind++, `CandleWick_${idx}`, 6, wickH, [c.x, (c.wTop + c.wBot) / 2], col, 3, 80, sc));
  });

  // Subtle bottom volume bars
  candles.forEach((c, idx) => {
    const vh = 45 + ((idx * 37) % 85);
    const col = c.bull ? '#059669' : '#e11d48';
    const sc = easeInOutLoop(10 + idx * 6, 220 - idx * 3, 250 - idx * 3, [100, 0, 100], [100, 100, 100]);
    layers.push(solidRectLayer(ind++, `Vol_${idx}`, 32, vh, [c.x, 965], col, 5, 35, sc, null, null, [0, vh / 2]));
  });

  // Clean trading terminal grid
  for (let y = 180; y <= 900; y += 144) {
    layers.push(pathStrokeLayer(ind++, `GridH_${y}`, [[130, y], [1790, y]], 2, '#1e293b', null, null, 75));
  }
  for (let x = 220; x <= 1720; x += 250) {
    layers.push(pathStrokeLayer(ind++, `GridV_${x}`, [[x, 120], [x, 965]], 2, '#1e293b', null, null, 45));
  }

  // Ambient emerald & slate background glow
  layers.push(ellipseLayer(ind++, 'BgGlow1', 850, [1560, 260], '#10b981', 0, null, 10));
  layers.push(ellipseLayer(ind++, 'BgGlow2', 750, [360, 820], '#0ea5e9', 0, null, 8));
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [W / 2, H / 2], '#070c18', 0, 100));

  return { v: '5.12.2', fr: FR, ip: 0, op: OP, w: W, h: H, nm: 'V13_stock_market_candlestick', ddd: 0, assets: [], layers };
}

// =========================================================================
// V14: Medical Heartbeat ECG Pulse Monitor (Seamless Continuous Trace)
// =========================================================================
function buildV14Lottie() {
  const layers = [];
  let ind = 1;

  // Classic crisp medical ECG waveform spanning left to right (3 heartbeat cycles)
  const ecgPts = [];
  const baseY = 540;
  for (let rep = 0; rep < 3; rep++) {
    const ox = 80 + rep * 580;
    ecgPts.push(
      [ox + 0,   baseY],
      [ox + 120, baseY],
      [ox + 150, baseY - 28],
      [ox + 180, baseY],
      [ox + 215, baseY],
      [ox + 235, baseY + 42],
      [ox + 265, baseY - 235], // sharp R peak!
      [ox + 295, baseY + 95],  // S dip
      [ox + 325, baseY],
      [ox + 385, baseY],
      [ox + 425, baseY - 52],  // T wave
      [ox + 470, baseY],
      [ox + 580, baseY]
    );
  }

  // Continuous sweeping Trim Paths window (start trails end by 35% -> smooth clinical monitor sweep!)
  const trimEnd = {
    a: 1,
    k: [
      kf(0, [0], [100], 0.33, 0.33, 0.67, 0.67),
      kf(240, [100], [100]),
      kf(OP, [100]),
    ],
  };
  const trimStart = {
    a: 1,
    k: [
      kf(0, [0], [0]),
      kf(60, [0], [100], 0.33, 0.33, 0.67, 0.67),
      kf(OP, [100]),
    ],
  };

  // Multi-layer neon cyan ECG line (crisp white core + cyan glow + soft outer halo)
  layers.push(pathStrokeLayer(ind++, 'ECG_Core', ecgPts, 7, '#ecfeff', trimStart, trimEnd, 100));
  layers.push(pathStrokeLayer(ind++, 'ECG_Mid',  ecgPts, 16, '#22d3ee', trimStart, trimEnd, 65));
  layers.push(pathStrokeLayer(ind++, 'ECG_Halo', ecgPts, 34, '#06b6d4', trimStart, trimEnd, 22));

  // Faint ghost baseline trace so monitor always looks active
  layers.push(pathStrokeLayer(ind++, 'ECG_Ghost', ecgPts, 3, '#155e75', null, null, 35));

  // Pulsing minimalist medical cross badge in top-left corner
  const pulseSc = {
    a: 1,
    k: [
      kf(0, [100, 100, 100], [116, 116, 100], 0.25, 0, 0.25, 1),
      kf(30, [116, 116, 100], [100, 100, 100], 0.25, 0, 0.25, 1),
      kf(100, [100, 100, 100], [116, 116, 100], 0.25, 0, 0.25, 1),
      kf(130, [116, 116, 100], [100, 100, 100], 0.25, 0, 0.25, 1),
      kf(200, [100, 100, 100], [116, 116, 100], 0.25, 0, 0.25, 1),
      kf(230, [116, 116, 100], [100, 100, 100], 0.25, 0, 0.25, 1),
      kf(OP, [100, 100, 100]),
    ],
  };
  layers.push(solidRectLayer(ind++, 'CrossV', 18, 56, [175, 165], '#22d3ee', 5, 95, pulseSc));
  layers.push(solidRectLayer(ind++, 'CrossH', 56, 18, [175, 165], '#22d3ee', 5, 95, pulseSc));
  layers.push(ellipseLayer(ind++, 'CrossRing', 110, [175, 165], null, 4, '#22d3ee', 45, null, null, null, pulseSc));

  // Fine hospital monitor grid (horizontal + vertical)
  for (let y = 90; y < H; y += 90) {
    layers.push(pathStrokeLayer(ind++, `MedGridH_${y}`, [[0, y], [W, y]], 2, '#0e3a4a', null, null, 55));
  }
  for (let x = 96; x < W; x += 96) {
    layers.push(pathStrokeLayer(ind++, `MedGridV_${x}`, [[x, 0], [x, H]], 2, '#0e3a4a', null, null, 55));
  }

  // Deep clinical dark teal background
  layers.push(ellipseLayer(ind++, 'BgGlow', 1100, [960, 540], '#0891b2', 0, null, 12));
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [W / 2, H / 2], '#04141d', 0, 100));

  return { v: '5.12.2', fr: FR, ip: 0, op: OP, w: W, h: H, nm: 'V14_medical_heartbeat_ecg_pulse', ddd: 0, assets: [], layers };
}

// =========================================================================
// V15: Futuristic AI Neural Core & Rotating HUD Rings (Dark Violet/Cyan)
// =========================================================================
function buildV15Lottie() {
  const layers = [];
  let ind = 1;

  const cx = 560; // Left-anchored AI core -> huge clean copy space on the right for tech titles!
  const cy = 540;

  const rotCW  = { a: 1, k: [kf(0, [0], [360], 0.33, 0.33, 0.67, 0.67), kf(OP, [360])] };
  const rotCCW = { a: 1, k: [kf(0, [0], [-360], 0.33, 0.33, 0.67, 0.67), kf(OP, [-360])] };
  const rotSlow = { a: 1, k: [kf(0, [0], [180], 0.4, 0, 0.6, 1), kf(150, [180], [360], 0.4, 0, 0.6, 1), kf(OP, [360])] };

  const breathe = {
    a: 1,
    k: [
      kf(0, [92, 92, 100], [112, 112, 100], 0.45, 0, 0.55, 1),
      kf(150, [112, 112, 100], [92, 92, 100], 0.45, 0, 0.55, 1),
      kf(OP, [92, 92, 100]),
    ],
  };

  // Glowing luminous AI core orb
  layers.push(ellipseLayer(ind++, 'CoreWhite', 96, [cx, cy], '#f5f3ff', 0, null, 95, null, null, null, breathe));
  layers.push(ellipseLayer(ind++, 'CoreViolet', 180, [cx, cy], '#a855f7', 0, null, 45, null, null, null, breathe));
  layers.push(ellipseLayer(ind++, 'CoreHalo', 340, [cx, cy], '#38bdf8', 0, null, 18, null, null, null, breathe));

  // Concentric segmented futuristic HUD rings (counter-rotating seamlessly!)
  const trimA = { a: 1, k: [kf(0, [25], [70], 0.45, 0, 0.55, 1), kf(150, [70], [25], 0.45, 0, 0.55, 1), kf(OP, [25])] };
  const trimB = { a: 1, k: [kf(0, [65], [30], 0.45, 0, 0.55, 1), kf(150, [30], [65], 0.45, 0, 0.55, 1), kf(OP, [65])] };

  layers.push(ellipseLayer(ind++, 'Ring1', 260, [cx, cy], null, 10, '#38bdf8', 95, null, trimA, rotCW));
  layers.push(ellipseLayer(ind++, 'Ring2', 360, [cx, cy], null, 6,  '#c084fc', 85, null, trimB, rotCCW));
  layers.push(ellipseLayer(ind++, 'Ring3', 470, [cx, cy], null, 14, '#818cf8', 65, null, trimA, rotSlow));
  layers.push(ellipseLayer(ind++, 'Ring4', 580, [cx, cy], null, 4,  '#38bdf8', 45, null, trimB, rotCCW));
  layers.push(ellipseLayer(ind++, 'Ring5', 690, [cx, cy], null, 3,  '#e879f9', 30, null, trimA, rotCW));

  // Subtle right-side horizontal data signal bars (abstract UI accent, leaves clean copy space)
  for (let i = 0; i < 4; i++) {
    const bw = [340, 480, 290, 410][i];
    const col = ['#38bdf8', '#a855f7', '#818cf8', '#22d3ee'][i];
    const barSc = {
      a: 1,
      k: [
        kf(0, [35, 100, 100], [100, 100, 100], 0.45, 0, 0.55, 1),
        kf(150, [100, 100, 100], [35, 100, 100], 0.45, 0, 0.55, 1),
        kf(OP, [35, 100, 100]),
      ],
    };
    layers.push(solidRectLayer(ind++, `HudBar_${i}`, bw, 10, [1180, 760 + i * 38], col, 5, 55, barSc, null, null, [-bw / 2, 0]));
    layers.push(solidRectLayer(ind++, `HudTrack_${i}`, 520, 10, [1440, 760 + i * 38], '#1e1b4b', 5, 70));
  }

  // Deep futuristic violet-indigo background
  layers.push(ellipseLayer(ind++, 'BgGlow1', 960, [cx, cy], '#7c3aed', 0, null, 16));
  layers.push(ellipseLayer(ind++, 'BgGlow2', 820, [1620, 240], '#0ea5e9', 0, null, 10));
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [W / 2, H / 2], '#09071a', 0, 100));

  return { v: '5.12.2', fr: FR, ip: 0, op: OP, w: W, h: H, nm: 'V15_ai_neural_loading_orb', ddd: 0, assets: [], layers };
}

// =========================================================================
// V16: Clean White 4-Step Corporate Workflow / Milestone Progress Checkmarks
// =========================================================================
function buildV16Lottie() {
  const layers = [];
  let ind = 1;

  const stepsX = [360, 760, 1160, 1560];
  const stepY = 500;

  // 4 Milestone nodes lighting up sequentially with crisp animated checkmarks!
  stepsX.forEach((sx, idx) => {
    const tHit = 25 + idx * 42;
    const tReset = 235;

    // Animated checkmark path inside each circle
    const checkPts = [[sx - 28, stepY + 2], [sx - 6, stepY + 24], [sx + 32, stepY - 22]];
    const checkTrim = {
      a: 1,
      k: [
        kf(0, [0], [0]),
        kf(tHit + 10, [0], [100], 0.25, 0, 0.15, 1),
        kf(tHit + 30, [100], [100]),
        kf(tReset, [100], [0], 0.5, 0, 0.25, 1),
        kf(268, [0]),
      ],
    };
    layers.push(pathStrokeLayer(ind++, `Check_${idx}`, checkPts, 12, '#ffffff', null, checkTrim, 100));

    // Active filled blue/emerald circle popping in
    const circleSc = easeInOutLoop(tHit, tReset, 270, [0, 0, 100], [100, 100, 100]);
    const activeCol = idx === 3 ? '#10b981' : '#2563eb';
    layers.push(ellipseLayer(ind++, `NodeActive_${idx}`, 136, [sx, stepY], activeCol, 0, null, 100, null, null, null, circleSc));

    // Soft outer halo pulse when step completes
    const haloSc = easeInOutLoop(tHit + 4, tReset - 5, 265, [85, 85, 100], [132, 132, 100]);
    layers.push(ellipseLayer(ind++, `NodeHalo_${idx}`, 144, [sx, stepY], activeCol, 0, null, 18, null, null, null, haloSc));

    // Inactive crisp outline ring
    layers.push(ellipseLayer(ind++, `NodeIdle_${idx}`, 136, [sx, stepY], '#ffffff', 8, '#cbd5e1', 100));

    // Abstract label bars below each step (no text -> works globally!)
    const barOp = easeInOutLoop(tHit + 8, tReset, 270, [35], [100]);
    layers.push(solidRectLayer(ind++, `LabelMain_${idx}`, 180, 18, [sx, stepY + 130], '#334155', 9, barOp));
    layers.push(solidRectLayer(ind++, `LabelSub_${idx}`, 120, 12, [sx, stepY + 165], '#94a3b8', 6, barOp));
  });

  // Animated connecting progress line (Step 1 -> Step 4)
  const lineTrim = {
    a: 1,
    k: [
      kf(0, [0], [0]),
      kf(30, [0], [100], 0.35, 0, 0.2, 1),
      kf(160, [100], [100]),
      kf(235, [100], [0], 0.5, 0, 0.2, 1),
      kf(275, [0]),
    ],
  };
  layers.push(pathStrokeLayer(ind++, 'ProgressActive', [[360, stepY], [1560, stepY]], 14, '#2563eb', null, lineTrim, 100));
  layers.push(pathStrokeLayer(ind++, 'ProgressTrack',  [[360, stepY], [1560, stepY]], 14, '#e2e8f0', null, null, 100));

  // Elevated crisp white card container
  layers.push(solidRectLayer(ind++, 'MainCard', 1640, 580, [960, 540], '#ffffff', 42, 100));
  layers.push(solidRectLayer(ind++, 'MainCardShadow', 1650, 590, [960, 554], '#cbd5e1', 44, 35));

  // Soft decorative circles & bright clean off-white backdrop
  layers.push(ellipseLayer(ind++, 'BgOrb1', 640, [180, 140], '#dbeafe', 0, null, 55));
  layers.push(ellipseLayer(ind++, 'BgOrb2', 620, [1780, 960], '#d1fae5', 0, null, 50));
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [W / 2, H / 2], '#f8fafc', 0, 100));

  return { v: '5.12.2', fr: FR, ip: 0, op: OP, w: W, h: H, nm: 'V16_ecommerce_delivery_progress', ddd: 0, assets: [], layers };
}

// =========================================================================
// V17: Valentine & Wedding Soft Rose-Pink Abstract Bokeh & Silk Rings Loop
// =========================================================================
function buildV17Lottie() {
  const layers = [];
  let ind = 1;

  // 14 graceful floating translucent rose-gold & pearl bokeh orbs & rings (100% seamless loop)
  const orbs = [
    { x: 240,  y: 260, d: 280, col: '#f472b6', stroke: false, op: 22, dx: 45, dy: -55 },
    { x: 1640, y: 240, d: 340, col: '#fb7185', stroke: false, op: 18, dx: -50, dy: 40 },
    { x: 340,  y: 820, d: 380, col: '#fda4af', stroke: false, op: 24, dx: 55, dy: -35 },
    { x: 1580, y: 790, d: 310, col: '#f9a8d4', stroke: false, op: 22, dx: -40, dy: -50 },
    { x: 960,  y: 540, d: 720, col: '#ffffff', stroke: false, op: 38, dx: 20, dy: -20 }, // soft center highlight
    // Delicate rose-gold glowing rings framing edges (clean center copy space!)
    { x: 260,  y: 340, d: 340, col: '#f43f5e', stroke: true,  op: 32, dx: 35, dy: 30 },
    { x: 1660, y: 720, d: 390, col: '#ec4899', stroke: true,  op: 28, dx: -35, dy: -35 },
    { x: 1540, y: 260, d: 210, col: '#e11d48', stroke: true,  op: 24, dx: -25, dy: 35 },
    { x: 380,  y: 860, d: 220, col: '#f472b6', stroke: true,  op: 30, dx: 30, dy: -30 },
    // Small sparkling light pearls
    { x: 640,  y: 200, d: 44,  col: '#ffffff', stroke: false, op: 65, dx: 25, dy: -40 },
    { x: 1280, y: 180, d: 36,  col: '#ffe4e6', stroke: false, op: 60, dx: -30, dy: 30 },
    { x: 580,  y: 890, d: 52,  col: '#ffffff', stroke: false, op: 55, dx: 35, dy: -25 },
    { x: 1320, y: 860, d: 42,  col: '#fce7f3', stroke: false, op: 65, dx: -25, dy: -35 },
    { x: 180,  y: 580, d: 58,  col: '#ffffff', stroke: false, op: 50, dx: 40, dy: -20 },
  ];

  orbs.forEach((o, idx) => {
    const posP = {
      a: 1,
      k: [
        kf(0, [o.x, o.y, 0], [o.x + o.dx, o.y + o.dy, 0], 0.45, 0, 0.55, 1),
        kf(150, [o.x + o.dx, o.y + o.dy, 0], [o.x, o.y, 0], 0.45, 0, 0.55, 1),
        kf(OP, [o.x, o.y, 0]),
      ],
    };
    const scP = {
      a: 1,
      k: [
        kf(0, [94, 94, 100], [108, 108, 100], 0.45, 0, 0.55, 1),
        kf(150, [108, 108, 100], [94, 94, 100], 0.45, 0, 0.55, 1),
        kf(OP, [94, 94, 100]),
      ],
    };
    if (o.stroke) {
      const rot = { a: 1, k: [kf(0, [0], [360], 0.33, 0.33, 0.67, 0.67), kf(OP, [360])] };
      const trimE = { a: 1, k: [kf(0, [45], [85], 0.45, 0, 0.55, 1), kf(150, [85], [45], 0.45, 0, 0.55, 1), kf(OP, [45])] };
      layers.push(ellipseLayer(ind++, `Ring_${idx}`, o.d, [o.x, o.y], null, 8, o.col, o.op, null, trimE, rot, scP, posP));
    } else {
      layers.push(ellipseLayer(ind++, `Orb_${idx}`, o.d, [o.x, o.y], o.col, 0, null, o.op, null, null, null, scP, posP));
    }
  });

  // Soft pastel blush-rose ambient backdrop
  layers.push(ellipseLayer(ind++, 'GlowLeft', 1200, [260, 260], '#fbcfe8', 0, null, 75));
  layers.push(ellipseLayer(ind++, 'GlowRight', 1250, [1660, 820], '#fecdd3', 0, null, 75));
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [W / 2, H / 2], '#fff1f5', 0, 100));

  return { v: '5.12.2', fr: FR, ip: 0, op: OP, w: W, h: H, nm: 'V17_valentine_soft_pink_bokeh_rings', ddd: 0, assets: [], layers };
}

const files = [
  ['V13_stock_market_candlestick.json', buildV13Lottie()],
  ['V14_medical_heartbeat_ecg_pulse.json', buildV14Lottie()],
  ['V15_ai_neural_loading_orb.json', buildV15Lottie()],
  ['V16_ecommerce_delivery_progress.json', buildV16Lottie()],
  ['V17_valentine_soft_pink_bokeh_rings.json', buildV17Lottie()],
];

for (const [name, data] of files) {
  const p = path.join(JSON_DIR, name);
  fs.writeFileSync(p, JSON.stringify(data));
  console.log(`Generated Lottie JSON: ${p} (${(fs.statSync(p).size / 1024).toFixed(1)} KB)`);
}
