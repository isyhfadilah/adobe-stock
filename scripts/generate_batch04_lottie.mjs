import fs from 'node:fs';
import path from 'node:path';

const JSON_DIR = path.resolve('02_production/batch_04/lottie_json');
fs.mkdirSync(JSON_DIR, { recursive: true });

const W = 1920;
const H = 1080;
const FR = 30;
const OP = 300; // 10 seconds @ 30fps

// Helper: hex to normalized RGBA [r, g, b, 1]
function hex(h) {
  const n = parseInt(h.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
}

// Helper: cubic bezier ease keyframe builder
function kf(t, s, e, ox = 0.2, oy = 0, ix = 0.2, iy = 1) {
  const k = { t, s };
  if (e !== undefined) {
    k.e = e;
    k.o = { x: Array.isArray(s) ? s.map(() => ox) : [ox], y: Array.isArray(s) ? s.map(() => oy) : [oy] };
    k.i = { x: Array.isArray(s) ? s.map(() => ix) : [ix], y: Array.isArray(s) ? s.map(() => iy) : [iy] };
  }
  return k;
}

// Smooth loopable animated property: rest -> target -> hold -> back to rest
function easeInOutLoop(tIn, tHoldEnd, tOut, vStart, vPeak) {
  return {
    a: 1,
    k: [
      kf(0, vStart, vStart),
      kf(tIn, vStart, vPeak, 0.35, 0, 0.15, 1),
      kf(tIn + 28, vPeak, vPeak),
      kf(tHoldEnd, vPeak, vStart, 0.55, 0, 0.25, 1),
      kf(tOut, vStart),
    ],
  };
}

function staticProp(v) {
  return { a: 0, k: v };
}

function solidRectLayer(ind, name, w, h, pos, colorHex, roundness = 0, opacity = 100, scaleProp = null, posProp = null, rotProp = null, anchor = [0, 0]) {
  return {
    ddd: 0,
    ind,
    ty: 4,
    nm: name,
    sr: 1,
    ks: {
      o: typeof opacity === 'number' ? staticProp(opacity) : opacity,
      r: rotProp || staticProp(0),
      p: posProp || staticProp([pos[0], pos[1], 0]),
      a: staticProp([anchor[0], anchor[1], 0]),
      s: scaleProp || staticProp([100, 100, 100]),
    },
    ao: 0,
    shapes: [
      {
        ty: 'gr',
        nm: 'Group',
        it: [
          { ty: 'rc', d: 1, s: staticProp([w, h]), p: staticProp([0, 0]), r: staticProp(roundness), nm: 'Rect' },
          { ty: 'fl', c: staticProp(hex(colorHex)), o: staticProp(100), r: 1, nm: 'Fill' },
          { ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) },
        ],
      },
    ],
    ip: 0,
    op: OP,
    st: 0,
  };
}

function ellipseLayer(ind, name, diameter, pos, colorHex, strokeW = 0, strokeHex = null, opacity = 100, trimEndProp = null, rotProp = null, scaleProp = null, posProp = null) {
  const items = [
    { ty: 'el', d: 1, s: staticProp([diameter, diameter]), p: staticProp([0, 0]), nm: 'Ellipse' },
  ];
  if (colorHex) {
    items.push({ ty: 'fl', c: staticProp(hex(colorHex)), o: staticProp(100), r: 1, nm: 'Fill' });
  }
  if (strokeW > 0 && strokeHex) {
    items.push({
      ty: 'st',
      c: staticProp(hex(strokeHex)),
      o: staticProp(100),
      w: staticProp(strokeW),
      lc: 2,
      lj: 2,
      nm: 'Stroke',
    });
  }
  if (trimEndProp) {
    items.push({
      ty: 'tm',
      s: staticProp(0),
      e: trimEndProp,
      o: staticProp(0),
      m: 1,
      nm: 'Trim Paths',
    });
  }
  items.push({ ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) });

  return {
    ddd: 0,
    ind,
    ty: 4,
    nm: name,
    sr: 1,
    ks: {
      o: typeof opacity === 'number' ? staticProp(opacity) : opacity,
      r: rotProp || staticProp(0),
      p: posProp || staticProp([pos[0], pos[1], 0]),
      a: staticProp([0, 0, 0]),
      s: scaleProp || staticProp([100, 100, 100]),
    },
    ao: 0,
    shapes: [{ ty: 'gr', nm: 'Group', it: items }],
    ip: 0,
    op: OP,
    st: 0,
  };
}

