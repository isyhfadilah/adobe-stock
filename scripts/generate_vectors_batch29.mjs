import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_29');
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
// S141: PARISIAN IRON TOWER & HOT AIR BALLOONS SUNSET ARCH HERO
// ============================================================================
function buildS141() {
  const body = `
  <g id="valentine_geometric_flat_paris_tower_balloons_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1775" rx="810" ry="48" fill="${C.creamDark}"/>

    <!-- Sculpted Sunset Arch Backdrop Portal (Transparent Outside!) -->
    <path d="M 855 1745 L 855 915 C 855 485, 1145 245, 1500 245 C 1855 245, 2145 485, 2145 915 L 2145 1745 Z" fill="${C.cream}"/>
    <!-- Sunset Blush Horizon Band & Giant Golden Sun -->
    <path d="M 855 1285 L 2145 1285 L 2145 1745 L 855 1745 Z" fill="${C.blush}" opacity="0.35"/>
    <circle cx="1500" cy="1085" r="345" fill="${C.gold}" opacity="0.85"/>
    <circle cx="1500" cy="1085" r="245" fill="${C.coral}" opacity="0.45"/>

    <!-- Soft Geometric Flat Clouds -->
    <path d="M 965 785 L 1225 785 C 1225 745, 1192 715, 1152 722 C 1138 682, 1072 678, 1052 718 C 1005 712, 965 745, 965 785 Z" fill="${C.creamDark}"/>
    <path d="M 1785 685 L 2015 685 C 2015 650, 1988 625, 1952 630 C 1938 595, 1882 592, 1864 628 C 1822 622, 1785 650, 1785 685 Z" fill="${C.creamDark}"/>

    <!-- Striped Romantic Hot Air Balloon (Top-Right Sky) -->
    <g id="paris_hot_air_balloon" transform="translate(1885, 865) scale(0.85)">
      <line x1="-26" y1="75" x2="-20" y2="118" stroke="${C.plum}" stroke-width="8"/>
      <line x1="26" y1="75" x2="20" y2="118" stroke="${C.plum}" stroke-width="8"/>
      <rect x="-32" y="116" width="64" height="44" rx="10" fill="${C.plum}"/>
      <path d="M 0 -165 C -96 -165, -124 -85, -102 -20 C -84 35, -48 56, -34 72 L 34 72 C 48 56, 84 35, 102 -20 C 124 -85, 96 -165, 0 -165 Z" fill="${C.crimson}"/>
      <path d="M 0 -165 C -46 -165, -62 -85, -52 -20 C -42 35, -24 56, -16 72 L 16 72 C 24 56, 42 35, 52 -20 C 62 -85, 46 -165, 0 -165 Z" fill="${C.cream}"/>
      <circle cx="0" cy="-52" r="34" fill="${C.gold}"/>
      ${flatHeart(0, -49, 24, C.crimson, C.coral)}
    </g>

    <!-- GEOMETRIC FLAT PARISIAN IRON TOWER (Daytime Architectural Silhouette) -->
    <g id="parisian_iron_tower" transform="translate(1500, 1745)">
      <!-- Spire Antenna -->
      <rect x="-10" y="-1285" width="20" height="115" rx="10" fill="${C.plum}"/>
      <circle cx="0" cy="-1205" r="24" fill="${C.gold}"/>
      <!-- Upper Tower Shaft (Split Plum / PlumMid) -->
      <polygon points="-24,-1175 0,-1175 0,-645 -86,-645" fill="${C.plum}"/>
      <polygon points="0,-1175 24,-1175 86,-645 0,-645" fill="${C.plumMid}"/>
      <!-- Middle Tower Taper -->
      <polygon points="-108,-645 0,-645 0,-365 -195,-365" fill="${C.plum}"/>
      <polygon points="0,-645 108,-645 195,-365 0,-365" fill="${C.plumMid}"/>
      <!-- Lower Tower Base Legs -->
      <polygon points="-225,-365 0,-365 0,0 -335,0" fill="${C.plum}"/>
      <polygon points="0,-365 225,-365 335,0 0,0" fill="${C.plumMid}"/>
      <!-- Cutout Center Arches & Geometric Lattice Windows -->
      <path d="M -185 0 A 185 215 0 0 1 185 0 Z" fill="${C.cream}"/>
      <path d="M -185 0 A 185 215 0 0 1 185 0 Z" fill="${C.blush}" opacity="0.35"/>
      <polygon points="-95,-365 95,-365 54,-615 -54,-615" fill="${C.gold}" opacity="0.72"/>
      <!-- Cross-Bracing Geometric Bars -->
      <line x1="-84" y1="-395" x2="54" y2="-595" stroke="${C.plum}" stroke-width="14"/>
      <line x1="84" y1="-395" x2="-54" y2="-595" stroke="${C.plum}" stroke-width="14"/>
      <!-- Two Viewing Deck Platforms -->
      <rect x="-245" y="-385" width="490" height="44" rx="14" fill="${C.gold}"/>
      <rect x="-132" y="-665" width="264" height="36" rx="12" fill="${C.gold}"/>
      <rect x="-46" y="-1145" width="92" height="28" rx="10" fill="${C.gold}"/>
    </g>

    <!-- Flanking Parisian Cypress & Botanical Park Trees -->
    <g id="paris_park_trees">
      <path d="M 965 1745 C 935 1545, 975 1385, 1025 1335 C 1075 1385, 1115 1545, 1085 1745 Z" fill="${C.sage}"/>
      <path d="M 1025 1335 C 1075 1385, 1115 1545, 1085 1745 L 1025 1745 Z" fill="${C.sageLight}"/>
      <path d="M 1915 1745 C 1885 1545, 1925 1385, 1975 1335 C 2025 1385, 2065 1545, 2035 1745 Z" fill="${C.sage}"/>
      <path d="M 1975 1335 C 2025 1385, 2065 1545, 2035 1745 L 1975 1745 Z" fill="${C.sageLight}"/>
      <circle cx="895" cy="1665" r="82" fill="${C.sageLight}"/>
      <circle cx="2105" cy="1665" r="82" fill="${C.sage}"/>
    </g>

    <!-- Floating Romantic Hearts & Sparkles -->
    ${flatHeart(1125, 925, 72, C.crimson, C.coral, -14)}
    ${flatHeart(1500, 365, 64, C.crimson, C.blush)}
    ${flatStar(1245, 585, 42, C.gold)}
    ${flatStar(1765, 545, 42, C.gold)}
    <circle cx="1015" cy="1125" r="16" fill="${C.crimson}"/>
    <circle cx="1985" cy="1145" r="16" fill="${C.gold}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S142: ROMANTIC VENETIAN GONDOLA ON MOONLIT CANAL HERO
// ============================================================================
function buildS142() {
  const body = `
  <g id="valentine_geometric_flat_venetian_gondola_canal_hero">
    <!-- Subtle Ground Shadow -->
    <ellipse cx="1500" cy="1775" rx="920" ry="44" fill="${C.creamDark}"/>

    <!-- Background Glowing Full Moon & Venetian Arch Bridge Silhouette -->
    <circle cx="1500" cy="795" r="325" fill="${C.gold}"/>
    <circle cx="1500" cy="795" r="265" fill="${C.cream}" opacity="0.35"/>

    <!-- Venetian Stone Arch Bridge Behind Gondola -->
    <g id="venetian_arch_bridge">
      <path d="M 885 1385 L 2115 1385 L 2115 1135 C 1855 1035, 1145 1035, 885 1135 Z" fill="${C.creamDark}"/>
      <!-- Bridge Arch Opening -->
      <path d="M 1115 1385 A 385 265 0 0 1 1885 1385 Z" fill="${C.cream}"/>
      <!-- Bridge Balustrade Top Rail -->
      <path d="M 875 1125 C 1145 1020, 1855 1020, 2125 1125" fill="none" stroke="${C.coral}" stroke-width="24" stroke-linecap="round"/>
      <!-- Bridge Lantern Posts -->
      <rect x="965" y="995" width="16" height="105" fill="${C.plum}"/>
      <circle cx="973" cy="985" r="24" fill="${C.gold}"/>
      <rect x="2019" y="995" width="16" height="105" fill="${C.plum}"/>
      <circle cx="2027" cy="985" r="24" fill="${C.gold}"/>
    </g>

    <!-- SLEEK VENETIAN GONDOLA BOAT -->
    <g id="venetian_gondola" transform="translate(1500, 1375)">
      <!-- Plush Crimson Velvet Passenger Seat & Blush Cushion -->
      <path d="M -225 0 L -225 -165 C -225 -215, -165 -235, -115 -235 L 115 -235 C 165 -235, 225 -215, 225 -165 L 225 0 Z" fill="${C.crimson}"/>
      <rect x="-155" y="-135" width="310" height="135" rx="34" fill="${C.blush}"/>
      ${flatHeart(0, -68, 56, C.cream, C.gold)}

      <!-- Gondola Bow Lantern Hanging on Left Prow -->
      <rect x="-565" y="-235" width="14" height="165" fill="${C.gold}"/>
      <circle cx="-558" cy="-245" r="44" fill="${C.gold}" opacity="0.35"/>
      <rect x="-582" y="-275" width="48" height="62" rx="14" fill="${C.gold}"/>
      <rect x="-592" y="-282" width="68" height="14" rx="7" fill="${C.plum}"/>

      <!-- Sleek Curved Plum Gondola Hull -->
      <path d="M -795 -145 C -765 -55, -665 15, -515 15 L 515 15 C 665 15, 765 -55, 795 -145 C 815 -75, 755 155, 535 195 L -535 195 C -755 155, -815 -75, -795 -145 Z" fill="${C.plum}"/>
      <!-- Gold Decorative Hull Stripe -->
      <path d="M -695 45 L 695 45 L 665 75 L -665 75 Z" fill="${C.gold}"/>
      <!-- Iconic Venetian Bow Ornament (Ferro) on Right Prow -->
      <path d="M 795 -145 C 835 -235, 895 -255, 925 -215 C 895 -195, 865 -195, 845 -145 Z" fill="${C.gold}"/>
      <!-- Wooden Oar Resting on Left Stern -->
      <line x1="-385" y1="-195" x2="-695" y2="185" stroke="${C.coral}" stroke-width="20" stroke-linecap="round"/>
    </g>

    <!-- Rhythmic Layered Geometric Canal Waves -->
    <g id="venetian_canal_waves">
      <path d="M 625 1565 Q 775 1505 925 1565 T 1225 1565 T 1525 1565 T 1825 1565 T 2125 1565 T 2375 1565 L 2375 1745 L 625 1745 Z" fill="${C.sage}"/>
      <path d="M 685 1645 Q 835 1595 985 1645 T 1285 1645 T 1585 1645 T 1885 1645 T 2185 1645 L 2315 1745 L 685 1745 Z" fill="${C.sageLight}"/>
      <rect x="945" y="1695" width="245" height="14" rx="7" fill="${C.cream}"/>
      <rect x="1365" y="1675" width="325" height="14" rx="7" fill="${C.gold}"/>
      <rect x="1825" y="1705" width="215" height="14" rx="7" fill="${C.cream}"/>
    </g>

    <!-- Floating Romantic Hearts & Night Stars -->
    ${flatHeart(1500, 795, 112, C.crimson, C.coral)}
    ${flatStar(1055, 585, 48, C.gold)}
    ${flatStar(1945, 585, 48, C.gold)}
    ${flatStar(1245, 415, 36, C.blush)}
    ${flatStar(1755, 415, 36, C.blush)}
    <circle cx="885" cy="785" r="16" fill="${C.crimson}"/>
    <circle cx="2115" cy="785" r="16" fill="${C.crimson}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S143: VINTAGE RETRO MOTOR SCOOTER WITH ROSES & HEART BALLOONS HERO
// ============================================================================
function buildS143() {
  const tire = (cx, cy, r) => `
    <g transform="translate(${cx},${cy})">
      <circle cx="0" cy="0" r="${r}" fill="${C.plum}"/>
      <circle cx="0" cy="0" r="${(r * 0.66).toFixed(1)}" fill="${C.cream}"/>
      <circle cx="0" cy="0" r="${(r * 0.42).toFixed(1)}" fill="${C.gold}"/>
      <circle cx="0" cy="0" r="${(r * 0.16).toFixed(1)}" fill="${C.plum}"/>
    </g>`;

  const body = `
  <g id="valentine_geometric_flat_retro_scooter_roses_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1765" rx="920" ry="48" fill="${C.creamDark}"/>

    <!-- Trailing Heart Balloons Tied to Rear Rack -->
    <g id="scooter_balloons">
      <path d="M 885 1145 C 765 965, 725 785, 735 615" fill="none" stroke="${C.plumMid}" stroke-width="8"/>
      <path d="M 885 1145 C 835 955, 895 795, 925 655" fill="none" stroke="${C.plumMid}" stroke-width="8"/>
      <path d="M 885 1145 C 715 995, 625 895, 595 765" fill="none" stroke="${C.plumMid}" stroke-width="8"/>
      ${flatHeart(735, 545, 118, C.crimson, C.coral, -12)}
      ${flatHeart(935, 605, 94, C.blush, C.gold, 10)}
      ${flatHeart(595, 705, 88, C.coral, C.crimson, -18)}
    </g>

    <!-- Front & Rear Whitewall Tires -->
    ${tire(1055, 1555, 185)}
    ${tire(2015, 1555, 185)}

    <!-- Rear Luggage Rack with Gift Box & Rose Bouquet -->
    <g id="scooter_rear_cargo" transform="translate(885, 1075)">
      <!-- Botanical Roses Peeking Behind Gift -->
      ${flatLeaf(-45, -75, 155, 42, -38, C.sage, C.sageLight)}
      ${flatLeaf(45, -75, 155, 42, 38, C.sage, C.sageLight)}
      ${flatRose(-48, -108, 62, C.crimson, C.blush, C.gold)}
      ${flatRose(42, -98, 56, C.coral, C.blush, C.gold)}
      <!-- Ribboned Gift Box -->
      <rect x="-92" y="-65" width="184" height="145" rx="16" fill="${C.blush}"/>
      <rect x="-22" y="-65" width="44" height="145" fill="${C.gold}"/>
      <rect x="-102" y="-82" width="204" height="32" rx="10" fill="${C.plum}"/>
      <rect x="-22" y="-82" width="44" height="32" fill="${C.gold}"/>
      <!-- Metal Rear Rack Frame & Physical Mounting Struts to Fender -->
      <line x1="-45" y1="88" x2="48" y2="195" stroke="${C.plum}" stroke-width="18" stroke-linecap="round"/>
      <line x1="65" y1="88" x2="145" y2="145" stroke="${C.plum}" stroke-width="18" stroke-linecap="round"/>
      <rect x="-115" y="75" width="230" height="22" rx="11" fill="${C.plum}"/>
    </g>

    <!-- SCULPTED VINTAGE RETRO SCOOTER BODY -->
    <g id="retro_scooter_body">
      <!-- Rear Curved Fender & Engine Cowling (Split Crimson / Coral) -->
      <path d="M 855 1555 C 855 1295, 1015 1175, 1295 1175 L 1465 1175 L 1465 1555 Z" fill="${C.crimson}"/>
      <path d="M 1055 1215 C 1225 1215, 1345 1295, 1365 1445 L 915 1445 C 935 1295, 985 1215, 1055 1215 Z" fill="${C.coral}"/>
      <!-- Horizontal Gold Vent Stripes on Rear Cowling -->
      <rect x="985" y="1315" width="165" height="16" rx="8" fill="${C.gold}"/>
      <rect x="965" y="1355" width="185" height="16" rx="8" fill="${C.gold}"/>

      <!-- Floorboard Step-Through Deck -->
      <rect x="1325" y="1475" width="495" height="72" rx="24" fill="${C.plum}"/>
      <rect x="1365" y="1465" width="415" height="22" rx="11" fill="${C.gold}"/>

      <!-- Front Leg Shield & Steering Column (Crimson / Coral) -->
      <path d="M 1735 1515 L 1825 935 L 1955 935 L 1915 1515 Z" fill="${C.crimson}"/>
      <path d="M 1825 935 L 1955 935 L 1935 1285 L 1785 1285 Z" fill="${C.coral}"/>
      <!-- Front Mudguard Over Front Tire -->
      <path d="M 1815 1535 C 1815 1325, 2175 1325, 2215 1505 L 1995 1505 Z" fill="${C.crimson}"/>
      <rect x="1965" y="1365" width="85" height="18" rx="9" fill="${C.gold}"/>

      <!-- Leather Saddle Seat -->
      <path d="M 1045 1175 C 1045 1095, 1145 1075, 1295 1075 L 1465 1095 C 1515 1105, 1515 1175, 1465 1175 Z" fill="${C.plum}"/>
      <rect x="1115" y="1145" width="325" height="16" rx="8" fill="${C.plumMid}"/>

      <!-- Handlebar, Retro Round Headlight & Rearview Mirror -->
      <line x1="1845" y1="935" x2="1775" y2="795" stroke="${C.plum}" stroke-width="14" stroke-linecap="round"/>
      <circle cx="1765" cy="785" r="36" fill="${C.gold}"/>
      <circle cx="1765" cy="785" r="22" fill="${C.cream}"/>
      <rect x="1795" y="885" width="165" height="72" rx="36" fill="${C.plum}"/>
      <!-- Glowing Round Headlight -->
      <path d="M 1955 875 C 2025 875, 2025 985, 1955 985 Z" fill="${C.gold}"/>
      <path d="M 1975 892 C 2015 892, 2015 968, 1975 968 Z" fill="${C.cream}"/>
      <!-- Side Heart Emblem on Front Shield -->
      ${flatHeart(1865, 1145, 58, C.cream, C.gold)}
    </g>

    <!-- Floating Sparkles -->
    ${flatStar(1455, 765, 48, C.gold)}
    ${flatStar(2235, 925, 44, C.gold)}
    <circle cx="1615" cy="645" r="16" fill="${C.blush}"/>
    <circle cx="2185" cy="1165" r="18" fill="${C.crimson}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S144: SET OF 6 HONEYMOON & ROMANTIC GETAWAY ICONS (3x2 MATCHING MEDALLIONS)
// ============================================================================
function buildS144() {
  const body = `
  <g id="valentine_geometric_flat_honeymoon_getaway_pack_set">
    <!-- ITEM 1 (Top-Left: 560, 540): Retro Travel Suitcase with Heart Tag -->
    <g id="travel_01_vintage_suitcase" transform="translate(560, 550)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Handle -->
      <path d="M -58 -115 L -58 -155 C -58 -175, 58 -175, 58 -155 L 58 -115" fill="none" stroke="${C.plum}" stroke-width="22"/>
      <!-- Suitcase Body (Split Crimson / Coral) -->
      <rect x="-185" y="-115" width="370" height="275" rx="34" fill="${C.crimson}"/>
      <path d="M 0 -115 L 151 -115 Q 185 -115 185 -81 L 185 126 Q 185 160 151 160 L 0 160 Z" fill="${C.coral}"/>
      <!-- Gold Leather Straps & Corner Guards -->
      <rect x="-118" y="-115" width="36" height="275" fill="${C.gold}"/>
      <rect x="82" y="-115" width="36" height="275" fill="${C.gold}"/>
      <rect x="-185" y="-115" width="46" height="46" rx="14" fill="${C.plum}"/>
      <rect x="139" y="-115" width="46" height="46" rx="14" fill="${C.plum}"/>
      <rect x="-185" y="114" width="46" height="46" rx="14" fill="${C.plum}"/>
      <rect x="139" y="114" width="46" height="46" rx="14" fill="${C.plum}"/>
      <!-- Center Travel Heart Sticker -->
      <circle cx="0" cy="22" r="56" fill="${C.cream}"/>
      ${flatHeart(0, 26, 38, C.plum, C.crimson)}
      ${flatStar(175, -145, 28, C.gold)}
    </g>

    <!-- ITEM 2 (Top-Center: 1500, 540): Passport & Boarding Pass -->
    <g id="travel_02_passport_tickets" transform="translate(1500, 550)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Protruding Blush & Gold Boarding Pass (Back Right) -->
      <g transform="translate(48, -32) rotate(14)">
        <rect x="-115" y="-155" width="230" height="310" rx="22" fill="${C.blush}"/>
        <rect x="-115" y="-155" width="230" height="58" rx="16" fill="${C.gold}"/>
        <rect x="-82" y="-65" width="164" height="16" rx="8" fill="${C.cream}"/>
        <rect x="-82" y="-32" width="118" height="16" rx="8" fill="${C.cream}"/>
      </g>
      <!-- Front Plum Passport Booklet -->
      <g transform="translate(-45, 22) rotate(-8)">
        <rect x="-125" y="-162" width="250" height="324" rx="24" fill="${C.plum}"/>
        <rect x="-98" y="-135" width="196" height="270" rx="14" fill="none" stroke="${C.gold}" stroke-width="8"/>
        <circle cx="0" cy="-18" r="56" fill="${C.plumMid}"/>
        ${flatHeart(0, -14, 42, C.gold, C.coral)}
        <rect x="-65" y="75" width="130" height="14" rx="7" fill="${C.gold}"/>
      </g>
    </g>

    <!-- ITEM 3 (Top-Right: 2440, 540): Instant Travel Photo Snapshot -->
    <g id="travel_03_instant_photo_frame" transform="translate(2440, 550)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <g transform="rotate(-7)">
        <!-- Crisp CreamDark Instant Photo Border -->
        <rect x="-158" y="-175" width="316" height="358" rx="20" fill="${C.creamDark}"/>
        <!-- Photo Window (Plum Sky + Sunset + Mountains) -->
        <rect x="-132" y="-148" width="264" height="238" rx="10" fill="${C.plum}"/>
        <circle cx="48" cy="-78" r="44" fill="${C.gold}"/>
        <polygon points="-132,90 -42,-28 48,90" fill="${C.coral}"/>
        <polygon points="-18,90 68,-12 132,90" fill="${C.crimson}"/>
        <!-- Bottom Margin Heart Stamp -->
        ${flatHeart(0, 134, 34, C.crimson, C.coral)}
      </g>
      <!-- Gold Pushpin at Top -->
      <circle cx="0" cy="-168" r="24" fill="${C.gold}"/>
      <circle cx="0" cy="-168" r="10" fill="${C.crimson}"/>
      ${flatStar(185, -135, 28, C.gold)}
    </g>

    <!-- ITEM 4 (Bottom-Left: 560, 1460): Brass Travel Compass with Heart Needle -->
    <g id="travel_04_compass_heart" transform="translate(560, 1470)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Top Compass Ring -->
      <circle cx="0" cy="-188" r="32" fill="none" stroke="${C.gold}" stroke-width="16"/>
      <!-- Compass Body -->
      <circle cx="0" cy="10" r="172" fill="${C.gold}"/>
      <circle cx="0" cy="10" r="144" fill="${C.plum}"/>
      <circle cx="0" cy="10" r="124" fill="${C.cream}"/>
      <!-- Cardinal Tick Marks -->
      <rect x="-6" y="-108" width="12" height="26" rx="6" fill="${C.plum}"/>
      <rect x="-6" y="102" width="12" height="26" rx="6" fill="${C.plum}"/>
      <rect x="-118" y="4" width="26" height="12" rx="6" fill="${C.plum}"/>
      <rect x="92" y="4" width="26" height="12" rx="6" fill="${C.plum}"/>
      <!-- Diagonal Compass Needle -->
      <g transform="translate(0, 10) rotate(32)">
        <polygon points="0,-95 26,0 -26,0" fill="${C.crimson}"/>
        <polygon points="0,95 26,0 -26,0" fill="${C.plum}"/>
        <circle cx="0" cy="0" r="22" fill="${C.gold}"/>
      </g>
      ${flatHeart(155, -135, 42, C.crimson, C.blush, 14)}
    </g>

    <!-- ITEM 5 (Bottom-Center: 1500, 1460): Resort Sunset Cocktail -->
    <g id="travel_05_tropical_cocktail" transform="translate(1500, 1475)">
      <circle cx="0" cy="-15" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Citrus Wheel on Rim -->
      <circle cx="-118" cy="-115" r="56" fill="${C.gold}"/>
      <circle cx="-118" cy="-115" r="38" fill="${C.cream}"/>
      <!-- Mini Cocktail Parasol -->
      <g transform="translate(72, -125) rotate(22)">
        <rect x="-4" y="-65" width="8" height="145" fill="${C.plum}"/>
        <path d="M -78 -32 C -78 -88, 78 -88, 78 -32 Z" fill="${C.crimson}"/>
        <path d="M -32 -32 C -32 -88, 32 -88, 32 -32 Z" fill="${C.blush}"/>
      </g>
      <!-- Martini / Resort Glass -->
      <polygon points="-138,-115 138,-115 0,45" fill="${C.creamDark}"/>
      <polygon points="-112,-85 112,-85 0,32" fill="${C.coral}"/>
      <polygon points="-78,-48 78,-48 0,32" fill="${C.crimson}"/>
      <rect x="-10" y="38" width="20" height="145" fill="${C.plum}"/>
      <rect x="-78" y="175" width="156" height="22" rx="11" fill="${C.plum}"/>
      ${flatHeart(0, -148, 36, C.blush, C.crimson)}
    </g>

    <!-- ITEM 6 (Bottom-Right: 2440, 1460): Desk Globe with Heart Pin -->
    <g id="travel_06_globe_heart_route" transform="translate(2440, 1470)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Gold Stand Base & Meridian Arc -->
      <path d="M 0 -178 A 168 168 0 0 1 0 158" fill="none" stroke="${C.gold}" stroke-width="20" stroke-linecap="round"/>
      <rect x="-12" y="152" width="24" height="44" fill="${C.plum}"/>
      <path d="M -88 212 C -88 182, 88 182, 88 212 Z" fill="${C.plum}"/>
      <!-- Globe Sphere (Deep Plum Ocean + Sage Continents) -->
      <circle cx="0" cy="-10" r="138" fill="${C.plum}"/>
      <path d="M -98 -68 C -65 -98, -12 -92, 12 -52 C 28 -25, -18 12, -55 18 C -92 24, -122 -28, -98 -68 Z" fill="${C.sage}"/>
      <path d="M 28 18 C 68 -12, 118 8, 108 58 C 98 98, 42 108, 18 78 C 2 58, 8 34, 28 18 Z" fill="${C.sageLight}"/>
      <!-- Destination Heart Pin -->
      ${flatHeart(-18, -32, 46, C.crimson, C.gold)}
      ${flatStar(-165, -145, 28, C.gold)}
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S145: HONEYMOON STACKED VINTAGE LUGGAGE, DESK GLOBE & BALLOONS HERO
// ============================================================================
function buildS145() {
  const body = `
  <g id="valentine_geometric_flat_vintage_luggage_stack_globe_hero">
    <!-- Subtle Ground Shadow -->
    <ellipse cx="1500" cy="1775" rx="870" ry="52" fill="${C.creamDark}"/>

    <!-- Floating Heart Balloons Tied to Suitcase Handle -->
    <g id="luggage_balloons">
      <path d="M 1925 1135 C 2045 925, 2095 745, 2085 575" fill="none" stroke="${C.plumMid}" stroke-width="8"/>
      <path d="M 1925 1135 C 2115 955, 2225 835, 2265 695" fill="none" stroke="${C.plumMid}" stroke-width="8"/>
      ${flatHeart(2085, 515, 118, C.crimson, C.coral, 10)}
      ${flatHeart(2275, 645, 92, C.blush, C.gold, 18)}
    </g>

    <!-- Background Botanical Leaves & Rose -->
    ${flatLeaf(865, 1595, 295, 72, -48, C.sage, C.sageLight)}
    ${flatLeaf(2085, 1595, 285, 68, 48, C.sage, C.sageLight)}
    ${flatRose(885, 1645, 86, C.crimson, C.blush, C.gold)}

    <!-- BOTTOM LARGE SUITCASE (Deep Plum with Gold Straps & Corner Guards) -->
    <g id="suitcase_bottom" transform="translate(1485, 1525)">
      <rect x="-525" y="-175" width="1050" height="350" rx="38" fill="${C.plum}"/>
      <path d="M 0 -175 L 487 -175 Q 525 -175 525 -137 L 525 137 Q 525 175 487 175 L 0 175 Z" fill="${C.plumMid}"/>
      <!-- Gold Straps -->
      <rect x="-345" y="-175" width="64" height="350" fill="${C.gold}"/>
      <rect x="281" y="-175" width="64" height="350" fill="${C.gold}"/>
      <!-- Corner Protectors -->
      <rect x="-525" y="-175" width="68" height="68" rx="18" fill="${C.coral}"/>
      <rect x="457" y="-175" width="68" height="68" rx="18" fill="${C.coral}"/>
      <rect x="-525" y="107" width="68" height="68" rx="18" fill="${C.coral}"/>
      <rect x="457" y="107" width="68" height="68" rx="18" fill="${C.coral}"/>
      <!-- Vintage Travel Sticker & Heart Tag -->
      <circle cx="-115" cy="0" r="78" fill="${C.cream}"/>
      ${flatHeart(-115, 6, 54, C.crimson, C.coral)}
      <rect x="65" y="-48" width="155" height="96" rx="18" fill="${C.blush}"/>
      ${flatStar(142, 0, 28, C.cream)}
    </g>

    <!-- MIDDLE SUITCASE (Crimson / Coral Split, Slightly Offset Left) -->
    <g id="suitcase_middle" transform="translate(1425, 1195)">
      <!-- Side Handle -->
      <path d="M 415 -48 L 475 -48 C 495 -48, 495 48, 475 48 L 415 48" fill="none" stroke="${C.plum}" stroke-width="24"/>
      <rect x="-425" y="-155" width="850" height="310" rx="36" fill="${C.crimson}"/>
      <path d="M 0 -155 L 389 -155 Q 425 -155 425 -119 L 425 119 Q 425 155 389 155 L 0 155 Z" fill="${C.coral}"/>
      <rect x="-265" y="-155" width="54" height="310" fill="${C.cream}"/>
      <rect x="211" y="-155" width="54" height="310" fill="${C.cream}"/>
      <!-- Gold Buckles -->
      <rect x="-275" y="-32" width="74" height="64" rx="14" fill="${C.gold}"/>
      <rect x="201" y="-32" width="74" height="64" rx="14" fill="${C.gold}"/>
      <!-- Center Diamond Emblem -->
      <polygon points="0,-78 78,0 0,78 -78,0" fill="${C.plum}"/>
      ${flatHeart(0, 4, 42, C.gold, C.blush)}
    </g>

    <!-- TOP MINI VANITY CASE (Blush / Cream, Resting Above Middle Suitcase) -->
    <g id="suitcase_top" transform="translate(1245, 915)">
      <path d="M -78 -125 L -78 -175 C -78 -195, 78 -195, 78 -175 L 78 -125" fill="none" stroke="${C.plum}" stroke-width="24"/>
      <rect x="-235" y="-125" width="470" height="250" rx="32" fill="${C.blush}"/>
      <rect x="-235" y="-22" width="470" height="34" fill="${C.gold}"/>
      <rect x="-52" y="-38" width="104" height="66" rx="16" fill="${C.plum}"/>
      <circle cx="0" cy="-5" r="16" fill="${C.gold}"/>
    </g>

    <!-- BRASS DESK GLOBE PERCHED ON RIGHT SIDE OF MIDDLE SUITCASE -->
    <g id="luggage_desk_globe" transform="translate(1735, 815)">
      <path d="M 0 -225 A 212 212 0 0 1 0 198" fill="none" stroke="${C.gold}" stroke-width="24" stroke-linecap="round"/>
      <rect x="-16" y="192" width="32" height="44" fill="${C.plum}"/>
      <path d="M -112 245 C -112 212, 112 212, 112 245 Z" fill="${C.plum}"/>
      <circle cx="0" cy="-14" r="172" fill="${C.plum}"/>
      <path d="M -122 -85 C -82 -122, -16 -115, 16 -65 C 34 -32, -22 16, -68 24 C -114 32, -152 -34, -122 -85 Z" fill="${C.sage}"/>
      <path d="M 34 22 C 85 -16, 148 10, 134 72 C 122 122, 54 134, 22 96 C 2 72, 10 42, 34 22 Z" fill="${C.sageLight}"/>
      ${flatHeart(-22, -42, 58, C.crimson, C.gold)}
    </g>

    <!-- Floating Sparkles & Hearts -->
    ${flatStar(1245, 545, 52, C.gold)}
    ${flatStar(845, 865, 44, C.gold)}
    ${flatHeart(995, 685, 64, C.crimson, C.blush, -14)}
    <circle cx="1475" cy="465" r="18" fill="${C.blush}"/>
    <circle cx="2225" cy="1065" r="18" fill="${C.gold}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// ASSET MANIFEST & GATE 1 AUTOMATED AUDIT + PUPPETEER VISUAL QC RENDERER
// ============================================================================
const ASSETS = [
  { id: 'S141', file: 'S141_valentine_geometric_flat_paris_tower_balloons_hero_vector.svg', build: buildS141 },
  { id: 'S142', file: 'S142_valentine_geometric_flat_venetian_gondola_canal_hero_vector.svg', build: buildS142 },
  { id: 'S143', file: 'S143_valentine_geometric_flat_retro_scooter_roses_hero_vector.svg', build: buildS143 },
  { id: 'S144', file: 'S144_valentine_geometric_flat_honeymoon_getaway_pack_set_vector.svg', build: buildS144 },
  { id: 'S145', file: 'S145_valentine_geometric_flat_vintage_luggage_stack_globe_hero_vector.svg', build: buildS145 },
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
