import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_32');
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
// S156: VINTAGE CLAWFOOT ROSE BUBBLE BATH & CANDLES HERO (SPA / STAYCATION)
// ============================================================================
function buildS156() {
  const body = `
  <g id="valentine_geometric_flat_clawfoot_rose_bubble_bath_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1765" rx="955" ry="52" fill="${C.creamDark}"/>

    <!-- Background Botanical Plant Leaves & Warm Steam Aura -->
    ${flatLeaf(775, 1345, 345, 82, -38, C.sage, C.sageLight)}
    ${flatLeaf(2225, 1345, 345, 82, 38, C.sage, C.sageLight)}

    <!-- Vintage Brass Gooseneck Faucet (Left of Tub) -->
    <g id="vintage_brass_faucet" transform="translate(865, 1045)">
      <path d="M 0 115 L 0 -185 C 0 -285, 155 -285, 155 -185 L 155 -115" fill="none" stroke="${C.gold}" stroke-width="34" stroke-linecap="round"/>
      <rect x="-42" y="85" width="84" height="32" rx="16" fill="${C.plum}"/>
      <rect x="122" y="-128" width="66" height="24" rx="12" fill="${C.coral}"/>
      <!-- Hot/Cold Cross Handle -->
      <rect x="-65" y="-42" width="130" height="20" rx="10" fill="${C.coral}"/>
      <circle cx="0" cy="-32" r="22" fill="${C.plum}"/>
    </g>

    <!-- Billowing Geometric Foam Bubbles & Floating Rose Petals -->
    <g id="bath_bubbles_and_roses">
      <circle cx="1065" cy="1085" r="145" fill="${C.cream}"/>
      <circle cx="1275" cy="1015" r="175" fill="${C.creamDark}"/>
      <circle cx="1515" cy="995" r="195" fill="${C.cream}"/>
      <circle cx="1765" cy="1025" r="165" fill="${C.creamDark}"/>
      <circle cx="1965" cy="1095" r="135" fill="${C.cream}"/>
      <!-- Floating Bauhaus Roses & Petals Resting on Foam -->
      ${flatRose(1245, 985, 76, C.crimson, C.blush, C.gold)}
      ${flatRose(1695, 965, 84, C.coral, C.blush, C.gold)}
      ${flatRose(1485, 1045, 62, C.crimson, C.blush, C.gold)}
      ${flatLeaf(1385, 945, 135, 34, -36, C.sage, C.sageLight)}
      ${flatLeaf(1615, 945, 135, 34, 36, C.sageLight, C.sage)}
      <!-- Floating Bubbles Above Tub -->
      <circle cx="1165" cy="725" r="46" fill="${C.cream}" stroke="${C.blush}" stroke-width="10"/>
      <circle cx="1835" cy="695" r="56" fill="${C.cream}" stroke="${C.gold}" stroke-width="10"/>
      <circle cx="1365" cy="615" r="34" fill="${C.blush}" opacity="0.55"/>
      <circle cx="1665" cy="585" r="28" fill="${C.gold}" opacity="0.65"/>
    </g>

    <!-- SCULPTED VINTAGE CLAWFOOT BATHTUB -->
    <g id="clawfoot_bathtub" transform="translate(1500, 1365)">
      <!-- Brass Claw Feet -->
      <path d="M -525 225 C -525 325, -595 365, -625 365 L -515 365 C -475 365, -455 305, -455 225 Z" fill="${C.gold}"/>
      <path d="M 525 225 C 525 325, 595 365, 625 365 L 515 365 C 475 365, 455 305, 455 225 Z" fill="${C.gold}"/>
      <circle cx="-585" cy="348" r="28" fill="${C.coral}"/>
      <circle cx="585" cy="348" r="28" fill="${C.coral}"/>

      <!-- Curved Tub Basin (Split Blush Left / Coral Right) -->
      <path d="M -695 -225 L 0 -225 L 0 265 L -415 265 C -595 265, -695 115, -695 -225 Z" fill="${C.blush}"/>
      <path d="M 0 -225 L 695 -225 C 695 115, 595 265, 415 265 L 0 265 Z" fill="${C.coral}"/>
      <!-- Rolled Rim Lip -->
      <rect x="-735" y="-255" width="1470" height="58" rx="29" fill="${C.plum}"/>
      <rect x="-735" y="-215" width="1470" height="18" rx="9" fill="${C.gold}"/>
      <!-- Center Tub Heart Medallion -->
      <circle cx="0" cy="25" r="96" fill="${C.cream}"/>
      ${flatHeart(0, 32, 62, C.crimson, C.plum)}
    </g>

    <!-- Foreground Aromatherapy Candles (Left & Right) -->
    <g id="spa_candle_left" transform="translate(765, 1615)">
      <path d="M 0 -215 C -24 -175, -24 -145, 0 -128 C 24 -145, 24 -175, 0 -215 Z" fill="${C.gold}"/>
      <rect x="-68" y="-115" width="136" height="235" rx="20" fill="${C.plum}"/>
      <rect x="-68" y="-115" width="136" height="22" rx="10" fill="${C.gold}"/>
      ${flatHeart(0, 10, 42, C.blush, C.crimson)}
    </g>
    <g id="spa_candle_right" transform="translate(2235, 1645)">
      <path d="M 0 -185 C -22 -148, -22 -122, 0 -106 C 22 -122, 22 -148, 0 -185 Z" fill="${C.coral}"/>
      <rect x="-58" y="-95" width="116" height="185" rx="18" fill="${C.crimson}"/>
      <rect x="-58" y="-95" width="116" height="20" rx="10" fill="${C.gold}"/>
      ${flatHeart(0, 5, 34, C.cream, C.gold)}
    </g>

    <!-- Floating Self-Love Heart & Sparkles -->
    ${flatHeart(1500, 485, 102, C.crimson, C.coral)}
    ${flatStar(1245, 425, 48, C.gold)}
    ${flatStar(1755, 425, 48, C.gold)}
    ${flatStar(965, 625, 38, C.gold)}
    ${flatStar(2035, 625, 38, C.gold)}
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S157: BOTANICAL SKINCARE SERUM, CREAM JAR & JADE ROLLER HERO (BEAUTY BRANDS)
// ============================================================================
function buildS157() {
  const body = `
  <g id="valentine_geometric_flat_botanical_skincare_jade_roller_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1765" rx="915" ry="52" fill="${C.creamDark}"/>

    <!-- Soft Editorial Botanical Leaves Backdrop -->
    ${flatLeaf(865, 1545, 365, 86, -42, C.sage, C.sageLight)}
    ${flatLeaf(2135, 1545, 365, 86, 42, C.sage, C.sageLight)}
    ${flatLeaf(1465, 1045, 315, 76, -12, C.sageLight, C.sage)}
    ${flatRose(2115, 1615, 92, C.crimson, C.blush, C.gold)}

    <!-- LEFT HERO: GLASS BOTANICAL DROPPER SERUM BOTTLE -->
    <g id="serum_dropper_bottle" transform="translate(1155, 1215)">
      <!-- Plum Rubber Dropper Bulb -->
      <path d="M -52 -595 C -52 -695, 52 -695, 52 -595 L 52 -465 L -52 -465 Z" fill="${C.plum}"/>
      <!-- Gold Ribbed Collar Cap -->
      <rect x="-86" y="-485" width="172" height="96" rx="18" fill="${C.gold}"/>
      <rect x="-86" y="-445" width="172" height="14" fill="${C.coral}"/>
      <!-- Bottle Shoulders & Body (Split Crimson / Coral Glass) -->
      <path d="M -86 -389 L 86 -389 C 165 -345, 225 -265, 225 -165 L 225 465 Q 225 515 175 515 L -175 515 Q -225 515 -225 465 L -225 -165 C -225 -265, -165 -345, -86 -389 Z" fill="${C.crimson}"/>
      <path d="M 0 -389 L 86 -389 C 165 -345, 225 -265, 225 -165 L 225 465 Q 225 515 175 515 L 0 515 Z" fill="${C.coral}"/>
      <!-- Clean Editorial Cream Label -->
      <rect x="-175" y="-115" width="350" height="465" rx="22" fill="${C.cream}"/>
      <rect x="-148" y="-88" width="296" height="411" rx="14" fill="none" stroke="${C.gold}" stroke-width="10"/>
      ${flatHeart(0, 68, 92, C.plum, C.crimson)}
      <rect x="-92" y="205" width="184" height="18" rx="9" fill="${C.plum}"/>
      <rect x="-62" y="242" width="124" height="14" rx="7" fill="${C.blush}"/>
    </g>

    <!-- RIGHT HERO: LUXURY MOISTURIZER CREAM JAR -->
    <g id="moisturizer_cream_jar" transform="translate(1785, 1465)">
      <!-- Wide Plum Screw Lid -->
      <rect x="-255" y="-275" width="510" height="105" rx="24" fill="${C.plum}"/>
      <rect x="-255" y="-195" width="510" height="26" fill="${C.gold}"/>
      <!-- Rounded Blush / CreamDark Jar Body -->
      <rect x="-275" y="-169" width="550" height="435" rx="64" fill="${C.blush}"/>
      <path d="M 0 -169 L 211 -169 Q 275 -169 275 -105 L 275 202 Q 275 266 211 266 L 0 266 Z" fill="${C.coral}"/>
      <!-- Minimalist Cream Label Band -->
      <rect x="-215" y="-65" width="430" height="235" rx="24" fill="${C.cream}"/>
      ${flatRose(0, 32, 62, C.crimson, C.blush, C.gold)}
      <rect x="-95" y="118" width="190" height="16" rx="8" fill="${C.plum}"/>
    </g>

    <!-- FOREGROUND HORIZONTAL SAGE JADE FACIAL ROLLER (Unobstructed Labels!) -->
    <g id="jade_facial_roller" transform="translate(1515, 1735) rotate(-5) scale(0.86)">
      <!-- Gold Center Handle Stem -->
      <rect x="-265" y="-18" width="530" height="36" rx="18" fill="${C.gold}"/>
      <rect x="-95" y="-24" width="190" height="48" rx="24" fill="${C.sage}"/>
      <!-- Left Large Jade Stone Roller & Gold Bracket -->
      <path d="M -255 -68 L -295 -68 L -295 68 L -255 68" fill="none" stroke="${C.gold}" stroke-width="18" stroke-linecap="round"/>
      <rect x="-345" y="-115" width="96" height="230" rx="48" fill="${C.sage}"/>
      <rect x="-345" y="-115" width="48" height="230" rx="24" fill="${C.sageLight}"/>
      <!-- Right Small Under-Eye Jade Roller & Gold Bracket -->
      <path d="M 255 -48 L 295 -48 L 295 48 L 255 48" fill="none" stroke="${C.gold}" stroke-width="18" stroke-linecap="round"/>
      <rect x="249" y="-76" width="76" height="152" rx="38" fill="${C.sageLight}"/>
      <rect x="287" y="-76" width="38" height="152" rx="19" fill="${C.sage}"/>
    </g>

    <!-- Floating Sparkles & Heart -->
    ${flatHeart(1535, 515, 86, C.crimson, C.blush, 10)}
    ${flatStar(885, 765, 52, C.gold)}
    ${flatStar(2085, 785, 52, C.gold)}
    ${flatStar(1365, 365, 42, C.gold)}
    <circle cx="1745" cy="445" r="18" fill="${C.blush}"/>
    <circle cx="795" cy="1125" r="16" fill="${C.crimson}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S158: OPEN GRATITUDE JOURNAL, FOUNTAIN PEN & HERBAL TEA HERO (WELLNESS)
// ============================================================================
function buildS158() {
  const body = `
  <g id="valentine_geometric_flat_gratitude_journal_tea_cup_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1765" rx="945" ry="52" fill="${C.creamDark}"/>

    <!-- Flanking Botanical Sprigs -->
    ${flatLeaf(685, 1465, 295, 72, -48, C.sage, C.sageLight)}
    ${flatLeaf(2295, 1425, 295, 72, 48, C.sage, C.sageLight)}
    ${flatRose(715, 1525, 84, C.crimson, C.blush, C.gold)}

    <!-- OPEN HARDCOVER GRATITUDE JOURNAL (Left-Center) -->
    <g id="open_gratitude_journal" transform="translate(1325, 1215)">
      <!-- Hardcover Plum Binding Backing -->
      <rect x="-585" y="-415" width="1170" height="830" rx="34" fill="${C.plum}"/>
      <!-- Left Warm Cream Page -->
      <rect x="-545" y="-375" width="535" height="750" rx="18" fill="${C.cream}"/>
      <!-- Right Warm CreamDark Page -->
      <rect x="10" y="-375" width="535" height="750" rx="18" fill="${C.creamDark}"/>
      <!-- Center Spine Gutter Shadow -->
      <rect x="-12" y="-375" width="24" height="750" fill="${C.plumMid}"/>
      <!-- Blush Satin Bookmark Ribbon Hanging Below Spine -->
      <polygon points="-24,375 24,375 24,525 0,485 -24,525" fill="${C.crimson}"/>

      <!-- Left Page Layout: Heart Header Emblem & Geometric Journal Lines -->
      <circle cx="-278" cy="-165" r="108" fill="${C.blush}" opacity="0.45"/>
      ${flatHeart(-278, -158, 78, C.crimson, C.coral)}
      <rect x="-465" y="15" width="375" height="22" rx="11" fill="${C.plumMid}"/>
      <rect x="-465" y="75" width="315" height="18" rx="9" fill="${C.blush}"/>
      <rect x="-465" y="135" width="355" height="18" rx="9" fill="${C.blush}"/>
      <rect x="-465" y="195" width="245" height="18" rx="9" fill="${C.gold}"/>

      <!-- Right Page Layout: Checklist Dots & Journal Lines -->
      <circle cx="95" cy="-245" r="18" fill="${C.crimson}"/>
      <rect x="145" y="-255" width="315" height="20" rx="10" fill="${C.plum}"/>
      <circle cx="95" cy="-155" r="18" fill="${C.gold}"/>
      <rect x="145" y="-165" width="265" height="20" rx="10" fill="${C.plumMid}"/>
      <circle cx="95" cy="-65" r="18" fill="${C.sage}"/>
      <rect x="145" y="-75" width="335" height="20" rx="10" fill="${C.plum}"/>
      <circle cx="95" cy="25" r="18" fill="${C.coral}"/>
      <rect x="145" y="15" width="225" height="20" rx="10" fill="${C.plumMid}"/>
      <!-- Mini Star Sticker on Bottom Right Page -->
      ${flatStar(415, 235, 48, C.gold)}
    </g>

    <!-- SLEEK GOLD & CRIMSON FOUNTAIN PEN (Diagonal Across Right Page) -->
    <g id="fountain_pen" transform="translate(1665, 1345) rotate(32)">
      <!-- Pen Barrel -->
      <rect x="-32" y="-315" width="64" height="495" rx="32" fill="${C.crimson}"/>
      <rect x="0" y="-315" width="32" height="495" rx="16" fill="${C.coral}"/>
      <!-- Gold Cap Ring & Pocket Clip -->
      <rect x="-36" y="-85" width="72" height="32" rx="12" fill="${C.gold}"/>
      <rect x="26" y="-285" width="16" height="165" rx="8" fill="${C.gold}"/>
      <!-- Tapered Plum Grip & Gold Fountain Nib -->
      <polygon points="-28,175 28,175 18,245 -18,245" fill="${C.plum}"/>
      <polygon points="-18,245 18,245 0,345" fill="${C.gold}"/>
      <circle cx="0" cy="275" r="8" fill="${C.plum}"/>
    </g>

    <!-- STEAMING HERBAL TEA CUP WITH HEART TEA-BAG TAG (Right Foreground) -->
    <g id="herbal_tea_cup" transform="translate(2165, 1525)">
      <!-- Rising Geometric Steam & Heart -->
      <path d="M -25 -215 C -65 -295, 25 -345, -15 -425" fill="none" stroke="${C.blush}" stroke-width="20" stroke-linecap="round"/>
      <path d="M 45 -225 C 15 -285, 85 -335, 45 -395" fill="none" stroke="${C.gold}" stroke-width="18" stroke-linecap="round"/>
      ${flatHeart(15, -475, 58, C.crimson, C.blush)}
      <!-- Saucer -->
      <rect x="-205" y="145" width="410" height="34" rx="17" fill="${C.plum}"/>
      <rect x="-205" y="145" width="410" height="12" rx="6" fill="${C.gold}"/>
      <!-- Cup Handle -->
      <path d="M 135 -115 C 225 -115, 225 45, 125 45" fill="none" stroke="${C.gold}" stroke-width="34" stroke-linecap="round"/>
      <!-- Cup Body -->
      <path d="M -155 -155 L 155 -155 C 155 65, 95 148, 0 148 C -95 148, -155 65, -155 -155 Z" fill="${C.coral}"/>
      <path d="M 0 -155 L 155 -155 C 155 65, 95 148, 0 148 Z" fill="${C.crimson}"/>
      <!-- Dangling Tea Bag String & Heart Tag -->
      <line x1="-65" y1="-155" x2="-65" y2="-25" stroke="${C.cream}" stroke-width="8"/>
      ${flatHeart(-65, -12, 46, C.cream, C.gold)}
    </g>

    <!-- Floating Sparkles -->
    ${flatStar(1325, 585, 52, C.gold)}
    ${flatStar(835, 765, 42, C.gold)}
    ${flatHeart(1825, 685, 66, C.blush, C.crimson, 14)}
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S159: SET OF 6 SELF-CARE & BEAUTY ICONS (3x2 MEDALLIONS FOR IG / SPA MENU)
// ============================================================================
function buildS159() {
  const body = `
  <g id="valentine_geometric_flat_self_care_beauty_pack_set">
    <!-- ITEM 1 (Top-Left: 560, 540): Luxury Crimson Lipstick -->
    <g id="spa_01_luxury_lipstick" transform="translate(560, 550)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <g transform="rotate(14)">
        <!-- Sculpted Crimson Bullet Tip -->
        <path d="M -42 -115 L -42 -195 C -42 -225, 42 -185, 42 -135 L 42 -115 Z" fill="${C.crimson}"/>
        <!-- Gold Middle Tube -->
        <rect x="-52" y="-115" width="104" height="125" rx="10" fill="${C.gold}"/>
        <!-- Plum Base Case -->
        <rect x="-66" y="10" width="132" height="185" rx="20" fill="${C.plum}"/>
        <rect x="-66" y="10" width="132" height="24" fill="${C.coral}"/>
        ${flatHeart(0, 108, 38, C.blush, C.crimson)}
      </g>
      ${flatStar(-155, -135, 28, C.gold)}
      ${flatStar(165, 95, 24, C.crimson)}
    </g>

    <!-- ITEM 2 (Top-Center: 1500, 540): Silk Sleep Eye Mask -->
    <g id="spa_02_silk_sleep_mask" transform="translate(1500, 550)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Elastic Strap -->
      <path d="M -185 -10 C -185 -135, 185 -135, 185 -10" fill="none" stroke="${C.gold}" stroke-width="18"/>
      <!-- Contoured Blush/Coral Mask Body -->
      <path d="M -195 -25 C -195 -105, -65 -105, 0 -65 C 65 -105, 195 -105, 195 -25 C 195 75, 95 115, 35 68 C 12 52, -12 52, -35 68 C -95 115, -195 75, -195 -25 Z" fill="${C.blush}"/>
      <path d="M 0 -65 C 65 -105, 195 -105, 195 -25 C 195 75, 95 115, 35 68 C 12 52, 0 56, 0 56 Z" fill="${C.coral}"/>
      <!-- Peaceful Closed Eyelash Arcs -->
      <path d="M -135 -12 Q -95 28 -55 -12" fill="none" stroke="${C.plum}" stroke-width="14" stroke-linecap="round"/>
      <path d="M 55 -12 Q 95 28 135 -12" fill="none" stroke="${C.plum}" stroke-width="14" stroke-linecap="round"/>
      ${flatHeart(0, -145, 48, C.crimson, C.gold)}
    </g>

    <!-- ITEM 3 (Top-Right: 2440, 540): Aromatherapy Reed Diffuser -->
    <g id="spa_03_reed_diffuser" transform="translate(2440, 560)">
      <circle cx="0" cy="-20" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Diffuser Reeds -->
      <line x1="-18" y1="-45" x2="-92" y2="-215" stroke="${C.plum}" stroke-width="12" stroke-linecap="round"/>
      <line x1="0" y1="-45" x2="0" y2="-225" stroke="${C.plum}" stroke-width="12" stroke-linecap="round"/>
      <line x1="18" y1="-45" x2="92" y2="-215" stroke="${C.plum}" stroke-width="12" stroke-linecap="round"/>
      <!-- Neck Collar -->
      <rect x="-46" y="-85" width="92" height="48" rx="12" fill="${C.gold}"/>
      <!-- Rounded Glass Bottle -->
      <path d="M -135 55 C -135 -35, -65 -45, 0 -45 C 65 -45, 135 -35, 135 55 L 135 155 Q 135 185 105 185 L -105 185 Q -135 185 -135 155 Z" fill="${C.crimson}"/>
      <path d="M 0 -45 C 65 -45, 135 -35, 135 55 L 135 155 Q 135 185 105 185 L 0 185 Z" fill="${C.coral}"/>
      <rect x="-82" y="15" width="164" height="115" rx="16" fill="${C.cream}"/>
      ${flatHeart(0, 74, 46, C.plum, C.crimson)}
      ${flatLeaf(145, 165, 108, 28, 34, C.sage, C.sageLight)}
    </g>

    <!-- ITEM 4 (Bottom-Left: 560, 1460): Fizzing Bath Bomb & Bubbles -->
    <g id="spa_04_fizzing_bath_bomb" transform="translate(560, 1475)">
      <circle cx="0" cy="-15" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Rising Fizz Bubbles -->
      <circle cx="-115" cy="-145" r="28" fill="${C.blush}"/>
      <circle cx="115" cy="-135" r="22" fill="${C.gold}"/>
      <circle cx="0" cy="-185" r="18" fill="${C.crimson}"/>
      <!-- Bath Bomb Sphere -->
      <circle cx="0" cy="25" r="148" fill="${C.blush}"/>
      <path d="M -148 25 A 148 148 0 0 0 148 25 Z" fill="${C.coral}"/>
      <!-- Gold Center Fizz Band -->
      <rect x="-152" y="6" width="304" height="38" rx="19" fill="${C.gold}"/>
      ${flatHeart(0, -68, 52, C.cream, C.crimson)}
    </g>

    <!-- ITEM 5 (Bottom-Center: 1500, 1460): Floral Herbal Teapot -->
    <g id="spa_05_floral_tea_infuser" transform="translate(1500, 1475)">
      <circle cx="0" cy="-15" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Spout & Handle -->
      <path d="M -135 25 C -195 15, -215 -45, -185 -85" fill="none" stroke="${C.plum}" stroke-width="26" stroke-linecap="round"/>
      <path d="M 125 -55 C 215 -55, 215 85, 115 85" fill="none" stroke="${C.gold}" stroke-width="26" stroke-linecap="round"/>
      <!-- Teapot Lid & Knob -->
      <circle cx="0" cy="-142" r="26" fill="${C.gold}"/>
      <path d="M -95 -112 C -95 -148, 95 -148, 95 -112 Z" fill="${C.plum}"/>
      <!-- Teapot Round Body -->
      <circle cx="0" cy="22" r="142" fill="${C.crimson}"/>
      <path d="M 0 -120 A 142 142 0 0 1 0 164 Z" fill="${C.coral}"/>
      <circle cx="0" cy="22" r="68" fill="${C.cream}"/>
      ${flatLeaf(0, 54, 72, 22, 0, C.sage, C.sageLight)}
    </g>

    <!-- ITEM 6 (Bottom-Right: 2440, 1460): Vintage Gold Hand Mirror -->
    <g id="spa_06_vintage_hand_mirror" transform="translate(2440, 1470)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <g transform="rotate(24)">
        <!-- Handle -->
        <rect x="-22" y="65" width="44" height="155" rx="22" fill="${C.gold}"/>
        <circle cx="0" cy="215" r="30" fill="${C.plum}"/>
        <!-- Oval Mirror Frame -->
        <ellipse cx="0" cy="-48" rx="122" ry="148" fill="${C.gold}"/>
        <ellipse cx="0" cy="-48" rx="98" ry="124" fill="${C.plum}"/>
        <ellipse cx="0" cy="-48" rx="84" ry="108" fill="${C.cream}"/>
        ${flatHeart(0, -44, 58, C.crimson, C.blush)}
      </g>
      ${flatStar(-155, -135, 28, C.gold)}
      ${flatStar(155, -115, 24, C.crimson)}
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S160: BOTANICAL OVAL VANITY MIRROR COPY-SPACE CARD FRAME HERO (QUOTES / VOUCHERS)
// ============================================================================
function buildS160() {
  const body = `
  <g id="valentine_geometric_flat_vanity_mirror_copy_space_frame_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1795" rx="765" ry="48" fill="${C.creamDark}"/>

    <!-- Standing Brass Pedestal Stand Base -->
    <g id="mirror_pedestal_base">
      <rect x="1455" y="1515" width="90" height="195" fill="${C.gold}"/>
      <path d="M 1165 1785 C 1205 1675, 1345 1645, 1500 1645 C 1655 1645, 1795 1675, 1835 1785 Z" fill="${C.plum}"/>
      <path d="M 1500 1645 C 1655 1645, 1795 1675, 1835 1785 L 1500 1785 Z" fill="${C.plumMid}"/>
      <rect x="1145" y="1765" width="710" height="26" rx="13" fill="${C.gold}"/>
    </g>

    <!-- LARGE SCULPTURAL OVAL VANITY MIRROR FRAME (50%+ CLEAN COPY SPACE!) -->
    <g id="oval_mirror_frame">
      <!-- Outer Brass Gold Oval Frame -->
      <ellipse cx="1500" cy="945" rx="595" ry="675" fill="${C.gold}"/>
      <!-- Deep Plum Inner Bezel -->
      <ellipse cx="1500" cy="945" rx="545" ry="625" fill="${C.plum}"/>
      <!-- Wide Clean Warm Cream Copy-Space Mirror Surface -->
      <ellipse cx="1500" cy="945" rx="505" ry="585" fill="${C.cream}"/>
      <!-- Delicate Subtle Blush Inner Oval Hairline -->
      <ellipse cx="1500" cy="945" rx="465" ry="545" fill="none" stroke="${C.blush}" stroke-width="8"/>
      <!-- Subtle Corner Glint Lines (Leaving Center 100% Clear for Buyer Text!) -->
      <line x1="1215" y1="535" x2="1315" y2="435" stroke="${C.creamDark}" stroke-width="16" stroke-linecap="round"/>
      <line x1="1265" y1="565" x2="1335" y2="495" stroke="${C.creamDark}" stroke-width="10" stroke-linecap="round"/>
    </g>

    <!-- Top Crown Split-Heart & Gold Finial -->
    <g id="mirror_top_crown">
      ${flatLeaf(1365, 295, 185, 46, -58, C.sage, C.sageLight)}
      ${flatLeaf(1635, 295, 185, 46, 58, C.sage, C.sageLight)}
      <circle cx="1500" cy="245" r="96" fill="${C.gold}"/>
      <circle cx="1500" cy="245" r="76" fill="${C.plum}"/>
      ${flatHeart(1500, 252, 58, C.crimson, C.blush)}
    </g>

    <!-- Lush Symmetrical Botanical Base Bouquet Framing Pedestal -->
    <g id="mirror_base_botanicals">
      <!-- Left Cluster -->
      ${flatLeaf(1035, 1595, 285, 68, -42, C.sage, C.sageLight)}
      ${flatLeaf(1145, 1665, 245, 58, -14, C.sageLight, C.sage)}
      ${flatTulip(965, 1565, 132, -32, C.crimson, C.coral, C.blush)}
      ${flatRose(1135, 1675, 92, C.crimson, C.blush, C.gold)}
      ${flatRose(1265, 1725, 62, C.coral, C.blush, C.gold)}
      <!-- Right Cluster -->
      ${flatLeaf(1965, 1595, 285, 68, 42, C.sage, C.sageLight)}
      ${flatLeaf(1855, 1665, 245, 58, 14, C.sageLight, C.sage)}
      ${flatTulip(2035, 1565, 132, 32, C.crimson, C.coral, C.blush)}
      ${flatRose(1865, 1675, 92, C.crimson, C.blush, C.gold)}
      ${flatRose(1735, 1725, 62, C.coral, C.blush, C.gold)}
    </g>

    <!-- Outer Floating Sparkles -->
    ${flatStar(835, 585, 50, C.gold)}
    ${flatStar(2165, 585, 50, C.gold)}
    <circle cx="795" cy="965" r="18" fill="${C.blush}"/>
    <circle cx="2205" cy="965" r="18" fill="${C.crimson}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// ASSET MANIFEST & GATE 1 AUTOMATED AUDIT + PUPPETEER VISUAL QC RENDERER
// ============================================================================
const ASSETS = [
  { id: 'S156', file: 'S156_valentine_geometric_flat_clawfoot_rose_bubble_bath_hero_vector.svg', build: buildS156 },
  { id: 'S157', file: 'S157_valentine_geometric_flat_botanical_skincare_jade_roller_hero_vector.svg', build: buildS157 },
  { id: 'S158', file: 'S158_valentine_geometric_flat_gratitude_journal_tea_cup_hero_vector.svg', build: buildS158 },
  { id: 'S159', file: 'S159_valentine_geometric_flat_self_care_beauty_pack_set_vector.svg', build: buildS159 },
  { id: 'S160', file: 'S160_valentine_geometric_flat_vanity_mirror_copy_space_frame_hero_vector.svg', build: buildS160 },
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