function pathStrokeLayer(ind, name, vertices, strokeW, strokeHex, trimEndProp = null, opacity = 100, closed = false, fillHex = null) {
  const items = [
    {
      ty: 'sh',
      d: 1,
      ks: staticProp({
        c: closed,
        v: vertices,
        i: vertices.map(() => [0, 0]),
        o: vertices.map(() => [0, 0]),
      }),
      nm: 'Path',
    },
  ];
  if (fillHex) {
    items.push({ ty: 'fl', c: staticProp(hex(fillHex)), o: staticProp(100), r: 1, nm: 'Fill' });
  }
  if (strokeW > 0 && strokeHex) {
    items.push({
      ty: 'st',
      c: staticProp(hex(strokeHex)),
      o: staticProp(100),
      w: staticProp(strokeW),
      lc: 2,
      lj: 2,
      nm: 'Stroke',
    });
  }
  if (trimEndProp) {
    items.push({
      ty: 'tm',
      s: staticProp(0),
      e: trimEndProp,
      o: staticProp(0),
      m: 1,
      nm: 'Trim Paths',
    });
  }
  items.push({ ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) });

  return {
    ddd: 0,
    ind,
    ty: 4,
    nm: name,
    sr: 1,
    ks: {
      o: typeof opacity === 'number' ? staticProp(opacity) : opacity,
      r: staticProp(0),
      p: staticProp([0, 0, 0]),
      a: staticProp([0, 0, 0]),
      s: staticProp([100, 100, 100]),
    },
    ao: 0,
    shapes: [{ ty: 'gr', nm: 'Group', it: items }],
    ip: 0,
    op: OP,
    st: 0,
  };
}

