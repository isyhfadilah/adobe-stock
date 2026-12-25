import fs from 'node:fs';
import path from 'node:path';

const JSON_DIR = path.resolve('02_production/batch_09/lottie_json');
fs.mkdirSync(JSON_DIR, { recursive: true });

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

function easeInOutLoop(tIn, tHoldEnd, tOut, vStart, vPeak, inDur = 28) {
  return {
    a: 1,
    k: [
      kf(0, vStart, vStart),
      kf(tIn, vStart, vPeak, 0.28, 0, 0.14, 1),
      kf(tIn + inDur, vPeak, vPeak),
      kf(tHoldEnd, vPeak, vStart, 0.55, 0, 0.22, 1),
      kf(tOut, vStart),
    ],
  };
}

function solidRectLayer(
  ind,
  name,
  w,
  h,
  pos,
  colorHex,
  roundness = 0,
  opacity = 100,
  scaleProp = null,
  posProp = null,
  rotProp = null,
  anchor = [0, 0],
  strokeW = 0,
  strokeHex = null
) {
  const items = [
    { ty: 'rc', d: 1, s: staticProp([w, h]), p: staticProp([0, 0]), r: staticProp(roundness) },
  ];
  if (colorHex) {
    items.push({ ty: 'fl', c: staticProp(hex(colorHex)), o: staticProp(100), r: 1 });
  }
  if (strokeW > 0 && strokeHex) {
    items.push({ ty: 'st', c: staticProp(hex(strokeHex)), o: staticProp(100), w: staticProp(strokeW), lc: 2, lj: 2 });
  }
  items.push({ ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) });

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
    shapes: [{ ty: 'gr', nm: 'Group', it: items }],
    ip: 0, op: OP, st: 0,
  };
}

