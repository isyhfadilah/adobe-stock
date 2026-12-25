import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_11');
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

function leafSvg(x, y, len, wid, rotDeg, fill, stroke = '#2A1F1A', sw = 4) {
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">
    <path d="M 0 0 C ${(-wid).toFixed(1)} ${(-len * 0.3).toFixed(1)}, ${(-wid * 0.85).toFixed(1)} ${(-len * 0.78).toFixed(1)}, 0 ${(-len).toFixed(1)} C ${(wid * 0.85).toFixed(1)} ${(-len * 0.78).toFixed(1)}, ${wid.toFixed(1)} ${(-len * 0.3).toFixed(1)}, 0 0 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M 0 -5 L 0 ${(-len * 0.82).toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="${(sw * 0.65).toFixed(1)}" stroke-linecap="round"/>
  </g>`;
}

// ============================================================================
// S51: Hero Ceramic Bowl of Opor Ayam & Sliced Ketupat (Mode 1 Single Hero)
// ============================================================================
function buildS51() {
  const defs = `
    <linearGradient id="s51_bowl" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#1E5F63"/>
      <stop offset="40%" stop-color="#358C8F"/>
      <stop offset="80%" stop-color="#226B6E"/>
      <stop offset="100%" stop-color="#144548"/>
    </linearGradient>
    <radialGradient id="s51_curry" cx="50%" cy="48%" r="55%">
      <stop offset="0%" stop-color="#FFF4C2"/>
      <stop offset="65%" stop-color="#F2CF72"/>
      <stop offset="100%" stop-color="#D9A842"/>
    </radialGradient>
    <linearGradient id="s51_chicken" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7DFB2"/>
      <stop offset="55%" stop-color="#DDA864"/>
      <stop offset="100%" stop-color="#B07234"/>
    </linearGradient>
    <linearGradient id="s51_gold" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#D4A039"/>
      <stop offset="50%" stop-color="#F7DC88"/>
      <stop offset="100%" stop-color="#9A6C1E"/>
    </linearGradient>`;

  // Crispy fried shallots scattered on curry
  const shallots = [
    [1365, 865, -22], [1455, 815, 18], [1565, 855, -14], [1645, 925, 32],
    [1415, 975, 12], [1525, 1015, -28], [1295, 945, 25], [1695, 835, -15],
  ]
    .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="20" ry="9" transform="rotate(${r} ${x} ${y})" fill="#8C481E" stroke="#2A1F1A" stroke-width="3.5"/>`)
    .join('\n');

  const body = `
  <g id="hero_opor_ayam_ketupat_bowl">
    <!-- Ceramic Bowl Lower Body & Foot -->
    <g id="ceramic_bowl_base">
      <rect x="1175" y="1595" width="650" height="88" rx="28" fill="#144548" stroke="#231D1A" stroke-width="11"/>
      <path d="M 755 955 L 2245 955 C 2215 1415, 1945 1625, 1500 1625 C 1055 1625, 785 1415, 755 955 Z" fill="url(#s51_bowl)" stroke="#231D1A" stroke-width="12" stroke-linejoin="round"/>
      <!-- Decorative Gold Wave Trim on Bowl Exterior -->
      <path d="M 855 1195 Q 1500 1325 2145 1195" fill="none" stroke="url(#s51_gold)" stroke-width="14" stroke-linecap="round"/>
      <path d="M 925 1315 Q 1500 1435 2075 1315" fill="none" stroke="#F7DC88" stroke-width="7" stroke-dasharray="24 18" stroke-linecap="round"/>
    </g>

    <!-- Bowl Rim & Creamy Golden Opor Curry Surface -->
    <g id="opor_curry_surface">
      <ellipse cx="1500" cy="955" rx="745" ry="255" fill="#FAF4E8" stroke="#231D1A" stroke-width="12"/>
      <ellipse cx="1500" cy="965" rx="685" ry="218" fill="url(#s51_curry)" stroke="#B8882C" stroke-width="7"/>
      <!-- Subtle Oil Sheen Droplets -->
      <ellipse cx="1115" cy="995" rx="44" ry="18" fill="#FFF9DE" opacity="0.65"/>
      <ellipse cx="1875" cy="945" rx="52" ry="20" fill="#FFF9DE" opacity="0.65"/>
    </g>

    <!-- Braised Chicken Drumstick & Thigh -->
    <g id="opor_chicken_pieces">
      <!-- Drumstick Bone -->
      <path d="M 1015 745 L 1145 815 L 1115 865 L 985 795 Z" fill="#FAF3E8" stroke="#231D1A" stroke-width="8" stroke-linejoin="round"/>
      <circle cx="985" cy="765" r="28" fill="#FAF3E8" stroke="#231D1A" stroke-width="8"/>
      <circle cx="1015" cy="738" r="24" fill="#FAF3E8" stroke="#231D1A" stroke-width="8"/>
      <!-- Plump Chicken Drumstick Meat -->
      <path d="M 1115 805 C 1185 715, 1385 715, 1455 815 C 1495 885, 1445 975, 1325 995 C 1205 1015, 1085 925, 1115 805 Z" fill="url(#s51_chicken)" stroke="#231D1A" stroke-width="10" stroke-linejoin="round"/>
      <path d="M 1215 815 Q 1305 785 1375 835" fill="none" stroke="#FFF4D8" stroke-width="9" stroke-linecap="round" opacity="0.65"/>
    </g>

    <!-- Half-Cut Boiled Egg (Telur Pindang) -->
    <g id="boiled_egg_half" transform="translate(1745, 835) rotate(14)">
      <ellipse cx="0" cy="0" rx="145" ry="105" fill="#FBF8F1" stroke="#231D1A" stroke-width="9"/>
      <ellipse cx="14" cy="6" rx="74" ry="56" fill="#F5B82E" stroke="#C47D18" stroke-width="6"/>
      <ellipse cx="-8" cy="-12" rx="22" ry="12" transform="rotate(-20 -8 -12)" fill="#FFE79E" opacity="0.75"/>
    </g>

    <!-- Sliced Diamond White Ketupat Rice Cakes -->
    <g id="sliced_ketupat_pieces">
      <polygon points="1500,665 1625,755 1500,845 1375,755" fill="#FAF8F2" stroke="#231D1A" stroke-width="9" stroke-linejoin="round"/>
      <polygon points="1375,755 1500,845 1500,905 1375,815" fill="#E3DAC8" stroke="#231D1A" stroke-width="9" stroke-linejoin="round"/>
      <polygon points="1625,755 1500,845 1500,905 1625,815" fill="#CFC4AE" stroke="#231D1A" stroke-width="9" stroke-linejoin="round"/>
      <!-- Second Ketupat Slice Nestled in Front-Right Curry -->
      <g transform="translate(55, 365) scale(0.82)">
        <polygon points="1500,665 1625,755 1500,845 1375,755" fill="#FAF8F2" stroke="#231D1A" stroke-width="9" stroke-linejoin="round"/>
        <polygon points="1375,755 1500,845 1500,905 1375,815" fill="#E3DAC8" stroke="#231D1A" stroke-width="9" stroke-linejoin="round"/>
        <polygon points="1625,755 1500,845 1500,905 1625,815" fill="#CFC4AE" stroke="#231D1A" stroke-width="9" stroke-linejoin="round"/>
      </g>
    </g>

    <!-- Garnishes: Fried Shallots, Red Chili Slices & Kaffir Lime Leaves -->
    <g id="opor_garnishes">
      ${shallots}
      <ellipse cx="1595" cy="965" rx="34" ry="18" transform="rotate(-24 1595 965)" fill="#D94534" stroke="#231D1A" stroke-width="5"/>
      <ellipse cx="1475" cy="915" rx="32" ry="16" transform="rotate(28 1475 915)" fill="#D94534" stroke="#231D1A" stroke-width="5"/>
      ${leafSvg(1945, 925, 145, 42, 35, '#4F8A5B', '#231D1A', 6)}
      ${leafSvg(1975, 965, 125, 36, 68, '#386B43', '#231D1A', 6)}
    </g>

    <!-- Crispy Emping Crackers Resting on Bowl Edge -->
    <g id="emping_crackers" transform="translate(1015, 1025)">
      <ellipse cx="-25" cy="18" rx="95" ry="52" transform="rotate(-14 -25 18)" fill="#F7DC94" stroke="#231D1A" stroke-width="8"/>
      <ellipse cx="62" cy="42" rx="92" ry="48" transform="rotate(10 62 42)" fill="#F2CA6B" stroke="#231D1A" stroke-width="8"/>
      <circle cx="48" cy="36" r="6" fill="#C99235"/>
      <circle cx="85" cy="48" r="5" fill="#C99235"/>
      <circle cx="-35" cy="15" r="6" fill="#C99235"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S52: Hero Beef Rendang on Banana Leaf & Woven Bamboo Plate (Mode 1 Hero)
// ============================================================================
function buildS52() {
  const defs = `
    <linearGradient id="s52_bamboo" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#EBC88E"/>
      <stop offset="55%" stop-color="#C99654"/>
      <stop offset="100%" stop-color="#8C5E28"/>
    </linearGradient>
    <linearGradient id="s52_banana" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#5FA662"/>
      <stop offset="55%" stop-color="#3D7D43"/>
      <stop offset="100%" stop-color="#245429"/>
    </linearGradient>
    <linearGradient id="s52_rendang" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8A3E21"/>
      <stop offset="55%" stop-color="#5E2612"/>
      <stop offset="100%" stop-color="#3B1609"/>
    </linearGradient>`;

  // Woven radial spokes on bamboo plate rim
  let spokes = '';
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI * 2) / 24;
    const x1 = 1500 + Math.cos(a) * 620;
    const y1 = 1040 + Math.sin(a) * 440;
    const x2 = 1500 + Math.cos(a) * 760;
    const y2 = 1040 + Math.sin(a) * 535;
    spokes += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#7A4F1E" stroke-width="6"/>\n`;
  }

  // Tender Caramelized Beef Rendang Chunks
  function rendangPiece(cx, cy, rx, ry, rot) {
    return `<g transform="translate(${cx},${cy}) rotate(${rot})">
      <rect x="${-rx}" y="${-ry}" width="${rx * 2}" height="${ry * 2}" rx="${Math.round(ry * 0.55)}" fill="url(#s52_rendang)" stroke="#23140E" stroke-width="9"/>
      <path d="M ${(-rx * 0.6).toFixed(1)} ${(-ry * 0.35).toFixed(1)} Q 0 ${(-ry * 0.65).toFixed(1)} ${(rx * 0.55).toFixed(1)} ${(-ry * 0.2).toFixed(1)}" fill="none" stroke="#C46E41" stroke-width="8" stroke-linecap="round" opacity="0.7"/>
      <circle cx="${(-rx * 0.3).toFixed(1)}" cy="${(ry * 0.25).toFixed(1)}" r="7" fill="#D98B4C"/>
      <circle cx="${(rx * 0.35).toFixed(1)}" cy="${(ry * 0.15).toFixed(1)}" r="6" fill="#D98B4C"/>
    </g>`;
  }

  const body = `
  <g id="hero_beef_rendang_banana_leaf">
    <!-- Woven Bamboo Plate (Piring Rotan) -->
    <g id="woven_bamboo_plate">
      <ellipse cx="1500" cy="1040" rx="775" ry="545" fill="url(#s52_bamboo)" stroke="#3D2610" stroke-width="12"/>
      ${spokes}
      <ellipse cx="1500" cy="1040" rx="645" ry="455" fill="#B88542" stroke="#3D2610" stroke-width="9"/>
    </g>

    <!-- Glossy Emerald Banana Leaf Liner -->
    <g id="banana_leaf_liner">
      <path d="M 865 1040 C 885 735, 1185 565, 1545 585 C 1885 605, 2145 785, 2155 1045 C 2145 1315, 1865 1485, 1485 1495 C 1145 1495, 885 1335, 865 1040 Z" fill="url(#s52_banana)" stroke="#1B3B1E" stroke-width="11" stroke-linejoin="round"/>
      <!-- Banana Leaf Center Midrib & Parallel Veins -->
      <path d="M 895 1040 Q 1500 1015 2135 1045" fill="none" stroke="#7FC482" stroke-width="10" stroke-linecap="round" opacity="0.7"/>
      <line x1="1085" y1="1032" x2="1015" y2="755" stroke="#245429" stroke-width="5" opacity="0.6"/>
      <line x1="1285" y1="1028" x2="1225" y2="635" stroke="#245429" stroke-width="5" opacity="0.6"/>
      <line x1="1725" y1="1032" x2="1795" y2="665" stroke="#245429" stroke-width="5" opacity="0.6"/>
      <line x1="1915" y1="1038" x2="1985" y2="775" stroke="#245429" stroke-width="5" opacity="0.6"/>
    </g>

    <!-- Rich Spiced Rendang Gravy Pool -->
    <ellipse cx="1365" cy="1035" rx="395" ry="265" fill="#9E4A24" stroke="#3B1609" stroke-width="8"/>

    <!-- Tender Beef Rendang Chunks -->
    <g id="beef_rendang_chunks">
      ${rendangPiece(1205, 945, 118, 76, -16)}
      ${rendangPiece(1465, 925, 125, 80, 12)}
      ${rendangPiece(1165, 1115, 122, 78, 8)}
      ${rendangPiece(1445, 1135, 128, 82, -10)}
      ${rendangPiece(1335, 1025, 132, 85, 4)}
    </g>

    <!-- Fluffy Steamed Rice / Ketupat Mound on Right -->
    <g id="ketupat_rice_side">
      <polygon points="1845,845 1985,965 1845,1085 1705,965" fill="#FAF8F2" stroke="#231D1A" stroke-width="9" stroke-linejoin="round"/>
      <polygon points="1705,965 1845,1085 1845,1145 1705,1025" fill="#E3DAC8" stroke="#231D1A" stroke-width="9" stroke-linejoin="round"/>
      <polygon points="1985,965 1845,1085 1845,1145 1985,1025" fill="#CFC4AE" stroke="#231D1A" stroke-width="9" stroke-linejoin="round"/>
      <!-- Small Woven Ketupat Charm Beside -->
      <g transform="translate(1825, 1245) rotate(12)">
        <polygon points="0,-78 78,0 0,78 -78,0" fill="#82B55E" stroke="#231D1A" stroke-width="8" stroke-linejoin="round"/>
        <line x1="-39" y1="-39" x2="39" y2="39" stroke="#231D1A" stroke-width="5"/>
        <line x1="39" y1="-39" x2="-39" y2="39" stroke="#231D1A" stroke-width="5"/>
      </g>
    </g>

    <!-- Red Chili Strips & Kaffir Lime Leaves Garnish -->
    <g id="rendang_garnish">
      <path d="M 1275 885 Q 1345 845 1415 885" fill="none" stroke="#E03E2D" stroke-width="22" stroke-linecap="round"/>
      <path d="M 1285 1175 Q 1365 1215 1445 1165" fill="none" stroke="#E03E2D" stroke-width="20" stroke-linecap="round"/>
      ${leafSvg(1565, 855, 135, 38, 28, '#5FA662', '#1B3B1E', 6)}
      ${leafSvg(1105, 865, 125, 34, -42, '#7FC482', '#1B3B1E', 6)}
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S53: Set of 6 Isolated Savory Lebaran Feast Dishes (Mode 2 Pack)
// ============================================================================
function buildS53() {
  const defs = `
    <linearGradient id="s53_bowl_t" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#226B6E"/>
      <stop offset="50%" stop-color="#3E9699"/>
      <stop offset="100%" stop-color="#174D50"/>
    </linearGradient>
    <linearGradient id="s53_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7DC88"/>
      <stop offset="100%" stop-color="#B88324"/>
    </linearGradient>`;

  // Dish 1: Bowl of Opor Ayam
  const d1 = `
    <g id="dish_1_opor_ayam" transform="translate(550, 560)">
      <path d="M -205 15 L 205 15 C 195 165, 115 215, 0 215 C -115 215, -195 165, -205 15 Z" fill="url(#s53_bowl_t)" stroke="#231D1A" stroke-width="8"/>
      <ellipse cx="0" cy="15" rx="205" ry="72" fill="#FAF4E8" stroke="#231D1A" stroke-width="8"/>
      <ellipse cx="0" cy="18" rx="178" ry="56" fill="#F2CF72"/>
      <!-- Chicken Drumstick & Egg -->
      <ellipse cx="-48" cy="-8" rx="76" ry="42" transform="rotate(-14 -48 -8)" fill="#DDA864" stroke="#231D1A" stroke-width="7"/>
      <ellipse cx="78" cy="-5" rx="52" ry="36" fill="#FFFFFF" stroke="#231D1A" stroke-width="6"/>
      <circle cx="82" cy="-3" r="22" fill="#F5B82E"/>
      <ellipse cx="8" cy="24" rx="18" ry="8" fill="#D94534" stroke="#231D1A" stroke-width="3.5"/>
    </g>`;

  // Dish 2: Ceramic Dish of Rendang Daging
  const d2 = `
    <g id="dish_2_rendang_daging" transform="translate(1500, 560)">
      <ellipse cx="0" cy="65" rx="225" ry="88" fill="#FAF4E8" stroke="#231D1A" stroke-width="8"/>
      <ellipse cx="0" cy="58" rx="182" ry="66" fill="#8A3E21"/>
      <rect x="-125" y="-12" width="102" height="62" rx="22" fill="#5E2612" stroke="#231D1A" stroke-width="7"/>
      <rect x="18" y="-16" width="104" height="64" rx="22" fill="#6E2E17" stroke="#231D1A" stroke-width="7"/>
      <rect x="-52" y="25" width="108" height="64" rx="22" fill="#4D1E0D" stroke="#231D1A" stroke-width="7"/>
      <path d="M -55 -22 Q 0 -48 55 -18" fill="none" stroke="#E03E2D" stroke-width="14" stroke-linecap="round"/>
      ${leafSvg(118, 22, 72, 20, 42, '#4F8A5B', '#231D1A', 4.5)}
    </g>`;

  // Dish 3: Bowl of Sambal Goreng Ati Kentang
  const cubes = [
    [-75, -18, '#F2BE54'], [18, -22, '#7A3524'], [-28, -52, '#F2BE54'],
    [72, -8, '#F2BE54'], [-95, 18, '#7A3524'], [5, 16, '#F2BE54'],
    [95, 22, '#7A3524'], [-38, 28, '#5FA662'],
  ];
  const d3 = `
    <g id="dish_3_sambal_goreng_ati" transform="translate(2450, 560)">
      <path d="M -195 25 L 195 25 C 185 165, 110 212, 0 212 C -110 212, -185 165, -195 25 Z" fill="#C9684F" stroke="#231D1A" stroke-width="8"/>
      <ellipse cx="0" cy="25" rx="195" ry="68" fill="#FAF4E8" stroke="#231D1A" stroke-width="8"/>
      <ellipse cx="0" cy="28" rx="168" ry="52" fill="#C93B2B"/>
      ${cubes.map(([x, y, f]) => `<rect x="${x - 22}" y="${y - 18}" width="44" height="36" rx="9" fill="${f}" stroke="#231D1A" stroke-width="5.5"/>`).join('\n')}
    </g>`;

  // Dish 4: Plate of Woven Ketupat & White Rice Slices
  const d4 = `
    <g id="dish_4_ketupat_sliced_plate" transform="translate(550, 1485)">
      <ellipse cx="0" cy="75" rx="225" ry="78" fill="#FAF4E8" stroke="#231D1A" stroke-width="8"/>
      <ellipse cx="0" cy="70" rx="178" ry="55" fill="#E8F0EB"/>
      <!-- Whole Woven Ketupat on Left -->
      <g transform="translate(-75, 12) rotate(-14)">
        <polygon points="0,-95 95,0 0,95 -95,0" fill="#7FA665" stroke="#231D1A" stroke-width="7.5" stroke-linejoin="round"/>
        <line x1="-47" y1="-47" x2="47" y2="47" stroke="#231D1A" stroke-width="5"/>
        <line x1="47" y1="-47" x2="-47" y2="47" stroke="#231D1A" stroke-width="5"/>
      </g>
      <!-- Open White Rice Slices on Right -->
      <polygon points="75,-22 145,28 75,78 5,28" fill="#FFFFFF" stroke="#231D1A" stroke-width="7" stroke-linejoin="round"/>
      <polygon points="5,28 75,78 75,112 5,62" fill="#DFD8C8" stroke="#231D1A" stroke-width="7" stroke-linejoin="round"/>
      <polygon points="145,28 75,78 75,112 145,62" fill="#C9C0AD" stroke="#231D1A" stroke-width="7" stroke-linejoin="round"/>
    </g>`;

  // Dish 5: Grilled Sate Ayam Skewers & Peanut Sauce
  function skewer(yOff) {
    return `<g transform="translate(0,${yOff})">
      <line x1="-185" y1="0" x2="185" y2="0" stroke="#A67638" stroke-width="10" stroke-linecap="round"/>
      <rect x="-135" y="-22" width="68" height="44" rx="16" fill="#B56028" stroke="#231D1A" stroke-width="6"/>
      <rect x="-48" y="-22" width="68" height="44" rx="16" fill="#9E4E1E" stroke="#231D1A" stroke-width="6"/>
      <rect x="38" y="-22" width="68" height="44" rx="16" fill="#B56028" stroke="#231D1A" stroke-width="6"/>
    </g>`;
  }
  const d5 = `
    <g id="dish_5_sate_ayam_plate" transform="translate(1500, 1485)">
      <ellipse cx="0" cy="72" rx="228" ry="82" fill="#FAF4E8" stroke="#231D1A" stroke-width="8"/>
      <ellipse cx="0" cy="65" rx="175" ry="52" fill="#8C481E" opacity="0.85"/>
      ${skewer(-18)}
      ${skewer(32)}
      ${skewer(82)}
      <!-- Lime Wedge -->
      <path d="M 115 112 A 42 42 0 0 0 185 78 Z" fill="#7FC45A" stroke="#231D1A" stroke-width="6" stroke-linejoin="round"/>
    </g>`;

  // Dish 6: Bowl of Warm Bakso / Semur Lebaran Broth
  const d6 = `
    <g id="dish_6_bakso_semur_bowl" transform="translate(2450, 1485)">
      <path d="M -195 25 L 195 25 C 185 165, 110 212, 0 212 C -110 212, -185 165, -195 25 Z" fill="#4B6B56" stroke="#231D1A" stroke-width="8"/>
      <ellipse cx="0" cy="25" rx="195" ry="68" fill="#FAF4E8" stroke="#231D1A" stroke-width="8"/>
      <ellipse cx="0" cy="28" rx="168" ry="52" fill="#D99B4E"/>
      <circle cx="-68" cy="12" r="46" fill="#9E6E54" stroke="#231D1A" stroke-width="7"/>
      <circle cx="68" cy="12" r="46" fill="#8C5D45" stroke="#231D1A" stroke-width="7"/>
      <circle cx="0" cy="-12" r="52" fill="#A8785E" stroke="#231D1A" stroke-width="7"/>
      <!-- Chopped Green Scallions -->
      <circle cx="-18" cy="42" r="10" fill="#4F8A5B" stroke="#231D1A" stroke-width="3.5"/>
      <circle cx="28" cy="45" r="10" fill="#4F8A5B" stroke="#231D1A" stroke-width="3.5"/>
      <circle cx="8" cy="56" r="9" fill="#7FC45A" stroke="#231D1A" stroke-width="3.5"/>
    </g>`;

  return wrapSvg(defs, `${d1}\n${d2}\n${d3}\n${d4}\n${d5}\n${d6}`);
}

// ============================================================================
// S54: Set of 6 Isolated Lebaran Festive Drinks & Takjil (Mode 2 Pack)
// ============================================================================
function buildS54() {
  const defs = `
    <linearGradient id="s54_ruby" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#F7A1B5"/>
      <stop offset="45%" stop-color="#E04E6F"/>
      <stop offset="100%" stop-color="#A62242"/>
    </linearGradient>
    <linearGradient id="s54_kolak" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#E8B872"/>
      <stop offset="100%" stop-color="#A66A2C"/>
    </linearGradient>
    <linearGradient id="s54_melon" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#E2F7B8"/>
      <stop offset="100%" stop-color="#87C95B"/>
    </linearGradient>
    <linearGradient id="s54_tea" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#E09448"/>
      <stop offset="100%" stop-color="#8C4218"/>
    </linearGradient>`;

  // Drink 1: Tall Glass of Es Buah / Es Campur
  const dr1 = `
    <g id="drink_1_es_buah_campur" transform="translate(550, 540)">
      <!-- Straw -->
      <line x1="25" y1="-225" x2="-15" y2="115" stroke="#4F8A5B" stroke-width="18" stroke-linecap="round"/>
      <!-- Tall Glass -->
      <polygon points="-115,-145 115,-145 88,215 -88,215" fill="#F4FAFC" stroke="#231D1A" stroke-width="8" stroke-linejoin="round"/>
      <!-- Pink Cocopandan Syrup Fill -->
      <polygon points="-102,-65 102,-65 80,195 -80,195" fill="url(#s54_ruby)"/>
      <!-- Fruit Chunks & Ice Cubes -->
      <rect x="-58" y="-25" width="46" height="46" rx="10" fill="#FFFFFF" opacity="0.75" stroke="#231D1A" stroke-width="4.5"/>
      <rect x="18" y="-15" width="44" height="44" rx="10" fill="#F7DC6F" stroke="#231D1A" stroke-width="4.5"/>
      <circle cx="-28" cy="88" r="28" fill="#87C95B" stroke="#231D1A" stroke-width="4.5"/>
      <circle cx="38" cy="108" r="24" fill="#F29B4B" stroke="#231D1A" stroke-width="4.5"/>
      <polygon points="-115,-145 115,-145 88,215 -88,215" fill="none" stroke="#231D1A" stroke-width="8" stroke-linejoin="round"/>
      <line x1="-82" y1="-95" x2="-66" y2="165" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" opacity="0.65"/>
    </g>`;

  // Drink 2: Glass Pitcher of Red Cocopandan Syrup
  const dr2 = `
    <g id="drink_2_syrup_pitcher" transform="translate(1500, 540)">
      <!-- Glass Handle -->
      <path d="M 115 -95 C 225 -95, 225 115, 115 115" fill="none" stroke="#231D1A" stroke-width="26" stroke-linecap="round"/>
      <path d="M 115 -95 C 225 -95, 225 115, 115 115" fill="none" stroke="#E8F4F7" stroke-width="12" stroke-linecap="round"/>
      <!-- Pitcher Body -->
      <path d="M -135 -165 L 115 -165 L 135 195 C 135 225, -135 225, -135 195 L -115 -115 Z" fill="#F4FAFC" stroke="#231D1A" stroke-width="8" stroke-linejoin="round"/>
      <path d="M -108 -55 L 112 -55 L 122 185 C 122 208, -122 208, -122 185 Z" fill="url(#s54_ruby)"/>
      <!-- Ice & Mint Leaf -->
      <rect x="-65" y="15" width="48" height="48" rx="10" transform="rotate(-12 -41 39)" fill="#FFFFFF" opacity="0.7" stroke="#231D1A" stroke-width="4.5"/>
      <rect x="22" y="45" width="48" height="48" rx="10" transform="rotate(15 46 69)" fill="#FFFFFF" opacity="0.7" stroke="#231D1A" stroke-width="4.5"/>
      ${leafSvg(-15, -45, 78, 22, -25, '#4F8A5B', '#231D1A', 4.5)}
      <line x1="-85" y1="-95" x2="-92" y2="155" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" opacity="0.65"/>
    </g>`;

  // Drink 3: Bowl of Kolak Pisang Ubi with Pandan Leaf
  const dr3 = `
    <g id="drink_3_kolak_pisang_bowl" transform="translate(2450, 560)">
      <path d="M -195 15 L 195 15 C 185 155, 110 205, 0 205 C -110 205, -185 155, -195 15 Z" fill="#FAF4E8" stroke="#231D1A" stroke-width="8"/>
      <ellipse cx="0" cy="15" rx="195" ry="68" fill="#FAF4E8" stroke="#231D1A" stroke-width="8"/>
      <ellipse cx="0" cy="18" rx="168" ry="52" fill="url(#s54_kolak)"/>
      <!-- Banana Slices & Sweet Potato Cubes -->
      <ellipse cx="-65" cy="8" rx="44" ry="26" fill="#F7DC72" stroke="#231D1A" stroke-width="5.5"/>
      <ellipse cx="55" cy="18" rx="44" ry="26" fill="#F7DC72" stroke="#231D1A" stroke-width="5.5"/>
      <rect x="-25" y="-28" width="54" height="42" rx="10" fill="#E87D3E" stroke="#231D1A" stroke-width="5.5"/>
      ${leafSvg(112, 8, 105, 24, 38, '#4F8A5B', '#231D1A', 5)}
    </g>`;

  // Drink 4: Chilled Glass of Es Timun Suri / Es Blewah
  const dr4 = `
    <g id="drink_4_es_timun_suri" transform="translate(550, 1465)">
      <circle cx="95" cy="-125" r="56" fill="#87C95B" stroke="#231D1A" stroke-width="7"/>
      <circle cx="95" cy="-125" r="42" fill="#E2F7B8"/>
      <polygon points="-118,-135 118,-135 95,210 -95,210" fill="#F4FAFC" stroke="#231D1A" stroke-width="8" stroke-linejoin="round"/>
      <polygon points="-106,-55 106,-55 86,195 -86,195" fill="url(#s54_melon)"/>
      <!-- Melon Ribbons & Basil Seeds -->
      <path d="M -68 25 Q 0 -15 68 25" fill="none" stroke="#F7DC72" stroke-width="18" stroke-linecap="round"/>
      <path d="M -62 95 Q 0 55 62 95" fill="none" stroke="#F2A444" stroke-width="18" stroke-linecap="round"/>
      <circle cx="-35" cy="-12" r="7" fill="#231D1A"/>
      <circle cx="28" cy="-18" r="7" fill="#231D1A"/>
      <circle cx="5" cy="145" r="7" fill="#231D1A"/>
      <polygon points="-118,-135 118,-135 95,210 -95,210" fill="none" stroke="#231D1A" stroke-width="8" stroke-linejoin="round"/>
    </g>`;

  // Drink 5: Ceramic Cup of Spiced Tea / Teh Tarik with Mint & Cinnamon
  const dr5 = `
    <g id="drink_5_spiced_tea_cup" transform="translate(1500, 1485)">
      <ellipse cx="0" cy="145" rx="195" ry="48" fill="#FAF4E8" stroke="#231D1A" stroke-width="8"/>
      <!-- Cup Handle -->
      <path d="M 115 -35 C 195 -35, 195 75, 105 75" fill="none" stroke="#231D1A" stroke-width="26" stroke-linecap="round"/>
      <path d="M 115 -35 C 195 -35, 195 75, 105 75" fill="none" stroke="#226B6E" stroke-width="12" stroke-linecap="round"/>
      <!-- Cup Body -->
      <path d="M -125 -75 L 125 -75 L 105 115 C 95 145, -95 145, -105 115 Z" fill="#226B6E" stroke="#231D1A" stroke-width="8" stroke-linejoin="round"/>
      <ellipse cx="0" cy="-75" rx="125" ry="38" fill="#FAF4E8" stroke="#231D1A" stroke-width="8"/>
      <ellipse cx="0" cy="-72" rx="105" ry="26" fill="url(#s54_tea)"/>
      <!-- Steam Curves & Mint -->
      <path d="M -35 -125 Q -55 -165 -35 -195" fill="none" stroke="#C9A87C" stroke-width="7" stroke-linecap="round"/>
      <path d="M 18 -135 Q -2 -175 18 -205" fill="none" stroke="#C9A87C" stroke-width="7" stroke-linecap="round"/>
      ${leafSvg(65, -75, 68, 20, 32, '#4F8A5B', '#231D1A', 4.5)}
    </g>`;

  // Drink 6: Layered Glass of Es Cendol / Dawet
  const dr6 = `
    <g id="drink_6_es_cendol_dawet" transform="translate(2450, 1465)">
      <line x1="-25" y1="-225" x2="15" y2="115" stroke="#C9684F" stroke-width="18" stroke-linecap="round"/>
      <polygon points="-115,-145 115,-145 88,215 -88,215" fill="#F4FAFC" stroke="#231D1A" stroke-width="8" stroke-linejoin="round"/>
      <!-- 3 Distinct Layers: Palm Sugar Bottom, Green Cendol Middle, Coconut Milk Top -->
      <polygon points="-92,85 92,85 80,198 -80,198" fill="#8C481E"/>
      <polygon points="-102,-55 102,-55 92,85 -92,85" fill="#FAF3E2"/>
      <!-- Green Cendol Jelly Droplets -->
      <rect x="-65" y="15" width="38" height="16" rx="8" transform="rotate(-18 -46 23)" fill="#4F9E54" stroke="#231D1A" stroke-width="3.5"/>
      <rect x="18" y="8" width="38" height="16" rx="8" transform="rotate(22 37 16)" fill="#4F9E54" stroke="#231D1A" stroke-width="3.5"/>
      <rect x="-18" y="48" width="40" height="16" rx="8" transform="rotate(-8 2 56)" fill="#387D3D" stroke="#231D1A" stroke-width="3.5"/>
      <rect x="-58" y="62" width="36" height="15" rx="7" transform="rotate(14 -40 70)" fill="#4F9E54" stroke="#231D1A" stroke-width="3.5"/>
      <rect x="32" y="55" width="36" height="15" rx="7" transform="rotate(-24 50 63)" fill="#387D3D" stroke="#231D1A" stroke-width="3.5"/>
      <polygon points="-115,-145 115,-145 88,215 -88,215" fill="none" stroke="#231D1A" stroke-width="8" stroke-linejoin="round"/>
    </g>`;

  return wrapSvg(defs, `${dr1}\n${dr2}\n${dr3}\n${dr4}\n${dr5}\n${dr6}`);
}

// ============================================================================
// S55: Grand Top-Down Lebaran Feast Serving Tray Flat-Lay (Mode 1 Single Hero)
// ============================================================================
function buildS55() {
  const defs = `
    <linearGradient id="s55_tray" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F2D180"/>
      <stop offset="50%" stop-color="#C9963B"/>
      <stop offset="100%" stop-color="#8A5E18"/>
    </linearGradient>
    <radialGradient id="s55_opor" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="#FFF4C2"/>
      <stop offset="100%" stop-color="#E5B852"/>
    </radialGradient>`;

  const body = `
  <g id="hero_lebaran_feast_flatlay_tray">
    <!-- Grand Round Brass Serving Tray (Top-Down) -->
    <circle cx="1500" cy="1000" r="825" fill="url(#s55_tray)" stroke="#2A1F1A" stroke-width="13"/>
    <circle cx="1500" cy="1000" r="765" fill="#FAF3E6" stroke="#8A5E18" stroke-width="8"/>
    <circle cx="1500" cy="1000" r="735" fill="none" stroke="#D4A039" stroke-width="5" stroke-dasharray="22 14"/>

    <!-- Banana Leaf Accents Under Bowls -->
    ${leafSvg(1500, 1000, 695, 195, -35, '#4F8A5B', '#1F3D25', 7)}
    ${leafSvg(1500, 1000, 695, 195, 145, '#3D7548', '#1F3D25', 7)}

    <!-- Center Main Bowl: Opor Ayam Curry -->
    <g id="flatlay_center_opor" transform="translate(1500, 1000)">
      <circle cx="0" cy="0" r="275" fill="#226B6E" stroke="#231D1A" stroke-width="11"/>
      <circle cx="0" cy="0" r="242" fill="#FAF4E8" stroke="#231D1A" stroke-width="7"/>
      <circle cx="0" cy="0" r="222" fill="url(#s55_opor)"/>
      <ellipse cx="-65" cy="-35" rx="95" ry="58" transform="rotate(-24 -65 -35)" fill="#DDA864" stroke="#231D1A" stroke-width="8"/>
      <ellipse cx="78" cy="45" rx="78" ry="52" transform="rotate(18 78 45)" fill="#FFFFFF" stroke="#231D1A" stroke-width="7"/>
      <circle cx="82" cy="48" r="32" fill="#F5B82E"/>
      <ellipse cx="45" cy="-78" rx="34" ry="16" transform="rotate(28 45 -78)" fill="#D94534" stroke="#231D1A" stroke-width="5"/>
      <ellipse cx="-78" cy="88" rx="34" ry="16" transform="rotate(-18 -78 88)" fill="#D94534" stroke="#231D1A" stroke-width="5"/>
    </g>

    <!-- Top-Left Bowl: Beef Rendang -->
    <g id="flatlay_rendang" transform="translate(1095, 655)">
      <circle cx="0" cy="0" r="185" fill="#C9684F" stroke="#231D1A" stroke-width="10"/>
      <circle cx="0" cy="0" r="158" fill="#8A3E21" stroke="#231D1A" stroke-width="6"/>
      <rect x="-95" y="-75" width="88" height="62" rx="22" fill="#5E2612" stroke="#231D1A" stroke-width="7"/>
      <rect x="12" y="-65" width="88" height="62" rx="22" fill="#4D1E0D" stroke="#231D1A" stroke-width="7"/>
      <rect x="-45" y="15" width="94" height="64" rx="22" fill="#5E2612" stroke="#231D1A" stroke-width="7"/>
      <path d="M -55 5 Q 0 -22 55 12" fill="none" stroke="#E03E2D" stroke-width="14" stroke-linecap="round"/>
    </g>

    <!-- Top-Right Bowl: Sambal Goreng Ati -->
    <g id="flatlay_sambal_goreng" transform="translate(1905, 655)">
      <circle cx="0" cy="0" r="175" fill="#4B6B56" stroke="#231D1A" stroke-width="10"/>
      <circle cx="0" cy="0" r="148" fill="#C93B2B" stroke="#231D1A" stroke-width="6"/>
      <rect x="-82" y="-65" width="56" height="52" rx="12" fill="#F2BE54" stroke="#231D1A" stroke-width="6"/>
      <rect x="15" y="-72" width="56" height="52" rx="12" fill="#7A3524" stroke="#231D1A" stroke-width="6"/>
      <rect x="-72" y="18" width="56" height="52" rx="12" fill="#7A3524" stroke="#231D1A" stroke-width="6"/>
      <rect x="18" y="15" width="56" height="52" rx="12" fill="#F2BE54" stroke="#231D1A" stroke-width="6"/>
    </g>

    <!-- Bottom-Left Plate: Woven Ketupat & White Rice Slices -->
    <g id="flatlay_ketupat" transform="translate(1105, 1365)">
      <circle cx="0" cy="0" r="185" fill="#FAF4E8" stroke="#231D1A" stroke-width="10"/>
      <g transform="translate(-45, -25) rotate(-18)">
        <polygon points="0,-82 82,0 0,82 -82,0" fill="#7FA665" stroke="#231D1A" stroke-width="7" stroke-linejoin="round"/>
        <line x1="-41" y1="-41" x2="41" y2="41" stroke="#231D1A" stroke-width="5"/>
        <line x1="41" y1="-41" x2="-41" y2="41" stroke="#231D1A" stroke-width="5"/>
      </g>
      <polygon points="55,-25 125,35 55,95 -15,35" fill="#FFFFFF" stroke="#231D1A" stroke-width="7" stroke-linejoin="round"/>
    </g>

    <!-- Bottom-Right Dish: Crispy Emping & Dates -->
    <g id="flatlay_emping_dates" transform="translate(1895, 1365)">
      <circle cx="0" cy="0" r="175" fill="#FAF4E8" stroke="#231D1A" stroke-width="10"/>
      <ellipse cx="-35" cy="-25" rx="68" ry="44" transform="rotate(-18 -35 -25)" fill="#F7DC94" stroke="#231D1A" stroke-width="7"/>
      <ellipse cx="45" cy="-12" rx="64" ry="42" transform="rotate(22 45 -12)" fill="#F2CA6B" stroke="#231D1A" stroke-width="7"/>
      <ellipse cx="-15" cy="58" rx="46" ry="26" transform="rotate(-12 -15 58)" fill="#6E3524" stroke="#231D1A" stroke-width="6"/>
      <ellipse cx="52" cy="52" rx="46" ry="26" transform="rotate(18 52 52)" fill="#582618" stroke="#231D1A" stroke-width="6"/>
    </g>

    <!-- Two Top-Down Tea Cups at Left & Right Edges -->
    <g id="flatlay_tea_left" transform="translate(925, 1000)">
      <circle cx="0" cy="0" r="102" fill="#FAF4E8" stroke="#231D1A" stroke-width="9"/>
      <circle cx="0" cy="0" r="78" fill="#B86022" stroke="#231D1A" stroke-width="6"/>
      ${leafSvg(0, 12, 48, 16, -20, '#4F8A5B', '#231D1A', 4)}
    </g>
    <g id="flatlay_tea_right" transform="translate(2075, 1000)">
      <circle cx="0" cy="0" r="102" fill="#FAF4E8" stroke="#231D1A" stroke-width="9"/>
      <circle cx="0" cy="0" r="78" fill="#B86022" stroke="#231D1A" stroke-width="6"/>
      ${leafSvg(0, 12, 48, 16, 20, '#4F8A5B', '#231D1A', 4)}
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

const ASSETS = [
  { id: 'S51', file: 'S51_ketupat_opor_ayam_lebaran_feast_hero_vector.svg', build: buildS51, transparent: true },
  { id: 'S52', file: 'S52_beef_rendang_banana_leaf_platter_hero_vector.svg', build: buildS52, transparent: true },
  { id: 'S53', file: 'S53_lebaran_savory_feast_dishes_set_vector.svg', build: buildS53, transparent: true },
  { id: 'S54', file: 'S54_eid_festive_drinks_es_buah_sirup_set_vector.svg', build: buildS54, transparent: true },
  { id: 'S55', file: 'S55_lebaran_dining_table_feast_flatlay_hero_vector.svg', build: buildS55, transparent: true },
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
    const outPath = path.join(OUT_DIR, item.file);
    fs.writeFileSync(outPath, svg, 'utf8');
    const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
    console.log(`Generated ${item.file} (${kb} KB) [transparent=${item.transparent}]`);
  }

  if (!CHROME_PATH) return;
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
      console.log(`Rendered preview: qc_preview_${item.id}.png`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
