import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_25');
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
// LOCKED MASTER STYLE BIBLE — "MODERN ROMANCE" GEOMETRIC FLAT COLLECTION
// (Shared identically across Vector_Batch_25, 26, and 27 for Gumroad Bundle!)
// ============================================================================
const C = {
  plum: '#2B1429',      // Primary structural dark anchor
  plumMid: '#4A2146',   // Secondary deep tone
  crimson: '#D6334E',   // Hero romantic accent
  blush: '#F28CA2',     // Soft dusty rose
  coral: '#E56B4E',     // Warm editorial terracotta-coral
  cream: '#FAF3E8',     // Clean gallery cream neutral
  creamDark: '#EDE0CE', // Soft warm sand
  sage: '#2D7A62',      // Fresh botanical contrast
  sageLight: '#5BA38A', // Secondary botanical highlight
  gold: '#F4B942',      // Celebratory spark accent
};

// Pure Geometric Flat Split-Tone Heart centered at (cx, cy), size s
function flatHeart(cx, cy, s, fillLeft, fillRight = null, rotDeg = 0) {
  const r = fillRight || fillLeft;
  return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rotDeg}) scale(${(s / 100).toFixed(3)})">
    <path d="M 0 -22 C 0 -62, -52 -78, -76 -42 C -98 -8, -72 42, 0 88 Z" fill="${fillLeft}"/>
    <path d="M 0 -22 C 0 -62, 52 -78, 76 -42 C 98 -8, 72 42, 0 88 Z" fill="${r}"/>
  </g>`;
}

// Pure Geometric Flat 4-Point Star
function flatStar(cx, cy, r, fill) {
  const ir = r * 0.25;
  return `<path d="M ${cx} ${cy - r} Q ${cx} ${cy - ir} ${cx + r} ${cy} Q ${cx} ${cy + ir} ${cx} ${cy + r} Q ${cx} ${cy + ir} ${cx - r} ${cy} Q ${cx} ${cy - ir} ${cx} ${cy - r} Z" fill="${fill}"/>`;
}

// Geometric Flat Bauhaus Rose Bloom (concentric offset circles + petals)
function flatRose(cx, cy, r, cOuter = C.crimson, cMid = C.blush, cCore = C.gold) {
  return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)})">
    <circle cx="0" cy="0" r="${r}" fill="${cOuter}"/>
    <path d="M ${(-r * 0.85).toFixed(1)} 0 A ${(r * 0.85).toFixed(1)} ${(r * 0.85).toFixed(1)} 0 0 1 ${(r * 0.85).toFixed(1)} 0 Z" fill="${cMid}"/>
    <circle cx="0" cy="${(r * 0.12).toFixed(1)}" r="${(r * 0.56).toFixed(1)}" fill="${cOuter}"/>
    <path d="M 0 ${(-r * 0.42).toFixed(1)} A ${(r * 0.42).toFixed(1)} ${(r * 0.42).toFixed(1)} 0 1 0 0 ${(r * 0.42).toFixed(1)} Z" fill="${cMid}"/>
    <circle cx="0" cy="0" r="${(r * 0.24).toFixed(1)}" fill="${cCore}"/>
  </g>`;
}

// Geometric Flat Mid-Century Tulip Bloom pointing up from (0,0)
function flatTulip(cx, cy, s, rotDeg, cLeft = C.crimson, cRight = C.coral, cCenter = C.blush) {
  return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rotDeg}) scale(${(s / 100).toFixed(3)})">
    <!-- Center petal -->
    <path d="M 0 0 C -38 -25, -42 -95, 0 -132 C 42 -95, 38 -25, 0 0 Z" fill="${cCenter}"/>
    <!-- Left quarter-circle petal -->
    <path d="M 0 0 C -58 0, -76 -48, -62 -112 C -26 -96, -8 -58, 0 0 Z" fill="${cLeft}"/>
    <!-- Right quarter-circle petal -->
    <path d="M 0 0 C 58 0, 76 -48, 62 -112 C 26 -96, 8 -58, 0 0 Z" fill="${cRight}"/>
  </g>`;
}

// Geometric Flat Botanical Leaf pointing up from (0,0)
function flatLeaf(x, y, len, wid, rotDeg, fillLeft = C.sage, fillRight = C.sageLight) {
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg})">
    <path d="M 0 0 C ${(-wid).toFixed(1)} ${(-len * 0.3).toFixed(1)}, ${(-wid * 0.9).toFixed(1)} ${(-len * 0.78).toFixed(1)}, 0 ${(-len).toFixed(1)} Z" fill="${fillLeft}"/>
    <path d="M 0 0 C ${(wid).toFixed(1)} ${(-len * 0.3).toFixed(1)}, ${(wid * 0.9).toFixed(1)} ${(-len * 0.78).toFixed(1)}, 0 ${(-len).toFixed(1)} Z" fill="${fillRight}"/>
  </g>`;
}