function ellipseLayer(
  ind,
  name,
  diameter,
  pos,
  colorHex,
  strokeW = 0,
  strokeHex = null,
  opacity = 100,
  trimStartProp = null,
  trimEndProp = null,
  rotProp = null,
  scaleProp = null,
  posProp = null
) {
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

function pathStrokeLayer(
  ind,
  name,
  vertices,
  strokeW,
  strokeHex,
  trimStartProp = null,
  trimEndProp = null,
  opacity = 100,
  closed = false,
  fillHex = null,
  inTangents = null,
  outTangents = null,
  pos = [0, 0],
  rotProp = null,
  scaleProp = null
) {
  const items = [{
    ty: 'sh', d: 1,
    ks: staticProp({
      c: closed,
      v: vertices,
      i: inTangents || vertices.map(() => [0, 0]),
      o: outTangents || vertices.map(() => [0, 0]),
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
// V30: Vertical 9:16 ESG / Green Energy Sustainability Dashboard (1080x1920)
// =========================================================================
function buildV30Lottie() {
  const W = 1080;
  const H = 1920;
  const layers = [];
  let ind = 1;

  // Safe zone layout:
  // Top clean copy space:    y = 0..330   (for localized Reels/Shorts titles & logos)
  // Upper ESG Ring Card:     y = 350..920 (height 570, center y = 635)
  // Lower Carbon/Energy Card:y = 965..1555 (height 590, center y = 1260)
  // Bottom clean copy space: y = 1580..1920 (for captions / CTA / platform UI)

  // --- Subtle ambient eco-pulse accents at card corners (non-intrusive) ---
  const gentleBreathe = {
    a: 1,
    k: [
      kf(0, [94, 94, 100], [108, 108, 100], 0.45, 0, 0.55, 1),
      kf(150, [108, 108, 100], [94, 94, 100], 0.45, 0, 0.55, 1),
      kf(OP, [94, 94, 100]),
    ],
  };

  // =====================================================================
  // CARD 1 (UPPER): Renewable Energy Mix & Multi-Ring Radial Progress
  // =====================================================================
  const ringCx = 355;
  const ringCy = 660;

  // Stylized minimalist eco-leaf icon in the center of the radial gauge
  const leafScale = easeInOutLoop(16, 226, 266, [0, 0, 100], [100, 100, 100], 26);
  const leafRot = {
    a: 1,
    k: [
      kf(0, [22], [28], 0.45, 0, 0.55, 1),
      kf(150, [28], [22], 0.45, 0, 0.55, 1),
      kf(OP, [22]),
    ],
  };
  // Leaf stem (white crisp line inside leaf)
  layers.push(
    pathStrokeLayer(
      ind++,
      'Leaf_Stem',
      [[0, -14], [0, 38]],
      5,
      '#ffffff',
      null,
      null,
      95,
      false,
      null,
      null,
      null,
      [ringCx, ringCy],
      leafRot,
      leafScale
    )
  );
  // Leaf silhouette (smooth closed Bezier teardrop)
  layers.push(
    pathStrokeLayer(
      ind++,
      'Leaf_Body',
      [[0, -40], [0, 34]],
      0,
      null,
      null,
      null,
      100,
      true,
      '#0F766E',
      [[-36, 10], [36, -12]],
      [[36, 10], [-36, -12]],
      [ringCx, ringCy],
      leafRot,
      leafScale
    )
  );
  // Soft mint circular backdrop behind leaf
  layers.push(ellipseLayer(ind++, 'Leaf_BadgeBg', 120, [ringCx, ringCy], '#ECFDF5', 0, null, 100, null, null, null, gentleBreathe));

  // Concentric radial progress rings (smoothly sweeping in & resetting seamlessly)
  const trimOuter = easeInOutLoop(10, 224, 272, [0], [78], 46);
  const trimMid   = easeInOutLoop(20, 218, 266, [0], [64], 44);
  const trimInner = easeInOutLoop(30, 212, 260, [0], [52], 42);

  // Active rings
  layers.push(ellipseLayer(ind++, 'Ring_Outer_Active', 330, [ringCx, ringCy], null, 28, '#0F766E', 100, null, trimOuter));
  layers.push(ellipseLayer(ind++, 'Ring_Mid_Active',   250, [ringCx, ringCy], null, 22, '#34D399', 100, null, trimMid));
  layers.push(ellipseLayer(ind++, 'Ring_Inner_Active', 180, [ringCx, ringCy], null, 16, '#F59E0B', 100, null, trimInner));

  // Track rings
  layers.push(ellipseLayer(ind++, 'Ring_Outer_Track', 330, [ringCx, ringCy], null, 28, '#E2F1EC', 100));
  layers.push(ellipseLayer(ind++, 'Ring_Mid_Track',   250, [ringCx, ringCy], null, 22, '#ECFDF5', 100));
  layers.push(ellipseLayer(ind++, 'Ring_Inner_Track', 180, [ringCx, ringCy], null, 16, '#FEF3C7', 100));

  // Right-side KPI metric rows inside Card 1 (3 clean language-free progress meters)
  const kpis = [
    { y: 550, col: '#0F766E', track: '#E2F1EC', fillW: 255, labelW: 165, tIn: 20 },
    { y: 660, col: '#10B981', track: '#E2F1EC', fillW: 215, labelW: 135, tIn: 32 },
    { y: 770, col: '#F59E0B', track: '#FEF3C7', fillW: 175, labelW: 150, tIn: 44 },
  ];
  kpis.forEach((k, idx) => {
    const startX = 605;
    const trackW = 290;
    const fillSc = easeInOutLoop(k.tIn, 220 - idx * 6, 266 - idx * 6, [0, 100, 100], [100, 100, 100], 34);
    const dotSc = easeInOutLoop(k.tIn - 6, 224 - idx * 6, 268 - idx * 6, [0, 0, 100], [100, 100, 100], 20);

    // Status dot + abstract title pill
    layers.push(ellipseLayer(ind++, `KPI_Dot_${idx}`, 22, [startX + 11, k.y - 24], k.col, 0, null, 100, null, null, null, dotSc));
    layers.push(solidRectLayer(ind++, `KPI_Label_${idx}`, k.labelW, 16, [startX + 36 + k.labelW / 2, k.y - 24], '#334155', 8, 80));

    // Animated fill bar anchored at left edge
    layers.push(
      solidRectLayer(
        ind++,
        `KPI_Fill_${idx}`,
        k.fillW,
        18,
        [startX, k.y + 16],
        k.col,
        9,
        100,
        fillSc,
        null,
        null,
        [-k.fillW / 2, 0]
      )
    );
    // Track bar
    layers.push(solidRectLayer(ind++, `KPI_Track_${idx}`, trackW, 18, [startX + trackW / 2, k.y + 16], k.track, 9, 100));
  });

  // Card 1 Header bar (clean abstract UI header pill + live green indicator dot)
  const livePulse = {
    a: 1,
    k: [
      kf(0, [75], [100], 0.45, 0, 0.55, 1),
      kf(75, [100], [45], 0.45, 0, 0.55, 1),
      kf(150, [45], [100], 0.45, 0, 0.55, 1),
      kf(225, [100], [45], 0.45, 0, 0.55, 1),
      kf(OP, [75]),
    ],
  };
  layers.push(ellipseLayer(ind++, 'Card1_LiveDot', 18, [915, 420], '#10B981', 0, null, livePulse));
  layers.push(ellipseLayer(ind++, 'Card1_LiveHalo', 36, [915, 420], '#34D399', 0, null, 28, null, null, null, gentleBreathe));
  layers.push(solidRectLayer(ind++, 'Card1_HeaderBar1', 260, 20, [295, 416], '#0F766E', 10, 90));
  layers.push(solidRectLayer(ind++, 'Card1_HeaderBar2', 150, 12, [240, 446], '#94A3B8', 6, 55));

  // Card 1 Container + soft shadow
  layers.push(solidRectLayer(ind++, 'Card1_Main', 900, 560, [540, 635], '#FFFFFF', 42, 100, null, null, null, [0, 0], 2, '#D1FAE5'));
  layers.push(solidRectLayer(ind++, 'Card1_Shadow', 908, 568, [540, 649], '#A7F3D0', 44, 30));

  // =====================================================================
  // CARD 2 (LOWER): Clean Energy Growth Bars & Solar Efficiency Trend Line
  // =====================================================================
  const baseLineY = 1475;
  const bars = [
    { x: 210, h: 120, col: '#6EE7B7' },
    { x: 320, h: 175, col: '#34D399' },
    { x: 430, h: 150, col: '#34D399' },
    { x: 540, h: 230, col: '#10B981' },
    { x: 650, h: 275, col: '#059669' },
    { x: 760, h: 315, col: '#0F766E' },
    { x: 870, h: 365, col: '#0F766E' },
  ];

  // Glowing solar-amber trend line & milestone dots above the rising bars
  const trendPts = bars.map((b) => [b.x, baseLineY - b.h - 38]);
  const trendTrim = easeInOutLoop(34, 214, 266, [0], [100], 54);

  // Milestone nodes popping in along the trend curve
  bars.forEach((b, idx) => {
    const ny = baseLineY - b.h - 38;
    const tNode = 42 + idx * 8;
    const nodeSc = easeInOutLoop(tNode, 218 - idx * 3, 256 - idx * 3, [0, 0, 100], [100, 100, 100], 18);
    layers.push(ellipseLayer(ind++, `TrendNodeCore_${idx}`, 14, [b.x, ny], '#FFFFFF', 0, null, 100, null, null, null, nodeSc));
    layers.push(ellipseLayer(ind++, `TrendNodeRing_${idx}`, 28, [b.x, ny], '#F59E0B', 0, null, 100, null, null, null, nodeSc));
  });

  layers.push(pathStrokeLayer(ind++, 'TrendLine_Core', trendPts, 8, '#F59E0B', null, trendTrim, 100));
  layers.push(pathStrokeLayer(ind++, 'TrendLine_Glow', trendPts, 22, '#FBBF24', null, trendTrim, 28));

  // 7 Staggered vertical clean-energy bars anchored at bottom baseline
  bars.forEach((b, idx) => {
    const tIn = 14 + idx * 8;
    const tOutStart = 216 - idx * 4;
    const barSc = easeInOutLoop(tIn, tOutStart, tOutStart + 36, [100, 0, 100], [100, 100, 100], 26);
    layers.push(
      solidRectLayer(
        ind++,
        `EnergyBar_${idx}`,
        56,
        b.h,
        [b.x, baseLineY],
        b.col,
        16,
        96,
        barSc,
        null,
        null,
        [0, b.h / 2]
      )
    );
  });

  // Clean horizontal chart gridlines
  for (let i = 0; i < 4; i++) {
    const gy = baseLineY - i * 105;
    layers.push(pathStrokeLayer(ind++, `ChartGrid_${i}`, [[160, gy], [920, gy]], 2, '#E2ECE7', null, null, 90));
  }

  // Card 2 Header: Stylized rotating solar icon + abstract header pills
  const sunCx = 195;
  const sunCy = 1035;
  const sunRot = { a: 1, k: [kf(0, [0], [180], 0.33, 0.33, 0.67, 0.67), kf(OP, [180])] };
  // 4 crossed ray bars (forming 8 clean rays)
  for (let r = 0; r < 4; r++) {
    const angle = r * 45;
    const rayRot = { a: 1, k: [kf(0, [angle], [angle + 180], 0.33, 0.33, 0.67, 0.67), kf(OP, [angle + 180])] };
    layers.push(solidRectLayer(ind++, `SunRay_${r}`, 6, 48, [sunCx, sunCy], '#F59E0B', 3, 85, null, null, rayRot));
  }
  layers.push(ellipseLayer(ind++, 'SunCore', 24, [sunCx, sunCy], '#F59E0B', 4, '#FFFFFF', 100, null, null, sunRot));
  layers.push(solidRectLayer(ind++, 'Card2_HeaderBar1', 230, 20, [360, 1026], '#0F766E', 10, 90));
  layers.push(solidRectLayer(ind++, 'Card2_HeaderBar2', 140, 12, [315, 1054], '#94A3B8', 6, 55));

  // Small upward eco-trend pill badge on top-right of Card 2
  const badgeSc = easeInOutLoop(26, 224, 264, [80, 80, 100], [100, 100, 100], 24);
  layers.push(
    pathStrokeLayer(
      ind++,
      'BadgeArrow',
      [[865, 1043], [882, 1026], [899, 1043]],
      5,
      '#0F766E',
      null,
      null,
      100,
      false,
      null,
      null,
      null,
      [0, 0],
      null,
      null
    )
  );
  layers.push(solidRectLayer(ind++, 'Card2_BadgeBg', 96, 44, [882, 1035], '#D1FAE5', 22, 100, badgeSc));

  // Card 2 Container + soft shadow
  layers.push(solidRectLayer(ind++, 'Card2_Main', 900, 590, [540, 1260], '#FFFFFF', 42, 100, null, null, null, [0, 0], 2, '#D1FAE5'));
  layers.push(solidRectLayer(ind++, 'Card2_Shadow', 908, 598, [540, 1274], '#A7F3D0', 44, 30));

  // =====================================================================
  // AMBIENT CLEAN BACKGROUND (Alabaster with soft drifting mint/solar orbs)
  // =====================================================================
  const orb1Pos = {
    a: 1,
    k: [
      kf(0, [140, 240, 0], [190, 280, 0], 0.45, 0, 0.55, 1),
      kf(150, [190, 280, 0], [140, 240, 0], 0.45, 0, 0.55, 1),
      kf(OP, [140, 240, 0]),
    ],
  };
  const orb2Pos = {
    a: 1,
    k: [
      kf(0, [960, 1690, 0], [900, 1640, 0], 0.45, 0, 0.55, 1),
      kf(150, [900, 1640, 0], [960, 1690, 0], 0.45, 0, 0.55, 1),
      kf(OP, [960, 1690, 0]),
    ],
  };
  layers.push(ellipseLayer(ind++, 'BgOrb_MintTop', 620, [140, 240], '#D1FAE5', 0, null, 55, null, null, null, null, orb1Pos));
  layers.push(ellipseLayer(ind++, 'BgOrb_SolarBot', 580, [960, 1690], '#FEF3C7', 0, null, 55, null, null, null, null, orb2Pos));
  layers.push(ellipseLayer(ind++, 'BgOrb_SageMid', 720, [980, 920], '#E6F7F0', 0, null, 50));

  // Crisp Alabaster White Canvas
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [W / 2, H / 2], '#F5FBF7', 0, 100));

  return {
    v: '5.12.2',
    fr: FR,
    ip: 0,
    op: OP,
    w: W,
    h: H,
    nm: 'V30_esg_green_energy_dashboard_vertical',
    ddd: 0,
    assets: [],
    layers,
  };
}

// =========================================================================
// V32: Vertical 9:16 Mindfulness Breathing Guide & Zen Lotus Loop (1080x1920)
// =========================================================================
function buildV32Lottie() {
  const W = 1080;
  const H = 1920;
  const cx = W / 2;
  const cy = H / 2;
  const layers = [];
  let ind = 1;

  // Breathing cadence over 300 frames (10.00s seamless loop):
  // 0..120   (4.0s): Smooth Inhale (expand)
  // 120..165 (1.5s): Serene Hold at peak
  // 165..285 (4.0s): Grounding Exhale (contract)
  // 285..300 (0.5s): Stillness rest -> seamless wrap to 0
  function breathProp(vRest, vPeak, delay = 0) {
    const t0 = delay;
    const t1 = 120 + delay;
    const t2 = 165;
    const t3 = 285;
    return {
      a: 1,
      k: [
        kf(0, vRest, vRest),
        ...(t0 > 0 ? [kf(t0, vRest, vPeak, 0.42, 0, 0.25, 1)] : [kf(0, vRest, vPeak, 0.42, 0, 0.25, 1)]),
        kf(t1, vPeak, vPeak),
        kf(t2, vPeak, vRest, 0.45, 0, 0.3, 1),
        kf(t3, vRest, vRest),
        kf(OP, vRest),
      ].filter((k, idx, arr) => idx === 0 || k.t !== arr[idx - 1].t),
    };
  }

  // 1. Serene center warm-cream core & breathing inner ring
  const coreSc = breathProp([72, 72, 100], [108, 108, 100], 0);
  const innerRingSc = breathProp([64, 64, 100], [112, 112, 100], 4);
  layers.push(ellipseLayer(ind++, 'ZenCoreDot', 26, [cx, cy], '#FFFDF9', 0, null, 95, null, null, null, coreSc));
  layers.push(ellipseLayer(ind++, 'ZenInnerRing', 132, [cx, cy], null, 4, '#FFFDF9', 82, null, null, null, innerRingSc));
  layers.push(ellipseLayer(ind++, 'ZenCenterDisc', 228, [cx, cy], '#C97B63', 0, null, 88, null, null, null, coreSc));

  // 2. Six-petal organic blooming meditation lotus (rotating & expanding gently on inhale)
  const petalCount = 6;
  for (let i = 0; i < petalCount; i++) {
    const baseAngle = i * (360 / petalCount);
    const rad = (baseAngle * Math.PI) / 180;
    const restOffset = 22;
    const peakOffset = 108;

    const pRest = [cx + Math.cos(rad) * restOffset, cy + Math.sin(rad) * restOffset, 0];
    const pPeak = [cx + Math.cos(rad + 0.35) * peakOffset, cy + Math.sin(rad + 0.35) * peakOffset, 0];

    const posP = breathProp(pRest, pPeak, 0);
    const scP = breathProp([68, 68, 100], [106, 106, 100], 0);
    const col = i % 2 === 0 ? '#C97B63' : '#7F9A88';
    layers.push(ellipseLayer(ind++, `LotusPetal_${i}`, 290, [cx, cy], col, 0, null, 22, null, null, null, scP, posP));
  }

  // 3. Soft concentric frosted breathing aura rings
  const midAuraSc = breathProp([62, 62, 100], [108, 108, 100], 6);
  const outerAuraSc = breathProp([58, 58, 100], [112, 112, 100], 10);
  layers.push(ellipseLayer(ind++, 'AuraMid', 430, [cx, cy], '#C97B63', 0, null, 14, null, null, null, midAuraSc));
  layers.push(ellipseLayer(ind++, 'AuraOuter', 575, [cx, cy], '#7F9A88', 0, null, 12, null, null, null, outerAuraSc));

  // 4. Sage Breathing Progress Arc (sweeps 0 -> 100% on inhale, holds, recedes on exhale)
  const breathTrim = breathProp([0], [100], 0);
  layers.push(ellipseLayer(ind++, 'BreathArc_Active', 660, [cx, cy], null, 10, '#7F9A88', 92, null, breathTrim));
  layers.push(ellipseLayer(ind++, 'BreathArc_Track', 660, [cx, cy], null, 10, '#E6DDD0', 90));

  // 5. Delicate outer botanical orbit ring + 2 gently revolving serene beads (seamless 360 deg!)
  const orbitR = 382;
  for (let b = 0; b < 2; b++) {
    const startAng = b * Math.PI;
    // Build smooth 12-keyframe circular orbit for exact seamless 360 rotation
    const steps = 12;
    const keys = [];
    for (let s = 0; s <= steps; s++) {
      const t = Math.round((s / steps) * OP);
      const ang = startAng + (s / steps) * Math.PI * 2;
      const nextAng = startAng + ((s + 1) / steps) * Math.PI * 2;
      const curPos = [cx + Math.cos(ang) * orbitR, cy + Math.sin(ang) * orbitR, 0];
      const nxtPos = [cx + Math.cos(nextAng) * orbitR, cy + Math.sin(nextAng) * orbitR, 0];
      if (s < steps) {
        keys.push(kf(t, curPos, nxtPos, 0.33, 0.33, 0.67, 0.67));
      } else {
        keys.push(kf(OP, curPos));
      }
    }
    layers.push(
      ellipseLayer(
        ind++,
        `OrbitBead_${b}`,
        18,
        [cx, cy],
        b === 0 ? '#C97B63' : '#7F9A88',
        0,
        null,
        85,
        null,
        null,
        null,
        null,
        { a: 1, k: keys }
      )
    );
  }
  layers.push(ellipseLayer(ind++, 'OuterOrbitHairline', orbitR * 2, [cx, cy], null, 3, '#D8CFC2', 85));

  // 6. Minimalist Zen Balance Accents (top & bottom of safe center zone; leaves huge copy space!)
  const dotOp = breathProp([45], [95], 0);
  layers.push(ellipseLayer(ind++, 'TopDot_L', 10, [cx - 34, 435], '#7F9A88', 0, null, dotOp));
  layers.push(ellipseLayer(ind++, 'TopDot_C', 14, [cx, 435], '#C97B63', 0, null, dotOp));
  layers.push(ellipseLayer(ind++, 'TopDot_R', 10, [cx + 34, 435], '#7F9A88', 0, null, dotOp));

  // Bottom minimalist center-out breathing rhythm pill
  const barSc = breathProp([18, 100, 100], [100, 100, 100], 0);
  layers.push(solidRectLayer(ind++, 'RhythmBar_Fill', 320, 12, [cx, 1485], '#C97B63', 6, 90, barSc));
  layers.push(solidRectLayer(ind++, 'RhythmBar_Track', 320, 12, [cx, 1485], '#E5DACB', 6, 90));

  // 7. Soft Warm Linen / Oat Organic Backdrop with gentle drifting ambient orbs
  const orb1Pos = {
    a: 1,
    k: [
      kf(0, [160, 290, 0], [210, 330, 0], 0.45, 0, 0.55, 1),
      kf(150, [210, 330, 0], [160, 290, 0], 0.45, 0, 0.55, 1),
      kf(OP, [160, 290, 0]),
    ],
  };
  const orb2Pos = {
    a: 1,
    k: [
      kf(0, [930, 1650, 0], [875, 1605, 0], 0.45, 0, 0.55, 1),
      kf(150, [875, 1605, 0], [930, 1650, 0], 0.45, 0, 0.55, 1),
      kf(OP, [930, 1650, 0]),
    ],
  };
  layers.push(ellipseLayer(ind++, 'BgOrb_Blush', 660, [160, 290], '#F2DFD3', 0, null, 65, null, null, null, null, orb1Pos));
  layers.push(ellipseLayer(ind++, 'BgOrb_Sage', 640, [930, 1650], '#DFE9E2', 0, null, 65, null, null, null, null, orb2Pos));
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [cx, cy], '#F7F1E8', 0, 100));

  return {
    v: '5.12.2',
    fr: FR,
    ip: 0,
    op: OP,
    w: W,
    h: H,
    nm: 'V32_mindfulness_breathing_zen_vertical',
    ddd: 0,
    assets: [],
    layers,
  };
}

// =========================================================================
// V33: Cybersecurity Shield & Tactical Radar Threat Scan HUD (1920x1080)
// =========================================================================
function buildV33Lottie() {
  const W = 1920;
  const H = 1080;
  // Left-anchored radar hub -> ~48% clean dark copy space on right for B2B titles!
  const cx = 620;
  const cy = 540;
  const layers = [];
  let ind = 1;

  // 1. Center Geometric Security Shield + Animated Verified Checkmark
  const shieldBreathe = {
    a: 1,
    k: [
      kf(0, [97, 97, 100], [104, 104, 100], 0.45, 0, 0.55, 1),
      kf(150, [104, 104, 100], [97, 97, 100], 0.45, 0, 0.55, 1),
      kf(OP, [97, 97, 100]),
    ],
  };

  // Crisp animated checkmark inside shield
  const checkTrim = easeInOutLoop(18, 232, 274, [0], [100], 26);
  layers.push(
    pathStrokeLayer(
      ind++,
      'Shield_Check',
      [[-32, 2], [-8, 26], [36, -24]],
      11,
      '#ECFDF5',
      null,
      checkTrim,
      100,
      false,
      null,
      null,
      null,
      [cx, cy],
      null,
      shieldBreathe
    )
  );

  // Symmetrical modern geometric shield silhouette (closed Bezier path centered at 0,0)
  const shieldV = [
    [0, -96],     // top center peak
    [78, -68],    // top right shoulder
    [74, 8],      // mid right curve
    [0, 98],      // bottom apex
    [-74, 8],     // mid left curve
    [-78, -68],   // top left shoulder
  ];
  const shieldI = [
    [0, 0],
    [0, 0],
    [4, -30],
    [38, -18],
    [0, 38],
    [0, 0],
  ];
  const shieldO = [
    [0, 0],
    [0, 30],
    [-4, 38],
    [-38, -18],
    [-4, -30],
    [0, 0],
  ];

  // Crisp shield stroke + dark emerald core fill + outer soft neon halo
  layers.push(
    pathStrokeLayer(
      ind++,
      'Shield_Core',
      shieldV,
      7,
      '#00E5A0',
      null,
      null,
      100,
      true,
      '#064E3B',
      shieldI,
      shieldO,
      [cx, cy],
      null,
      shieldBreathe
    )
  );
  layers.push(
    pathStrokeLayer(
      ind++,
      'Shield_Halo',
      shieldV,
      20,
      '#10B981',
      null,
      null,
      24,
      true,
      null,
      shieldI,
      shieldO,
      [cx, cy],
      null,
      shieldBreathe
    )
  );

  // 2. Expanding Security Verification Pulse Waves (3 seamless pulses over 300 frames)
  for (let p = 0; p < 3; p++) {
    const t0 = p * 100;
    const sc = {
      a: 1,
      k: [
        kf(t0, [34, 34, 100], [105, 105, 100], 0.2, 0, 0.3, 1),
        kf(t0 + 88, [105, 105, 100]),
      ],
    };
    const op = {
      a: 1,
      k: [
        kf(t0, [55], [0], 0.2, 0, 0.45, 1),
        kf(t0 + 88, [0]),
      ],
    };
    const wave = ellipseLayer(ind++, `SecPulse_${p}`, 720, [cx, cy], null, 4, '#00E5A0', op, null, null, null, sc);
    wave.ip = t0;
    wave.op = t0 + 90;
    layers.push(wave);
  }

  // 3. Three Tactical Radar Target Blips that light up as the 360 deg sweep passes!
  // Sweep rotates clockwise from 12 o'clock (0 deg at f=0 -> 360 deg at f=300)
  const blips = [
    { deg: 52,  r: 235, col: '#F59E0B', tHit: Math.round((52 / 360) * OP) },
    { deg: 148, r: 310, col: '#00E5A0', tHit: Math.round((148 / 360) * OP) },
    { deg: 264, r: 215, col: '#F59E0B', tHit: Math.round((264 / 360) * OP) },
  ];
  blips.forEach((b, idx) => {
    const rad = (b.deg * Math.PI) / 180;
    const bx = cx + Math.sin(rad) * b.r;
    const by = cy - Math.cos(rad) * b.r;
    const t0 = b.tHit;
    const tEnd = Math.min(OP, t0 + 55);

    const blipOp = {
      a: 1,
      k: [
        kf(0, [18], [18]),
        kf(t0, [18], [100], 0.15, 0, 0.2, 1),
        kf(t0 + 8, [100], [18], 0.35, 0, 0.5, 1),
        kf(tEnd, [18], [18]),
        kf(OP, [18]),
      ],
    };
    const ringSc = {
      a: 1,
      k: [
        kf(0, [50, 50, 100], [50, 50, 100]),
        kf(t0, [50, 50, 100], [220, 220, 100], 0.2, 0, 0.3, 1),
        kf(tEnd, [220, 220, 100], [50, 50, 100]),
        kf(OP, [50, 50, 100]),
      ],
    };
    const ringOp = {
      a: 1,
      k: [
        kf(0, [0], [0]),
        kf(t0, [80], [0], 0.2, 0, 0.45, 1),
        kf(tEnd, [0], [0]),
        kf(OP, [0]),
      ],
    };
    layers.push(ellipseLayer(ind++, `BlipCore_${idx}`, 16, [bx, by], b.col, 0, null, blipOp));
    layers.push(ellipseLayer(ind++, `BlipRing_${idx}`, 32, [bx, by], null, 3, b.col, ringOp, null, null, null, ringSc));
  });

  // 4. Smooth 360-Degree Rotating Tactical Radar Sweep Arm + Trailing Glow Arcs (Seamless!)
  const rot360 = {
    a: 1,
    k: [
      kf(0, [0], [360], 0.33, 0.33, 0.67, 0.67),
      kf(OP, [360]),
    ],
  };
  const rotCCW = {
    a: 1,
    k: [
      kf(0, [0], [-360], 0.33, 0.33, 0.67, 0.67),
      kf(OP, [-360]),
    ],
  };

  // Crisp leading sweep needle from center (0,0) to top (0,-370)
  layers.push(
    pathStrokeLayer(
      ind++,
      'Radar_SweepLine',
      [[0, 0], [0, -370]],
      4,
      '#00E5A0',
      null,
      null,
      90,
      false,
      null,
      null,
      null,
      [cx, cy],
      rot360
    )
  );
  // Trailing luminous radar cone arcs (4 concentric trailing strokes creating a sleek radar trail!)
  const trailRings = [
    { d: 720, sw: 36, op: 14, end: 14 },
    { d: 570, sw: 48, op: 12, end: 16 },
    { d: 420, sw: 52, op: 11, end: 18 },
    { d: 280, sw: 42, op: 10, end: 20 },
  ];
  trailRings.forEach((tr, idx) => {
    // Offset rotation by -end*3.6 deg so the arc trails BEHIND the leading sweep needle!
    const offsetDeg = -(tr.end * 3.6);
    const trailRot = {
      a: 1,
      k: [
        kf(0, [offsetDeg], [offsetDeg + 360], 0.33, 0.33, 0.67, 0.67),
        kf(OP, [offsetDeg + 360]),
      ],
    };
    layers.push(
      ellipseLayer(
        ind++,
        `RadarTrail_${idx}`,
        tr.d,
        [cx, cy],
        null,
        tr.sw,
        '#10B981',
        tr.op,
        staticProp(0),
        staticProp(tr.end),
        trailRot
      )
    );
  });

  // Counter-rotating segmented outer cyber HUD ring
  layers.push(
    ellipseLayer(
      ind++,
      'HudOuterSeg1',
      790,
      [cx, cy],
      null,
      4,
      '#14B8A6',
      45,
      staticProp(0),
      staticProp(28),
      rotCCW
    )
  );
  layers.push(
    ellipseLayer(
      ind++,
      'HudOuterSeg2',
      790,
      [cx, cy],
      null,
      4,
      '#14B8A6',
      45,
      staticProp(50),
      staticProp(78),
      rotCCW
    )
  );

  // 5. Static Concentric Tactical Radar Grid Circles & Crosshairs
  [740, 580, 420, 260].forEach((d, idx) => {
    layers.push(ellipseLayer(ind++, `RadarGrid_${idx}`, d, [cx, cy], null, 2, '#134E4A', idx === 0 ? 75 : 55));
  });
  layers.push(pathStrokeLayer(ind++, 'RadarAxisH', [[cx - 390, cy], [cx + 390, cy]], 2, '#0F3F3C', null, null, 55));
  layers.push(pathStrokeLayer(ind++, 'RadarAxisV', [[cx, cy - 390], [cx, cy + 390]], 2, '#0F3F3C', null, null, 55));

  // 6. Bottom-Right Abstract Security Telemetry Bars (keeps upper-right copy space wide open!)
  const telBars = [
    { y: 745, w: 460, col: '#00E5A0', tIn: 16 },
    { y: 795, w: 380, col: '#14B8A6', tIn: 30 },
    { y: 845, w: 510, col: '#10B981', tIn: 44 },
  ];
  telBars.forEach((tb, idx) => {
    const startX = 1185;
    const trackW = 560;
    const sc = easeInOutLoop(tb.tIn, 224 - idx * 6, 268 - idx * 6, [12, 100, 100], [100, 100, 100], 34);
    layers.push(ellipseLayer(ind++, `TelDot_${idx}`, 14, [startX - 28, tb.y], tb.col, 0, null, 90));
    layers.push(
      solidRectLayer(
        ind++,
        `TelFill_${idx}`,
        tb.w,
        12,
        [startX, tb.y],
        tb.col,
        6,
        82,
        sc,
        null,
        null,
        [-tb.w / 2, 0]
      )
    );
    layers.push(solidRectLayer(ind++, `TelTrack_${idx}`, trackW, 12, [startX + trackW / 2, tb.y], '#0F2E2E', 6, 85));
  });

  // Subtle background tactical gridlines
  for (let y = 135; y < H; y += 135) {
    layers.push(pathStrokeLayer(ind++, `BgGridH_${y}`, [[0, y], [W, y]], 1.5, '#0D262B', null, null, 45));
  }
  for (let x = 160; x < W; x += 160) {
    layers.push(pathStrokeLayer(ind++, `BgGridV_${x}`, [[x, 0], [x, H]], 1.5, '#0D262B', null, null, 45));
  }

  // Deep Charcoal-Pine Tactical Backdrop with subtle emerald radar glow
  layers.push(ellipseLayer(ind++, 'BgGlow_Center', 960, [cx, cy], '#059669', 0, null, 14));
  layers.push(ellipseLayer(ind++, 'BgGlow_Right', 720, [1620, 820], '#0D9488', 0, null, 8));
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [W / 2, H / 2], '#061114', 0, 100));

  return {
    v: '5.12.2',
    fr: FR,
    ip: 0,
    op: OP,
    w: W,
    h: H,
    nm: 'V33_cybersecurity_shield_radar',
    ddd: 0,
    assets: [],
    layers,
  };
}

