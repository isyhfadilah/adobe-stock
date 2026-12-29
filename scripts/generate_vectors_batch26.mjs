import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_26');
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

// Geometric Flat Botanical Leaf pointing up from (0,0)
function flatLeaf(x, y, len, wid, rotDeg, fillLeft = C.sage, fillRight = C.sageLight) {
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg})">
    <path d="M 0 0 C ${(-wid).toFixed(1)} ${(-len * 0.3).toFixed(1)}, ${(-wid * 0.9).toFixed(1)} ${(-len * 0.78).toFixed(1)}, 0 ${(-len).toFixed(1)} Z" fill="${fillLeft}"/>
    <path d="M 0 0 C ${(wid).toFixed(1)} ${(-len * 0.3).toFixed(1)}, ${(wid * 0.9).toFixed(1)} ${(-len * 0.78).toFixed(1)}, 0 ${(-len).toFixed(1)} Z" fill="${fillRight}"/>
  </g>`;
}

// Geometric Flat French Macaron centered at (cx, cy), width w, height h
function flatMacaron(cx, cy, w, h, shellTop, shellBot, filling = C.cream, rotDeg = 0) {
  const rx = w / 2;
  const ry = h * 0.34;
  const fillH = h * 0.22;
  const footH = h * 0.12;
  return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rotDeg})">
    <!-- Bottom Shell -->
    <path d="M ${(-rx).toFixed(1)} ${(fillH / 2 + footH).toFixed(1)} L ${(rx).toFixed(1)} ${(fillH / 2 + footH).toFixed(1)} C ${(rx).toFixed(1)} ${(fillH / 2 + footH + ry * 1.1).toFixed(1)}, ${(-rx).toFixed(1)} ${(fillH / 2 + footH + ry * 1.1).toFixed(1)}, ${(-rx).toFixed(1)} ${(fillH / 2 + footH).toFixed(1)} Z" fill="${shellBot}"/>
    <!-- Bottom Foot Collar -->
    <rect x="${(-rx * 0.96).toFixed(1)}" y="${(fillH / 2).toFixed(1)}" width="${(w * 0.96).toFixed(1)}" height="${footH.toFixed(1)}" rx="${(footH / 2).toFixed(1)}" fill="${shellBot}" opacity="0.82"/>
    <!-- Center Ganache Filling -->
    <rect x="${(-rx * 0.92).toFixed(1)}" y="${(-fillH / 2).toFixed(1)}" width="${(w * 0.92).toFixed(1)}" height="${fillH.toFixed(1)}" rx="${(fillH / 2).toFixed(1)}" fill="${filling}"/>
    <!-- Top Foot Collar -->
    <rect x="${(-rx * 0.96).toFixed(1)}" y="${(-fillH / 2 - footH).toFixed(1)}" width="${(w * 0.96).toFixed(1)}" height="${footH.toFixed(1)}" rx="${(footH / 2).toFixed(1)}" fill="${shellTop}" opacity="0.82"/>
    <!-- Top Dome Shell -->
    <path d="M ${(-rx).toFixed(1)} ${(-fillH / 2 - footH).toFixed(1)} C ${(-rx).toFixed(1)} ${(-fillH / 2 - footH - ry * 1.25).toFixed(1)}, ${(rx).toFixed(1)} ${(-fillH / 2 - footH - ry * 1.25).toFixed(1)}, ${(rx).toFixed(1)} ${(-fillH / 2 - footH).toFixed(1)} Z" fill="${shellTop}"/>
    <!-- Crisp Geometric Flat Highlight Arc on Left Dome -->
    <path d="M ${(-rx * 0.65).toFixed(1)} ${(-fillH / 2 - footH - ry * 0.3).toFixed(1)} A ${(rx * 0.55).toFixed(1)} ${(ry * 0.72).toFixed(1)} 0 0 1 ${(-rx * 0.12).toFixed(1)} ${(-fillH / 2 - footH - ry * 0.78).toFixed(1)}" fill="none" stroke="${C.cream}" stroke-width="${(h * 0.065).toFixed(1)}" stroke-linecap="round" opacity="0.65"/>
  </g>`;
}

