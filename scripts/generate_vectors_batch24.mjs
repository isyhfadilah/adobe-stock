import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_24');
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

// Shared Bauhaus / Geometric Flat Islamic Motifs (100% crisp solid flat planes!)
const C = {
  indigo: '#17243D',
  indigoMid: '#243A63',
  teal: '#1B7564',
  tealLight: '#49A38F',
  terra: '#D95A3A',
  saffron: '#F3B73B',
  sand: '#F6EFE0',
  sandDark: '#E5D8C0',
};

// Geometric 8-Point Rub el Hizb Islamic Star (2 overlapping squares)
function rubElHizb(cx, cy, r, fillOuter, fillInner = C.sand) {
  const s = r * 1.414;
  return `<g transform="translate(${cx},${cy})">
    <rect x="${(-s / 2).toFixed(1)}" y="${(-s / 2).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" fill="${fillOuter}"/>
    <rect x="${(-s / 2).toFixed(1)}" y="${(-s / 2).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" fill="${fillOuter}" transform="rotate(45)"/>
    <circle cx="0" cy="0" r="${(r * 0.42).toFixed(1)}" fill="${fillInner}"/>
  </g>`;
}

// Geometric Flat Crescent Moon (sharp mathematical 2-circle difference silhouette)
function flatCrescent(cx, cy, r, rotDeg, fill) {
  return `<g transform="translate(${cx},${cy}) rotate(${rotDeg})">
    <path d="M ${(r * 0.35).toFixed(1)} ${(-r * 0.94).toFixed(1)} A ${r} ${r} 0 1 0 ${(r * 0.35).toFixed(1)} ${(r * 0.94).toFixed(1)} A ${(r * 0.78).toFixed(1)} ${(r * 0.78).toFixed(1)} 0 1 1 ${(r * 0.35).toFixed(1)} ${(-r * 0.94).toFixed(1)} Z" fill="${fill}"/>
  </g>`;
}

// Flat 4-Point Geometric Star
function flatStar(cx, cy, r, fill) {
  const ir = r * 0.25;
  return `<path d="M ${cx} ${cy - r} Q ${cx} ${cy - ir} ${cx + r} ${cy} Q ${cx} ${cy + ir} ${cx} ${cy + r} Q ${cx} ${cy + ir} ${cx - r} ${cy} Q ${cx} ${cy - ir} ${cx} ${cy - r} Z" fill="${fill}"/>`;
}

