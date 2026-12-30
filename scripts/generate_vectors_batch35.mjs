import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vectors/vector_batch_35');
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
// (GRAND FINALE BATCH 35 — 100% Pure Editable Assets — 0 Patterns — 0 Text!)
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

function flatHeart(cx, cy, s, fillLeft, fillRight = null, rotDeg = 0) {
  const r = fillRight || fillLeft;
  return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rotDeg}) scale(${(s / 100).toFixed(3)})">
    <path d="M 0 -22 C 0 -62, -52 -78, -76 -42 C -98 -8, -72 42, 0 88 Z" fill="${fillLeft}"/>
    <path d="M 0 -22 C 0 -62, 52 -78, 76 -42 C 98 -8, 72 42, 0 88 Z" fill="${r}"/>
  </g>`;
}

function flatStar(cx, cy, r, fill) {
  const ir = r * 0.25;
  return `<path d="M ${cx} ${cy - r} Q ${cx} ${cy - ir} ${cx + r} ${cy} Q ${cx} ${cy + ir} ${cx} ${cy + r} Q ${cx} ${cy + ir} ${cx - r} ${cy} Q ${cx} ${cy - ir} ${cx} ${cy - r} Z" fill="${fill}"/>`;
}

function flatRose(cx, cy, r, cOuter = C.crimson, cMid = C.blush, cCore = C.gold) {
  return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)})">
    <circle cx="0" cy="0" r="${r}" fill="${cOuter}"/>
    <path d="M ${(-r * 0.85).toFixed(1)} 0 A ${(r * 0.85).toFixed(1)} ${(r * 0.85).toFixed(1)} 0 0 1 ${(r * 0.85).toFixed(1)} 0 Z" fill="${cMid}"/>
    <circle cx="0" cy="${(r * 0.12).toFixed(1)}" r="${(r * 0.56).toFixed(1)}" fill="${cOuter}"/>
    <path d="M 0 ${(-r * 0.42).toFixed(1)} A ${(r * 0.42).toFixed(1)} ${(r * 0.42).toFixed(1)} 0 1 0 0 ${(r * 0.42).toFixed(1)} Z" fill="${cMid}"/>
    <circle cx="0" cy="0" r="${(r * 0.24).toFixed(1)}" fill="${cCore}"/>
  </g>`;
}

