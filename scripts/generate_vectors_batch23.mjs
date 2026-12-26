import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_22');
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

// ============================================================================
// BAUHAUS / SWISS GEOMETRIC FLAT LETTERING & MODULAR NUMERAL ENGINE (0 <text>!)
// ============================================================================
const FLAT_GLYPHS = {
  A: { w: 70, d: 'M 6 96 L 35 4 L 64 96 M 17 66 L 53 66' },
  E: { w: 58, d: 'M 52 6 L 8 6 L 8 94 L 52 94 M 8 50 L 44 50' },
  H: { w: 66, d: 'M 8 4 L 8 96 M 58 4 L 58 96 M 8 50 L 58 50' },
  L: { w: 54, d: 'M 8 4 L 8 94 L 50 94' },
  N: { w: 68, d: 'M 8 96 L 8 6 L 60 94 L 60 4' },
  O: { w: 72, d: 'M 36 6 C 14 6, 6 24, 6 50 C 6 76, 14 94, 36 94 C 58 94, 66 76, 66 50 C 66 24, 58 6, 36 6 Z' },
  P: { w: 62, d: 'M 8 96 L 8 6 L 36 6 C 52 6, 58 18, 58 30 C 58 44, 52 54, 36 54 L 8 54' },
  R: { w: 64, d: 'M 8 96 L 8 6 L 36 6 C 52 6, 58 18, 58 30 C 58 42, 52 52, 36 52 L 8 52 M 36 52 L 58 96' },
  W: { w: 88, d: 'M 6 4 L 22 94 L 44 34 L 66 94 L 82 4' },
  Y: { w: 64, d: 'M 6 4 L 32 50 L 58 4 M 32 50 L 32 96' },
  '0': { w: 72, d: 'M 36 6 C 14 6, 6 24, 6 50 C 6 76, 14 94, 36 94 C 58 94, 66 76, 66 50 C 66 24, 58 6, 36 6 Z' },
  '2': { w: 66, d: 'M 8 28 C 8 10, 22 6, 36 6 C 50 6, 60 14, 60 28 C 60 44, 46 54, 26 70 L 8 94 L 62 94' },
  '7': { w: 64, d: 'M 6 6 L 60 6 L 24 96' },
  ' ': { w: 32, d: '' },
};

function flatText(text, cx, cy, scale, color = '#181C26', sw = 15, tracking = 20) {
  const chars = text.toUpperCase().split('');
  let totalW = 0;
  chars.forEach((ch, idx) => {
    const g = FLAT_GLYPHS[ch] || FLAT_GLYPHS[' '];
    totalW += g.w;
    if (idx < chars.length - 1) totalW += tracking;
  });
  let xCursor = -totalW / 2;
  let out = `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) scale(${scale})">`;
  for (const ch of chars) {
    const g = FLAT_GLYPHS[ch] || FLAT_GLYPHS[' '];
    if (g.d) {
      out += `<path d="${g.d}" transform="translate(${xCursor.toFixed(1)}, -50)" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="butt" stroke-linejoin="round"/>`;
    }
    xCursor += g.w + tracking;
  }
  out += `</g>`;
  return out;
}