// ============================================================================
// S116: BAUHAUS GEOMETRIC FLAT RAMADAN MOSQUE & ARCH HERO
// ============================================================================
function buildS116() {
  const body = `
  <g id="ramadan_geometric_flat_mosque_arch_hero">
    <!-- Outer Architectural Pointed Arch Backdrop Card (Transparent outside!) -->
    <path d="M 885 1745 L 885 835 C 885 465, 1175 245, 1500 245 C 1825 245, 2115 465, 2115 835 L 2115 1745 Z" fill="${C.indigo}"/>
    <!-- Inner Sand Arch Frame -->
    <path d="M 955 1675 L 955 855 C 955 525, 1215 325, 1500 325 C 1785 325, 2045 525, 2045 855 L 2045 1675 Z" fill="${C.sand}"/>

    <!-- Geometric Night Sky Half-Circle behind Mosque -->
    <path d="M 1035 1195 A 465 465 0 0 1 1965 1195 Z" fill="${C.indigo}"/>
    <!-- Saffron Sun/Moon Disc & Crescent -->
    <circle cx="1500" cy="645" r="145" fill="${C.saffron}"/>
    ${flatCrescent(1500, 645, 96, -18, C.indigo)}
    ${flatStar(1235, 675, 44, C.saffron)}
    ${flatStar(1765, 675, 44, C.saffron)}
    <circle cx="1155" cy="845" r="18" fill="${C.tealLight}"/>
    <circle cx="1845" cy="845" r="18" fill="${C.tealLight}"/>

    <!-- Left & Right Geometric Flat Minarets -->
    <g id="flat_minarets">
      <!-- Left Minaret -->
      <rect x="1085" y="965" width="96" height="535" fill="${C.terra}"/>
      <rect x="1065" y="965" width="136" height="36" fill="${C.saffron}"/>
      <polygon points="1085,965 1133,815 1181,965" fill="${C.teal}"/>
      <circle cx="1133" cy="795" r="18" fill="${C.saffron}"/>
      <rect x="1115" y="1065" width="36" height="72" rx="18" fill="${C.sand}"/>

      <!-- Right Minaret -->
      <rect x="1819" y="965" width="96" height="535" fill="${C.terra}"/>
      <rect x="1799" y="965" width="136" height="36" fill="${C.saffron}"/>
      <polygon points="1819,965 1867,815 1915,965" fill="${C.teal}"/>
      <circle cx="1867" cy="795" r="18" fill="${C.saffron}"/>
      <rect x="1849" y="1065" width="36" height="72" rx="18" fill="${C.sand}"/>
    </g>

    <!-- Central Two-Tone Bauhaus Mosque Dome -->
    <g id="flat_central_dome">
      <!-- Left Half Dome (Deep Teal) -->
      <path d="M 1500 845 C 1345 895, 1245 1035, 1245 1195 L 1500 1195 Z" fill="${C.teal}"/>
      <!-- Right Half Dome (Light Teal) -->
      <path d="M 1500 845 C 1655 895, 1755 1035, 1755 1195 L 1500 1195 Z" fill="${C.tealLight}"/>
      <!-- Spire Finial -->
      <rect x="1492" y="755" width="16" height="95" fill="${C.saffron}"/>
      <circle cx="1500" cy="745" r="22" fill="${C.saffron}"/>
    </g>

    <!-- Geometric Mosque Facade & Arched Portals -->
    <g id="flat_mosque_facade">
      <rect x="1205" y="1195" width="590" height="305" fill="${C.indigoMid}"/>
      <rect x="1185" y="1195" width="630" height="38" fill="${C.saffron}"/>
      <!-- Central Arch Portal -->
      <path d="M 1412 1500 L 1412 1345 A 88 88 0 0 1 1588 1345 L 1588 1500 Z" fill="${C.saffron}"/>
      <path d="M 1445 1500 L 1445 1365 A 55 55 0 0 1 1555 1365 L 1555 1500 Z" fill="${C.indigo}"/>
      <!-- Flanking Arched Windows -->
      <path d="M 1265 1445 L 1265 1345 A 45 45 0 0 1 1355 1345 L 1355 1445 Z" fill="${C.tealLight}"/>
      <path d="M 1645 1445 L 1645 1345 A 45 45 0 0 1 1735 1345 L 1735 1445 Z" fill="${C.tealLight}"/>
    </g>

    <!-- Bottom Bauhaus Geometric Plinth Bar -->
    <g id="flat_geometric_plinth">
      <rect x="1035" y="1500" width="930" height="105" fill="${C.terra}"/>
      <rect x="1035" y="1500" width="310" height="105" fill="${C.teal}"/>
      <rect x="1655" y="1500" width="310" height="105" fill="${C.teal}"/>
      ${rubElHizb(1500, 1552, 34, C.saffron, C.indigo)}
      <circle cx="1190" cy="1552" r="24" fill="${C.saffron}"/>
      <circle cx="1810" cy="1552" r="24" fill="${C.saffron}"/>
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S117: SWISS GEOMETRIC FLAT RAMADAN COPY-SPACE BANNER (50% COPY SPACE)
// ============================================================================
function buildS117() {
  // Modular Flat Lantern Helper
  function miniLantern(cx, topY, chainLen, scale = 1) {
    const ly = topY + chainLen;
    return `<g>
      <rect x="${(cx - 5).toFixed(1)}" y="${topY}" width="10" height="${chainLen}" fill="${C.indigo}"/>
      <g transform="translate(${cx},${ly}) scale(${scale})">
        <circle cx="0" cy="-16" r="18" fill="${C.saffron}"/>
        <path d="M -68 52 A 68 68 0 0 1 68 52 Z" fill="${C.terra}"/>
        <rect x="-82" y="52" width="164" height="26" fill="${C.indigo}"/>
        <polygon points="-68,78 68,78 52,248 -52,248" fill="${C.saffron}"/>
        <polygon points="-28,78 28,78 22,248 -22,248" fill="${C.sand}"/>
        <rect x="-74" y="248" width="148" height="28" fill="${C.indigo}"/>
        <polygon points="-46,276 46,276 0,322" fill="${C.teal}"/>
      </g>
    </g>`;
  }

  const body = `
  <g id="ramadan_swiss_flat_copy_space_banner">
    <!-- Warm Desert Sand Gallery Canvas -->
    <rect x="0" y="0" width="${W}" height="${H}" fill="${C.sand}"/>

    <!-- Left Architectural Bauhaus Islamic Column (x: 0..1240) -->
    <g id="left_islamic_bauhaus_grid">
      <!-- Top-Left Indigo Square with Saffron Crescent -->
      <rect x="0" y="0" width="620" height="660" fill="${C.indigo}"/>
      ${flatCrescent(310, 330, 185, -20, C.saffron)}
      ${flatStar(435, 225, 58, C.sand)}

      <!-- Top-Mid Teal Arch Block -->
      <rect x="620" y="0" width="620" height="660" fill="${C.teal}"/>
      <path d="M 620 660 L 620 310 A 310 310 0 0 1 1240 310 L 1240 660 Z" fill="${C.terra}"/>
      ${rubElHizb(930, 385, 118, C.saffron, C.indigo)}

      <!-- Mid-Left Sand & Geometric Dome Composition -->
      <rect x="0" y="660" width="1240" height="680" fill="${C.indigoMid}"/>
      <path d="M 140 1340 A 480 480 0 0 1 1100 1340 Z" fill="${C.tealLight}"/>
      <path d="M 320 1340 A 300 300 0 0 1 920 1340 Z" fill="${C.saffron}"/>
      <path d="M 460 1340 A 160 160 0 0 1 780 1340 Z" fill="${C.indigo}"/>

      <!-- Bottom-Left Geometric Tiles -->
      <rect x="0" y="1340" width="620" height="660" fill="${C.terra}"/>
      <path d="M 0 1340 L 620 1340 A 620 620 0 0 1 0 1960 Z" fill="${C.saffron}"/>
      <circle cx="445" cy="1795" r="108" fill="${C.indigo}"/>

      <rect x="620" y="1340" width="620" height="660" fill="${C.indigo}"/>
      <polygon points="620,2000 930,1340 1240,2000" fill="${C.teal}"/>
      ${flatStar(930, 1745, 92, C.sand)}
    </g>

    <!-- Hanging Minimalist Flat Lanterns along Top-Right Copy-Space Zone -->
    <g id="hanging_flat_lanterns">
      ${miniLantern(1545, 0, 175, 0.92)}
      ${miniLantern(2655, 0, 215, 0.96)}
      ${miniLantern(2100, 0, 105, 0.72)}
    </g>

    <!-- Clean Right-Side Copy-Space Framing Accents (50%+ completely open sand space!) -->
    <g id="copy_space_accents">
      <rect x="1485" y="1765" width="1240" height="18" fill="${C.indigo}"/>
      <circle cx="1485" cy="1774" r="24" fill="${C.terra}"/>
      <circle cx="2105" cy="1774" r="24" fill="${C.saffron}"/>
      <circle cx="2725" cy="1774" r="24" fill="${C.teal}"/>
      ${flatStar(1485, 1645, 42, C.saffron)}
      ${flatStar(2725, 1645, 42, C.teal)}
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S118: MINIMALIST BAUHAUS GEOMETRIC FLAT FANOOS LANTERN HERO
// ============================================================================
function buildS118() {
  const body = `
  <g id="ramadan_bauhaus_flat_fanoos_hero">
    <!-- Radiating Geometric Flat Light Rays Behind Lantern -->
    <g id="flat_light_rays" transform="translate(1500, 1045)">
      <rect x="-565" y="-14" width="165" height="28" rx="14" fill="${C.saffron}"/>
      <rect x="400" y="-14" width="165" height="28" rx="14" fill="${C.saffron}"/>
      <rect x="-525" y="-14" width="135" height="28" rx="14" fill="${C.terra}" transform="rotate(28)"/>
      <rect x="390" y="-14" width="135" height="28" rx="14" fill="${C.terra}" transform="rotate(28)"/>
      <rect x="-525" y="-14" width="135" height="28" rx="14" fill="${C.tealLight}" transform="rotate(-28)"/>
      <rect x="390" y="-14" width="135" height="28" rx="14" fill="${C.tealLight}" transform="rotate(-28)"/>
      ${flatStar(-465, -365, 62, C.saffron)}
      ${flatStar(465, -365, 62, C.saffron)}
      <circle cx="-485" cy="285" r="28" fill="${C.teal}"/>
      <circle cx="485" cy="285" r="28" fill="${C.teal}"/>
    </g>

    <!-- Hanging Ring & Crown -->
    <circle cx="1500" cy="265" r="68" fill="none" stroke="${C.indigo}" stroke-width="26"/>
    <circle cx="1500" cy="265" r="32" fill="${C.saffron}"/>

    <!-- Split Two-Tone Geometric Lantern Dome -->
    <path d="M 1500 325 C 1325 365, 1215 485, 1215 625 L 1500 625 Z" fill="${C.terra}"/>
    <path d="M 1500 325 C 1675 365, 1785 485, 1785 625 L 1500 625 Z" fill="${C.saffron}"/>
    <!-- Upper Architectural Collar -->
    <rect x="1155" y="625" width="690" height="72" rx="18" fill="${C.indigo}"/>
    <rect x="1215" y="697" width="570" height="36" fill="${C.teal}"/>

    <!-- Tapered Geometric Lantern Chamber -->
    <polygon points="1225,733 1775,733 1705,1415 1295,1415" fill="${C.indigo}"/>
    <!-- Glowing Flat Saffron & Cream Inner Arch Window -->
    <path d="M 1315 1365 L 1315 945 C 1315 815, 1685 815, 1685 945 L 1685 1365 Z" fill="${C.saffron}"/>
    <path d="M 1395 1365 L 1395 1005 C 1395 915, 1605 915, 1605 1005 L 1605 1365 Z" fill="${C.sand}"/>
    <!-- Flat Geometric Candle Flame Inside -->
    <path d="M 1500 1015 C 1548 1095, 1558 1175, 1500 1205 C 1442 1175, 1452 1095, 1500 1015 Z" fill="${C.terra}"/>
    <path d="M 1500 1085 C 1524 1125, 1528 1165, 1500 1185 C 1472 1165, 1476 1125, 1500 1085 Z" fill="${C.saffron}"/>
    <rect x="1455" y="1215" width="90" height="150" fill="${C.teal}"/>

    <!-- Stepped Geometric Pedestal Base -->
    <rect x="1235" y="1415" width="530" height="58" rx="14" fill="${C.teal}"/>
    <polygon points="1255,1473 1745,1473 1815,1635 1185,1635" fill="${C.indigo}"/>
    <rect x="1145" y="1635" width="710" height="62" rx="20" fill="${C.terra}"/>
    ${rubElHizb(1500, 1554, 42, C.saffron, C.indigo)}
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S119: MODERN GEOMETRIC FLAT RAMADAN ARCH, CRESCENT & STAR SEAMLESS PATTERN
// ============================================================================
function buildS119() {
  // Exact 500x500 mathematically seamless tile on 3000x2000 (6x4 grid!)
  const tile = `
    <rect x="0" y="0" width="500" height="500" fill="${C.indigo}"/>
    <!-- Subtle Geometric Ogee Arch Grid -->
    <path d="M 0 250 A 250 250 0 0 1 500 250" fill="none" stroke="${C.indigoMid}" stroke-width="6"/>
    <path d="M 0 500 A 250 250 0 0 1 250 250 A 250 250 0 0 1 500 500" fill="none" stroke="${C.indigoMid}" stroke-width="6"/>

    <!-- Center Modern Geometric Mosque Arch Motif (250, 250) -->
    <path d="M 175 345 L 175 235 A 75 75 0 0 1 325 235 L 325 345 Z" fill="${C.teal}"/>
    <path d="M 205 345 L 205 255 A 45 45 0 0 1 295 255 L 295 345 Z" fill="${C.sand}"/>
    <circle cx="250" cy="255" r="22" fill="${C.terra}"/>
    <rect x="165" y="345" width="170" height="20" fill="${C.saffron}"/>

    <!-- Wrapped Corner 8-Point Rub el Hizb Stars (exact 4-corner wrap) -->
    ${rubElHizb(0, 0, 56, C.terra, C.saffron)}
    ${rubElHizb(500, 0, 56, C.terra, C.saffron)}
    ${rubElHizb(0, 500, 56, C.terra, C.saffron)}
    ${rubElHizb(500, 500, 56, C.terra, C.saffron)}

    <!-- Wrapped Edge-Midpoint Saffron Crescents -->
    ${flatCrescent(250, 0, 48, -22, C.saffron)}
    ${flatCrescent(250, 500, 48, -22, C.saffron)}
    ${flatCrescent(0, 250, 48, 22, C.tealLight)}
    ${flatCrescent(500, 250, 48, 22, C.tealLight)}

    <!-- Diagonal Geometric Stars & Sand Dots -->
    ${flatStar(125, 125, 28, C.saffron)}
    ${flatStar(375, 125, 28, C.saffron)}
    ${flatStar(125, 375, 28, C.sand)}
    ${flatStar(375, 375, 28, C.sand)}
    <circle cx="125" cy="250" r="10" fill="${C.terra}"/>
    <circle cx="375" cy="250" r="10" fill="${C.terra}"/>
    <circle cx="250" cy="115" r="10" fill="${C.tealLight}"/>
    <circle cx="250" cy="415" r="10" fill="${C.tealLight}"/>
  `;

  const defs = `
    <pattern id="ramadanFlatGeometricTile" x="0" y="0" width="500" height="500" patternUnits="userSpaceOnUse">
      ${tile}
    </pattern>`;

  const body = `
  <g id="ramadan_geometric_flat_seamless_pattern">
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#ramadanFlatGeometricTile)"/>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S120: SET OF 6 MODERN GEOMETRIC FLAT RAMADAN ELEMENTS (6-IN-1 PACK)
// ============================================================================
function buildS120() {
  // ITEM 1 (560, 525): Crescent Moon & Rub el Hizb Star Medallion
  const i1 = `
  <g id="ram_1_crescent_star_medallion" transform="translate(560, 525)">
    <circle cx="0" cy="0" r="245" fill="${C.indigo}"/>
    ${flatCrescent(-22, 6, 158, -18, C.saffron)}
    ${rubElHizb(102, -48, 56, C.terra, C.sand)}
    ${flatStar(96, 98, 32, C.tealLight)}
  </g>`;

  // ITEM 2 (1500, 525): Modular Flat Hanging Fanoos Lantern
  const i2 = `
  <g id="ram_2_flat_fanoos_lantern" transform="translate(1500, 525)">
    <circle cx="0" cy="-232" r="28" fill="none" stroke="${C.indigo}" stroke-width="14"/>
    <path d="M -98 -112 A 98 98 0 0 1 98 -112 Z" fill="${C.terra}"/>
    <rect x="-126" y="-112" width="252" height="32" rx="8" fill="${C.indigo}"/>
    <polygon points="-104,-80 104,-80 82,165 -82,165" fill="${C.teal}"/>
    <path d="M -52 142 L -52 12 A 52 52 0 0 1 52 12 L 52 142 Z" fill="${C.saffron}"/>
    <path d="M 0 18 C 24 58, 28 96, 0 112 C -28 96, -24 58, 0 18 Z" fill="${C.sand}"/>
    <rect x="-112" y="165" width="224" height="34" rx="8" fill="${C.indigo}"/>
    <polygon points="-76,199 76,199 0,255" fill="${C.saffron}"/>
  </g>`;

  // ITEM 3 (2440, 525): Minimalist Bauhaus Mosque Dome & Twin Minarets
  const i3 = `
  <g id="ram_3_bauhaus_mosque_badge" transform="translate(2440, 545)">
    <!-- Twin Minarets -->
    <rect x="-215" y="-115" width="56" height="315" fill="${C.terra}"/>
    <polygon points="-215,-115 -187,-195 -159,-115" fill="${C.saffron}"/>
    <rect x="159" y="-115" width="56" height="315" fill="${C.terra}"/>
    <polygon points="159,-115 187,-195 215,-115" fill="${C.saffron}"/>
    <!-- Split Dome -->
    <path d="M 0 -215 C -98 -175, -145 -85, -145 15 L 0 15 Z" fill="${C.teal}"/>
    <path d="M 0 -215 C 98 -175, 145 -85, 145 15 L 0 15 Z" fill="${C.tealLight}"/>
    <circle cx="0" cy="-238" r="18" fill="${C.saffron}"/>
    <!-- Facade -->
    <rect x="-165" y="15" width="330" height="185" fill="${C.indigo}"/>
    <path d="M -52 200 L -52 102 A 52 52 0 0 1 52 102 L 52 200 Z" fill="${C.saffron}"/>
    <rect x="-245" y="200" width="490" height="34" rx="12" fill="${C.saffron}"/>
  </g>`;

  // ITEM 4 (560, 1475): Geometric Flat Woven Ketupat Diamond
  const i4 = `
  <g id="ram_4_flat_woven_ketupat" transform="translate(560, 1480)">
    <!-- Top Loop -->
    <path d="M 0 -195 C -58 -275, 58 -275, 0 -195" fill="none" stroke="${C.teal}" stroke-width="18" stroke-linecap="round"/>
    <!-- 3x3 Rotated Woven Checkerboard Diamond -->
    <g transform="rotate(45)">
      <rect x="-144" y="-144" width="288" height="288" rx="16" fill="${C.indigo}"/>
      <rect x="-132" y="-132" width="84" height="84" fill="${C.teal}"/>
      <rect x="-42" y="-132" width="84" height="84" fill="${C.saffron}"/>
      <rect x="48" y="-132" width="84" height="84" fill="${C.teal}"/>
      <rect x="-132" y="-42" width="84" height="84" fill="${C.saffron}"/>
      <rect x="-42" y="-42" width="84" height="84" fill="${C.tealLight}"/>
      <rect x="48" y="-42" width="84" height="84" fill="${C.saffron}"/>
      <rect x="-132" y="48" width="84" height="84" fill="${C.teal}"/>
      <rect x="-42" y="48" width="84" height="84" fill="${C.saffron}"/>
      <rect x="48" y="48" width="84" height="84" fill="${C.teal}"/>
    </g>
    <!-- Two Flat Hanging Leaf Tails -->
    <polygon points="-24,195 -88,285 -38,285 4,205" fill="${C.teal}"/>
    <polygon points="24,195 88,285 38,285 -4,205" fill="${C.saffron}"/>
  </g>`;

  // ITEM 5 (1500, 1475): Modern Flat Arabic Dallah Coffee Pot & Finjan Cup
  const i5 = `
  <g id="ram_5_flat_arabic_dallah" transform="translate(1500, 1495)">
    <!-- Handle (Right) -->
    <path d="M 52 -95 C 185 -115, 195 95, 65 135" fill="none" stroke="${C.indigo}" stroke-width="26" stroke-linecap="round"/>
    <!-- Curved Spout (Left) -->
    <path d="M -78 15 C -175 -15, -215 -115, -245 -145 C -195 -135, -145 -65, -62 -55 Z" fill="${C.saffron}"/>
    <!-- Sculpted Geometric Pot Body -->
    <path d="M -52 -118 L 52 -118 L 88 28 C 102 108, 68 175, 0 175 C -68 175, -102 108, -88 28 Z" fill="${C.saffron}"/>
    <rect x="-78" y="25" width="156" height="32" fill="${C.terra}"/>
    <!-- Lid & Finial -->
    <path d="M -62 -118 A 62 62 0 0 1 62 -118 Z" fill="${C.indigo}"/>
    <polygon points="0,-245 -18,-178 18,-178" fill="${C.saffron}"/>
    <!-- Base Foot -->
    <rect x="-72" y="175" width="144" height="28" rx="10" fill="${C.indigo}"/>
    <!-- Accompanying Small Finjan Cup (Left Bottom) -->
    <path d="M -235 95 L -145 95 L -158 195 L -222 195 Z" fill="${C.teal}"/>
    <rect x="-235" y="128" width="90" height="18" fill="${C.sand}"/>
  </g>`;

  // ITEM 6 (2440, 1475): Geometric Flat Islamic Arched Window & Night Sky
  const i6 = `
  <g id="ram_6_islamic_arched_window" transform="translate(2440, 1480)">
    <path d="M -205 235 L -205 -45 C -205 -185, -95 -245, 0 -245 C 95 -245, 205 -185, 205 -45 L 205 235 Z" fill="${C.terra}"/>
    <path d="M -165 205 L -165 -38 C -165 -148, -78 -198, 0 -198 C 78 -198, 165 -148, 165 -38 L 165 205 Z" fill="${C.indigo}"/>
    ${flatCrescent(-18, -45, 82, -18, C.saffron)}
    ${flatStar(72, -92, 32, C.sand)}
    <!-- Bottom Geometric Mashrabiya Lattice -->
    <rect x="-165" y="95" width="330" height="110" fill="${C.teal}"/>
    ${rubElHizb(-85, 150, 28, C.saffron, C.indigo)}
    ${rubElHizb(0, 150, 28, C.sand, C.indigo)}
    ${rubElHizb(85, 150, 28, C.saffron, C.indigo)}
  </g>`;

  const body = `
  <g id="ramadan_geometric_flat_6in1_pack">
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
  { id: 'S116', file: 'S116_ramadan_geometric_flat_mosque_arch_hero_vector.svg', build: buildS116, transparent: true },
  { id: 'S117', file: 'S117_ramadan_geometric_flat_copy_space_banner_vector.svg', build: buildS117, transparent: false },
  { id: 'S118', file: 'S118_ramadan_geometric_flat_fanoos_lantern_hero_vector.svg', build: buildS118, transparent: true },
  { id: 'S119', file: 'S119_ramadan_geometric_flat_bauhaus_seamless_pattern_vector.svg', build: buildS119, transparent: false },
  { id: 'S120', file: 'S120_ramadan_geometric_flat_elements_badges_set_vector.svg', build: buildS120, transparent: true },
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
    console.log(`PASS Gate 1: ${item.file} (${kb} KB) [6.00 MP, transparent=${item.transparent}]`);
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
