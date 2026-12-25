import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_06');
fs.mkdirSync(OUT_DIR, { recursive: true });

const CHROME_PATH = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

// Pure transparent SVG wrapper (NO background rect, NO text, NO image, NO filter)
function wrapSvg(defs, body) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
${defs}
  </defs>
${body}
</svg>
`;
}

function starPoints(cx, cy, rOuter, rInner, spikes = 5, rotDeg = -90) {
  const pts = [];
  const step = Math.PI / spikes;
  const start = (rotDeg * Math.PI) / 180;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = start + i * step;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
  }
  return pts.join(' ');
}

function sparklePath(cx, cy, rx, ry) {
  return `M ${cx} ${(cy - ry).toFixed(1)} Q ${cx} ${cy} ${(cx + rx).toFixed(1)} ${cy} Q ${cx} ${cy} ${cx} ${(cy + ry).toFixed(1)} Q ${cx} ${cy} ${(cx - rx).toFixed(1)} ${cy} Q ${cx} ${cy} ${cx} ${(cy - ry).toFixed(1)} Z`;
}

// ============================================================================
// S26: Single Hero — Luxury Champagne Bottle & Clinking Crystal Flutes Toast
// ============================================================================
function buildS26() {
  const defs = `
    <linearGradient id="s26_bottle" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#022c22"/>
      <stop offset="22%" stop-color="#065f46"/>
      <stop offset="42%" stop-color="#10b981"/>
      <stop offset="58%" stop-color="#047857"/>
      <stop offset="85%" stop-color="#064e3b"/>
      <stop offset="100%" stop-color="#022c22"/>
    </linearGradient>
    <linearGradient id="s26_gold_h" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#784b0a"/>
      <stop offset="24%" stop-color="#f5d576"/>
      <stop offset="46%" stop-color="#fff8d6"/>
      <stop offset="70%" stop-color="#c99228"/>
      <stop offset="100%" stop-color="#613d08"/>
    </linearGradient>
    <linearGradient id="s26_gold_v" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="45%" stop-color="#d99b26"/>
      <stop offset="100%" stop-color="#784b0a"/>
    </linearGradient>
    <linearGradient id="s26_cork" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#7c4a1d"/>
      <stop offset="35%" stop-color="#d6a36c"/>
      <stop offset="68%" stop-color="#b57c44"/>
      <stop offset="100%" stop-color="#5c3512"/>
    </linearGradient>
    <linearGradient id="s26_glass" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#94a3b8" stop-opacity="0.55"/>
      <stop offset="22%" stop-color="#ffffff" stop-opacity="0.88"/>
      <stop offset="50%" stop-color="#e2e8f0" stop-opacity="0.45"/>
      <stop offset="82%" stop-color="#cbd5e1" stop-opacity="0.65"/>
      <stop offset="100%" stop-color="#64748b" stop-opacity="0.6"/>
    </linearGradient>
    <linearGradient id="s26_bubbly" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef9c3"/>
      <stop offset="45%" stop-color="#facc15"/>
      <stop offset="100%" stop-color="#ca8a04"/>
    </linearGradient>
    <linearGradient id="s26_label" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fffbeb"/>
      <stop offset="60%" stop-color="#fef3c7"/>
      <stop offset="100%" stop-color="#fde68a"/>
    </linearGradient>`;

  // Fizzy golden bubbles rising cleanly from tilted bottle mouth (1352, 530) & clinking flutes
  const bubbles = [
    [1385, 475, 22], [1425, 410, 16], [1340, 425, 14], [1465, 345, 25],
    [1395, 340, 18], [1510, 275, 19], [1445, 255, 14], [1545, 215, 22],
    [1360, 385, 11], [1475, 425, 13], [1565, 315, 16], [1500, 360, 12],
    // Above clinking flutes
    [1895, 760, 14], [1935, 710, 18], [1970, 665, 12], [1860, 690, 11],
    [2015, 735, 15], [1915, 620, 13], [1995, 605, 16],
  ]
    .map(([cx, cy, r]) => `      <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#s26_bubbly)" stroke="#854d0e" stroke-width="3.5"/>
      <circle cx="${(cx - r * 0.32).toFixed(1)}" cy="${(cy - r * 0.32).toFixed(1)}" r="${(r * 0.28).toFixed(1)}" fill="#ffffff" opacity="0.9"/>`)
    .join('\n');

  const body = `
  <g id="hero_champagne_toast">
    <!-- Celebratory Gold Spray Arcs & Stars -->
    <g id="celebration_sparkles">
      <path d="M 1352 530 Q 1420 385 1530 265" fill="none" stroke="#d97706" stroke-width="7" stroke-linecap="round" stroke-dasharray="18 16"/>
      <path d="M 1368 542 Q 1475 435 1615 355" fill="none" stroke="#b45309" stroke-width="6" stroke-linecap="round" stroke-dasharray="14 18"/>
      <path d="M 1335 515 Q 1355 365 1430 225" fill="none" stroke="#ca8a04" stroke-width="6" stroke-linecap="round" stroke-dasharray="12 16"/>
      <path d="${sparklePath(1685, 425, 56, 56)}" fill="url(#s26_gold_v)" stroke="#784b0a" stroke-width="4"/>
      <path d="${sparklePath(1920, 480, 68, 68)}" fill="url(#s26_gold_v)" stroke="#784b0a" stroke-width="4.5"/>
      <path d="${sparklePath(2295, 610, 44, 44)}" fill="url(#s26_gold_v)" stroke="#784b0a" stroke-width="3.5"/>
      <path d="${sparklePath(720, 640, 48, 48)}" fill="url(#s26_gold_v)" stroke="#784b0a" stroke-width="3.5"/>
      <polygon points="${starPoints(1175, 315, 38, 16, 5)}" fill="url(#s26_gold_v)" stroke="#784b0a" stroke-width="3.5"/>
      <polygon points="${starPoints(2180, 420, 34, 14, 5)}" fill="url(#s26_gold_v)" stroke="#784b0a" stroke-width="3.5"/>
      <polygon points="${starPoints(840, 460, 30, 12, 5)}" fill="url(#s26_gold_v)" stroke="#784b0a" stroke-width="3.5"/>
      <!-- Curled celebratory ribbons -->
      <path d="M 650 1180 C 610 1060, 710 990, 685 880 C 665 800, 760 760, 795 720" fill="none" stroke="#d97706" stroke-width="14" stroke-linecap="round"/>
      <path d="M 2345 1120 C 2395 1010, 2295 940, 2345 840 C 2380 770, 2450 740, 2475 700" fill="none" stroke="#059669" stroke-width="14" stroke-linecap="round"/>
    </g>

    <!-- Popping Champagne Cork -->
    <g id="popping_cork" transform="translate(1570, 220) rotate(28)">
      <path d="M -38 -18 L 38 -18 L 30 48 L -30 48 Z" fill="url(#s26_cork)" stroke="#451a03" stroke-width="6" stroke-linejoin="round"/>
      <path d="M -48 -18 C -52 -58, 52 -58, 48 -18 Z" fill="url(#s26_cork)" stroke="#451a03" stroke-width="6" stroke-linejoin="round"/>
      <rect x="-42" y="-22" width="84" height="12" rx="4" fill="url(#s26_gold_h)" stroke="#451a03" stroke-width="3"/>
      <!-- Cork motion lines -->
      <line x1="-18" y1="68" x2="-24" y2="115" stroke="#92400e" stroke-width="6" stroke-linecap="round"/>
      <line x1="0" y1="72" x2="0" y2="130" stroke="#92400e" stroke-width="6" stroke-linecap="round"/>
      <line x1="18" y1="68" x2="24" y2="115" stroke="#92400e" stroke-width="6" stroke-linecap="round"/>
    </g>

    <!-- Fizzy Bubbles -->
    <g id="champagne_bubbles">
