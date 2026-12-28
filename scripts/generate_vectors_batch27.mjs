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

// ============================================================================
// S131: ROMANTIC CANDLELIGHT WINE DINNER TABLE HERO (TRANSPARENT)
// ============================================================================
function buildS131() {
  const wineGlass = (x, y, wineCol) => `
    <g transform="translate(${x},${y})">
      <!-- Glass Bowl -->
      <path d="M -98 -185 L 98 -185 L 92 -82 C 88 22, 46 68, 0 68 C -46 68, -88 22, -92 -82 Z" fill="${C.cream}"/>
      <!-- Wine Liquid Fill -->
      <path d="M -86 -85 L 86 -85 C 82 10, 44 54, 0 54 C -44 54, -82 10, -86 -85 Z" fill="${wineCol}"/>
      <!-- Split Highlight Arc on Glass -->
      <path d="M -64 -150 L -60 -92" stroke="${C.creamDark}" stroke-width="14" stroke-linecap="round"/>
      <!-- Top Rim -->
      <rect x="-102" y="-192" width="204" height="14" rx="7" fill="${C.creamDark}"/>
      <!-- Slender Stem & Base -->
      <rect x="-9" y="66" width="18" height="205" fill="${C.plum}"/>
      <path d="M -82 285 C -82 262, 82 262, 82 285 Z" fill="${C.plum}"/>
    </g>`;

  const body = `
  <g id="valentine_geometric_flat_candlelight_wine_dinner_hero">
    <!-- Subtle Geometric Ground Shadow & Table Platter -->
    <ellipse cx="1500" cy="1765" rx="920" ry="62" fill="${C.creamDark}"/>
    <rect x="655" y="1685" width="1690" height="44" rx="22" fill="${C.plum}"/>
    <rect x="655" y="1685" width="1690" height="16" rx="8" fill="${C.gold}"/>

    <!-- Warm Candlelight Concentric Halo Rings Behind Centerpiece -->
    <circle cx="1500" cy="545" r="245" fill="${C.gold}" opacity="0.22"/>
    <circle cx="1500" cy="545" r="155" fill="${C.gold}" opacity="0.34"/>

    <!-- Left Artisanal Rose-Wine Bottle -->
    <g id="date_night_wine_bottle" transform="translate(1065, 1185)">
      <!-- Bottle Body (Split Plum / PlumMid) -->
      <path d="M -145 -85 C -145 -215, -62 -255, -52 -335 L -52 -475 L 0 -475 L 0 500 L -145 500 Z" fill="${C.plum}"/>
      <path d="M 145 -85 C 145 -215, 62 -255, 52 -335 L 52 -475 L 0 -475 L 0 500 L 145 500 Z" fill="${C.plumMid}"/>
      <!-- Gold Foil Capsule & Cork Collar -->
      <rect x="-56" y="-488" width="112" height="105" rx="10" fill="${C.gold}"/>
      <rect x="-62" y="-498" width="124" height="24" rx="12" fill="${C.coral}"/>
      <!-- Editorial Cream Bottle Label with Split Heart -->
      <rect x="-126" y="-25" width="252" height="310" rx="16" fill="${C.cream}"/>
      <rect x="-126" y="-25" width="252" height="42" rx="10" fill="${C.crimson}"/>
      <rect x="-102" y="235" width="204" height="14" rx="7" fill="${C.gold}"/>
      ${flatHeart(0, 125, 76, C.crimson, C.coral)}
    </g>

    <!-- Center Tall Geometric Brass Candlestick & Glowing Taper Candle -->
    <g id="center_brass_candlestick" transform="translate(1500, 1185)">
      <!-- Glowing Geometric Flame -->
      <path d="M 0 -755 C -52 -665, -56 -595, 0 -555 C 56 -595, 52 -665, 0 -755 Z" fill="${C.coral}"/>
      <path d="M 0 -705 C -28 -645, -30 -595, 0 -565 C 30 -595, 28 -645, 0 -705 Z" fill="${C.gold}"/>
      <circle cx="0" cy="-605" r="14" fill="${C.cream}"/>
      <!-- Wick -->
      <rect x="-4" y="-568" width="8" height="24" fill="${C.plum}"/>
      <!-- Tapered Cream Candle Body -->
      <rect x="-48" y="-548" width="48" height="425" rx="12" fill="${C.cream}"/>
      <rect x="0" y="-548" width="48" height="425" rx="12" fill="${C.creamDark}"/>
      <!-- Subtle Wax Drip -->
      <path d="M -48 -535 C -48 -495, -24 -495, -24 -535 Z" fill="${C.blush}"/>
      <!-- Brass Bobeche Drip Cup -->
      <path d="M -112 -135 L 112 -135 C 96 -75, 56 -52, 0 -52 C -56 -52, -96 -75, -112 -135 Z" fill="${C.gold}"/>
      <rect x="-120" y="-148" width="240" height="22" rx="11" fill="${C.coral}"/>
      <!-- Geometric Sculpted Brass Stem (Circles & Flared Pedestal) -->
      <rect x="-24" y="-55" width="48" height="475" fill="${C.gold}"/>
      <circle cx="0" cy="45" r="56" fill="${C.coral}"/>
      <circle cx="0" cy="185" r="42" fill="${C.gold}"/>
      <circle cx="0" cy="305" r="64" fill="${C.plumMid}"/>
      <!-- Wide Pedestal Foot -->
      <path d="M -155 500 C -145 405, -65 385, 0 385 C 65 385, 145 405, 155 500 Z" fill="${C.gold}"/>
      <path d="M 0 385 C 65 385, 145 405, 155 500 L 0 500 Z" fill="${C.coral}"/>
    </g>

    <!-- Two Crystal Wine Glasses (Right-Center Pair) -->
    ${wineGlass(1825, 1400, C.crimson)}
    ${wineGlass(2065, 1400, C.blush)}

    <!-- Slender Blush Bud Vase with Single Bauhaus Rose (Far Left Foreground) -->
    <g id="single_rose_bud_vase" transform="translate(795, 1465)">
      <!-- Botanical Stem & Leaves -->
      <rect x="-8" y="-365" width="16" height="245" fill="${C.sage}"/>
      ${flatLeaf(-4, -225, 155, 42, -48, C.sage, C.sageLight)}
      ${flatLeaf(4, -265, 135, 36, 46, C.sageLight, C.sage)}
      ${flatRose(0, -375, 86, C.crimson, C.blush, C.gold)}
      <!-- Ceramic Bud Vase (Split Blush / Coral) -->
      <path d="M -42 -135 L 42 -135 L 42 -75 C 96 -25, 108 115, 76 220 L -76 220 C -108 115, -96 -25, -42 -75 Z" fill="${C.blush}"/>
      <path d="M 0 -135 L 42 -135 L 42 -75 C 96 -25, 108 115, 76 220 L 0 220 Z" fill="${C.coral}"/>
      <rect x="-54" y="-148" width="108" height="22" rx="11" fill="${C.gold}"/>
    </g>

    <!-- Floating Romantic Hearts & Sparkles -->
    <g id="dinner_sparkles">
      ${flatHeart(1945, 965, 74, C.crimson, C.coral, 10)}
      ${flatHeart(1215, 465, 58, C.blush, C.crimson, -14)}
      ${flatStar(1795, 495, 52, C.gold)}
      ${flatStar(835, 785, 44, C.gold)}
      ${flatStar(2235, 885, 46, C.gold)}
      <circle cx="1695" cy="365" r="16" fill="${C.blush}"/>
      <circle cx="1015" cy="565" r="18" fill="${C.gold}"/>
      <circle cx="2165" cy="1085" r="16" fill="${C.crimson}"/>
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S132: VELVET RING BOX & PARISIAN PERFUME BOTTLE HERO (TRANSPARENT)
// ============================================================================
function buildS132() {
  const body = `
  <g id="valentine_geometric_flat_velvet_ring_box_perfume_hero">
    <!-- Subtle Geometric Ground Shadow -->
    <ellipse cx="1500" cy="1745" rx="890" ry="64" fill="${C.creamDark}"/>

    <!-- Background Botanical Leaves Framing Keepsakes -->
    <g id="keepsakes_botanicals">
      ${flatLeaf(775, 1525, 335, 82, -46, C.sage, C.sageLight)}
      ${flatLeaf(2215, 1515, 345, 84, 48, C.sage, C.sageLight)}
      ${flatLeaf(1455, 1145, 295, 72, -14, C.sageLight, C.sage)}
      ${flatRose(2195, 1565, 96, C.crimson, C.blush, C.gold)}
      ${flatRose(825, 1595, 82, C.coral, C.blush, C.gold)}
    </g>

    <!-- Right Hero: Sculpted Parisian Crystal Perfume Flacon -->
    <g id="parisian_perfume_bottle" transform="translate(1855, 1165)">
      <!-- Geometric Gold Atomizer Cap -->
      <rect x="-125" y="-615" width="250" height="175" rx="28" fill="${C.gold}"/>
      <path d="M 0 -615 L 97 -615 Q 125 -615 125 -587 L 125 -468 Q 125 -440 97 -440 L 0 -440 Z" fill="${C.coral}"/>
      <!-- Neck Collar -->
      <rect x="-76" y="-440" width="152" height="72" fill="${C.plum}"/>
      <rect x="-92" y="-395" width="184" height="22" rx="11" fill="${C.gold}"/>
      <!-- Faceted Outer Glass Bottle (Cream / CreamDark) -->
      <rect x="-315" y="-368" width="630" height="845" rx="68" fill="${C.cream}"/>
      <path d="M 0 -368 L 247 -368 Q 315 -368 315 -300 L 315 409 Q 315 477 247 477 L 0 477 Z" fill="${C.creamDark}"/>
      <!-- Inner Rose Perfume Liquid (Split Blush / Crimson) -->
      <rect x="-265" y="-265" width="530" height="685" rx="44" fill="${C.blush}"/>
      <path d="M 0 -265 L 221 -265 Q 265 -265 265 -221 L 265 376 Q 265 420 221 420 L 0 420 Z" fill="${C.crimson}"/>
      <!-- Editorial Cream Square Perfume Label -->
      <rect x="-185" y="-115" width="370" height="390" rx="24" fill="${C.cream}"/>
      <rect x="-158" y="-88" width="316" height="336" rx="14" fill="none" stroke="${C.gold}" stroke-width="10"/>
      ${flatHeart(0, 68, 92, C.crimson, C.coral)}
      <rect x="-92" y="185" width="184" height="14" rx="7" fill="${C.plum}"/>
    </g>

    <!-- Left-Center Foreground Hero: Open Velvet Solitaire Diamond Ring Box -->
    <g id="velvet_diamond_ring_box" transform="translate(1155, 1345)">
      <!-- Open Tilted Back Velvet Lid -->
      <path d="M -295 -465 L 295 -465 C 335 -465, 355 -425, 345 -375 L 285 -65 L -285 -65 L -345 -375 C -355 -425, -335 -465, -295 -465 Z" fill="${C.plum}"/>
      <!-- Inner Blush Satin Lid Lining -->
      <path d="M -255 -425 L 255 -425 C 285 -425, 302 -395, 294 -355 L 248 -95 L -248 -95 L -294 -355 C -302 -395, -285 -425, -255 -425 Z" fill="${C.blush}"/>
      <!-- Cream Diamond Arch Accent on Lid Lining -->
      <path d="M -185 -95 L -185 -225 A 185 185 0 0 1 185 -225 L 185 -95 Z" fill="${C.cream}" opacity="0.65"/>

      <!-- Solitaire Diamond Ring Seated Upright in Box -->
      <g id="solitaire_diamond_ring" transform="translate(0, -145)">
        <!-- Gold Ring Band -->
        <circle cx="0" cy="48" r="105" fill="none" stroke="${C.gold}" stroke-width="34"/>
        <!-- Prong Setting -->
        <polygon points="-46,-55 46,-55 24,-10 -24,-10" fill="${C.gold}"/>
        <!-- Faceted Geometric Solitaire Diamond (Cream / Blush / Gold Spark) -->
        <polygon points="-98,-115 98,-115 0,-42" fill="${C.creamDark}"/>
        <polygon points="-58,-168 58,-168 98,-115 -98,-115" fill="${C.cream}"/>
        <polygon points="0,-168 58,-168 98,-115 0,-115" fill="${C.blush}"/>
        <polygon points="0,-115 98,-115 0,-42" fill="${C.cream}"/>
        <polygon points="-42,-115 42,-115 0,-42" fill="${C.cream}"/>
      </g>

      <!-- Velvet Cushion Pad Holding Ring -->
      <path d="M -275 -65 C -275 -115, 275 -115, 275 -65 L 275 45 L -275 45 Z" fill="${C.plumMid}"/>
      <line x1="-225" y1="-65" x2="225" y2="-65" stroke="${C.plum}" stroke-width="10"/>

      <!-- Lower Velvet Box Base (Split Plum / PlumMid with Gold Clasp) -->
      <rect x="-325" y="-42" width="650" height="370" rx="38" fill="${C.plum}"/>
      <path d="M 0 -42 L 287 -42 Q 325 -42 325 -4 L 325 290 Q 325 328 287 328 L 0 328 Z" fill="${C.plumMid}"/>
      <!-- Gold Horizontal Trim & Center Clasp Button -->
      <rect x="-325" y="-42" width="650" height="24" rx="12" fill="${C.gold}"/>
      <rect x="-68" y="-56" width="136" height="52" rx="26" fill="${C.gold}"/>
      <circle cx="0" cy="-30" r="14" fill="${C.crimson}"/>
    </g>

    <!-- Floating Geometric Stars & Hearts -->
    <g id="keepsakes_sparkles">
      ${flatStar(1155, 765, 58, C.gold)}
      ${flatStar(915, 865, 40, C.gold)}
      ${flatStar(1395, 865, 40, C.gold)}
      ${flatStar(2285, 685, 52, C.gold)}
      ${flatHeart(1535, 545, 72, C.crimson, C.blush, -10)}
      ${flatHeart(725, 1115, 56, C.coral, C.crimson, -18)}
      <circle cx="1715" cy="415" r="18" fill="${C.gold}"/>
      <circle cx="2325" cy="1065" r="18" fill="${C.blush}"/>
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S133: GEOMETRIC FLAT BOTANICAL HEART WREATH (CLEAN COPY-SPACE CENTER)
// ============================================================================
function buildS133() {
  // Parametric heart curve (cx=1500, cy=1015, scale=41) for precise wreath placement
  const heartPt = (t) => {
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    return { x: 1500 + x * 44, y: 975 + y * 44 };
  };

  // Build crisp golden geometric heart guide ring
  const ringPts = [];
  for (let i = 0; i < 96; i++) {
    const p = heartPt((i / 96) * Math.PI * 2);
    ringPts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
  }

  // Place alternating botanical leaves along the heart perimeter (symmetric)
  const leafT = [0.28, 0.58, 0.92, 1.28, 1.66, 2.04, 2.42, 2.78];
  const leaves = [];
  for (const t of leafT) {
    const pR = heartPt(t);
    const pNext = heartPt(t + 0.05);
    const angR = (Math.atan2(pNext.y - pR.y, pNext.x - pR.x) * 180) / Math.PI + 90;
    // Right side outer & inner leaves
    leaves.push(flatLeaf(pR.x, pR.y, 175, 48, angR - 28, C.sage, C.sageLight));
    leaves.push(flatLeaf(pR.x, pR.y, 145, 40, angR + 34, C.sageLight, C.sage));
    // Mirrored Left side
    const pL = heartPt(-t);
    const pPrev = heartPt(-t - 0.05);
    const angL = (Math.atan2(pPrev.y - pL.y, pPrev.x - pL.x) * 180) / Math.PI + 90;
    leaves.push(flatLeaf(pL.x, pL.y, 175, 48, angL + 28, C.sage, C.sageLight));
    leaves.push(flatLeaf(pL.x, pL.y, 145, 40, angL - 34, C.sageLight, C.sage));
  }

  // Place symmetric Bauhaus roses & tulips around the wreath
  const pTopR = heartPt(0.76);
  const pTopL = heartPt(-0.76);
  const pMidR = heartPt(1.38);
  const pMidL = heartPt(-1.38);
  const pLowR = heartPt(2.35);
  const pLowL = heartPt(-2.35);
  const pBot = heartPt(Math.PI);

  const body = `
  <g id="valentine_geometric_flat_botanical_heart_wreath_hero">
    <!-- Inner Subtle Blush Heart Halo Ring -->
    <polygon points="${ringPts.join(' ')}" fill="none" stroke="${C.gold}" stroke-width="24" stroke-linejoin="round"/>
    <g transform="translate(1500, 975) scale(0.92) translate(-1500, -975)">
      <polygon points="${ringPts.join(' ')}" fill="none" stroke="${C.blush}" stroke-width="10" stroke-linejoin="round"/>
    </g>

    <!-- Symmetrical Geometric Botanical Leaves Along Heart Perimeter -->
    <g id="heart_wreath_leaves">
      ${leaves.join('\n      ')}
    </g>

    <!-- Symmetrical Bauhaus Roses & Mid-Century Tulips -->
    <g id="heart_wreath_blooms">
      <!-- Top Lobes Roses -->
      ${flatRose(pTopL.x, pTopL.y, 82, C.crimson, C.blush, C.gold)}
      ${flatRose(pTopR.x, pTopR.y, 82, C.crimson, C.blush, C.gold)}

      <!-- Mid Side Tulips & Roses -->
      ${flatTulip(pMidL.x - 18, pMidL.y + 12, 118, -58, C.crimson, C.coral, C.blush)}
      ${flatTulip(pMidR.x + 18, pMidR.y + 12, 118, 58, C.crimson, C.coral, C.blush)}

      <!-- Lower Sides Roses -->
      ${flatRose(pLowL.x, pLowL.y, 74, C.coral, C.blush, C.gold)}
      ${flatRose(pLowR.x, pLowR.y, 74, C.coral, C.blush, C.gold)}

      <!-- Bottom Apex Hero Rose & Split-Heart Bow Finial -->
      ${flatLeaf(pBot.x, pBot.y + 10, 175, 46, -125, C.sage, C.sageLight)}
      ${flatLeaf(pBot.x, pBot.y + 10, 175, 46, 125, C.sage, C.sageLight)}
      ${flatRose(pBot.x, pBot.y - 12, 92, C.crimson, C.blush, C.gold)}

      <!-- Top Cleft Accent Split Heart (Cleanly Covers Cleft Tip) -->
      ${flatHeart(1500, 685, 86, C.crimson, C.coral)}
    </g>

    <!-- Golden Berries & Floating 4-Point Stars -->
    <g id="heart_wreath_sparkles">
      ${flatStar(1500, 415, 52, C.gold)}
      ${flatStar(835, 565, 46, C.gold)}
      ${flatStar(2165, 565, 46, C.gold)}
      ${flatStar(965, 1485, 42, C.gold)}
      ${flatStar(2035, 1485, 42, C.gold)}
      <circle cx="1145" cy="405" r="18" fill="${C.blush}"/>
      <circle cx="1855" cy="405" r="18" fill="${C.blush}"/>
      <circle cx="715" cy="985" r="18" fill="${C.crimson}"/>
      <circle cx="2285" cy="985" r="18" fill="${C.crimson}"/>
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S134: SET OF 6 DATE NIGHT & ROMANTIC KEEPSAKES ICONS (3x2 MATCHING S125/S129)
// ============================================================================
function buildS134() {
  const body = `
  <g id="valentine_geometric_flat_date_night_keepsakes_pack_set">
    <!-- ITEM 1 (Top-Left: 560, 540): Retro Mid-Century Love Camera -->
    <g id="item_01_vintage_camera_heart" transform="translate(560, 550)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Camera Top Viewfinder & Shutter Button -->
      <rect x="-155" y="-145" width="76" height="36" rx="10" fill="${C.gold}"/>
      <path d="M -55 -158 L 55 -158 L 78 -115 L -78 -115 Z" fill="${C.plum}"/>
      <!-- Camera Body (Split Blush / Coral with Plum Band) -->
      <rect x="-205" y="-115" width="410" height="275" rx="34" fill="${C.blush}"/>
      <rect x="-205" y="-45" width="410" height="145" fill="${C.plum}"/>
      <!-- Center Circular Lens with Heart Aperture -->
      <circle cx="0" cy="25" r="106" fill="${C.gold}"/>
      <circle cx="0" cy="25" r="82" fill="${C.cream}"/>
      <circle cx="0" cy="25" r="62" fill="${C.plumMid}"/>
      ${flatHeart(0, 28, 42, C.crimson, C.coral)}
      <!-- Flash Window -->
      <rect x="122" y="-92" width="52" height="32" rx="10" fill="${C.cream}"/>
      ${flatStar(195, -165, 34, C.gold)}
    </g>

    <!-- ITEM 2 (Top-Center: 1500, 540): Vinyl Love Record & Sleeve -->
    <g id="item_02_vinyl_record_love" transform="translate(1500, 550)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Emerging Plum Vinyl Disc (Right) -->
      <circle cx="68" cy="0" r="162" fill="${C.plum}"/>
      <circle cx="68" cy="0" r="128" fill="none" stroke="${C.plumMid}" stroke-width="6"/>
      <circle cx="68" cy="0" r="96" fill="none" stroke="${C.plumMid}" stroke-width="6"/>
      <circle cx="68" cy="0" r="58" fill="${C.gold}"/>
      <circle cx="68" cy="0" r="14" fill="${C.plum}"/>
      <!-- Album Sleeve (Left, Split Crimson / Coral) -->
      <rect x="-215" y="-168" width="295" height="336" rx="18" fill="${C.crimson}"/>
      <path d="M -68 -168 L 62 -168 Q 80 -168 80 -150 L 80 150 Q 80 168 62 168 L -68 168 Z" fill="${C.coral}"/>
      <circle cx="-68" cy="0" r="92" fill="${C.cream}"/>
      ${flatHeart(-68, 4, 62, C.crimson, C.blush)}
      ${flatStar(195, -155, 30, C.gold)}
    </g>

    <!-- ITEM 3 (Top-Right: 2440, 540): Pair of Bauhaus Lovebirds -->
    <g id="item_03_lovebirds_perch" transform="translate(2440, 555)">
      <circle cx="0" cy="-15" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Botanical Perch Branch -->
      <rect x="-215" y="138" width="430" height="22" rx="11" fill="${C.plum}"/>
      ${flatLeaf(-165, 148, 86, 24, -125, C.sage, C.sageLight)}
      ${flatLeaf(165, 148, 86, 24, 125, C.sage, C.sageLight)}
      <!-- Left Lovebird (Crimson/Blush facing right, beaks kissing cleanly) -->
      <g transform="translate(-96, 48)">
        <path d="M -112 72 L -36 10 L -16 78 Z" fill="${C.plumMid}"/>
        <path d="M -46 88 C -46 -48, 82 -48, 82 28 C 82 72, 42 88, -46 88 Z" fill="${C.crimson}"/>
        <circle cx="38" cy="-42" r="54" fill="${C.crimson}"/>
        <path d="M -16 32 C 8 2, 54 12, 56 62 C 26 76, -8 66, -16 32 Z" fill="${C.blush}"/>
        <polygon points="84,-52 114,-38 84,-24" fill="${C.gold}"/>
        <circle cx="52" cy="-48" r="9" fill="${C.plum}"/>
      </g>
      <!-- Right Lovebird (Blush/Coral facing left) -->
      <g transform="translate(96, 48) scale(-1, 1)">
        <path d="M -112 72 L -36 10 L -16 78 Z" fill="${C.plumMid}"/>
        <path d="M -46 88 C -46 -48, 82 -48, 82 28 C 82 72, 42 88, -46 88 Z" fill="${C.coral}"/>
        <circle cx="38" cy="-42" r="54" fill="${C.coral}"/>
        <path d="M -16 32 C 8 2, 54 12, 56 62 C 26 76, -8 66, -16 32 Z" fill="${C.blush}"/>
        <polygon points="84,-52 114,-38 84,-24" fill="${C.gold}"/>
        <circle cx="52" cy="-48" r="9" fill="${C.plum}"/>
      </g>
      <!-- Floating Love Heart Above Beaks -->
      ${flatHeart(0, -148, 62, C.crimson, C.gold)}
      ${flatStar(-165, -145, 28, C.gold)}
      ${flatStar(165, -145, 28, C.gold)}
    </g>

    <!-- ITEM 4 (Bottom-Left: 560, 1460): Luxury Ceramic Scented Candle Jar -->
    <g id="item_04_scented_candle_jar" transform="translate(560, 1475)">
      <circle cx="0" cy="-15" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Warm Flame & Glow -->
      <circle cx="0" cy="-168" r="68" fill="${C.gold}" opacity="0.28"/>
      <path d="M 0 -238 C -32 -182, -34 -138, 0 -114 C 34 -138, 32 -182, 0 -238 Z" fill="${C.coral}"/>
      <path d="M 0 -202 C -18 -166, -18 -138, 0 -122 C 18 -138, 18 -166, 0 -202 Z" fill="${C.gold}"/>
      <rect x="-4" y="-122" width="8" height="28" fill="${C.plum}"/>
      <!-- Candle Jar Body (Split Crimson / Coral) -->
      <rect x="-148" y="-92" width="296" height="295" rx="34" fill="${C.crimson}"/>
      <path d="M 0 -92 L 114 -92 Q 148 -92 148 -58 L 148 169 Q 148 203 114 203 L 0 203 Z" fill="${C.coral}"/>
      <!-- Gold Rim Lid Edge -->
      <rect x="-162" y="-102" width="324" height="32" rx="16" fill="${C.gold}"/>
      <!-- Cream Label & Heart -->
      <rect x="-98" y="-16" width="196" height="148" rx="16" fill="${C.cream}"/>
      ${flatHeart(0, 56, 56, C.plum, C.crimson)}
      ${flatLeaf(162, 185, 118, 32, 34, C.sage, C.sageLight)}
    </g>

    <!-- ITEM 5 (Bottom-Center: 1500, 1460): Striped Romantic Hot Air Balloon -->
    <g id="item_05_hot_air_balloon_heart" transform="translate(1500, 1470)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Basket Ropes -->
      <line x1="-42" y1="88" x2="-32" y2="148" stroke="${C.plum}" stroke-width="8"/>
      <line x1="42" y1="88" x2="32" y2="148" stroke="${C.plum}" stroke-width="8"/>
      <!-- Wicker Basket -->
      <rect x="-48" y="145" width="96" height="68" rx="14" fill="${C.plum}"/>
      <rect x="-56" y="138" width="112" height="20" rx="10" fill="${C.gold}"/>
      <!-- Balloon Envelope -->
      <path d="M 0 -225 C -132 -225, -172 -118, -142 -28 C -115 48, -68 78, -48 96 L 48 96 C 68 78, 115 48, 142 -28 C 172 -118, 132 -225, 0 -225 Z" fill="${C.crimson}"/>
      <!-- Striped Geometric Center Panels -->
      <path d="M 0 -225 C -68 -225, -92 -118, -76 -28 C -62 48, -36 78, -24 96 L 24 96 C 36 78, 62 48, 76 -28 C 92 -118, 68 -225, 0 -225 Z" fill="${C.blush}"/>
      <path d="M 0 -225 C 24 -225, 36 -118, 28 -28 C 22 48, 12 78, 8 96 L -8 96 C -12 78, -22 48, -28 -28 C -36 -118, -24 -225, 0 -225 Z" fill="${C.gold}"/>
      <!-- Center Split Heart Medallion on Balloon -->
      <circle cx="0" cy="-72" r="54" fill="${C.cream}"/>
      ${flatHeart(0, -68, 38, C.crimson, C.coral)}
      ${flatStar(-185, -145, 28, C.gold)}
      ${flatStar(185, -115, 24, C.crimson)}
    </g>

    <!-- ITEM 6 (Bottom-Right: 2440, 1460): Overlapping Vintage Date-Night Tickets -->
    <g id="item_06_cinema_tickets_pair" transform="translate(2440, 1470)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Back Tilted Plum Ticket -->
      <g transform="translate(-18, -22) rotate(-14)">
        <rect x="-175" y="-88" width="350" height="176" rx="18" fill="${C.plum}"/>
        <circle cx="-175" cy="0" r="28" fill="${C.cream}"/>
        <circle cx="175" cy="0" r="28" fill="${C.cream}"/>
        <rect x="-142" y="-62" width="284" height="124" rx="10" fill="none" stroke="${C.gold}" stroke-width="8"/>
      </g>
      <!-- Front Tilted Gold & Crimson Ticket -->
      <g transform="translate(22, 24) rotate(8)">
        <rect x="-175" y="-88" width="350" height="176" rx="18" fill="${C.gold}"/>
        <path d="M 65 -88 L 157 -88 Q 175 -88 175 -70 L 175 70 Q 175 88 157 88 L 65 88 Z" fill="${C.coral}"/>
        <circle cx="-175" cy="0" r="28" fill="${C.cream}"/>
        <circle cx="175" cy="0" r="28" fill="${C.cream}"/>
        <line x1="65" y1="-72" x2="65" y2="72" stroke="${C.cream}" stroke-width="8" stroke-dasharray="14 14"/>
        ${flatHeart(-55, 4, 54, C.crimson, C.plum)}
        ${flatStar(112, 0, 24, C.cream)}
      </g>
      ${flatStar(-185, -145, 28, C.gold)}
      ${flatStar(195, -135, 24, C.crimson)}
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S135: DARK PLUM EVENING ROMANCE COPY-SPACE BANNER (PAIRS WITH S122 CREAM!)
// ============================================================================
function buildS135() {
  const body = `
  <g id="valentine_geometric_flat_evening_romance_copy_space_banner">
    <!-- Deep Editorial Plum Evening Canvas (55%+ Clean Copy Space on Left!) -->
    <rect x="0" y="0" width="${W}" height="${H}" fill="${C.plum}"/>

    <!-- Left Clean Copy-Space Subtle Architectural Corner Ticks & Stars -->
    <g id="left_copy_space_accents">
      <!-- Top-Left Gold Geometric L-Corner -->
      <rect x="115" y="115" width="165" height="14" fill="${C.gold}"/>
      <rect x="115" y="115" width="14" height="165" fill="${C.gold}"/>
      <!-- Bottom-Left Gold Geometric L-Corner -->
      <rect x="115" y="1871" width="165" height="14" fill="${C.gold}"/>
      <rect x="115" y="1720" width="14" height="165" fill="${C.gold}"/>
      <!-- Delicate Floating Evening Sparkles -->
      ${flatStar(225, 425, 34, C.gold)}
      ${flatStar(1545, 265, 42, C.gold)}
      ${flatStar(1485, 1745, 38, C.blush)}
      <circle cx="345" cy="1715" r="14" fill="${C.blush}"/>
      <circle cx="1365" cy="185" r="12" fill="${C.coral}"/>
    </g>

    <!-- Right Asymmetric Bauhaus Evening Romance Column (x: 1760..3000) -->
    <g id="right_evening_romance_grid">
      <!-- Top-Right Coral Tile with Glowing Gold Crescent Moon & Stars -->
      <rect x="2380" y="0" width="620" height="660" fill="${C.coral}"/>
      <circle cx="2690" cy="330" r="185" fill="${C.gold}"/>
      <circle cx="2758" cy="285" r="165" fill="${C.coral}"/>
      ${flatStar(2795, 265, 46, C.cream)}
      ${flatStar(2535, 155, 32, C.cream)}

      <!-- Top-Mid Cream Arch Tile with Split Heart -->
      <rect x="1760" y="0" width="620" height="660" fill="${C.plumMid}"/>
      <path d="M 1835 660 L 1835 345 A 235 235 0 0 1 2305 345 L 2305 660 Z" fill="${C.cream}"/>
      ${flatHeart(2070, 395, 138, C.crimson, C.coral)}
      <circle cx="2070" cy="185" r="24" fill="${C.gold}"/>

      <!-- Mid-Right Crimson Hero Tile with Bauhaus Rose & Leaves -->
      <rect x="1760" y="660" width="620" height="680" fill="${C.crimson}"/>
      ${flatLeaf(1965, 1145, 245, 62, -45, C.sage, C.sageLight)}
      ${flatLeaf(2175, 1145, 245, 62, 45, C.sage, C.sageLight)}
      ${flatRose(2070, 965, 148, C.plum, C.blush, C.gold)}

      <!-- Mid-Far-Right Blush Tile with Clinking Wine Glasses Silhouette -->
      <rect x="2380" y="660" width="620" height="680" fill="${C.blush}"/>
      <circle cx="2690" cy="1000" r="215" fill="${C.cream}"/>
      <!-- Stylized Geometric Flat Candle Flame & Heart -->
      ${flatHeart(2690, 995, 132, C.plum, C.crimson)}
      ${flatStar(2515, 785, 36, C.gold)}
      ${flatStar(2865, 1215, 36, C.gold)}

      <!-- Bottom-Mid Gold Tile with Botanical Tulips -->
      <rect x="1760" y="1340" width="620" height="660" fill="${C.gold}"/>
      <path d="M 1760 2000 A 310 310 0 0 1 2380 2000 Z" fill="${C.plumMid}"/>
      ${flatLeaf(1985, 1825, 245, 60, -35, C.sage, C.sageLight)}
      ${flatLeaf(2155, 1825, 245, 60, 35, C.sage, C.sageLight)}
      ${flatTulip(2070, 1735, 175, 0, C.crimson, C.coral, C.cream)}

      <!-- Bottom-Right CreamDark Tile with Geometric Split Heart -->
      <rect x="2380" y="1340" width="620" height="660" fill="${C.creamDark}"/>
      <path d="M 2380 1340 A 620 620 0 0 1 3000 1960 L 3000 1340 Z" fill="${C.crimson}"/>
      ${flatHeart(2655, 1715, 145, C.plum, C.plumMid)}
      ${flatStar(2865, 1475, 48, C.gold)}
    </g>

    <!-- Crisp Vertical Gold Hairline Separating Copy Space & Editorial Grid -->
    <rect x="1748" y="0" width="12" height="${H}" fill="${C.gold}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// ASSET MANIFEST & GATE 1 AUTOMATED AUDIT + PUPPETEER VISUAL QC RENDERER
// ============================================================================
const ASSETS = [
  { id: 'S131', file: 'S131_valentine_geometric_flat_candlelight_wine_dinner_hero_vector.svg', build: buildS131 },
  { id: 'S132', file: 'S132_valentine_geometric_flat_velvet_ring_box_perfume_hero_vector.svg', build: buildS132 },
  { id: 'S133', file: 'S133_valentine_geometric_flat_botanical_heart_wreath_hero_vector.svg', build: buildS133 },
  { id: 'S134', file: 'S134_valentine_geometric_flat_date_night_keepsakes_pack_set_vector.svg', build: buildS134 },
  { id: 'S135', file: 'S135_valentine_geometric_flat_evening_romance_copy_space_banner_vector.svg', build: buildS135 },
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