function flatTulip(cx, cy, s, rotDeg, cLeft = C.crimson, cRight = C.coral, cCenter = C.blush) {
  return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rotDeg}) scale(${(s / 100).toFixed(3)})">
    <path d="M 0 0 C -38 -25, -42 -95, 0 -132 C 42 -95, 38 -25, 0 0 Z" fill="${cCenter}"/>
    <path d="M 0 0 C -58 0, -76 -48, -62 -112 C -26 -96, -8 -58, 0 0 Z" fill="${cLeft}"/>
    <path d="M 0 0 C 58 0, 76 -48, 62 -112 C 26 -96, 8 -58, 0 0 Z" fill="${cRight}"/>
  </g>`;
}

function flatLeaf(x, y, len, wid, rotDeg, fillLeft = C.sage, fillRight = C.sageLight) {
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg})">
    <path d="M 0 0 C ${(-wid).toFixed(1)} ${(-len * 0.3).toFixed(1)}, ${(-wid * 0.9).toFixed(1)} ${(-len * 0.78).toFixed(1)}, 0 ${(-len).toFixed(1)} Z" fill="${fillLeft}"/>
    <path d="M 0 0 C ${(wid).toFixed(1)} ${(-len * 0.3).toFixed(1)}, ${(wid * 0.9).toFixed(1)} ${(-len * 0.78).toFixed(1)}, 0 ${(-len).toFixed(1)} Z" fill="${fillRight}"/>
  </g>`;
}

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
// S171: BAUHAUS SUN, MOON & SPLIT-HEART WALL ART POSTER PRINT HERO
// ============================================================================
function buildS171() {
  const body = `
  <g id="valentine_geometric_flat_bauhaus_sun_moon_heart_wall_art_hero">
    <!-- Subtle Gallery Shadow -->
    <g id="ground_shadow">
      <ellipse cx="1500" cy="1825" rx="645" ry="42" fill="${C.creamDark}"/>
    </g>

    <!-- Vertical Gallery Art Print Frame (1140x1580 Centered) -->
    <g id="poster_frame">
      <rect x="930" y="210" width="1140" height="1580" rx="34" fill="${C.plum}"/>
      <rect x="975" y="255" width="1050" height="1490" rx="20" fill="${C.cream}"/>
    </g>

    <!-- Top Deep Plum Celestial Arch (Clean Cream Margin All Around!) -->
    <g id="celestial_moon_arch">
      <path d="M 1075 1045 L 1075 745 A 425 425 0 0 1 1925 745 L 1925 1045 Z" fill="${C.plum}"/>
      <!-- Glowing Golden Crescent Moon & Stars Inside Arch -->
      <circle cx="1500" cy="615" r="155" fill="${C.gold}"/>
      <circle cx="1564" cy="565" r="136" fill="${C.plum}"/>
      ${flatStar(1655, 555, 40, C.cream)}
      ${flatStar(1265, 575, 34, C.blush)}
      <circle cx="1315" cy="755" r="14" fill="${C.gold}"/>
      <circle cx="1725" cy="735" r="14" fill="${C.gold}"/>
    </g>

    <!-- Mid-Section Interlocking Coral/Blush Sunset Half-Disk -->
    <g id="sunset_split_heart">
      <path d="M 1075 1045 A 425 425 0 0 0 1925 1045 Z" fill="${C.blush}"/>
      <path d="M 1215 1045 A 285 285 0 0 0 1785 1045 Z" fill="${C.coral}"/>
      <!-- Central Bauhaus Split Heart Anchoring Horizon -->
      <circle cx="1500" cy="1045" r="195" fill="${C.cream}"/>
      ${flatHeart(1500, 1055, 148, C.crimson, C.plum)}
    </g>

    <!-- Botanical Symmetrical Leaves Framing Lower Half -->
    <g id="botanical_roses">
      ${flatLeaf(1215, 1495, 245, 58, -42, C.sage, C.sageLight)}
      ${flatLeaf(1785, 1495, 245, 58, 42, C.sage, C.sageLight)}
      ${flatRose(1175, 1465, 68, C.crimson, C.blush, C.gold)}
      ${flatRose(1825, 1465, 68, C.coral, C.blush, C.gold)}
    </g>

    <!-- Bottom Swiss Bauhaus Color-Block Footer Bar -->
    <g id="bauhaus_footer_bar">
      <rect x="1035" y="1565" width="232" height="120" fill="${C.plum}"/>
      <rect x="1267" y="1565" width="233" height="120" fill="${C.crimson}"/>
      <rect x="1500" y="1565" width="233" height="120" fill="${C.gold}"/>
      <rect x="1733" y="1565" width="232" height="120" fill="${C.sage}"/>
      ${flatStar(1151, 1625, 28, C.gold)}
      ${flatHeart(1383, 1628, 34, C.cream, C.blush)}
      <circle cx="1616" cy="1625" r="28" fill="${C.plum}"/>
      ${flatStar(1849, 1625, 28, C.cream)}
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S172: SET OF 6 BAUHAUS ABSTRACT SHAPES & DESIGNER BUILDING BLOCKS (3x2)
// ============================================================================
function buildS172() {
  const body = `
  <g id="valentine_geometric_flat_bauhaus_abstract_shapes_pack_set">
    <!-- ITEM 1 (Top-Left: 560, 540): Plum Arch, Gold Sun & Split Heart -->
    <g id="abs_01_arch_sun_heart" transform="translate(560, 550)">
      <path d="M -215 215 L -215 -15 A 215 215 0 0 1 215 -15 L 215 215 Z" fill="${C.plum}"/>
      <circle cx="95" cy="-115" r="105" fill="${C.gold}"/>
      ${flatHeart(-25, 55, 118, C.crimson, C.blush)}
      ${flatStar(-165, -155, 32, C.gold)}
    </g>

    <!-- ITEM 2 (Top-Center: 1500, 540): Stacked Semicircles & Bauhaus Rose -->
    <g id="abs_02_striped_semicircle_rose" transform="translate(1500, 550)">
      <path d="M -235 195 A 235 235 0 0 1 235 195 Z" fill="${C.blush}"/>
      <path d="M -165 195 A 165 165 0 0 1 165 195 Z" fill="${C.coral}"/>
      <path d="M -95 195 A 95 95 0 0 1 95 195 Z" fill="${C.plum}"/>
      ${flatLeaf(-75, -15, 165, 42, -38, C.sage, C.sageLight)}
      ${flatLeaf(75, -15, 165, 42, 38, C.sage, C.sageLight)}
      ${flatRose(0, -85, 86, C.crimson, C.blush, C.gold)}
    </g>

    <!-- ITEM 3 (Top-Right: 2440, 540): 3x3 Bauhaus Checkerboard & Heart -->
    <g id="abs_03_checker_grid_heart" transform="translate(2440, 545)">
      <rect x="-210" y="-210" width="140" height="140" fill="${C.plum}"/>
      <rect x="-70" y="-210" width="140" height="140" fill="${C.cream}"/>
      <rect x="70" y="-210" width="140" height="140" fill="${C.blush}"/>
      <rect x="-210" y="-70" width="140" height="140" fill="${C.creamDark}"/>
      <rect x="-70" y="-70" width="140" height="140" fill="${C.gold}"/>
      <rect x="70" y="-70" width="140" height="140" fill="${C.coral}"/>
      <rect x="-210" y="70" width="140" height="140" fill="${C.crimson}"/>
      <rect x="-70" y="70" width="140" height="140" fill="${C.plumMid}"/>
      <rect x="70" y="70" width="140" height="140" fill="${C.cream}"/>
      ${flatHeart(0, 4, 118, C.crimson, C.plum)}
    </g>

    <!-- ITEM 4 (Bottom-Left: 560, 1460): Organic Blush Blob & Botanicals -->
    <g id="abs_04_organic_blob_botanical" transform="translate(560, 1470)">
      <path d="M -185 -85 C -125 -215, 115 -225, 185 -95 C 245 25, 175 195, 25 205 C -135 215, -245 55, -185 -85 Z" fill="${C.blush}"/>
      <path d="M -125 145 C -65 35, 65 -35, 145 -135" fill="none" stroke="${C.gold}" stroke-width="16" stroke-linecap="round"/>
      ${flatLeaf(-35, 85, 185, 48, -32, C.sage, C.sageLight)}
      ${flatLeaf(45, 55, 165, 42, 42, C.sageLight, C.sage)}
      ${flatStar(-135, -145, 34, C.gold)}
      ${flatStar(155, 135, 30, C.plum)}
    </g>

    <!-- ITEM 5 (Bottom-Center: 1500, 1460): Stepped Arches & Crescent Moon -->
    <g id="abs_05_staircase_arches_moon" transform="translate(1500, 1470)">
      <path d="M -225 195 L -225 -25 A 225 225 0 0 1 225 -25 L 225 195 Z" fill="${C.coral}"/>
      <path d="M -155 195 L -155 15 A 155 155 0 0 1 155 15 L 155 195 Z" fill="${C.plum}"/>
      <path d="M -85 195 L -85 65 A 85 85 0 0 1 85 65 L 85 195 Z" fill="${C.cream}"/>
      <circle cx="0" cy="-125" r="76" fill="${C.gold}"/>
      <circle cx="30" cy="-148" r="64" fill="${C.coral}"/>
      ${flatHeart(0, 118, 48, C.crimson, C.coral)}
    </g>

    <!-- ITEM 6 (Bottom-Right: 2440, 1460): Concentric Rings & Starburst -->
    <g id="abs_06_concentric_rings_burst" transform="translate(2440, 1465)">
      <circle cx="0" cy="0" r="215" fill="${C.cream}"/>
      <circle cx="0" cy="0" r="185" fill="none" stroke="${C.gold}" stroke-width="22"/>
      <circle cx="0" cy="0" r="132" fill="${C.plum}"/>
      <circle cx="0" cy="0" r="88" fill="${C.crimson}"/>
      ${flatStar(0, 0, 74, C.gold)}
      ${flatHeart(165, -165, 52, C.crimson, C.blush, 14)}
      ${flatHeart(-165, 165, 52, C.coral, C.gold, -14)}
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S173: TERRACOTTA CORAL & BLUSH COPY-SPACE WEB HERO BANNER (PAIRS S122 & S135)
// ============================================================================
function buildS173() {
  const body = `
  <g id="valentine_geometric_flat_coral_blush_copy_space_banner">
    <!-- Warm Soft Blush Full-Bleed Canvas -->
    <rect x="0" y="0" width="${W}" height="${H}" fill="${C.blush}"/>

    <!-- Left Clean Warm Cream Copy-Space Panel (55%+ Open Copy Space!) -->
    <g id="left_copy_space_panel">
      <path d="M 0 0 L 1785 0 C 1665 365, 1665 1635, 1785 2000 L 0 2000 Z" fill="${C.cream}"/>
      <!-- Subtle Architectural Corner Accents on Copy-Space Side -->
      <rect x="115" y="115" width="165" height="14" fill="${C.coral}"/>
      <rect x="115" y="115" width="14" height="165" fill="${C.coral}"/>
      <rect x="115" y="1871" width="165" height="14" fill="${C.coral}"/>
      <rect x="115" y="1720" width="14" height="165" fill="${C.coral}"/>
      ${flatStar(1495, 245, 42, C.gold)}
      ${flatStar(1495, 1755, 42, C.crimson)}
      <circle cx="285" cy="1765" r="16" fill="${C.gold}"/>
    </g>

    <!-- Right Editorial Bauhaus Coral & Botanical Composition (x: 1750..3000) -->
    <g id="right_coral_editorial_art">
      <!-- Sweeping Coral & Plum Geometric Arches -->
      <path d="M 1925 2000 L 1925 785 A 535 535 0 0 1 2995 785 L 2995 2000 Z" fill="${C.coral}"/>
      <path d="M 2085 2000 L 2085 965 A 375 375 0 0 1 2835 965 L 2835 2000 Z" fill="${C.plum}"/>
      <!-- Giant Golden Sun Circle -->
      <circle cx="2460" cy="685" r="245" fill="${C.gold}"/>
      <!-- Hero Split Heart Anchoring Right Composition -->
      ${flatHeart(2460, 695, 165, C.crimson, C.cream)}

      <!-- Lush Mid-Century Botanical Bouquet Rising Inside Plum Arch -->
      ${flatLeaf(2245, 1685, 345, 82, -38, C.sage, C.sageLight)}
      ${flatLeaf(2675, 1685, 345, 82, 38, C.sage, C.sageLight)}
      ${flatLeaf(2460, 1645, 365, 86, 0, C.sageLight, C.sage)}
      ${flatTulip(2265, 1465, 165, -24, C.crimson, C.coral, C.blush)}
      ${flatTulip(2655, 1465, 165, 24, C.crimson, C.coral, C.blush)}
      ${flatRose(2460, 1425, 128, C.crimson, C.blush, C.gold)}

      <!-- Floating Sparkles & Hearts Along Right Column -->
      ${flatStar(2025, 325, 52, C.cream)}
      ${flatStar(2845, 345, 48, C.gold)}
      ${flatHeart(1965, 1185, 76, C.plum, C.crimson, -16)}
      <circle cx="2885" cy="1165" r="22" fill="${C.cream}"/>
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S174: SET OF 6 EDITORIAL DIVIDERS, CORNERS & DECORATIVE ACCENTS (3x2)
// ============================================================================
function buildS174() {
  const body = `
  <g id="valentine_geometric_flat_editorial_dividers_corners_pack_set">
    <!-- ITEM 1 (Top-Left: 560, 540): Horizontal Heart & Leaf Page Divider -->
    <g id="orn_01_heart_leaf_divider" transform="translate(560, 540)">
      <rect x="-345" y="-8" width="225" height="16" rx="8" fill="${C.plum}"/>
      <rect x="120" y="-8" width="225" height="16" rx="8" fill="${C.plum}"/>
      <circle cx="-345" cy="0" r="18" fill="${C.gold}"/>
      <circle cx="345" cy="0" r="18" fill="${C.gold}"/>
      ${flatLeaf(-95, 0, 122, 34, -68, C.sage, C.sageLight)}
      ${flatLeaf(-95, 0, 122, 34, -112, C.sageLight, C.sage)}
      ${flatLeaf(95, 0, 122, 34, 68, C.sage, C.sageLight)}
      ${flatLeaf(95, 0, 122, 34, 112, C.sageLight, C.sage)}
      <circle cx="0" cy="0" r="78" fill="${C.gold}"/>
      ${flatHeart(0, 4, 52, C.crimson, C.cream)}
    </g>

    <!-- ITEM 2 (Top-Center: 1500, 540): Triple Bauhaus Rose Garland Divider -->
    <g id="orn_02_triple_rose_divider" transform="translate(1500, 540)">
      <rect x="-325" y="-6" width="650" height="12" rx="6" fill="${C.gold}"/>
      ${flatLeaf(-185, 0, 115, 30, -75, C.sage, C.sageLight)}
      ${flatLeaf(185, 0, 115, 30, 75, C.sage, C.sageLight)}
      ${flatRose(-135, 0, 58, C.coral, C.blush, C.gold)}
      ${flatRose(135, 0, 58, C.coral, C.blush, C.gold)}
      ${flatRose(0, 0, 82, C.crimson, C.blush, C.gold)}
      ${flatStar(-285, -45, 24, C.gold)}
      ${flatStar(285, -45, 24, C.gold)}
    </g>

    <!-- ITEM 3 (Top-Right: 2440, 540): Celestial Starburst Minimal Divider -->
    <g id="orn_03_starburst_rule_divider" transform="translate(2440, 540)">
      <rect x="-335" y="-6" width="195" height="12" rx="6" fill="${C.plum}"/>
      <rect x="140" y="-6" width="195" height="12" rx="6" fill="${C.plum}"/>
      ${flatStar(0, 0, 72, C.gold)}
      ${flatStar(-105, 0, 38, C.crimson)}
      ${flatStar(105, 0, 38, C.crimson)}
      <circle cx="-175" cy="0" r="14" fill="${C.blush}"/>
      <circle cx="175" cy="0" r="14" fill="${C.blush}"/>
    </g>

    <!-- ITEM 4 (Bottom-Left: 560, 1460): Mirrored Botanical Frame Corners -->
    <g id="orn_04_botanical_corner_pair" transform="translate(560, 1460)">
      <!-- Top-Left L-Bracket -->
      <path d="M -295 -165 L -55 -165 L -55 -135 L -265 -135 L -265 135 L -295 135 Z" fill="${C.plum}"/>
      <path d="M -250 -120 L -95 -120 L -95 -104 L -234 -104 L -234 95 L -250 95 Z" fill="${C.gold}"/>
      ${flatLeaf(-275, -145, 118, 32, -25, C.sage, C.sageLight)}
      ${flatRose(-275, -145, 56, C.crimson, C.blush, C.gold)}
      <!-- Bottom-Right Mirrored L-Bracket -->
      <path d="M 295 165 L 55 165 L 55 135 L 265 135 L 265 -135 L 295 -135 Z" fill="${C.plum}"/>
      <path d="M 250 120 L 95 120 L 95 104 L 234 104 L 234 -95 L 250 -95 Z" fill="${C.gold}"/>
      ${flatLeaf(275, 145, 118, 32, 155, C.sage, C.sageLight)}
      ${flatRose(275, 145, 56, C.coral, C.blush, C.gold)}
    </g>

    <!-- ITEM 5 (Bottom-Center: 1500, 1460): Symmetrical Botanical Header Crest -->
    <g id="orn_05_heart_wreath_crest" transform="translate(1500, 1470)">
      ${flatLeaf(-95, 35, 195, 48, -58, C.sage, C.sageLight)}
      ${flatLeaf(95, 35, 195, 48, 58, C.sage, C.sageLight)}
      ${flatTulip(-135, 25, 105, -42, C.crimson, C.coral, C.blush)}
      ${flatTulip(135, 25, 105, 42, C.crimson, C.coral, C.blush)}
      <circle cx="0" cy="-15" r="102" fill="${C.plum}"/>
      <circle cx="0" cy="-15" r="82" fill="${C.cream}"/>
      ${flatHeart(0, -10, 62, C.crimson, C.coral)}
      ${flatStar(0, -155, 32, C.gold)}
    </g>

    <!-- ITEM 6 (Bottom-Right: 2440, 1460): Blank Scalloped Monogram Seal -->
    <g id="orn_06_scalloped_oval_label" transform="translate(2440, 1460)">
      ${scallopedSeal(0, 0, 225, 190, 14, C.gold)}
      <circle cx="0" cy="0" r="165" fill="${C.plum}"/>
      <circle cx="0" cy="0" r="142" fill="${C.cream}"/>
      <circle cx="0" cy="0" r="122" fill="none" stroke="${C.blush}" stroke-width="6"/>
      ${flatHeart(0, -142, 34, C.crimson, C.coral)}
      ${flatStar(0, 142, 24, C.gold)}
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S175: TRIO OF SQUARE 1:1 SOCIAL MEDIA CAROUSEL COPY-SPACE POST FRAMES
// ============================================================================
function buildS175() {
  const body = `
  <g id="valentine_geometric_flat_square_social_carousel_cards_trio">
    <!-- SQUARE CARD 1 (Left: 540, 1000): Warm Cream Botanical Corner Post -->
    <g id="square_card_01_cream_botanical" transform="translate(540, 1000)">
      <rect x="-415" y="-415" width="830" height="830" rx="34" fill="${C.cream}"/>
      <rect x="-415" y="-415" width="830" height="830" rx="34" fill="none" stroke="${C.creamDark}" stroke-width="14"/>
      <rect x="-365" y="-365" width="730" height="730" rx="22" fill="none" stroke="${C.gold}" stroke-width="8"/>
      <!-- Top-Left Corner Floral Spray -->
      ${flatLeaf(-325, -245, 165, 42, 18, C.sage, C.sageLight)}
      ${flatLeaf(-245, -325, 165, 42, 72, C.sageLight, C.sage)}
      ${flatRose(-315, -315, 68, C.crimson, C.blush, C.gold)}
      <!-- Bottom-Right Corner Floral Spray -->
      ${flatLeaf(325, 245, 165, 42, -162, C.sage, C.sageLight)}
      ${flatLeaf(245, 325, 165, 42, -108, C.sageLight, C.sage)}
      ${flatRose(315, 315, 68, C.coral, C.blush, C.gold)}
      ${flatHeart(315, -315, 42, C.blush, C.crimson, 14)}
      ${flatStar(-315, 315, 32, C.gold)}
    </g>

    <!-- SQUARE CARD 2 (Center: 1500, 1000): Deep Plum Gold-Arch Post -->
    <g id="square_card_02_plum_arch" transform="translate(1500, 1000)">
      <rect x="-415" y="-415" width="830" height="830" rx="34" fill="${C.plum}"/>
      <!-- Inner Gold Arch Frame (65%+ Clean Open Copy Space!) -->
      <path d="M -345 355 L -345 -25 A 345 345 0 0 1 345 -25 L 345 355 Z" fill="none" stroke="${C.gold}" stroke-width="14"/>
      <circle cx="0" cy="-355" r="56" fill="${C.gold}"/>
      <circle cx="0" cy="-355" r="44" fill="${C.plum}"/>
      ${flatHeart(0, -352, 34, C.crimson, C.blush)}
      ${flatStar(-295, -295, 32, C.gold)}
      ${flatStar(295, -295, 32, C.gold)}
      <circle cx="-275" cy="295" r="14" fill="${C.blush}"/>
      <circle cx="275" cy="295" r="14" fill="${C.blush}"/>
    </g>

    <!-- SQUARE CARD 3 (Right: 2460, 1000): Coral & Cream Editorial Frame Post -->
    <g id="square_card_03_coral_editorial" transform="translate(2460, 1000)">
      <rect x="-415" y="-415" width="830" height="830" rx="34" fill="${C.coral}"/>
      <!-- Inner Clean Cream Copy-Space Card -->
      <rect x="-345" y="-345" width="690" height="690" rx="28" fill="${C.cream}"/>
      <!-- Top Gold Accent Dots -->
      <circle cx="-115" cy="-380" r="12" fill="${C.gold}"/>
      <circle cx="0" cy="-380" r="16" fill="${C.cream}"/>
      <circle cx="115" cy="-380" r="12" fill="${C.gold}"/>
      <!-- Bottom Center Floral Medallion Finial -->
      ${flatLeaf(-75, 355, 135, 34, -68, C.sage, C.sageLight)}
      ${flatLeaf(75, 355, 135, 34, 68, C.sage, C.sageLight)}
      <circle cx="0" cy="345" r="62" fill="${C.plum}"/>
      ${flatHeart(0, 348, 42, C.crimson, C.gold)}
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// ASSET MANIFEST & GATE 1 AUTOMATED AUDIT + PUPPETEER VISUAL QC RENDERER
// ============================================================================
const ASSETS = [
  { id: 'S171', file: 'S171_valentine_geometric_flat_bauhaus_sun_moon_heart_wall_art_hero_vector.svg', build: buildS171 },
  { id: 'S172', file: 'S172_valentine_geometric_flat_bauhaus_abstract_shapes_pack_set_vector.svg', build: buildS172 },
  { id: 'S173', file: 'S173_valentine_geometric_flat_coral_blush_copy_space_banner_vector.svg', build: buildS173 },
  { id: 'S174', file: 'S174_valentine_geometric_flat_editorial_dividers_corners_pack_set_vector.svg', build: buildS174 },
  { id: 'S175', file: 'S175_valentine_geometric_flat_square_social_carousel_cards_trio_vector.svg', build: buildS175 },
];

const FORBIDDEN = /<(image|filter|feGaussianBlur|feDropShadow|script|foreignObject|text|tspan|style|pattern)\b/i;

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
    console.log(`[GATE 1 PASS] ${a.id} -> ${a.file} (${kb} KB | ${W}x${H} = ${mp} MP | 0 forbidden/pattern tags)`);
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
