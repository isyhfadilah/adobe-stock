import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_01');
fs.mkdirSync(OUT_DIR, { recursive: true });

const CHROME_PATH = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

// Helper: SVG wrapper (strictly pure vector: no <text>, no <image>, no <filter>)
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

// Helper: Phillips countersunk screw (reusable pure vector geometry)
function phillipsScrew(cx, cy, r, angleDeg = 28, theme = 'steel') {
  const rim = theme === 'brass' ? '#7a5a18' : theme === 'dark' ? '#1c2128' : '#4a5058';
  const hi = theme === 'brass' ? '#f9e39e' : theme === 'dark' ? '#636c76' : '#eef2f6';
  const mid = theme === 'brass' ? '#cfa042' : theme === 'dark' ? '#3d444d' : '#b7bfc8';
  const slot = theme === 'brass' ? '#4a350b' : '#2a2f36';
  const arm = r * 0.56;
  const sw = r * 0.19;
  return `
    <g transform="translate(${cx},${cy})">
      <circle r="${(r * 1.14).toFixed(1)}" fill="${rim}" opacity="0.55"/>
      <circle r="${r.toFixed(1)}" fill="${mid}" stroke="${hi}" stroke-width="${(r * 0.08).toFixed(1)}"/>
      <path d="M ${(-r * 0.72).toFixed(1)} ${(-r * 0.35).toFixed(1)} A ${(r * 0.8).toFixed(1)} ${(r * 0.8).toFixed(1)} 0 0 1 ${(r * 0.68).toFixed(1)} ${(-r * 0.42).toFixed(1)}" fill="none" stroke="${hi}" stroke-width="${(r * 0.1).toFixed(1)}" opacity="0.8"/>
      <g transform="rotate(${angleDeg})">
        <rect x="${(-arm).toFixed(1)}" y="${(-sw / 2).toFixed(1)}" width="${(arm * 2).toFixed(1)}" height="${sw.toFixed(1)}" rx="${(sw * 0.35).toFixed(1)}" fill="${slot}"/>
        <rect x="${(-sw / 2).toFixed(1)}" y="${(-arm).toFixed(1)}" width="${sw.toFixed(1)}" height="${(arm * 2).toFixed(1)}" rx="${(sw * 0.35).toFixed(1)}" fill="${slot}"/>
      </g>
    </g>`;
}

// Helper: Layered soft vector shadow (no raster <filter>)
function softRectShadow(x, y, w, h, rx, dx = 18, dy = 26, layers = 6, color = '#0b0e12', maxOp = 0.09) {
  let out = '';
  for (let i = layers; i >= 1; i--) {
    const spread = i * 7;
    const ox = dx * (i / layers);
    const oy = dy * (i / layers);
    const op = (maxOp * (1 - (i - 1) / (layers + 1))).toFixed(3);
    out += `    <rect x="${(x + ox - spread).toFixed(1)}" y="${(y + oy - spread).toFixed(1)}" width="${(w + spread * 2).toFixed(1)}" height="${(h + spread * 2).toFixed(1)}" rx="${(rx + spread * 0.6).toFixed(1)}" fill="${color}" opacity="${op}"/>\n`;
  }
  return out;
}