// =========================================================================
// V34: Minimalist Broadcast-Grade 10-Second Countdown Timer (1920x1080)
// =========================================================================
function buildV34Lottie() {
  const W = 1920;
  const H = 1080;
  const cx = W / 2;
  const cy = H / 2;
  const layers = [];
  let ind = 1;

  // Helper: build crisp, font-independent geometric vector shapes for digits 0-9
  // Local coordinate space: centered at (0,0), width ~76, height ~144, strokeW = 16
  function addDigitLayers(digit, dx, dy, ipFrame, opFrame, tag) {
    const sw = 16;
    const col = '#FFFFFF';

    // Crisp pop-in + steady hold + smooth fade-out within the 30-frame second slot
    const scProp = {
      a: 1,
      k: [
        kf(ipFrame, [84, 84, 100], [100, 100, 100], 0.2, 0, 0.15, 1),
        kf(ipFrame + 7, [100, 100, 100], [100, 100, 100]),
        kf(opFrame - 4, [100, 100, 100], [94, 94, 100], 0.4, 0, 0.6, 1),
        kf(opFrame, [94, 94, 100]),
      ],
    };
    const opProp = {
      a: 1,
      k: [
        kf(ipFrame, [0], [100], 0.25, 0, 0.2, 1),
        kf(ipFrame + 5, [100], [100]),
        kf(opFrame - 4, [100], [0], 0.4, 0, 0.6, 1),
        kf(opFrame, [0]),
      ],
    };

    const makeShapeLayer = (name, shapeItems) => ({
      ddd: 0,
      ind: ind++,
      ty: 4,
      nm: name,
      sr: 1,
      ks: {
        o: opProp,
        r: staticProp(0),
        p: staticProp([dx, dy, 0]),
        a: staticProp([0, 0, 0]),
        s: scProp,
      },
      ao: 0,
      shapes: [{
        ty: 'gr',
        nm: 'Group',
        it: [
          ...shapeItems,
          { ty: 'st', c: staticProp(hex(col)), o: staticProp(100), w: staticProp(sw), lc: 2, lj: 2 },
          { ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) },
        ],
      }],
      ip: ipFrame,
      op: opFrame,
      st: 0,
    });

    const bez = (v, i, o, c = false) => ({
      ty: 'sh',
      d: 1,
      ks: staticProp({ c, v, i, o }),
    });

    const poly = (pts) => bez(pts, pts.map(() => [0, 0]), pts.map(() => [0, 0]), false);

    switch (digit) {
      case 0:
        layers.push(makeShapeLayer(`${tag}_0`, [
          { ty: 'rc', d: 1, s: staticProp([78, 144]), p: staticProp([0, 0]), r: staticProp(39) },
        ]));
        break;
      case 1:
        layers.push(makeShapeLayer(`${tag}_1`, [
          poly([[-20, -44], [8, -72], [8, 72]]),
        ]));
        layers.push(makeShapeLayer(`${tag}_1b`, [
          poly([[-22, 72], [32, 72]]),
        ]));
        break;
      case 2:
        layers.push(makeShapeLayer(`${tag}_2`, [
          bez(
            [[-34, -38], [2, -72], [36, -34], [-36, 72], [38, 72]],
            [[0, 0], [-22, 0], [0, -22], [12, -16], [0, 0]],
            [[4, -22], [22, 0], [0, 26], [0, 0], [0, 0]],
            false
          ),
        ]));
        break;
      case 3:
        layers.push(makeShapeLayer(`${tag}_3`, [
          bez(
            [[-32, -46], [2, -72], [34, -36], [-4, -4], [38, 34], [0, 72], [-34, 46]],
            [[0, 0], [-20, 0], [0, -20], [22, 0], [0, -22], [22, 0], [0, 0]],
            [[8, -16], [20, 0], [0, 18], [24, 0], [0, 22], [-20, 0], [0, 0]],
            false
          ),
        ]));
        break;
      case 4:
        layers.push(makeShapeLayer(`${tag}_4`, [
          poly([[18, 72], [18, -72], [-38, 22], [40, 22]]),
        ]));
        break;
      case 5:
        layers.push(makeShapeLayer(`${tag}_5`, [
          bez(
            [[32, -72], [-32, -72], [-34, -8], [4, -14], [36, 28], [0, 72], [-34, 48]],
            [[0, 0], [0, 0], [0, 0], [-18, -2], [0, -24], [22, 0], [0, 0]],
            [[0, 0], [0, 0], [10, -8], [20, 0], [0, 26], [-20, 0], [0, 0]],
            false
          ),
        ]));
        break;
      case 6:
        layers.push(makeShapeLayer(`${tag}_6`, [
          bez(
            [[28, -56], [-2, -72], [-38, 18], [0, 72], [38, 26], [2, -14], [-36, 20]],
            [[0, 0], [18, 0], [0, -48], [-22, 0], [0, 26], [22, 0], [4, -18]],
            [[-10, -12], [-26, 0], [0, 32], [24, 0], [0, -24], [-22, 0], [0, 0]],
            false
          ),
        ]));
        break;
      case 7:
        layers.push(makeShapeLayer(`${tag}_7`, [
          poly([[-38, -72], [38, -72], [-10, 72]]),
        ]));
        break;
      case 8:
        layers.push(makeShapeLayer(`${tag}_8t`, [
          { ty: 'el', d: 1, s: staticProp([66, 66]), p: staticProp([0, -39]) },
        ]));
        layers.push(makeShapeLayer(`${tag}_8b`, [
          { ty: 'el', d: 1, s: staticProp([78, 78]), p: staticProp([0, 33]) },
        ]));
        break;
      case 9:
        layers.push(makeShapeLayer(`${tag}_9`, [
          bez(
            [[-28, 56], [2, 72], [38, -18], [0, -72], [-38, -26], [-2, 14], [36, -20]],
            [[0, 0], [-18, 0], [0, 48], [22, 0], [0, -26], [-22, 0], [-4, 18]],
            [[10, 12], [26, 0], [0, -32], [-24, 0], [0, 24], [22, 0], [0, 0]],
            false
          ),
        ]));
        break;
    }
  }

  // 1. Add countdown numerals: 10 down to 01 (each lasts exactly 30 frames = 1.00s)
  for (let s = 0; s < 10; s++) {
    const val = 10 - s;
    const tens = Math.floor(val / 10);
    const ones = val % 10;
    const ipF = s * 30;
    const opF = (s + 1) * 30;
    addDigitLayers(tens, cx - 56, cy, ipF, opF, `Num_${val}_T`);
    addDigitLayers(ones, cx + 56, cy, ipF, opF, `Num_${val}_O`);
  }

  // 2. Per-second expanding pulse ring (10 beats, one at each second boundary)
  for (let s = 0; s < 10; s++) {
    const t0 = s * 30;
    const pulseSc = {
      a: 1,
      k: [
        kf(t0, [100, 100, 100], [118, 118, 100], 0.15, 0, 0.2, 1),
        kf(t0 + 24, [118, 118, 100]),
      ],
    };
    const pulseOp = {
      a: 1,
      k: [
        kf(t0, [42], [0], 0.2, 0, 0.4, 1),
        kf(t0 + 24, [0]),
      ],
    };
    const ring = ellipseLayer(ind++, `PulseRing_${s}`, 560, [cx, cy], null, 6, '#60A5FA', pulseOp, null, null, null, pulseSc);
    ring.ip = t0;
    ring.op = t0 + 26;
    layers.push(ring);
  }

  // 3. Per-second crisp inner sweep ring (resets cleanly every 30 frames)
  for (let s = 0; s < 10; s++) {
    const t0 = s * 30;
    const t1 = (s + 1) * 30;
    const subTrim = {
      a: 1,
      k: [
        kf(t0, [100], [0], 0.35, 0.1, 0.65, 0.9),
        kf(t1, [0]),
      ],
    };
    const subRing = ellipseLayer(ind++, `SubSweep_${s}`, 488, [cx, cy], null, 7, '#60A5FA', 85, null, subTrim);
    subRing.ip = t0;
    subRing.op = t1;
    layers.push(subRing);
  }
  layers.push(ellipseLayer(ind++, 'SubSweepTrack', 488, [cx, cy], null, 7, '#172554', 70));

  // 4. Master 10-second radial progress ring (exact linear 100% -> 0% over 300 frames)
  const masterTrim = {
    a: 1,
    k: [
      kf(0, [100], [0], 0.33, 0.33, 0.67, 0.67),
      kf(OP, [0]),
    ],
  };
  layers.push(ellipseLayer(ind++, 'MasterRing_Core', 560, [cx, cy], null, 20, '#3B82F6', 100, null, masterTrim));
  layers.push(ellipseLayer(ind++, 'MasterRing_Glow', 560, [cx, cy], null, 46, '#2563EB', 22, null, masterTrim));
  layers.push(ellipseLayer(ind++, 'MasterRing_Track', 560, [cx, cy], null, 20, '#1E293B', 95));

  // 5. Outer Swiss chronometer dial: 60 precision radial tick marks
  const tickR = 342;
  for (let i = 0; i < 60; i++) {
    const angDeg = i * 6;
    const angRad = (angDeg * Math.PI) / 180;
    const isMajor = i % 5 === 0;
    const tickH = isMajor ? 22 : 10;
    const tickW = isMajor ? 4 : 2;
    const tx = cx + Math.sin(angRad) * tickR;
    const ty = cy - Math.cos(angRad) * tickR;
    layers.push(
      solidRectLayer(
        ind++,
        `DialTick_${i}`,
        tickW,
        tickH,
        [tx, ty],
        isMajor ? '#60A5FA' : '#334155',
        1,
        isMajor ? 75 : 55,
        null,
        null,
        staticProp(angDeg)
      )
    );
  }

  // Subtle thin outer framing circle
  layers.push(ellipseLayer(ind++, 'OuterHairline', 730, [cx, cy], null, 2, '#1E293B', 75));

  // 6. Minimalist architectural corner brackets (clean broadcast frame, huge copy space)
  const corners = [
    [[110, 150], [110, 90], [170, 90]],
    [[1810, 150], [1810, 90], [1750, 90]],
    [[110, 930], [110, 990], [170, 990]],
    [[1810, 930], [1810, 990], [1750, 990]],
  ];
  corners.forEach((pts, idx) => {
    layers.push(pathStrokeLayer(ind++, `Corner_${idx}`, pts, 3, '#3B82F6', null, null, 38));
  });

  // 7. Deep matte obsidian-slate studio backdrop with subtle cobalt center aura
  layers.push(ellipseLayer(ind++, 'BgCobaltGlow', 920, [cx, cy], '#1D4ED8', 0, null, 14));
  layers.push(ellipseLayer(ind++, 'BgInnerGlow', 520, [cx, cy], '#0F172A', 0, null, 90));
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [cx, cy], '#0B0F19', 0, 100));

  return {
    v: '5.12.2',
    fr: FR,
    ip: 0,
    op: OP,
    w: W,
    h: H,
    nm: 'V34_minimalist_10sec_countdown_timer',
    ddd: 0,
    assets: [],
    layers,
  };
}

const files = [
  ['V30_esg_green_energy_dashboard_vertical.json', buildV30Lottie()],
  ['V32_mindfulness_breathing_zen_vertical.json', buildV32Lottie()],
  ['V33_cybersecurity_shield_radar.json', buildV33Lottie()],
  ['V34_minimalist_10sec_countdown_timer.json', buildV34Lottie()],
];

for (const [name, data] of files) {
  const p = path.join(JSON_DIR, name);
  fs.writeFileSync(p, JSON.stringify(data));
  console.log(`Generated Lottie JSON: ${p} (${(fs.statSync(p).size / 1024).toFixed(1)} KB)`);
}
