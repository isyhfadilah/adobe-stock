import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_10');
fs.mkdirSync(OUT_DIR, { recursive: true });

const CHROME_PATH = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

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

function starPoints(cx, cy, rOuter, rInner, spikes = 8, rotDeg = 0) {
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

function leafSvg(x, y, len, wid, rotDeg, fill, stroke = '#261E19', sw = 3.5) {
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">
    <path d="M 0 0 C ${(-wid).toFixed(1)} ${(-len * 0.3).toFixed(1)}, ${(-wid * 0.85).toFixed(1)} ${(-len * 0.78).toFixed(1)}, 0 ${(-len).toFixed(1)} C ${(wid * 0.85).toFixed(1)} ${(-len * 0.78).toFixed(1)}, ${wid.toFixed(1)} ${(-len * 0.3).toFixed(1)}, 0 0 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M 0 -5 L 0 ${(-len * 0.8).toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="${(sw * 0.65).toFixed(1)}" stroke-linecap="round"/>
  </g>`;
}

// Helper: Cute kawaii face centered at (cx, cy)
function kawaiiFace(cx, cy, scale = 1) {
  return `<g transform="translate(${cx},${cy}) scale(${scale})">
    <circle cx="-38" cy="0" r="11" fill="#2A1F1B"/>
    <circle cx="-41" cy="-4" r="3.8" fill="#FFFFFF"/>
    <circle cx="38" cy="0" r="11" fill="#2A1F1B"/>
    <circle cx="35" cy="-4" r="3.8" fill="#FFFFFF"/>
    <ellipse cx="-58" cy="14" rx="14" ry="8" fill="#F28B82" opacity="0.65"/>
    <ellipse cx="58" cy="14" rx="14" ry="8" fill="#F28B82" opacity="0.65"/>
    <path d="M -14 10 Q 0 26 14 10" fill="none" stroke="#2A1F1B" stroke-width="5.5" stroke-linecap="round"/>
  </g>`;
}

// ============================================================================
// S46: Mudik Lebaran Homecoming Retro Station Wagon Car with Luggage & Hampers
// ============================================================================
function buildS46() {
  const defs = `
    <linearGradient id="s46_car" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#4A948A"/>
      <stop offset="55%" stop-color="#316E66"/>
      <stop offset="100%" stop-color="#1E4B45"/>
    </linearGradient>
    <linearGradient id="s46_roof" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="100%" stop-color="#E8DEC8"/>
    </linearGradient>
    <linearGradient id="s46_window" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#E2F4F7"/>
      <stop offset="55%" stop-color="#B0D9E2"/>
      <stop offset="100%" stop-color="#79B1BE"/>
    </linearGradient>
    <linearGradient id="s46_leather" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#D98B52"/>
      <stop offset="100%" stop-color="#9A5324"/>
    </linearGradient>
    <linearGradient id="s46_mustard" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F5CA62"/>
      <stop offset="100%" stop-color="#CC9628"/>
    </linearGradient>
    <linearGradient id="s46_coral" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#E5826B"/>
      <stop offset="100%" stop-color="#B84B35"/>
    </linearGradient>
    <linearGradient id="s46_chrome" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="50%" stop-color="#D0D8DC"/>
      <stop offset="100%" stop-color="#8A969C"/>
    </linearGradient>`;

  function wheelSvg(cx, cy) {
    return `<g transform="translate(${cx},${cy})">
      <circle cx="0" cy="0" r="145" fill="#2A2D30" stroke="#181A1C" stroke-width="10"/>
      <circle cx="0" cy="0" r="102" fill="#FAF5EB" stroke="#181A1C" stroke-width="7"/>
      <circle cx="0" cy="0" r="76" fill="url(#s46_chrome)" stroke="#181A1C" stroke-width="7"/>
      <circle cx="0" cy="0" r="32" fill="#316E66" stroke="#181A1C" stroke-width="6"/>
      <circle cx="0" cy="0" r="10" fill="#FAF5EB"/>
    </g>`;
  }

  const body = `
  <g id="hero_mudik_lebaran_car">
    <!-- Roof Rack & Stacked Mudik Luggage + Eid Hampers -->
    <g id="roof_luggage_stack">
      <!-- Back Suitcase (Mustard Vintage Trunk) -->
      <rect x="920" y="615" width="435" height="195" rx="26" fill="url(#s46_mustard)" stroke="#231F1D" stroke-width="10"/>
      <rect x="965" y="615" width="42" height="195" fill="#8A481E" stroke="#231F1D" stroke-width="6"/>
      <rect x="1265" y="615" width="42" height="195" fill="#8A481E" stroke="#231F1D" stroke-width="6"/>
      <!-- Top Leather Suitcase -->
      <rect x="1035" y="455" width="355" height="162" rx="24" fill="url(#s46_leather)" stroke="#231F1D" stroke-width="10"/>
      <path d="M 1165 455 C 1165 405, 1265 405, 1265 455" fill="none" stroke="#231F1D" stroke-width="14" stroke-linecap="round"/>
      <rect x="1035" y="455" width="46" height="46" rx="8" fill="#F5CA62" stroke="#231F1D" stroke-width="6"/>
      <rect x="1344" y="455" width="46" height="46" rx="8" fill="#F5CA62" stroke="#231F1D" stroke-width="6"/>
      <!-- Eid Gift Hamper Box on Right of Rack -->
      <rect x="1415" y="565" width="325" height="245" rx="20" fill="url(#s46_coral)" stroke="#231F1D" stroke-width="10"/>
      <rect x="1398" y="525" width="359" height="54" rx="14" fill="#FAF3E8" stroke="#231F1D" stroke-width="9"/>
      <rect x="1552" y="525" width="52" height="285" fill="#F5CA62" stroke="#231F1D" stroke-width="7"/>
      <!-- Gift Bow on Top -->
      <path d="M 1572 522 C 1505 435, 1435 485, 1475 522 Z" fill="#F5CA62" stroke="#231F1D" stroke-width="7" stroke-linejoin="round"/>
      <path d="M 1584 522 C 1651 435, 1721 485, 1681 522 Z" fill="#F5CA62" stroke="#231F1D" stroke-width="7" stroke-linejoin="round"/>
      <!-- Roof Rack Metal Rail & Tie-Down Straps -->
      <rect x="855" y="795" width="935" height="34" rx="14" fill="url(#s46_chrome)" stroke="#231F1D" stroke-width="8"/>
      <line x1="945" y1="829" x2="945" y2="875" stroke="#231F1D" stroke-width="14"/>
      <line x1="1325" y1="829" x2="1325" y2="875" stroke="#231F1D" stroke-width="14"/>
      <line x1="1705" y1="829" x2="1705" y2="875" stroke="#231F1D" stroke-width="14"/>
      <!-- Diagonal Bungee Cord Securing Luggage -->
      <path d="M 885 805 Q 1345 455 1765 805" fill="none" stroke="#231F1D" stroke-width="9" stroke-dasharray="22 14" stroke-linecap="round"/>
    </g>

    <!-- Retro Station Wagon Upper Cabin -->
    <g id="car_cabin">
      <path d="M 735 1205 L 865 885 C 885 855, 925 845, 975 845 L 1755 845 C 1815 845, 1855 865, 1895 925 L 2045 1205 Z" fill="url(#s46_roof)" stroke="#231F1D" stroke-width="11" stroke-linejoin="round"/>
      <!-- 3 Side Windows -->
      <path d="M 825 1175 L 915 925 C 925 905, 945 895, 975 895 L 1185 895 L 1185 1175 Z" fill="url(#s46_window)" stroke="#231F1D" stroke-width="9" stroke-linejoin="round"/>
      <rect x="1235" y="895" width="325" height="280" rx="14" fill="url(#s46_window)" stroke="#231F1D" stroke-width="9"/>
      <path d="M 1610 895 L 1755 895 C 1795 895, 1825 910, 1855 955 L 1975 1175 L 1610 1175 Z" fill="url(#s46_window)" stroke="#231F1D" stroke-width="9" stroke-linejoin="round"/>
      <!-- Diagonal Glass Sheen -->
      <line x1="1315" y1="925" x2="1265" y2="1145" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" opacity="0.6"/>
      <line x1="1705" y1="925" x2="1655" y2="1145" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" opacity="0.6"/>
      <!-- Small Woven Ketupat Dangling Freely from Rear Rack -->
      <g transform="translate(830, 865) rotate(16)">
        <line x1="0" y1="-48" x2="0" y2="0" stroke="#231F1D" stroke-width="6"/>
        <polygon points="0,0 46,46 0,92 -46,46" fill="#7FA665" stroke="#231F1D" stroke-width="6" stroke-linejoin="round"/>
        <line x1="-23" y1="23" x2="23" y2="69" stroke="#231F1D" stroke-width="4"/>
        <line x1="23" y1="23" x2="-23" y2="69" stroke="#231F1D" stroke-width="4"/>
      </g>
    </g>

    <!-- Main Lower Car Body -->
    <g id="car_lower_body">
      <path d="M 605 1255 C 605 1215, 655 1195, 735 1195 L 2245 1195 C 2345 1195, 2415 1255, 2425 1355 L 2435 1515 C 2435 1545, 2405 1565, 2365 1565 L 645 1565 C 605 1565, 585 1535, 585 1495 Z" fill="url(#s46_car)" stroke="#231F1D" stroke-width="11" stroke-linejoin="round"/>
      <!-- Retro Cream & Chrome Side Trim Stripe -->
      <rect x="615" y="1315" width="1805" height="44" rx="14" fill="#FAF3E8" stroke="#231F1D" stroke-width="7"/>
      <!-- Door Seams & Chrome Handles -->
      <line x1="1210" y1="1195" x2="1210" y2="1555" stroke="#183834" stroke-width="6"/>
      <line x1="1585" y1="1195" x2="1585" y2="1555" stroke="#183834" stroke-width="6"/>
      <rect x="1255" y="1255" width="76" height="22" rx="10" fill="url(#s46_chrome)" stroke="#231F1D" stroke-width="5"/>
      <rect x="1635" y="1255" width="76" height="22" rx="10" fill="url(#s46_chrome)" stroke="#231F1D" stroke-width="5"/>
      <!-- Headlight & Taillight -->
      <rect x="2355" y="1275" width="78" height="72" rx="22" fill="#FFF2B8" stroke="#231F1D" stroke-width="8"/>
      <rect x="578" y="1275" width="52" height="78" rx="14" fill="#E05A47" stroke="#231F1D" stroke-width="8"/>
      <!-- Front & Rear Chrome Bumpers -->
      <rect x="545" y="1475" width="135" height="54" rx="22" fill="url(#s46_chrome)" stroke="#231F1D" stroke-width="8"/>
      <rect x="2345" y="1475" width="135" height="54" rx="22" fill="url(#s46_chrome)" stroke="#231F1D" stroke-width="8"/>
      <!-- Wheel Wells -->
      <path d="M 855 1565 A 172 172 0 0 1 1199 1565 Z" fill="#182B28" stroke="#231F1D" stroke-width="9"/>
      <path d="M 1835 1565 A 172 172 0 0 1 2179 1565 Z" fill="#182B28" stroke="#231F1D" stroke-width="9"/>
    </g>

    <!-- Front & Rear Whitewall Wheels -->
    <g id="car_wheels">
      ${wheelSvg(1027, 1555)}
      ${wheelSvg(2007, 1555)}
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S47: 6-in-1 Designer Utility Pack: Luxury Islamic Dividers, Corners & Banners
// ============================================================================
function buildS47() {
  const defs = `
    <linearGradient id="s47_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7DC88"/>
      <stop offset="48%" stop-color="#D4A039"/>
      <stop offset="100%" stop-color="#8A5E14"/>
    </linearGradient>
    <linearGradient id="s47_em" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#22735F"/>
      <stop offset="100%" stop-color="#114034"/>
    </linearGradient>`;

  // Item 1: Symmetrical Gold Arabesque Horizontal Section Divider
  const item1 = `
    <g id="util_1_arabesque_divider" transform="translate(550, 520)">
      <line x1="-365" y1="0" x2="-95" y2="0" stroke="#9A6C1E" stroke-width="8" stroke-linecap="round"/>
      <line x1="95" y1="0" x2="365" y2="0" stroke="#9A6C1E" stroke-width="8" stroke-linecap="round"/>
      <path d="M -315 -22 Q -255 -55 -195 0 Q -255 55 -315 22" fill="none" stroke="#D4A039" stroke-width="6.5"/>
      <path d="M 315 -22 Q 255 -55 195 0 Q 255 55 315 22" fill="none" stroke="#D4A039" stroke-width="6.5"/>
      <polygon points="-155,0 -122,-22 -90,0 -122,22" fill="url(#s47_em)" stroke="#26201B" stroke-width="4.5"/>
      <polygon points="155,0 122,-22 90,0 122,22" fill="url(#s47_em)" stroke="#26201B" stroke-width="4.5"/>
      <polygon points="${starPoints(0, 0, 78, 34, 8)}" fill="url(#s47_gold)" stroke="#26201B" stroke-width="6"/>
      <polygon points="${starPoints(0, 0, 42, 18, 8, 22.5)}" fill="url(#s47_em)" stroke="#F7DC88" stroke-width="3.5"/>
      <circle cx="-365" cy="0" r="14" fill="url(#s47_gold)" stroke="#26201B" stroke-width="4"/>
      <circle cx="365" cy="0" r="14" fill="url(#s47_gold)" stroke="#26201B" stroke-width="4"/>
    </g>`;

  // Item 2: Pair of Ornate Moroccan Corner Flourish Brackets
  function cornerPiece(sx) {
    return `<g transform="scale(${sx}, 1)">
      <path d="M -295 165 L -295 -165 L 45 -165" fill="none" stroke="#9A6C1E" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M -255 125 L -255 -125 L 5 -125" fill="none" stroke="#22735F" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M -295 -165 C -195 -165, -145 -115, -145 -35 C -145 -85, -195 -115, -245 -115" fill="url(#s47_gold)" stroke="#26201B" stroke-width="5" stroke-linejoin="round"/>
      <polygon points="${starPoints(-215, -85, 42, 18, 8)}" fill="url(#s47_em)" stroke="#F7DC88" stroke-width="4"/>
      <circle cx="45" cy="-165" r="14" fill="url(#s47_gold)" stroke="#26201B" stroke-width="4"/>
      <circle cx="-295" cy="165" r="14" fill="url(#s47_gold)" stroke="#26201B" stroke-width="4"/>
    </g>`;
  }
  const item2 = `
    <g id="util_2_moroccan_corners" transform="translate(1500, 520)">
      <g transform="translate(-45, 0)">${cornerPiece(1)}</g>
      <g transform="translate(45, 0)">${cornerPiece(-1)}</g>
    </g>`;

  // Item 3: Scalloped Islamic Arch Header Swag with Hanging Stars
  const item3 = `
    <g id="util_3_arch_header_swag" transform="translate(2450, 505)">
      <path d="M -355 45 C -325 -135, -145 -175, 0 -225 C 145 -175, 325 -135, 355 45" fill="none" stroke="url(#s47_gold)" stroke-width="16" stroke-linecap="round"/>
      <path d="M -315 45 C -285 -105, -125 -140, 0 -185 C 125 -140, 285 -105, 315 45" fill="none" stroke="#1A5B4B" stroke-width="8" stroke-linecap="round"/>
      <!-- Hanging Chains (Solid Hex!) & Stars -->
      <line x1="0" y1="-185" x2="0" y2="35" stroke="#9A6C1E" stroke-width="6"/>
      <polygon points="${starPoints(0, 75, 52, 22, 8)}" fill="url(#s47_gold)" stroke="#26201B" stroke-width="5"/>
      <line x1="-185" y1="-92" x2="-185" y2="55" stroke="#9A6C1E" stroke-width="5"/>
      <polygon points="${starPoints(-185, 85, 36, 15, 8)}" fill="url(#s47_em)" stroke="#26201B" stroke-width="4.5"/>
      <line x1="185" y1="-92" x2="185" y2="55" stroke="#9A6C1E" stroke-width="5"/>
      <polygon points="${starPoints(185, 85, 36, 15, 8)}" fill="url(#s47_em)" stroke="#26201B" stroke-width="4.5"/>
      <circle cx="0" cy="-225" r="20" fill="url(#s47_gold)" stroke="#26201B" stroke-width="5"/>
    </g>`;

  // Item 4: Luxury Gold Foil Ribbon Banner Scroll (Blank Copy-Space Center!)
  const item4 = `
    <g id="util_4_blank_ribbon_banner" transform="translate(550, 1465)">
      <!-- Left & Right Folded Swallowtails -->
      <polygon points="-365,-25 -225,-25 -225,85 -365,85 -320,30" fill="#13473A" stroke="#26201B" stroke-width="7" stroke-linejoin="round"/>
      <polygon points="365,-25 225,-25 225,85 365,85 320,30" fill="#13473A" stroke="#26201B" stroke-width="7" stroke-linejoin="round"/>
      <!-- Folded Shadow Triangles -->
      <polygon points="-255,48 -225,85 -225,48" fill="#0B2922"/>
      <polygon points="255,48 225,85 225,48" fill="#0B2922"/>
      <!-- Main Curved Front Ribbon (Empty Center for Designer Text) -->
      <path d="M -255 -65 Q 0 -105 255 -65 L 255 55 Q 0 15 -255 55 Z" fill="url(#s47_em)" stroke="#26201B" stroke-width="8" stroke-linejoin="round"/>
      <path d="M -232 -45 Q 0 -80 232 -45 L 232 35 Q 0 0 -232 35 Z" fill="none" stroke="#F7DC88" stroke-width="5"/>
      <!-- Top Crown Star -->
      <polygon points="${starPoints(0, -112, 34, 14, 8)}" fill="url(#s47_gold)" stroke="#26201B" stroke-width="4.5"/>
    </g>`;

  // Item 5: Circular Geometric Seal / Stamp Wreath (Blank Center!)
  let wreathLeaves = '';
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    const x = Math.cos(a) * 195;
    const y = Math.sin(a) * 195;
    const rot = (a * 180) / Math.PI + 90;
    wreathLeaves += leafSvg(x, y, 56, 18, rot - 22, i % 2 === 0 ? '#22735F' : '#D4A039', '#26201B', 3.5);
  }
  const item5 = `
    <g id="util_5_geometric_seal_wreath" transform="translate(1500, 1465)">
      <circle cx="0" cy="0" r="195" fill="none" stroke="url(#s47_gold)" stroke-width="10"/>
      <circle cx="0" cy="0" r="165" fill="none" stroke="#1A5B4B" stroke-width="5" stroke-dasharray="14 10"/>
      ${wreathLeaves}
      <polygon points="${starPoints(0, -195, 32, 13, 8)}" fill="url(#s47_gold)" stroke="#26201B" stroke-width="4"/>
      <polygon points="${starPoints(0, 195, 32, 13, 8)}" fill="url(#s47_gold)" stroke="#26201B" stroke-width="4"/>
    </g>`;

  // Item 6: Seamless Geometric Packaging Border Strip
  let stripMotifs = '';
  for (let i = -3; i <= 3; i++) {
    const x = i * 105;
    stripMotifs += `<polygon points="${starPoints(x, 0, 44, 20, 8)}" fill="${i % 2 === 0 ? 'url(#s47_gold)' : 'url(#s47_em)'}" stroke="#26201B" stroke-width="4"/>`;
  }
  const item6 = `
    <g id="util_6_packaging_border_strip" transform="translate(2450, 1465)">
      <rect x="-365" y="-68" width="730" height="136" rx="18" fill="#FAF3E8" stroke="#26201B" stroke-width="8"/>
      <line x1="-355" y1="-50" x2="355" y2="-50" stroke="#9A6C1E" stroke-width="6"/>
      <line x1="-355" y1="50" x2="355" y2="50" stroke="#9A6C1E" stroke-width="6"/>
      ${stripMotifs}
    </g>`;

  return wrapSvg(defs, `${item1}\n${item2}\n${item3}\n${item4}\n${item5}\n${item6}`);
}

// ============================================================================
// S48: Set of 6 Cute Kawaii Lebaran Character Mascot Stickers (Mode 2 Pack)
// ============================================================================
function buildS48() {
  const defs = `
    <linearGradient id="s48_ketupat" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#A8D47F"/>
      <stop offset="100%" stop-color="#699B48"/>
    </linearGradient>
    <linearGradient id="s48_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFE082"/>
      <stop offset="100%" stop-color="#F2B138"/>
    </linearGradient>
    <linearGradient id="s48_coral" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7A08B"/>
      <stop offset="100%" stop-color="#D96B52"/>
    </linearGradient>`;

  // Mascot 1: Smiling Woven Ketupat Mascot Waving
  const m1 = `
    <g id="kawaii_1_ketupat_mascot" transform="translate(550, 540)">
      <!-- Little Ribbons Bottom -->
      <path d="M -25 175 L -65 255 L -15 235 Z" fill="#82B55E" stroke="#2A1F1B" stroke-width="7" stroke-linejoin="round"/>
      <path d="M 25 175 L 65 255 L 15 235 Z" fill="#82B55E" stroke="#2A1F1B" stroke-width="7" stroke-linejoin="round"/>
      <!-- Waving Little Arms -->
      <path d="M -145 15 Q -215 -35 -195 -85" fill="none" stroke="#2A1F1B" stroke-width="14" stroke-linecap="round"/>
      <path d="M 145 15 Q 215 -35 195 -85" fill="none" stroke="#2A1F1B" stroke-width="14" stroke-linecap="round"/>
      <!-- Rounded Diamond Ketupat Body -->
      <path d="M 0 -205 L 195 0 L 0 205 L -195 0 Z" fill="url(#s48_ketupat)" stroke="#2A1F1B" stroke-width="10" stroke-linejoin="round"/>
      <!-- Subtle Weave Lines -->
      <line x1="-98" y1="-102" x2="98" y2="102" stroke="#4D7832" stroke-width="6" opacity="0.5"/>
      <line x1="98" y1="-102" x2="-98" y2="102" stroke="#4D7832" stroke-width="6" opacity="0.5"/>
      ${kawaiiFace(0, 5, 1.15)}
    </g>`;

  // Mascot 2: Cheerful Crescent Moon Wearing Little Velvet Peci Cap
  const m2 = `
    <g id="kawaii_2_moon_peci_mascot" transform="translate(1500, 540)">
      <!-- Chubby Crescent Moon -->
      <path d="M 85 -175 C -95 -205, -225 -65, -195 95 C -165 235, 35 265, 155 155 C 55 175, -55 115, -55 0 C -55 -95, 15 -155, 85 -175 Z" fill="url(#s48_gold)" stroke="#2A1F1B" stroke-width="10" stroke-linejoin="round"/>
      <!-- Cute Little Velvet Peci Cap Tilted on Top -->
      <g transform="translate(-55, -172) rotate(-18)">
        <rect x="-78" y="-58" width="156" height="82" rx="18" fill="#2A2D34" stroke="#2A1F1B" stroke-width="8"/>
        <line x1="-74" y1="6" x2="74" y2="6" stroke="#F7DC88" stroke-width="7"/>
      </g>
      <!-- Tiny Sparkle Star -->
      <polygon points="${starPoints(125, -45, 38, 16, 4)}" fill="#F7A08B" stroke="#2A1F1B" stroke-width="6"/>
      ${kawaiiFace(-102, 18, 0.92)}
    </g>`;

  // Mascot 3: Cute Glowing Fanoos Lantern Mascot
  const m3 = `
    <g id="kawaii_3_lantern_mascot" transform="translate(2450, 540)">
      <circle cx="0" cy="-215" r="28" fill="none" stroke="#2A1F1B" stroke-width="10"/>
      <path d="M -115 -105 C -95 -185, 95 -185, 115 -105 Z" fill="url(#s48_coral)" stroke="#2A1F1B" stroke-width="9" stroke-linejoin="round"/>
      <rect x="-135" y="-108" width="270" height="36" rx="14" fill="url(#s48_gold)" stroke="#2A1F1B" stroke-width="8"/>
      <polygon points="-122,-72 122,-72 95,155 -95,155" fill="#FFF4C2" stroke="#2A1F1B" stroke-width="9" stroke-linejoin="round"/>
      <rect x="-118" y="152" width="236" height="38" rx="14" fill="url(#s48_gold)" stroke="#2A1F1B" stroke-width="8"/>
      ${kawaiiFace(0, 42, 1.05)}
    </g>`;

  // Mascot 4: Joyful Golden Nastar Cookie Mascot with Clove Hat
  const m4 = `
    <g id="kawaii_4_nastar_mascot" transform="translate(550, 1465)">
      <circle cx="0" cy="15" r="175" fill="url(#s48_gold)" stroke="#2A1F1B" stroke-width="10"/>
      <ellipse cx="-65" cy="-75" rx="42" ry="22" transform="rotate(-28 -65 -75)" fill="#FFF8D6" opacity="0.7"/>
      <!-- Little Clove Stem on Top -->
      <path d="M -12 -160 L -22 -208 L 0 -195 L 22 -208 L 12 -160 Z" fill="#5C3118" stroke="#2A1F1B" stroke-width="7" stroke-linejoin="round"/>
      <!-- Little Feet -->
      <ellipse cx="-62" cy="195" rx="28" ry="18" fill="#C9703E" stroke="#2A1F1B" stroke-width="7"/>
      <ellipse cx="62" cy="195" rx="28" ry="18" fill="#C9703E" stroke="#2A1F1B" stroke-width="7"/>
      ${kawaiiFace(0, 22, 1.25)}
    </g>`;

  // Mascot 5: Happy Green THR Money Envelope Mascot
  const m5 = `
    <g id="kawaii_5_thr_envelope_mascot" transform="translate(1500, 1465)">
      <polygon points="-185,-75 0,-195 185,-75" fill="#4D7E58" stroke="#2A1F1B" stroke-width="9" stroke-linejoin="round"/>
      <rect x="-125" y="-155" width="250" height="105" rx="12" fill="#E8F5E5" stroke="#2A1F1B" stroke-width="8"/>
      <rect x="-185" y="-75" width="370" height="245" rx="26" fill="#77B082" stroke="#2A1F1B" stroke-width="10"/>
      <path d="M -185 -75 L 0 28 L 185 -75" fill="#92C79C" stroke="#2A1F1B" stroke-width="8" stroke-linejoin="round"/>
      <circle cx="0" cy="28" r="24" fill="url(#s48_gold)" stroke="#2A1F1B" stroke-width="6"/>
      ${kawaiiFace(0, 98, 1.05)}
    </g>`;

  // Mascot 6: Smiling Little Bedug Drum Mascot
  const m6 = `
    <g id="kawaii_6_bedug_mascot" transform="translate(2450, 1465)">
      <!-- Little Crossed Stand Legs -->
      <line x1="-135" y1="205" x2="-75" y2="65" stroke="#6E3B1D" stroke-width="24" stroke-linecap="round"/>
      <line x1="135" y1="205" x2="75" y2="65" stroke="#6E3B1D" stroke-width="24" stroke-linecap="round"/>
      <!-- Chubby Drum Body -->
      <rect x="-175" y="-135" width="350" height="245" rx="95" fill="#B86B3B" stroke="#2A1F1B" stroke-width="10"/>
      <rect x="-105" y="-135" width="26" height="245" fill="url(#s48_gold)" stroke="#2A1F1B" stroke-width="6"/>
      <rect x="79" y="-135" width="26" height="245" fill="url(#s48_gold)" stroke="#2A1F1B" stroke-width="6"/>
      <!-- Cute Drumstick Held on Right -->
      <g transform="translate(205, -75) rotate(28)">
        <line x1="0" y1="0" x2="0" y2="115" stroke="#2A1F1B" stroke-width="14" stroke-linecap="round"/>
        <circle cx="0" cy="-12" r="26" fill="#FAF3E8" stroke="#2A1F1B" stroke-width="7"/>
      </g>
      ${kawaiiFace(0, -10, 1.0)}
    </g>`;

  return wrapSvg(defs, `${m1}\n${m2}\n${m3}\n${m4}\n${m5}\n${m6}`);
}

// ============================================================================
// S49: Architectural Moroccan Pointed-Arch Window Frame (55% Copy Space Hero)
// ============================================================================
function buildS49() {
  const defs = `
    <linearGradient id="s49_stone" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#DFCFB7"/>
      <stop offset="50%" stop-color="#F5ECDC"/>
      <stop offset="100%" stop-color="#D4C0A3"/>
    </linearGradient>
    <linearGradient id="s49_terra" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#D97E60"/>
      <stop offset="100%" stop-color="#A64E33"/>
    </linearGradient>
    <linearGradient id="s49_teal" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#285B70"/>
      <stop offset="100%" stop-color="#143240"/>
    </linearGradient>
    <linearGradient id="s49_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7DC88"/>
      <stop offset="50%" stop-color="#D4A039"/>
      <stop offset="100%" stop-color="#8A5E14"/>
    </linearGradient>`;

  // Outer frame with hollow pointed-arch opening using fill-rule="evenodd" -> 100% TRANSPARENT CENTER COPY SPACE!
  const outerRect = 'M 815 165 L 2185 165 L 2185 1785 L 815 1785 Z';
  const innerArch = 'M 995 1665 L 995 855 C 995 545, 1255 395, 1500 285 C 1745 395, 2005 545, 2005 855 L 2005 1665 Z';

  const body = `
  <g id="hero_moroccan_arch_portal_frame">
    <!-- Main Sandstone Architectural Frame with Hollow Transparent Arch Center -->
    <path d="${outerRect} ${innerArch}" fill="url(#s49_stone)" fill-rule="evenodd" stroke="#261E19" stroke-width="11" stroke-linejoin="round"/>

    <!-- Decorative Teal Spandrel Panels (Upper Left & Right Corners) -->
    <path d="M 855 205 L 1445 205 L 1445 265 C 1185 385, 955 545, 955 835 L 855 835 Z" fill="url(#s49_teal)" stroke="#261E19" stroke-width="7" stroke-linejoin="round"/>
    <path d="M 2145 205 L 1555 205 L 1555 265 C 1815 385, 2045 545, 2045 835 L 2145 835 Z" fill="url(#s49_teal)" stroke="#261E19" stroke-width="7" stroke-linejoin="round"/>

    <!-- Gold 8-Point Medallions inside Spandrels -->
    <polygon points="${starPoints(1025, 345, 68, 28, 8)}" fill="url(#s49_gold)" stroke="#261E19" stroke-width="5"/>
    <polygon points="${starPoints(1025, 345, 32, 14, 8, 22.5)}" fill="url(#s49_terra)"/>
    <polygon points="${starPoints(1975, 345, 68, 28, 8)}" fill="url(#s49_gold)" stroke="#261E19" stroke-width="5"/>
    <polygon points="${starPoints(1975, 345, 32, 14, 8, 22.5)}" fill="url(#s49_terra)"/>

    <!-- Terracotta & Gold Beveled Inner Arch Molding -->
    <path d="M 975 1665 L 975 855 C 975 535, 1245 380, 1500 265 C 1755 380, 2025 535, 2025 855 L 2025 1665" fill="none" stroke="url(#s49_terra)" stroke-width="26" stroke-linejoin="round"/>
    <path d="M 995 1665 L 995 855 C 995 545, 1255 395, 1500 285 C 1745 395, 2005 545, 2005 855 L 2005 1665" fill="none" stroke="#261E19" stroke-width="8" stroke-linejoin="round"/>

    <!-- Carved Side Pillars with Brass Capitals -->
    <rect x="855" y="835" width="108" height="830" fill="url(#s49_stone)" stroke="#261E19" stroke-width="7"/>
    <rect x="2037" y="835" width="108" height="830" fill="url(#s49_stone)" stroke="#261E19" stroke-width="7"/>
    <rect x="842" y="825" width="134" height="44" rx="10" fill="url(#s49_gold)" stroke="#261E19" stroke-width="6"/>
    <rect x="2024" y="825" width="134" height="44" rx="10" fill="url(#s49_gold)" stroke="#261E19" stroke-width="6"/>

    <!-- Stepped Architectural Base Sill -->
    <rect x="765" y="1665" width="1470" height="72" rx="14" fill="url(#s49_terra)" stroke="#261E19" stroke-width="9"/>
    <rect x="725" y="1735" width="1550" height="68" rx="16" fill="url(#s49_teal)" stroke="#261E19" stroke-width="9"/>

    <!-- Delicate Hanging Gold Star Pendant at Top Apex (Leaves 55% Center Open!) -->
    <line x1="1500" y1="288" x2="1500" y2="415" stroke="#9A6C1E" stroke-width="7"/>
    <polygon points="${starPoints(1500, 455, 48, 20, 8)}" fill="url(#s49_gold)" stroke="#261E19" stroke-width="5"/>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S50: Set of 6 Isolated Eid Worship & Modest-Lifestyle Essentials (Mode 2)
// ============================================================================
function buildS50() {
  const defs = `
    <linearGradient id="s50_plum" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#9A4E63"/>
      <stop offset="100%" stop-color="#612839"/>
    </linearGradient>
    <linearGradient id="s50_em" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#357A67"/>
      <stop offset="100%" stop-color="#19473B"/>
    </linearGradient>
    <linearGradient id="s50_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7DC88"/>
      <stop offset="50%" stop-color="#D4A039"/>
      <stop offset="100%" stop-color="#8A5E14"/>
    </linearGradient>
    <linearGradient id="s50_sand" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7ECDC"/>
      <stop offset="100%" stop-color="#D9C1A3"/>
    </linearGradient>
    <linearGradient id="s50_wood" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#B87342"/>
      <stop offset="100%" stop-color="#6E3B1A"/>
    </linearGradient>`;

  // Item 1: Ornate Prayer Mat (Sajadah) with Tassels & Mihrab Arch
  let fringes = '';
  for (let x = -135; x <= 135; x += 30) {
    fringes += `<line x1="${x}" y1="-215" x2="${x}" y2="-248" stroke="#D4A039" stroke-width="6" stroke-linecap="round"/>`;
    fringes += `<line x1="${x}" y1="215" x2="${x}" y2="248" stroke="#D4A039" stroke-width="6" stroke-linecap="round"/>`;
  }
  const item1 = `
    <g id="item_1_prayer_mat_sajadah" transform="translate(550, 540)">
      ${fringes}
      <rect x="-155" y="-215" width="310" height="430" rx="14" fill="url(#s50_em)" stroke="#261E19" stroke-width="8"/>
      <rect x="-128" y="-188" width="256" height="376" rx="8" fill="none" stroke="#F7DC88" stroke-width="5"/>
      <!-- Inner Mihrab Arch -->
      <path d="M -98 158 L -98 -45 C -98 -115, -45 -145, 0 -168 C 45 -145, 98 -115, 98 -45 L 98 158 Z" fill="url(#s50_plum)" stroke="#F7DC88" stroke-width="6" stroke-linejoin="round"/>
      <polygon points="${starPoints(0, -15, 42, 18, 8)}" fill="url(#s50_gold)" stroke="#261E19" stroke-width="4"/>
    </g>`;

  // Item 2: Pearl & Wood Tasbih Prayer Beads Loop with Silk Tassel
  let beads = '';
  const nBeads = 18;
  for (let i = 0; i < nBeads; i++) {
    const a = (i * Math.PI * 2) / nBeads;
    const bx = Math.cos(a) * 145;
    const by = -35 + Math.sin(a) * 145;
    beads += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="22" fill="${i % 6 === 0 ? 'url(#s50_gold)' : 'url(#s50_sand)'}" stroke="#261E19" stroke-width="6"/>`;
  }
  const item2 = `
    <g id="item_2_tasbih_prayer_beads" transform="translate(1500, 545)">
      <circle cx="0" cy="-35" r="145" fill="none" stroke="#8A5E14" stroke-width="7"/>
      ${beads}
      <!-- Imam Elongated Bead & Tassel -->
      <rect x="-22" y="105" width="44" height="58" rx="18" fill="url(#s50_gold)" stroke="#261E19" stroke-width="6"/>
      <path d="M 0 163 L 48 248 L -48 248 Z" fill="url(#s50_plum)" stroke="#261E19" stroke-width="7" stroke-linejoin="round"/>
      <line x1="-14" y1="185" x2="-22" y2="242" stroke="#F7DC88" stroke-width="4"/>
      <line x1="14" y1="185" x2="22" y2="242" stroke="#F7DC88" stroke-width="4"/>
    </g>`;

  // Item 3: Velvet Black & Gold-Trimmed Peci / Songkok Cap
  const item3 = `
    <g id="item_3_velvet_peci_songkok" transform="translate(2450, 555)">
      <path d="M -205 115 L -185 -115 C -180 -145, 180 -145, 185 -115 L 205 115 C 125 155, -125 155, -205 115 Z" fill="#2A2C32" stroke="#181615" stroke-width="9" stroke-linejoin="round"/>
      <!-- Top Velvet Fold Crease -->
      <path d="M -165 -115 Q 0 -85 165 -115" fill="none" stroke="#484B54" stroke-width="8" stroke-linecap="round"/>
      <!-- Gold Embroidered Trim Band -->
      <path d="M -200 65 C -120 105, 120 105, 200 65 L 205 102 C 120 142, -120 142, -205 102 Z" fill="url(#s50_gold)" stroke="#181615" stroke-width="6" stroke-linejoin="round"/>
      <polygon points="${starPoints(0, 95, 24, 10, 8)}" fill="url(#s50_em)" stroke="#181615" stroke-width="3.5"/>
    </g>`;

  // Item 4: Luxury Crystal Oud Perfume Bottle (Attar) with Brass Filigree Cap
  const item4 = `
    <g id="item_4_oud_perfume_bottle" transform="translate(550, 1465)">
      <!-- Ornate Octagonal Crystal Body -->
      <polygon points="-105,-45 105,-45 165,35 135,205 -135,205 -165,35" fill="#FBF2DE" stroke="#261E19" stroke-width="8" stroke-linejoin="round"/>
      <!-- Golden Amber Oud Liquid Inside -->
      <polygon points="-92,15 92,15 142,45 118,185 -118,185 -142,45" fill="url(#s50_gold)" opacity="0.85"/>
      <!-- Center Brass Filigree Plaque -->
      <polygon points="${starPoints(0, 95, 58, 26, 8)}" fill="url(#s50_plum)" stroke="#F7DC88" stroke-width="5"/>
      <circle cx="0" cy="95" r="18" fill="#F7DC88"/>
      <!-- Bottle Neck & Sculpted Dome Stopper -->
      <rect x="-42" y="-105" width="84" height="62" rx="8" fill="url(#s50_gold)" stroke="#261E19" stroke-width="7"/>
      <path d="M -62 -105 C -62 -175, -25 -205, 0 -225 C 25 -205, 62 -175, 62 -105 Z" fill="url(#s50_gold)" stroke="#261E19" stroke-width="8" stroke-linejoin="round"/>
    </g>`;

  // Item 5: Open Illuminated Book on Carved Wooden Rehal Stand (Zero Text)
  const item5 = `
    <g id="item_5_book_rehal_stand" transform="translate(1500, 1485)">
      <!-- Crossed Wooden Rehal Stand -->
      <polygon points="-185,185 -125,185 165,-65 105,-65" fill="url(#s50_wood)" stroke="#261E19" stroke-width="8" stroke-linejoin="round"/>
      <polygon points="185,185 125,185 -165,-65 -105,-65" fill="url(#s50_wood)" stroke="#261E19" stroke-width="8" stroke-linejoin="round"/>
      <!-- Open Illuminated Book Pages -->
      <path d="M 0 15 C -65 -35, -145 -55, -215 -45 L -185 -175 C -115 -185, -45 -145, 0 -105 Z" fill="#FAF4E8" stroke="#261E19" stroke-width="8" stroke-linejoin="round"/>
      <path d="M 0 15 C 65 -35, 145 -55, 215 -45 L 185 -175 C 115 -185, 45 -145, 0 -105 Z" fill="#FAF4E8" stroke="#261E19" stroke-width="8" stroke-linejoin="round"/>
      <!-- Decorative Gold Page Borders & Geometric Lines (Zero Text) -->
      <line x1="-155" y1="-132" x2="-48" y2="-102" stroke="#D4A039" stroke-width="7" stroke-linecap="round"/>
      <line x1="-165" y1="-100" x2="-52" y2="-70" stroke="#357A67" stroke-width="6" stroke-linecap="round"/>
      <line x1="155" y1="-132" x2="48" y2="-102" stroke="#D4A039" stroke-width="7" stroke-linecap="round"/>
      <line x1="165" y1="-100" x2="52" y2="-70" stroke="#357A67" stroke-width="6" stroke-linecap="round"/>
    </g>`;

  // Item 6: Elegant Draped Silk Hijab / Pashmina Shawl with Gold Fringes & Pearl Pin
  const item6 = `
    <g id="item_6_silk_hijab_scarf" transform="translate(2450, 1475)">
      <!-- Back Flowing Tail with Fringes -->
      <path d="M 35 -105 C 125 -85, 165 45, 155 195 L 35 195 C 45 75, 15 -25, -15 -85 Z" fill="url(#s50_plum)" stroke="#261E19" stroke-width="8" stroke-linejoin="round"/>
      <line x1="55" y1="195" x2="55" y2="232" stroke="#D4A039" stroke-width="6" stroke-linecap="round"/>
      <line x1="85" y1="195" x2="85" y2="232" stroke="#D4A039" stroke-width="6" stroke-linecap="round"/>
      <line x1="115" y1="195" x2="115" y2="232" stroke="#D4A039" stroke-width="6" stroke-linecap="round"/>
      <line x1="142" y1="195" x2="142" y2="232" stroke="#D4A039" stroke-width="6" stroke-linecap="round"/>
      <!-- Front Draped Pashmina Tail on Left -->
      <path d="M -35 -105 C -125 -85, -165 45, -155 175 L -35 175 C -45 65, -15 -25, 15 -85 Z" fill="url(#s50_sand)" stroke="#261E19" stroke-width="8" stroke-linejoin="round"/>
      <line x1="-138" y1="175" x2="-138" y2="212" stroke="#D4A039" stroke-width="6" stroke-linecap="round"/>
      <line x1="-108" y1="175" x2="-108" y2="212" stroke="#D4A039" stroke-width="6" stroke-linecap="round"/>
      <line x1="-78" y1="175" x2="-78" y2="212" stroke="#D4A039" stroke-width="6" stroke-linecap="round"/>
      <line x1="-50" y1="175" x2="-50" y2="212" stroke="#D4A039" stroke-width="6" stroke-linecap="round"/>
      <!-- Soft Draped Neck Collar Loop -->
      <path d="M -145 -95 C -145 -205, 145 -205, 145 -95 C 145 -15, 75 28, 0 28 C -75 28, -145 -15, -145 -95 Z" fill="url(#s50_plum)" stroke="#261E19" stroke-width="8" stroke-linejoin="round"/>
      <path d="M -95 -105 C -95 -158, 95 -158, 95 -105 C 95 -58, 55 -32, 0 -32 C -55 -32, -95 -58, -95 -105 Z" fill="url(#s50_sand)" stroke="#261E19" stroke-width="7"/>
      <!-- Gold & Pearl Brooch Pin at Collar -->
      <circle cx="0" cy="22" r="26" fill="url(#s50_gold)" stroke="#261E19" stroke-width="6"/>
      <circle cx="0" cy="22" r="11" fill="#FFFFFF"/>
    </g>`;

  return wrapSvg(defs, `${item1}\n${item2}\n${item3}\n${item4}\n${item5}\n${item6}`);
}