// Bauhaus Modular Solid-Block Digit Builder (each digit fits cleanly in a 420x560 tile box: x 0..420, y 0..560)
function bauhausDigit(digit, x, y, scale, cPrimary, cSecondary, cAccent, cBg) {
  let inner = '';
  if (digit === '2') {
    inner = `
      <rect x="0" y="0" width="420" height="560" fill="${cBg}"/>
      <!-- Top semicircle arch -->
      <path d="M 60 220 A 150 150 0 0 1 360 220 L 250 220 A 40 40 0 0 0 170 220 Z" fill="${cPrimary}"/>
      <!-- Diagonal Bauhaus ramp -->
      <polygon points="360,220 245,220 60,440 175,440" fill="${cSecondary}"/>
      <!-- Bottom solid bar -->
      <rect x="60" y="440" width="300" height="90" fill="${cPrimary}"/>
      <!-- Geometric accent dot -->
      <circle cx="115" cy="145" r="34" fill="${cAccent}"/>
    `;
  } else if (digit === '0') {
    inner = `
      <rect x="0" y="0" width="420" height="560" fill="${cBg}"/>
      <!-- Outer pill stadium split into two contrasting halves -->
      <path d="M 210 40 A 160 160 0 0 0 50 200 L 50 370 A 160 160 0 0 0 210 530 Z" fill="${cPrimary}"/>
      <path d="M 210 40 A 160 160 0 0 1 370 200 L 370 370 A 160 160 0 0 1 210 530 Z" fill="${cSecondary}"/>
      <!-- Crisp inner stadium cutout -->
      <rect x="148" y="150" width="124" height="270" rx="62" fill="${cBg}"/>
      <!-- Central accent dot -->
      <circle cx="210" cy="285" r="32" fill="${cAccent}"/>
    `;
  } else if (digit === '7') {
    inner = `
      <rect x="0" y="0" width="420" height="560" fill="${cBg}"/>
      <!-- Bold top horizontal bar -->
      <rect x="60" y="40" width="300" height="95" fill="${cPrimary}"/>
      <!-- Diagonal architectural leg -->
      <polygon points="360,135 235,135 105,530 230,530" fill="${cSecondary}"/>
      <!-- Geometric quarter-circle accent in bottom-right -->
      <path d="M 360 530 L 360 410 A 120 120 0 0 0 240 530 Z" fill="${cAccent}"/>
    `;
  }
  return `<g transform="translate(${x},${y}) scale(${scale})">${inner}</g>`;
}

// Flat Geometric 4-Point Star
function flatStar(cx, cy, r, fill) {
  const ir = r * 0.25;
  return `<path d="M ${cx} ${cy - r} Q ${cx} ${cy - ir} ${cx + r} ${cy} Q ${cx} ${cy + ir} ${cx} ${cy + r} Q ${cx} ${cy + ir} ${cx - r} ${cy} Q ${cx} ${cy - ir} ${cx} ${cy - r} Z" fill="${fill}"/>`;
}