// ============================================================================
// S01: Stainless Steel Sliding Barrel Bolt Door Latch (Closest Upgraded Cousin)
// ============================================================================
function buildS01() {
  const defs = `
    <radialGradient id="s01_bg" cx="50%" cy="46%" r="65%">
      <stop offset="0%" stop-color="#6c727a"/>
      <stop offset="60%" stop-color="#535961"/>
      <stop offset="100%" stop-color="#3c4148"/>
    </radialGradient>
    <linearGradient id="s01_plate" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#e5e9ee"/>
      <stop offset="28%" stop-color="#cfd5dc"/>
      <stop offset="55%" stop-color="#b4bcc5"/>
      <stop offset="82%" stop-color="#d8dde4"/>
      <stop offset="100%" stop-color="#9aa3ad"/>
    </linearGradient>
    <linearGradient id="s01_cyl_v" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#7c848e"/>
      <stop offset="18%" stop-color="#e8edf2"/>
      <stop offset="35%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#b7c0ca"/>
      <stop offset="78%" stop-color="#7c858f"/>
      <stop offset="92%" stop-color="#aeb7c1"/>
      <stop offset="100%" stop-color="#5d646d"/>
    </linearGradient>
    <linearGradient id="s01_bracket" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#87909a"/>
      <stop offset="25%" stop-color="#e4e9ee"/>
      <stop offset="50%" stop-color="#ffffff"/>
      <stop offset="75%" stop-color="#b5bec7"/>
      <stop offset="100%" stop-color="#6c747e"/>
    </linearGradient>
    <linearGradient id="s01_knob" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#5f6770"/>
      <stop offset="28%" stop-color="#dce2e8"/>
      <stop offset="52%" stop-color="#f7f9fb"/>
      <stop offset="78%" stop-color="#9da6b0"/>
      <stop offset="100%" stop-color="#545b63"/>
    </linearGradient>
    <linearGradient id="s01_cavity" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1e2227"/>
      <stop offset="50%" stop-color="#2d3239"/>
      <stop offset="100%" stop-color="#454c54"/>
    </linearGradient>`;

  // Brushed horizontal micro-grain lines on plates
  let brushKeeper = '';
  for (let y = 700; y <= 1300; y += 16) {
    const op = ((y % 32 === 0) ? 0.08 : 0.04).toFixed(2);
    brushKeeper += `      <line x1="470" y1="${y}" x2="770" y2="${y}" stroke="#ffffff" stroke-width="2" opacity="${op}"/>\n`;
  }
  let brushMain = '';
  for (let y = 650; y <= 1350; y += 14) {
    const op = ((y % 28 === 0) ? 0.08 : 0.035).toFixed(2);
    brushMain += `      <line x1="1120" y1="${y}" x2="2520" y2="${y}" stroke="#ffffff" stroke-width="2" opacity="${op}"/>\n`;
  }

  // Knurling grooves on thumb knob
  let knurl = '';
  for (let y = 1125; y <= 1295; y += 16) {
    knurl += `      <line x1="1842" y1="${y}" x2="1958" y2="${y}" stroke="#495059" stroke-width="3" opacity="0.45"/>\n`;
    knurl += `      <line x1="1842" y1="${y + 4}" x2="1958" y2="${y + 4}" stroke="#ffffff" stroke-width="2" opacity="0.4"/>\n`;
  }

  const body = `
  <g id="background">
    <rect width="${W}" height="${H}" fill="url(#s01_bg)"/>
    <line x1="0" y1="1000" x2="${W}" y2="1000" stroke="#ffffff" stroke-width="1.5" opacity="0.06"/>
  </g>

  <!-- LEFT STRIKE / KEEPER LOOP -->
  <g id="keeper_plate">
${softRectShadow(460, 680, 320, 640, 26, 22, 34, 7, '#121519', 0.095)}
    <rect x="460" y="680" width="320" height="640" rx="26" fill="url(#s01_plate)" stroke="#eef2f6" stroke-width="4"/>
    <rect x="468" y="688" width="304" height="624" rx="20" fill="none" stroke="#7c848e" stroke-width="2" opacity="0.5"/>
    <g id="keeper_grain">
${brushKeeper}
    </g>
    ${phillipsScrew(620, 775, 40, 22, 'steel')}
    ${phillipsScrew(620, 1225, 40, -34, 'steel')}

    <!-- Arched staple loop -->
    <rect x="454" y="886" width="332" height="248" rx="18" fill="#1b1f24" opacity="0.32"/>
    <rect x="454" y="864" width="332" height="272" rx="18" fill="url(#s01_cyl_v)" stroke="#5b636d" stroke-width="3"/>
    <rect x="488" y="878" width="264" height="244" rx="12" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.45"/>
    <line x1="460" y1="900" x2="780" y2="900" stroke="#ffffff" stroke-width="5" opacity="0.65"/>
    <line x1="460" y1="1102" x2="780" y2="1102" stroke="#3c424a" stroke-width="5" opacity="0.55"/>
  </g>

  <!-- RIGHT MAIN BARREL BOLT ASSEMBLY -->
  <g id="main_bolt_assembly">
${softRectShadow(1110, 635, 1420, 730, 30, 26, 38, 8, '#101317', 0.1)}
    <!-- Main Stainless Baseplate -->
    <rect x="1110" y="635" width="1420" height="730" rx="30" fill="url(#s01_plate)" stroke="#f0f4f8" stroke-width="5"/>
    <rect x="1120" y="645" width="1400" height="710" rx="24" fill="none" stroke="#7a828c" stroke-width="2.5" opacity="0.55"/>
    <g id="main_grain">
${brushMain}
    </g>

    <!-- 4 Corner Countersunk Mounting Screws -->
    ${phillipsScrew(1225, 745, 42, 35, 'steel')}
    ${phillipsScrew(2415, 745, 42, -18, 'steel')}
    ${phillipsScrew(1225, 1255, 42, -40, 'steel')}
    ${phillipsScrew(2415, 1255, 42, 15, 'steel')}

    <!-- Recessed Locking Track & Dual Notches -->
    <path d="M 1640 945 L 2220 945 A 36 36 0 0 1 2256 981 L 2256 1019 A 36 36 0 0 1 2220 1055 L 2145 1055 L 2145 1195 A 36 36 0 0 1 2109 1231 L 2075 1231 A 36 36 0 0 1 2039 1195 L 2039 1055 L 1955 1055 L 1955 1195 A 36 36 0 0 1 1919 1231 L 1885 1231 A 36 36 0 0 1 1849 1195 L 1849 1055 L 1640 1055 Z" fill="url(#s01_cavity)" stroke="#68707a" stroke-width="4"/>
    <path d="M 1644 1055 L 1849 1055 M 1955 1055 L 2039 1055 M 2145 1055 L 2220 1055" stroke="#eef2f6" stroke-width="3" opacity="0.65"/>

    <!-- Bolt Rod Shadow on Plate -->
    <rect x="920" y="932" width="1440" height="170" rx="45" fill="#161a1f" opacity="0.34"/>

    <!-- Horizontal Cylindrical Sliding Bolt Rod -->
    <path d="M 940 916 L 2330 916 Q 2368 916 2368 954 L 2368 1046 Q 2368 1084 2330 1084 L 940 1084 L 902 1056 L 902 944 Z" fill="url(#s01_cyl_v)" stroke="#58606a" stroke-width="3.5"/>
    <!-- Chamfered Left Bolt Tip -->
    <path d="M 940 916 L 902 944 L 902 1056 L 940 1084 Z" fill="#8f98a3" opacity="0.55"/>
    <line x1="940" y1="918" x2="940" y2="1082" stroke="#ffffff" stroke-width="3" opacity="0.7"/>
    <!-- Specular Rod Highlight -->
    <rect x="945" y="948" width="1405" height="24" rx="12" fill="#ffffff" opacity="0.52"/>

    <!-- Left Guide Bridge Bracket -->
    <rect x="1190" y="852" width="380" height="312" rx="18" fill="#171b20" opacity="0.28"/>
    <rect x="1182" y="838" width="380" height="324" rx="18" fill="url(#s01_cyl_v)" stroke="#5c646e" stroke-width="3.5"/>
    <rect x="1196" y="852" width="352" height="296" rx="12" fill="none" stroke="#ffffff" stroke-width="2.5" opacity="0.45"/>
    <line x1="1186" y1="882" x2="1558" y2="882" stroke="#ffffff" stroke-width="4" opacity="0.6"/>
    <line x1="1186" y1="1118" x2="1558" y2="1118" stroke="#424952" stroke-width="4" opacity="0.5"/>

    <!-- Right Guide Bridge Bracket -->
    <rect x="2200" y="852" width="210" height="312" rx="18" fill="#171b20" opacity="0.28"/>
    <rect x="2192" y="838" width="210" height="324" rx="18" fill="url(#s01_cyl_v)" stroke="#5c646e" stroke-width="3.5"/>
    <rect x="2206" y="852" width="182" height="296" rx="12" fill="none" stroke="#ffffff" stroke-width="2.5" opacity="0.45"/>
    <line x1="2196" y1="882" x2="2398" y2="882" stroke="#ffffff" stroke-width="4" opacity="0.6"/>
    <line x1="2196" y1="1118" x2="2398" y2="1118" stroke="#424952" stroke-width="4" opacity="0.5"/>

    <!-- Knurled Thumb Knob & Stem -->
    <rect x="1844" y="1116" width="128" height="224" rx="28" fill="#111418" opacity="0.22"/>
    <!-- Stem -->
    <rect x="1872" y="1024" width="56" height="96" rx="10" fill="url(#s01_knob)" stroke="#515861" stroke-width="3"/>
    <!-- Cylindrical Handle -->
    <rect x="1836" y="1102" width="128" height="224" rx="28" fill="url(#s01_knob)" stroke="#4c535c" stroke-width="4"/>
    <g id="knob_knurl">
${knurl}
    </g>
    <!-- Bottom Cap Bevel -->
    <rect x="1844" y="1296" width="112" height="22" rx="11" fill="#e6ebf0" opacity="0.65"/>
    <circle cx="1900" cy="1000" r="24" fill="url(#s01_bracket)" stroke="#5c646e" stroke-width="3"/>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S02: Brushed Brass Deadbolt & Key Cylinder Architectural Blueprint
// ============================================================================
function buildS02() {
  const defs = `
    <linearGradient id="s02_bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b1829"/>
      <stop offset="55%" stop-color="#11243d"/>
      <stop offset="100%" stop-color="#091321"/>
    </linearGradient>
    <linearGradient id="s02_brass_diag" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fceab2"/>
      <stop offset="28%" stop-color="#dfb152"/>
      <stop offset="56%" stop-color="#b48126"/>
      <stop offset="82%" stop-color="#ebd080"/>
      <stop offset="100%" stop-color="#875d16"/>
    </linearGradient>
    <linearGradient id="s02_brass_v" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#8d6217"/>
      <stop offset="22%" stop-color="#f7df99"/>
      <stop offset="46%" stop-color="#d7a747"/>
      <stop offset="76%" stop-color="#9d701e"/>
      <stop offset="100%" stop-color="#6b480c"/>
    </linearGradient>
    <linearGradient id="s02_steel_v" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#6f8296"/>
      <stop offset="30%" stop-color="#d6e2ee"/>
      <stop offset="65%" stop-color="#8da1b5"/>
      <stop offset="100%" stop-color="#4e5f70"/>
    </linearGradient>`;

  // Architectural blueprint grid
  let grid = '';
  for (let x = 0; x <= W; x += 60) {
    const major = x % 300 === 0;
    grid += `    <line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#38bdf8" stroke-width="${major ? 1.8 : 0.8}" opacity="${major ? 0.16 : 0.06}"/>\n`;
  }
  for (let y = 0; y <= H; y += 60) {
    const major = y % 300 === 0;
    grid += `    <line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#38bdf8" stroke-width="${major ? 1.8 : 0.8}" opacity="${major ? 0.16 : 0.06}"/>\n`;
  }

  // 5 Pin-tumbler chambers in cutaway
  const pinHeights = [82, 54, 96, 66, 86];
  let pins = '';
  for (let i = 0; i < 5; i++) {
    const px = 1480 + i * 86;
    const hTop = pinHeights[i];
    const hBot = 165 - hTop;
    // Spring zigzag
    let springPath = `M ${px + 18} 680`;
    for (let s = 0; s < 5; s++) {
      const sy = 695 + s * 22;
      springPath += ` L ${px + (s % 2 === 0 ? 4 : 32)} ${sy}`;
    }
    springPath += ` L ${px + 18} 805`;
    pins += `
      <!-- Chamber ${i + 1} -->
      <rect x="${px}" y="670" width="36" height="330" rx="6" fill="#091321" stroke="#38bdf8" stroke-width="1.5" opacity="0.7"/>
      <path d="${springPath}" fill="none" stroke="#93c5fd" stroke-width="3.5" stroke-linejoin="round"/>
      <rect x="${px + 5}" y="${808}" width="26" height="${hTop}" rx="4" fill="url(#s02_brass_v)" stroke="#6b480c" stroke-width="1.5"/>
      <rect x="${px + 5}" y="${812 + hTop}" width="26" height="${hBot}" rx="4" fill="url(#s02_steel_v)" stroke="#475569" stroke-width="1.5"/>`;
  }

  const body = `
  <g id="blueprint_bg">
    <rect width="${W}" height="${H}" fill="url(#s02_bg)"/>
${grid}
    <!-- Outer Technical Drafting Frame -->
    <rect x="80" y="80" width="2840" height="1840" fill="none" stroke="#38bdf8" stroke-width="2.5" opacity="0.35"/>
    <rect x="96" y="96" width="2808" height="1808" fill="none" stroke="#38bdf8" stroke-width="1" opacity="0.2"/>
    <!-- Corner registration marks -->
    <path d="M 130 170 L 170 170 M 150 150 L 150 190 M 2830 170 L 2870 170 M 2850 150 L 2850 190 M 130 1830 L 170 1830 M 150 1810 L 150 1850 M 2830 1830 L 2870 1830 M 2850 1810 L 2850 1850" stroke="#7dd3fc" stroke-width="2.5" opacity="0.5"/>
  </g>

  <!-- DIMENSION PROJECTION LINES (Pure Geometry, Zero Text) -->
  <g id="cad_guides" stroke="#38bdf8" stroke-width="2" opacity="0.45">
    <line x1="700" y1="300" x2="700" y2="1620" stroke-dasharray="14 10"/>
    <line x1="280" y1="900" x2="2740" y2="900" stroke-dasharray="18 10"/>
    <!-- Top dimension bar -->
    <line x1="1380" y1="470" x2="2620" y2="470"/>
    <line x1="1380" y1="450" x2="1380" y2="620"/>
    <line x1="2620" y1="450" x2="2620" y2="790"/>
    <polygon points="1380,470 1406,460 1406,480" fill="#38bdf8"/>
    <polygon points="2620,470 2594,460 2594,480" fill="#38bdf8"/>
  </g>

  <!-- LEFT: FRONT BRASS DEADBOLT ESCUTCHEON & KEYWAY -->
  <g id="front_rosette">
    <circle cx="718" cy="924" r="355" fill="#040a12" opacity="0.55"/>
    <!-- Outer Beveled Brass Rosette -->
    <circle cx="700" cy="900" r="350" fill="url(#s02_brass_diag)" stroke="#fceab2" stroke-width="5"/>
    <circle cx="700" cy="900" r="308" fill="none" stroke="#6b480c" stroke-width="6" opacity="0.6"/>
    <circle cx="700" cy="900" r="292" fill="url(#s02_brass_v)" stroke="#f8e3a1" stroke-width="3"/>
    <!-- Inner Cylinder Collar -->
    <circle cx="700" cy="900" r="185" fill="#162231" stroke="#fceab2" stroke-width="4"/>
    <circle cx="700" cy="900" r="158" fill="url(#s02_brass_diag)" stroke="#7c5615" stroke-width="4"/>
    <circle cx="700" cy="900" r="134" fill="none" stroke="#fff4cc" stroke-width="2.5" opacity="0.65"/>
    <!-- Precision Keyhole Profile -->
    <path d="M 684 802 L 716 802 L 716 862 L 732 878 L 732 912 L 714 928 L 714 998 L 686 998 L 686 942 L 670 924 L 670 890 L 684 874 Z" fill="#0b131e" stroke="#6b480c" stroke-width="3"/>
    <!-- Mounting Screws -->
    ${phillipsScrew(700, 650, 28, 12, 'brass')}
    ${phillipsScrew(700, 1150, 28, -24, 'brass')}
  </g>

  <!-- RIGHT: CUTAWAY MECHANICAL DEADBOLT HOUSING & EXTENDED BOLT -->
  <g id="deadbolt_cutaway">
${softRectShadow(1380, 620, 880, 560, 28, 22, 32, 6, '#030810', 0.14)}
    <!-- Steel Lock Body Housing -->
    <rect x="1380" y="620" width="880" height="560" rx="28" fill="#182b44" stroke="#7dd3fc" stroke-width="4"/>
    <rect x="1400" y="640" width="840" height="520" rx="18" fill="#0e1c30" stroke="#38bdf8" stroke-width="1.8" opacity="0.75"/>

    <!-- Pin-Tumbler Cutaway Section -->
    <g id="tumbler_pins">
${pins}
    </g>

    <!-- Shear Line Indicator -->
    <line x1="1450" y1="900" x2="1950" y2="900" stroke="#f59e0b" stroke-width="3" stroke-dasharray="10 6" opacity="0.85"/>

    <!-- Actuator Cam Wheel -->
    <circle cx="2075" cy="900" r="108" fill="url(#s02_steel_v)" stroke="#e2e8f0" stroke-width="4"/>
    <circle cx="2075" cy="900" r="46" fill="#0e1c30" stroke="#38bdf8" stroke-width="3"/>
    <rect x="2060" y="792" width="30" height="216" rx="8" fill="url(#s02_brass_v)" opacity="0.85"/>

    <!-- Heavy Extended Brass Deadbolt Throw -->
    <rect x="2260" y="788" width="360" height="224" rx="18" fill="url(#s02_brass_v)" stroke="#fceab2" stroke-width="4"/>
    <!-- Hardened Anti-Saw Steel Core Insert inside Bolt -->
    <rect x="2310" y="876" width="265" height="48" rx="12" fill="url(#s02_steel_v)" stroke="#475569" stroke-width="2.5"/>
    <!-- Faceplate Strike Edge -->
    <rect x="2240" y="560" width="44" height="680" rx="10" fill="url(#s02_brass_diag)" stroke="#fceab2" stroke-width="3.5"/>
    ${phillipsScrew(2262, 622, 16, 45, 'brass')}
    ${phillipsScrew(2262, 1178, 16, -20, 'brass')}
  </g>

  <!-- BOTTOM: MATCHING BRASS HOUSE KEY PROFILE -->
  <g id="brass_key">
    <!-- Shadow -->
    <path d="M 656 1428 A 122 122 0 1 0 656 1522 L 680 1522 L 680 1510 L 855 1510 L 895 1485 L 920 1510 L 965 1510 L 1005 1478 L 1030 1510 L 1075 1510 L 1110 1482 L 1135 1510 L 1185 1510 L 1225 1468 L 1185 1428 L 680 1428 Z" fill="#040a12" opacity="0.45" transform="translate(14,18)"/>
    <!-- Key Body (symmetric round bow smoothly joined to shoulder & blade) -->
    <path d="M 656 1428 A 122 122 0 1 0 656 1522 L 680 1522 L 680 1510 L 855 1510 L 895 1485 L 920 1510 L 965 1510 L 1005 1478 L 1030 1510 L 1075 1510 L 1110 1482 L 1135 1510 L 1185 1510 L 1225 1468 L 1185 1428 L 680 1428 Z" fill="url(#s02_brass_diag)" stroke="#fceab2" stroke-width="4" stroke-linejoin="round"/>
    <!-- Key Bow Hole -->
    <circle cx="496" cy="1475" r="36" fill="#0e1c30" stroke="#875d16" stroke-width="5"/>
    <!-- Key Blade Milling Groove -->
    <rect x="685" y="1454" width="485" height="14" rx="7" fill="#875d16" opacity="0.65"/>
    <line x1="685" y1="1444" x2="1180" y2="1444" stroke="#fff4cc" stroke-width="3" opacity="0.7"/>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S03: Heavy-Duty Gunmetal Padlock & Hinged Steel Door Hasp (Warm Ivory Studio)
// ============================================================================
function buildS03() {
  const defs = `
    <radialGradient id="s03_bg" cx="50%" cy="46%" r="65%">
      <stop offset="0%" stop-color="#f8f6f0"/>
      <stop offset="65%" stop-color="#ece7dc"/>
      <stop offset="100%" stop-color="#ddd5c5"/>
    </radialGradient>
    <linearGradient id="s03_gunmetal" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4b535e"/>
      <stop offset="35%" stop-color="#323840"/>
      <stop offset="72%" stop-color="#23282e"/>
      <stop offset="100%" stop-color="#171b20"/>
    </linearGradient>
    <linearGradient id="s03_gunmetal_h" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#58616e"/>
      <stop offset="25%" stop-color="#3a414a"/>
      <stop offset="75%" stop-color="#252a30"/>
      <stop offset="100%" stop-color="#1a1e23"/>
    </linearGradient>
    <linearGradient id="s03_copper" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#8c4a27"/>
      <stop offset="25%" stop-color="#df8c5c"/>
      <stop offset="50%" stop-color="#f6b58a"/>
      <stop offset="78%" stop-color="#b86538"/>
      <stop offset="100%" stop-color="#6e371a"/>
    </linearGradient>
    <linearGradient id="s03_shackle" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#7c858f"/>
      <stop offset="30%" stop-color="#e5ebf0"/>
      <stop offset="55%" stop-color="#ffffff"/>
      <stop offset="80%" stop-color="#9aa3ad"/>
      <stop offset="100%" stop-color="#5d656e"/>
    </linearGradient>`;

  const body = `
  <g id="studio_ivory_bg">
    <rect width="${W}" height="${H}" fill="url(#s03_bg)"/>
    <!-- Subtle architectural wood-door seam line -->
    <line x1="1500" y1="0" x2="1500" y2="${H}" stroke="#b8ae9c" stroke-width="4" opacity="0.55"/>
    <line x1="1505" y1="0" x2="1505" y2="${H}" stroke="#ffffff" stroke-width="2" opacity="0.7"/>
  </g>

  <!-- HINGED STEEL DOOR HASP -->
  <g id="door_hasp">
    <!-- Left Mounting Plate -->
