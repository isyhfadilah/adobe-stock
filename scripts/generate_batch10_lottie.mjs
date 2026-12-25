import fs from 'node:fs';
import path from 'node:path';

const JSON_DIR = path.resolve('02_production/batch_10/lottie_json');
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

function easeInOutLoop(tIn, tHoldEnd, tOut, vStart, vPeak, inDur = 24) {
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
  fillHex = null
) {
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
// V35: Vertical 9:16 Mobile SaaS App UI & Interactive Tap Gesture (1080x1920)
// =========================================================================
function buildV35Lottie() {
  const W = 1080;
  const H = 1920;
  const cx = W / 2;
  const cy = H / 2;
  const layers = [];
  let ind = 1;

  // Key interactive touch coordinates inside the phone screen
  const tap1 = [735, 815];  // Toggle Switch 1
  const tap2 = [735, 970];  // Toggle Switch 2
  const tap3 = [540, 1395]; // Primary CTA Pill Button
  const restPos = [820, 1510];

  // ---------------------------------------------------------------------
  // 1. Floating Touch / Tap Gesture Pointer + Concentric Tap Ripples
  // ---------------------------------------------------------------------
  const tapRipples = [
    { pos: tap1, t0: 44, col: '#4F46E5' },
    { pos: tap2, t0: 102, col: '#10B981' },
    { pos: tap3, t0: 162, col: '#FFFFFF' },
  ];
  tapRipples.forEach((rp, idx) => {
    const rSc = {
      a: 1,
      k: [
        kf(rp.t0, [35, 35, 100], [185, 185, 100], 0.15, 0, 0.25, 1),
        kf(rp.t0 + 24, [185, 185, 100]),
      ],
    };
    const rOp = {
      a: 1,
      k: [
        kf(rp.t0, [75], [0], 0.2, 0, 0.45, 1),
        kf(rp.t0 + 24, [0]),
      ],
    };
    const ring = ellipseLayer(ind++, `TapRipple_${idx}`, 74, rp.pos, null, 6, rp.col, rOp, null, null, null, rSc);
    ring.ip = rp.t0;
    ring.op = rp.t0 + 26;
    layers.push(ring);
  });

  // Smooth gliding frosted touch indicator dot
  const pointerPos = {
    a: 1,
    k: [
      kf(0, [...restPos, 0], [...restPos, 0]),
      kf(12, [...restPos, 0], [...tap1, 0], 0.35, 0, 0.2, 1),
      kf(40, [...tap1, 0], [...tap1, 0]),
      kf(64, [...tap1, 0], [...tap2, 0], 0.35, 0, 0.2, 1),
      kf(98, [...tap2, 0], [...tap2, 0]),
      kf(122, [...tap2, 0], [...tap3, 0], 0.35, 0, 0.2, 1),
      kf(158, [...tap3, 0], [...tap3, 0]),
      kf(192, [...tap3, 0], [...restPos, 0], 0.35, 0, 0.2, 1),
      kf(230, [...restPos, 0], [...restPos, 0]),
      kf(OP, [...restPos, 0]),
    ],
  };
  const pointerSc = {
    a: 1,
    k: [
      kf(0, [100, 100, 100], [100, 100, 100]),
      kf(40, [100, 100, 100], [74, 74, 100], 0.2, 0, 0.2, 1),
      kf(46, [74, 74, 100], [100, 100, 100], 0.2, 0, 0.2, 1),
      kf(54, [100, 100, 100], [100, 100, 100]),
      kf(98, [100, 100, 100], [74, 74, 100], 0.2, 0, 0.2, 1),
      kf(104, [74, 74, 100], [100, 100, 100], 0.2, 0, 0.2, 1),
      kf(112, [100, 100, 100], [100, 100, 100]),
      kf(158, [100, 100, 100], [74, 74, 100], 0.2, 0, 0.2, 1),
      kf(164, [74, 74, 100], [100, 100, 100], 0.2, 0, 0.2, 1),
      kf(172, [100, 100, 100], [100, 100, 100]),
      kf(OP, [100, 100, 100]),
    ],
  };
  const pointerOp = {
    a: 1,
    k: [
      kf(0, [0], [0]),
      kf(8, [0], [95], 0.25, 0, 0.25, 1),
      kf(22, [95], [95]),
      kf(215, [95], [0], 0.4, 0, 0.3, 1),
      kf(240, [0], [0]),
      kf(OP, [0]),
    ],
  };
  layers.push(ellipseLayer(ind++, 'TouchDot_Core', 32, restPos, '#1E1B4B', 4, '#FFFFFF', pointerOp, null, null, null, pointerSc, pointerPos));
  layers.push(ellipseLayer(ind++, 'TouchDot_Halo', 58, restPos, '#4F46E5', 0, null, pointerOp, null, null, null, pointerSc, pointerPos));
  // Lower halo opacity slightly via its own keyframe
  layers[layers.length - 1].ks.o = {
    a: 1,
    k: [
      kf(0, [0], [0]),
      kf(8, [0], [26], 0.25, 0, 0.25, 1),
      kf(22, [26], [26]),
      kf(215, [26], [0], 0.4, 0, 0.3, 1),
      kf(240, [0], [0]),
      kf(OP, [0]),
    ],
  };

  // ---------------------------------------------------------------------
  // 2. Bottom Primary CTA Pill Button (confirms with checkmark on tap3!)
  // ---------------------------------------------------------------------
  const ctaSc = {
    a: 1,
    k: [
      kf(0, [100, 100, 100], [100, 100, 100]),
      kf(160, [100, 100, 100], [95, 95, 100], 0.2, 0, 0.2, 1),
      kf(168, [95, 95, 100], [102, 102, 100], 0.2, 0, 0.2, 1),
      kf(178, [102, 102, 100], [100, 100, 100], 0.3, 0, 0.3, 1),
      kf(OP, [100, 100, 100]),
    ],
  };
  const ctaCheckTrim = easeInOutLoop(168, 240, 272, [0], [100], 18);
  layers.push(pathStrokeLayer(ind++, 'CTA_Check', [[518, 1396], [534, 1412], [564, 1380]], 9, '#FFFFFF', null, ctaCheckTrim, 100));
  // Abstract button label bar (fades out when checkmark appears!)
  const ctaLabelOp = {
    a: 1,
    k: [
      kf(0, [90], [90]),
      kf(162, [90], [0], 0.3, 0, 0.3, 1),
      kf(172, [0], [0]),
      kf(255, [0], [90], 0.3, 0, 0.3, 1),
      kf(278, [90]),
    ],
  };
  layers.push(solidRectLayer(ind++, 'CTA_LabelPill', 180, 18, [cx, 1395], '#FFFFFF', 9, ctaLabelOp));
  // Emerald success overlay on CTA when confirmed
  const ctaSuccessOp = easeInOutLoop(164, 244, 274, [0], [100], 14);
  layers.push(solidRectLayer(ind++, 'CTA_SuccessBg', 540, 92, [cx, 1395], '#10B981', 46, ctaSuccessOp, ctaSc));
  layers.push(solidRectLayer(ind++, 'CTA_BaseBg', 540, 92, [cx, 1395], '#4F46E5', 46, 100, ctaSc));

  // ---------------------------------------------------------------------
  // 3. Progress Slider & Metric Chips Card (y = 1075..1295)
  // ---------------------------------------------------------------------
  const progFillSc = {
    a: 1,
    k: [
      kf(0, [24, 100, 100], [24, 100, 100]),
      kf(48, [24, 100, 100], [58, 100, 100], 0.25, 0, 0.15, 1),
      kf(74, [58, 100, 100], [58, 100, 100]),
      kf(106, [58, 100, 100], [92, 100, 100], 0.25, 0, 0.15, 1),
      kf(134, [92, 100, 100], [92, 100, 100]),
      kf(238, [92, 100, 100], [24, 100, 100], 0.5, 0, 0.25, 1),
      kf(278, [24, 100, 100]),
    ],
  };
  const progW = 460;
  layers.push(solidRectLayer(ind++, 'ProgFill', progW, 18, [310, 1175], '#4F46E5', 9, 100, progFillSc, null, null, [-progW / 2, 0]));
  layers.push(solidRectLayer(ind++, 'ProgTrack', progW, 18, [cx, 1175], '#E0E7FF', 9, 100));
  layers.push(solidRectLayer(ind++, 'ProgTitle', 190, 16, [405, 1126], '#334155', 8, 85));

  // 3 Mini Status Chips inside Progress Card
  const chips = [
    { x: 382, col: '#4F46E5', tIn: 52 },
    { x: 540, col: '#10B981', tIn: 110 },
    { x: 698, col: '#7C3AED', tIn: 170 },
  ];
  chips.forEach((ch, idx) => {
    const chOp = easeInOutLoop(ch.tIn, 236, 272, [25], [100], 18);
    layers.push(solidRectLayer(ind++, `ChipPill_${idx}`, 136, 42, [ch.x, 1242], ch.col, 21, chOp));
    layers.push(solidRectLayer(ind++, `ChipBg_${idx}`, 136, 42, [ch.x, 1242], '#EEF2FF', 21, 100));
  });
  layers.push(solidRectLayer(ind++, 'ProgCard', 540, 220, [cx, 1185], '#F8FAFC', 30, 100, null, null, null, [0, 0], 2, '#E2E8F0'));

  // ---------------------------------------------------------------------
  // 4. Two Interactive Feature Toggle Rows (y = 815 & y = 970)
  // ---------------------------------------------------------------------
  const toggles = [
    { y: 815, activeCol: '#4F46E5', iconBg: '#EEF2FF', tOn: 45, labelW: 190, subW: 125 },
    { y: 970, activeCol: '#10B981', iconBg: '#D1FAE5', tOn: 103, labelW: 165, subW: 140 },
  ];
  toggles.forEach((tg, idx) => {
    const swX = 735;
    const knobOff = [swX - 24, tg.y, 0];
    const knobOn  = [swX + 24, tg.y, 0];

    const knobPos = easeInOutLoop(tg.tOn, 238, 272, knobOff, knobOn, 16);
    const activeOp = easeInOutLoop(tg.tOn, 238, 272, [0], [100], 14);

    // Toggle knob + active colored track + inactive grey track
    layers.push(ellipseLayer(ind++, `ToggleKnob_${idx}`, 40, [swX - 24, tg.y], '#FFFFFF', 0, null, 100, null, null, null, null, knobPos));
    layers.push(solidRectLayer(ind++, `ToggleOn_${idx}`, 100, 54, [swX, tg.y], tg.activeCol, 27, activeOp));
    layers.push(solidRectLayer(ind++, `ToggleOff_${idx}`, 100, 54, [swX, tg.y], '#CBD5E1', 27, 100));

    // Left icon badge + abstract title & subtitle pills
    layers.push(ellipseLayer(ind++, `RowIconDot_${idx}`, 22, [345, tg.y], tg.activeCol, 0, null, 100));
    layers.push(solidRectLayer(ind++, `RowIconBox_${idx}`, 64, 64, [345, tg.y], tg.iconBg, 20, 100));
    layers.push(solidRectLayer(ind++, `RowTitle_${idx}`, tg.labelW, 16, [405 + tg.labelW / 2, tg.y - 14], '#1E293B', 8, 85));
    layers.push(solidRectLayer(ind++, `RowSub_${idx}`, tg.subW, 12, [405 + tg.subW / 2, tg.y + 14], '#94A3B8', 6, 70));

    // Row card background
    layers.push(solidRectLayer(ind++, `RowCard_${idx}`, 540, 122, [cx, tg.y], '#F8FAFC', 28, 100, null, null, null, [0, 0], 2, '#E2E8F0'));
  });

  // ---------------------------------------------------------------------
  // 5. Top Hero Indigo Analytics Card inside Phone (y = 435..715)
  // ---------------------------------------------------------------------
  const miniBars = [
    { x: 350, h: 64 },
    { x: 445, h: 96 },
    { x: 540, h: 80 },
    { x: 635, h: 122 },
    { x: 730, h: 144 },
  ];
  const heroBaseY = 678;
  miniBars.forEach((b, idx) => {
    const bSc = easeInOutLoop(16 + idx * 8, 224 - idx * 4, 266 - idx * 4, [100, 18, 100], [100, 100, 100], 26);
    layers.push(
      solidRectLayer(
        ind++,
        `HeroBar_${idx}`,
        46,
        b.h,
        [b.x, heroBaseY],
        idx === 4 ? '#34D399' : '#FFFFFF',
        12,
        idx === 4 ? 100 : 88,
        bSc,
        null,
        null,
        [0, b.h / 2]
      )
    );
  });
  // Hero card abstract header pills + live status dot
  layers.push(ellipseLayer(ind++, 'HeroDot', 16, [752, 485], '#34D399', 0, null, 100));
  layers.push(solidRectLayer(ind++, 'HeroTitle1', 180, 16, [415, 480], '#FFFFFF', 8, 92));
  layers.push(solidRectLayer(ind++, 'HeroTitle2', 110, 10, [380, 504], '#C7D2FE', 5, 75));
  layers.push(solidRectLayer(ind++, 'HeroCard', 540, 275, [cx, 575], '#4F46E5', 34, 100));

  // ---------------------------------------------------------------------
  // 6. Minimalist Modern Smartphone Frame & Screen
  // ---------------------------------------------------------------------
  // Dynamic island & bottom home bar
  layers.push(solidRectLayer(ind++, 'PhoneIsland', 164, 34, [cx, 378], '#1E1B4B', 17, 100));
  layers.push(solidRectLayer(ind++, 'PhoneHomeBar', 200, 10, [cx, 1558], '#CBD5E1', 5, 90));

  // Pure white inner screen
  layers.push(solidRectLayer(ind++, 'PhoneScreen', 628, 1268, [cx, cy], '#FFFFFF', 56, 100));
  // Matte midnight-indigo device bezel
  layers.push(solidRectLayer(ind++, 'PhoneBezel', 672, 1312, [cx, cy], '#1E1B4B', 74, 100));
  // Soft elevated indigo drop shadow behind phone
  layers.push(solidRectLayer(ind++, 'PhoneShadow', 686, 1326, [cx, cy + 24], '#C7D2FE', 78, 45));

  // ---------------------------------------------------------------------
  // 7. Clean Studio Lavender-Alabaster Background + Drifting Soft Orbs
  // ---------------------------------------------------------------------
  const orb1Pos = {
    a: 1,
    k: [
      kf(0, [150, 260, 0], [200, 300, 0], 0.45, 0, 0.55, 1),
      kf(150, [200, 300, 0], [150, 260, 0], 0.45, 0, 0.55, 1),
      kf(OP, [150, 260, 0]),
    ],
  };
  const orb2Pos = {
    a: 1,
    k: [
      kf(0, [950, 1680, 0], [890, 1630, 0], 0.45, 0, 0.55, 1),
      kf(150, [890, 1630, 0], [950, 1680, 0], 0.45, 0, 0.55, 1),
      kf(OP, [950, 1680, 0]),
    ],
  };
  layers.push(ellipseLayer(ind++, 'BgOrb_Periwinkle', 640, [150, 260], '#E0E7FF', 0, null, 65, null, null, null, null, orb1Pos));
  layers.push(ellipseLayer(ind++, 'BgOrb_Violet', 620, [950, 1680], '#EDE9FE', 0, null, 65, null, null, null, null, orb2Pos));
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [cx, cy], '#F6F5FC', 0, 100));

  return {
    v: '5.12.2',
    fr: FR,
    ip: 0,
    op: OP,
    w: W,
    h: H,
    nm: 'V35_mobile_saas_ui_gesture_vertical',
    ddd: 0,
    assets: [],
    layers,
  };
}