// ============================================================================
// S121: BAUHAUS GEOMETRIC FLAT LOVE LETTER & FLORAL ARCH HERO
// ============================================================================
function buildS121() {
  const body = `
  <g id="valentine_geometric_flat_love_letter_arch_hero">
    <!-- Outer Architectural Deep Plum Arch Card (Transparent outside!) -->
    <path d="M 885 1745 L 885 835 C 885 455, 1175 245, 1500 245 C 1825 245, 2115 455, 2115 835 L 2115 1745 Z" fill="${C.plum}"/>
    <!-- Inner Warm Cream Arch Portal -->
    <path d="M 955 1675 L 955 855 C 955 515, 1215 325, 1500 325 C 1785 325, 2045 515, 2045 855 L 2045 1675 Z" fill="${C.cream}"/>

    <!-- Geometric Sun/Aura Semicircle Behind Envelope -->
    <path d="M 1055 1125 A 445 445 0 0 1 1945 1125 Z" fill="${C.blush}" opacity="0.45"/>
    <circle cx="1500" cy="615" r="145" fill="${C.gold}"/>
    ${flatHeart(1500, 620, 88, C.crimson, C.coral)}
    ${flatStar(1225, 585, 48, C.gold)}
    ${flatStar(1775, 585, 48, C.gold)}
    <circle cx="1155" cy="765" r="18" fill="${C.crimson}"/>
    <circle cx="1845" cy="765" r="18" fill="${C.crimson}"/>

    <!-- Blooming Geometric Botanicals Rising Behind Love Letter -->
    <g id="arch_blooming_botanicals">
      ${flatLeaf(1215, 1085, 265, 68, -42, C.sage, C.sageLight)}
      ${flatLeaf(1785, 1085, 265, 68, 42, C.sage, C.sageLight)}
      ${flatLeaf(1325, 1035, 245, 62, -18, C.sage, C.sageLight)}
      ${flatLeaf(1675, 1035, 245, 62, 18, C.sage, C.sageLight)}
      ${flatTulip(1245, 1015, 145, -24, C.crimson, C.coral, C.blush)}
      ${flatTulip(1755, 1015, 145, 24, C.crimson, C.coral, C.blush)}
      ${flatRose(1385, 935, 78, C.crimson, C.blush, C.gold)}
      ${flatRose(1615, 935, 78, C.coral, C.blush, C.gold)}
    </g>

    <!-- Sculpted Bauhaus Flat Love Letter Envelope -->
    <g id="flat_love_letter_envelope" transform="translate(1500, 1295)">
      <!-- Envelope Back Shadow Block -->
      <rect x="-415" y="-215" width="830" height="495" rx="24" fill="${C.plumMid}"/>
      <!-- Envelope Front Panel -->
      <rect x="-415" y="-235" width="830" height="495" rx="24" fill="${C.creamDark}"/>
      <!-- Bottom Fold Triangles -->
      <polygon points="-415,260 0,-35 415,260" fill="${C.blush}"/>
      <polygon points="-415,-235 -415,260 -45,25" fill="${C.cream}"/>
      <polygon points="415,-235 415,260 45,25" fill="${C.cream}"/>
      <!-- Top Closed Triangular Flap -->
      <polygon points="-415,-235 415,-235 0,68" fill="${C.crimson}"/>
      <!-- Split Right Half Highlight on Flap -->
      <polygon points="0,-235 415,-235 0,68" fill="${C.coral}"/>
      <!-- Circular Gold & Plum Heart Seal at Flap Tip -->
      <circle cx="0" cy="58" r="82" fill="${C.gold}"/>
      <circle cx="0" cy="58" r="64" fill="${C.plum}"/>
      ${flatHeart(0, 62, 48, C.blush, C.crimson)}
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S122: SWISS GEOMETRIC FLAT VALENTINE COPY-SPACE BANNER (50% COPY SPACE)
// ============================================================================
function buildS122() {
  const body = `
  <g id="valentine_swiss_flat_copy_space_banner">
    <!-- Warm Gallery Cream Canvas -->
    <rect x="0" y="0" width="${W}" height="${H}" fill="${C.cream}"/>

    <!-- Left Asymmetric Bauhaus Romance Column (x: 0..1240) -->
    <g id="left_valentine_bauhaus_grid">
      <!-- Top-Left Plum Tile with Split Heart -->
      <rect x="0" y="0" width="620" height="660" fill="${C.plum}"/>
      ${flatHeart(310, 330, 215, C.crimson, C.blush)}
      ${flatStar(515, 115, 48, C.gold)}

      <!-- Top-Mid Blush Arch & Geometric Rose -->
      <rect x="620" y="0" width="620" height="660" fill="${C.blush}"/>
      <path d="M 620 660 L 620 310 A 310 310 0 0 1 1240 310 L 1240 660 Z" fill="${C.sage}"/>
      ${flatRose(930, 375, 148, C.crimson, C.coral, C.gold)}

      <!-- Mid-Left Coral & Overlapping Semicircle Arches -->
      <rect x="0" y="660" width="1240" height="680" fill="${C.coral}"/>
      <path d="M 120 1340 A 500 500 0 0 1 1120 1340 Z" fill="${C.cream}"/>
      <path d="M 300 1340 A 320 320 0 0 1 940 1340 Z" fill="${C.crimson}"/>
      <path d="M 460 1340 A 160 160 0 0 1 780 1340 Z" fill="${C.gold}"/>
      ${flatStar(165, 815, 58, C.gold)}
      ${flatStar(1075, 815, 58, C.plum)}

      <!-- Bottom-Left Geometric Leaves & Heart Tiles -->
      <rect x="0" y="1340" width="620" height="660" fill="${C.sage}"/>
      <path d="M 0 1340 L 620 1340 A 620 620 0 0 1 0 1960 Z" fill="${C.gold}"/>
      <circle cx="445" cy="1805" r="108" fill="${C.plum}"/>
      ${flatHeart(445, 1810, 56, C.blush, C.crimson)}

      <rect x="620" y="1340" width="620" height="660" fill="${C.plum}"/>
      <polygon points="620,2000 930,1340 1240,2000" fill="${C.crimson}"/>
      ${flatStar(930, 1755, 86, C.cream)}
    </g>

    <!-- Right-Side Open Copy-Space Framing Accents (55% completely clean for buyer text!) -->
    <g id="right_copy_space_accents">
      <!-- Top-Right Delicate Floating Hearts & Stars -->
      ${flatHeart(2725, 265, 82, C.crimson, C.blush, 14)}
      ${flatHeart(2565, 365, 52, C.coral, C.gold, -12)}
      ${flatStar(2435, 225, 42, C.gold)}
      ${flatStar(1495, 255, 46, C.sage)}

      <!-- Bottom-Right Clean Swiss Structural Rule -->
      <rect x="1485" y="1765" width="1240" height="18" fill="${C.plum}"/>
      <circle cx="1485" cy="1774" r="24" fill="${C.crimson}"/>
      <circle cx="2105" cy="1774" r="24" fill="${C.gold}"/>
      <circle cx="2725" cy="1774" r="24" fill="${C.sage}"/>
      ${flatHeart(2105, 1655, 54, C.blush, C.crimson)}
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S123: MID-CENTURY GEOMETRIC FLAT ROSE & TULIP BOUQUET HERO
// ============================================================================
function buildS123() {
  const body = `
  <g id="valentine_geometric_flat_bouquet_hero">
    <!-- Floating Romance Sparkles & Hearts Around Bouquet -->
    ${flatStar(985, 545, 64, C.gold)}
    ${flatStar(2015, 545, 64, C.gold)}
    ${flatHeart(925, 925, 62, C.blush, C.crimson, -18)}
    ${flatHeart(2075, 925, 62, C.coral, C.crimson, 18)}
    <circle cx="1065" cy="365" r="24" fill="${C.blush}"/>
    <circle cx="1935" cy="365" r="24" fill="${C.sageLight}"/>

    <!-- Back Sage Botanical Leaves Fanning Out -->
    <g id="bouquet_back_leaves">
      ${flatLeaf(1365, 1085, 520, 118, -46, C.sage, C.sageLight)}
      ${flatLeaf(1635, 1085, 520, 118, 46, C.sage, C.sageLight)}
      ${flatLeaf(1435, 1045, 580, 115, -22, C.sage, C.sageLight)}
      ${flatLeaf(1565, 1045, 580, 115, 22, C.sage, C.sageLight)}
      ${flatLeaf(1500, 1025, 620, 122, 0, C.sage, C.sageLight)}
    </g>

    <!-- Back Kraft/Cream Geometric Cone Collar Behind Flowers -->
    <polygon points="1035,885 1500,665 1965,885 1500,1465" fill="${C.creamDark}"/>

    <!-- Geometric Stems Connecting Blooms to Wrap -->
    <rect x="1488" y="645" width="24" height="520" fill="${C.sage}"/>
    <rect x="1315" y="725" width="22" height="440" fill="${C.sage}" transform="rotate(-18 1326 945)"/>
    <rect x="1665" y="725" width="22" height="440" fill="${C.sage}" transform="rotate(18 1676 945)"/>

    <!-- Mid-Century Geometric Roses & Tulips Cluster -->
    <g id="bouquet_flowers">
      ${flatTulip(1215, 785, 215, -26, C.crimson, C.coral, C.blush)}
      ${flatTulip(1785, 785, 215, 26, C.crimson, C.coral, C.blush)}
      ${flatTulip(1500, 565, 225, 0, C.coral, C.crimson, C.gold)}
      ${flatRose(1365, 745, 125, C.crimson, C.blush, C.gold)}
      ${flatRose(1635, 745, 125, C.blush, C.crimson, C.gold)}
      ${flatRose(1500, 885, 138, C.crimson, C.coral, C.gold)}
      ${flatRose(1265, 925, 98, C.coral, C.blush, C.cream)}
      ${flatRose(1735, 925, 98, C.coral, C.blush, C.cream)}
    </g>

    <!-- Geometric Two-Tone Conical Paper Wrap -->
    <g id="bouquet_geometric_wrap">
      <!-- Left Wrap Fold -->
      <polygon points="1085,965 1500,1045 1500,1745 1395,1745" fill="${C.cream}"/>
      <!-- Right Wrap Fold -->
      <polygon points="1915,965 1500,1045 1500,1745 1605,1745" fill="${C.blush}"/>
      <!-- Center Geometric Accent Chevron -->
      <polygon points="1225,1185 1500,1265 1775,1185 1715,1345 1500,1415 1285,1345" fill="${C.plum}"/>
    </g>

    <!-- Bold Flat Plum & Gold Bow Tied Around Bouquet Waist -->
    <g id="bouquet_flat_bow" transform="translate(1500, 1425)">
      <!-- Ribbon Tails -->
      <polygon points="-24,20 -165,245 -85,225 -55,285 0,40" fill="${C.crimson}"/>
      <polygon points="24,20 165,245 85,225 55,285 0,40" fill="${C.coral}"/>
      <!-- Geometric Half-Circle Bow Loops -->
      <path d="M -20 0 C -145 -115, -245 -25, -215 48 C -185 108, -85 75, -20 22 Z" fill="${C.crimson}"/>
      <path d="M 20 0 C 145 -115, 245 -25, 215 48 C 185 108, 85 75, 20 22 Z" fill="${C.coral}"/>
      <!-- Center Knot Circle -->
      <circle cx="0" cy="10" r="46" fill="${C.gold}"/>
      <circle cx="0" cy="10" r="22" fill="${C.plum}"/>
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S124: MODERN GEOMETRIC FLAT HEARTS & ROSES SEAMLESS PATTERN
// ============================================================================
function buildS124() {
  // Exact 500x500 mathematically seamless tile on 3000x2000 (6x4 grid!)
  const tile = `
    <rect x="0" y="0" width="500" height="500" fill="${C.plum}"/>
    <!-- Subtle Arch Lattice -->
    <path d="M 0 250 A 250 250 0 0 1 500 250" fill="none" stroke="${C.plumMid}" stroke-width="6"/>
    <path d="M 0 500 A 250 250 0 0 1 250 250 A 250 250 0 0 1 500 500" fill="none" stroke="${C.plumMid}" stroke-width="6"/>

    <!-- Center Split-Tone Bauhaus Heart (250, 250) -->
    ${flatHeart(250, 250, 96, C.crimson, C.blush)}

    <!-- Wrapped Corner Geometric Roses (exact 4-corner wrap) -->
    ${flatRose(0, 0, 68, C.coral, C.blush, C.gold)}
    ${flatRose(500, 0, 68, C.coral, C.blush, C.gold)}
    ${flatRose(0, 500, 68, C.coral, C.blush, C.gold)}
    ${flatRose(500, 500, 68, C.coral, C.blush, C.gold)}

    <!-- Wrapped Edge-Midpoint Botanical Sage Leaves & Cream Arches -->
    ${flatLeaf(250, 48, 82, 24, 0, C.sage, C.sageLight)}
    ${flatLeaf(250, 548, 82, 24, 0, C.sage, C.sageLight)}
    ${flatHeart(0, 250, 56, C.gold, C.coral)}
    ${flatHeart(500, 250, 56, C.gold, C.coral)}

    <!-- Diagonal Stars & Geometric Dots -->
    ${flatStar(125, 125, 32, C.gold)}
    ${flatStar(375, 125, 32, C.gold)}
    ${flatStar(125, 375, 32, C.cream)}
    ${flatStar(375, 375, 32, C.cream)}
    <circle cx="125" cy="250" r="12" fill="${C.sageLight}"/>
    <circle cx="375" cy="250" r="12" fill="${C.sageLight}"/>
    <circle cx="250" cy="118" r="11" fill="${C.blush}"/>
    <circle cx="250" cy="395" r="11" fill="${C.blush}"/>
  `;

  const defs = `
    <pattern id="valentineFlatGeometricTile" x="0" y="0" width="500" height="500" patternUnits="userSpaceOnUse">
      ${tile}
    </pattern>`;

  const body = `
  <g id="valentine_geometric_flat_seamless_pattern">
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#valentineFlatGeometricTile)"/>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S125: SET OF 6 MODERN GEOMETRIC FLAT VALENTINE ROMANCE ELEMENTS (6-IN-1 PACK)
// ============================================================================
function buildS125() {
  // ITEM 1 (560, 525): Split Two-Tone Bauhaus Heart Medallion
  const i1 = `
  <g id="val_1_split_heart_medallion" transform="translate(560, 525)">
    <circle cx="0" cy="0" r="245" fill="${C.plum}"/>
    <path d="M -245 0 A 245 245 0 0 1 245 0 Z" fill="${C.plumMid}"/>
    ${flatHeart(0, 12, 162, C.crimson, C.blush)}
    ${flatStar(-135, -135, 36, C.gold)}
    ${flatStar(135, 135, 36, C.gold)}
  </g>`;

  // ITEM 2 (1500, 525): Geometric Flat Love Letter Envelope
  const i2 = `
  <g id="val_2_flat_love_letter" transform="translate(1500, 535)">
    <rect x="-255" y="-158" width="510" height="316" rx="18" fill="${C.creamDark}"/>
    <polygon points="-255,158 0,-28 255,158" fill="${C.blush}"/>
    <polygon points="-255,-158 -255,158 -28,15" fill="${C.cream}"/>
    <polygon points="255,-158 255,158 28,15" fill="${C.cream}"/>
    <polygon points="-255,-158 255,-158 0,48" fill="${C.crimson}"/>
    <polygon points="0,-158 255,-158 0,48" fill="${C.coral}"/>
    <circle cx="0" cy="42" r="56" fill="${C.gold}"/>
    ${flatHeart(0, 46, 34, C.plum, C.plum)}
  </g>`;

  // ITEM 3 (2440, 525): Minimalist Flat Luxury Perfume Bottle
  const i3 = `
  <g id="val_3_flat_perfume_bottle" transform="translate(2440, 535)">
    <!-- Cap & Sprayer Neck -->
    <rect x="-64" y="-248" width="128" height="82" rx="16" fill="${C.plum}"/>
    <rect x="-42" y="-166" width="84" height="44" fill="${C.gold}"/>
    <!-- Sculpted Bottle Body -->
    <rect x="-185" y="-122" width="370" height="368" rx="64" fill="${C.blush}"/>
    <!-- Right Half Split Shading -->
    <path d="M 0 -122 L 121 -122 C 156 -122, 185 -93, 185 -58 L 185 182 C 185 217, 156 246, 121 246 L 0 246 Z" fill="${C.coral}"/>
    <!-- Minimalist Cream Label with Heart -->
    <rect x="-112" y="-24" width="224" height="172" rx="18" fill="${C.cream}"/>
    ${flatHeart(0, 66, 62, C.crimson, C.plum)}
  </g>`;

  // ITEM 4 (560, 1475): Geometric Flat Diamond Ring in Velvet Box
  const i4 = `
  <g id="val_4_diamond_ring_box" transform="translate(560, 1495)">
    <!-- Open Velvet Box Lid (Top Arch) -->
    <path d="M -215 -18 L -215 -115 C -215 -215, 215 -215, 215 -115 L 215 -18 Z" fill="${C.plum}"/>
    <path d="M -175 -18 L -175 -105 C -175 -175, 175 -175, 175 -105 L 175 -18 Z" fill="${C.cream}"/>
    <!-- Gold Ring Band -->
    <circle cx="0" cy="-18" r="88" fill="none" stroke="${C.gold}" stroke-width="24"/>
    <!-- Faceted Geometric Diamond -->
    <polygon points="0,-168 62,-112 0,-64 -62,-112" fill="${C.sageLight}"/>
    <polygon points="0,-168 62,-112 0,-64" fill="${C.blush}"/>
    <polygon points="-42,-142 42,-142 62,-112 -62,-112" fill="${C.cream}" opacity="0.55"/>
    <!-- Velvet Box Lower Base -->
    <rect x="-235" y="-12" width="470" height="215" rx="34" fill="${C.crimson}"/>
    <rect x="-235" y="-12" width="470" height="44" fill="${C.plumMid}"/>
    <rect x="-46" y="12" width="92" height="28" rx="14" fill="${C.gold}"/>
  </g>`;

  // ITEM 5 (1500, 1475): Flat Geometric Cupid's Heart & Arrow Emblem
  const i5 = `
  <g id="val_5_cupid_heart_arrow" transform="translate(1500, 1480)">
    <!-- Diagonal Arrow Shaft -->
    <rect x="-295" y="-12" width="590" height="24" rx="12" fill="${C.gold}" transform="rotate(-38)"/>
    <!-- Fletching Feathers (Bottom-Left) -->
    <g transform="translate(-195, 152) rotate(-38)">
      <polygon points="0,0 -52,-42 -12,-42 32,0 -12,42 -52,42" fill="${C.sage}"/>
      <polygon points="48,0 -4,-42 36,-42 80,0 36,42 -4,42" fill="${C.sageLight}"/>
    </g>
    <!-- Central Split Heart Pierced by Arrow -->
    ${flatHeart(0, 10, 165, C.crimson, C.coral)}
    <!-- Arrowhead Tip (Top-Right) -->
    <g transform="translate(215, -168) rotate(-38)">
      <polygon points="56,0 -24,-44 -6,0 -24,44" fill="${C.plum}"/>
    </g>
    ${flatStar(-145, -145, 38, C.gold)}
    ${flatStar(165, 145, 34, C.blush)}
  </g>`;

  // ITEM 6 (2440, 1475): Geometric Flat Heart Padlock & Key
  const i6 = `
  <g id="val_6_heart_padlock_key" transform="translate(2440, 1490)">
    <!-- Padlock Shackle Arch -->
    <path d="M -112 -45 L -112 -145 A 112 112 0 0 1 112 -145 L 112 -45" fill="none" stroke="${C.gold}" stroke-width="34" stroke-linecap="round"/>
    <!-- Heart-Shaped Padlock Body -->
    ${flatHeart(0, 48, 205, C.crimson, C.plumMid)}
    <!-- Keyhole Silhouette -->
    <circle cx="0" cy="36" r="32" fill="${C.gold}"/>
    <polygon points="-18,52 18,52 28,128 -28,128" fill="${C.gold}"/>
    <!-- Small Companion Key Floating Right -->
    <g transform="translate(225, 18) rotate(24)">
      <circle cx="0" cy="-86" r="44" fill="none" stroke="${C.sage}" stroke-width="20"/>
      <rect x="-11" y="-42" width="22" height="158" rx="8" fill="${C.sage}"/>
      <rect x="11" y="54" width="34" height="18" fill="${C.sage}"/>
      <rect x="11" y="88" width="26" height="18" fill="${C.sage}"/>
    </g>
  </g>`;

  const body = `
  <g id="valentine_geometric_flat_6in1_pack">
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
  { id: 'S121', file: 'S121_valentine_geometric_flat_love_letter_arch_hero_vector.svg', build: buildS121, transparent: true },
  { id: 'S122', file: 'S122_valentine_geometric_flat_copy_space_banner_vector.svg', build: buildS122, transparent: false },
  { id: 'S123', file: 'S123_valentine_geometric_flat_botanical_bouquet_hero_vector.svg', build: buildS123, transparent: true },
  { id: 'S124', file: 'S124_valentine_geometric_flat_hearts_floral_seamless_pattern_vector.svg', build: buildS124, transparent: false },
  { id: 'S125', file: 'S125_valentine_geometric_flat_romance_elements_set_vector.svg', build: buildS125, transparent: true },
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