${bubbles}
    </g>

    <!-- Luxury Emerald & Gold Champagne Bottle (tilted dynamically) -->
    <g id="champagne_bottle" transform="translate(1055, 1140) rotate(26)">
      <!-- Bottle Main Body & Neck -->
      <path d="M -42 -665 L 42 -665 L 54 -435 C 62 -325, 178 -265, 182 -115 L 182 545 C 182 588, 152 612, 108 612 L -108 612 C -152 612, -182 588, -182 545 L -182 -115 C -178 -265, -62 -325, -54 -435 Z" fill="url(#s26_bottle)" stroke="#022c22" stroke-width="10" stroke-linejoin="round"/>
      <!-- Glossy Bottle Highlights -->
      <path d="M -132 -95 C -126 -215, -52 -275, -36 -395 L -14 -395 C -28 -275, -94 -215, -98 -95 L -98 515 L -132 515 Z" fill="#ffffff" opacity="0.22"/>
      <rect x="112" y="-85" width="24" height="585" rx="12" fill="#a7f3d0" opacity="0.16"/>

      <!-- Gold Foil Neck Sleeve -->
      <path d="M -44 -655 L 44 -655 L 58 -405 C 66 -352, 92 -315, 112 -278 L -112 -278 C -92 -315, -66 -352, -58 -405 Z" fill="url(#s26_gold_h)" stroke="#613d08" stroke-width="7" stroke-linejoin="round"/>
      <!-- Bottle Lip Ring -->
      <rect x="-52" y="-678" width="104" height="32" rx="12" fill="url(#s26_gold_h)" stroke="#613d08" stroke-width="6"/>
      <!-- Gold Neck Collar Medallion -->
      <path d="M -116 -278 L 116 -278 L 128 -228 L 0 -196 L -128 -228 Z" fill="#78350f" stroke="#fef08a" stroke-width="5" stroke-linejoin="round"/>
      <polygon points="${starPoints(0, -242, 24, 10, 8)}" fill="url(#s26_gold_v)" stroke="#451a03" stroke-width="2.5"/>

      <!-- Front Prestige Label (Zero Text — Pure Geometric Crest) -->
      <rect x="-136" y="-55" width="272" height="340" rx="18" fill="url(#s26_label)" stroke="#85580f" stroke-width="8"/>
      <rect x="-118" y="-37" width="236" height="304" rx="10" fill="none" stroke="#c99228" stroke-width="4"/>
      <!-- Geometric Vintage Crest on Label -->
      <circle cx="0" cy="72" r="64" fill="#064e3b" stroke="#c99228" stroke-width="6"/>
      <polygon points="${starPoints(0, 72, 46, 18, 8)}" fill="url(#s26_gold_v)" stroke="#fef08a" stroke-width="2.5"/>
      <rect x="-78" y="168" width="156" height="14" rx="7" fill="#064e3b"/>
      <rect x="-54" y="198" width="108" height="10" rx="5" fill="#b45309"/>
      <rect x="-34" y="222" width="68" height="8" rx="4" fill="#c99228"/>
      <!-- Bottom Punt Shadow -->
      <path d="M -140 582 Q 0 548 140 582" fill="none" stroke="#065f46" stroke-width="8" stroke-linecap="round"/>
    </g>

    <!-- Left Clinking Crystal Champagne Flute -->
    <g id="champagne_flute_left" transform="translate(1735, 1285) rotate(13)">
      <!-- Base -->
      <ellipse cx="0" cy="440" rx="115" ry="26" fill="url(#s26_glass)" stroke="#334155" stroke-width="7"/>
      <ellipse cx="0" cy="434" rx="88" ry="15" fill="#ffffff" opacity="0.55"/>
      <!-- Stem -->
      <path d="M -14 105 L 14 105 L 18 432 L -18 432 Z" fill="url(#s26_glass)" stroke="#334155" stroke-width="6"/>
      <!-- Liquid Champagne inside Bowl -->
      <path d="M -82 -260 L 82 -260 L 66 -10 C 56 76, 26 105, 0 105 C -26 105, -56 76, -66 -10 Z" fill="url(#s26_bubbly)"/>
      <!-- Foam Rim -->
      <ellipse cx="0" cy="-260" rx="82" ry="18" fill="#fef9c3" stroke="#ca8a04" stroke-width="4"/>
      <!-- Rising Micro-Bubbles Inside Glass -->
      <circle cx="-18" cy="25" r="7" fill="#ffffff" opacity="0.85"/>
      <circle cx="14" cy="-35" r="9" fill="#ffffff" opacity="0.85"/>
      <circle cx="-8" cy="-110" r="8" fill="#ffffff" opacity="0.85"/>
      <circle cx="22" cy="-175" r="10" fill="#ffffff" opacity="0.85"/>
      <circle cx="-24" cy="-205" r="7" fill="#ffffff" opacity="0.85"/>
      <!-- Outer Crystal Flute Bowl -->
      <path d="M -94 -430 L 94 -430 L 72 -5 C 62 85, 28 116, 0 116 C -28 116, -62 85, -72 -5 Z" fill="url(#s26_glass)" fill-opacity="0.35" stroke="#1e293b" stroke-width="8" stroke-linejoin="round"/>
      <ellipse cx="0" cy="-430" rx="94" ry="20" fill="none" stroke="#1e293b" stroke-width="7"/>
      <!-- Glass Specular Shine -->
      <path d="M -68 -405 L -52 -20 C -46 38, -28 70, -14 82" fill="none" stroke="#ffffff" stroke-width="14" stroke-linecap="round" opacity="0.82"/>
    </g>

    <!-- Right Clinking Crystal Champagne Flute -->
    <g id="champagne_flute_right" transform="translate(2125, 1285) rotate(-13)">
      <!-- Base -->
      <ellipse cx="0" cy="440" rx="115" ry="26" fill="url(#s26_glass)" stroke="#334155" stroke-width="7"/>
      <ellipse cx="0" cy="434" rx="88" ry="15" fill="#ffffff" opacity="0.55"/>
      <!-- Stem -->
      <path d="M -14 105 L 14 105 L 18 432 L -18 432 Z" fill="url(#s26_glass)" stroke="#334155" stroke-width="6"/>
      <!-- Liquid Champagne inside Bowl -->
      <path d="M -82 -260 L 82 -260 L 66 -10 C 56 76, 26 105, 0 105 C -26 105, -56 76, -66 -10 Z" fill="url(#s26_bubbly)"/>
      <!-- Foam Rim -->
      <ellipse cx="0" cy="-260" rx="82" ry="18" fill="#fef9c3" stroke="#ca8a04" stroke-width="4"/>
      <!-- Rising Micro-Bubbles Inside Glass -->
      <circle cx="16" cy="20" r="7" fill="#ffffff" opacity="0.85"/>
      <circle cx="-18" cy="-45" r="9" fill="#ffffff" opacity="0.85"/>
      <circle cx="12" cy="-120" r="8" fill="#ffffff" opacity="0.85"/>
      <circle cx="-22" cy="-185" r="10" fill="#ffffff" opacity="0.85"/>
      <circle cx="24" cy="-215" r="7" fill="#ffffff" opacity="0.85"/>
      <!-- Outer Crystal Flute Bowl -->
      <path d="M -94 -430 L 94 -430 L 72 -5 C 62 85, 28 116, 0 116 C -28 116, -62 85, -72 -5 Z" fill="url(#s26_glass)" fill-opacity="0.35" stroke="#1e293b" stroke-width="8" stroke-linejoin="round"/>
      <ellipse cx="0" cy="-430" rx="94" ry="20" fill="none" stroke="#1e293b" stroke-width="7"/>
      <!-- Glass Specular Shine -->
      <path d="M -68 -405 L -52 -20 C -46 38, -28 70, -14 82" fill="none" stroke="#ffffff" stroke-width="14" stroke-linecap="round" opacity="0.82"/>
    </g>

    <!-- Clink Starburst at Glass Contact Point -->
    <g id="clink_burst">
      <line x1="1930" y1="810" x2="1930" y2="735" stroke="#b45309" stroke-width="8" stroke-linecap="round"/>
      <line x1="1875" y1="825" x2="1820" y2="775" stroke="#b45309" stroke-width="8" stroke-linecap="round"/>
      <line x1="1985" y1="825" x2="2040" y2="775" stroke="#b45309" stroke-width="8" stroke-linecap="round"/>
      <path d="${sparklePath(1930, 865, 42, 42)}" fill="#fef08a" stroke="#92400e" stroke-width="4"/>
    </g>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S27: Single Hero — Ornate New Year Midnight Countdown Pocket Clock
