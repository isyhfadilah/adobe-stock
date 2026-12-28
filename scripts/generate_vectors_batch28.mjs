import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_28');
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
// (Shared identically across Vector_Batch_25–35 for Gumroad Mega Bundle!)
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
  // Harmonized warm editorial skin tones (strictly tuned to cream/coral/plum)
  skinLight: '#F3C7AE',
  skinWarm: '#D69676',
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

function flatLeaf(x, y, len, wid, rotDeg, fillLeft = C.sage, fillRight = C.sageLight) {
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg})">
    <path d="M 0 0 C ${(-wid).toFixed(1)} ${(-len * 0.3).toFixed(1)}, ${(-wid * 0.9).toFixed(1)} ${(-len * 0.78).toFixed(1)}, 0 ${(-len).toFixed(1)} Z" fill="${fillLeft}"/>
    <path d="M 0 0 C ${(wid).toFixed(1)} ${(-len * 0.3).toFixed(1)}, ${(wid * 0.9).toFixed(1)} ${(-len * 0.78).toFixed(1)}, 0 ${(-len).toFixed(1)} Z" fill="${fillRight}"/>
  </g>`;
}

// ============================================================================
// S136: COUPLE WALKING UNDER ONE UMBRELLA IN FALLING HEARTS HERO
// ============================================================================
function buildS136() {
  const body = `
  <g id="valentine_geometric_flat_couple_umbrella_hearts_hero">
    <!-- Ground Shadow Ellipse -->
    <ellipse cx="1500" cy="1775" rx="720" ry="52" fill="${C.creamDark}"/>

    <!-- Background Soft Blush Arch Aura -->
    <path d="M 1025 1765 L 1025 1035 A 475 475 0 0 1 1975 1035 L 1975 1765 Z" fill="${C.cream}"/>

    <!-- Umbrella Shaft & Curved Handle -->
    <rect x="1488" y="345" width="24" height="825" fill="${C.plum}"/>
    <path d="M 1500 1165 L 1500 1235 C 1500 1278, 1435 1278, 1435 1235" fill="none" stroke="${C.gold}" stroke-width="24" stroke-linecap="round"/>

    <!-- LEFT CHARACTER (Standing Partner in Tailored Plum Coat & Gold Scarf) -->
    <g id="partner_left_umbrella" transform="translate(1315, 1345)">
      <!-- Legs & Shoes -->
      <rect x="-78" y="185" width="44" height="215" rx="22" fill="${C.plumMid}"/>
      <rect x="18" y="185" width="44" height="215" rx="22" fill="${C.plum}"/>
      <path d="M -92 405 C -92 375, -24 375, -18 405 Z" fill="${C.coral}"/>
      <path d="M 8 405 C 8 375, 76 375, 82 405 Z" fill="${C.coral}"/>
      <!-- Tailored Coat Torso -->
      <path d="M -112 -215 C -112 -265, 112 -265, 112 -215 L 138 205 L -138 205 Z" fill="${C.plum}"/>
      <path d="M 0 -252 L 112 -215 L 138 205 L 0 205 Z" fill="${C.plumMid}"/>
      <!-- Gold Scarf Wrap -->
      <rect x="-82" y="-255" width="164" height="54" rx="27" fill="${C.gold}"/>
      <rect x="-62" y="-215" width="48" height="175" rx="20" fill="${C.gold}"/>
      <!-- Right Arm Reaching Across to Umbrella Handle -->
      <path d="M 76 -165 C 128 -145, 168 -135, 185 -165" fill="none" stroke="${C.plumMid}" stroke-width="46" stroke-linecap="round"/>
      <circle cx="185" cy="-165" r="24" fill="${C.skinWarm}"/>
      <!-- Neck & Head -->
      <rect x="-24" y="-298" width="48" height="58" rx="18" fill="${C.skinWarm}"/>
      <circle cx="0" cy="-352" r="76" fill="${C.skinWarm}"/>
      <!-- Styled Geometric Hair -->
      <path d="M -78 -355 C -82 -435, 32 -455, 72 -395 C 45 -378, -12 -382, -32 -345 C -46 -320, -68 -325, -78 -355 Z" fill="${C.plum}"/>
      <!-- Subtle Smiling Eye & Blush Cheek -->
      <circle cx="32" cy="-355" r="7" fill="${C.plum}"/>
      <circle cx="42" cy="-332" r="14" fill="${C.blush}" opacity="0.65"/>
    </g>

    <!-- RIGHT CHARACTER (Partner in Coral Coat & Cream Beret Holding Rose) -->
    <g id="partner_right_umbrella" transform="translate(1675, 1375)">
      <!-- Legs & Shoes -->
      <rect x="-62" y="165" width="40" height="205" rx="20" fill="${C.plum}"/>
      <rect x="24" y="165" width="40" height="205" rx="20" fill="${C.plumMid}"/>
      <path d="M -78 375 C -78 348, -16 348, -12 375 Z" fill="${C.crimson}"/>
      <path d="M 14 375 C 14 348, 76 348, 82 375 Z" fill="${C.crimson}"/>
      <!-- A-Line Coat Silhouette (Split Coral / Crimson) -->
      <path d="M -96 -205 C -96 -248, 96 -248, 96 -205 L 152 185 L -152 185 Z" fill="${C.coral}"/>
      <path d="M 0 -238 L 96 -205 L 152 185 L 0 185 Z" fill="${C.crimson}"/>
      <!-- Blush Collar & Heart Button -->
      <path d="M -68 -235 L 0 -175 L 68 -235 Z" fill="${C.blush}"/>
      <!-- Left Arm Linked with Partner -->
      <path d="M -76 -145 C -125 -125, -155 -135, -172 -175" fill="none" stroke="${C.coral}" stroke-width="42" stroke-linecap="round"/>
      <circle cx="-172" cy="-175" r="22" fill="${C.skinLight}"/>
      <!-- Right Hand Holding Rose Sprig -->
      <g transform="translate(125, -45) rotate(18)">
        <rect x="-5" y="-145" width="10" height="155" fill="${C.sage}"/>
        ${flatLeaf(0, -68, 72, 20, -42, C.sage, C.sageLight)}
        ${flatRose(0, -148, 42, C.crimson, C.blush, C.gold)}
      </g>
      <!-- Hair Back Bob -->
      <path d="M -74 -345 C -82 -265, -48 -235, 0 -235 C 62 -235, 92 -275, 78 -355 Z" fill="${C.plum}"/>
      <!-- Neck & Head -->
      <rect x="-22" y="-282" width="44" height="52" rx="16" fill="${C.skinLight}"/>
      <circle cx="0" cy="-335" r="72" fill="${C.skinLight}"/>
      <!-- Hair Bangs & Chic Crimson Beret (High Contrast on Cream Arch!) -->
      <path d="M -68 -355 C -48 -405, 48 -405, 74 -352 C 42 -362, 12 -375, -18 -365 C -42 -356, -58 -342, -68 -355 Z" fill="${C.plum}"/>
      <path d="M -78 -382 C -58 -452, 68 -452, 88 -388 C 52 -372, -38 -368, -78 -382 Z" fill="${C.crimson}"/>
      <circle cx="8" cy="-436" r="14" fill="${C.gold}"/>
      <!-- Smiling Eye & Blush Cheek -->
      <circle cx="-30" cy="-338" r="7" fill="${C.plum}"/>
      <circle cx="-38" cy="-315" r="14" fill="${C.blush}" opacity="0.72"/>
    </g>

    <!-- LARGE SCULPTED GEOMETRIC UMBRELLA DOME (Top Layer Over Couple) -->
    <g id="geometric_umbrella_dome" transform="translate(1500, 775)">
      <!-- Gold Tip Finial -->
      <polygon points="0,-455 18,-395 -18,-395" fill="${C.gold}"/>
      <!-- Outer Umbrella Dome (Crimson) -->
      <path d="M -545 0 C -545 -295, -295 -405, 0 -405 C 295 -405, 545 -295, 545 0 Z" fill="${C.crimson}"/>
      <!-- Mid Striped Panel (Blush) -->
      <path d="M -315 0 C -315 -265, -165 -405, 0 -405 C 165 -405, 315 -265, 315 0 Z" fill="${C.blush}"/>
      <!-- Center Stripe Panel (Coral) -->
      <path d="M -115 0 C -115 -245, -55 -405, 0 -405 C 55 -405, 115 -245, 115 0 Z" fill="${C.coral}"/>
      <!-- Gold Scallop Rim Accent -->
      <rect x="-545" y="-16" width="1090" height="22" rx="11" fill="${C.gold}"/>
    </g>

    <!-- Falling Geometric Hearts & Rain Sparkles Around Umbrella -->
    <g id="falling_hearts_rain">
      ${flatHeart(1500, 215, 76, C.crimson, C.coral)}
      ${flatHeart(935, 425, 68, C.blush, C.crimson, -16)}
      ${flatHeart(2065, 425, 68, C.coral, C.crimson, 16)}
      ${flatHeart(785, 815, 56, C.crimson, C.blush, -12)}
      ${flatHeart(2215, 815, 56, C.gold, C.coral, 14)}
      ${flatHeart(1495, 925, 54, C.crimson, C.blush)}
      ${flatStar(1145, 295, 44, C.gold)}
      ${flatStar(1855, 295, 44, C.gold)}
      ${flatStar(835, 1215, 38, C.gold)}
      ${flatStar(2165, 1215, 38, C.gold)}
      <circle cx="885" cy="615" r="14" fill="${C.gold}"/>
      <circle cx="2115" cy="615" r="14" fill="${C.blush}"/>
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S137: COUPLE SHARING COFFEE AT PARISIAN BISTRO TABLE HERO
// ============================================================================
function buildS137() {
  const body = `
  <g id="valentine_geometric_flat_couple_cafe_date_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1775" rx="920" ry="54" fill="${C.creamDark}"/>

    <!-- Left Bistro Chair (Backrest & Legs) -->
    <g id="chair_left" transform="translate(915, 1385)">
      <rect x="-115" y="-215" width="26" height="585" rx="13" fill="${C.plum}"/>
      <rect x="-115" y="-215" width="165" height="28" rx="14" fill="${C.plum}"/>
      <rect x="-115" y="115" width="215" height="28" rx="14" fill="${C.plum}"/>
      <rect x="65" y="125" width="26" height="245" rx="13" fill="${C.plum}"/>
    </g>

    <!-- Right Bistro Chair (Mirrored) -->
    <g id="chair_right" transform="translate(2085, 1385) scale(-1, 1)">
      <rect x="-115" y="-215" width="26" height="585" rx="13" fill="${C.plum}"/>
      <rect x="-115" y="-215" width="165" height="28" rx="14" fill="${C.plum}"/>
      <rect x="-115" y="115" width="215" height="28" rx="14" fill="${C.plum}"/>
      <rect x="65" y="125" width="26" height="245" rx="13" fill="${C.plum}"/>
    </g>

    <!-- LEFT SEATED PARTNER (Leaning Forward Happily) -->
    <g id="cafe_partner_left" transform="translate(1035, 1185)">
      <!-- Seated Legs -->
      <path d="M -95 275 L 95 275 L 125 565 L 72 565 L 45 335 L -95 335 Z" fill="${C.plumMid}"/>
      <path d="M 65 575 C 65 545, 152 545, 158 575 Z" fill="${C.coral}"/>
      <!-- Torso Sweater (Crimson / Coral) -->
      <path d="M -115 -145 C -115 -215, 85 -215, 105 -125 L 125 275 L -115 275 Z" fill="${C.crimson}"/>
      <!-- Reaching Arm to Coffee Cup -->
      <path d="M 45 -65 C 125 -35, 185 -15, 245 -22" fill="none" stroke="${C.crimson}" stroke-width="48" stroke-linecap="round"/>
      <circle cx="255" cy="-22" r="24" fill="${C.skinLight}"/>
      <!-- Hair & Head -->
      <circle cx="-18" cy="-305" r="76" fill="${C.plum}"/>
      <rect x="-24" y="-242" width="46" height="56" rx="16" fill="${C.skinLight}"/>
      <circle cx="15" cy="-295" r="74" fill="${C.skinLight}"/>
      <path d="M -58 -315 C -48 -385, 58 -388, 86 -318 C 48 -332, -8 -342, -58 -315 Z" fill="${C.plum}"/>
      <circle cx="48" cy="-298" r="7" fill="${C.plum}"/>
      <circle cx="54" cy="-276" r="14" fill="${C.blush}" opacity="0.72"/>
    </g>

    <!-- RIGHT SEATED PARTNER (Leaning Forward in Warm Conversation) -->
    <g id="cafe_partner_right" transform="translate(1965, 1185)">
      <!-- Seated Legs -->
      <path d="M 95 275 L -95 275 L -125 565 L -72 565 L -45 335 L 95 335 Z" fill="${C.plum}"/>
      <path d="M -65 575 C -65 545, -152 545, -158 575 Z" fill="${C.gold}"/>
      <!-- Torso Sweater (Sage / Gold Collar) -->
      <path d="M 115 -145 C 115 -215, -85 -215, -105 -125 L -125 275 L 115 275 Z" fill="${C.sage}"/>
      <!-- Reaching Arm to Coffee Cup -->
      <path d="M -45 -65 C -125 -35, -185 -15, -245 -22" fill="none" stroke="${C.sageLight}" stroke-width="48" stroke-linecap="round"/>
      <circle cx="-255" cy="-22" r="24" fill="${C.skinWarm}"/>
      <!-- Neck & Head -->
      <rect x="-22" y="-242" width="46" height="56" rx="16" fill="${C.skinWarm}"/>
      <circle cx="-15" cy="-295" r="74" fill="${C.skinWarm}"/>
      <!-- Geometric Hair -->
      <path d="M 62 -302 C 68 -385, -38 -398, -78 -338 C -46 -324, 14 -328, 34 -292 C 46 -272, 56 -280, 62 -302 Z" fill="${C.plum}"/>
      <circle cx="-46" cy="-298" r="7" fill="${C.plum}"/>
      <circle cx="-54" cy="-276" r="14" fill="${C.coral}" opacity="0.65"/>
    </g>

    <!-- CENTER PARISIAN BISTRO TABLE & COFFEE CUPS -->
    <g id="bistro_cafe_table" transform="translate(1500, 1215)">
      <!-- Pedestal Leg & Flared Foot -->
      <rect x="-24" y="0" width="48" height="525" fill="${C.plum}"/>
      <path d="M -185 550 C -165 485, -65 475, 0 475 C 65 475, 165 485, 185 550 Z" fill="${C.plum}"/>
      <rect x="-42" y="185" width="84" height="24" rx="12" fill="${C.gold}"/>
      <!-- Tabletop -->
      <rect x="-365" y="-25" width="730" height="44" rx="22" fill="${C.cream}"/>
      <rect x="-365" y="5" width="730" height="16" rx="8" fill="${C.gold}"/>

      <!-- Left Coffee Cup -->
      <g transform="translate(-195, -82)">
        <path d="M -52 -42 L 52 -42 C 52 38, 32 56, 0 56 C -32 56, -52 38, -52 -42 Z" fill="${C.crimson}"/>
        <path d="M -52 -24 C -78 -24, -78 24, -46 24" fill="none" stroke="${C.gold}" stroke-width="14" stroke-linecap="round"/>
      </g>
      <!-- Right Coffee Cup -->
      <g transform="translate(195, -82)">
        <path d="M -52 -42 L 52 -42 C 52 38, 32 56, 0 56 C -32 56, -52 38, -52 -42 Z" fill="${C.blush}"/>
        <path d="M 52 -24 C 78 -24, 78 24, 46 24" fill="none" stroke="${C.gold}" stroke-width="14" stroke-linecap="round"/>
      </g>

      <!-- Center Mini Rose Bud Vase -->
      <g transform="translate(0, -102)">
        <rect x="-5" y="-145" width="10" height="125" fill="${C.sage}"/>
        ${flatLeaf(0, -78, 74, 20, -45, C.sage, C.sageLight)}
        ${flatLeaf(0, -78, 74, 20, 45, C.sageLight, C.sage)}
        ${flatRose(0, -148, 48, C.crimson, C.blush, C.gold)}
        <path d="M -36 -25 L 36 -25 L 48 76 L -48 76 Z" fill="${C.gold}"/>
      </g>
    </g>

    <!-- Floating Conversation Hearts & Warm Steam Above Table -->
    <g id="cafe_love_aura">
      ${flatHeart(1500, 615, 108, C.crimson, C.coral)}
      ${flatHeart(1335, 765, 58, C.blush, C.crimson, -16)}
      ${flatHeart(1665, 765, 58, C.gold, C.coral, 16)}
      ${flatStar(1500, 405, 52, C.gold)}
      ${flatStar(1175, 585, 42, C.gold)}
      ${flatStar(1825, 585, 42, C.gold)}
      <circle cx="1365" cy="485" r="16" fill="${C.blush}"/>
      <circle cx="1635" cy="485" r="16" fill="${C.crimson}"/>
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S138: COUPLE RIDING TANDEM BICYCLE WITH FLOWER BASKET & BALLOONS HERO
// ============================================================================
function buildS138() {
  const wheel = (cx, cy, r) => `
    <g transform="translate(${cx},${cy})">
      <circle cx="0" cy="0" r="${r}" fill="none" stroke="${C.plum}" stroke-width="34"/>
      <circle cx="0" cy="0" r="${r - 28}" fill="none" stroke="${C.gold}" stroke-width="10"/>
      <line x1="${-r + 28}" y1="0" x2="${r - 28}" y2="0" stroke="${C.creamDark}" stroke-width="10"/>
      <line x1="0" y1="${-r + 28}" x2="0" y2="${r - 28}" stroke="${C.creamDark}" stroke-width="10"/>
      <line x1="${-(r - 28) * 0.7}" y1="${-(r - 28) * 0.7}" x2="${(r - 28) * 0.7}" y2="${(r - 28) * 0.7}" stroke="${C.creamDark}" stroke-width="10"/>
      <line x1="${-(r - 28) * 0.7}" y1="${(r - 28) * 0.7}" x2="${(r - 28) * 0.7}" y2="${-(r - 28) * 0.7}" stroke="${C.creamDark}" stroke-width="10"/>
      <circle cx="0" cy="0" r="32" fill="${C.gold}"/>
      <circle cx="0" cy="0" r="14" fill="${C.plum}"/>
    </g>`;

  const body = `
  <g id="valentine_geometric_flat_couple_tandem_bicycle_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1765" rx="980" ry="48" fill="${C.creamDark}"/>

    <!-- Trailing Heart Balloons Tied to Rear Rack -->
    <g id="tandem_balloons">
      <path d="M 745 1175 C 665 985, 625 815, 625 655" fill="none" stroke="${C.plumMid}" stroke-width="8"/>
      <path d="M 745 1175 C 715 995, 765 825, 785 685" fill="none" stroke="${C.plumMid}" stroke-width="8"/>
      ${flatHeart(625, 595, 118, C.crimson, C.coral, -12)}
      ${flatHeart(795, 635, 96, C.blush, C.gold, 10)}
    </g>

    <!-- Front & Rear Tandem Bicycle Wheels -->
    ${wheel(925, 1515, 225)}
    ${wheel(2075, 1515, 225)}

    <!-- FRONT RIDER (Steering, in Plum Sweater & Gold Scarf) -->
    <g id="tandem_rider_front" transform="translate(1745, 995)">
      <!-- Pedaling Leg -->
      <path d="M -25 185 L 72 315 L 28 455" fill="none" stroke="${C.plumMid}" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Torso -->
      <path d="M -65 -85 C -65 -145, 78 -145, 88 -75 L 68 195 L -78 195 Z" fill="${C.plum}"/>
      <!-- Flowing Gold Scarf -->
      <path d="M -25 -105 C -115 -95, -185 -135, -245 -95" fill="none" stroke="${C.gold}" stroke-width="34" stroke-linecap="round"/>
      <!-- Arm Steering Handlebar -->
      <path d="M 55 -55 L 185 25" fill="none" stroke="${C.plum}" stroke-width="42" stroke-linecap="round"/>
      <circle cx="192" cy="28" r="22" fill="${C.skinWarm}"/>
      <!-- Head & Hair -->
      <circle cx="24" cy="-215" r="72" fill="${C.skinWarm}"/>
      <path d="M -48 -218 C -52 -298, 52 -308, 86 -248 C 52 -238, -4 -242, -24 -205 C -34 -188, -44 -195, -48 -218 Z" fill="${C.plum}"/>
      <circle cx="56" cy="-218" r="7" fill="${C.plum}"/>
    </g>

    <!-- REAR RIDER (Joyful, in Blush/Coral Top, One Hand Raised) -->
    <g id="tandem_rider_rear" transform="translate(1225, 1015)">
      <!-- Pedaling Leg -->
      <path d="M -25 175 L 72 305 L 32 445" fill="none" stroke="${C.plum}" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Torso -->
      <path d="M -65 -85 C -65 -145, 78 -145, 88 -75 L 68 185 L -78 185 Z" fill="${C.coral}"/>
      <!-- Arm Holding Rear Tandem Handlebar -->
      <path d="M 48 -45 L 245 25" fill="none" stroke="${C.blush}" stroke-width="40" stroke-linecap="round"/>
      <circle cx="252" cy="28" r="22" fill="${C.skinLight}"/>
      <!-- Hair Ponytail Flowing Back -->
      <path d="M -45 -225 C -125 -245, -165 -185, -125 -145 C -88 -145, -55 -175, -45 -225 Z" fill="${C.plum}"/>
      <!-- Head -->
      <circle cx="22" cy="-215" r="70" fill="${C.skinLight}"/>
      <path d="M -48 -232 C -36 -298, 62 -298, 88 -232 C 52 -248, 4 -252, -48 -232 Z" fill="${C.plum}"/>
      <circle cx="54" cy="-218" r="7" fill="${C.plum}"/>
      <circle cx="56" cy="-196" r="13" fill="${C.blush}" opacity="0.72"/>
    </g>

    <!-- TANDEM BICYCLE CRIMSON FRAME & SEATS -->
    <g id="tandem_frame">
      <!-- Main Frame Tubes -->
      <line x1="925" y1="1515" x2="1245" y2="1215" stroke="${C.crimson}" stroke-width="26" stroke-linecap="round"/>
      <line x1="925" y1="1515" x2="1775" y2="1515" stroke="${C.crimson}" stroke-width="26" stroke-linecap="round"/>
      <line x1="1245" y1="1215" x2="1955" y2="1155" stroke="${C.crimson}" stroke-width="26" stroke-linecap="round"/>
      <line x1="1245" y1="1215" x2="1285" y2="1515" stroke="${C.crimson}" stroke-width="26" stroke-linecap="round"/>
      <line x1="1725" y1="1185" x2="1775" y2="1515" stroke="${C.crimson}" stroke-width="26" stroke-linecap="round"/>
      <line x1="1925" y1="1015" x2="2075" y2="1515" stroke="${C.crimson}" stroke-width="26" stroke-linecap="round"/>
      <!-- Rear Rack -->
      <line x1="725" y1="1195" x2="1045" y2="1195" stroke="${C.plum}" stroke-width="20" stroke-linecap="round"/>
      <!-- Saddles -->
      <rect x="1155" y="1178" width="145" height="34" rx="17" fill="${C.plum}"/>
      <rect x="1655" y="1158" width="145" height="34" rx="17" fill="${C.plum}"/>
      <!-- Front & Rear Tandem Handlebars -->
      <path d="M 1885 1015 L 1985 1015 C 2015 1015, 2025 1045, 2005 1065" fill="none" stroke="${C.gold}" stroke-width="24" stroke-linecap="round"/>
      <path d="M 1685 1175 L 1545 1045 L 1465 1045" fill="none" stroke="${C.gold}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Pedal Hubs -->
      <circle cx="1285" cy="1515" r="36" fill="${C.gold}"/>
      <circle cx="1775" cy="1515" r="36" fill="${C.gold}"/>
    </g>

    <!-- Front Wicker Basket Overflowing with Roses & Leaves -->
    <g id="tandem_flower_basket" transform="translate(2125, 1135)">
      ${flatLeaf(-35, -75, 145, 36, -32, C.sage, C.sageLight)}
      ${flatLeaf(35, -75, 145, 36, 32, C.sage, C.sageLight)}
      ${flatRose(-42, -98, 56, C.crimson, C.blush, C.gold)}
      ${flatRose(38, -88, 52, C.coral, C.blush, C.gold)}
      <polygon points="-98,-72 98,-72 74,78 -74,78" fill="${C.gold}"/>
      <rect x="-106" y="-82" width="212" height="24" rx="12" fill="${C.coral}"/>
    </g>

    <!-- Floating Sparkles & Hearts -->
    ${flatHeart(1515, 595, 76, C.crimson, C.blush)}
    ${flatStar(1055, 525, 44, C.gold)}
    ${flatStar(2185, 685, 48, C.gold)}
    <circle cx="1365" cy="465" r="16" fill="${C.blush}"/>
    <circle cx="1955" cy="545" r="16" fill="${C.crimson}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S139: SET OF 6 ROMANTIC HAND GESTURES (3x2 MATCHING S125/S129/S134 MEDALLIONS)
// ============================================================================
function buildS139() {
  const body = `
  <g id="valentine_geometric_flat_romantic_hand_gestures_pack_set">
    <!-- ITEM 1 (Top-Left: 560, 540): Iconic Finger Heart Gesture -->
    <g id="hand_01_finger_heart" transform="translate(560, 550)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Cuff Sleeve -->
      <rect x="-62" y="135" width="124" height="82" rx="18" fill="${C.plum}"/>
      <rect x="-62" y="135" width="124" height="18" fill="${C.gold}"/>
      <!-- Palm & Curled Fingers -->
      <rect x="-78" y="-12" width="156" height="158" rx="48" fill="${C.skinLight}"/>
      <rect x="22" y="-18" width="44" height="88" rx="22" fill="${C.skinWarm}"/>
      <rect x="64" y="4" width="38" height="74" rx="19" fill="${C.skinWarm}"/>
      <!-- Crossed Index Finger & Thumb Forming Snap -->
      <path d="M -52 15 L -18 -92 C -8 -118, 28 -108, 22 -78 L -8 24 Z" fill="${C.skinLight}"/>
      <path d="M -78 48 L 28 -58 C 48 -78, 72 -52, 52 -32 L -46 72 Z" fill="${C.skinLight}"/>
      <!-- Floating Split Heart Above Finger Tips -->
      ${flatHeart(8, -148, 72, C.crimson, C.coral)}
      ${flatStar(-145, -135, 30, C.gold)}
      ${flatStar(155, -115, 26, C.blush)}
    </g>

    <!-- ITEM 2 (Top-Center: 1500, 540): Hand Holding Bauhaus Rose -->
    <g id="hand_02_holding_rose" transform="translate(1500, 550)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Rose Stem & Leaves -->
      <rect x="-8" y="-135" width="16" height="295" fill="${C.sage}"/>
      ${flatLeaf(-4, -32, 112, 30, -48, C.sage, C.sageLight)}
      ${flatLeaf(4, -52, 98, 26, 48, C.sageLight, C.sage)}
      ${flatRose(0, -142, 74, C.crimson, C.blush, C.gold)}
      <!-- Stylized Hand Gripping Stem -->
      <path d="M -165 82 L -28 82 C 28 82, 58 108, 58 142 C 58 176, 28 198, -28 198 L -165 198 Z" fill="${C.skinWarm}"/>
      <rect x="-185" y="72" width="76" height="136" rx="18" fill="${C.coral}"/>
      <rect x="-24" y="88" width="84" height="32" rx="16" fill="${C.skinLight}"/>
      <rect x="-24" y="124" width="80" height="30" rx="15" fill="${C.skinLight}"/>
      ${flatStar(155, -135, 30, C.gold)}
    </g>

    <!-- ITEM 3 (Top-Right: 2440, 540): Hand Presenting Love Letter -->
    <g id="hand_03_giving_love_letter" transform="translate(2440, 550)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Love Letter Envelope -->
      <g transform="translate(0, -48) rotate(-8)">
        <rect x="-165" y="-105" width="330" height="210" rx="18" fill="${C.creamDark}"/>
        <polygon points="-165,-105 165,-105 0,25" fill="${C.crimson}"/>
        <polygon points="0,-105 165,-105 0,25" fill="${C.coral}"/>
        <circle cx="0" cy="18" r="38" fill="${C.gold}"/>
        ${flatHeart(0, 21, 24, C.plum, C.crimson)}
      </g>
      <!-- Supporting Hand Below -->
      <path d="M -175 112 L 45 112 C 95 112, 118 142, 95 172 L -175 172 Z" fill="${C.skinLight}"/>
      <rect x="-195" y="102" width="78" height="82" rx="16" fill="${C.plum}"/>
      ${flatStar(175, -145, 28, C.gold)}
    </g>

    <!-- ITEM 4 (Bottom-Left: 560, 1460): Two Hands Clinking Coffee Mugs -->
    <g id="hand_04_clinking_mugs" transform="translate(560, 1470)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Left Tilted Mug & Sleeve -->
      <g transform="translate(-85, 35) rotate(14)">
        <rect x="-68" y="-75" width="136" height="145" rx="22" fill="${C.crimson}"/>
        <path d="M -68 -32 C -106 -32, -106 32, -68 32" fill="none" stroke="${C.gold}" stroke-width="18"/>
        <circle cx="0" cy="0" r="28" fill="${C.cream}"/>
      </g>
      <!-- Right Tilted Mug & Sleeve -->
      <g transform="translate(85, 35) rotate(-14)">
        <rect x="-68" y="-75" width="136" height="145" rx="22" fill="${C.blush}"/>
        <path d="M 68 -32 C 106 -32, 106 32, 68 32" fill="none" stroke="${C.gold}" stroke-width="18"/>
        <circle cx="0" cy="0" r="28" fill="${C.cream}"/>
      </g>
      <!-- Rising Love Heart & Sparkles -->
      ${flatHeart(0, -135, 68, C.crimson, C.coral)}
      ${flatStar(-95, -145, 26, C.gold)}
      ${flatStar(95, -145, 26, C.gold)}
    </g>

    <!-- ITEM 5 (Bottom-Center: 1500, 1460): Two Hands Framing a Split Heart -->
    <g id="hand_05_hands_forming_heart" transform="translate(1500, 1470)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Left Curved Hand & Cuff -->
      <path d="M -215 95 C -165 -95, -55 -135, -8 -45 C -48 -65, -105 -25, -115 95 Z" fill="${C.skinLight}"/>
      <rect x="-225" y="75" width="115" height="68" rx="18" transform="rotate(-14 -168 109)" fill="${C.plum}"/>
      <!-- Right Curved Hand & Cuff -->
      <path d="M 215 95 C 165 -95, 55 -135, 8 -45 C 48 -65, 105 -25, 115 95 Z" fill="${C.skinWarm}"/>
      <rect x="110" y="75" width="115" height="68" rx="18" transform="rotate(14 168 109)" fill="${C.coral}"/>
      <!-- Center Glowing Split Heart -->
      ${flatHeart(0, 12, 92, C.crimson, C.gold)}
      ${flatStar(0, -165, 34, C.gold)}
    </g>

    <!-- ITEM 6 (Bottom-Right: 2440, 1460): Cupped Hands Holding Gift Box -->
    <g id="hand_06_holding_gift_box" transform="translate(2440, 1470)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Miniature Luxury Valentine Gift Box -->
      <g transform="translate(0, -35)">
        <rect x="-92" y="-65" width="184" height="165" rx="14" fill="${C.plum}"/>
        <rect x="-20" y="-65" width="40" height="165" fill="${C.gold}"/>
        <rect x="-106" y="-102" width="212" height="44" rx="12" fill="${C.crimson}"/>
        <rect x="-20" y="-102" width="40" height="44" fill="${C.gold}"/>
        <path d="M 0 -102 C -42 -175, -118 -155, -88 -102 Z" fill="${C.gold}"/>
        <path d="M 0 -102 C 42 -175, 118 -155, 88 -102 Z" fill="${C.blush}"/>
      </g>
      <!-- Two Symmetrical Cupped Hands Cradling Gift -->
      <path d="M -215 115 L -95 75 L 0 115 L 95 75 L 215 115 L 185 175 L 0 175 L -185 175 Z" fill="${C.skinLight}"/>
      <rect x="-215" y="108" width="68" height="72" rx="16" fill="${C.sage}"/>
      <rect x="147" y="108" width="68" height="72" rx="16" fill="${C.sage}"/>
      ${flatStar(-155, -145, 28, C.gold)}
      ${flatStar(155, -145, 28, C.crimson)}
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S140: COUPLE STARGAZING TOGETHER ON PICNIC BLANKET SCENE HERO
// ============================================================================
function buildS140() {
  const body = `
  <g id="valentine_geometric_flat_couple_stargazing_picnic_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1775" rx="845" ry="52" fill="${C.creamDark}"/>

    <!-- Sculpted Deep Plum Night-Sky Arch Portal (Transparent Outside!) -->
    <path d="M 795 1745 L 795 925 C 795 495, 1115 245, 1500 245 C 1885 245, 2205 495, 2205 925 L 2205 1745 Z" fill="${C.plum}"/>
    <!-- Subtle Inner Gold Arch Trim -->
    <path d="M 845 1705 L 845 935 C 845 535, 1145 295, 1500 295 C 1855 295, 2155 535, 2155 935 L 2155 1705 Z" fill="none" stroke="${C.gold}" stroke-width="10"/>

    <!-- Glowing Crescent Moon & Starry Night Sky -->
    <g id="stargazing_sky">
      <circle cx="1500" cy="645" r="155" fill="${C.gold}"/>
      <circle cx="1568" cy="595" r="138" fill="${C.plum}"/>
      ${flatStar(1635, 585, 44, C.cream)}
      ${flatStar(1145, 615, 42, C.gold)}
      ${flatStar(1865, 685, 38, C.gold)}
      ${flatStar(1265, 445, 30, C.blush)}
      ${flatStar(1755, 455, 30, C.blush)}
      ${flatHeart(1500, 915, 68, C.crimson, C.coral)}
      <circle cx="1045" cy="835" r="14" fill="${C.cream}"/>
      <circle cx="1955" cy="855" r="14" fill="${C.cream}"/>
      <circle cx="1365" cy="785" r="10" fill="${C.gold}"/>
      <circle cx="1655" cy="795" r="10" fill="${C.gold}"/>
    </g>

    <!-- Rolling Mid-Century Botanical Hill Silhouette Inside Arch -->
    <path d="M 795 1445 C 1065 1335, 1345 1355, 1545 1415 C 1765 1485, 1985 1375, 2205 1425 L 2205 1745 L 795 1745 Z" fill="${C.sage}"/>
    <path d="M 795 1535 C 1125 1455, 1565 1495, 2205 1515 L 2205 1745 L 795 1745 Z" fill="${C.sageLight}"/>

    <!-- Geometric Checkered Picnic Blanket -->
    <path d="M 965 1745 L 1115 1535 L 1885 1535 L 2035 1745 Z" fill="${C.cream}"/>
    <path d="M 1035 1745 L 1165 1565 L 1835 1565 L 1965 1745 Z" fill="${C.crimson}"/>
    <rect x="1145" y="1615" width="710" height="28" fill="${C.blush}"/>
    <rect x="1085" y="1675" width="830" height="28" fill="${C.cream}"/>

    <!-- COUPLE SITTING SIDE-BY-SIDE LEANING SHOULDERS (CLEAR CONTRAST AGAINST NIGHT SKY) -->
    <g id="stargazing_couple" transform="translate(1500, 1465)">
      <!-- Soft Warm Moonlight Rim-Glow Behind Couple's Heads -->
      <circle cx="-68" cy="-115" r="84" fill="${C.gold}" opacity="0.22"/>
      <circle cx="62" cy="-98" r="80" fill="${C.gold}" opacity="0.22"/>

      <!-- Left Partner (Cream Sweater, Looking Up at Moon) -->
      <path d="M -195 195 C -195 25, -145 -35, -65 -35 C 15 -35, 45 25, 45 195 Z" fill="${C.cream}"/>
      <rect x="-86" y="-65" width="42" height="45" rx="14" fill="${C.skinWarm}"/>
      <circle cx="-68" cy="-118" r="68" fill="${C.skinWarm}"/>
      <!-- Crisp PlumMid Hair with Gold Hairband Accent -->
      <path d="M -138 -112 C -142 -195, -22 -208, 4 -142 C -26 -148, -76 -138, -96 -95 C -108 -72, -132 -82, -138 -112 Z" fill="${C.plumMid}"/>

      <!-- Right Partner (Coral Sweater, Leaning Gently Toward Partner) -->
      <path d="M -25 195 C -25 25, 25 -25, 105 -25 C 185 -25, 215 35, 215 195 Z" fill="${C.coral}"/>
      <rect x="44" y="-52" width="40" height="42" rx="14" fill="${C.skinLight}"/>
      <circle cx="62" cy="-102" r="64" fill="${C.skinLight}"/>
      <!-- Flowing PlumMid Hair & Bun with Gold Hair Tie -->
      <circle cx="132" cy="-136" r="34" fill="${C.plumMid}"/>
      <path d="M 128 -102 C 128 -178, 12 -188, -6 -122 C 26 -128, 72 -118, 92 -82 C 106 -62, 124 -75, 128 -102 Z" fill="${C.plumMid}"/>
      <circle cx="112" cy="-126" r="14" fill="${C.gold}"/>
    </g>

    <!-- Woven Picnic Basket & Warm Mugs on Blanket Edge -->
    <g id="picnic_basket_mini" transform="translate(1845, 1595)">
      <path d="M -68 -25 C -68 -105, 68 -105, 68 -25" fill="none" stroke="${C.plum}" stroke-width="14"/>
      <polygon points="-85,-25 85,-25 68,78 -68,78" fill="${C.gold}"/>
      <rect x="-94" y="-35" width="188" height="22" rx="11" fill="${C.coral}"/>
    </g>
    <g id="picnic_mug_left" transform="translate(1165, 1625)">
      <rect x="-32" y="-32" width="64" height="68" rx="12" fill="${C.gold}"/>
      <path d="M -32 -14 C -54 -14, -54 16, -32 16" fill="none" stroke="${C.cream}" stroke-width="10"/>
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// ASSET MANIFEST & GATE 1 AUTOMATED AUDIT + PUPPETEER VISUAL QC RENDERER
// ============================================================================
const ASSETS = [
  { id: 'S136', file: 'S136_valentine_geometric_flat_couple_umbrella_hearts_hero_vector.svg', build: buildS136 },
  { id: 'S137', file: 'S137_valentine_geometric_flat_couple_cafe_date_hero_vector.svg', build: buildS137 },
  { id: 'S138', file: 'S138_valentine_geometric_flat_couple_tandem_bicycle_hero_vector.svg', build: buildS138 },
  { id: 'S139', file: 'S139_valentine_geometric_flat_romantic_hand_gestures_pack_set_vector.svg', build: buildS139 },
  { id: 'S140', file: 'S140_valentine_geometric_flat_couple_stargazing_picnic_hero_vector.svg', build: buildS140 },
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