// Geometric Flat Chocolate-Dipped Strawberry centered at (cx, cy), scale s
function flatStrawberry(cx, cy, s, rotDeg = 0, dipColor = C.plum, drizzleColor = C.gold) {
  return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rotDeg}) scale(${(s / 100).toFixed(3)})">
    <!-- Stem -->
    <rect x="-5" y="-122" width="10" height="32" rx="5" fill="${C.sage}"/>
    <!-- Berry Body (Split-Tone Left Crimson / Right Coral) -->
    <path d="M 0 -86 C -58 -86, -82 -36, -66 26 C -52 78, -16 112, 0 124 Z" fill="${C.crimson}"/>
    <path d="M 0 -86 C 58 -86, 82 -36, 66 26 C 52 78, 16 112, 0 124 Z" fill="${C.coral}"/>
    <!-- Seeds on Upper Undipped Section -->
    <circle cx="-34" cy="-42" r="5" fill="${C.gold}"/>
    <circle cx="28" cy="-48" r="5" fill="${C.gold}"/>
    <circle cx="-12" cy="-26" r="5" fill="${C.gold}"/>
    <!-- Glossy Geometric Chocolate Dip (Diagonal Wave Cut) -->
    <path d="M -69 8 C -36 -18, 22 -34, 71 -22 C 74 4, 68 28, 60 44 C 44 84, 14 114, 0 124 C -16 112, -52 78, -66 26 C -68 18, -69 12, -69 8 Z" fill="${dipColor}"/>
    <!-- Crisp Geometric Diagonal Drizzle Stripes -->
    <path d="M -52 24 L 54 0" stroke="${drizzleColor}" stroke-width="8" stroke-linecap="round"/>
    <path d="M -42 54 L 46 32" stroke="${drizzleColor}" stroke-width="8" stroke-linecap="round"/>
    <path d="M -26 84 L 30 68" stroke="${drizzleColor}" stroke-width="8" stroke-linecap="round"/>
    <!-- Calyx Leaves Crown -->
    <path d="M 0 -86 C -26 -108, -64 -98, -74 -72 C -46 -64, -22 -72, 0 -86 Z" fill="${C.sage}"/>
    <path d="M 0 -86 C 26 -108, 64 -98, 74 -72 C 46 -64, 22 -72, 0 -86 Z" fill="${C.sageLight}"/>
    <path d="M 0 -86 C -24 -76, -34 -52, -24 -36 C -10 -48, -4 -66, 0 -86 Z" fill="${C.sageLight}"/>
    <path d="M 0 -86 C 24 -76, 34 -52, 24 -36 C 10 -48, 4 -66, 0 -86 Z" fill="${C.sage}"/>
  </g>`;
}

// ============================================================================
// S126: OPEN HEART-SHAPED ARTISAN CHOCOLATE GIFT BOX HERO (TRANSPARENT)
// ============================================================================
function buildS126() {
  // Praline helper
  const roundTruffle = (x, y, r, bodyCol, stripeCol) => `
    <g transform="translate(${x},${y})">
      <circle cx="0" cy="0" r="${r + 12}" fill="${C.creamDark}"/>
      <circle cx="0" cy="0" r="${r}" fill="${bodyCol}"/>
      <path d="M ${-r * 0.78} ${-r * 0.35} L ${r * 0.78} ${-r * 0.35}" stroke="${stripeCol}" stroke-width="9" stroke-linecap="round"/>
      <path d="M ${-r * 0.88} 0 L ${r * 0.88} 0" stroke="${stripeCol}" stroke-width="9" stroke-linecap="round"/>
      <path d="M ${-r * 0.78} ${r * 0.35} L ${r * 0.78} ${r * 0.35}" stroke="${stripeCol}" stroke-width="9" stroke-linecap="round"/>
    </g>`;

  const squareGanache = (x, y, s, bodyCol, topCol) => `
    <g transform="translate(${x},${y})">
      <rect x="${-s / 2 - 10}" y="${-s / 2 - 10}" width="${s + 20}" height="${s + 20}" rx="20" fill="${C.cream}"/>
      <rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="16" fill="${bodyCol}"/>
      <polygon points="0,${-s * 0.32} ${s * 0.32},0 0,${s * 0.32} ${-s * 0.32},0" fill="${topCol}"/>
    </g>`;

  const heartBonbon = (x, y, s, c1, c2) => `
    <g transform="translate(${x},${y})">
      <circle cx="0" cy="4" r="${s * 0.92}" fill="${C.creamDark}"/>
      ${flatHeart(0, 6, s * 0.78, c1, c2)}
    </g>`;

  const body = `
  <g id="valentine_geometric_flat_heart_chocolate_box_hero">
    <!-- Subtle Geometric Ground Shadow Ellipse -->
    <ellipse cx="1500" cy="1765" rx="790" ry="72" fill="${C.creamDark}"/>

    <!-- Back Tilted Heart Lid (Top-Left Behind Open Box) -->
    <g id="tilted_heart_box_lid" transform="translate(1070, 765) rotate(-24)">
      <!-- Lid Rim Depth -->
      <g transform="translate(-26, 22)">
        ${flatHeart(0, 0, 560, C.plum, C.plum)}
      </g>
      <!-- Lid Top Face (Split Crimson & Coral) -->
      ${flatHeart(0, 0, 560, C.crimson, C.coral)}
      <!-- Inner Gold Geometric Heart Border -->
      ${flatHeart(0, 0, 470, C.gold, C.gold)}
      ${flatHeart(0, 0, 446, C.crimson, C.coral)}
      <!-- Diagonal Geometric Satin Ribbon Across Lid -->
      <rect x="-320" y="-42" width="640" height="84" fill="${C.blush}"/>
      <rect x="-320" y="-12" width="640" height="24" fill="${C.gold}"/>
      <!-- Sculpted Bauhaus Satin Bow on Lid -->
      <g transform="translate(0, -10)">
        <path d="M 0 0 C -90 -115, -245 -95, -210 10 C -185 88, -65 55, 0 0 Z" fill="${C.gold}"/>
        <path d="M 0 0 C 90 -115, 245 -95, 210 10 C 185 88, 65 55, 0 0 Z" fill="${C.cream}"/>
        <polygon points="-25,18 -130,175 -55,195 10,35" fill="${C.gold}"/>
        <polygon points="25,18 130,175 55,195 -10,35" fill="${C.creamDark}"/>
        <circle cx="0" cy="0" r="46" fill="${C.plum}"/>
        <circle cx="0" cy="0" r="24" fill="${C.gold}"/>
      </g>
    </g>

    <!-- Main Open Heart-Shaped Chocolate Box Base (Centered Right-Center) -->
    <g id="open_heart_chocolate_box" transform="translate(1660, 1085)">
      <!-- Deep Box Extrusion Wall (3D Geometric Flat Depth) -->
      <g transform="translate(0, 72)">
        ${flatHeart(0, 0, 760, C.plum, C.plumMid)}
      </g>
      <!-- Outer Crimson/Coral Rim -->
      ${flatHeart(0, 0, 760, C.crimson, C.coral)}
      <!-- Gold Inner Trim Frame -->
      ${flatHeart(0, 0, 695, C.gold, C.gold)}
      <!-- Deep Plum Velvet Interior Cavity -->
      ${flatHeart(0, 0, 662, C.plum, C.plum)}
      <!-- Subtle Interior Geometric Divider Lines (100% Inside Cavity) -->
      <line x1="-405" y1="-10" x2="405" y2="-10" stroke="${C.plumMid}" stroke-width="10"/>
      <line x1="0" y1="-138" x2="0" y2="510" stroke="${C.plumMid}" stroke-width="10"/>

      <!-- 7 Artisanal Geometric Flat Praline Chocolates -->
      <!-- Top-Left Lobe -->
      ${roundTruffle(-225, -185, 86, C.coral, C.cream)}
      <!-- Top-Right Lobe -->
      ${heartBonbon(225, -185, 102, C.blush, C.crimson)}
      <!-- Middle-Left -->
      ${squareGanache(-270, 65, 142, C.plumMid, C.gold)}
      <!-- Center Hero Bonbon -->
      ${heartBonbon(0, 25, 106, C.gold, C.cream)}
      <!-- Middle-Right -->
      ${roundTruffle(270, 65, 86, C.crimson, C.gold)}
      <!-- Lower-Left -->
      ${roundTruffle(-125, 295, 78, C.blush, C.plum)}
      <!-- Lower-Right -->
      ${squareGanache(125, 295, 130, C.coral, C.cream)}
    </g>

    <!-- Botanical Accents & Floating Geometric Sparkles -->
    <g id="floating_accents_s126">
      ${flatLeaf(675, 1510, 225, 58, -58, C.sage, C.sageLight)}
      ${flatLeaf(755, 1625, 175, 46, -82, C.sageLight, C.sage)}
      ${flatHeart(720, 1185, 62, C.blush, C.crimson, -18)}
      ${flatHeart(2385, 615, 76, C.crimson, C.coral, 16)}
      ${flatStar(1635, 265, 56, C.gold)}
      ${flatStar(2435, 960, 44, C.gold)}
      ${flatStar(590, 565, 42, C.gold)}
      <circle cx="2295" cy="445" r="18" fill="${C.blush}"/>
      <circle cx="715" cy="395" r="16" fill="${C.crimson}"/>
      <circle cx="2420" cy="1445" r="20" fill="${C.sage}"/>
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S127: PARISIAN MACARON & DIPPED STRAWBERRY TOWER HERO (TRANSPARENT)
// ============================================================================
function buildS127() {
  const body = `
  <g id="valentine_geometric_flat_macaron_strawberry_tower_hero">
    <!-- Subtle Ground Shadow -->
    <ellipse cx="1500" cy="1795" rx="680" ry="54" fill="${C.creamDark}"/>

    <!-- Geometric Flat Parisian Patisserie Cake Stand -->
    <g id="patisserie_cake_stand">
      <!-- Flared Pedestal Foot -->
      <path d="M 1165 1785 C 1195 1665, 1335 1625, 1500 1625 C 1665 1625, 1805 1665, 1835 1785 Z" fill="${C.plum}"/>
      <path d="M 1500 1625 C 1665 1625, 1805 1665, 1835 1785 L 1500 1785 Z" fill="${C.plumMid}"/>
      <!-- Pedestal Stem & Gold Ring Collar -->
      <rect x="1435" y="1435" width="130" height="205" fill="${C.plum}"/>
      <rect x="1500" y="1435" width="65" height="205" fill="${C.plumMid}"/>
      <rect x="1395" y="1510" width="210" height="42" rx="21" fill="${C.gold}"/>
      <!-- Wide Platter Plate -->
      <path d="M 865 1410 L 2135 1410 C 2095 1468, 1985 1495, 1500 1495 C 1015 1495, 905 1468, 865 1410 Z" fill="${C.creamDark}"/>
      <rect x="835" y="1370" width="1330" height="46" rx="23" fill="${C.cream}"/>
      <rect x="835" y="1398" width="1330" height="16" rx="8" fill="${C.gold}"/>
    </g>

    <!-- Background Sage Botanical Leaves Peeking Behind Tower -->
    <g id="tower_botanical_leaves">
      ${flatLeaf(1035, 1370, 295, 72, -48, C.sage, C.sageLight)}
      ${flatLeaf(1965, 1370, 295, 72, 48, C.sage, C.sageLight)}
      ${flatLeaf(1155, 1085, 235, 58, -38, C.sageLight, C.sage)}
      ${flatLeaf(1845, 1085, 235, 58, 38, C.sageLight, C.sage)}
    </g>

    <!-- Symmetrical 4-Tier Geometric French Macaron Pyramid Tower -->
    <g id="macaron_pyramid_tower">
      <!-- Tier 1 (Base Row — 3 Wide Macarons) -->
      ${flatMacaron(1135, 1285, 345, 165, C.blush, C.blush, C.cream, 0)}
      ${flatMacaron(1500, 1285, 345, 165, C.crimson, C.crimson, C.gold, 0)}
      ${flatMacaron(1865, 1285, 345, 165, C.coral, C.coral, C.cream, 0)}

      <!-- Tier 2 (2 Macarons) -->
      ${flatMacaron(1315, 1118, 335, 162, C.gold, C.gold, C.plum, 0)}
      ${flatMacaron(1685, 1118, 335, 162, C.blush, C.blush, C.crimson, 0)}

      <!-- Tier 3 (1 Hero Center Macaron) -->
      ${flatMacaron(1500, 952, 335, 162, C.crimson, C.crimson, C.cream, 0)}

      <!-- Tier 4 (Top Tilted Mini Macaron) -->
      ${flatMacaron(1500, 795, 275, 140, C.blush, C.coral, C.gold, -4)}
    </g>

    <!-- Crown Chocolate-Dipped Strawberry at Apex -->
    ${flatStrawberry(1500, 565, 142, 6, C.plum, C.gold)}

    <!-- Flanking Chocolate-Dipped Strawberries on Platter -->
    ${flatStrawberry(955, 1235, 128, -22, C.plum, C.blush)}
    ${flatStrawberry(2045, 1235, 128, 22, C.plum, C.gold)}

    <!-- Floating Geometric Hearts & Sparkles -->
    <g id="tower_sparkles">
      ${flatStar(1500, 265, 58, C.gold)}
      ${flatStar(1055, 565, 48, C.gold)}
      ${flatStar(1945, 565, 48, C.gold)}
      ${flatHeart(1165, 765, 68, C.crimson, C.blush, -14)}
      ${flatHeart(1835, 765, 68, C.coral, C.crimson, 14)}
      <circle cx="1275" cy="405" r="18" fill="${C.blush}"/>
      <circle cx="1725" cy="405" r="18" fill="${C.crimson}"/>
      <circle cx="915" cy="885" r="16" fill="${C.gold}"/>
      <circle cx="2085" cy="885" r="16" fill="${C.gold}"/>
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S128: VALENTINE LATTE ART CUP & GEOMETRIC CROISSANT HERO (TRANSPARENT)
// ============================================================================
function buildS128() {
  const body = `
  <g id="valentine_geometric_flat_latte_art_cup_croissant_hero">
    <!-- Subtle Geometric Ground Shadow -->
    <ellipse cx="1500" cy="1715" rx="870" ry="62" fill="${C.creamDark}"/>

    <!-- Sculpted Rising Geometric Steam Ribbons & Floating Hearts -->
    <g id="latte_steam_ribbons">
      <path d="M 1505 875 C 1435 745, 1595 655, 1525 515 C 1495 455, 1545 385, 1585 335" fill="none" stroke="${C.blush}" stroke-width="26" stroke-linecap="round"/>
      <path d="M 1675 845 C 1625 725, 1765 655, 1715 535" fill="none" stroke="${C.gold}" stroke-width="22" stroke-linecap="round"/>
      <path d="M 1345 845 C 1295 735, 1415 645, 1365 535" fill="none" stroke="${C.creamDark}" stroke-width="22" stroke-linecap="round"/>
      ${flatHeart(1595, 295, 74, C.crimson, C.coral, 12)}
      ${flatHeart(1335, 445, 54, C.blush, C.crimson, -16)}
      ${flatHeart(1795, 455, 48, C.gold, C.coral, 18)}
      ${flatStar(1215, 615, 46, C.gold)}
      ${flatStar(1925, 625, 50, C.gold)}
      <circle cx="1445" cy="365" r="16" fill="${C.blush}"/>
      <circle cx="1765" cy="335" r="14" fill="${C.crimson}"/>
    </g>

    <!-- Ceramic Coffee Saucer & Gold Spoon (Right-Center) -->
    <g id="latte_saucer_and_cup" transform="translate(1585, 1265)">
      <!-- Wide Geometric Saucer -->
      <path d="M -540 315 L 540 315 C 485 395, 345 435, 0 435 C -345 435, -485 395, -540 315 Z" fill="${C.plum}"/>
      <rect x="-565" y="275" width="1130" height="48" rx="24" fill="${C.creamDark}"/>
      <rect x="-565" y="302" width="1130" height="16" rx="8" fill="${C.gold}"/>

      <!-- Gold Espresso Spoon Resting on Right Saucer Edge -->
      <g transform="translate(385, 245) rotate(-14)">
        <rect x="-145" y="-12" width="245" height="24" rx="12" fill="${C.gold}"/>
        <ellipse cx="125" cy="0" rx="68" ry="30" fill="${C.gold}"/>
        <ellipse cx="125" cy="0" rx="46" ry="16" fill="${C.cream}"/>
      </g>

      <!-- Ceramic Cup Handle (Right Semicircle Ring) -->
      <path d="M 355 -145 C 535 -145, 535 125, 325 145" fill="none" stroke="${C.gold}" stroke-width="56" stroke-linecap="round"/>

      <!-- Ceramic Cup Body (Split-Tone Crimson Left / Coral Right) -->
      <path d="M -395 -245 L 0 -245 L 0 295 C -235 295, -395 145, -395 -245 Z" fill="${C.crimson}"/>
      <path d="M 0 -245 L 395 -245 C 395 145, 235 295, 0 295 Z" fill="${C.coral}"/>
      <!-- Bauhaus Geometric Band Decoration on Cup (Flush with Tapered Contour) -->
      <path d="M -376 -45 L 376 -45 L 340 45 L -340 45 Z" fill="${C.blush}"/>
      ${flatHeart(0, 4, 62, C.plum, C.plumMid)}

      <!-- Cup Top Rim & Espresso Crema with Heart Latte Art -->
      <ellipse cx="0" cy="-245" rx="395" ry="105" fill="${C.cream}"/>
      <ellipse cx="0" cy="-245" rx="355" ry="82" fill="${C.plum}"/>
      <!-- Espresso Crema Ring -->
      <ellipse cx="0" cy="-245" rx="325" ry="68" fill="${C.plumMid}"/>
      <!-- Crisp Flat Heart Latte Art (Squashed perspective to sit flat on coffee surface!) -->
      <g transform="translate(0, -245) scale(1.75, 0.56)">
        ${flatHeart(0, 6, 95, C.cream, C.creamDark)}
        ${flatHeart(0, 6, 48, C.blush, C.blush)}
      </g>
    </g>

    <!-- Artisanal Geometric Flat French Croissant (Front-Left Foreground) -->
    <g id="geometric_flat_croissant" transform="translate(975, 1515) rotate(-8)">
      <!-- Croissant Left Horn -->
      <path d="M -295 85 C -335 -35, -245 -135, -135 -115 C -145 -15, -185 65, -295 85 Z" fill="${C.coral}"/>
      <!-- Croissant Right Horn -->
      <path d="M 295 85 C 335 -35, 245 -135, 135 -115 C 145 -15, 185 65, 295 85 Z" fill="${C.coral}"/>
      <!-- Mid-Left Flaky Layer -->
      <path d="M -215 95 C -235 -65, -155 -175, -55 -165 C -75 -35, -105 75, -215 95 Z" fill="${C.gold}"/>
      <!-- Mid-Right Flaky Layer -->
      <path d="M 215 95 C 235 -65, 155 -175, 55 -165 C 75 -35, 105 75, 215 95 Z" fill="${C.gold}"/>
      <!-- Center Hero Flaky Crown -->
      <path d="M -115 105 C -125 -95, -55 -205, 0 -205 C 55 -205, 125 -95, 115 105 C 45 125, -45 125, -115 105 Z" fill="${C.creamDark}"/>
      <path d="M 0 -205 C 55 -205, 125 -95, 115 105 C 45 125, 0 120, 0 120 Z" fill="${C.gold}"/>
      <!-- Geometric Split Highlight Arc -->
      <path d="M -45 -125 C -25 -165, 25 -165, 45 -125" fill="none" stroke="${C.cream}" stroke-width="14" stroke-linecap="round"/>
    </g>

    <!-- Flanking Mini Macaron & Botanical Leaves -->
    ${flatLeaf(625, 1655, 215, 54, -55, C.sage, C.sageLight)}
    ${flatMacaron(2235, 1615, 235, 118, C.blush, C.crimson, C.cream, 6)}
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S129: SET OF 6 GEOMETRIC FLAT VALENTINE PATISSERIE & SWEET TREATS (3x2)
// ============================================================================
function buildS129() {
  const body = `
  <g id="valentine_geometric_flat_sweet_treats_pack_set">
    <!-- ITEM 1 (Top-Left: 560, 540): Chocolate-Dipped Strawberry -->
    <g id="treat_01_dipped_strawberry" transform="translate(560, 560)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      ${flatStrawberry(0, 15, 195, -8, C.plum, C.gold)}
      ${flatStar(-185, -155, 36, C.gold)}
      ${flatStar(185, 125, 30, C.crimson)}
      <circle cx="175" cy="-135" r="14" fill="${C.blush}"/>
    </g>

    <!-- ITEM 2 (Top-Center: 1500, 540): Stacked French Macarons -->
    <g id="treat_02_macaron_stack" transform="translate(1500, 540)">
      <circle cx="0" cy="10" r="245" fill="${C.cream}" opacity="0.85"/>
      ${flatMacaron(0, 160, 320, 145, C.crimson, C.crimson, C.cream, 0)}
      ${flatMacaron(12, 22, 300, 138, C.blush, C.blush, C.plum, 4)}
      ${flatMacaron(-8, -112, 275, 132, C.gold, C.gold, C.cream, -5)}
      ${flatHeart(0, -238, 56, C.crimson, C.coral)}
      ${flatStar(205, -155, 34, C.gold)}
      ${flatStar(-205, 85, 28, C.sage)}
    </g>

    <!-- ITEM 3 (Top-Right: 2440, 540): Frosted Heart Cupcake -->
    <g id="treat_03_heart_cupcake" transform="translate(2440, 555)">
      <circle cx="0" cy="-15" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Fluted Cupcake Wrapper (Trapezoid + Vertical Ribs) -->
      <polygon points="-165,35 165,35 122,225 -122,225" fill="${C.plum}"/>
      <polygon points="-110,35 -68,35 -52,225 -82,225" fill="${C.plumMid}"/>
      <polygon points="-22,35 22,35 18,225 -18,225" fill="${C.plumMid}"/>
      <polygon points="68,35 110,35 82,225 52,225" fill="${C.plumMid}"/>
      <!-- Geometric Swirled Frosting Tiers -->
      <rect x="-195" y="-42" width="390" height="84" rx="42" fill="${C.blush}"/>
      <rect x="-148" y="-114" width="296" height="78" rx="39" fill="${C.creamDark}"/>
      <path d="M -92 -108 C -92 -192, 92 -192, 92 -108 Z" fill="${C.blush}"/>
      <!-- Gold Sprinkles -->
      <rect x="-118" y="-12" width="28" height="10" rx="5" transform="rotate(-24 -104 -7)" fill="${C.gold}"/>
      <rect x="82" y="-16" width="28" height="10" rx="5" transform="rotate(28 96 -11)" fill="${C.gold}"/>
      <rect x="-14" y="-82" width="28" height="10" rx="5" transform="rotate(-12 0 -77)" fill="${C.crimson}"/>
      <!-- Heart Topper -->
      ${flatHeart(0, -215, 74, C.crimson, C.coral)}
    </g>

    <!-- ITEM 4 (Bottom-Left: 560, 1460): Artisanal Layered Berry Cake Slice -->
    <g id="treat_04_berry_cake_slice" transform="translate(560, 1480)">
      <circle cx="0" cy="-20" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Cake Slice Front Wedge -->
      <rect x="-215" y="-75" width="430" height="245" rx="18" fill="${C.creamDark}"/>
      <!-- Berry Jam & Cream Layers -->
      <rect x="-215" y="-8" width="430" height="36" fill="${C.crimson}"/>
      <rect x="-215" y="74" width="430" height="36" fill="${C.blush}"/>
      <!-- Top Perspective Crust & Plum Chocolate Glaze -->
      <polygon points="-215,-75 215,-75 145,-168 -175,-168" fill="${C.plum}"/>
      <!-- Geometric Chocolate Drips -->
      <path d="M -215 -75 L 215 -75 L 215 -38 C 185 -38, 175 -65, 145 -65 C 115 -65, 105 -22, 75 -22 C 45 -22, 35 -60, 0 -60 C -35 -60, -45 -28, -75 -28 C -105 -28, -115 -62, -145 -62 C -175 -62, -185 -35, -215 -35 Z" fill="${C.plum}"/>
      <!-- Whipped Cream Rosette & Heart Strawberry Garnish -->
      <circle cx="-18" cy="-148" r="46" fill="${C.cream}"/>
      ${flatLeaf(52, -135, 95, 28, 38, C.sage, C.sageLight)}
      ${flatHeart(-18, -198, 66, C.crimson, C.coral, -10)}
    </g>

    <!-- ITEM 5 (Bottom-Center: 1500, 1460): Wrapped Patisserie Gift Box -->
    <g id="treat_05_gift_box_bow" transform="translate(1500, 1475)">
      <circle cx="0" cy="-15" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Box Body (Split Crimson & Coral with Seamless Bottom Edge) -->
      <rect x="-175" y="-65" width="350" height="285" rx="16" fill="${C.crimson}"/>
      <path d="M 0 -65 L 159 -65 Q 175 -65 175 -49 L 175 204 Q 175 220 159 220 L 0 220 Z" fill="${C.coral}"/>
      <!-- Vertical Gold Ribbon -->
      <rect x="-32" y="-65" width="64" height="285" fill="${C.gold}"/>
      <!-- Overhanging Plum Lid -->
      <rect x="-202" y="-142" width="404" height="84" rx="16" fill="${C.plum}"/>
      <rect x="-32" y="-142" width="64" height="84" fill="${C.gold}"/>
      <!-- Sculpted Bauhaus Bow on Top -->
      <path d="M 0 -142 C -65 -265, -205 -245, -165 -142 Z" fill="${C.gold}"/>
      <path d="M 0 -142 C 65 -265, 205 -245, 165 -142 Z" fill="${C.blush}"/>
      <circle cx="0" cy="-146" r="34" fill="${C.crimson}"/>
      ${flatStar(-215, -205, 32, C.gold)}
      ${flatStar(215, -185, 28, C.crimson)}
    </g>

    <!-- ITEM 6 (Bottom-Right: 2440, 1460): Clinking Rose Champagne Coupes -->
    <g id="treat_06_champagne_coupes" transform="translate(2440, 1475)">
      <circle cx="0" cy="-15" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Left Tilted Coupe Glass -->
      <g transform="translate(-86, 15) rotate(-12)">
        <path d="M -98 -125 L 98 -125 C 98 -18, 52 24, 0 24 C -52 24, -98 -18, -98 -125 Z" fill="${C.creamDark}"/>
        <path d="M -86 -95 L 86 -95 C 84 -24, 44 12, 0 12 C -44 12, -84 -24, -86 -95 Z" fill="${C.blush}"/>
        <rect x="-102" y="-132" width="204" height="14" rx="7" fill="${C.gold}"/>
        <rect x="-10" y="22" width="20" height="162" fill="${C.plum}"/>
        <rect x="-68" y="176" width="136" height="22" rx="11" fill="${C.plum}"/>
      </g>
      <!-- Right Tilted Coupe Glass -->
      <g transform="translate(86, 15) rotate(12)">
        <path d="M -98 -125 L 98 -125 C 98 -18, 52 24, 0 24 C -52 24, -98 -18, -98 -125 Z" fill="${C.creamDark}"/>
        <path d="M -86 -95 L 86 -95 C 84 -24, 44 12, 0 12 C -44 12, -84 -24, -86 -95 Z" fill="${C.crimson}"/>
        <rect x="-102" y="-132" width="204" height="14" rx="7" fill="${C.gold}"/>
        <rect x="-10" y="22" width="20" height="162" fill="${C.plum}"/>
        <rect x="-68" y="176" width="136" height="22" rx="11" fill="${C.plum}"/>
      </g>
      <!-- Rising Celebration Bubbles & Heart -->
      ${flatHeart(0, -195, 58, C.crimson, C.coral)}
      ${flatStar(-72, -215, 28, C.gold)}
      ${flatStar(74, -205, 26, C.gold)}
      <circle cx="0" cy="-115" r="14" fill="${C.gold}"/>
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S130: ARTISANAL 2-TIER VALENTINE BERRY & GANACHE LAYER CAKE HERO (TRANSPARENT)
// ============================================================================
function buildS130() {
  const body = `
  <g id="valentine_geometric_flat_berry_layer_cake_stand_hero">
    <!-- Subtle Ground Shadow -->
    <ellipse cx="1500" cy="1795" rx="720" ry="52" fill="${C.creamDark}"/>

    <!-- Sculpted Pedestal Cake Stand -->
    <g id="cake_stand_s130">
      <path d="M 1185 1785 C 1215 1665, 1345 1625, 1500 1625 C 1655 1625, 1785 1665, 1815 1785 Z" fill="${C.plum}"/>
      <path d="M 1500 1625 C 1655 1625, 1785 1665, 1815 1785 L 1500 1785 Z" fill="${C.plumMid}"/>
      <rect x="1445" y="1465" width="110" height="175" fill="${C.plum}"/>
      <rect x="1415" y="1525" width="170" height="36" rx="18" fill="${C.gold}"/>
      <rect x="855" y="1425" width="1290" height="48" rx="24" fill="${C.creamDark}"/>
      <rect x="855" y="1425" width="1290" height="18" rx="9" fill="${C.gold}"/>
    </g>

    <!-- Background Botanical Leaves Framing Cake -->
    ${flatLeaf(975, 1385, 285, 68, -48, C.sage, C.sageLight)}
    ${flatLeaf(2025, 1385, 285, 68, 48, C.sage, C.sageLight)}

    <!-- BOTTOM CAKE TIER (Blush / Crimson with Berry Filling & Plum Ganache Drip) -->
    <g id="cake_bottom_tier">
      <rect x="1015" y="1065" width="970" height="360" rx="28" fill="${C.blush}"/>
      <path d="M 1500 1065 L 1957 1065 Q 1985 1065 1985 1093 L 1985 1397 Q 1985 1425 1957 1425 L 1500 1425 Z" fill="${C.coral}"/>
      <!-- Center Cream & Gold Ribbon Trim -->
      <rect x="1015" y="1245" width="970" height="46" fill="${C.cream}"/>
      <rect x="1015" y="1395" width="970" height="30" rx="10" fill="${C.gold}"/>
      <!-- Glossy Plum Chocolate Ganache Drips on Bottom Tier -->
      <path d="M 1015 1065 L 1985 1065 L 1985 1135 C 1935 1135, 1915 1185, 1875 1185 C 1835 1185, 1815 1115, 1765 1115 C 1715 1115, 1695 1205, 1645 1205 C 1595 1205, 1575 1125, 1500 1125 C 1425 1125, 1405 1195, 1355 1195 C 1305 1195, 1285 1115, 1235 1115 C 1185 1115, 1165 1185, 1125 1185 C 1085 1185, 1065 1135, 1015 1135 Z" fill="${C.plum}"/>
      <!-- Mini Hearts Along Bottom Tier Front -->
      ${flatHeart(1215, 1335, 42, C.crimson, C.cream)}
      ${flatHeart(1500, 1335, 48, C.plum, C.gold)}
      ${flatHeart(1785, 1335, 42, C.crimson, C.cream)}
    </g>

    <!-- TOP CAKE TIER (Warm Cream Sponge with Crimson Ganache Drip) -->
    <g id="cake_top_tier">
      <rect x="1175" y="755" width="650" height="310" rx="26" fill="${C.cream}"/>
      <path d="M 1500 755 L 1799 755 Q 1825 755 1825 781 L 1825 1039 Q 1825 1065 1799 1065 L 1500 1065 Z" fill="${C.creamDark}"/>
      <!-- Crimson Berry Glaze Drip on Top Tier -->
      <path d="M 1175 755 L 1825 755 L 1825 815 C 1785 815, 1765 865, 1725 865 C 1685 865, 1665 805, 1615 805 C 1565 805, 1545 885, 1500 885 C 1455 885, 1435 805, 1385 805 C 1335 805, 1315 865, 1275 865 C 1235 865, 1215 815, 1175 815 Z" fill="${C.crimson}"/>
      <!-- Gold Pearl Trim Base -->
      <rect x="1175" y="1038" width="650" height="27" rx="10" fill="${C.gold}"/>
    </g>

    <!-- Crown Garnish: Dipped Strawberries, Macarons & Gold Heart Cake Topper -->
    <g id="cake_topper_garnish">
      <!-- Gold Heart Topper Stem & Split Heart -->
      <rect x="1490" y="455" width="20" height="305" rx="10" fill="${C.gold}"/>
      <circle cx="1500" cy="445" r="118" fill="${C.gold}"/>
      <circle cx="1500" cy="445" r="96" fill="${C.plum}"/>
      ${flatHeart(1500, 452, 76, C.crimson, C.blush)}

      <!-- Flanking Chocolate-Dipped Strawberries on Top Tier -->
      ${flatStrawberry(1315, 675, 108, -18, C.plum, C.gold)}
      ${flatStrawberry(1685, 675, 108, 18, C.plum, C.blush)}

      <!-- Mini Macarons Resting on Lower Tier Ledge -->
      ${flatMacaron(1105, 1018, 165, 84, C.gold, C.coral, C.cream, -6)}
      ${flatMacaron(1895, 1018, 165, 84, C.blush, C.crimson, C.cream, 6)}
    </g>

    <!-- Floating Sparkles & Hearts -->
    ${flatStar(1500, 225, 56, C.gold)}
    ${flatStar(1055, 545, 48, C.gold)}
    ${flatStar(1945, 545, 48, C.gold)}
    ${flatHeart(935, 845, 62, C.crimson, C.blush, -14)}
    ${flatHeart(2065, 845, 62, C.coral, C.crimson, 14)}
    <circle cx="1215" cy="365" r="16" fill="${C.blush}"/>
    <circle cx="1785" cy="365" r="16" fill="${C.crimson}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// ASSET MANIFEST & GATE 1 AUTOMATED AUDIT + PUPPETEER VISUAL QC RENDERER
// ============================================================================
const ASSETS = [
  { id: 'S126', file: 'S126_valentine_geometric_flat_heart_chocolate_box_hero_vector.svg', build: buildS126 },
  { id: 'S127', file: 'S127_valentine_geometric_flat_macaron_strawberry_tower_hero_vector.svg', build: buildS127 },
  { id: 'S128', file: 'S128_valentine_geometric_flat_latte_art_cup_croissant_hero_vector.svg', build: buildS128 },
  { id: 'S129', file: 'S129_valentine_geometric_flat_sweet_treats_pack_set_vector.svg', build: buildS129 },
  { id: 'S130', file: 'S130_valentine_geometric_flat_berry_layer_cake_stand_hero_vector.svg', build: buildS130 },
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