// =========================================================================
// LOTTIE 1: V10 — Corporate Financial Growth Bar Chart & Rising Trend Arrow
// =========================================================================
function buildV10Lottie() {
  const layers = [];
  let ind = 1;

  // Top-most layers render first in Lottie (index 0 = front, last = back)
  // 1. Floating milestone pulse dots along trend line
  const trendPts = [
    [660, 740],
    [840, 650],
    [1020, 610],
    [1200, 480],
    [1380, 390],
    [1560, 260],
  ];

  // Arrow head at the peak of trend line
  const arrowScale = easeInOutLoop(78, 228, 260, [0, 0, 100], [100, 100, 100]);
  layers.push({
    ddd: 0,
    ind: ind++,
    ty: 4,
    nm: 'ArrowHead',
    sr: 1,
    ks: {
      o: staticProp(100),
      r: staticProp(-34),
      p: staticProp([1568, 254, 0]),
      a: staticProp([0, 0, 0]),
      s: arrowScale,
    },
    ao: 0,
    shapes: [
      {
        ty: 'gr',
        nm: 'Arrow',
        it: [
          {
            ty: 'sh',
            d: 1,
            ks: staticProp({
              c: true,
              v: [[26, 0], [-20, -18], [-12, 0], [-20, 18]],
              i: [[0,0],[0,0],[0,0],[0,0]],
              o: [[0,0],[0,0],[0,0],[0,0]],
            }),
          },
          { ty: 'fl', c: staticProp(hex('#34f5c5')), o: staticProp(100), r: 1 },
          { ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) },
        ],
      },
    ],
    ip: 0,
    op: OP,
    st: 0,
  });

  // Glowing data nodes on trend curve
  trendPts.forEach(([x, y], idx) => {
    const tIn = 46 + idx * 6;
    const sc = easeInOutLoop(tIn, 225 - idx * 3, 255 - idx * 3, [0, 0, 100], [100, 100, 100]);
    layers.push(ellipseLayer(ind++, `NodeCore_${idx}`, 22, [x, y], '#ffffff', 5, '#34f5c5', 100, null, null, sc));
    const pulseSc = {
      a: 1,
      k: [
        kf(0, [0, 0, 100], [0, 0, 100]),
        kf(tIn, [0, 0, 100], [150, 150, 100], 0.25, 0, 0.2, 1),
        kf(tIn + 35, [150, 150, 100], [105, 105, 100], 0.4, 0, 0.6, 1),
        kf(160, [105, 105, 100], [140, 140, 100], 0.4, 0, 0.6, 1),
        kf(215, [140, 140, 100], [0, 0, 100], 0.4, 0, 0.6, 1),
        kf(250, [0, 0, 100]),
      ],
    };
    layers.push(ellipseLayer(ind++, `NodeHalo_${idx}`, 44, [x, y], '#34f5c5', 0, null, 28, null, null, pulseSc));
  });

  // Rising glowing trend line (Trim Paths)
  const trimTrend = {
    a: 1,
    k: [
      kf(0, [0], [0]),
      kf(40, [0], [100], 0.35, 0, 0.15, 1),
      kf(92, [100], [100]),
      kf(220, [100], [0], 0.5, 0, 0.2, 1),
      kf(262, [0]),
    ],
  };
  layers.push(pathStrokeLayer(ind++, 'TrendLineMain', trendPts, 9, '#34f5c5', trimTrend, 100));
  layers.push(pathStrokeLayer(ind++, 'TrendLineGlow', trendPts, 22, '#00d9ff', trimTrend, 22));

  // 6 Animated Rounded Vertical Growth Bars (anchored at bottom baseline y = 840)
  const barHeights = [160, 250, 310, 420, 510, 620];
  const barColors = ['#1d4ed8', '#2563eb', '#0284c7', '#0891b2', '#0d9488', '#10b981'];
  const baseY = 840;
  barHeights.forEach((bh, idx) => {
    const bx = 660 + idx * 180;
    const tIn = 12 + idx * 8;
    const sc = {
      a: 1,
      k: [
        kf(0, [100, 0, 100], [100, 0, 100]),
        kf(tIn, [100, 0, 100], [100, 100, 100], 0.25, 0, 0.12, 1),
        kf(tIn + 30, [100, 100, 100], [100, 100, 100]),
        kf(235 - idx * 4, [100, 100, 100], [100, 0, 100], 0.55, 0, 0.25, 1),
        kf(270 - idx * 4, [100, 0, 100]),
      ],
    };
    // Anchor at bottom center [0, bh/2] so scale Y grows cleanly upward from baseY!
    layers.push(solidRectLayer(ind++, `Bar_${idx}`, 92, bh, [bx, baseY], barColors[idx], 18, 92, sc, null, null, [0, bh / 2]));
  });

  // Left-side clean executive KPI card widgets (abstract bars, no text -> universal!)
  const cardScale = easeInOutLoop(10, 240, 275, [92, 92, 100], [100, 100, 100]);
  const cardOp = easeInOutLoop(10, 240, 275, [0], [100]);
  // Mini progress bars inside left KPI card
  [0, 1, 2].forEach((i) => {
    const bw = [210, 265, 175][i];
    const col = ['#34f5c5', '#38bdf8', '#818cf8'][i];
    const barSc = easeInOutLoop(26 + i * 10, 230, 262, [0, 100, 100], [100, 100, 100]);
    layers.push(solidRectLayer(ind++, `KpiBar_${i}`, bw, 16, [185, 560 + i * 54], col, 8, 95, barSc, null, null, [-bw / 2, 0]));
    layers.push(solidRectLayer(ind++, `KpiTrack_${i}`, 290, 16, [330, 560 + i * 54], '#1e293b', 8, 90, null, null, null, [0, 0]));
  });
  // Small green accent pill + icon circle on left card
  layers.push(ellipseLayer(ind++, 'KpiAccentDot', 62, [215, 440], '#10b981', 0, null, cardOp, null, null, cardScale));
  layers.push(solidRectLayer(ind++, 'KpiTitleBar1', 165, 22, [355, 424], '#e2e8f0', 11, cardOp, cardScale));
  layers.push(solidRectLayer(ind++, 'KpiTitleBar2', 110, 14, [328, 456], '#64748b', 7, cardOp, cardScale));
  layers.push(solidRectLayer(ind++, 'KpiCardBg', 370, 390, [330, 555], '#0f1d38', 28, 88, cardScale));

  // Chart horizontal subtle grid lines
  for (let g = 0; g < 5; g++) {
    const gy = 260 + g * 145;
    layers.push(pathStrokeLayer(ind++, `GridH_${g}`, [[575, gy], [1660, gy]], 2, '#334155', null, 55));
  }
  // Baseline axis
  layers.push(pathStrokeLayer(ind++, 'BaseAxis', [[575, baseY + 2], [1660, baseY + 2]], 4, '#475569', null, 85));

  // Main chart glass container card
  layers.push(solidRectLayer(ind++, 'ChartCardBg', 1160, 740, [1118, 540], '#0c1830', 32, 84));

  // Ambient soft glows in background
  layers.push(ellipseLayer(ind++, 'Glow1', 780, [1480, 260], '#0ea5e9', 0, null, 12));
  layers.push(ellipseLayer(ind++, 'Glow2', 820, [420, 820], '#10b981', 0, null, 10));

  // Deep corporate navy solid background
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [W / 2, H / 2], '#060e20', 0, 100));

  return { v: '5.12.2', fr: FR, ip: 0, op: OP, w: W, h: H, nm: 'V10_business_growth_chart', ddd: 0, assets: [], layers };
}

