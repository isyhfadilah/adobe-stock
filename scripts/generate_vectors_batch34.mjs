import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_34');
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
// (100% Isolated Pure Editable Assets — 0 Patterns — 0 Text Tags!)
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

// ============================================================================
// S166: 3-TIER FLORAL WEDDING CAKE WITH GOLD HEART TOPPER HERO
// ============================================================================
function buildS166() {
  const body = `
  <g id="valentine_geometric_flat_three_tier_wedding_cake_roses_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1795" rx="715" ry="48" fill="${C.creamDark}"/>

    <!-- Tall Gold & Plum Pedestal Cake Stand -->
    <g id="wedding_cake_stand">
      <path d="M 1215 1785 C 1245 1685, 1365 1655, 1500 1655 C 1635 1655, 1755 1685, 1785 1785 Z" fill="${C.gold}"/>
      <path d="M 1500 1655 C 1635 1655, 1755 1685, 1785 1785 L 1500 1785 Z" fill="${C.coral}"/>
      <rect x="1455" y="1515" width="90" height="155" fill="${C.gold}"/>
      <rect x="1415" y="1565" width="170" height="32" rx="16" fill="${C.plum}"/>
      <rect x="935" y="1485" width="1130" height="44" rx="22" fill="${C.plum}"/>
      <rect x="935" y="1485" width="1130" height="16" rx="8" fill="${C.gold}"/>
    </g>

    <!-- TIER 1 (Bottom Wide Cream Tier with Blush Garland) -->
    <g id="wedding_tier_1">
      <rect x="1045" y="1195" width="910" height="290" rx="24" fill="${C.cream}"/>
      <path d="M 1500 1195 L 1931 1195 Q 1955 1195 1955 1219 L 1955 1461 Q 1955 1485 1931 1485 L 1500 1485 Z" fill="${C.creamDark}"/>
      <!-- Scalloped Gold Swag Garland -->
      <path d="M 1045 1265 Q 1160 1355 1272 1265 Q 1385 1355 1500 1265 Q 1615 1355 1728 1265 Q 1840 1355 1955 1265" fill="none" stroke="${C.gold}" stroke-width="14" stroke-linecap="round"/>
      <rect x="1045" y="1455" width="910" height="30" rx="12" fill="${C.blush}"/>
    </g>

    <!-- TIER 2 (Middle Blush Tier with Gold Trim) -->
    <g id="wedding_tier_2">
      <rect x="1165" y="925" width="670" height="270" rx="22" fill="${C.blush}"/>
      <path d="M 1500 925 L 1813 925 Q 1835 925 1835 947 L 1835 1173 Q 1835 1195 1813 1195 L 1500 1195 Z" fill="${C.coral}"/>
      <rect x="1165" y="1168" width="670" height="27" rx="10" fill="${C.gold}"/>
      <circle cx="1315" cy="1055" r="14" fill="${C.cream}"/>
      <circle cx="1500" cy="1055" r="14" fill="${C.gold}"/>
      <circle cx="1685" cy="1055" r="14" fill="${C.cream}"/>
    </g>

    <!-- TIER 3 (Top Cream Tier) -->
    <g id="wedding_tier_3">
      <rect x="1285" y="685" width="430" height="240" rx="20" fill="${C.cream}"/>
      <path d="M 1500 685 L 1695 685 Q 1715 685 1715 705 L 1715 905 Q 1715 925 1695 925 L 1500 925 Z" fill="${C.creamDark}"/>
      <rect x="1285" y="898" width="430" height="27" rx="10" fill="${C.gold}"/>
    </g>

    <!-- Cascading Botanical Roses & Sage Leaves Across Cake Tiers -->
    <g id="wedding_cake_florals">
      <!-- Top Tier Floral Cluster -->
      ${flatLeaf(1325, 705, 145, 36, -54, C.sage, C.sageLight)}
      ${flatLeaf(1675, 705, 145, 36, 54, C.sage, C.sageLight)}
      ${flatRose(1365, 695, 58, C.crimson, C.blush, C.gold)}
      ${flatRose(1635, 695, 58, C.coral, C.blush, C.gold)}
      <!-- Middle Tier Cascading Cluster (Left) -->
      ${flatLeaf(1155, 1185, 165, 42, -52, C.sage, C.sageLight)}
      ${flatLeaf(1265, 1215, 145, 36, 48, C.sageLight, C.sage)}
      ${flatRose(1195, 1185, 76, C.crimson, C.blush, C.gold)}
      ${flatRose(1305, 1215, 54, C.coral, C.blush, C.gold)}
      <!-- Bottom Tier Right Accent Cluster -->
      ${flatLeaf(1865, 1465, 165, 42, 48, C.sage, C.sageLight)}
      ${flatRose(1825, 1445, 72, C.crimson, C.blush, C.gold)}
    </g>

    <!-- Sculpted Gold Ring & Split Heart Cake Topper -->
    <g id="wedding_cake_topper" transform="translate(1500, 465)">
      <rect x="-10" y="115" width="20" height="115" fill="${C.gold}"/>
      <circle cx="0" cy="0" r="132" fill="none" stroke="${C.gold}" stroke-width="24"/>
      ${flatHeart(0, 8, 96, C.crimson, C.blush)}
    </g>

    <!-- Floating Sparkles -->
    ${flatStar(1500, 225, 54, C.gold)}
    ${flatStar(1055, 545, 46, C.gold)}
    ${flatStar(1945, 545, 46, C.gold)}
    <circle cx="1145" cy="845" r="16" fill="${C.blush}"/>
    <circle cx="1855" cy="845" r="16" fill="${C.crimson}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S167: FLORAL WEDDING CEREMONY ARCHWAY COPY-SPACE FRAME HERO (INVITATIONS)
// ============================================================================
function buildS167() {
  const body = `
  <g id="valentine_geometric_flat_floral_wedding_ceremony_arch_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1785" rx="845" ry="48" fill="${C.creamDark}"/>

    <!-- Double Gold Architectural Ceremony Arch Frame (100% Open Copy-Space Center!) -->
    <path d="M 925 1745 L 925 895 A 575 575 0 0 1 2075 895 L 2075 1745" fill="none" stroke="${C.gold}" stroke-width="34" stroke-linecap="round"/>
    <path d="M 985 1745 L 985 895 A 515 515 0 0 1 2015 895 L 2015 1745" fill="none" stroke="${C.plum}" stroke-width="14" stroke-linecap="round"/>

    <!-- Draped Blush Silk Ceremony Curtains Tied to Pillars -->
    <path d="M 925 895 C 925 665, 1085 455, 1275 375 C 1155 625, 1065 895, 965 1185 L 1055 1745 L 875 1745 Z" fill="${C.blush}" opacity="0.88"/>
    <path d="M 2075 895 C 2075 665, 1915 455, 1725 375 C 1845 625, 1935 895, 2035 1185 L 1945 1745 L 2125 1745 Z" fill="${C.blush}" opacity="0.88"/>
    <!-- Gold Tieback Ribbons -->
    <rect x="895" y="1165" width="96" height="28" rx="14" fill="${C.gold}"/>
    <rect x="2009" y="1165" width="96" height="28" rx="14" fill="${C.gold}"/>

    <!-- Left & Right Plum Pedestal Plinths -->
    <rect x="825" y="1685" width="245" height="72" rx="18" fill="${C.plum}"/>
    <rect x="1930" y="1685" width="245" height="72" rx="18" fill="${C.plum}"/>

    <!-- Lush Crown Floral Arrangement at Arch Apex -->
    <g id="arch_crown_florals">
      ${flatLeaf(1365, 345, 245, 58, -68, C.sage, C.sageLight)}
      ${flatLeaf(1635, 345, 245, 58, 68, C.sage, C.sageLight)}
      ${flatLeaf(1435, 325, 215, 52, -32, C.sageLight, C.sage)}
      ${flatLeaf(1565, 325, 215, 52, 32, C.sageLight, C.sage)}
      ${flatTulip(1265, 385, 128, -48, C.crimson, C.coral, C.blush)}
      ${flatTulip(1735, 385, 128, 48, C.crimson, C.coral, C.blush)}
      ${flatRose(1365, 345, 76, C.coral, C.blush, C.gold)}
      ${flatRose(1635, 345, 76, C.coral, C.blush, C.gold)}
      ${flatRose(1500, 315, 96, C.crimson, C.blush, C.gold)}
    </g>

    <!-- Bottom Plinth Botanical Accents -->
    <g id="arch_base_florals">
      ${flatLeaf(865, 1685, 235, 56, -34, C.sage, C.sageLight)}
      ${flatRose(895, 1665, 78, C.crimson, C.blush, C.gold)}
      ${flatLeaf(2135, 1685, 235, 56, 34, C.sage, C.sageLight)}
      ${flatRose(2105, 1665, 78, C.crimson, C.blush, C.gold)}
    </g>

    <!-- Hanging Minimalist Gold Heart Medallion at Top Interior -->
    <line x1="1500" y1="395" x2="1500" y2="515" stroke="${C.gold}" stroke-width="10"/>
    ${flatHeart(1500, 545, 62, C.crimson, C.coral)}

    <!-- Outer Sparkles -->
    ${flatStar(795, 645, 48, C.gold)}
    ${flatStar(2205, 645, 48, C.gold)}
    <circle cx="765" cy="965" r="16" fill="${C.blush}"/>
    <circle cx="2235" cy="965" r="16" fill="${C.crimson}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S168: VINTAGE WEDDING CONVERTIBLE CAR WITH HEART CANS & BALLOONS HERO
// ============================================================================
function buildS168() {
  const wheel = (cx, cy, r) => `
    <g transform="translate(${cx},${cy})">
      <circle cx="0" cy="0" r="${r}" fill="${C.plum}"/>
      <circle cx="0" cy="0" r="${(r * 0.65).toFixed(1)}" fill="${C.cream}"/>
      <circle cx="0" cy="0" r="${(r * 0.4).toFixed(1)}" fill="${C.gold}"/>
      <circle cx="0" cy="0" r="${(r * 0.16).toFixed(1)}" fill="${C.plum}"/>
    </g>`;

  const body = `
  <g id="valentine_geometric_flat_vintage_wedding_convertible_car_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1765" rx="985" ry="48" fill="${C.creamDark}"/>

    <!-- Trailing Heart Balloons Tied to Rear Trunk -->
    <g id="wedding_car_balloons">
      <path d="M 945 1245 C 835 1025, 815 845, 835 665" fill="none" stroke="${C.plumMid}" stroke-width="8"/>
      <path d="M 945 1245 C 915 1025, 975 865, 1025 715" fill="none" stroke="${C.plumMid}" stroke-width="8"/>
      ${flatHeart(835, 605, 118, C.crimson, C.blush, -10)}
      ${flatHeart(1025, 665, 96, C.gold, C.coral, 12)}
    </g>

    <!-- Trailing Celebratory Tin Cans Behind Rear Bumper -->
    <g id="wedding_tin_cans">
      <path d="M 865 1555 C 765 1615, 685 1675, 585 1695" fill="none" stroke="${C.gold}" stroke-width="10"/>
      <path d="M 865 1555 C 785 1645, 735 1705, 685 1725" fill="none" stroke="${C.crimson}" stroke-width="10"/>
      <rect x="525" y="1655" width="76" height="58" rx="12" transform="rotate(-18 563 1684)" fill="${C.gold}"/>
      <rect x="645" y="1685" width="76" height="58" rx="12" transform="rotate(14 683 1714)" fill="${C.plum}"/>
      <rect x="755" y="1635" width="72" height="54" rx="12" transform="rotate(-12 791 1662)" fill="${C.crimson}"/>
    </g>

    <!-- VINTAGE OPEN-TOP WEDDING CONVERTIBLE BODY -->
    <g id="vintage_convertible_car">
      <!-- Rear Trunk Bouquet of Roses & Sage Leaves -->
      ${flatLeaf(985, 1245, 195, 48, -32, C.sage, C.sageLight)}
      ${flatLeaf(1065, 1245, 185, 44, 24, C.sageLight, C.sage)}
      ${flatRose(995, 1185, 68, C.crimson, C.blush, C.gold)}
      ${flatRose(1095, 1205, 58, C.coral, C.blush, C.gold)}

      <!-- Plush Plum Leather Interior Seat & Angled Windshield -->
      <path d="M 1185 1275 L 1225 1115 C 1235 1085, 1345 1085, 1355 1115 L 1385 1275 Z" fill="${C.plum}"/>
      <polygon points="1645,1275 1555,1045 1595,1045 1705,1275" fill="${C.gold}"/>
      <!-- Steering Wheel -->
      <line x1="1585" y1="1275" x2="1525" y2="1175" stroke="${C.plum}" stroke-width="18" stroke-linecap="round"/>

      <!-- Sleek Roadster Body (Split Blush Rear / Coral Front) -->
      <path d="M 885 1285 L 2225 1285 C 2285 1285, 2325 1335, 2325 1415 L 2325 1565 C 2325 1595, 2295 1615, 2265 1615 L 915 1615 C 875 1615, 855 1585, 855 1545 L 855 1345 C 855 1305, 865 1285, 885 1285 Z" fill="${C.blush}"/>
      <path d="M 1595 1285 L 2225 1285 C 2285 1285, 2325 1335, 2325 1415 L 2325 1565 C 2325 1595, 2295 1615, 2265 1615 L 1595 1615 Z" fill="${C.coral}"/>

      <!-- Gold Side Chrome Spear & Heart Door Crest -->
      <rect x="855" y="1395" width="1470" height="28" rx="14" fill="${C.gold}"/>
      <circle cx="1595" cy="1445" r="96" fill="${C.cream}"/>
      ${flatHeart(1595, 1452, 62, C.crimson, C.plum)}

      <!-- Chrome Bumpers & Round Headlight -->
      <rect x="805" y="1535" width="115" height="44" rx="22" fill="${C.gold}"/>
      <rect x="2245" y="1535" width="125" height="44" rx="22" fill="${C.gold}"/>
      <path d="M 2315 1335 C 2375 1335, 2375 1425, 2315 1425 Z" fill="${C.gold}"/>

      <!-- Wheel Arches & Whitewall Tires -->
      <circle cx="1165" cy="1595" r="185" fill="${C.cream}"/>
      <circle cx="2015" cy="1595" r="185" fill="${C.cream}"/>
      ${wheel(1165, 1595, 155)}
      ${wheel(2015, 1595, 155)}
    </g>

    <!-- Floating Sparkles -->
    ${flatStar(1595, 765, 52, C.gold)}
    ${flatStar(2185, 925, 46, C.gold)}
    <circle cx="1365" cy="645" r="18" fill="${C.blush}"/>
    <circle cx="1985" cy="785" r="16" fill="${C.crimson}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S169: SET OF 6 EVERGREEN WEDDING & STATIONERY ICONS (3x2 MEDALLIONS)
// ============================================================================
function buildS169() {
  const body = `
  <g id="valentine_geometric_flat_wedding_stationery_pack_set">
    <!-- ITEM 1 (Top-Left: 560, 540): Interlocking Gold Wedding Rings -->
    <g id="wed_01_interlocking_rings" transform="translate(560, 555)">
      <circle cx="0" cy="-15" r="245" fill="${C.cream}" opacity="0.85"/>
      <circle cx="-62" cy="25" r="98" fill="none" stroke="${C.gold}" stroke-width="28"/>
      <circle cx="62" cy="25" r="98" fill="none" stroke="${C.coral}" stroke-width="28"/>
      <!-- Solitaire Diamond on Left Ring -->
      <polygon points="-62,-135 -18,-92 -62,-58 -106,-92" fill="${C.blush}"/>
      <polygon points="-62,-135 -18,-92 -62,-58" fill="${C.creamDark}"/>
      ${flatStar(-62, -165, 32, C.gold)}
      ${flatHeart(62, -115, 42, C.crimson, C.blush, 14)}
    </g>

    <!-- ITEM 2 (Top-Center: 1500, 540): Hand-Tied Bridal Bouquet -->
    <g id="wed_02_bridal_bouquet" transform="translate(1500, 555)">
      <circle cx="0" cy="-15" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Botanical Leaves -->
      ${flatLeaf(-72, -15, 165, 42, -48, C.sage, C.sageLight)}
      ${flatLeaf(72, -15, 165, 42, 48, C.sage, C.sageLight)}
      ${flatLeaf(0, -35, 175, 44, 0, C.sageLight, C.sage)}
      <!-- Stems & Satin Wrap -->
      <polygon points="-48,25 48,25 28,185 -28,185" fill="${C.sage}"/>
      <rect x="-42" y="65" width="84" height="44" rx="14" fill="${C.plum}"/>
      <circle cx="0" cy="87" r="16" fill="${C.gold}"/>
      <!-- Cluster of Roses -->
      ${flatRose(-65, -45, 58, C.crimson, C.blush, C.gold)}
      ${flatRose(65, -45, 58, C.coral, C.blush, C.gold)}
      ${flatRose(0, -105, 66, C.crimson, C.blush, C.gold)}
    </g>

    <!-- ITEM 3 (Top-Right: 2440, 540): Save-the-Date Heart Calendar -->
    <g id="wed_03_save_date_calendar" transform="translate(2440, 555)">
      <circle cx="0" cy="-15" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Calendar Binding Rings -->
      <rect x="-92" y="-168" width="24" height="58" rx="12" fill="${C.gold}"/>
      <rect x="68" y="-168" width="24" height="58" rx="12" fill="${C.gold}"/>
      <!-- Calendar Card -->
      <rect x="-158" y="-138" width="316" height="295" rx="28" fill="${C.creamDark}"/>
      <path d="M -158 -110 Q -158 -138 -130 -138 L 130 -138 Q 158 -138 158 -110 L 158 -48 L -158 -48 Z" fill="${C.plum}"/>
      <!-- Heart Marked Date -->
      ${flatHeart(0, 55, 86, C.crimson, C.coral)}
    </g>

    <!-- ITEM 4 (Bottom-Left: 560, 1460): Wax-Sealed Wedding Invitation -->
    <g id="wed_04_wax_sealed_invite" transform="translate(560, 1470)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <rect x="-148" y="-165" width="296" height="330" rx="22" fill="${C.plum}"/>
      <rect x="-126" y="-142" width="252" height="284" rx="14" fill="${C.cream}"/>
      <rect x="-82" y="-92" width="164" height="18" rx="9" fill="${C.plum}"/>
      <rect x="-62" y="-54" width="124" height="14" rx="7" fill="${C.blush}"/>
      <rect x="-82" y="-22" width="164" height="14" rx="7" fill="${C.creamDark}"/>
      <!-- Gold Wax Seal at Bottom -->
      <circle cx="0" cy="72" r="46" fill="${C.gold}"/>
      ${flatHeart(0, 76, 30, C.crimson, C.plum)}
    </g>

    <!-- ITEM 5 (Bottom-Center: 1500, 1460): Popping Champagne Bottle -->
    <g id="wed_05_champagne_bottle" transform="translate(1500, 1470)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <g transform="translate(-15, 22) rotate(32)">
        <path d="M -68 25 C -68 -45, -28 -68, -24 -125 L -24 -195 L 24 -195 L 24 -125 C 28 -68, 68 -45, 68 25 L 68 155 Q 68 175 48 175 L -48 175 Q -68 175 -68 155 Z" fill="${C.plum}"/>
        <rect x="-26" y="-202" width="52" height="62" rx="8" fill="${C.gold}"/>
        <rect x="-54" y="15" width="108" height="96" rx="12" fill="${C.cream}"/>
        ${flatHeart(0, 65, 36, C.crimson, C.coral)}
      </g>
      <!-- Celebration Sparkles Bursting from Neck -->
      ${flatHeart(115, -135, 48, C.crimson, C.gold, 14)}
      ${flatStar(165, -75, 28, C.gold)}
      ${flatStar(45, -165, 24, C.blush)}
    </g>

    <!-- ITEM 6 (Bottom-Right: 2440, 1460): Ringing Gold Wedding Bells -->
    <g id="wed_06_wedding_bells" transform="translate(2440, 1470)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Left Tilted Bell -->
      <g transform="translate(-58, 25) rotate(-22)">
        <circle cx="0" cy="88" r="26" fill="${C.plum}"/>
        <path d="M -78 75 L 78 75 C 68 15, 58 -55, 0 -55 C -58 -55, -68 15, -78 75 Z" fill="${C.gold}"/>
        <rect x="-86" y="65" width="172" height="22" rx="11" fill="${C.coral}"/>
      </g>
      <!-- Right Tilted Bell -->
      <g transform="translate(58, 25) rotate(22)">
        <circle cx="0" cy="88" r="26" fill="${C.plum}"/>
        <path d="M -78 75 L 78 75 C 68 15, 58 -55, 0 -55 C -58 -55, -68 15, -78 75 Z" fill="${C.coral}"/>
        <rect x="-86" y="65" width="172" height="22" rx="11" fill="${C.gold}"/>
      </g>
      <!-- Crimson Bow Tying Bells at Top -->
      <path d="M 0 -75 C -58 -145, -142 -115, -108 -55 C -78 -25, -28 -55, 0 -75 Z" fill="${C.crimson}"/>
      <path d="M 0 -75 C 58 -145, 142 -115, 108 -55 C 78 -25, 28 -55, 0 -75 Z" fill="${C.blush}"/>
      <circle cx="0" cy="-72" r="26" fill="${C.plum}"/>
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S170: TRIO OF 9:16 VERTICAL STORY / DIGITAL INVITATION COPY-SPACE CARDS
// ============================================================================
function buildS170() {
  const body = `
  <g id="valentine_geometric_flat_vertical_story_card_templates_trio">
    <!-- CARD 1 (Left: 560, 1000): Warm Cream Architectural Arch Story Card -->
    <g id="story_card_01_cream_arch" transform="translate(560, 1000)">
      <rect x="-395" y="-735" width="790" height="1470" rx="44" fill="${C.cream}"/>
      <rect x="-395" y="-735" width="790" height="1470" rx="44" fill="none" stroke="${C.creamDark}" stroke-width="14"/>
      <!-- Inner Plum & Gold Arch Frame (60%+ Open Copy Space!) -->
      <path d="M -325 655 L -325 -265 A 325 325 0 0 1 325 -265 L 325 655 Z" fill="none" stroke="${C.plum}" stroke-width="18"/>
      <path d="M -295 625 L -295 -265 A 295 295 0 0 1 295 -265 L 295 625 Z" fill="none" stroke="${C.gold}" stroke-width="8"/>
      <!-- Top Rose & Heart Crown -->
      ${flatLeaf(-95, -565, 145, 36, -58, C.sage, C.sageLight)}
      ${flatLeaf(95, -565, 145, 36, 58, C.sage, C.sageLight)}
      <circle cx="0" cy="-585" r="68" fill="${C.plum}"/>
      ${flatHeart(0, -580, 44, C.crimson, C.blush)}
      <!-- Bottom Subtle Floral Corners -->
      ${flatRose(-275, 605, 58, C.crimson, C.blush, C.gold)}
      ${flatRose(275, 605, 58, C.coral, C.blush, C.gold)}
      ${flatStar(0, 565, 32, C.gold)}
    </g>

    <!-- CARD 2 (Center: 1500, 1000): Deep Plum Evening Romance Story Card -->
    <g id="story_card_02_plum_evening" transform="translate(1500, 1000)">
      <rect x="-395" y="-735" width="790" height="1470" rx="44" fill="${C.plum}"/>
      <!-- Crisp Gold Rectangular Double Border (60%+ Open Copy Space!) -->
      <rect x="-335" y="-675" width="670" height="1350" rx="28" fill="none" stroke="${C.gold}" stroke-width="12"/>
      <!-- Top Crescent Moon & Stars Header -->
      <circle cx="0" cy="-485" r="88" fill="${C.gold}"/>
      <circle cx="38" cy="-512" r="78" fill="${C.plum}"/>
      ${flatStar(95, -505, 28, C.cream)}
      ${flatStar(-135, -475, 26, C.blush)}
      <!-- Bottom Geometric Semicircle & Split Heart Footer -->
      <path d="M -225 675 A 225 225 0 0 1 225 675 Z" fill="${C.plumMid}"/>
      ${flatHeart(0, 575, 64, C.crimson, C.coral)}
      ${flatStar(-245, 565, 28, C.gold)}
      ${flatStar(245, 565, 28, C.gold)}
    </g>

    <!-- CARD 3 (Right: 2440, 1000): Blush Botanical Story Card -->
    <g id="story_card_03_blush_botanical" transform="translate(2440, 1000)">
      <rect x="-395" y="-735" width="790" height="1470" rx="44" fill="${C.blush}"/>
      <!-- Inner Warm Cream Rounded Pill Copy-Space Window -->
      <rect x="-325" y="-615" width="650" height="1145" rx="325" fill="${C.cream}"/>
      <rect x="-295" y="-585" width="590" height="1085" rx="295" fill="none" stroke="${C.gold}" stroke-width="8"/>
      <!-- Top Sparkle & Heart -->
      ${flatHeart(0, -645, 62, C.crimson, C.coral)}
      ${flatStar(-165, -625, 28, C.gold)}
      ${flatStar(165, -625, 28, C.gold)}
      <!-- Bottom Botanical Bouquet Anchor -->
      ${flatLeaf(-115, 595, 195, 48, -48, C.sage, C.sageLight)}
      ${flatLeaf(115, 595, 195, 48, 48, C.sage, C.sageLight)}
      ${flatTulip(-135, 575, 96, -28, C.crimson, C.coral, C.cream)}
      ${flatTulip(135, 575, 96, 28, C.crimson, C.coral, C.cream)}
      ${flatRose(0, 585, 76, C.crimson, C.blush, C.gold)}
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// ASSET MANIFEST & GATE 1 AUTOMATED AUDIT + PUPPETEER VISUAL QC RENDERER
// ============================================================================
const ASSETS = [
  { id: 'S166', file: 'S166_valentine_geometric_flat_three_tier_wedding_cake_roses_hero_vector.svg', build: buildS166 },
  { id: 'S167', file: 'S167_valentine_geometric_flat_floral_wedding_ceremony_arch_hero_vector.svg', build: buildS167 },
  { id: 'S168', file: 'S168_valentine_geometric_flat_vintage_wedding_convertible_car_hero_vector.svg', build: buildS168 },
  { id: 'S169', file: 'S169_valentine_geometric_flat_wedding_stationery_pack_set_vector.svg', build: buildS169 },
  { id: 'S170', file: 'S170_valentine_geometric_flat_vertical_story_card_templates_trio_vector.svg', build: buildS170 },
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