// ============================================================================
// S106: BAUHAUS MODULAR "2027" GEOMETRIC FLAT POSTER LOCKUP HERO
// ============================================================================
function buildS106() {
  const navy = '#181D2B';
  const cream = '#F7F1E3';
  const coral = '#E64D38';
  const cobalt = '#2554BA';
  const marigold = '#F4B93B';
  const teal = '#1B7361';

  const body = `
  <g id="bauhaus_2027_modular_geometric_hero">
    <!-- Main Crisp Swiss Grid Container (Transparent outside!) -->
    <g transform="translate(360, 290)">
      <!-- Top Header Bar: "HAPPY NEW YEAR" inside Geometric Pill & Bauhaus Blocks -->
      <rect x="0" y="0" width="2280" height="220" fill="${navy}"/>
      <!-- Left & Right Geometric Bauhaus Endcaps -->
      <path d="M 0 0 L 220 0 A 220 220 0 0 1 0 220 Z" fill="${coral}"/>
      <circle cx="160" cy="155" r="36" fill="${marigold}"/>
      <path d="M 2280 220 L 2060 220 A 220 220 0 0 1 2280 0 Z" fill="${teal}"/>
      <circle cx="2120" cy="65" r="36" fill="${marigold}"/>
      ${flatText('HAPPY NEW YEAR', 1140, 110, 0.92, cream, 15, 30)}

      <!-- 4 Modular Bauhaus Numeral Tiles: 2 - 0 - 2 - 7 (each 570 wide x 760 tall) -->
      <g transform="translate(0, 220)">
        ${bauhausDigit('2', 0, 0, 1.357, coral, navy, marigold, cream)}
        ${bauhausDigit('0', 570, 0, 1.357, cobalt, teal, marigold, '#EDE4D1')}
        ${bauhausDigit('2', 1140, 0, 1.357, marigold, coral, cream, navy)}
        ${bauhausDigit('7', 1710, 0, 1.357, teal, cobalt, coral, cream)}
      </g>

      <!-- Bottom Bauhaus Geometric Rhythm Strip (height 260) -->
      <g transform="translate(0, 980)">
        <rect x="0" y="0" width="570" height="260" fill="${cobalt}"/>
        <path d="M 0 260 A 260 260 0 0 1 260 0 L 260 260 Z" fill="${marigold}"/>
        <circle cx="425" cy="130" r="78" fill="${coral}"/>

        <rect x="570" y="0" width="570" height="260" fill="${coral}"/>
        <polygon points="570,260 855,0 1140,260" fill="${cream}"/>
        ${flatStar(855, 165, 58, navy)}

        <rect x="1140" y="0" width="570" height="260" fill="${teal}"/>
        <circle cx="1310" cy="130" r="82" fill="${cream}"/>
        <path d="M 1425 0 L 1710 0 L 1710 260 A 260 260 0 0 1 1450 0 Z" fill="${marigold}"/>

        <rect x="1710" y="0" width="570" height="260" fill="${navy}"/>
        <rect x="1785" y="65" width="420" height="130" rx="65" fill="${coral}"/>
        <circle cx="1855" cy="130" r="34" fill="${cream}"/>
        <circle cx="1995" cy="130" r="34" fill="${marigold}"/>
        <circle cx="2135" cy="130" r="34" fill="${teal}"/>
      </g>

      <!-- Crisp Architectural Grid Hairlines -->
      <rect x="0" y="0" width="2280" height="1240" fill="none" stroke="${navy}" stroke-width="14"/>
      <line x1="570" y1="220" x2="570" y2="1240" stroke="${navy}" stroke-width="10"/>
      <line x1="1140" y1="220" x2="1140" y2="1240" stroke="${navy}" stroke-width="10"/>
      <line x1="1710" y1="220" x2="1710" y2="1240" stroke="${navy}" stroke-width="10"/>
      <line x1="0" y1="220" x2="2280" y2="220" stroke="${navy}" stroke-width="10"/>
      <line x1="0" y1="980" x2="2280" y2="980" stroke="${navy}" stroke-width="10"/>
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S107: SWISS GEOMETRIC FLAT "2027" CELEBRATION BANNER (40% COPY SPACE)
// ============================================================================
function buildS107() {
  const cream = '#F7F1E3';
  const navy = '#171E2E';
  const coral = '#E64D38';
  const cobalt = '#2554BA';
  const marigold = '#F4B93B';
  const teal = '#1B7361';

  const body = `
  <g id="swiss_geometric_2027_banner">
    <!-- Warm Gallery Cream Canvas -->
    <rect x="0" y="0" width="${W}" height="${H}" fill="${cream}"/>

    <!-- Left Architectural Bauhaus Column (x: 0..1080) -->
    <g id="left_geometric_composition">
      <rect x="0" y="0" width="540" height="540" fill="${cobalt}"/>
      <path d="M 0 540 A 540 540 0 0 1 540 0 L 540 540 Z" fill="${marigold}"/>
      <circle cx="270" cy="270" r="115" fill="${navy}"/>

      <rect x="540" y="0" width="540" height="540" fill="${coral}"/>
      <polygon points="540,0 1080,0 540,540" fill="${teal}"/>
      ${flatStar(875, 335, 118, cream)}

      <rect x="0" y="540" width="540" height="920" fill="${navy}"/>
      <circle cx="270" cy="860" r="195" fill="${coral}"/>
      <path d="M 75 1460 A 195 195 0 0 1 465 1460 Z" fill="${teal}"/>

      <rect x="0" y="1460" width="1080" height="540" fill="${teal}"/>
      <path d="M 0 1460 L 540 1460 A 540 540 0 0 1 0 2000 Z" fill="${marigold}"/>
      <circle cx="810" cy="1730" r="168" fill="${cobalt}"/>
      ${flatStar(810, 1730, 82, cream)}
    </g>

    <!-- Right-Edge Vertical Geometric Accent Strip (x: 2680..3000) -->
    <g id="right_edge_accent">
      <rect x="2680" y="0" width="320" height="660" fill="${coral}"/>
      <path d="M 2680 660 A 320 320 0 0 1 3000 340 L 3000 660 Z" fill="${navy}"/>
      <rect x="2680" y="660" width="320" height="680" fill="${marigold}"/>
      <circle cx="2840" cy="1000" r="105" fill="${cobalt}"/>
      <rect x="2680" y="1340" width="320" height="660" fill="${navy}"/>
      <polygon points="2680,1340 3000,1340 3000,2000" fill="${teal}"/>
    </g>

    <!-- Clean Right-Center Swiss Typography & Copy-Space Zone (x: 1180..2580) -->
    <g id="swiss_2027_hero_typography">
      <!-- Pill Tag "HAPPY NEW YEAR" -->
      <rect x="1335" y="455" width="1090" height="148" rx="74" fill="${navy}"/>
      ${flatText('HAPPY NEW YEAR', 1880, 529, 0.72, marigold, 15, 24)}

      <!-- Giant Flat Geometric "2027" with Crisp Hard-Edge Offset Drop Shadow -->
      ${flatText('2027', 1902, 982, 3.95, coral, 18, 26)}
      ${flatText('2027', 1880, 960, 3.95, navy, 18, 26)}

      <!-- Clean Horizontal Swiss Rule & Copy-Space Breathing Room below (y: 1320..1820) -->
      <rect x="1335" y="1285" width="1090" height="18" fill="${cobalt}"/>
      <circle cx="1335" cy="1294" r="24" fill="${coral}"/>
      <circle cx="1880" cy="1294" r="24" fill="${marigold}"/>
      <circle cx="2425" cy="1294" r="24" fill="${teal}"/>

      <!-- Minimal Floating Confetti Shapes Cleanly Framing Copy Space (zero overlap!) -->
      ${flatStar(1220, 529, 48, marigold)}
      ${flatStar(2540, 529, 48, teal)}
      <circle cx="2505" cy="1485" r="24" fill="${coral}"/>
      <polygon points="1245,1485 1295,1435 1295,1535" fill="${cobalt}"/>
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S108: MID-CENTURY MODERN FLAT "20 / 27" STACKED GEOMETRIC EMBLEM HERO
// ============================================================================
function buildS108() {
  const ink = '#192231';
  const cream = '#F6EFE0';
  const terra = '#D95338';
  const ochre = '#EFA932';
  const sage = '#2D7A64';
  const blue = '#2A5599';

  const body = `
  <g id="mid_century_2027_stacked_emblem_hero">
    <!-- Floating Mid-Century Atomic Starbursts & Geometric Confetti -->
    <g id="mid_century_confetti">
      ${flatStar(745, 525, 86, ochre)}
      ${flatStar(2255, 525, 86, terra)}
      ${flatStar(665, 1465, 72, sage)}
      ${flatStar(2335, 1465, 72, blue)}
      <circle cx="845" cy="995" r="36" fill="${terra}"/>
      <circle cx="2155" cy="995" r="36" fill="${ochre}"/>
      <polygon points="735,1185 815,1125 815,1245" fill="${blue}"/>
      <polygon points="2265,1185 2185,1125 2185,1245" fill="${sage}"/>
    </g>

    <!-- Stacked 2x2 Architectural Arch & Square Grid (20 over 27) -->
    <g transform="translate(990, 260)">
      <!-- Top-Left Arch Tile: "2" -->
      <path d="M 0 510 L 0 255 A 255 255 0 0 1 510 255 L 510 510 Z" fill="${terra}"/>
      ${flatText('2', 255, 315, 2.75, cream, 18, 0)}

      <!-- Top-Right Circle Tile: "0" -->
      <circle cx="765" cy="255" r="255" fill="${ochre}"/>
      ${flatText('0', 765, 255, 2.75, ink, 18, 0)}

      <!-- Bottom-Left Square Tile: "2" -->
      <rect x="0" y="510" width="510" height="510" fill="${blue}"/>
      ${flatText('2', 255, 765, 2.75, cream, 18, 0)}

      <!-- Bottom-Right Inverted Arch Tile: "7" -->
      <path d="M 510 510 L 1020 510 L 1020 765 A 255 255 0 0 1 510 765 Z" fill="${sage}"/>
      ${flatText('7', 765, 740, 2.75, ochre, 18, 0)}

      <!-- Center Interlocking Geometric Pin -->
      <circle cx="510" cy="510" r="56" fill="${ink}"/>
      ${flatStar(510, 510, 38, cream)}

      <!-- Bottom Flat Pill Banner: "HAPPY NEW YEAR" -->
      <rect x="0" y="1095" width="1020" height="175" rx="87.5" fill="${ink}"/>
      ${flatText('HAPPY NEW YEAR', 510, 1182, 0.72, cream, 15, 22)}
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S109: BAUHAUS GEOMETRIC FLAT CONFETTI & STARBURST SEAMLESS PATTERN
// ============================================================================
function buildS109() {
  const cream = '#F7F1E3';
  const navy = '#181E2E';
  const coral = '#E64D38';
  const cobalt = '#2554BA';
  const marigold = '#F4B93B';
  const teal = '#1B7361';

  // Exact 500x500 mathematically seamless Bauhaus festive celebration tile (6x4 grid on 3000x2000!)
  const tile = `
    <rect x="0" y="0" width="500" height="500" fill="${cream}"/>
    <!-- Subtle Swiss Grid Hairlines -->
    <path d="M 250 0 L 250 500 M 0 250 L 500 250" stroke="#E5DAC4" stroke-width="3"/>

    <!-- Quadrant 1 (Top-Left): Cobalt Quarter-Circle & Coral Star -->
    <path d="M 0 0 L 145 0 A 145 145 0 0 1 0 145 Z" fill="${cobalt}"/>
    <circle cx="175" cy="78" r="32" fill="${marigold}"/>
    <polygon points="72,205 142,145 182,218" fill="${coral}"/>

    <!-- Quadrant 2 (Top-Right): Teal Semicircle Arch & Navy Star -->
    <path d="M 285 165 A 95 95 0 0 1 475 165 Z" fill="${teal}"/>
    <circle cx="380" cy="195" r="24" fill="${coral}"/>
    ${flatStar(318, 62, 42, navy)}

    <!-- Quadrant 3 (Bottom-Left): Marigold Diamond & Navy Confetti Pill -->
    <polygon points="125,285 205,365 125,445 45,365" fill="${marigold}"/>
    <circle cx="125" cy="365" r="28" fill="${cream}"/>
    <rect x="28" y="458" width="96" height="24" rx="12" fill="${teal}"/>
    <circle cx="212" cy="455" r="18" fill="${cobalt}"/>

    <!-- Quadrant 4 (Bottom-Right): Coral Arch, Cobalt Circle & Marigold Star -->
    <path d="M 500 500 L 355 500 A 145 145 0 0 1 500 355 Z" fill="${coral}"/>
    <circle cx="335" cy="345" r="46" fill="${navy}"/>
    ${flatStar(335, 345, 28, marigold)}
    <rect x="385" y="275" width="78" height="22" rx="11" fill="${cobalt}" transform="rotate(-32 424 286)"/>

    <!-- Center Interlocking Bauhaus Starburst (250, 250) -->
    <circle cx="250" cy="250" r="46" fill="${navy}"/>
    ${flatStar(250, 250, 32, cream)}

    <!-- Wrapped Edge-Midpoint Confetti Dots -->
    <circle cx="250" cy="0" r="22" fill="${coral}"/>
    <circle cx="250" cy="500" r="22" fill="${coral}"/>
    <circle cx="0" cy="250" r="22" fill="${teal}"/>
    <circle cx="500" cy="250" r="22" fill="${teal}"/>
  `;

  const defs = `
    <pattern id="bauhausFlatConfettiTile" x="0" y="0" width="500" height="500" patternUnits="userSpaceOnUse">
      ${tile}
    </pattern>`;

  const body = `
  <g id="bauhaus_flat_confetti_seamless_pattern">
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#bauhausFlatConfettiTile)"/>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S110: SET OF 6 GEOMETRIC FLAT NEW YEAR 2027 BADGES & CELEBRATION ICONS
// ============================================================================
function buildS110() {
  const navy = '#181E2E';
  const cream = '#F7F1E3';
  const coral = '#E64D38';
  const cobalt = '#2554BA';
  const marigold = '#F4B93B';
  const teal = '#1B7361';

  // ITEM 1 (560, 525): Split-Circle Bauhaus "2027" Badge
  const i1 = `
  <g id="flat_1_split_circle_2027" transform="translate(560, 525)">
    <path d="M -245 0 A 245 245 0 0 1 245 0 Z" fill="${cobalt}"/>
    <path d="M -245 0 A 245 245 0 0 0 245 0 Z" fill="${coral}"/>
    <rect x="-215" y="-82" width="430" height="164" rx="82" fill="${navy}"/>
    ${flatText('2027', 0, 0, 1.05, marigold, 16, 18)}
    ${flatStar(0, -158, 42, cream)}
    <circle cx="0" cy="158" r="26" fill="${marigold}"/>
  </g>`;

  // ITEM 2 (1500, 525): Bauhaus Arch "HAPPY 2027" Sticker
  const i2 = `
  <g id="flat_2_arch_happy_2027" transform="translate(1500, 525)">
    <path d="M -255 215 L -255 -25 A 255 255 0 0 1 255 -25 L 255 215 Z" fill="${teal}"/>
    <path d="M -185 -25 A 185 185 0 0 1 185 -25 Z" fill="${marigold}"/>
    ${flatStar(0, -112, 46, navy)}
    ${flatText('HAPPY', 0, 42, 0.72, cream, 15, 20)}
    ${flatText('2027', 0, 145, 0.92, marigold, 16, 18)}
  </g>`;

  // ITEM 3 (2440, 525): Minimalist Geometric Flat Champagne Toast
  const i3 = `
  <g id="flat_3_geometric_champagne_toast" transform="translate(2440, 525)">
    <!-- Left Glass tilted right -->
    <g transform="translate(-82, 25) rotate(14)">
      <path d="M -105 -165 L 105 -165 A 105 115 0 0 1 -105 -165 Z" fill="${cobalt}"/>
      <path d="M -105 -165 C -105 -45, 105 -45, 105 -165 Z" fill="${cobalt}"/>
      <path d="M -86 -138 C -82 -68, 82 -68, 86 -138 Z" fill="${marigold}"/>
      <rect x="-12" y="-75" width="24" height="225" fill="${navy}"/>
      <rect x="-78" y="142" width="156" height="24" rx="12" fill="${navy}"/>
    </g>
    <!-- Right Glass tilted left -->
    <g transform="translate(82, 25) rotate(-14)">
      <path d="M -105 -165 C -105 -45, 105 -45, 105 -165 Z" fill="${teal}"/>
      <path d="M -86 -138 C -82 -68, 82 -68, 86 -138 Z" fill="${marigold}"/>
      <rect x="-12" y="-75" width="24" height="225" fill="${navy}"/>
      <rect x="-78" y="142" width="156" height="24" rx="12" fill="${navy}"/>
    </g>
    <!-- Geometric Star & Circle Bubbles Rising -->
    ${flatStar(0, -195, 56, coral)}
    <circle cx="-72" cy="-215" r="20" fill="${marigold}"/>
    <circle cx="72" cy="-215" r="20" fill="${cobalt}"/>
    <circle cx="0" cy="-115" r="16" fill="${cream}"/>
  </g>`;

  // ITEM 4 (560, 1475): Swiss Checkerboard Diamond "2027" Badge
  const i4 = `
  <g id="flat_4_swiss_diamond_2027" transform="translate(560, 1480)">
    <polygon points="0,-255 285,0 0,255 -285,0" fill="${navy}"/>
    <polygon points="0,-255 142,-128 0,0 -142,-128" fill="${coral}"/>
    <polygon points="0,0 142,128 0,255 -142,128" fill="${teal}"/>
    <rect x="-205" y="-76" width="410" height="152" fill="${cream}"/>
    ${flatText('2027', 0, 0, 1.02, navy, 16, 18)}
  </g>`;

  // ITEM 5 (1500, 1475): Bauhaus Geometric Flat Firework Burst
  let fwRays = '';
  const cols = [coral, cobalt, marigold, teal];
  for (let i = 0; i < 12; i++) {
    const a = i * 30;
    const col = cols[i % 4];
    const isLong = i % 2 === 0;
    fwRays += `<g transform="rotate(${a})">
      <rect x="-11" y="${isLong ? -225 : -175}" width="22" height="${isLong ? 145 : 95}" rx="11" fill="${col}"/>
      <circle cx="0" cy="${isLong ? -258 : -205}" r="${isLong ? 20 : 14}" fill="${cols[(i + 2) % 4]}"/>
    </g>`;
  }
  const i5 = `
  <g id="flat_5_bauhaus_firework_burst" transform="translate(1500, 1480)">
    ${fwRays}
    <circle cx="0" cy="0" r="64" fill="${navy}"/>
    ${flatStar(0, 0, 44, marigold)}
  </g>`;

  // ITEM 6 (2440, 1475): Swiss Retro Ticket Stamp "HELLO 2027"
  const i6 = `
  <g id="flat_6_swiss_ticket_hello_2027" transform="translate(2440, 1480)">
    <rect x="-275" y="-195" width="550" height="390" rx="36" fill="${cream}" stroke="${navy}" stroke-width="14"/>
    <rect x="-275" y="-195" width="550" height="130" rx="36" fill="${cobalt}"/>
    <rect x="-275" y="-105" width="550" height="40" fill="${cobalt}"/>
    ${flatText('HELLO', 0, -130, 0.72, cream, 15, 26)}
    ${flatText('2027', 0, 62, 1.12, coral, 18, 20)}
    <circle cx="-226" cy="62" r="18" fill="${marigold}"/>
    <circle cx="226" cy="62" r="18" fill="${teal}"/>
  </g>`;

  const body = `
  <g id="geometric_flat_2027_stickers_6in1_pack">
    ${i1}
    ${i2}
    ${i3}
    ${i4}
    ${i5}
    ${i6}
  </g>`;

  return wrapSvg('', body);
}

const ASSETS = [
  { id: 'S106', file: 'S106_bauhaus_2027_modular_geometric_poster_hero_vector.svg', build: buildS106, transparent: true },
  { id: 'S107', file: 'S107_swiss_geometric_2027_flat_celebration_banner_vector.svg', build: buildS107, transparent: false },
  { id: 'S108', file: 'S108_mid_century_flat_2027_stacked_emblem_hero_vector.svg', build: buildS108, transparent: true },
  { id: 'S109', file: 'S109_geometric_flat_2027_confetti_seamless_pattern_vector.svg', build: buildS109, transparent: false },
  { id: 'S110', file: 'S110_geometric_flat_new_year_2027_stickers_set_vector.svg', build: buildS110, transparent: true },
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
    const extUrls = (svg.match(/https?:\/\/[^\s"'<>]+/gi) || []).filter((u) => u !== 'http://www.w3.org/2000/svg');
    if (extUrls.length > 0) {
      throw new Error(`${item.file}: External URLs found: ${extUrls.join(', ')}`);
    }
    const outPath = path.join(OUT_DIR, item.file);
    fs.writeFileSync(outPath, svg, 'utf8');
    const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
    console.log(`PASS Gate 1: ${item.file} (${kb} KB) [6.00 MP, transparent=${item.transparent}, 0 <text> tags]`);
  }

  if (!CHROME_PATH) {
    console.warn('Chrome/Edge not found; skipping PNG QC previews.');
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
      console.log(`Rendered QC preview: qc_preview_${item.id}.png`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
