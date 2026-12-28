import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_27');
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

// Geometric Flat Bauhaus Rose Bloom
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
    <path d="M 0 0 C -38 -25, -42 -95, 0 -132 C 42 -95, 38 -25, 0 0 Z" fill="${cCenter}"/>
    <path d="M 0 0 C -58 0, -76 -48, -62 -112 C -26 -96, -8 -58, 0 0 Z" fill="${cLeft}"/>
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

// Scalloped Seal / Rosette Polygon Helper (n lobes, outer R, inner r)
function scallopedSeal(cx, cy, outerR, innerR, lobes, fill) {
  const pts = [];
  const total = lobes * 2;
  for (let i = 0; i < total; i++) {
    const a = (i * Math.PI * 2) / total - Math.PI / 2;
    const rad = i % 2 === 0 ? outerR : innerR;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
}

// ============================================================================
// PURE VECTOR GEOMETRIC BAUHAUS SANS-SERIF GLYPHS (ZERO <text> TAGS!)
// Coordinate box per glyph: height = 100 (y: 0..100), width = w, stroke-based
// or solid filled bold geometric primitives for razor-sharp SVG editing.
// ============================================================================
const GLYPHS = {
  A: {
    w: 78,
    draw: (col) => `
      <polygon points="39,0 78,100 57,100 39,48 21,100 0,100" fill="${col}"/>
      <rect x="17" y="64" width="44" height="17" fill="${col}"/>`,
  },
  B: {
    w: 72,
    draw: (col) => `
      <path d="M 0 0 L 42 0 C 62 0, 70 11, 70 25 C 70 36, 63 44, 53 47 C 66 51, 72 60, 72 73 C 72 90, 60 100, 40 100 L 0 100 Z M 20 17 L 20 41 L 39 41 C 47 41, 51 36, 51 29 C 51 21, 46 17, 39 17 Z M 20 57 L 20 83 L 41 83 C 49 83, 53 78, 53 70 C 53 62, 48 57, 40 57 Z" fill="${col}" fill-rule="evenodd"/>`,
  },
  E: {
    w: 64,
    draw: (col) => `
      <rect x="0" y="0" width="20" height="100" fill="${col}"/>
      <rect x="0" y="0" width="64" height="18" fill="${col}"/>
      <rect x="0" y="41" width="54" height="18" fill="${col}"/>
      <rect x="0" y="82" width="64" height="18" fill="${col}"/>`,
  },
  F: {
    w: 62,
    draw: (col) => `
      <rect x="0" y="0" width="20" height="100" fill="${col}"/>
      <rect x="0" y="0" width="62" height="18" fill="${col}"/>
      <rect x="0" y="42" width="52" height="18" fill="${col}"/>`,
  },
  I: {
    w: 22,
    draw: (col) => `<rect x="1" y="0" width="20" height="100" fill="${col}"/>`,
  },
  L: {
    w: 62,
    draw: (col) => `
      <rect x="0" y="0" width="20" height="100" fill="${col}"/>
      <rect x="0" y="82" width="62" height="18" fill="${col}"/>`,
  },
  M: {
    w: 88,
    draw: (col) => `
      <polygon points="0,100 0,0 20,0 44,52 68,0 88,0 88,100 69,100 69,36 49,78 39,78 19,36 19,100" fill="${col}"/>`,
  },
  N: {
    w: 74,
    draw: (col) => `
      <polygon points="0,100 0,0 20,0 54,64 54,0 74,0 74,100 54,100 20,36 20,100" fill="${col}"/>`,
  },
  O: {
    w: 84,
    draw: (col) => `
      <path d="M 42 0 C 68 0, 84 20, 84 50 C 84 80, 68 100, 42 100 C 16 100, 0 80, 0 50 C 0 20, 16 0, 42 0 Z M 42 18 C 28 18, 20 30, 20 50 C 20 70, 28 82, 42 82 C 56 82, 64 70, 64 50 C 64 30, 56 18, 42 18 Z" fill="${col}" fill-rule="evenodd"/>`,
  },
  R: {
    w: 72,
    draw: (col) => `
      <path d="M 0 0 L 42 0 C 62 0, 72 12, 72 30 C 72 44, 64 55, 51 59 L 73 100 L 51 100 L 32 61 L 20 61 L 20 100 L 0 100 Z M 20 18 L 20 44 L 39 44 C 48 44, 52 39, 52 31 C 52 22, 48 18, 39 18 Z" fill="${col}" fill-rule="evenodd"/>`,
  },
  S: {
    w: 68,
    draw: (col) => `
      <path d="M 62 18 C 54 11, 44 8, 34 8 C 23 8, 17 14, 17 21 C 17 29, 24 33, 39 38 C 58 44, 68 53, 68 71 C 68 90, 53 101, 32 101 C 17 101, 5 95, -2 86 L 9 72 C 16 79, 24 83, 33 83 C 43 83, 49 78, 49 71 C 49 62, 42 58, 28 53 C 10 47, 0 39, 0 22 C 0 5, 14 -2, 34 -2 C 48 -2, 60 3, 68 11 Z" fill="${col}"/>`,
  },
  T: {
    w: 70,
    draw: (col) => `
      <rect x="0" y="0" width="70" height="18" fill="${col}"/>
      <rect x="25" y="0" width="20" height="100" fill="${col}"/>`,
  },
  U: {
    w: 74,
    draw: (col) => `
      <path d="M 0 0 L 20 0 L 20 62 C 20 75, 27 82, 37 82 C 47 82, 54 75, 54 62 L 54 0 L 74 0 L 74 63 C 74 87, 59 101, 37 101 C 15 101, 0 87, 0 63 Z" fill="${col}"/>`,
  },
  V: {
    w: 78,
    draw: (col) => `
      <polygon points="0,0 21,0 39,68 57,0 78,0 48,100 30,100" fill="${col}"/>`,
  },
  W: {
    w: 106,
    draw: (col) => `
      <polygon points="0,0 19,0 30,66 45,16 61,16 76,66 87,0 106,0 87,100 68,100 53,48 38,100 19,100" fill="${col}"/>`,
  },
  X: {
    w: 76,
    draw: (col) => `
      <polygon points="0,0 22,0 38,34 54,0 76,0 49,50 76,100 54,100 38,66 22,100 0,100 27,50" fill="${col}"/>`,
  },
  '1': {
    w: 44,
    draw: (col) => `
      <polygon points="4,18 24,0 42,0 42,100 22,100 22,22 4,34" fill="${col}"/>`,
  },
  '4': {
    w: 74,
    draw: (col) => `
      <path d="M 42 0 L 62 0 L 62 62 L 74 62 L 74 79 L 62 79 L 62 100 L 42 100 L 42 79 L 0 79 L 0 63 Z M 42 25 L 18 62 L 42 62 Z" fill="${col}" fill-rule="evenodd"/>`,
  },
  ' ': { w: 34, draw: () => '' },
};

// Render centered geometric sans-serif word at (cx, cy) with height h
function drawGeoWord(text, cx, cy, h, color, tracking = 16) {
  const chars = text.toUpperCase().split('');
  const scale = h / 100;
  let totalW = 0;
  chars.forEach((ch, idx) => {
    const g = GLYPHS[ch];
    if (!g) throw new Error(`Missing glyph: ${ch}`);
    totalW += g.w;
    if (idx < chars.length - 1) totalW += tracking;
  });
  let curX = -totalW / 2;
  const parts = [];
  for (const ch of chars) {
    const g = GLYPHS[ch];
    if (ch !== ' ') {
      parts.push(`<g transform="translate(${curX.toFixed(1)}, -50)">${g.draw(color)}</g>`);
    }
    curX += g.w + tracking;
  }
  return `<g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) scale(${scale.toFixed(4)})">${parts.join('')}</g>`;
}

// ============================================================================
// S131: BAUHAUS 2x2 STACKED "LOVE" MODULAR EMBLEM HERO (0 <text> TAGS)
// ============================================================================
function buildS131() {
  const body = `
  <g id="valentine_geometric_flat_love_lettering_emblem_hero">
    <!-- Subtle Ground Shadow -->
    <ellipse cx="1500" cy="1785" rx="685" ry="48" fill="${C.creamDark}"/>

    <!-- Flanking Botanical Leaves & Bauhaus Roses -->
    <g id="love_emblem_botanicals">
      ${flatLeaf(865, 1145, 315, 76, -54, C.sage, C.sageLight)}
      ${flatLeaf(2135, 1145, 315, 76, 54, C.sage, C.sageLight)}
      ${flatLeaf(915, 1465, 255, 64, -72, C.sageLight, C.sage)}
      ${flatLeaf(2085, 1465, 255, 64, 72, C.sageLight, C.sage)}
      ${flatRose(795, 1325, 92, C.crimson, C.blush, C.gold)}
      ${flatRose(2205, 1325, 92, C.coral, C.blush, C.gold)}
      ${flatTulip(835, 875, 135, -34, C.crimson, C.coral, C.blush)}
      ${flatTulip(2165, 875, 135, 34, C.crimson, C.coral, C.blush)}
    </g>

    <!-- Outer Architectural Deep Plum Poster Frame -->
    <rect x="935" y="275" width="1130" height="1450" rx="68" fill="${C.plum}"/>
    <!-- Gold Hairline Geometric Inner Frame -->
    <rect x="975" y="315" width="1050" height="1370" rx="48" fill="${C.gold}"/>
    <!-- Warm Cream Grid Container -->
    <rect x="995" y="335" width="1010" height="1330" rx="38" fill="${C.cream}"/>

    <!-- 2x2 Bauhaus Modular Color-Block Grid for "L O / V E" -->
    <!-- Top-Left Tile: "L" (Plum Tile + Cream Letter) -->
    <rect x="1035" y="375" width="450" height="580" rx="28" fill="${C.plum}"/>
    ${drawGeoWord('L', 1260, 665, 310, C.cream, 0)}
    <circle cx="1415" cy="445" r="24" fill="${C.gold}"/>

    <!-- Top-Right Tile: "O" (Gold Medallion + Split Heart Core on Blush Tile) -->
    <rect x="1515" y="375" width="450" height="580" rx="28" fill="${C.blush}"/>
    <circle cx="1740" cy="665" r="185" fill="${C.gold}"/>
    <circle cx="1740" cy="665" r="118" fill="${C.cream}"/>
    ${flatHeart(1740, 675, 108, C.crimson, C.coral)}

    <!-- Bottom-Left Tile: "V" (Crimson Tile + Cream Letter) -->
    <rect x="1035" y="985" width="450" height="580" rx="28" fill="${C.crimson}"/>
    ${drawGeoWord('V', 1260, 1275, 310, C.cream, 0)}
    ${flatStar(1115, 1485, 38, C.gold)}

    <!-- Bottom-Right Tile: "E" (Coral Arch Tile + Plum Letter) -->
    <rect x="1515" y="985" width="450" height="580" rx="28" fill="${C.coral}"/>
    <path d="M 1515 1565 L 1515 1275 A 225 225 0 0 1 1965 1275 L 1965 1565 Z" fill="${C.creamDark}"/>
    ${drawGeoWord('E', 1740, 1275, 310, C.plum, 0)}

    <!-- Top Crown Split Heart & Floating Sparkles -->
    <circle cx="1500" cy="275" r="96" fill="${C.gold}"/>
    <circle cx="1500" cy="275" r="76" fill="${C.plum}"/>
    ${flatHeart(1500, 282, 58, C.crimson, C.blush)}

    ${flatStar(1015, 205, 52, C.gold)}
    ${flatStar(1985, 205, 52, C.gold)}
    ${flatStar(665, 1045, 42, C.gold)}
    ${flatStar(2335, 1045, 42, C.gold)}
    <circle cx="715" cy="615" r="18" fill="${C.blush}"/>
    <circle cx="2285" cy="615" r="18" fill="${C.crimson}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S132: BOTANICAL ARCH GREETING CARD & INVITATION COPY-SPACE FRAME
// ============================================================================
function buildS132() {
  const body = `
  <g id="valentine_geometric_flat_botanical_arch_card_frame_hero">
    <!-- Outer Architectural Deep Plum Arch Frame -->
    <path d="M 815 1785 L 815 865 C 815 445, 1125 215, 1500 215 C 1875 215, 2185 445, 2185 865 L 2185 1785 Z" fill="${C.plum}"/>
    <!-- Gold Inner Border Band -->
    <path d="M 865 1735 L 865 875 C 865 485, 1155 265, 1500 265 C 1845 265, 2135 485, 2135 875 L 2135 1735 Z" fill="${C.gold}"/>
    <!-- Large Clean Warm Cream Copy-Space Interior -->
    <path d="M 895 1705 L 895 885 C 895 515, 1175 295, 1500 295 C 1825 295, 2105 515, 2105 885 L 2105 1705 Z" fill="${C.cream}"/>
    <!-- Subtle Blush Hairline Arch Accent Inside Copy Space -->
    <path d="M 945 1655 L 945 895 C 945 555, 1205 345, 1500 345 C 1795 345, 2055 555, 2055 895 L 2055 1655 Z" fill="none" stroke="${C.blush}" stroke-width="10"/>

    <!-- Top Crown Botanical & Split Heart Medallion -->
    <g id="frame_top_crown">
      ${flatLeaf(1325, 315, 215, 52, -62, C.sage, C.sageLight)}
      ${flatLeaf(1675, 315, 215, 52, 62, C.sage, C.sageLight)}
      ${flatRose(1335, 305, 68, C.crimson, C.blush, C.gold)}
      ${flatRose(1665, 305, 68, C.coral, C.blush, C.gold)}
      <circle cx="1500" cy="255" r="102" fill="${C.gold}"/>
      <circle cx="1500" cy="255" r="82" fill="${C.plum}"/>
      ${flatHeart(1500, 262, 64, C.crimson, C.coral)}
    </g>

    <!-- Bottom-Left Botanical Corner Bouquet -->
    <g id="frame_bottom_left_corner">
      ${flatLeaf(865, 1695, 295, 72, -16, C.sage, C.sageLight)}
      ${flatLeaf(915, 1735, 265, 64, 34, C.sageLight, C.sage)}
      ${flatLeaf(835, 1745, 235, 58, -58, C.sage, C.sageLight)}
      ${flatTulip(795, 1625, 138, -28, C.crimson, C.coral, C.blush)}
      ${flatRose(915, 1725, 96, C.crimson, C.blush, C.gold)}
      ${flatRose(1065, 1755, 66, C.coral, C.blush, C.gold)}
      ${flatHeart(725, 1415, 56, C.blush, C.crimson, -18)}
    </g>

    <!-- Bottom-Right Botanical Corner Bouquet (Symmetrical) -->
    <g id="frame_bottom_right_corner">
      ${flatLeaf(2135, 1695, 295, 72, 16, C.sage, C.sageLight)}
      ${flatLeaf(2085, 1735, 265, 64, -34, C.sageLight, C.sage)}
      ${flatLeaf(2165, 1745, 235, 58, 58, C.sage, C.sageLight)}
      ${flatTulip(2205, 1625, 138, 28, C.crimson, C.coral, C.blush)}
      ${flatRose(2085, 1725, 96, C.crimson, C.blush, C.gold)}
      ${flatRose(1935, 1755, 66, C.coral, C.blush, C.gold)}
      ${flatHeart(2275, 1415, 56, C.coral, C.crimson, 18)}
    </g>

    <!-- Bottom Center Geometric Gold Diamond & Star Finial -->
    <polygon points="1500,1665 1575,1735 1500,1805 1425,1735" fill="${C.gold}"/>
    ${flatStar(1500, 1735, 38, C.plum)}

    <!-- Outer Floating Sparkles -->
    ${flatStar(725, 645, 48, C.gold)}
    ${flatStar(2275, 645, 48, C.gold)}
    <circle cx="705" cy="965" r="18" fill="${C.blush}"/>
    <circle cx="2295" cy="965" r="18" fill="${C.blush}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S133: "BE MINE" SCALLOPED MEDALLION & FOLDED RIBBON HERO (0 <text> TAGS)
// ============================================================================
function buildS133() {
  const body = `
  <g id="valentine_geometric_flat_be_mine_ribbon_badge_hero">
    <!-- Subtle Ground Shadow -->
    <ellipse cx="1500" cy="1765" rx="760" ry="52" fill="${C.creamDark}"/>

    <!-- Botanical Sprigs Extending Behind Medallion -->
    <g id="be_mine_botanicals">
      ${flatLeaf(1035, 765, 285, 68, -48, C.sage, C.sageLight)}
      ${flatLeaf(1965, 765, 285, 68, 48, C.sage, C.sageLight)}
      ${flatLeaf(1065, 1365, 255, 62, -132, C.sageLight, C.sage)}
      ${flatLeaf(1935, 1365, 255, 62, 132, C.sageLight, C.sage)}
      ${flatRose(1045, 625, 74, C.coral, C.blush, C.gold)}
      ${flatRose(1955, 625, 74, C.crimson, C.blush, C.gold)}
    </g>

    <!-- 16-Lobe Geometric Scalloped Rosette Medallion -->
    ${scallopedSeal(1500, 995, 625, 555, 16, C.plum)}
    <circle cx="1500" cy="995" r="515" fill="${C.gold}"/>
    <circle cx="1500" cy="995" r="478" fill="${C.cream}"/>
    <circle cx="1500" cy="995" r="430" fill="${C.blush}" opacity="0.4"/>

    <!-- Top Hero Split Heart Inside Medallion -->
    ${flatHeart(1500, 695, 148, C.crimson, C.coral)}
    ${flatStar(1245, 685, 42, C.gold)}
    ${flatStar(1755, 685, 42, C.gold)}

    <!-- Bottom Geometric Ornament Inside Medallion -->
    ${flatHeart(1500, 1325, 72, C.plum, C.plumMid)}
    <circle cx="1365" cy="1325" r="16" fill="${C.crimson}"/>
    <circle cx="1635" cy="1325" r="16" fill="${C.crimson}"/>

    <!-- Bold Folded Geometric Flat Satin Ribbon Across Center -->
    <g id="be_mine_folded_ribbon">
      <!-- Left & Right Swallowtail Ribbon Tails (Back Layer) -->
      <polygon points="565,935 945,935 945,1185 565,1185 655,1060" fill="${C.plumMid}"/>
      <polygon points="2435,935 2055,935 2055,1185 2435,1185 2345,1060" fill="${C.plumMid}"/>
      <!-- Folded Shadow Triangles -->
      <polygon points="825,1125 945,1125 945,1185" fill="${C.plum}"/>
      <polygon points="2175,1125 2055,1125 2055,1185" fill="${C.plum}"/>
      <!-- Main Front Ribbon Banner (Split Crimson Left / Coral Right) -->
      <rect x="825" y="865" width="1350" height="260" rx="22" fill="${C.crimson}"/>
      <path d="M 1500 865 L 2153 865 Q 2175 865 2175 887 L 2175 1103 Q 2175 1125 2153 1125 L 1500 1125 Z" fill="${C.coral}"/>
      <!-- Gold Top & Bottom Trim Stripes -->
      <rect x="825" y="885" width="1350" height="14" fill="${C.gold}"/>
      <rect x="825" y="1091" width="1350" height="14" fill="${C.gold}"/>
      <!-- Outlined Vector Path Lettering: BE MINE (pure path glyphs) -->
      ${drawGeoWord('BE MINE', 1500, 995, 142, C.cream, 22)}
    </g>

    <!-- Floating Sparkles -->
    ${flatStar(1500, 265, 56, C.gold)}
    ${flatStar(745, 745, 44, C.gold)}
    ${flatStar(2255, 745, 44, C.gold)}
    <circle cx="815" cy="1465" r="18" fill="${C.blush}"/>
    <circle cx="2185" cy="1465" r="18" fill="${C.crimson}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S134: SET OF 6 BLANK DESIGNER RIBBONS, SEALS & DIVIDERS (3x2 PACK)
// ============================================================================
function buildS134() {
  const body = `
  <g id="valentine_geometric_flat_ribbons_banners_dividers_set">
    <!-- ITEM 1 (Top-Left: 560, 540): Folded Crimson Ribbon Banner (Blank) -->
    <g id="util_01_folded_crimson_ribbon" transform="translate(560, 540)">
      <polygon points="-345,-35 -185,-35 -185,105 -345,105 -290,35" fill="${C.plumMid}"/>
      <polygon points="345,-35 185,-35 185,105 345,105 290,35" fill="${C.plumMid}"/>
      <polygon points="-245,65 -185,65 -185,105" fill="${C.plum}"/>
      <polygon points="245,65 185,65 185,105" fill="${C.plum}"/>
      <rect x="-245" y="-85" width="490" height="150" rx="16" fill="${C.crimson}"/>
      <path d="M 0 -85 L 229 -85 Q 245 -85 245 -69 L 245 49 Q 245 65 229 65 L 0 65 Z" fill="${C.coral}"/>
      <rect x="-245" y="-68" width="490" height="10" fill="${C.gold}"/>
      <rect x="-245" y="38" width="490" height="10" fill="${C.gold}"/>
      <circle cx="-195" cy="-10" r="14" fill="${C.cream}"/>
      <circle cx="195" cy="-10" r="14" fill="${C.cream}"/>
    </g>

    <!-- ITEM 2 (Top-Center: 1500, 540): Architectural Plum Header Arch Pill (Blank) -->
    <g id="util_02_arch_plum_header_badge" transform="translate(1500, 550)">
      <rect x="-325" y="-115" width="650" height="230" rx="115" fill="${C.plum}"/>
      <rect x="-300" y="-90" width="600" height="180" rx="90" fill="${C.gold}"/>
      <rect x="-284" y="-74" width="568" height="148" rx="74" fill="${C.cream}"/>
      <circle cx="0" cy="-115" r="56" fill="${C.gold}"/>
      <circle cx="0" cy="-115" r="44" fill="${C.plum}"/>
      ${flatHeart(0, -112, 34, C.crimson, C.blush)}
      ${flatStar(-215, 0, 22, C.gold)}
      ${flatStar(215, 0, 22, C.gold)}
    </g>

    <!-- ITEM 3 (Top-Right: 2440, 540): Scalloped Gold & Plum Blank Wax Seal -->
    <g id="util_03_scalloped_gold_seal" transform="translate(2440, 540)">
      ${scallopedSeal(0, 0, 235, 198, 12, C.gold)}
      <circle cx="0" cy="0" r="172" fill="${C.plum}"/>
      <circle cx="0" cy="0" r="148" fill="${C.cream}"/>
      <circle cx="0" cy="0" r="126" fill="none" stroke="${C.blush}" stroke-width="6"/>
      ${flatHeart(0, -148, 36, C.crimson, C.coral)}
      ${flatStar(0, 148, 22, C.gold)}
    </g>

    <!-- ITEM 4 (Bottom-Left: 560, 1460): Botanical Heart Horizontal Divider -->
    <g id="util_04_botanical_heart_divider" transform="translate(560, 1460)">
      <rect x="-335" y="-8" width="215" height="16" rx="8" fill="${C.plum}"/>
      <rect x="120" y="-8" width="215" height="16" rx="8" fill="${C.plum}"/>
      <circle cx="-335" cy="0" r="18" fill="${C.gold}"/>
      <circle cx="335" cy="0" r="18" fill="${C.gold}"/>
      ${flatLeaf(-95, 0, 118, 34, -68, C.sage, C.sageLight)}
      ${flatLeaf(-95, 0, 118, 34, -112, C.sageLight, C.sage)}
      ${flatLeaf(95, 0, 118, 34, 68, C.sage, C.sageLight)}
      ${flatLeaf(95, 0, 118, 34, 112, C.sageLight, C.sage)}
      <circle cx="0" cy="0" r="82" fill="${C.cream}"/>
      <circle cx="0" cy="0" r="68" fill="${C.gold}"/>
      ${flatHeart(0, 4, 54, C.crimson, C.coral)}
      ${flatStar(-225, -48, 24, C.gold)}
      ${flatStar(225, -48, 24, C.gold)}
    </g>

    <!-- ITEM 5 (Bottom-Center: 1500, 1460): Mirrored Bauhaus Corner Frame Brackets -->
    <g id="util_05_corner_floral_bracket_pair" transform="translate(1500, 1460)">
      <!-- Left L-Corner -->
      <path d="M -295 -165 L -55 -165 L -55 -135 L -265 -135 L -265 135 L -295 135 Z" fill="${C.plum}"/>
      <path d="M -250 -120 L -95 -120 L -95 -104 L -234 -104 L -234 95 L -250 95 Z" fill="${C.gold}"/>
      ${flatLeaf(-275, -145, 115, 32, -25, C.sage, C.sageLight)}
      ${flatRose(-275, -145, 58, C.crimson, C.blush, C.gold)}
      ${flatStar(-75, -150, 24, C.gold)}
      <!-- Right Mirrored L-Corner -->
      <path d="M 295 165 L 55 165 L 55 135 L 265 135 L 265 -135 L 295 -135 Z" fill="${C.plum}"/>
      <path d="M 250 120 L 95 120 L 95 104 L 234 104 L 234 -95 L 250 -95 Z" fill="${C.gold}"/>
      ${flatLeaf(275, 145, 115, 32, 155, C.sage, C.sageLight)}
      ${flatRose(275, 145, 58, C.coral, C.blush, C.gold)}
      ${flatStar(75, 150, 24, C.gold)}
    </g>

    <!-- ITEM 6 (Bottom-Right: 2440, 1460): Blank Geometric Gift Tag Label -->
    <g id="util_06_wavy_blush_speech_tag" transform="translate(2440, 1460)">
      <!-- Gift Tag Outer Shape -->
      <polygon points="-285,-125 185,-125 305,0 185,125 -285,125" fill="${C.blush}"/>
      <polygon points="-260,-100 172,-100 268,0 172,100 -260,100" fill="${C.cream}"/>
      <!-- Gold Eyelet Ring & Crimson Cord Loop -->
      <circle cx="195" cy="0" r="34" fill="${C.gold}"/>
      <circle cx="195" cy="0" r="18" fill="${C.plum}"/>
      <path d="M 212 0 C 265 -45, 335 -35, 335 0 C 335 35, 265 45, 212 0" fill="none" stroke="${C.crimson}" stroke-width="14" stroke-linecap="round"/>
      <!-- Left Heart Accent -->
      ${flatHeart(-185, 4, 48, C.crimson, C.coral)}
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S135: SET OF 6 VALENTINE OUTLINED LETTERING BADGES & STAMPS (0 <text> TAGS)
// ============================================================================
function buildS135() {
  const body = `
  <g id="valentine_geometric_flat_greeting_badges_stamps_set">
    <!-- BADGE 1 (Top-Left: 560, 540): Circular "LOVE" Gold & Plum Stamp -->
    <g id="badge_01_love_stamp" transform="translate(560, 540)">
      <circle cx="0" cy="0" r="245" fill="${C.plum}"/>
      <circle cx="0" cy="0" r="218" fill="${C.gold}"/>
      <circle cx="0" cy="0" r="200" fill="${C.plum}"/>
      ${flatHeart(0, -108, 54, C.crimson, C.blush)}
      ${drawGeoWord('LOVE', 0, 16, 108, C.cream, 14)}
      ${flatStar(-95, 118, 22, C.gold)}
      ${flatStar(0, 128, 26, C.blush)}
      ${flatStar(95, 118, 22, C.gold)}
    </g>

    <!-- BADGE 2 (Top-Center: 1500, 540): Bauhaus 2x2 "XOXO" Color-Block Tile -->
    <g id="badge_02_xoxo_tile" transform="translate(1500, 540)">
      <rect x="-235" y="-235" width="470" height="470" rx="44" fill="${C.cream}"/>
      <rect x="-215" y="-215" width="205" height="205" rx="24" fill="${C.crimson}"/>
      <rect x="10" y="-215" width="205" height="205" rx="24" fill="${C.plum}"/>
      <rect x="-215" y="10" width="205" height="205" rx="24" fill="${C.blush}"/>
      <rect x="10" y="10" width="205" height="205" rx="24" fill="${C.coral}"/>
      ${drawGeoWord('X', -112, -112, 118, C.cream, 0)}
      ${drawGeoWord('O', 112, -112, 118, C.gold, 0)}
      ${drawGeoWord('X', -112, 112, 118, C.plum, 0)}
      ${drawGeoWord('O', 112, 112, 118, C.cream, 0)}
      <circle cx="0" cy="0" r="42" fill="${C.gold}"/>
      ${flatHeart(0, 3, 28, C.crimson, C.crimson)}
    </g>

    <!-- BADGE 3 (Top-Right: 2440, 540): Scalloped "BE MINE" Rosette Badge -->
    <g id="badge_03_be_mine_seal" transform="translate(2440, 540)">
      ${scallopedSeal(0, 0, 252, 214, 14, C.crimson)}
      <circle cx="0" cy="0" r="192" fill="${C.cream}"/>
      ${flatHeart(0, -108, 42, C.crimson, C.coral)}
      ${drawGeoWord('BE', 0, -12, 78, C.plum, 16)}
      ${drawGeoWord('MINE', 0, 82, 78, C.crimson, 14)}
      ${flatStar(-115, -88, 22, C.gold)}
      ${flatStar(115, -88, 22, C.gold)}
    </g>

    <!-- BADGE 4 (Bottom-Left: 560, 1460): Arch Calendar Stamp "FEB 14" (Evergreen) -->
    <g id="badge_04_feb_14_arch" transform="translate(560, 1460)">
      <path d="M -215 235 L -215 -45 A 215 215 0 0 1 215 -45 L 215 235 Z" fill="${C.plum}"/>
      <path d="M -188 208 L -188 -45 A 188 188 0 0 1 188 -45 L 188 208 Z" fill="${C.cream}"/>
      <path d="M -188 -45 A 188 188 0 0 1 188 -45 Z" fill="${C.crimson}"/>
      ${drawGeoWord('FEB', 0, -112, 74, C.cream, 16)}
      ${drawGeoWord('14', 0, 74, 152, C.plum, 14)}
      <rect x="-135" y="170" width="270" height="12" rx="6" fill="${C.gold}"/>
      ${flatHeart(0, -225, 44, C.gold, C.coral)}
    </g>

    <!-- BADGE 5 (Bottom-Center: 1500, 1460): Parisian Pill Seal "AMOUR" -->
    <g id="badge_05_amour_pill" transform="translate(1500, 1460)">
      <rect x="-275" y="-145" width="550" height="290" rx="145" fill="${C.blush}"/>
      <rect x="-248" y="-118" width="496" height="236" rx="118" fill="${C.plum}"/>
      <rect x="-232" y="-102" width="464" height="204" rx="102" fill="none" stroke="${C.gold}" stroke-width="8"/>
      ${drawGeoWord('AMOUR', 0, 8, 92, C.cream, 12)}
      ${flatHeart(0, -145, 54, C.crimson, C.coral)}
      ${flatStar(-185, -135, 24, C.gold)}
      ${flatStar(185, -135, 24, C.gold)}
      ${flatLeaf(-72, 145, 78, 22, -72, C.sage, C.sageLight)}
      ${flatLeaf(72, 145, 78, 22, 72, C.sage, C.sageLight)}
    </g>

    <!-- BADGE 6 (Bottom-Right: 2440, 1460): Heart-Crowned "SWEET" Ribbon Badge -->
    <g id="badge_06_sweet_ribbon" transform="translate(2440, 1460)">
      <circle cx="0" cy="-15" r="215" fill="${C.cream}"/>
      ${flatHeart(0, -108, 92, C.blush, C.crimson)}
      <rect x="-265" y="-8" width="530" height="145" rx="22" fill="${C.coral}"/>
      <rect x="-265" y="8" width="530" height="10" fill="${C.gold}"/>
      <rect x="-265" y="112" width="530" height="10" fill="${C.gold}"/>
      ${drawGeoWord('SWEET', 0, 65, 86, C.cream, 12)}
      ${flatStar(-185, -145, 28, C.gold)}
      ${flatStar(185, -145, 28, C.gold)}
      <circle cx="-115" cy="182" r="12" fill="${C.plum}"/>
      <circle cx="0" cy="188" r="14" fill="${C.crimson}"/>
      <circle cx="115" cy="182" r="12" fill="${C.plum}"/>
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// ASSET MANIFEST & GATE 1 AUTOMATED AUDIT + PUPPETEER VISUAL QC RENDERER
// ============================================================================
const ASSETS = [
  { id: 'S131', file: 'S131_valentine_geometric_flat_love_lettering_emblem_hero_vector.svg', build: buildS131 },
  { id: 'S132', file: 'S132_valentine_geometric_flat_botanical_arch_card_frame_hero_vector.svg', build: buildS132 },
  { id: 'S133', file: 'S133_valentine_geometric_flat_be_mine_ribbon_badge_hero_vector.svg', build: buildS133 },
  { id: 'S134', file: 'S134_valentine_geometric_flat_ribbons_banners_dividers_set_vector.svg', build: buildS134 },
  { id: 'S135', file: 'S135_valentine_geometric_flat_greeting_badges_stamps_set_vector.svg', build: buildS135 },
];

const FORBIDDEN = /<(image|filter|feGaussianBlur|feDropShadow|script|foreignObject|text|tspan|style)\b/i;

async function main() {
  const filterArgs = process.argv.slice(2).map((a) => a.toUpperCase());
  const targets = filterArgs.length ? ASSETS.filter((a) => filterArgs.includes(a.id)) : ASSETS;

  console.log(`Generating ${targets.length} pure editable SVGs in ${OUT_DIR}...`);
  for (const a of targets) {
    const svg = a.build();
    const outPath = path.join(OUT_DIR, a.file);
    fs.writeFileSync(outPath, svg, 'utf8');

    const bad = svg.match(FORBIDDEN);
    const kb = (Buffer.byteLength(svg, 'utf8') / 1024).toFixed(1);
    const mp = ((W * H) / 1e6).toFixed(2);
    if (bad) {
      throw new Error(`GATE 1 FAIL on ${a.id}: forbidden tag <${bad[1]}> found!`);
    }
    console.log(`[GATE 1 PASS] ${a.id} -> ${a.file} (${kb} KB | ${W}x${H} = ${mp} MP | 0 forbidden tags)`);
  }

  if (!CHROME_PATH) {
    console.warn('Chrome/Edge not found; skipping QC PNG render.');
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

    for (const a of targets) {
      const svgContent = fs.readFileSync(path.join(OUT_DIR, a.file), 'utf8');
      await page.setContent(`<!DOCTYPE html>
<html><head><style>
  html, body { margin: 0; padding: 0; width: 1500px; height: 1000px; background: #ffffff; overflow: hidden; }
  svg { width: 1500px; height: 1000px; display: block; }
</style></head><body>${svgContent}</body></html>`);
      const pngPath = path.join(OUT_DIR, `qc_preview_${a.id}.png`);
      await page.screenshot({ path: pngPath, type: 'png' });
      console.log(`[QC PREVIEW] ${a.id} -> ${pngPath}`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