// =========================================================================
// LOTTIE 2: V11 — Clean White Corporate UI Analytics Rings & Progress Bars
// =========================================================================
function buildV11Lottie() {
  const layers = [];
  let ind = 1;

  // 3 Animated Donut Progress Rings (Left, Center, Right cards — super clean Apple/Stripe aesthetic)
  const rings = [
    { cx: 460, cy: 460, pct: 78, col: '#4f46e5', track: '#e0e7ff', delay: 12 },
    { cx: 960, cy: 460, pct: 92, col: '#06b6d4', track: '#cffafe', delay: 24 },
    { cx: 1460, cy: 460, pct: 64, col: '#10b981', track: '#d1fae5', delay: 36 },
  ];

  rings.forEach((rg, idx) => {
    const trimP = {
      a: 1,
      k: [
        kf(0, [0], [0]),
        kf(rg.delay, [0], [rg.pct], 0.3, 0, 0.15, 1),
        kf(rg.delay + 45, [rg.pct], [rg.pct]),
        kf(225 - idx * 6, [rg.pct], [0], 0.55, 0, 0.25, 1),
        kf(270 - idx * 6, [0]),
      ],
    };
    // Center dot pulse
    const dotSc = easeInOutLoop(rg.delay + 18, 225, 255, [0, 0, 100], [100, 100, 100]);
    layers.push(ellipseLayer(ind++, `RingCenterDot_${idx}`, 34, [rg.cx, rg.cy], rg.col, 0, null, 20, null, null, dotSc));
    // Active progress arc (rotated -90 so it starts at 12 o'clock!)
    layers.push(ellipseLayer(ind++, `RingArc_${idx}`, 210, [rg.cx, rg.cy], null, 26, rg.col, 100, trimP, staticProp(-90)));
    // Track ring
    layers.push(ellipseLayer(ind++, `RingTrack_${idx}`, 210, [rg.cx, rg.cy], null, 26, rg.track, 100));

    // Clean abstract metric bars underneath each donut
    const bar1Sc = easeInOutLoop(rg.delay + 12, 230, 262, [0, 100, 100], [100, 100, 100]);
    const bar2Sc = easeInOutLoop(rg.delay + 20, 228, 260, [0, 100, 100], [100, 100, 100]);
    const w1 = 220 * (rg.pct / 100);
    const w2 = 170 * (rg.pct / 100);
    layers.push(solidRectLayer(ind++, `SubBar1_${idx}`, w1, 14, [rg.cx - 120, 645], rg.col, 7, 90, bar1Sc, null, null, [-w1 / 2, 0]));
    layers.push(solidRectLayer(ind++, `SubTrack1_${idx}`, 240, 14, [rg.cx, 645], '#f1f5f9', 7, 100));
    layers.push(solidRectLayer(ind++, `SubBar2_${idx}`, w2, 12, [rg.cx - 120, 680], '#94a3b8', 6, 80, bar2Sc, null, null, [-w2 / 2, 0]));
    layers.push(solidRectLayer(ind++, `SubTrack2_${idx}`, 240, 12, [rg.cx, 680], '#f1f5f9', 6, 100));

    // White elevated card + soft shadow
    const cardPos = {
      a: 1,
      k: [
        kf(0, [rg.cx, 535, 0], [rg.cx, 520, 0], 0.4, 0, 0.6, 1),
        kf(150, [rg.cx, 520, 0], [rg.cx, 535, 0], 0.4, 0, 0.6, 1),
        kf(OP, [rg.cx, 535, 0]),
      ],
    };
    layers.push(solidRectLayer(ind++, `Card_${idx}`, 410, 520, [rg.cx, 528], '#ffffff', 34, 100, null, cardPos));
    layers.push(solidRectLayer(ind++, `CardShadow_${idx}`, 418, 528, [rg.cx, 540], '#cbd5e1', 36, 35, null, cardPos));
  });

  // Bottom horizontal sleek progress ticker bar across full dashboard
  const tickerSc = {
    a: 1,
    k: [
      kf(0, [0, 100, 100], [0, 100, 100]),
      kf(15, [0, 100, 100], [100, 100, 100], 0.25, 0, 0.15, 1),
      kf(225, [100, 100, 100], [0, 100, 100], 0.55, 0, 0.25, 1),
      kf(280, [0, 100, 100]),
    ],
  };
  layers.push(solidRectLayer(ind++, 'BottomProgressFill', 1240, 18, [340, 885], '#4f46e5', 9, 85, tickerSc, null, null, [-620, 0]));
  layers.push(solidRectLayer(ind++, 'BottomProgressTrack', 1240, 18, [960, 885], '#e2e8f0', 9, 100));

  // Top minimalist header pills
  layers.push(solidRectLayer(ind++, 'TopPill1', 180, 18, [345, 165], '#cbd5e1', 9, 90));
  layers.push(solidRectLayer(ind++, 'TopPill2', 110, 18, [515, 165], '#e2e8f0', 9, 90));
  layers.push(ellipseLayer(ind++, 'TopDot1', 20, [1640, 165], '#4f46e5', 0, null, 70));
  layers.push(ellipseLayer(ind++, 'TopDot2', 20, [1600, 165], '#06b6d4', 0, null, 70));
  layers.push(ellipseLayer(ind++, 'TopDot3', 20, [1560, 165], '#10b981', 0, null, 70));

  // Subtle decorative pastel circles in background corners
  layers.push(ellipseLayer(ind++, 'BgCircle1', 640, [180, 140], '#e0e7ff', 0, null, 45));
  layers.push(ellipseLayer(ind++, 'BgCircle2', 580, [1760, 940], '#cffafe', 0, null, 50));

  // Clean off-white SaaS background
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [W / 2, H / 2], '#f8fafc', 0, 100));

  return { v: '5.12.2', fr: FR, ip: 0, op: OP, w: W, h: H, nm: 'V11_clean_ui_analytics_rings', ddd: 0, assets: [], layers };
}