${softRectShadow(540, 520, 480, 440, 28, 18, 28, 6, '#383024', 0.085)}
    <rect x="540" y="520" width="480" height="440" rx="28" fill="url(#s03_gunmetal)" stroke="#687280" stroke-width="4"/>
    <rect x="558" y="538" width="444" height="404" rx="18" fill="none" stroke="#15181c" stroke-width="2.5" opacity="0.7"/>
    <!-- 4 Hex-Head Bolts -->
    ${phillipsScrew(635, 615, 34, 15, 'dark')}
    ${phillipsScrew(915, 615, 34, -22, 'dark')}
    ${phillipsScrew(635, 865, 34, -18, 'dark')}
    ${phillipsScrew(915, 865, 34, 30, 'dark')}

    <!-- Right Hinged Hasp Strap -->
${softRectShadow(1055, 570, 1260, 340, 34, 22, 32, 6, '#383024', 0.09)}
    <path d="M 1055 570 L 2180 570 Q 2315 570 2315 740 Q 2315 910 2180 910 L 1055 910 Z" fill="url(#s03_gunmetal_h)" stroke="#6c7685" stroke-width="4"/>
    <!-- Raised Ribbing along Strap -->
    <rect x="1145" y="635" width="760" height="44" rx="22" fill="#464f5c" stroke="#1c2127" stroke-width="3"/>
    <rect x="1145" y="801" width="760" height="44" rx="22" fill="#464f5c" stroke="#1c2127" stroke-width="3"/>

    <!-- Center Hinge Knuckle -->
    <rect x="995" y="535" width="90" height="410" rx="18" fill="url(#s03_copper)" stroke="#5c2d14" stroke-width="4"/>
    <line x1="998" y1="670" x2="1082" y2="670" stroke="#4a220e" stroke-width="5"/>
    <line x1="998" y1="810" x2="1082" y2="810" stroke="#4a220e" stroke-width="5"/>

    <!-- Staple Slot & Raised Steel U-Staple -->
    <rect x="2005" y="655" width="175" height="170" rx="22" fill="#111418" stroke="#5d6673" stroke-width="4"/>
    <rect x="2048" y="625" width="88" height="230" rx="44" fill="url(#s03_shackle)" stroke="#4c535c" stroke-width="4"/>
    <rect x="2074" y="685" width="36" height="110" rx="18" fill="#181c21"/>
  </g>

  <!-- HEAVY-DUTY GUNMETAL & COPPER PADLOCK -->
  <g id="padlock">
    <!-- Padlock Drop Shadow -->