// ============================================================================
function buildS27() {
  const defs = `
    <linearGradient id="s27_gold_ring" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="28%" stop-color="#eab308"/>
      <stop offset="56%" stop-color="#fff8d6"/>
      <stop offset="82%" stop-color="#b45309"/>
      <stop offset="100%" stop-color="#713f12"/>
    </linearGradient>
    <linearGradient id="s27_gold_h" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#713f12"/>
      <stop offset="30%" stop-color="#fde047"/>
      <stop offset="55%" stop-color="#fffbeb"/>
      <stop offset="80%" stop-color="#ca8a04"/>
      <stop offset="100%" stop-color="#5c3209"/>
    </linearGradient>
    <radialGradient id="s27_dial" cx="50%" cy="46%" r="54%">
      <stop offset="0%" stop-color="#1e3a8a"/>
      <stop offset="62%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#020617"/>
    </radialGradient>
    <radialGradient id="s27_center_glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fef9c3"/>
      <stop offset="55%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#78350f"/>
    </radialGradient>
    <linearGradient id="s27_ruby" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f87171"/>
      <stop offset="50%" stop-color="#dc2626"/>
      <stop offset="100%" stop-color="#7f1d1d"/>
    </linearGradient>`;

  const cx = 1500;
  const cy = 1135;

  // 60 minute ticks + 12 bold geometric hour markers (Zero <text>!)
  let ticks = '';
  for (let i = 0; i < 60; i++) {
    const a = ((i * 6 - 90) * Math.PI) / 180;
    const isHour = i % 5 === 0;
    const isCardinal = i % 15 === 0;
    const rOut = 578;
    const rIn = isCardinal ? 492 : isHour ? 514 : 548;
    const x1 = (cx + Math.cos(a) * rIn).toFixed(1);
    const y1 = (cy + Math.sin(a) * rIn).toFixed(1);
    const x2 = (cx + Math.cos(a) * rOut).toFixed(1);
    const y2 = (cy + Math.sin(a) * rOut).toFixed(1);
    const sw = isCardinal ? 16 : isHour ? 10 : 4;
    const col = isCardinal ? '#fef08a' : isHour ? '#eab308' : '#94a3b8';
    ticks += `      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>\n`;

    // Diamond jewels at the 12 hour markers
    if (isHour) {
      const rx = (cx + Math.cos(a) * 452).toFixed(1);
      const ry = (cy + Math.sin(a) * 452).toFixed(1);
      const rad = isCardinal ? 16 : 9;
      ticks += `      <circle cx="${rx}" cy="${ry}" r="${rad}" fill="${isCardinal ? '#ef4444' : '#fde047'}" stroke="#713f12" stroke-width="3"/>\n`;
    }
  }

  // Decorative outer starburst rays radiating behind the clock (skip 12-o'clock crown & 6-o'clock finial)
  let outerRays = '';
  for (let i = 0; i < 24; i++) {
    if (i === 18 || i === 6) continue;
    const a = ((i * 15) * Math.PI) / 180;
    const r1 = 716;
    const r2 = i % 2 === 0 ? 842 : 782;
    const x1 = (cx + Math.cos(a) * r1).toFixed(1);
    const y1 = (cy + Math.sin(a) * r1).toFixed(1);
    const x2 = (cx + Math.cos(a) * r2).toFixed(1);
    const y2 = (cy + Math.sin(a) * r2).toFixed(1);
    outerRays += `      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${i % 2 === 0 ? '#ca8a04' : '#1e3a8a'}" stroke-width="${i % 2 === 0 ? 10 : 6}" stroke-linecap="round"/>\n`;
  }

  // Bezel studs
  let bezelStuds = '';
  for (let i = 0; i < 36; i++) {
    const a = ((i * 10) * Math.PI) / 180;
    const bx = (cx + Math.cos(a) * 650).toFixed(1);
    const by = (cy + Math.sin(a) * 650).toFixed(1);
    bezelStuds += `      <circle cx="${bx}" cy="${by}" r="9" fill="#fffbeb" stroke="#713f12" stroke-width="2.5"/>\n`;
  }

  const body = `
  <g id="hero_midnight_countdown_clock">
    <!-- Radiant Midnight Starburst Rays -->
    <g id="midnight_rays">
${outerRays}
      <path d="${sparklePath(655, 620, 62, 62)}" fill="url(#s27_gold_ring)" stroke="#713f12" stroke-width="4.5"/>
      <path d="${sparklePath(2345, 620, 62, 62)}" fill="url(#s27_gold_ring)" stroke="#713f12" stroke-width="4.5"/>
      <path d="${sparklePath(565, 1480, 44, 44)}" fill="url(#s27_gold_ring)" stroke="#713f12" stroke-width="4"/>
      <path d="${sparklePath(2435, 1480, 44, 44)}" fill="url(#s27_gold_ring)" stroke="#713f12" stroke-width="4"/>
      <polygon points="${starPoints(780, 415, 36, 15, 5)}" fill="url(#s27_ruby)" stroke="#7f1d1d" stroke-width="3.5"/>
      <polygon points="${starPoints(2220, 415, 36, 15, 5)}" fill="url(#s27_ruby)" stroke="#7f1d1d" stroke-width="3.5"/>
    </g>

    <!-- Ornate Top Pocket Watch Crown & Bow Ring -->
    <g id="clock_crown_bow">
      <circle cx="1500" cy="240" r="118" fill="none" stroke="#713f12" stroke-width="38"/>
      <circle cx="1500" cy="240" r="118" fill="none" stroke="#fde047" stroke-width="16"/>
      <!-- Fluted Winder Crown -->
      <rect x="1424" y="325" width="152" height="58" rx="18" fill="url(#s27_gold_h)" stroke="#5c3209" stroke-width="7"/>
      <line x1="1454" y1="328" x2="1454" y2="380" stroke="#713f12" stroke-width="5"/>
      <line x1="1484" y1="328" x2="1484" y2="380" stroke="#713f12" stroke-width="5"/>
      <line x1="1516" y1="328" x2="1516" y2="380" stroke="#713f12" stroke-width="5"/>
      <line x1="1546" y1="328" x2="1546" y2="380" stroke="#713f12" stroke-width="5"/>
      <!-- Neck Pedestal -->
      <path d="M 1444 383 L 1556 383 L 1586 462 L 1414 462 Z" fill="url(#s27_gold_h)" stroke="#5c3209" stroke-width="7" stroke-linejoin="round"/>
    </g>

    <!-- Multi-Layer Metallic Gold Watch Case & Bezel -->
    <g id="clock_bezel">
      <circle cx="${cx}" cy="${cy}" r="692" fill="url(#s27_gold_ring)" stroke="#5c3209" stroke-width="12"/>
      <circle cx="${cx}" cy="${cy}" r="616" fill="#0f172a" stroke="#713f12" stroke-width="8"/>
      <circle cx="${cx}" cy="${cy}" r="602" fill="url(#s27_dial)" stroke="#fef08a" stroke-width="6"/>
${bezelStuds}
    </g>

    <!-- Inner Guilloche Pattern & Minute/Hour Track -->
    <g id="clock_face_details">
      <circle cx="${cx}" cy="${cy}" r="415" fill="none" stroke="#3b82f6" stroke-width="3" stroke-dasharray="10 10" opacity="0.65"/>
      <circle cx="${cx}" cy="${cy}" r="365" fill="none" stroke="#eab308" stroke-width="5" opacity="0.8"/>
      <!-- Central 12-Point Star Compass Rose -->
      <polygon points="${starPoints(cx, cy, 320, 95, 12, -90)}" fill="#1e3a8a" stroke="#eab308" stroke-width="4" opacity="0.85"/>
      <polygon points="${starPoints(cx, cy, 195, 68, 12, -75)}" fill="#0f172a" stroke="#fef08a" stroke-width="3"/>
${ticks}
    </g>

    <!-- Ornate Midnight Clock Hands (5 Minutes to Midnight — Classic New Year Countdown) -->
    <g id="clock_hands">
      <!-- Hour Hand pointing near 12 (-4 deg) -->
      <g transform="translate(${cx}, ${cy}) rotate(-4)">
        <path d="M -22 65 L -16 -245 L -32 -265 L 0 -358 L 32 -265 L 16 -245 L 22 65 Z" fill="url(#s27_gold_h)" stroke="#451a03" stroke-width="6" stroke-linejoin="round"/>
        <circle cx="0" cy="-265" r="14" fill="#0f172a" stroke="#fef08a" stroke-width="4"/>
      </g>
      <!-- Minute Hand pointing to 11:57 (-18 deg) -->
      <g transform="translate(${cx}, ${cy}) rotate(-18)">
        <path d="M -16 82 L -11 -390 L -24 -415 L 0 -512 L 24 -415 L 11 -390 L 16 82 Z" fill="url(#s27_gold_h)" stroke="#451a03" stroke-width="6" stroke-linejoin="round"/>
        <circle cx="0" cy="-412" r="11" fill="#0f172a" stroke="#fef08a" stroke-width="3.5"/>
      </g>
      <!-- Crimson Sweeping Second Hand approaching 12 (-6 deg) -->
      <g transform="translate(${cx}, ${cy}) rotate(36)">
        <line x1="0" y1="125" x2="0" y2="-495" stroke="#ef4444" stroke-width="8" stroke-linecap="round"/>
        <circle cx="0" cy="115" r="18" fill="url(#s27_ruby)" stroke="#fef08a" stroke-width="4"/>
      </g>
      <!-- Center Jewel Pinion -->
      <circle cx="${cx}" cy="${cy}" r="42" fill="url(#s27_center_glow)" stroke="#451a03" stroke-width="7"/>
      <circle cx="${cx}" cy="${cy}" r="18" fill="url(#s27_ruby)" stroke="#fef08a" stroke-width="4"/>
    </g>

    <!-- Bottom Jeweled Pendant Finial (Cleanly anchored under 6-o'clock bezel) -->
    <g id="bottom_finial">
      <polygon points="${starPoints(1500, 1875, 58, 24, 8)}" fill="url(#s27_gold_ring)" stroke="#5c3209" stroke-width="5"/>
      <circle cx="1500" cy="1875" r="22" fill="url(#s27_ruby)" stroke="#fef08a" stroke-width="4"/>
    </g>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S28: 6-in-1 Isolated Pack — 6 Distinct Festive New Year Firework Bursts
// ============================================================================
function buildS28() {
  const defs = `
    <radialGradient id="s28_gold" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="55%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#92400e"/>
    </radialGradient>
    <radialGradient id="s28_ruby" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fda4af"/>
      <stop offset="55%" stop-color="#e11d48"/>
      <stop offset="100%" stop-color="#881337"/>
    </radialGradient>
    <radialGradient id="s28_blue" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#7dd3fc"/>
      <stop offset="55%" stop-color="#0284c7"/>
      <stop offset="100%" stop-color="#1e3a8a"/>
    </radialGradient>
    <radialGradient id="s28_emerald" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#6ee7b7"/>
      <stop offset="55%" stop-color="#059669"/>
      <stop offset="100%" stop-color="#064e3b"/>
    </radialGradient>
    <radialGradient id="s28_violet" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#d8b4fe"/>
      <stop offset="55%" stop-color="#7c3aed"/>
      <stop offset="100%" stop-color="#4c1d95"/>
    </radialGradient>`;

  // 1. Chrysanthemum Gold & Amber Starburst (540, 520)
  function fw1(cx, cy) {
    let s = '';
    for (let i = 0; i < 24; i++) {
      const a = (i * 15 * Math.PI) / 180;
      const isLong = i % 2 === 0;
      const r1 = 42;
      const r2 = isLong ? 340 : 235;
      const x1 = (cx + Math.cos(a) * r1).toFixed(1);
      const y1 = (cy + Math.sin(a) * r1).toFixed(1);
      const x2 = (cx + Math.cos(a) * r2).toFixed(1);
      const y2 = (cy + Math.sin(a) * r2).toFixed(1);
      s += `    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${isLong ? '#b45309' : '#d97706'}" stroke-width="${isLong ? 12 : 8}" stroke-linecap="round"/>\n`;
      if (isLong) {
        const sx = (cx + Math.cos(a) * (r2 + 26)).toFixed(1);
        const sy = (cy + Math.sin(a) * (r2 + 26)).toFixed(1);
        s += `    <polygon points="${starPoints(Number(sx), Number(sy), 22, 9, 5)}" fill="#f59e0b" stroke="#78350f" stroke-width="3"/>\n`;
      } else {
        const dx = (cx + Math.cos(a) * (r2 + 24)).toFixed(1);
        const dy = (cy + Math.sin(a) * (r2 + 24)).toFixed(1);
        s += `    <circle cx="${dx}" cy="${dy}" r="11" fill="#facc15" stroke="#92400e" stroke-width="3"/>\n`;
      }
    }
    s += `    <circle cx="${cx}" cy="${cy}" r="36" fill="url(#s28_gold)" stroke="#78350f" stroke-width="6"/>\n`;
    return s;
  }

  // 2. Peony Crimson Ruby & Rose Ring Burst (1500, 520)
  function fw2(cx, cy) {
    let s = '';
    for (let i = 0; i < 16; i++) {
      const a = (i * 22.5 * Math.PI) / 180;
      const x1 = (cx + Math.cos(a) * 65).toFixed(1);
      const y1 = (cy + Math.sin(a) * 65).toFixed(1);
      const x2 = (cx + Math.cos(a) * 290).toFixed(1);
      const y2 = (cy + Math.sin(a) * 290).toFixed(1);
      s += `    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#be123c" stroke-width="11" stroke-linecap="round" stroke-dasharray="28 18"/>\n`;
      // Petal teardrop at tip
      const tx = (cx + Math.cos(a) * 345).toFixed(1);
      const ty = (cy + Math.sin(a) * 345).toFixed(1);
      s += `    <circle cx="${tx}" cy="${ty}" r="18" fill="#e11d48" stroke="#881337" stroke-width="4"/>\n`;
      // Inner offset ring
      const a2 = ((i * 22.5 + 11.25) * Math.PI) / 180;
      const ix = (cx + Math.cos(a2) * 195).toFixed(1);
      const iy = (cy + Math.sin(a2) * 195).toFixed(1);
      s += `    <path d="${sparklePath(Number(ix), Number(iy), 24, 24)}" fill="#fb7185" stroke="#9f1239" stroke-width="3.5"/>\n`;
    }
    s += `    <circle cx="${cx}" cy="${cy}" r="120" fill="none" stroke="#e11d48" stroke-width="6" stroke-dasharray="14 14"/>\n`;
    s += `    <polygon points="${starPoints(cx, cy, 52, 22, 8)}" fill="url(#s28_ruby)" stroke="#881337" stroke-width="4"/>\n`;
    return s;
  }

  // 3. Willow Royal Sapphire & Cyan Cascading Trails (2460, 520)
  function fw3(cx, cy) {
    let s = '';
    for (let i = 0; i < 18; i++) {
      const a = (i * 20 * Math.PI) / 180;
      const midX = cx + Math.cos(a) * 210;
      const midY = cy + Math.sin(a) * 190 - 40;
      const endX = cx + Math.cos(a) * 340;
      const endY = cy + Math.sin(a) * 310 + 75;
      s += `    <path d="M ${cx} ${cy} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}" fill="none" stroke="${i % 2 === 0 ? '#1d4ed8' : '#0284c7'}" stroke-width="10" stroke-linecap="round"/>\n`;
      s += `    <circle cx="${endX.toFixed(1)}" cy="${endY.toFixed(1)}" r="13" fill="#38bdf8" stroke="#1e3a8a" stroke-width="3.5"/>\n`;
    }
    s += `    <circle cx="${cx}" cy="${cy}" r="38" fill="url(#s28_blue)" stroke="#1e3a8a" stroke-width="6"/>\n`;
    return s;
  }

  // 4. Palm Emerald Teal & Gold Geometric Rays (540, 1480)
  function fw4(cx, cy) {
    let s = '';
    for (let i = 0; i < 12; i++) {
      const a = (i * 30 * Math.PI) / 180;
      const perp = a + Math.PI / 2;
      const p1x = (cx + Math.cos(a) * 48 + Math.cos(perp) * 14).toFixed(1);
      const p1y = (cy + Math.sin(a) * 48 + Math.sin(perp) * 14).toFixed(1);
      const p2x = (cx + Math.cos(a) * 355).toFixed(1);
      const p2y = (cy + Math.sin(a) * 355).toFixed(1);
      const p3x = (cx + Math.cos(a) * 48 - Math.cos(perp) * 14).toFixed(1);
      const p3y = (cy + Math.sin(a) * 48 - Math.sin(perp) * 14).toFixed(1);
      s += `    <polygon points="${p1x},${p1y} ${p2x},${p2y} ${p3x},${p3y}" fill="${i % 2 === 0 ? '#059669' : '#0d9488'}" stroke="#064e3b" stroke-width="4" stroke-linejoin="round"/>\n`;
      // Secondary sparkles between palm fronds
      const a2 = ((i * 30 + 15) * Math.PI) / 180;
      const sx = (cx + Math.cos(a2) * 245).toFixed(1);
      const sy = (cy + Math.sin(a2) * 245).toFixed(1);
      s += `    <circle cx="${sx}" cy="${sy}" r="14" fill="#facc15" stroke="#854d0e" stroke-width="3.5"/>\n`;
      const sx2 = (cx + Math.cos(a2) * 315).toFixed(1);
      const sy2 = (cy + Math.sin(a2) * 315).toFixed(1);
      s += `    <circle cx="${sx2}" cy="${sy2}" r="9" fill="#10b981" stroke="#064e3b" stroke-width="3"/>\n`;
    }
    s += `    <circle cx="${cx}" cy="${cy}" r="42" fill="url(#s28_emerald)" stroke="#064e3b" stroke-width="6"/>\n`;
    return s;
  }

  // 5. Crossette Violet Amethyst & Magenta Sparkler (1500, 1480)
  function fw5(cx, cy) {
    let s = '';
    for (let i = 0; i < 10; i++) {
      const a = (i * 36 * Math.PI) / 180;
      const x1 = (cx + Math.cos(a) * 52).toFixed(1);
      const y1 = (cy + Math.sin(a) * 52).toFixed(1);
      const x2 = (cx + Math.cos(a) * 260).toFixed(1);
      const y2 = (cy + Math.sin(a) * 260).toFixed(1);
      s += `    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#6d28d9" stroke-width="11" stroke-linecap="round"/>\n`;
      // Split forks at the tip (Crossette effect)
      const f1x = (Number(x2) + Math.cos(a + 0.52) * 95).toFixed(1);
      const f1y = (Number(y2) + Math.sin(a + 0.52) * 95).toFixed(1);
      const f2x = (Number(x2) + Math.cos(a - 0.52) * 95).toFixed(1);
      const f2y = (Number(y2) + Math.sin(a - 0.52) * 95).toFixed(1);
      s += `    <line x1="${x2}" y1="${y2}" x2="${f1x}" y2="${f1y}" stroke="#c026d3" stroke-width="8" stroke-linecap="round"/>\n`;
      s += `    <line x1="${x2}" y1="${y2}" x2="${f2x}" y2="${f2y}" stroke="#c026d3" stroke-width="8" stroke-linecap="round"/>\n`;
      s += `    <circle cx="${f1x}" cy="${f1y}" r="11" fill="#e879f9" stroke="#701a75" stroke-width="3"/>\n`;
      s += `    <circle cx="${f2x}" cy="${f2y}" r="11" fill="#e879f9" stroke="#701a75" stroke-width="3"/>\n`;
    }
    s += `    <polygon points="${starPoints(cx, cy, 48, 20, 10)}" fill="url(#s28_violet)" stroke="#4c1d95" stroke-width="4"/>\n`;
    return s;
  }

  // 6. Double-Ring Grand Finale Gold & Midnight Burst (2460, 1480)
  function fw6(cx, cy) {
    let s = '';
    for (let i = 0; i < 20; i++) {
      const a = (i * 18 * Math.PI) / 180;
      const x1 = (cx + Math.cos(a) * 58).toFixed(1);
      const y1 = (cy + Math.sin(a) * 58).toFixed(1);
      const x2 = (cx + Math.cos(a) * 195).toFixed(1);
      const y2 = (cy + Math.sin(a) * 195).toFixed(1);
      s += `    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1e293b" stroke-width="9" stroke-linecap="round"/>\n`;
      // Outer ring dashes
      const x3 = (cx + Math.cos(a) * 245).toFixed(1);
      const y3 = (cy + Math.sin(a) * 245).toFixed(1);
      const x4 = (cx + Math.cos(a) * 340).toFixed(1);
      const y4 = (cy + Math.sin(a) * 340).toFixed(1);
      s += `    <line x1="${x3}" y1="${y3}" x2="${x4}" y2="${y4}" stroke="#d97706" stroke-width="11" stroke-linecap="round"/>\n`;
      if (i % 2 === 0) {
        const px = (cx + Math.cos(a) * 372).toFixed(1);
        const py = (cy + Math.sin(a) * 372).toFixed(1);
        s += `    <path d="${sparklePath(Number(px), Number(py), 24, 24)}" fill="#facc15" stroke="#854d0e" stroke-width="3.5"/>\n`;
      }
    }
    s += `    <circle cx="${cx}" cy="${cy}" r="218" fill="none" stroke="#b45309" stroke-width="7" stroke-dasharray="18 14"/>\n`;
    s += `    <polygon points="${starPoints(cx, cy, 56, 24, 8)}" fill="#facc15" stroke="#1e293b" stroke-width="5"/>\n`;
    return s;
  }

  const body = `
  <g id="firework_1_gold_chrysanthemum">
${fw1(540, 520)}
  </g>
  <g id="firework_2_ruby_peony">
${fw2(1500, 520)}
  </g>
  <g id="firework_3_sapphire_willow">
${fw3(2460, 520)}
  </g>
  <g id="firework_4_emerald_palm">
${fw4(540, 1480)}
  </g>
  <g id="firework_5_violet_crossette">
${fw5(1500, 1480)}
  </g>
  <g id="firework_6_midnight_gold_finale">
${fw6(2460, 1480)}
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S29: Single Hero — Festive Party Popper Confetti & Streamer Explosion
// ============================================================================
function buildS29() {
  const defs = `
    <linearGradient id="s29_cone" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f43f5e"/>
      <stop offset="52%" stop-color="#be123c"/>
      <stop offset="100%" stop-color="#881337"/>
    </linearGradient>
    <linearGradient id="s29_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="50%" stop-color="#eab308"/>
      <stop offset="100%" stop-color="#a16207"/>
    </linearGradient>
    <linearGradient id="s29_teal" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2dd4bf"/>
      <stop offset="55%" stop-color="#0d9488"/>
      <stop offset="100%" stop-color="#115e59"/>
    </linearGradient>
    <linearGradient id="s29_indigo" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#818cf8"/>
      <stop offset="55%" stop-color="#4f46e5"/>
      <stop offset="100%" stop-color="#312e81"/>
    </linearGradient>
    <clipPath id="s29_cone_clip">
      <path d="M 0 560 L -290 -180 L 290 -180 Z"/>
    </clipPath>`;

  // Confetti rectangles & diamonds bursting outward
  const confettiRects = [
    [1290, 815, 58, 26, -32, '#f43f5e', '#881337'],
    [1480, 620, 62, 28, 22, '#0d9488', '#115e59'],
    [1720, 790, 56, 26, -48, '#eab308', '#854d0e'],
    [1940, 515, 64, 28, 18, '#4f46e5', '#312e81'],
    [2190, 740, 58, 26, -25, '#f43f5e', '#881337'],
    [1640, 1085, 60, 26, 38, '#0d9488', '#115e59'],
    [2060, 1020, 64, 28, -14, '#eab308', '#854d0e'],
    [2370, 945, 56, 26, 42, '#4f46e5', '#312e81'],
    [1860, 1320, 58, 26, -36, '#f43f5e', '#881337'],
    [2240, 1265, 60, 26, 26, '#0d9488', '#115e59'],
    [1185, 555, 54, 24, 48, '#eab308', '#854d0e'],
    [1590, 380, 56, 24, -18, '#f43f5e', '#881337'],
    [2485, 620, 56, 24, 32, '#eab308', '#854d0e'],
  ]
    .map(([x, y, w, h, rot, fill, stroke]) =>
      `      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" transform="rotate(${rot} ${x + w / 2} ${y + h / 2})" fill="${fill}" stroke="${stroke}" stroke-width="4"/>`
    )
    .join('\n');

  const confettiDots = [
    [1150, 725, 16, '#0d9488'], [1395, 495, 19, '#eab308'], [1685, 580, 15, '#4f46e5'],
    [1845, 925, 20, '#f43f5e'], [2130, 580, 18, '#0d9488'], [2335, 800, 17, '#eab308'],
    [1515, 940, 16, '#4f46e5'], [1995, 1185, 19, '#0d9488'], [2460, 1150, 16, '#f43f5e'],
    [1365, 1185, 15, '#eab308'], [1775, 360, 17, '#0d9488'], [2210, 405, 18, '#f43f5e'],
  ]
    .map(([cx, cy, r, fill]) => `      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="#1e293b" stroke-width="4"/>`)
    .join('\n');

  const body = `
  <g id="hero_party_popper_explosion">
    <!-- Party Popper Striped Cone Body (Mathematically Aligned Mouth & Cone) -->
    <g id="party_popper_cone" transform="translate(865, 1300) rotate(36)">
      <!-- Cone Base Shape -->
      <path d="M 0 560 L -290 -180 L 290 -180 Z" fill="url(#s29_cone)" stroke="#4c0519" stroke-width="12" stroke-linejoin="round"/>
      <!-- Diagonal Festive Gold & Teal Stripes clipped inside cone -->
      <g clip-path="url(#s29_cone_clip)">
        <rect x="-340" y="-120" width="680" height="105" transform="rotate(-14)" fill="url(#s29_gold)" stroke="#78350f" stroke-width="5"/>
        <rect x="-340" y="75" width="680" height="105" transform="rotate(-14)" fill="url(#s29_teal)" stroke="#115e59" stroke-width="5"/>
        <rect x="-340" y="270" width="680" height="95" transform="rotate(-14)" fill="url(#s29_gold)" stroke="#78350f" stroke-width="5"/>
        <!-- Specular Gloss Highlight -->
        <polygon points="-240,-180 -140,-180 -18,540 -42,540" fill="#ffffff" opacity="0.22"/>
      </g>
      <!-- Re-stroke cone outline crisply on top -->
      <path d="M 0 560 L -290 -180 L 290 -180 Z" fill="none" stroke="#4c0519" stroke-width="12" stroke-linejoin="round"/>

      <!-- Open Mouth Rim of Party Popper (Exact match rx=290 at y=-180) -->
      <ellipse cx="0" cy="-180" rx="290" ry="96" fill="#4c0519" stroke="#fef08a" stroke-width="12"/>
      <ellipse cx="0" cy="-180" rx="250" ry="70" fill="#1e1b4b" stroke="#f59e0b" stroke-width="5"/>
      <!-- Inner burst glow at mouth -->
      <ellipse cx="0" cy="-180" rx="168" ry="42" fill="#fde047" opacity="0.92"/>

      <!-- Bottom Tip Cap -->
      <circle cx="0" cy="560" r="34" fill="url(#s29_gold)" stroke="#4c0519" stroke-width="8"/>
    </g>

    <!-- Flowing Curling Serpentine Streamers (Emerging directly out of open mouth center ~970,1155) -->
    <g id="curling_streamers">
      <!-- Gold Upper Ribbon -->
      <path d="M 945 1135 C 1070 740, 1340 650, 1380 480 C 1420 310, 1680 340, 1785 245" fill="none" stroke="#a16207" stroke-width="32" stroke-linecap="round"/>
      <path d="M 945 1135 C 1070 740, 1340 650, 1380 480 C 1420 310, 1680 340, 1785 245" fill="none" stroke="#facc15" stroke-width="18" stroke-linecap="round"/>

      <!-- Teal Center-High Ribbon -->
      <path d="M 975 1155 C 1275 885, 1515 920, 1695 725 C 1875 530, 2140 605, 2325 465" fill="none" stroke="#115e59" stroke-width="32" stroke-linecap="round"/>
      <path d="M 975 1155 C 1275 885, 1515 920, 1695 725 C 1875 530, 2140 605, 2325 465" fill="none" stroke="#14b8a6" stroke-width="18" stroke-linecap="round"/>

      <!-- Coral Magenta Mid Ribbon -->
      <path d="M 995 1175 C 1385 1035, 1625 1155, 1885 985 C 2145 815, 2345 935, 2555 835" fill="none" stroke="#881337" stroke-width="32" stroke-linecap="round"/>
      <path d="M 995 1175 C 1385 1035, 1625 1155, 1885 985 C 2145 815, 2345 935, 2555 835" fill="none" stroke="#f43f5e" stroke-width="18" stroke-linecap="round"/>

      <!-- Royal Indigo Lower Ribbon -->
      <path d="M 1010 1195 C 1410 1245, 1635 1425, 1925 1355 C 2185 1290, 2345 1435, 2535 1395" fill="none" stroke="#312e81" stroke-width="30" stroke-linecap="round"/>
      <path d="M 1010 1195 C 1410 1245, 1635 1425, 1925 1355 C 2185 1290, 2345 1435, 2535 1395" fill="none" stroke="#6366f1" stroke-width="16" stroke-linecap="round"/>
    </g>

    <!-- Bursting Confetti Shapes & Stars -->
    <g id="confetti_burst">
${confettiRects}
${confettiDots}
      <polygon points="${starPoints(1425, 795, 58, 24, 5)}" fill="url(#s29_gold)" stroke="#78350f" stroke-width="5"/>
      <polygon points="${starPoints(2055, 735, 64, 27, 5)}" fill="url(#s29_gold)" stroke="#78350f" stroke-width="5"/>
      <polygon points="${starPoints(2420, 1230, 50, 21, 5)}" fill="url(#s29_gold)" stroke="#78350f" stroke-width="4.5"/>
      <polygon points="${starPoints(1245, 365, 44, 18, 5)}" fill="url(#s29_teal)" stroke="#115e59" stroke-width="4.5"/>
      <path d="${sparklePath(1820, 560, 54, 54)}" fill="url(#s29_gold)" stroke="#78350f" stroke-width="4.5"/>
      <path d="${sparklePath(1735, 1230, 48, 48)}" fill="url(#s29_indigo)" stroke="#312e81" stroke-width="4"/>
      <path d="${sparklePath(2525, 480, 46, 46)}" fill="url(#s29_cone)" stroke="#881337" stroke-width="4"/>
    </g>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S30: 6-in-1 Isolated Pack — 6 New Year Party Celebration Elements
// ============================================================================
function buildS30() {
  const defs = `
    <linearGradient id="s30_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="50%" stop-color="#eab308"/>
      <stop offset="100%" stop-color="#92400e"/>
    </linearGradient>
    <linearGradient id="s30_ruby" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fb7185"/>
      <stop offset="50%" stop-color="#e11d48"/>
      <stop offset="100%" stop-color="#881337"/>
    </linearGradient>
    <linearGradient id="s30_cobalt" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#60a5fa"/>
      <stop offset="50%" stop-color="#2563eb"/>
      <stop offset="100%" stop-color="#1e3a8a"/>
    </linearGradient>
    <linearGradient id="s30_emerald" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#34d399"/>
      <stop offset="50%" stop-color="#059669"/>
      <stop offset="100%" stop-color="#064e3b"/>
    </linearGradient>
    <linearGradient id="s30_violet" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#a78bfa"/>
      <stop offset="50%" stop-color="#7c3aed"/>
      <stop offset="100%" stop-color="#4c1d95"/>
    </linearGradient>
    <radialGradient id="s30_disco" cx="38%" cy="35%" r="62%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="35%" stop-color="#cbd5e1"/>
      <stop offset="72%" stop-color="#64748b"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </radialGradient>
    <clipPath id="s30_hat_clip">
      <path d="M 540 240 L 760 770 Q 540 845 320 770 Z"/>
    </clipPath>
    <clipPath id="s30_disco_clip">
      <circle cx="1500" cy="1510" r="245"/>
    </clipPath>`;

  // Disco ball mirror grid tiles (clipped to circle)
  let discoGrid = '';
  for (let x = 1255; x <= 1745; x += 54) {
    discoGrid += `      <line x1="${x}" y1="1260" x2="${x}" y2="1760" stroke="#1e293b" stroke-width="5"/>\n`;
  }
  for (let y = 1265; y <= 1755; y += 54) {
    discoGrid += `      <line x1="1250" y1="${y}" x2="1750" y2="${y}" stroke="#1e293b" stroke-width="5"/>\n`;
  }
  const discoHighlights = [
    [1363, 1373, '#ffffff'], [1417, 1373, '#fef08a'], [1471, 1427, '#ffffff'],
    [1363, 1481, '#e0f2fe'], [1525, 1481, '#ffffff'], [1417, 1535, '#fef08a'],
    [1579, 1373, '#e0f2fe'], [1579, 1535, '#ffffff'], [1471, 1589, '#cbd5e1'],
  ]
    .map(([x, y, fill]) => `      <rect x="${x}" y="${y}" width="54" height="54" fill="${fill}" opacity="0.88"/>`)
    .join('\n');

  // Sparkler wand starburst rays (2460, 1480)
  let sparklerRays = '';
  const scx = 2540;
  const scy = 1365;
  for (let i = 0; i < 16; i++) {
    const a = (i * 22.5 * Math.PI) / 180;
    const r1 = 36;
    const r2 = i % 2 === 0 ? 225 : 155;
    const x1 = (scx + Math.cos(a) * r1).toFixed(1);
    const y1 = (scy + Math.sin(a) * r1).toFixed(1);
    const x2 = (scx + Math.cos(a) * r2).toFixed(1);
    const y2 = (scy + Math.sin(a) * r2).toFixed(1);
    sparklerRays += `    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${i % 2 === 0 ? '#d97706' : '#f59e0b'}" stroke-width="${i % 2 === 0 ? 10 : 7}" stroke-linecap="round"/>\n`;
    if (i % 2 === 0) {
      const dx = (scx + Math.cos(a) * (r2 + 24)).toFixed(1);
      const dy = (scy + Math.sin(a) * (r2 + 24)).toFixed(1);
      sparklerRays += `    <circle cx="${dx}" cy="${dy}" r="11" fill="#fde047" stroke="#92400e" stroke-width="3.5"/>\n`;
    }
  }

  const body = `
  <!-- 1. Festive Striped Party Hat with Gold Pom-Pom (Top-Left) -->
  <g id="element_1_party_hat">
    <path d="M 540 240 L 760 770 Q 540 845 320 770 Z" fill="url(#s30_cobalt)" stroke="#1e3a8a" stroke-width="10" stroke-linejoin="round"/>
    <g clip-path="url(#s30_hat_clip)">
      <path d="M 280 420 L 800 320 L 800 390 L 280 490 Z" fill="url(#s30_gold)" stroke="#854d0e" stroke-width="4"/>
      <path d="M 280 585 L 800 485 L 800 555 L 280 655 Z" fill="url(#s30_ruby)" stroke="#881337" stroke-width="4"/>
      <path d="M 280 745 L 800 645 L 800 715 L 280 815 Z" fill="url(#s30_gold)" stroke="#854d0e" stroke-width="4"/>
    </g>
    <path d="M 540 240 L 760 770 Q 540 845 320 770 Z" fill="none" stroke="#1e3a8a" stroke-width="10" stroke-linejoin="round"/>
    <!-- Scalloped Gold Rim Trim -->
    <circle cx="350" cy="778" r="32" fill="url(#s30_gold)" stroke="#78350f" stroke-width="6"/>
    <circle cx="426" cy="798" r="32" fill="url(#s30_gold)" stroke="#78350f" stroke-width="6"/>
    <circle cx="502" cy="808" r="32" fill="url(#s30_gold)" stroke="#78350f" stroke-width="6"/>
    <circle cx="578" cy="808" r="32" fill="url(#s30_gold)" stroke="#78350f" stroke-width="6"/>
    <circle cx="654" cy="798" r="32" fill="url(#s30_gold)" stroke="#78350f" stroke-width="6"/>
    <circle cx="730" cy="778" r="32" fill="url(#s30_gold)" stroke="#78350f" stroke-width="6"/>
    <!-- Fluffy Star Pom-Pom on Top -->
    <polygon points="${starPoints(540, 225, 76, 48, 12)}" fill="url(#s30_gold)" stroke="#78350f" stroke-width="7"/>
    <circle cx="540" cy="225" r="30" fill="#fef9c3"/>
  </g>

  <!-- 2. Metallic Foil Balloons Trio (Top-Center) -->
  <g id="element_2_foil_balloons">
    <!-- Balloon Strings -->
    <path d="M 1345 645 Q 1370 765 1485 845" fill="none" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
    <path d="M 1665 655 Q 1630 770 1515 845" fill="none" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
    <path d="M 1500 492 Q 1520 680 1500 845" fill="none" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
    <!-- Left Ruby Round Balloon -->
    <ellipse cx="1340" cy="485" rx="126" ry="152" fill="url(#s30_ruby)" stroke="#881337" stroke-width="9"/>
    <path d="M 1275 405 Q 1295 365 1335 365" fill="none" stroke="#ffffff" stroke-width="14" stroke-linecap="round" opacity="0.72"/>
    <polygon points="1325,636 1355,636 1345,658 1335,658" fill="#be123c" stroke="#881337" stroke-width="4"/>
    <!-- Right Cobalt Round Balloon -->
    <ellipse cx="1665" cy="495" rx="126" ry="152" fill="url(#s30_cobalt)" stroke="#1e3a8a" stroke-width="9"/>
    <path d="M 1600 415 Q 1620 375 1660 375" fill="none" stroke="#ffffff" stroke-width="14" stroke-linecap="round" opacity="0.72"/>
    <polygon points="1650,646 1680,646 1670,668 1660,668" fill="#2563eb" stroke="#1e3a8a" stroke-width="4"/>
    <!-- Center Gold Foil Star Balloon -->
    <polygon points="${starPoints(1500, 390, 195, 86, 5)}" fill="url(#s30_gold)" stroke="#78350f" stroke-width="9" stroke-linejoin="round"/>
    <polygon points="${starPoints(1500, 390, 125, 52, 5)}" fill="#fef9c3" opacity="0.38"/>
    <polygon points="1486,474 1514,474 1506,498 1494,498" fill="#d97706" stroke="#78350f" stroke-width="4"/>
    <!-- Ribbon Knot -->
    <circle cx="1500" cy="845" r="18" fill="url(#s30_gold)" stroke="#78350f" stroke-width="5"/>
  </g>

  <!-- 3. Luxury Celebration Gift Box with Satin Bow (Top-Right) -->
  <g id="element_3_gift_box">
    <!-- Box Body -->
    <rect x="2225" y="455" width="470" height="370" rx="22" fill="url(#s30_emerald)" stroke="#064e3b" stroke-width="10"/>
    <!-- Vertical Gold Ribbon on Box -->
    <rect x="2420" y="455" width="80" height="370" fill="url(#s30_gold)" stroke="#78350f" stroke-width="7"/>
    <!-- Horizontal Gold Ribbon on Box -->
    <rect x="2225" y="605" width="470" height="68" fill="url(#s30_gold)" stroke="#78350f" stroke-width="7"/>
    <!-- Box Lid -->
    <rect x="2195" y="365" width="530" height="108" rx="20" fill="url(#s30_emerald)" stroke="#064e3b" stroke-width="10"/>
    <rect x="2420" y="365" width="80" height="108" fill="url(#s30_gold)" stroke="#78350f" stroke-width="7"/>
    <!-- Sculpted Satin Bow Loops -->
    <path d="M 2460 365 C 2365 215, 2235 245, 2265 345 C 2285 385, 2395 375, 2460 365 Z" fill="url(#s30_ruby)" stroke="#881337" stroke-width="9" stroke-linejoin="round"/>
    <path d="M 2460 365 C 2555 215, 2685 245, 2655 345 C 2635 385, 2525 375, 2460 365 Z" fill="url(#s30_ruby)" stroke="#881337" stroke-width="9" stroke-linejoin="round"/>
    <circle cx="2460" cy="355" r="36" fill="url(#s30_gold)" stroke="#78350f" stroke-width="7"/>
  </g>

  <!-- 4. Celebratory Party Horn Trumpet with Streamers (Bottom-Left) -->
  <g id="element_4_party_horn">
    <g transform="translate(510, 1525) rotate(-32)">
      <!-- Mouthpiece -->
      <rect x="-320" y="-28" width="90" height="56" rx="16" fill="url(#s30_gold)" stroke="#78350f" stroke-width="8"/>
      <!-- Horn Body -->
      <path d="M -230 -24 L 220 -132 L 220 132 L -230 24 Z" fill="url(#s30_violet)" stroke="#4c1d95" stroke-width="10" stroke-linejoin="round"/>
      <!-- Decorative Gold Bands -->
      <polygon points="-110,-52 -55,-65 -55,65 -110,52" fill="url(#s30_gold)" stroke="#78350f" stroke-width="5"/>
      <polygon points="45,-90 105,-104 105,104 45,90" fill="url(#s30_gold)" stroke="#78350f" stroke-width="5"/>
      <!-- Bell Rim -->
      <ellipse cx="220" cy="0" rx="44" ry="132" fill="#4c1d95" stroke="#fef08a" stroke-width="10"/>
      <ellipse cx="220" cy="0" rx="22" ry="92" fill="#1e1b4b"/>
    </g>
    <!-- Sound Blast & Stars -->
    <path d="M 735 1320 Q 810 1245 875 1275" fill="none" stroke="#e11d48" stroke-width="12" stroke-linecap="round"/>
    <path d="M 760 1385 Q 845 1355 895 1410" fill="none" stroke="#059669" stroke-width="12" stroke-linecap="round"/>
    <polygon points="${starPoints(785, 1195, 36, 15, 5)}" fill="url(#s30_gold)" stroke="#78350f" stroke-width="4"/>
    <polygon points="${starPoints(885, 1340, 28, 12, 5)}" fill="url(#s30_cobalt)" stroke="#1e3a8a" stroke-width="4"/>
  </g>

  <!-- 5. Hanging Mirror Disco Ball (Bottom-Center) -->
  <g id="element_5_disco_ball">
    <!-- Vertical Chain (Solid Stroke — Never Gradient!) -->
    <line x1="1500" y1="1125" x2="1500" y2="1245" stroke="#475569" stroke-width="12" stroke-dasharray="18 10"/>
    <rect x="1468" y="1235" width="64" height="36" rx="10" fill="url(#s30_gold)" stroke="#78350f" stroke-width="6"/>
    <!-- Mirror Sphere -->
    <circle cx="1500" cy="1510" r="245" fill="url(#s30_disco)" stroke="#0f172a" stroke-width="10"/>
    <g clip-path="url(#s30_disco_clip)">
${discoHighlights}
${discoGrid}
    </g>
    <circle cx="1500" cy="1510" r="245" fill="none" stroke="#0f172a" stroke-width="10"/>
    <!-- Reflected Light Sparkles -->
    <path d="${sparklePath(1225, 1345, 42, 42)}" fill="url(#s30_gold)" stroke="#78350f" stroke-width="4"/>
    <path d="${sparklePath(1780, 1415, 48, 48)}" fill="url(#s30_gold)" stroke="#78350f" stroke-width="4"/>
    <path d="${sparklePath(1755, 1695, 34, 34)}" fill="#38bdf8" stroke="#1e3a8a" stroke-width="3.5"/>
  </g>

  <!-- 6. New Year Sparkler Wand (Bottom-Right) -->
  <g id="element_6_sparkler_wand">
    <!-- Wire Stick & Coated Tip -->
    <line x1="2215" y1="1765" x2="2540" y2="1365" stroke="#334155" stroke-width="14" stroke-linecap="round"/>
    <line x1="2385" y1="1555" x2="2540" y2="1365" stroke="#92400e" stroke-width="24" stroke-linecap="round"/>
    <!-- Glowing Sparkler Starburst -->
${sparklerRays}
    <polygon points="${starPoints(2540, 1365, 76, 30, 8)}" fill="#fef08a" stroke="#b45309" stroke-width="5"/>
    <circle cx="2540" cy="1365" r="28" fill="#ffffff" stroke="#d97706" stroke-width="5"/>
  </g>
`;
  return wrapSvg(defs, body);
}