function starLayer(ind, name, pos, outerR, innerR, colorHex, strokeW = 0, strokeHex = null, opacity = 100, scaleProp = null, rotProp = null, outerRound = 10, innerRound = 6) {
  const items = [{
    ty: 'sr',
    sy: 1,
    d: 1,
    pt: staticProp(5),
    p: staticProp([0, 0]),
    r: staticProp(0),
    ir: staticProp(innerR),
    is: staticProp(innerRound),
    or: staticProp(outerR),
    os: staticProp(outerRound),
  }];
  if (colorHex) items.push({ ty: 'fl', c: staticProp(hex(colorHex)), o: staticProp(100), r: 1 });
  if (strokeW > 0 && strokeHex) {
    items.push({ ty: 'st', c: staticProp(hex(strokeHex)), o: staticProp(100), w: staticProp(strokeW), lc: 2, lj: 2 });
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
// V36: 5-Star Customer Rating & Social Proof Review Burst (1920x1080)
// =========================================================================
function buildV36Lottie() {
  const W = 1920;
  const H = 1080;
  const cx = W / 2;
  const cy = H / 2;
  const layers = [];
  let ind = 1;

  const starXs = [580, 770, 960, 1150, 1340];
  const starY = 465;

  // 1. Celebratory 4-point diamond sparkles floating gently above stars once 5th star lands
  const sparkles = [
    { x: 465, y: 370, s: 26, tIn: 118 },
    { x: 1455, y: 365, s: 30, tIn: 122 },
    { x: 1055, y: 335, s: 20, tIn: 126 },
    { x: 855, y: 345, s: 18, tIn: 128 },
  ];
  sparkles.forEach((sp, idx) => {
    const spSc = {
      a: 1,
      k: [
        kf(0, [0, 0, 100], [0, 0, 100]),
        kf(sp.tIn, [0, 0, 100], [115, 115, 100], 0.2, 0, 0.15, 1),
        kf(sp.tIn + 14, [115, 115, 100], [92, 92, 100], 0.4, 0, 0.5, 1),
        kf(180, [92, 92, 100], [112, 112, 100], 0.4, 0, 0.5, 1),
        kf(225, [112, 112, 100], [0, 0, 100], 0.45, 0, 0.25, 1),
        kf(258, [0, 0, 100]),
      ],
    };
    const spRot = {
      a: 1,
      k: [
        kf(0, [0], [90], 0.33, 0.33, 0.67, 0.67),
        kf(OP, [90]),
      ],
    };
    layers.push(
      starLayer(ind++, `Sparkle_${idx}`, [sp.x, sp.y], sp.s, sp.s * 0.26, '#F59E0B', 0, null, 92, spSc, spRot, 2, 1)
    );
  });

  // 2. Five Golden Stars popping in sequentially with bounce + celebration burst ring!
  starXs.forEach((sx, idx) => {
    const tHit = 18 + idx * 24; // 18, 42, 66, 90, 114
    const tOut = 228 - idx * 4;

    // Snappy overshoot pop-in scale
    const starSc = {
      a: 1,
      k: [
        kf(0, [0, 0, 100], [0, 0, 100]),
        kf(tHit, [0, 0, 100], [118, 118, 100], 0.18, 0, 0.12, 1),
        kf(tHit + 12, [118, 118, 100], [100, 100, 100], 0.25, 0, 0.25, 1),
        kf(tHit + 22, [100, 100, 100], [100, 100, 100]),
        kf(tOut, [100, 100, 100], [0, 0, 100], 0.5, 0, 0.2, 1),
        kf(tOut + 26, [0, 0, 100]),
      ],
    };

    // Subtle celebratory burst ring expanding around each star as it lights up
    const burstSc = {
      a: 1,
      k: [
        kf(tHit, [45, 45, 100], [155, 155, 100], 0.15, 0, 0.25, 1),
        kf(tHit + 22, [155, 155, 100]),
      ],
    };
    const burstOp = {
      a: 1,
      k: [
        kf(tHit, [70], [0], 0.2, 0, 0.45, 1),
        kf(tHit + 22, [0]),
      ],
    };
    const burstRing = ellipseLayer(ind++, `StarBurst_${idx}`, 136, [sx, starY], null, 6, '#FBBF24', burstOp, null, null, null, burstSc);
    burstRing.ip = tHit;
    burstRing.op = tHit + 24;
    layers.push(burstRing);

    // Inner bright gold highlight star + main rich amber-gold star
    layers.push(starLayer(ind++, `StarInner_${idx}`, [sx, starY], 48, 22, '#FCD34D', 0, null, 55, starSc));
    layers.push(starLayer(ind++, `StarActive_${idx}`, [sx, starY], 72, 34, '#F59E0B', 0, null, 100, starSc));
    // Inactive subtle outline star track
    layers.push(starLayer(ind++, `StarTrack_${idx}`, [sx, starY], 72, 34, '#F5F5F4', 4, '#E7E5E4', 100));
  });

  // 3. Verified Customer Avatar + Abstract Review Pill Bars (below stars, y = 660)
  const avatarX = 635;
  const avatarY = 665;

  // Emerald verified checkmark badge popping in after 5th star!
  const verSc = easeInOutLoop(130, 226, 260, [0, 0, 100], [100, 100, 100], 18);
  const verCheckTrim = easeInOutLoop(138, 222, 254, [0], [100], 16);
  layers.push(pathStrokeLayer(ind++, 'Verified_Check', [[avatarX + 26, avatarY + 34], [avatarX + 34, avatarY + 42], [avatarX + 48, avatarY + 26]], 5, '#FFFFFF', null, verCheckTrim, 100));
  layers.push(ellipseLayer(ind++, 'Verified_Badge', 44, [avatarX + 36, avatarY + 34], '#10B981', 4, '#FFFFFF', 100, null, null, null, verSc));

  // Minimalist geometric avatar icon inside warm champagne circle
  layers.push(ellipseLayer(ind++, 'Avatar_Head', 30, [avatarX, avatarY - 14], '#D97706', 0, null, 85));
  layers.push(solidRectLayer(ind++, 'Avatar_Shoulders', 58, 26, [avatarX, avatarY + 22], '#D97706', 13, 85));
  layers.push(ellipseLayer(ind++, 'Avatar_Bg', 104, [avatarX, avatarY], '#FEF3C7', 3, '#FDE68A', 100));

  // Three sleek abstract testimonial text lines (cleanly revealing from left!)
  const lines = [
    { y: 632, w: 540, h: 18, col: '#292524', op: 88, tIn: 122 },
    { y: 668, w: 460, h: 14, col: '#78716C', op: 65, tIn: 130 },
    { y: 700, w: 310, h: 14, col: '#A8A29E', op: 55, tIn: 138 },
  ];
  lines.forEach((ln, idx) => {
    const startX = 725;
    const sc = easeInOutLoop(ln.tIn, 224, 260, [0, 100, 100], [100, 100, 100], 24);
    layers.push(
      solidRectLayer(
        ind++,
        `ReviewLine_${idx}`,
        ln.w,
        ln.h,
        [startX, ln.y],
        ln.col,
        ln.h / 2,
        ln.op,
        sc,
        null,
        null,
        [-ln.w / 2, 0]
      )
    );
  });

  // Subtle divider line between 5-star row & review block
  layers.push(pathStrokeLayer(ind++, 'CardDivider', [[460, 580], [1460, 580]], 2, '#F5F0E6', null, null, 100));

  // 4. Elevated Studio White Review Card + Soft Warm Stone Shadow
  layers.push(solidRectLayer(ind++, 'ReviewCard', 1240, 560, [cx, cy + 10], '#FFFFFF', 46, 100, null, null, null, [0, 0], 2, '#F3ECE0'));
  layers.push(solidRectLayer(ind++, 'ReviewCardShadow', 1252, 572, [cx, cy + 28], '#E7E0D3', 48, 42));

  // 5. Warm Ivory / Champagne Studio Backdrop with subtle drifting ambient orbs
  const orb1Pos = {
    a: 1,
    k: [
      kf(0, [240, 210, 0], [300, 250, 0], 0.45, 0, 0.55, 1),
      kf(150, [300, 250, 0], [240, 210, 0], 0.45, 0, 0.55, 1),
      kf(OP, [240, 210, 0]),
    ],
  };
  const orb2Pos = {
    a: 1,
    k: [
      kf(0, [1690, 880, 0], [1620, 835, 0], 0.45, 0, 0.55, 1),
      kf(150, [1620, 835, 0], [1690, 880, 0], 0.45, 0, 0.55, 1),
      kf(OP, [1690, 880, 0]),
    ],
  };
  layers.push(ellipseLayer(ind++, 'BgOrb_GoldTop', 680, [240, 210], '#FEF3C7', 0, null, 68, null, null, null, null, orb1Pos));
  layers.push(ellipseLayer(ind++, 'BgOrb_WarmBot', 700, [1690, 880], '#FDE68A', 0, null, 38, null, null, null, null, orb2Pos));
  layers.push(solidRectLayer(ind++, 'Bg', W, H, [cx, cy], '#FDFBF7', 0, 100));

  return {
    v: '5.12.2',
    fr: FR,
    ip: 0,
    op: OP,
    w: W,
    h: H,
    nm: 'V36_five_star_customer_rating',
    ddd: 0,
    assets: [],
    layers,
  };
}

const files = [
  ['V35_mobile_saas_ui_gesture_vertical.json', buildV35Lottie()],
  ['V36_five_star_customer_rating.json', buildV36Lottie()],
];

for (const [name, data] of files) {
  const p = path.join(JSON_DIR, name);
  fs.writeFileSync(p, JSON.stringify(data));
  console.log(`Generated Lottie JSON: ${p} (${(fs.statSync(p).size / 1024).toFixed(1)} KB)`);
}