${softRectShadow(1750, 1085, 680, 620, 64, 24, 34, 7, '#383024', 0.095)}

    <!-- Hardened Steel U-Shackle looping through Staple -->
    <path d="M 1915 1110 L 1915 920 A 175 175 0 0 1 2265 920 L 2265 1110" fill="none" stroke="#495059" stroke-width="76" stroke-linecap="round"/>
    <path d="M 1915 1110 L 1915 920 A 175 175 0 0 1 2265 920 L 2265 1110" fill="none" stroke="url(#s03_shackle)" stroke-width="62" stroke-linecap="round"/>
    <path d="M 1906 1085 L 1906 920 A 184 184 0 0 1 2090 736" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity="0.65"/>
    <!-- Front Staple Bridge Interlocking Over Top of Shackle -->
    <path d="M 2048 708 L 2048 812 A 44 44 0 0 0 2136 812 L 2136 708 Z" fill="url(#s03_shackle)" stroke="#4c535c" stroke-width="4"/>
    <line x1="2050" y1="712" x2="2134" y2="712" stroke="#181c21" stroke-width="4" opacity="0.45"/>

    <!-- Padlock Armor Body -->
    <rect x="1750" y="1085" width="680" height="620" rx="64" fill="url(#s03_gunmetal)" stroke="#687280" stroke-width="5"/>
    <!-- Inner Chamfered Armor Panel -->
    <rect x="1786" y="1122" width="608" height="546" rx="44" fill="none" stroke="#4f5866" stroke-width="3.5"/>

    <!-- Twin Brushed Copper Security Bands -->
    <rect x="1750" y="1195" width="680" height="56" fill="url(#s03_copper)" stroke="#5c2d14" stroke-width="3"/>
    <rect x="1750" y="1540" width="680" height="56" fill="url(#s03_copper)" stroke="#5c2d14" stroke-width="3"/>

    <!-- Center Recessed Brass/Copper Keyhole Escutcheon -->
    <circle cx="2090" cy="1395" r="106" fill="#181c21" stroke="#687280" stroke-width="4"/>
    <circle cx="2090" cy="1395" r="82" fill="url(#s03_copper)" stroke="#5c2d14" stroke-width="4"/>
    <circle cx="2090" cy="1376" r="24" fill="#111418"/>
    <path d="M 2076 1388 L 2104 1388 L 2112 1450 L 2068 1450 Z" fill="#111418"/>

    <!-- Corner Armor Rivets -->
    <circle cx="1822" cy="1152" r="14" fill="#8b95a3" stroke="#181c21" stroke-width="3"/>
    <circle cx="2358" cy="1152" r="14" fill="#8b95a3" stroke="#181c21" stroke-width="3"/>
    <circle cx="1822" cy="1638" r="14" fill="#8b95a3" stroke="#181c21" stroke-width="3"/>
    <circle cx="2358" cy="1638" r="14" fill="#8b95a3" stroke="#181c21" stroke-width="3"/>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S04: Architectural Ball-Bearing Butt Door Hinge & Wood Screws (CAD Drafting)
