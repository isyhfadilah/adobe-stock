import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_21');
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

// 4-Point Editorial Spark Star
function starSpark(cx, cy, r, fill, ink = '#15171E', sw = 4) {
  const ir = r * 0.24;
  return `<path d="M ${cx} ${cy - r} Q ${cx} ${cy - ir} ${cx + r} ${cy} Q ${cx} ${cy + ir} ${cx} ${cy + r} Q ${cx} ${cy + ir} ${cx - r} ${cy} Q ${cx} ${cy - ir} ${cx} ${cy - r} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`;
}

// ============================================================================
// S101: ART-DECO GATSBY GOLD SUNBURST & STEPPED GALA COPY-SPACE FRAME
// ============================================================================
function buildS101() {
  const ink = '#14161D';
  const defs = `
    <linearGradient id="gatsbyGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF5C8"/>
      <stop offset="32%" stop-color="#E6BA52"/>
      <stop offset="68%" stop-color="#B88624"/>
      <stop offset="100%" stop-color="#F7DD8E"/>
    </linearGradient>
    <linearGradient id="obsidianFill" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2E3240"/>
      <stop offset="55%" stop-color="#1A1D26"/>
      <stop offset="100%" stop-color="#0E1017"/>
    </linearGradient>`;

  // Top & Bottom Art-Deco Sunburst Fans
  function sunburstCrown(cx, cy, sy = 1) {
    let rays = '';
    for (let i = -5; i <= 5; i++) {
      const deg = i * 14;
      const len = 178 - Math.abs(i) * 16;
      rays += `<g transform="rotate(${deg})">
        <polygon points="0,0 -11,${-len * 0.72} 0,${-len} 11,${-len * 0.72}" fill="${i % 2 === 0 ? 'url(#gatsbyGold)' : 'url(#obsidianFill)'}" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
      </g>`;
    }
    return `<g transform="translate(${cx},${cy}) scale(1,${sy})">
      ${rays}
      <path d="M -112 0 A 112 112 0 0 1 112 0 Z" fill="url(#obsidianFill)" stroke="${ink}" stroke-width="8"/>
      <path d="M -82 0 A 82 82 0 0 1 82 0 Z" fill="none" stroke="url(#gatsbyGold)" stroke-width="5"/>
      ${starSpark(0, -44, 32, 'url(#gatsbyGold)', ink, 4)}
    </g>`;
  }

  // Stepped Gatsby Corner Ornament
  function gatsbyCorner(cx, cy, sx, sy) {
    return `<g transform="translate(${cx},${cy}) scale(${sx},${sy})">
      <path d="M 0 215 L 0 0 L 215 0 L 215 44 L 96 44 L 96 96 L 44 96 L 44 215 Z" fill="url(#obsidianFill)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <path d="M 18 195 L 18 18 L 195 18" fill="none" stroke="url(#gatsbyGold)" stroke-width="6.5" stroke-linejoin="round"/>
      <polygon points="44,44 135,44 96,96 44,135" fill="url(#gatsbyGold)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
      <polygon points="44,44 88,44 74,74 44,88" fill="url(#obsidianFill)" stroke="${ink}" stroke-width="5"/>
      <circle cx="24" cy="24" r="9" fill="#FFF5C8"/>
    </g>`;
  }

  // Stepped octagonal-cornered hollow frame (55%+ empty transparent copy-space interior!)
  const body = `
  <g id="art_deco_gatsby_gala_frame">
    <!-- Outer Architectural Double Rails -->
    <g id="gatsby_frame_rails">
      <rect x="330" y="275" width="2340" height="1450" fill="none" stroke="${ink}" stroke-width="26" stroke-linejoin="round"/>
      <rect x="330" y="275" width="2340" height="1450" fill="none" stroke="url(#obsidianFill)" stroke-width="16" stroke-linejoin="round"/>
      <rect x="330" y="275" width="2340" height="1450" fill="none" stroke="url(#gatsbyGold)" stroke-width="6" stroke-linejoin="round"/>

      <rect x="394" y="339" width="2212" height="1322" fill="none" stroke="${ink}" stroke-width="14" stroke-linejoin="round"/>
      <rect x="394" y="339" width="2212" height="1322" fill="none" stroke="url(#gatsbyGold)" stroke-width="7.5" stroke-linejoin="round"/>

      <rect x="436" y="381" width="2128" height="1238" fill="none" stroke="#B88624" stroke-width="4" stroke-dasharray="18 14"/>
    </g>

    <!-- 4 Mirrored Stepped Gatsby Corners -->
    <g id="gatsby_corners">
      ${gatsbyCorner(318, 263, 1, 1)}
      ${gatsbyCorner(2682, 263, -1, 1)}
      ${gatsbyCorner(318, 1737, 1, -1)}
      ${gatsbyCorner(2682, 1737, -1, -1)}
    </g>

    <!-- Top & Bottom Radiating Sunburst Crowns -->
    <g id="sunburst_crowns">
      ${sunburstCrown(1500, 305, 1)}
      ${sunburstCrown(1500, 1695, -1)}
    </g>

    <!-- Left & Right Center Art-Deco Diamond Finials -->
    <g id="side_finials">
      <g transform="translate(362, 1000)">
        <polygon points="0,-118 46,0 0,118 -46,0" fill="url(#obsidianFill)" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
        <polygon points="0,-82 28,0 0,82 -28,0" fill="none" stroke="url(#gatsbyGold)" stroke-width="5"/>
        ${starSpark(0, 0, 24, 'url(#gatsbyGold)', ink, 3.5)}
      </g>
      <g transform="translate(2638, 1000)">
        <polygon points="0,-118 46,0 0,118 -46,0" fill="url(#obsidianFill)" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
        <polygon points="0,-82 28,0 0,82 -28,0" fill="none" stroke="url(#gatsbyGold)" stroke-width="5"/>
        ${starSpark(0, 0, 24, 'url(#gatsbyGold)', ink, 3.5)}
      </g>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S102: LUXURY 3-TIER CRYSTAL CHAMPAGNE COUPE TOWER & SPARKLES HERO
// ============================================================================
function buildS102() {
  const ink = '#191D26';
  const defs = `
    <linearGradient id="crystalGlass" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#C8D6E5"/>
      <stop offset="28%" stop-color="#FFFFFF"/>
      <stop offset="56%" stop-color="#DCE6F0"/>
      <stop offset="84%" stop-color="#F7FAFD"/>
      <stop offset="100%" stop-color="#9EB2C7"/>
    </linearGradient>
    <linearGradient id="champagneGold" x1="0%" y1="0%" x2="100%" y2="12%">
      <stop offset="0%" stop-color="#FFF5C4"/>
      <stop offset="38%" stop-color="#F0C75E"/>
      <stop offset="76%" stop-color="#CC9628"/>
      <stop offset="100%" stop-color="#966814"/>
    </linearGradient>
    <linearGradient id="goldRim" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#9A6B16"/>
      <stop offset="35%" stop-color="#FCE79C"/>
      <stop offset="70%" stop-color="#D49E32"/>
      <stop offset="100%" stop-color="#875A10"/>
    </linearGradient>`;

  // Single Sculpted Vintage Crystal Coupe Glass centered at (cx, cy) = rim center, height ~390
  function coupeGlass(cx, cy) {
    return `<g transform="translate(${cx},${cy})">
      <!-- Circular Base Foot -->
      <ellipse cx="0" cy="368" rx="108" ry="24" fill="url(#crystalGlass)" stroke="${ink}" stroke-width="8.5"/>
      <ellipse cx="0" cy="362" rx="76" ry="13" fill="#FFFFFF" opacity="0.65"/>
      <!-- Slender Fluted Crystal Stem (polygon/rect so gradient renders cleanly!) -->
      <path d="M -14 148 L 14 148 L 18 358 L -18 358 Z" fill="url(#crystalGlass)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
      <circle cx="0" cy="182" r="20" fill="url(#goldRim)" stroke="${ink}" stroke-width="6.5"/>
      <!-- Wide Shallow Coupe Bowl -->
      <path d="M -176 0 C -172 118, -98 162, 0 162 C 98 162, 172 118, 176 0 Z" fill="url(#crystalGlass)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
      <!-- Golden Sparkling Champagne Fill inside Bowl -->
      <path d="M -154 24 C -144 106, -82 142, 0 142 C 82 142, 144 106, 154 24 Z" fill="url(#champagneGold)" stroke="${ink}" stroke-width="6"/>
      <ellipse cx="0" cy="24" rx="154" ry="26" fill="#FFF3BD" stroke="${ink}" stroke-width="5.5"/>
      <!-- Effervescent Bubbles inside Liquid -->
      <circle cx="-62" cy="78" r="7" fill="#FFFFFF" opacity="0.88"/>
      <circle cx="-24" cy="96" r="5.5" fill="#FFFFFF" opacity="0.82"/>
      <circle cx="28" cy="82" r="8" fill="#FFFFFF" opacity="0.88"/>
      <circle cx="72" cy="64" r="6" fill="#FFFFFF" opacity="0.82"/>
      <circle cx="0" cy="56" r="6.5" fill="#FFFFFF" opacity="0.85"/>
      <!-- Crystal Glass Rim & Gold Lip Trim -->
      <ellipse cx="0" cy="0" rx="176" ry="32" fill="none" stroke="url(#goldRim)" stroke-width="8"/>
      <ellipse cx="0" cy="0" rx="176" ry="32" fill="none" stroke="${ink}" stroke-width="4.5"/>
      <!-- Optical Crystal Specular Reflection -->
      <path d="M -144 32 C -132 88, -96 122, -52 134" fill="none" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round" opacity="0.65"/>
    </g>`;
  }

  const body = `
  <g id="luxury_champagne_coupe_tower_hero">
    <!-- Ground Shadow & Gold Serving Tray -->
    <ellipse cx="1500" cy="1728" rx="695" ry="62" fill="#191D26" opacity="0.15"/>
    <path d="M 855 1642 L 855 1678 A 645 68 0 0 0 2145 1678 L 2145 1642 Z" fill="url(#goldRim)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
    <ellipse cx="1500" cy="1642" rx="645" ry="68" fill="#1A1E28" stroke="${ink}" stroke-width="9.5"/>
    <ellipse cx="1500" cy="1642" rx="605" ry="56" fill="none" stroke="url(#goldRim)" stroke-width="5.5"/>

    <!-- Tier 3 (Bottom Row — 3 Glasses resting on tray) -->
    <g id="tier_3_bottom">
      ${coupeGlass(1130, 1265)}
      ${coupeGlass(1500, 1265)}
      ${coupeGlass(1870, 1265)}
    </g>

    <!-- Tier 2 (Middle Row — 2 Glasses stacked cleanly on Tier 3 rims) -->
    <g id="tier_2_middle">
      ${coupeGlass(1315, 895)}
      ${coupeGlass(1685, 895)}
    </g>

    <!-- Tier 1 (Top Crown Glass — 1 Glass stacked cleanly on Tier 2 rims) -->
    <g id="tier_1_crown">
      ${coupeGlass(1500, 525)}
    </g>

    <!-- Cascading Golden Champagne Overflow Ribbons & Rising Sparkles -->
    <g id="champagne_sparkles">
      <!-- Graceful golden pour streams from crown glass into Tier 2 -->
      <path d="M 1352 548 C 1326 645, 1322 765, 1332 885" fill="none" stroke="#FCE79C" stroke-width="11" stroke-linecap="round" opacity="0.88"/>
      <path d="M 1648 548 C 1674 645, 1678 765, 1668 885" fill="none" stroke="#FCE79C" stroke-width="11" stroke-linecap="round" opacity="0.88"/>
      <!-- Rising Starbursts & Bubbles around Tower -->
      ${starSpark(1500, 315, 74, 'url(#champagneGold)', ink, 5.5)}
      ${starSpark(1125, 485, 52, 'url(#champagneGold)', ink, 4.5)}
      ${starSpark(1875, 485, 52, 'url(#champagneGold)', ink, 4.5)}
      ${starSpark(955, 885, 48, 'url(#champagneGold)', ink, 4.5)}
      ${starSpark(2045, 885, 48, 'url(#champagneGold)', ink, 4.5)}
      <circle cx="1315" cy="395" r="18" fill="url(#champagneGold)" stroke="${ink}" stroke-width="4.5"/>
      <circle cx="1685" cy="395" r="18" fill="url(#champagneGold)" stroke="${ink}" stroke-width="4.5"/>
      <circle cx="1045" cy="695" r="14" fill="#FFF5C4" stroke="${ink}" stroke-width="4"/>
      <circle cx="1955" cy="695" r="14" fill="#FFF5C4" stroke="${ink}" stroke-width="4"/>
      <circle cx="1415" cy="435" r="11" fill="#FFF5C4" stroke="${ink}" stroke-width="3.5"/>
      <circle cx="1585" cy="435" r="11" fill="#FFF5C4" stroke="${ink}" stroke-width="3.5"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S103: GATSBY OBSIDIAN & CHAMPAGNE-GOLD ART-DECO SCALLOPED SEAMLESS PATTERN
// ============================================================================
function buildS103() {
  const obsidian = '#11131B';
  const obsidianMid = '#1A1E2A';
  const gold = '#DFB14B';
  const goldLight = '#F8E29B';

  // Art-Deco Scalloped Fan Shell centered at (cx, cy), radius R = 250
  function decoFan(cx, cy) {
    let rays = '';
    for (let i = -3; i <= 3; i++) {
      const a = ((i * 22 - 90) * Math.PI) / 180;
      const x2 = Math.cos(a) * 238;
      const y2 = Math.sin(a) * 238;
      rays += `<line x1="0" y1="0" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${gold}" stroke-width="3.5" opacity="0.82"/>`;
    }
    return `<g transform="translate(${cx},${cy})">
      <path d="M -250 0 A 250 250 0 0 1 250 0 Z" fill="${obsidianMid}" stroke="${gold}" stroke-width="6"/>
      <path d="M -215 0 A 215 215 0 0 1 215 0" fill="none" stroke="${goldLight}" stroke-width="3"/>
      <path d="M -165 0 A 165 165 0 0 1 165 0" fill="none" stroke="${gold}" stroke-width="3" stroke-dasharray="10 8"/>
      ${rays}
      <path d="M -92 0 A 92 92 0 0 1 92 0 Z" fill="${obsidian}" stroke="${gold}" stroke-width="5"/>
      <path d="M -52 0 A 52 52 0 0 1 52 0 Z" fill="${gold}" opacity="0.22"/>
      <!-- Crown 4-Point Diamond Star at Fan Apex -->
      <path d="M 0 -202 Q 4 -184 18 -180 Q 4 -176 0 -158 Q -4 -176 -18 -180 Q -4 -184 0 -202 Z" fill="${goldLight}"/>
      <circle cx="0" cy="-24" r="9" fill="${goldLight}"/>
    </g>`;
  }

  // Exact 500x500 mathematically seamless half-drop Art-Deco scallop tile (6x4 grid on 3000x2000!)
  const tile = `
    <rect x="0" y="0" width="500" height="500" fill="${obsidian}"/>
    <!-- Row 0 (top wrap) -->
    ${decoFan(250, 0)}
    <!-- Row 1 (offset 250) -->
    ${decoFan(0, 250)}
    ${decoFan(500, 250)}
    <!-- Row 2 (center) -->
    ${decoFan(250, 500)}
    <!-- Row 3 (bottom wrap for overhang) -->
    ${decoFan(0, 750)}
    ${decoFan(500, 750)}
  `;

  const defs = `
    <pattern id="gatsbyArtDecoTile" x="0" y="0" width="500" height="500" patternUnits="userSpaceOnUse">
      ${tile}
    </pattern>`;

  const body = `
  <g id="gatsby_obsidian_gold_seamless_pattern">
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#gatsbyArtDecoTile)"/>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S104: SET OF 6 LUXURY ART-DECO GOLD & OBSIDIAN GRAPHIC DESIGN ORNAMENTS
// ============================================================================
function buildS104() {
  const ink = '#14161D';
  const defs = `
    <linearGradient id="g104" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF5C8"/>
      <stop offset="45%" stop-color="#E5B74C"/>
      <stop offset="100%" stop-color="#9A6B19"/>
    </linearGradient>
    <linearGradient id="o104" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2E3240"/>
      <stop offset="100%" stop-color="#11131B"/>
    </linearGradient>`;

  // ELEMENT 1 (560, 525): Symmetrical Art-Deco Sunburst Header Ornament
  let e1Rays = '';
  for (let i = -4; i <= 4; i++) {
    const len = 185 - Math.abs(i) * 18;
    e1Rays += `<g transform="rotate(${i * 18})">
      <polygon points="0,0 -12,${-len * 0.7} 0,${-len} 12,${-len * 0.7}" fill="${i % 2 === 0 ? 'url(#g104)' : 'url(#o104)'}" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
    </g>`;
  }
  const elem1 = `
  <g id="orn_1_art_deco_sunburst_header" transform="translate(560, 615)">
    <polygon points="-365,0 -115,-12 -115,12" fill="url(#g104)" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
    <polygon points="365,0 115,-12 115,12" fill="url(#g104)" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
    ${e1Rays}
    <path d="M -126 0 A 126 126 0 0 1 126 0 Z" fill="url(#o104)" stroke="${ink}" stroke-width="8.5"/>
    <path d="M -92 0 A 92 92 0 0 1 92 0 Z" fill="none" stroke="url(#g104)" stroke-width="5"/>
    ${starSpark(0, -52, 34, 'url(#g104)', ink, 4)}
  </g>`;

  // ELEMENT 2 (1500, 525): Stepped Geometric Gala Page Divider
  const elem2 = `
  <g id="orn_2_stepped_gala_divider" transform="translate(1500, 525)">
    <polygon points="-375,0 -112,-14 -112,14" fill="url(#g104)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
    <polygon points="375,0 112,-14 112,14" fill="url(#g104)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
    <rect x="-255" y="-34" width="128" height="12" rx="4" fill="url(#o104)" stroke="${ink}" stroke-width="4.5"/>
    <rect x="-255" y="22" width="128" height="12" rx="4" fill="url(#o104)" stroke="${ink}" stroke-width="4.5"/>
    <rect x="127" y="-34" width="128" height="12" rx="4" fill="url(#o104)" stroke="${ink}" stroke-width="4.5"/>
    <rect x="127" y="22" width="128" height="12" rx="4" fill="url(#o104)" stroke="${ink}" stroke-width="4.5"/>
    <polygon points="0,-96 112,0 0,96 -112,0" fill="url(#o104)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <polygon points="0,-68 78,0 0,68 -78,0" fill="none" stroke="url(#g104)" stroke-width="5.5"/>
    ${starSpark(0, 0, 40, 'url(#g104)', ink, 4)}
    <circle cx="-298" cy="0" r="14" fill="url(#g104)" stroke="${ink}" stroke-width="5"/>
    <circle cx="298" cy="0" r="14" fill="url(#g104)" stroke="${ink}" stroke-width="5"/>
  </g>`;

  // ELEMENT 3 (2440, 525): Pair of Mirrored L-Shaped Gatsby Corner Brackets
  function cornerBracket(tx, ty, sx, sy) {
    return `<g transform="translate(${tx},${ty}) scale(${sx},${sy})">
      <path d="M 0 215 L 0 0 L 215 0 L 215 44 L 84 44 L 84 84 L 44 84 L 44 215 Z" fill="url(#o104)" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
      <path d="M 18 195 L 18 18 L 195 18" fill="none" stroke="url(#g104)" stroke-width="6"/>
      <polygon points="44,44 136,44 92,92 44,136" fill="url(#g104)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
      <circle cx="24" cy="24" r="9" fill="#FFF5C8"/>
    </g>`;
  }
  const elem3 = `
  <g id="orn_3_gatsby_corner_brackets" transform="translate(2440, 525)">
    ${cornerBracket(-235, -185, 1, 1)}
    ${cornerBracket(235, 185, -1, -1)}
    ${starSpark(0, 0, 48, 'url(#g104)', ink, 5)}
  </g>`;

  // ELEMENT 4 (560, 1475): Hanging Gold Star & Crystal Chandelier Pendant
  const elem4 = `
  <g id="orn_4_chandelier_star_pendant" transform="translate(560, 1475)">
    <!-- Vertical hanging chain (solid hex color, never vertical gradient stroke!) -->
    <line x1="0" y1="-265" x2="0" y2="205" stroke="${ink}" stroke-width="14" stroke-linecap="round"/>
    <line x1="0" y1="-265" x2="0" y2="205" stroke="#E5B74C" stroke-width="6" stroke-linecap="round"/>
    <circle cx="0" cy="-265" r="22" fill="url(#g104)" stroke="${ink}" stroke-width="6.5"/>
    <!-- Upper Diamond Jewel -->
    <polygon points="0,-195 42,-142 0,-89 -42,-142" fill="url(#o104)" stroke="${ink}" stroke-width="7.5" stroke-linejoin="round"/>
    <polygon points="0,-170 22,-142 0,-114 -22,-142" fill="url(#g104)"/>
    <!-- Center 8-Point Celestial Starburst -->
    <g transform="translate(0, 24)">
      <path d="M 0 -122 Q 22 -22 122 0 Q 22 22 0 122 Q -22 22 -122 0 Q -22 -22 0 -122 Z" fill="url(#g104)" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
      <circle cx="0" cy="0" r="34" fill="url(#o104)" stroke="${ink}" stroke-width="6.5"/>
      <circle cx="0" cy="0" r="14" fill="#FFF5C8"/>
    </g>
    <!-- Bottom Teardrop Finial -->
    <polygon points="0,178 30,228 0,276 -30,228" fill="url(#g104)" stroke="${ink}" stroke-width="7.5" stroke-linejoin="round"/>
  </g>`;

  // ELEMENT 5 (1500, 1475): Blank Hexagonal Art-Deco Monogram Crest Frame
  const elem5 = `
  <g id="orn_5_blank_monogram_crest" transform="translate(1500, 1475)">
    <polygon points="0,-245 212,-122 212,122 0,245 -212,122 -212,-122" fill="url(#o104)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <polygon points="0,-212 184,-106 184,106 0,212 -184,106 -184,-106" fill="none" stroke="url(#g104)" stroke-width="7.5" stroke-linejoin="round"/>
    <polygon points="0,-184 158,-92 158,92 0,184 -158,92 -158,-92" fill="#FFFDF8" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
    <!-- Small top & bottom stars leaving 75% center completely blank for monogram/logo! -->
    ${starSpark(0, -138, 24, 'url(#g104)', ink, 3.5)}
    ${starSpark(0, 138, 24, 'url(#g104)', ink, 3.5)}
  </g>`;

  // ELEMENT 6 (2440, 1475): Sweeping Gold & Obsidian Scalloped Footer Flourish
  const elem6 = `
  <g id="orn_6_scalloped_footer_flourish" transform="translate(2440, 1475)">
    <path d="M -345 -18 C -215 -92, -95 72, 0 0 C 95 72, 215 -92, 345 -18" fill="none" stroke="${ink}" stroke-width="20" stroke-linecap="round"/>
    <path d="M -345 -18 C -215 -92, -95 72, 0 0 C 95 72, 215 -92, 345 -18" fill="none" stroke="url(#g104)" stroke-width="10" stroke-linecap="round"/>
    <path d="M -265 42 C -145 108, -65 -18, 0 38 C 65 -18, 145 108, 265 42" fill="none" stroke="${ink}" stroke-width="14" stroke-linecap="round"/>
    <path d="M -265 42 C -145 108, -65 -18, 0 38 C 65 -18, 145 108, 265 42" fill="none" stroke="#E5B74C" stroke-width="6" stroke-linecap="round"/>
    ${starSpark(0, -48, 52, 'url(#g104)', ink, 5)}
    <circle cx="-185" cy="-32" r="14" fill="url(#o104)" stroke="url(#g104)" stroke-width="5"/>
    <circle cx="185" cy="-32" r="14" fill="url(#o104)" stroke="url(#g104)" stroke-width="5"/>
    <circle cx="-355" cy="-18" r="12" fill="url(#g104)" stroke="${ink}" stroke-width="4.5"/>
    <circle cx="355" cy="-18" r="12" fill="url(#g104)" stroke="${ink}" stroke-width="4.5"/>
  </g>`;

  const body = `
  <g id="luxury_art_deco_nye_ornaments_6in1_pack">
    ${elem1}
    ${elem2}
    ${elem3}
    ${elem4}
    ${elem5}
    ${elem6}
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S105: LUXURY VENETIAN GILDED FILIGREE MASQUERADE MASK & PLUME FEATHERS HERO
// ============================================================================
function buildS105() {
  const ink = '#14151C';
  const defs = `
    <linearGradient id="maskVelvet" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#303546"/>
      <stop offset="48%" stop-color="#191C26"/>
      <stop offset="100%" stop-color="#0C0E14"/>
    </linearGradient>
    <linearGradient id="maskGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF5C8"/>
      <stop offset="38%" stop-color="#E5B74C"/>
      <stop offset="76%" stop-color="#B68320"/>
      <stop offset="100%" stop-color="#F7DD8E"/>
    </linearGradient>
    <linearGradient id="emeraldPlume" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#45A87A"/>
      <stop offset="55%" stop-color="#1D6646"/>
      <stop offset="100%" stop-color="#0E3B27"/>
    </linearGradient>`;

  // Sweeping Luxury Plume Feather Helper
  function plumeFeather(x, y, len, wid, rotDeg, fillGrad) {
    return `<g transform="translate(${x},${y}) rotate(${rotDeg})">
      <path d="M 0 0 C ${(-wid * 0.9).toFixed(1)} ${(-len * 0.25).toFixed(1)}, ${(-wid * 1.1).toFixed(1)} ${(-len * 0.72).toFixed(1)}, 0 ${(-len).toFixed(1)} C ${(wid * 1.1).toFixed(1)} ${(-len * 0.72).toFixed(1)}, ${(wid * 0.9).toFixed(1)} ${(-len * 0.25).toFixed(1)}, 0 0 Z" fill="url(#${fillGrad})" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
      <!-- Central Quill Shaft -->
      <path d="M 0 0 Q ${(wid * 0.12).toFixed(1)} ${(-len * 0.5).toFixed(1)} 0 ${(-len * 0.94).toFixed(1)}" fill="none" stroke="#FFF4C8" stroke-width="6" stroke-linecap="round"/>
      <!-- Delicate Feather Barb Accents -->
      <path d="M 0 ${(-len * 0.3).toFixed(1)} L ${(-wid * 0.52).toFixed(1)} ${(-len * 0.42).toFixed(1)} M 0 ${(-len * 0.52).toFixed(1)} L ${(-wid * 0.56).toFixed(1)} ${(-len * 0.65).toFixed(1)} M 0 ${(-len * 0.3).toFixed(1)} L ${(wid * 0.52).toFixed(1)} ${(-len * 0.42).toFixed(1)} M 0 ${(-len * 0.52).toFixed(1)} L ${(wid * 0.56).toFixed(1)} ${(-len * 0.65).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round" opacity="0.55"/>
    </g>`;
  }

  // Mask Outer Silhouette with True Transparent Eye Cutouts (using fill-rule="evenodd"!)
  const maskPathWithCutouts = `
    M 1500 915
    C 1410 835, 1215 805, 1025 845
    C 885 875, 765 815, 705 745
    C 665 865, 695 1035, 795 1165
    C 905 1308, 1095 1375, 1275 1335
    C 1385 1310, 1445 1235, 1500 1235
    C 1555 1235, 1615 1310, 1725 1335
    C 1905 1375, 2095 1308, 2205 1165
    C 2305 1035, 2335 865, 2295 745
    C 2235 815, 2115 875, 1975 845
    C 1785 805, 1590 835, 1500 915 Z
    M 985 1065 C 1035 965, 1235 955, 1345 1068 C 1245 1165, 1045 1175, 985 1065 Z
    M 2015 1065 C 1965 965, 1765 955, 1655 1068 C 1755 1165, 1955 1175, 2015 1065 Z
  `;

  const body = `
  <g id="luxury_venetian_masquerade_mask_hero">
    <!-- Sweeping Emerald & Gold Plume Feathers Rising from Right Temple -->
    <g id="plume_feathers">
      ${plumeFeather(2135, 865, 665, 118, 16, 'emeraldPlume')}
      ${plumeFeather(2165, 895, 585, 104, 38, 'maskGold')}
      ${plumeFeather(2095, 855, 545, 96, -8, 'maskGold')}
      ${plumeFeather(2195, 935, 465, 84, 58, 'emeraldPlume')}
    </g>

    <!-- Draped Satin Side Ties (Left & Right) -->
    <g id="satin_mask_ribbons">
      <path d="M 735 995 C 585 1055, 515 1245, 605 1445 C 655 1545, 595 1625, 535 1675" fill="none" stroke="${ink}" stroke-width="24" stroke-linecap="round"/>
      <path d="M 735 995 C 585 1055, 515 1245, 605 1445 C 655 1545, 595 1625, 535 1675" fill="none" stroke="#E5B74C" stroke-width="11" stroke-linecap="round"/>
      <path d="M 2265 995 C 2415 1055, 2485 1245, 2395 1445 C 2345 1545, 2405 1625, 2465 1675" fill="none" stroke="${ink}" stroke-width="24" stroke-linecap="round"/>
      <path d="M 2265 995 C 2415 1055, 2485 1245, 2395 1445 C 2345 1545, 2405 1625, 2465 1675" fill="none" stroke="#E5B74C" stroke-width="11" stroke-linecap="round"/>
    </g>

    <!-- Sculpted Obsidian Velvet Mask Body with True Transparent Eye Cutouts -->
    <g id="mask_velvet_body">
      <path d="${maskPathWithCutouts}" fill="url(#maskVelvet)" fill-rule="evenodd" stroke="${ink}" stroke-width="12" stroke-linejoin="round"/>

      <!-- Gilded Gold Rim Outline around Mask Perimeter & Eyes -->
      <path d="M 1500 915 C 1410 835, 1215 805, 1025 845 C 885 875, 765 815, 705 745 C 665 865, 695 1035, 795 1165 C 905 1308, 1095 1375, 1275 1335 C 1385 1310, 1445 1235, 1500 1235 C 1555 1235, 1615 1310, 1725 1335 C 1905 1375, 2095 1308, 2205 1165 C 2305 1035, 2335 865, 2295 745 C 2235 815, 2115 875, 1975 845 C 1785 805, 1590 835, 1500 915 Z" fill="none" stroke="url(#maskGold)" stroke-width="11" stroke-linejoin="round"/>
      <!-- Gilded Eye Cutout Rims -->
      <path d="M 985 1065 C 1035 965, 1235 955, 1345 1068 C 1245 1165, 1045 1175, 985 1065 Z" fill="none" stroke="url(#maskGold)" stroke-width="12" stroke-linejoin="round"/>
      <path d="M 2015 1065 C 1965 965, 1765 955, 1655 1068 C 1755 1165, 1955 1175, 2015 1065 Z" fill="none" stroke="url(#maskGold)" stroke-width="12" stroke-linejoin="round"/>

      <!-- Symmetrical Venetian Gold Filigree Scrollwork on Cheeks & Brow -->
      <path d="M 1425 945 C 1345 875, 1185 865, 1065 918 C 965 962, 875 945, 815 895" fill="none" stroke="url(#maskGold)" stroke-width="8" stroke-linecap="round"/>
      <path d="M 1575 945 C 1655 875, 1815 865, 1935 918 C 2035 962, 2125 945, 2185 895" fill="none" stroke="url(#maskGold)" stroke-width="8" stroke-linecap="round"/>
      <path d="M 1365 1215 C 1265 1275, 1085 1285, 955 1215 C 865 1165, 815 1095, 795 1035" fill="none" stroke="url(#maskGold)" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M 1635 1215 C 1735 1275, 1915 1285, 2045 1215 C 2135 1165, 2185 1095, 2205 1035" fill="none" stroke="url(#maskGold)" stroke-width="7.5" stroke-linecap="round"/>

      <!-- Central Emerald & Gold Forehead Jewel Crest -->
      <polygon points="1500,885 1556,972 1500,1062 1444,972" fill="url(#maskGold)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
      <polygon points="1500,916 1532,972 1500,1028 1468,972" fill="url(#emeraldPlume)" stroke="${ink}" stroke-width="5"/>
      <circle cx="1500" cy="1125" r="14" fill="url(#maskGold)"/>
      <circle cx="1500" cy="1175" r="10" fill="url(#maskGold)"/>

      <!-- Brooch Jewel Anchoring Plume Feathers at Right Temple -->
      <circle cx="2155" cy="885" r="46" fill="url(#maskGold)" stroke="${ink}" stroke-width="8"/>
      <circle cx="2155" cy="885" r="24" fill="url(#emeraldPlume)" stroke="${ink}" stroke-width="5"/>
    </g>

    <!-- Floating Golden Starlight Sparkles -->
    <g id="mask_sparkles">
      ${starSpark(845, 625, 48, 'url(#maskGold)', ink, 4.5)}
      ${starSpark(1500, 685, 56, 'url(#maskGold)', ink, 5)}
      ${starSpark(2595, 565, 46, 'url(#maskGold)', ink, 4.5)}
      <circle cx="1085" cy="685" r="14" fill="url(#maskGold)" stroke="${ink}" stroke-width="4"/>
      <circle cx="1765" cy="645" r="14" fill="url(#maskGold)" stroke="${ink}" stroke-width="4"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

const ASSETS = [
  { id: 'S101', file: 'S101_art_deco_gatsby_gold_sunburst_gala_frame_vector.svg', build: buildS101, transparent: true },
  { id: 'S102', file: 'S102_luxury_golden_champagne_tower_sparkles_hero_vector.svg', build: buildS102, transparent: true },
  { id: 'S103', file: 'S103_elegant_black_gold_art_deco_nye_seamless_pattern_vector.svg', build: buildS103, transparent: false },
  { id: 'S104', file: 'S104_luxury_nye_gala_ornaments_dividers_corners_set_vector.svg', build: buildS104, transparent: true },
  { id: 'S105', file: 'S105_luxury_golden_masquerade_mask_feathers_hero_vector.svg', build: buildS105, transparent: true },
];

const filterIds = process.argv.slice(2).map((s) => s.toUpperCase());
const targets = filterIds.length ? ASSETS.filter((a) => filterIds.includes(a.id)) : ASSETS;

async function main() {
  for (const item of targets) {
    const svg = item.build();
    // Gate 1 automated technical compliance checks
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