// =========================================================================
// LOTTIE 3: V12 — Minimalist Bauhaus / Modern Geometric Kinetic Loop
// =========================================================================
function buildV12Lottie() {
  const layers = [];
  let ind = 1;

  // Modern warm editorial palette: Cream (#f6f1e7), Terracotta (#d96b43), Deep Navy (#1b2a4a), Sage (#6d8b74), Mustard (#e3b23c)
  // Smooth 100% seamless loop (every motion returns cleanly to exact starting state at frame 300!)

  // 1. Rotating quarter-arc rings & circles (Bauhaus kinetic grid)
  const rot360 = {
    a: 1,
    k: [
      kf(0, [0], [180], 0.45, 0, 0.55, 1),
      kf(150, [180], [360], 0.45, 0, 0.55, 1),
      kf(OP, [360]),
    ],
  };
  const rotNeg360 = {
    a: 1,
    k: [
      kf(0, [0], [-180], 0.45, 0, 0.55, 1),
      kf(150, [-180], [-360], 0.45, 0, 0.55, 1),
      kf(OP, [-360]),
    ],
  };
  const trimHalf = {
    a: 1,
    k: [
      kf(0, [25], [75], 0.45, 0, 0.55, 1),
      kf(150, [75], [25], 0.45, 0, 0.55, 1),
      kf(OP, [25]),
    ],
  };

  // Left cluster (framing clean center copy space!)
  layers.push(ellipseLayer(ind++, 'LeftArcNavy', 340, [270, 320], null, 46, '#1b2a4a', 100, trimHalf, rot360));
  const slidePill1 = {
    a: 1,
    k: [
      kf(0, [260, 740, 0], [380, 740, 0], 0.45, 0, 0.55, 1),
      kf(150, [380, 740, 0], [260, 740, 0], 0.45, 0, 0.55, 1),
      kf(OP, [260, 740, 0]),
    ],
  };
  layers.push(solidRectLayer(ind++, 'LeftPillTerra', 340, 110, [260, 740], '#d96b43', 55, 100, null, slidePill1));

  const bounceDot1 = {
    a: 1,
    k: [
      kf(0, [175, 560, 0], [175, 480, 0], 0.45, 0, 0.55, 1),
      kf(150, [175, 480, 0], [175, 560, 0], 0.45, 0, 0.55, 1),
      kf(OP, [175, 560, 0]),
    ],
  };
  layers.push(ellipseLayer(ind++, 'LeftMustardDot', 110, [175, 560], '#e3b23c', 0, null, 100, null, null, null, bounceDot1));

  // Right cluster
  layers.push(ellipseLayer(ind++, 'RightArcSage', 380, [1640, 720], null, 52, '#6d8b74', 100, trimHalf, rotNeg360));
  const slidePill2 = {
    a: 1,
    k: [
      kf(0, [1640, 290, 0], [1510, 290, 0], 0.45, 0, 0.55, 1),
      kf(150, [1510, 290, 0], [1640, 290, 0], 0.45, 0, 0.55, 1),
      kf(OP, [1640, 290, 0]),
    ],
  };
  layers.push(solidRectLayer(ind++, 'RightPillNavy', 320, 100, [1640, 290], '#1b2a4a', 50, 100, null, slidePill2));

  const scaleOrb = {
    a: 1,
    k: [
      kf(0, [85, 85, 100], [118, 118, 100], 0.45, 0, 0.55, 1),
      kf(150, [118, 118, 100], [85, 85, 100], 0.45, 0, 0.55, 1),
      kf(OP, [85, 85, 100]),
    ],
  };
  layers.push(ellipseLayer(ind++, 'RightTerraCircle', 150, [1640, 720], '#d96b43', 0, null, 100, null, null, scaleOrb));

  // Top & bottom subtle accent bars & dots
  const topBarPos = {
    a: 1,
    k: [
      kf(0, [760, 130, 0], [1160, 130, 0], 0.45, 0, 0.55, 1),
      kf(150, [1160, 130, 0], [760, 130, 0], 0.45, 0, 0.55, 1),
      kf(OP, [760, 130, 0]),
    ],
  };
  layers.push(solidRectLayer(ind++, 'TopMustardBar', 260, 26, [760, 130], '#e3b23c', 13, 100, null, topBarPos));

  const botBarPos = {
    a: 1,
    k: [
      kf(0, [1160, 950, 0], [760, 950, 0], 0.45, 0, 0.55, 1),
      kf(150, [760, 950, 0], [1160, 950, 0], 0.45, 0, 0.55, 1),
      kf(OP, [1160, 950, 0]),
    ],
  };
  layers.push(solidRectLayer(ind++, 'BotSageBar', 260, 26, [1160, 950], '#6d8b74', 13, 100, null, botBarPos));

  // Subtle architectural grid lines in background (gives refined editorial Bauhaus feel)
  layers.push(pathStrokeLayer(ind++, 'GridV1', [[480, 0], [480, H]], 2, '#d6cebe', null, 65));
  layers.push(pathStrokeLayer(ind++, 'GridV2', [[1440, 0], [1440, H]], 2, '#d6cebe', null, 65));
  layers.push(pathStrokeLayer(ind++, 'GridH1', [[0, 240], [W, 240]], 2, '#d6cebe', null, 55));
  layers.push(pathStrokeLayer(ind++, 'GridH2', [[0, 840], [W, 840]], 2, '#d6cebe', null, 55));

  // Large soft sage & sand architectural background shapes
  layers.push(ellipseLayer(ind++, 'BgSoftCircle1', 520, [270, 320], '#ebe3d3', 0, null, 85));
  layers.push(ellipseLayer(ind++, 'BgSoftCircle2', 560, [1640, 720], '#ebe3d3', 0, null, 85));

  // Warm cream background
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [W / 2, H / 2], '#f6f1e7', 0, 100));

  return { v: '5.12.2', fr: FR, ip: 0, op: OP, w: W, h: H, nm: 'V12_minimalist_geometric_kinetic', ddd: 0, assets: [], layers };
}

const files = [
  ['V10_business_growth_chart.json', buildV10Lottie()],
  ['V11_clean_ui_analytics_rings.json', buildV11Lottie()],
  ['V12_minimalist_geometric_kinetic.json', buildV12Lottie()],
];

for (const [name, data] of files) {
  const p = path.join(JSON_DIR, name);
  fs.writeFileSync(p, JSON.stringify(data));
  console.log(`Generated Lottie JSON: ${p} (${(fs.statSync(p).size / 1024).toFixed(1)} KB)`);
}