const ASSETS = [
  { id: 'S26', file: 'S26_champagne_bottle_flute_glasses_toast_hero_vector.svg', build: buildS26 },
  { id: 'S27', file: 'S27_midnight_countdown_ornate_pocket_clock_hero_vector.svg', build: buildS27 },
  { id: 'S28', file: 'S28_new_year_fireworks_bursts_isolated_set_vector.svg', build: buildS28 },
  { id: 'S29', file: 'S29_party_popper_confetti_explosion_hero_vector.svg', build: buildS29 },
  { id: 'S30', file: 'S30_new_year_party_celebration_elements_set_vector.svg', build: buildS30 },
];

const filterIds = process.argv.slice(2).map((s) => s.toUpperCase());
const targets = filterIds.length ? ASSETS.filter((a) => filterIds.includes(a.id)) : ASSETS;

async function main() {
  for (const item of targets) {
    const svg = item.build();
    if (/<text\b|<tspan\b|<image\b|<filter\b|<script\b|<foreignObject\b|<style\b/i.test(svg)) {
      throw new Error(`Compliance failure in ${item.file}: forbidden tag detected!`);
    }
    const outPath = path.join(OUT_DIR, item.file);
    fs.writeFileSync(outPath, svg, 'utf8');
    const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
    console.log(`Generated ${item.file} (${kb} KB)`);
  }

  if (!CHROME_PATH) {
    console.log('Chrome/Edge not found; skipping PNG previews.');
    return;
  }
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    pipe: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1500, height: 1000, deviceScaleFactor: 1 });
    for (const item of targets) {
      const svgContent = fs.readFileSync(path.join(OUT_DIR, item.file), 'utf8');
      await page.setContent(
        `<!doctype html><html><body style="margin:0;padding:0;overflow:hidden;background:#ffffff;"><div style="width:1500px;height:1000px;">${svgContent.replace(`width="${W}" height="${H}"`, 'width="1500" height="1000"')}</div></body></html>`,
        { waitUntil: 'load' }
      );
      const previewPath = path.join(OUT_DIR, `qc_preview_${item.id}.png`);
      await page.screenshot({ path: previewPath, type: 'png' });
      console.log(`Rendered preview: qc_preview_${item.id}.png`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