// ============================================================================
function buildS04() {
  const defs = `
    <linearGradient id="s04_bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f2f6f9"/>
      <stop offset="60%" stop-color="#e4ecf2"/>
      <stop offset="100%" stop-color="#d5e1ea"/>
    </linearGradient>
    <linearGradient id="s04_nickel_leaf" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f3f6f9"/>
      <stop offset="32%" stop-color="#d3dce4"/>
      <stop offset="64%" stop-color="#b4c0cc"/>
      <stop offset="100%" stop-color="#d9e1e8"/>
    </linearGradient>
    <linearGradient id="s04_barrel" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#64748b"/>
      <stop offset="22%" stop-color="#e2e8f0"/>
      <stop offset="44%" stop-color="#ffffff"/>
      <stop offset="72%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#475569"/>
    </linearGradient>
    <linearGradient id="s04_washer" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#334155"/>
      <stop offset="45%" stop-color="#cbd5e1"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>`;

  // Subtle CAD drafting grid
  let grid = '';
  for (let x = 0; x <= W; x += 80) {
    const major = x % 400 === 0;
    grid += `    <line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#0284c7" stroke-width="${major ? 1.5 : 0.7}" opacity="${major ? 0.14 : 0.05}"/>\n`;
  }
  for (let y = 0; y <= H; y += 80) {
    const major = y % 400 === 0;
    grid += `    <line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#0284c7" stroke-width="${major ? 1.5 : 0.7}" opacity="${major ? 0.14 : 0.05}"/>\n`;
  }

  // Countersunk screw hole helper (empty hole with beveled rim)
  function countersunkHole(cx, cy) {
    return `
      <g transform="translate(${cx},${cy})">
        <circle r="48" fill="#8fa0b0" stroke="#ffffff" stroke-width="3"/>
        <circle r="32" fill="#d9e4ec" stroke="#475569" stroke-width="3"/>
        <line x1="-62" y1="0" x2="62" y2="0" stroke="#0284c7" stroke-width="1.5" opacity="0.45"/>
        <line x1="0" y1="-62" x2="0" y2="62" stroke="#0284c7" stroke-width="1.5" opacity="0.45"/>
      </g>`;
  }

  // Helical wood screw side-profile helper
  function woodScrewSide(cx, topY) {
    let threads = '';
    for (let i = 0; i < 11; i++) {
      const ty = topY + 195 + i * 34;
      const hw = i < 9 ? 36 : (36 - (i - 8) * 11);
      threads += `      <polygon points="${cx - hw},${ty} ${cx + hw},${ty - 12} ${cx + hw},${ty + 4} ${cx - hw},${ty + 16}" fill="url(#s04_barrel)" stroke="#475569" stroke-width="2"/>\n`;
    }
    return `
      <g id="wood_screw_side_${cx}">
        <!-- Flat Countersunk Head -->
        <polygon points="${cx - 72},${topY} ${cx + 72},${topY} ${cx + 28},${topY + 56} ${cx - 28},${topY + 56}" fill="url(#s04_barrel)" stroke="#334155" stroke-width="3"/>
        <!-- Unthreaded Shank -->
        <rect x="${cx - 26}" y="${topY + 56}" width="52" height="145" fill="url(#s04_barrel)" stroke="#334155" stroke-width="2.5"/>
        <!-- Tapered Point Core -->
        <polygon points="${cx - 26},${topY + 200} ${cx + 26},${topY + 200} ${cx + 20},${topY + 530} ${cx},${topY + 610} ${cx - 20},${topY + 530}" fill="url(#s04_barrel)" stroke="#334155" stroke-width="2.5"/>
${threads}
      </g>`;
  }

  const body = `
  <g id="cad_drafting_bg">
    <rect width="${W}" height="${H}" fill="url(#s04_bg)"/>
${grid}
    <rect x="75" y="75" width="2850" height="1850" fill="none" stroke="#0284c7" stroke-width="2" opacity="0.28"/>
  </g>

  <!-- CAD AXIS & PROJECTION LINES (Zero Text) -->
  <g id="cad_axes" stroke="#0284c7" stroke-width="2" opacity="0.45">
    <line x1="1200" y1="180" x2="1200" y2="1820" stroke-dasharray="18 10"/>
    <line x1="360" y1="1000" x2="2040" y2="1000" stroke-dasharray="18 10"/>
    <!-- Width dimension bar -->
    <line x1="480" y1="265" x2="1920" y2="265"/>
    <line x1="480" y1="240" x2="480" y2="380"/>
    <line x1="1920" y1="240" x2="1920" y2="380"/>
    <polygon points="480,265 508,255 508,275" fill="#0284c7"/>
    <polygon points="1920,265 1892,255 1892,275" fill="#0284c7"/>
  </g>

  <!-- UNFOLDED 5-KNUCKLE BALL-BEARING BUTT DOOR HINGE -->
  <g id="butt_hinge">
${softRectShadow(480, 390, 1440, 1220, 26, 20, 30, 6, '#1e293b', 0.08)}

    <!-- Left Hinge Leaf -->
    <rect x="480" y="390" width="645" height="1220" rx="22" fill="url(#s04_nickel_leaf)" stroke="#475569" stroke-width="4.5"/>
    <rect x="496" y="406" width="613" height="1188" rx="14" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.7"/>
    <!-- Left Leaf 4 Staggered Countersunk Holes -->
    ${countersunkHole(660, 560)}
    ${countersunkHole(920, 815)}
    ${countersunkHole(920, 1185)}
    ${countersunkHole(660, 1440)}

    <!-- Right Hinge Leaf -->
    <rect x="1275" y="390" width="645" height="1220" rx="22" fill="url(#s04_nickel_leaf)" stroke="#475569" stroke-width="4.5"/>
    <rect x="1291" y="406" width="613" height="1188" rx="14" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.7"/>
    <!-- Right Leaf 4 Staggered Countersunk Holes -->
    ${countersunkHole(1740, 560)}
    ${countersunkHole(1480, 815)}
    ${countersunkHole(1480, 1185)}
    ${countersunkHole(1740, 1440)}

    <!-- Central 5-Knuckle Barrel & Ball-Bearing Washers -->
    <!-- Top & Bottom Domed Pin Caps -->
    <path d="M 1138 390 Q 1200 342 1262 390 Z" fill="url(#s04_barrel)" stroke="#334155" stroke-width="3.5"/>
    <path d="M 1138 1610 Q 1200 1658 1262 1610 Z" fill="url(#s04_barrel)" stroke="#334155" stroke-width="3.5"/>

    <!-- Knuckle 1 -->
    <rect x="1122" y="390" width="156" height="232" rx="6" fill="url(#s04_barrel)" stroke="#334155" stroke-width="3.5"/>
    <!-- Ball-Bearing Washer 1 -->
    <rect x="1116" y="622" width="168" height="28" rx="5" fill="url(#s04_washer)" stroke="#1e293b" stroke-width="2.5"/>
    <!-- Knuckle 2 -->
    <rect x="1122" y="650" width="156" height="225" rx="6" fill="url(#s04_barrel)" stroke="#334155" stroke-width="3.5"/>
    <!-- Knuckle 3 (Center) -->
    <rect x="1122" y="875" width="156" height="250" rx="6" fill="url(#s04_barrel)" stroke="#334155" stroke-width="3.5"/>
    <!-- Knuckle 4 -->
    <rect x="1122" y="1125" width="156" height="225" rx="6" fill="url(#s04_barrel)" stroke="#334155" stroke-width="3.5"/>
    <!-- Ball-Bearing Washer 2 -->
    <rect x="1116" y="1350" width="168" height="28" rx="5" fill="url(#s04_washer)" stroke="#1e293b" stroke-width="2.5"/>
    <!-- Knuckle 5 -->
    <rect x="1122" y="1378" width="156" height="232" rx="6" fill="url(#s04_barrel)" stroke="#334155" stroke-width="3.5"/>
  </g>

  <!-- RIGHT SPEC PANEL: MATCHING WOOD SCREWS (KNOLLING LAYOUT) -->
  <g id="fastener_specs">
    <rect x="2140" y="390" width="460" height="1220" rx="24" fill="#ffffff" opacity="0.45" stroke="#0284c7" stroke-width="2" stroke-dasharray="10 8"/>
    ${woodScrewSide(2285, 490)}
    ${woodScrewSide(2465, 490)}
    <!-- Top-down Screw Head Views -->
    ${phillipsScrew(2285, 1340, 56, 0, 'steel')}
    ${phillipsScrew(2465, 1340, 56, 45, 'steel')}
    <!-- Geometric CAD alignment rings -->
    <circle cx="2285" cy="1340" r="76" fill="none" stroke="#0284c7" stroke-width="1.5" stroke-dasharray="8 6" opacity="0.5"/>
    <circle cx="2465" cy="1340" r="76" fill="none" stroke="#0284c7" stroke-width="1.5" stroke-dasharray="8 6" opacity="0.5"/>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S05: Modern Smart Keypad & Biometric Door Lever Lock (Dark Studio Vector)
// ============================================================================
function buildS05() {
  const defs = `
    <radialGradient id="s05_bg" cx="50%" cy="44%" r="65%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="60%" stop-color="#111827"/>
      <stop offset="100%" stop-color="#070b14"/>
    </radialGradient>
    <linearGradient id="s05_body" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#333c4a"/>
      <stop offset="28%" stop-color="#1c222b"/>
      <stop offset="72%" stop-color="#11151b"/>
      <stop offset="100%" stop-color="#222934"/>
    </linearGradient>
    <linearGradient id="s05_rim" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#475569"/>
      <stop offset="30%" stop-color="#cbd5e1"/>
      <stop offset="55%" stop-color="#64748b"/>
      <stop offset="85%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#334155"/>
    </linearGradient>
    <linearGradient id="s05_glass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e2633"/>
      <stop offset="45%" stop-color="#0d1219"/>
      <stop offset="100%" stop-color="#141b26"/>
    </linearGradient>
    <linearGradient id="s05_lever" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#94a3b8"/>
      <stop offset="22%" stop-color="#e2e8f0"/>
      <stop offset="48%" stop-color="#64748b"/>
      <stop offset="82%" stop-color="#334155"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
    <radialGradient id="s05_emerald_glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#34d399" stop-opacity="0.42"/>
      <stop offset="55%" stop-color="#10b981" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#10b981" stop-opacity="0"/>
    </radialGradient>`;

  // 3x4 Minimalist Touch Keypad Dots (Pure geometry, zero <text>)
  let keypad = '';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const kx = 1245 + c * 135;
      const ky = 470 + r * 112;
      const isActive = (r === 1 && c === 1) || (r === 3 && c === 2);
      const fill = isActive ? '#34d399' : '#e2e8f0';
      const ringOp = isActive ? '0.6' : '0.18';
      keypad += `
      <circle cx="${kx}" cy="${ky}" r="34" fill="#1e293b" stroke="${fill}" stroke-width="2.5" opacity="${ringOp}"/>
      <circle cx="${kx}" cy="${ky}" r="${isActive ? 14 : 11}" fill="${fill}" opacity="${isActive ? 0.95 : 0.8}"/>`;
    }
  }

  // Biometric fingerprint concentric arcs (pure geometric paths)
  let fpArcs = '';
  const radii = [16, 29, 42, 55, 68];
  radii.forEach((rad, idx) => {
    const op = (0.9 - idx * 0.12).toFixed(2);
    fpArcs += `      <path d="M ${1380 - rad} 1020 A ${rad} ${rad} 0 0 1 ${1380 + rad} 1020" fill="none" stroke="#34d399" stroke-width="4" stroke-linecap="round" opacity="${op}"/>\n`;
    if (idx < 4) {
      fpArcs += `      <path d="M ${1380 - rad * 0.8} ${1035 + idx * 4} A ${rad} ${rad} 0 0 0 ${1380 + rad * 0.8} ${1035 + idx * 4}" fill="none" stroke="#34d399" stroke-width="3.5" stroke-linecap="round" opacity="${op}"/>\n`;
    }
  });

  const body = `
  <g id="dark_studio_bg">
    <rect width="${W}" height="${H}" fill="url(#s05_bg)"/>
    <!-- Subtle architectural door panel lines -->
    <rect x="860" y="0" width="1280" height="${H}" fill="#172030" opacity="0.35"/>
    <line x1="860" y1="0" x2="860" y2="${H}" stroke="#334155" stroke-width="3" opacity="0.5"/>
    <line x1="2140" y1="0" x2="2140" y2="${H}" stroke="#334155" stroke-width="3" opacity="0.5"/>
    <!-- Soft Emerald Ambient Halo (pure radial gradient, no filter) -->
    <circle cx="1380" cy="680" r="520" fill="url(#s05_emerald_glow)"/>
  </g>

  <!-- SMART LOCK ESCUTCHEON BODY -->
  <g id="smart_lock_body">
${softRectShadow(1110, 195, 540, 1610, 74, 30, 42, 8, '#020408', 0.14)}

    <!-- Anodized Titanium Outer Rim -->
    <rect x="1102" y="187" width="556" height="1626" rx="80" fill="url(#s05_rim)"/>
    <!-- Matte Black Escutcheon Chassis -->
    <rect x="1116" y="201" width="528" height="1598" rx="70" fill="url(#s05_body)"/>

    <!-- Upper Smoked-Glass Touch Panel -->
    <rect x="1152" y="242" width="456" height="900" rx="48" fill="url(#s05_glass)" stroke="#334155" stroke-width="3"/>
    <!-- Subtle Diagonal Glass Reflection -->
    <polygon points="1162,252 1420,252 1162,640" fill="#ffffff" opacity="0.045"/>

    <!-- Top Emerald Status LED Bar -->
    <rect x="1310" y="302" width="140" height="14" rx="7" fill="#10b981"/>
    <rect x="1325" y="305" width="110" height="6" rx="3" fill="#a7f3d0"/>

    <!-- Geometric Wireless / NFC Signal Waves -->
    <g id="wireless_waves" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round" opacity="0.78">
      <path d="M 1348 378 A 48 48 0 0 1 1412 378"/>
      <path d="M 1326 358 A 76 76 0 0 1 1434 358"/>
      <circle cx="1380" cy="396" r="7" fill="#38bdf8" stroke="none"/>
    </g>

    <!-- 3x4 Touch Keypad -->
    <g id="touch_keypad">
${keypad}
    </g>

    <!-- Circular Biometric Fingerprint Sensor Module -->
    <circle cx="1380" cy="1020" r="92" fill="#090d14" stroke="url(#s05_rim)" stroke-width="6"/>
    <circle cx="1380" cy="1020" r="82" fill="none" stroke="#10b981" stroke-width="3" opacity="0.6"/>
    <g id="fingerprint_sensor">
${fpArcs}
    </g>

    <!-- Bottom Concealed Mechanical Keyway Cap -->
    <circle cx="1380" cy="1665" r="46" fill="#141922" stroke="#475569" stroke-width="3.5"/>
    <rect x="1373" y="1644" width="14" height="42" rx="6" fill="#070a0f"/>
  </g>

  <!-- ERGONOMIC HORIZONTAL ANODIZED TITANIUM LEVER HANDLE -->
  <g id="door_lever">
    <!-- Lever Hub Base Shadow -->
    <circle cx="1396" cy="1384" r="126" fill="#030508" opacity="0.55"/>
    <!-- Lever Hub Base -->
    <circle cx="1380" cy="1365" r="122" fill="url(#s05_rim)" stroke="#1e293b" stroke-width="4"/>
    <circle cx="1380" cy="1365" r="92" fill="#18202c" stroke="#64748b" stroke-width="3"/>

    <!-- Horizontal Lever Drop Shadow -->
    <rect x="1355" y="1330" width="905" height="128" rx="64" fill="#030508" opacity="0.45"/>
    <!-- Lever Arm -->
    <path d="M 1330 1304 L 2170 1304 Q 2245 1304 2245 1365 Q 2245 1426 2170 1426 L 1330 1426 Q 1280 1426 1280 1365 Q 1280 1304 1330 1304 Z" fill="url(#s05_lever)" stroke="#cbd5e1" stroke-width="3.5"/>
    <!-- Specular Top Edge Highlight -->
    <rect x="1335" y="1322" width="855" height="16" rx="8" fill="#ffffff" opacity="0.45"/>
    <!-- Recessed Grip Accent Line -->
    <rect x="1550" y="1360" width="580" height="10" rx="5" fill="#1e293b" opacity="0.55"/>
  </g>
`;
  return wrapSvg(defs, body);
}

const ASSETS = [
  { id: 'S01', file: 'S01_stainless_sliding_barrel_bolt_latch_vector.svg', build: buildS01 },
  { id: 'S02', file: 'S02_brass_deadbolt_cylinder_lock_blueprint_vector.svg', build: buildS02 },
  { id: 'S03', file: 'S03_heavy_duty_padlock_door_hasp_vector.svg', build: buildS03 },
  { id: 'S04', file: 'S04_architectural_door_hinge_cad_vector.svg', build: buildS04 },
  { id: 'S05', file: 'S05_modern_smart_keypad_door_lock_vector.svg', build: buildS05 },
];

const filterIds = process.argv.slice(2).map((s) => s.toUpperCase());
const targets = filterIds.length ? ASSETS.filter((a) => filterIds.includes(a.id)) : ASSETS;

async function main() {
  for (const item of targets) {
    const svg = item.build();
    // Strict automated SVG compliance check
    if (/<text\b|<tspan\b|<image\b|<filter\b/i.test(svg)) {
      throw new Error(`Compliance failure in ${item.file}: forbidden tag detected!`);
    }
    const outPath = path.join(OUT_DIR, item.file);
    fs.writeFileSync(outPath, svg, 'utf8');
    const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
    console.log(`Generated ${item.file} (${kb} KB)`);
  }

  // Render crisp 1500x1000 PNG previews for mandatory visual QC
  if (!CHROME_PATH) {
    console.log('Chrome/Edge not found, skipping preview render.');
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
      await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;overflow:hidden;background:#000;"><div style="width:1500px;height:1000px;">${svgContent.replace(`width="${W}" height="${H}"`, 'width="1500" height="1000"')}</div></body></html>`, { waitUntil: 'load' });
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