const ASSETS = [
  { id: 'S46', file: 'S46_mudik_lebaran_travel_car_luggage_hero_vector.svg', build: buildS46, transparent: true },
  { id: 'S47', file: 'S47_eid_ornamental_corner_dividers_ribbons_set_vector.svg', build: buildS47, transparent: true },
  { id: 'S48', file: 'S48_cute_kawaii_lebaran_mascot_stickers_set_vector.svg', build: buildS48, transparent: true },
  { id: 'S49', file: 'S49_islamic_mashrabiya_window_arch_copy_space_hero_vector.svg', build: buildS49, transparent: true },
  { id: 'S50', file: 'S50_eid_modest_fashion_prayer_essentials_set_vector.svg', build: buildS50, transparent: true },
];

const filterIds = process.argv.slice(2).map((s) => s.toUpperCase());
const targets = filterIds.length ? ASSETS.filter((a) => filterIds.includes(a.id)) : ASSETS;

async function main() {
  for (const item of targets) {
    const svg = item.build();
    if (!svg.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) {
      throw new Error(`${item.file}: Missing XML header`);
    }
    if (!svg.includes(`viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"`)) {
      throw new Error(`${item.file}: Invalid viewBox/dimensions`);
    }
    if (/<text\b|<tspan\b|<image\b|<filter\b|<script\b|<foreignObject\b|<style\b/i.test(svg)) {
      throw new Error(`${item.file}: Forbidden SVG tag detected!`);
    }
    const outPath = path.join(OUT_DIR, item.file);
    fs.writeFileSync(outPath, svg, 'utf8');
    const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
    console.log(`Generated ${item.file} (${kb} KB) [transparent=${item.transparent}]`);
  }

  if (!CHROME_PATH) return;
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
