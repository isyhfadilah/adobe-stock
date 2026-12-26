import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_19');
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
// 100% ORIGINAL PROCEDURAL OUTLINED LETTERING ENGINE (ZERO <text> TAGS!)
// Coordinate space per glyph: height = 100 (y: 0 top .. 100 bottom), width = adv
// Every letter is constructed from crisp stroked/outlined <path> geometry so
// it renders identically in Illustrator, Figma, CorelDRAW, and browsers with
// zero font dependencies and zero font-EULA issues.
// ============================================================================

const GLYPHS = {
  A: { w: 72, d: 'M 6 100 L 36 4 L 66 100 M 16 68 L 56 68' },
  C: { w: 68, d: 'M 62 22 C 54 6, 38 2, 26 4 C 10 8, 4 28, 4 50 C 4 74, 10 92, 26 96 C 38 98, 54 94, 62 78' },
  D: { w: 70, d: 'M 8 4 L 8 96 L 34 96 C 56 96, 66 78, 66 50 C 66 22, 56 4, 34 4 Z' },
  E: { w: 60, d: 'M 54 4 L 8 4 L 8 96 L 54 96 M 8 48 L 46 48' },
  G: { w: 72, d: 'M 64 22 C 56 6, 40 2, 28 4 C 10 8, 4 28, 4 50 C 4 74, 10 92, 28 96 C 46 98, 64 88, 64 68 L 64 52 L 38 52' },
  H: { w: 68, d: 'M 8 4 L 8 96 M 60 4 L 60 96 M 8 48 L 60 48' },
  I: { w: 32, d: 'M 16 4 L 16 96 M 4 4 L 28 4 M 4 96 L 28 96' },
  J: { w: 56, d: 'M 46 4 L 46 70 C 46 88, 34 98, 20 96 C 10 94, 4 86, 4 76 M 32 4 L 54 4' },
  L: { w: 56, d: 'M 8 4 L 8 96 L 52 96' },
  M: { w: 84, d: 'M 8 96 L 8 4 L 42 64 L 76 4 L 76 96' },
  N: { w: 70, d: 'M 8 96 L 8 4 L 62 96 L 62 4' },
  O: { w: 74, d: 'M 37 4 C 14 4, 4 24, 4 50 C 4 76, 14 96, 37 96 C 60 96, 70 76, 70 50 C 70 24, 60 4, 37 4 Z' },
  P: { w: 64, d: 'M 8 96 L 8 4 L 38 4 C 54 4, 60 16, 60 30 C 60 44, 54 56, 38 56 L 8 56' },
  R: { w: 66, d: 'M 8 96 L 8 4 L 38 4 C 54 4, 60 16, 60 30 C 60 44, 54 54, 38 54 L 8 54 M 36 54 L 60 96' },
  S: { w: 62, d: 'M 56 20 C 52 6, 38 2, 24 4 C 12 6, 6 16, 6 26 C 6 40, 18 44, 32 48 C 48 52, 58 58, 58 74 C 58 88, 46 98, 28 96 C 14 96, 6 88, 4 76' },
  T: { w: 64, d: 'M 4 4 L 60 4 M 32 4 L 32 96' },
  W: { w: 92, d: 'M 6 4 L 22 96 L 46 34 L 70 96 L 86 4' },
  Y: { w: 66, d: 'M 6 4 L 33 52 L 60 4 M 33 52 L 33 96' },
  '&': { w: 74, d: 'M 66 92 L 22 46 C 12 36, 10 18, 22 10 C 32 2, 46 8, 46 22 C 46 36, 10 52, 10 74 C 10 90, 22 98, 38 96 C 52 94, 60 82, 66 64' },
  "'": { w: 20, d: 'M 10 4 C 12 16, 8 26, 4 32' },
  ' ': { w: 34, d: '' },
};

// Render centered multi-layer editorial outlined lettering (shadow extrusion + dark ink + metallic/color core + inner highlight!)
function renderLettering(text, cx, cy, scale, opts = {}) {
  const {
    tracking = 18,
    fillStroke = '#E2B44B',
    ink = '#18241E',
    highlight = '#FFF6D2',
    shadowColor = '#143B2B',
    strokeW = 14,
    inkExtra = 10,
    shadowDx = 0,
    shadowDy = 0,
    highW = 3.2,
    cap = 'round',
    join = 'round',
  } = opts;

  const chars = text.toUpperCase().split('');
  let totalW = 0;
  chars.forEach((ch, idx) => {
    const g = GLYPHS[ch] || GLYPHS[' '];
    totalW += g.w;
    if (idx < chars.length - 1) totalW += tracking;
  });

  let xCursor = -totalW / 2;
  const placed = chars.map((ch) => {
    const g = GLYPHS[ch] || GLYPHS[' '];
    const x = xCursor;
    xCursor += g.w + tracking;
    return { ch, g, x };
  });

  const buildLayer = (color, sw, dx = 0, dy = 0, opacity = 1) => {
    let s = `<g transform="translate(${(cx + dx).toFixed(1)},${(cy + dy).toFixed(1)}) scale(${scale})">`;
    for (const { g, x } of placed) {
      if (!g.d) continue;
      s += `<path d="${g.d}" transform="translate(${x.toFixed(1)}, -50)" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="${cap}" stroke-linejoin="${join}"${opacity < 1 ? ` opacity="${opacity}"` : ''}/>`;
    }
    s += `</g>`;
    return s;
  };

  let out = `<g>`;
  if (shadowDx !== 0 || shadowDy !== 0) {
    out += buildLayer(ink, strokeW + inkExtra, shadowDx, shadowDy, 0.9);
    out += buildLayer(shadowColor, strokeW, shadowDx, shadowDy, 1);
  }
  out += buildLayer(ink, strokeW + inkExtra);
  out += buildLayer(fillStroke, strokeW);
  if (highlight && highW > 0) {
    out += buildLayer(highlight, highW, -strokeW * 0.14 * scale, -strokeW * 0.14 * scale, 0.72);
  }
  out += `</g>`;
  return out;
}

// Shared helper: Evergreen pine sprig pointing up from (0,0)
function pineSprigSvg(x, y, len, rotDeg, cDark = '#1A4837', cMid = '#2F7458', ink = '#14241E', sw = 3.8) {
  let out = `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">`;
  out += `<path d="M 0 0 Q 5 ${(-len * 0.5).toFixed(1)} 0 ${(-len).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(sw * 1.8).toFixed(1)}" stroke-linecap="round"/>`;
  const pairs = 9;
  for (let i = 1; i <= pairs; i++) {
    const t = i / (pairs + 0.5);
    const py = -len * t;
    const nLen = (1 - Math.abs(t - 0.44) * 0.72) * (len * 0.25);
    const col = i % 2 === 0 ? cMid : cDark;
    out += `<path d="M 0 ${py.toFixed(1)} L ${(-nLen).toFixed(1)} ${(py - nLen * 0.65).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(sw * 1.7).toFixed(1)}" stroke-linecap="round"/>`;
    out += `<path d="M 0 ${py.toFixed(1)} L ${(-nLen).toFixed(1)} ${(py - nLen * 0.65).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(sw * 0.9).toFixed(1)}" stroke-linecap="round"/>`;
    out += `<path d="M 0 ${py.toFixed(1)} L ${(nLen).toFixed(1)} ${(py - nLen * 0.65).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(sw * 1.7).toFixed(1)}" stroke-linecap="round"/>`;
    out += `<path d="M 0 ${py.toFixed(1)} L ${(nLen).toFixed(1)} ${(py - nLen * 0.65).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(sw * 0.9).toFixed(1)}" stroke-linecap="round"/>`;
  }
  out += `</g>`;
  return out;
}

// 4-Point Editorial Spark Star
function starSpark(cx, cy, r, fill, ink = '#18241E', sw = 4) {
  const ir = r * 0.24;
  return `<path d="M ${cx} ${cy - r} Q ${cx} ${cy - ir} ${cx + r} ${cy} Q ${cx} ${cy + ir} ${cx} ${cy + r} Q ${cx} ${cy + ir} ${cx - r} ${cy} Q ${cx} ${cy - ir} ${cx} ${cy - r} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`;
}

// ============================================================================
// S91: "HAPPY HOLIDAYS" GOLD EDITORIAL LETTERING & EVERGREEN PINE EMBLEM
// ============================================================================
function buildS91() {
  const ink = '#13221C';
  const defs = `
    <linearGradient id="goldFoil" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF2BC"/>
      <stop offset="45%" stop-color="#E0B148"/>
      <stop offset="100%" stop-color="#9E6E1B"/>
    </linearGradient>
    <linearGradient id="pineDeep" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2B6B50"/>
      <stop offset="55%" stop-color="#174734"/>
      <stop offset="100%" stop-color="#0D2C20"/>
    </linearGradient>`;

  const body = `
  <g id="happy_holidays_gold_lettering_emblem">
    <!-- Top Symmetrical Pine & Starburst Crown -->
    <g id="top_botanical_crown">
      ${pineSprigSvg(1445, 535, 360, -76, '#184836', '#2F7458', ink, 4.2)}
      ${pineSprigSvg(1555, 535, 360, 76, '#184836', '#2F7458', ink, 4.2)}
      ${starSpark(1500, 485, 72, 'url(#goldFoil)', ink, 6)}
      ${starSpark(1315, 445, 32, 'url(#goldFoil)', ink, 4.5)}
      ${starSpark(1685, 445, 32, 'url(#goldFoil)', ink, 4.5)}
      <circle cx="1440" cy="528" r="18" fill="#9A1F33" stroke="${ink}" stroke-width="5"/>
      <circle cx="1560" cy="528" r="18" fill="#9A1F33" stroke="${ink}" stroke-width="5"/>
    </g>

    <!-- Upper Word: "HAPPY" (Refined Wide-Tracked Forest Emerald with Gold Accent) -->
    <g id="word_happy">
      <!-- Flanking Ornamental Gold Rules -->
      <polygon points="735,775 1045,767 1045,783" fill="url(#goldFoil)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon points="2265,775 1955,767 1955,783" fill="url(#goldFoil)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
      ${renderLettering('HAPPY', 1500, 775, 1.85, {
        tracking: 36,
        fillStroke: '#1D5B42',
        ink,
        highlight: '#7AC4A0',
        strokeW: 13,
        inkExtra: 9,
        shadowDx: 8,
        shadowDy: 10,
        shadowColor: '#D9A73E',
        highW: 3,
      })}
    </g>

    <!-- Hero Word: "HOLIDAYS" (Grand Sculpted Gold Foil with Deep Emerald Extrusion) -->
    <g id="word_holidays">
      ${renderLettering('HOLIDAYS', 1500, 1145, 2.75, {
        tracking: 26,
        fillStroke: '#E3B44B',
        ink,
        highlight: '#FFF6D0',
        strokeW: 15,
        inkExtra: 10,
        shadowDx: 14,
        shadowDy: 18,
        shadowColor: '#164533',
        highW: 3.8,
      })}
    </g>

    <!-- Bottom Symmetrical Evergreen Swag & Ruby Berries -->
    <g id="bottom_botanical_swag">
      ${pineSprigSvg(1445, 1475, 420, -104, '#184836', '#2F7458', ink, 4.4)}
      ${pineSprigSvg(1555, 1475, 420, 104, '#184836', '#2F7458', ink, 4.4)}
      <polygon points="1500,1418 1568,1475 1500,1532 1432,1475" fill="url(#pineDeep)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
      ${starSpark(1500, 1475, 36, 'url(#goldFoil)', ink, 4)}
      <circle cx="1378" cy="1488" r="19" fill="#9A1F33" stroke="${ink}" stroke-width="5"/>
      <circle cx="1622" cy="1488" r="19" fill="#9A1F33" stroke="${ink}" stroke-width="5"/>
      <circle cx="1175" cy="1515" r="14" fill="url(#goldFoil)" stroke="${ink}" stroke-width="4.5"/>
      <circle cx="1825" cy="1515" r="14" fill="url(#goldFoil)" stroke="${ink}" stroke-width="4.5"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S92: "SEASON'S GREETINGS" MIDNIGHT ART-DECO CORPORATE CREST
// ============================================================================
function buildS92() {
  const ink = '#0E182B';
  const defs = `
    <linearGradient id="midnightBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#284272"/>
      <stop offset="55%" stop-color="#172A4D"/>
      <stop offset="100%" stop-color="#0D1930"/>
    </linearGradient>
    <linearGradient id="champagneFoil" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF3C4"/>
      <stop offset="45%" stop-color="#E2B859"/>
      <stop offset="100%" stop-color="#9E711D"/>
    </linearGradient>`;

  const body = `
  <g id="seasons_greetings_art_deco_crest">
    <!-- Outer Architectural Octagonal Art-Deco Plaque -->
    <polygon points="620,425 2380,425 2565,610 2565,1390 2380,1575 620,1575 435,1390 435,610" fill="url(#midnightBg)" stroke="${ink}" stroke-width="14" stroke-linejoin="round"/>
    <polygon points="648,468 2352,468 2522,638 2522,1362 2352,1532 648,1532 478,1362 478,638" fill="none" stroke="url(#champagneFoil)" stroke-width="9" stroke-linejoin="round"/>
    <polygon points="676,506 2324,506 2484,666 2484,1334 2324,1494 676,1494 516,1334 516,666" fill="none" stroke="#6E94C4" stroke-width="4" stroke-dasharray="14 10" stroke-linejoin="round"/>

    <!-- Top & Bottom Celestial Starburst Crowns -->
    <circle cx="1500" cy="425" r="76" fill="url(#midnightBg)" stroke="url(#champagneFoil)" stroke-width="9"/>
    <circle cx="1500" cy="425" r="82" fill="none" stroke="${ink}" stroke-width="7"/>
    ${starSpark(1500, 425, 56, 'url(#champagneFoil)', ink, 4.5)}

    <circle cx="1500" cy="1575" r="64" fill="url(#midnightBg)" stroke="url(#champagneFoil)" stroke-width="8"/>
    <circle cx="1500" cy="1575" r="70" fill="none" stroke="${ink}" stroke-width="7"/>
    ${starSpark(1500, 1575, 44, 'url(#champagneFoil)', ink, 4.5)}

    <!-- Side Decorative Star Accents -->
    ${starSpark(615, 1000, 40, 'url(#champagneFoil)', ink, 4)}
    ${starSpark(2385, 1000, 40, 'url(#champagneFoil)', ink, 4)}

    <!-- Top Word: "SEASON'S" in Frost Silver-White -->
    ${renderLettering("SEASON'S", 1500, 805, 1.85, {
      tracking: 28,
      fillStroke: '#E6EFF8',
      ink,
      highlight: '#FFFFFF',
      strokeW: 12,
      inkExtra: 8,
      highW: 2.8,
    })}

    <!-- Divider Rule between Lines -->
    <polygon points="945,980 1445,974 1445,986" fill="url(#champagneFoil)"/>
    <polygon points="2055,980 1555,974 1555,986" fill="url(#champagneFoil)"/>
    ${starSpark(1500, 980, 28, 'url(#champagneFoil)', ink, 3.5)}

    <!-- Bottom Hero Word: "GREETINGS" in Champagne Gold -->
    ${renderLettering('GREETINGS', 1500, 1185, 2.05, {
      tracking: 24,
      fillStroke: '#E5BC5E',
      ink,
      highlight: '#FFF6D4',
      strokeW: 14,
      inkExtra: 9,
      shadowDx: 8,
      shadowDy: 10,
      shadowColor: '#0A1324',
      highW: 3.4,
    })}
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S93: "WARM WISHES" RETRO CRIMSON RIBBON & CREAM 3D BLOCK LETTERING
// ============================================================================
function buildS93() {
  const ink = '#241410';
  const defs = `
    <linearGradient id="crimsonVelvet" x1="0%" y1="0%" x2="100%" y2="10%">
      <stop offset="0%" stop-color="#C23448"/>
      <stop offset="50%" stop-color="#941D30"/>
      <stop offset="100%" stop-color="#610E1C"/>
    </linearGradient>
    <linearGradient id="brassGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF2BE"/>
      <stop offset="48%" stop-color="#E2B249"/>
      <stop offset="100%" stop-color="#9A6C1A"/>
    </linearGradient>`;

  const body = `
  <g id="warm_wishes_retro_ribbon_lettering">
    <!-- Top Festive Stars & Pine Accents -->
    ${pineSprigSvg(1445, 455, 300, -72, '#1A4B38', '#32785C', ink, 4.2)}
    ${pineSprigSvg(1555, 455, 300, 72, '#1A4B38', '#32785C', ink, 4.2)}
    ${starSpark(1500, 412, 58, 'url(#brassGold)', ink, 5.5)}
    ${starSpark(845, 920, 42, 'url(#brassGold)', ink, 4.5)}
    ${starSpark(2155, 920, 42, 'url(#brassGold)', ink, 4.5)}

    <!-- Sweeping Crimson Ribbon Scroll Holding "WARM" -->
    <g id="crimson_ribbon_scroll" transform="translate(1500, 685)">
      <path d="M -525 45 L -715 80 L -645 168 L -705 248 L -435 212 Z" fill="#5E0E1C" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M 525 45 L 715 80 L 645 168 L 705 248 L 435 212 Z" fill="#5E0E1C" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M -545 -82 C -215 -148, 215 -148, 545 -82 L 522 142 C 198 80, -198 80, -522 142 Z" fill="url(#crimsonVelvet)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
      <path d="M -505 -52 C -195 -114, 195 -114, 505 -52" fill="none" stroke="#F6D884" stroke-width="6" stroke-linecap="round"/>
      <path d="M -488 108 C -185 52, 185 52, 488 108" fill="none" stroke="#F6D884" stroke-width="6" stroke-linecap="round"/>
      <!-- "WARM" Lettering Inside Ribbon -->
      ${renderLettering('WARM', 0, 12, 1.55, {
        tracking: 42,
        fillStroke: '#FFFBF2',
        ink,
        highlight: '#FFFFFF',
        strokeW: 13,
        inkExtra: 9,
        highW: 2.5,
      })}
    </g>

    <!-- Chunky Retro 3D-Extruded "WISHES" -->
    <g id="word_wishes">
      ${renderLettering('WISHES', 1500, 1185, 3.05, {
        tracking: 28,
        fillStroke: '#FBF3E2',
        ink,
        highlight: '#FFFFFF',
        strokeW: 16,
        inkExtra: 11,
        shadowDx: 18,
        shadowDy: 22,
        shadowColor: '#941D30',
        highW: 4,
      })}
    </g>

    <!-- Bottom Warm Brass Flourish & Berries -->
    <g id="bottom_flourish">
      <polygon points="865,1525 1425,1516 1425,1534" fill="url(#brassGold)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon points="2135,1525 1575,1516 1575,1534" fill="url(#brassGold)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="1500" cy="1525" r="26" fill="#941D30" stroke="${ink}" stroke-width="6.5"/>
      <circle cx="1462" cy="1525" r="18" fill="#1D5B42" stroke="${ink}" stroke-width="5.5"/>
      <circle cx="1538" cy="1525" r="18" fill="#1D5B42" stroke="${ink}" stroke-width="5.5"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S94: "JOY & PEACE" QUIET-LUXURY BOTANICAL HOLIDAY EMBLEM
// ============================================================================
function buildS94() {
  const ink = '#1A2620';
  const defs = `
    <linearGradient id="sageBotan" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8AB09B"/>
      <stop offset="55%" stop-color="#557D68"/>
      <stop offset="100%" stop-color="#2E4E3E"/>
    </linearGradient>
    <linearGradient id="brassFoil" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF2BE"/>
      <stop offset="48%" stop-color="#DFB14B"/>
      <stop offset="100%" stop-color="#9A6C1A"/>
    </linearGradient>`;

  // Symmetrical Botanical Arch Leaves
  let archLeaves = '';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const a = 24 + i * 19;
      const rad = (a * Math.PI) / 180;
      const lx = 1500 + side * Math.sin(rad) * 760;
      const ly = 1045 + Math.cos(rad) * 685;
      archLeaves += `<g transform="translate(${lx.toFixed(1)},${ly.toFixed(1)}) rotate(${(side * (95 - a)).toFixed(1)})">
        <ellipse cx="0" cy="-34" rx="28" ry="44" fill="url(#sageBotan)" stroke="${ink}" stroke-width="6"/>
        <path d="M 0 0 L 0 -64" stroke="#B6D6C4" stroke-width="3.5" stroke-linecap="round"/>
      </g>`;
    }
  }

  const body = `
  <g id="joy_and_peace_botanical_emblem">
    <!-- Delicate Botanical Arch Frame -->
    <path d="M 1345 1702 C 885 1625, 685 1235, 765 785 C 835 425, 1135 285, 1425 272" fill="none" stroke="${ink}" stroke-width="14" stroke-linecap="round"/>
    <path d="M 1345 1702 C 885 1625, 685 1235, 765 785 C 835 425, 1135 285, 1425 272" fill="none" stroke="#DFB14B" stroke-width="6" stroke-linecap="round"/>
    <path d="M 1655 1702 C 2115 1625, 2315 1235, 2235 785 C 2165 425, 1865 285, 1575 272" fill="none" stroke="${ink}" stroke-width="14" stroke-linecap="round"/>
    <path d="M 1655 1702 C 2115 1625, 2315 1235, 2235 785 C 2165 425, 1865 285, 1575 272" fill="none" stroke="#DFB14B" stroke-width="6" stroke-linecap="round"/>
    ${archLeaves}
    ${starSpark(1500, 278, 56, 'url(#brassFoil)', ink, 5.5)}
    <!-- Plum Winter Berries at Bottom -->
    <circle cx="1500" cy="1708" r="24" fill="#8A2236" stroke="${ink}" stroke-width="6"/>
    <circle cx="1456" cy="1696" r="19" fill="#8A2236" stroke="${ink}" stroke-width="5.5"/>
    <circle cx="1544" cy="1696" r="19" fill="#8A2236" stroke="${ink}" stroke-width="5.5"/>

    <!-- Stacked Editorial Typography: JOY / & / PEACE -->
    ${renderLettering('JOY', 1500, 685, 2.75, {
      tracking: 36,
      fillStroke: '#215B44',
      ink,
      highlight: '#82C9A8',
      strokeW: 15,
      inkExtra: 10,
      shadowDx: 10,
      shadowDy: 12,
      shadowColor: '#DFB14B',
      highW: 3.5,
    })}

    <!-- Grand Ornamental Brass Ampersand -->
    <polygon points="1035,1012 1365,1006 1365,1018" fill="url(#brassFoil)" stroke="${ink}" stroke-width="4.5"/>
    <polygon points="1965,1012 1635,1006 1635,1018" fill="url(#brassFoil)" stroke="${ink}" stroke-width="4.5"/>
    ${renderLettering('&', 1500, 1012, 2.15, {
      tracking: 0,
      fillStroke: '#E3B44B',
      ink,
      highlight: '#FFF6D4',
      strokeW: 14,
      inkExtra: 9,
      highW: 3.2,
    })}

    ${renderLettering('PEACE', 1500, 1345, 2.55, {
      tracking: 28,
      fillStroke: '#215B44',
      ink,
      highlight: '#82C9A8',
      strokeW: 15,
      inkExtra: 10,
      shadowDx: 10,
      shadowDy: 12,
      shadowColor: '#DFB14B',
      highW: 3.5,
    })}
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S95: SET OF 6 HOLIDAY GREETING LETTERING STAMPS & BADGES (6-IN-1 PACK)
// ============================================================================
function buildS95() {
  const ink = '#1B1918';
  const defs = `
    <linearGradient id="goldB" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF2BE"/>
      <stop offset="48%" stop-color="#DFB14B"/>
      <stop offset="100%" stop-color="#9A6C1A"/>
    </linearGradient>
    <linearGradient id="pineB" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2D7054"/>
      <stop offset="100%" stop-color="#143D2C"/>
    </linearGradient>
    <linearGradient id="crimB" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#C2364A"/>
      <stop offset="100%" stop-color="#7B1626"/>
    </linearGradient>
    <linearGradient id="navyB" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2B487A"/>
      <stop offset="100%" stop-color="#132240"/>
    </linearGradient>
    <linearGradient id="kraftB" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#EAD0AB"/>
      <stop offset="100%" stop-color="#C59E6E"/>
    </linearGradient>`;

  // STAMP 1 (560, 520): "HAPPY HOLIDAYS" Arched Emerald & Gold Seal
  const s1 = `
  <g id="badge_1_happy_holidays_arch" transform="translate(560, 525)">
    <path d="M -285 215 L -285 -65 C -285 -225, 285 -225, 285 -65 L 285 215 Z" fill="url(#pineB)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M -255 188 L -255 -55 C -255 -186, 255 -186, 255 -55 L 255 188 Z" fill="none" stroke="url(#goldB)" stroke-width="6.5" stroke-linejoin="round"/>
    ${starSpark(0, -108, 34, 'url(#goldB)', ink, 4)}
    ${renderLettering('HAPPY', 0, -2, 0.72, { tracking: 28, fillStroke: '#FAF4E6', ink, strokeW: 12, inkExtra: 7, highW: 0 })}
    ${renderLettering('HOLIDAYS', 0, 102, 0.72, { tracking: 16, fillStroke: '#F2CA66', ink, strokeW: 13, inkExtra: 7, highW: 0 })}
  </g>`;

  // STAMP 2 (1500, 520): "JOY" Crimson & Gold Starburst Medallion
  let joyPts = [];
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    const r = i % 2 === 0 ? 255 : 212;
    joyPts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
  }
  const s2 = `
  <g id="badge_2_joy_starburst" transform="translate(1500, 525)">
    <polygon points="${joyPts.join(' ')}" fill="url(#crimB)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
    <circle cx="0" cy="0" r="186" fill="none" stroke="url(#goldB)" stroke-width="6.5"/>
    ${starSpark(0, -124, 24, 'url(#goldB)', ink, 3)}
    ${starSpark(0, 124, 24, 'url(#goldB)', ink, 3)}
    ${renderLettering('JOY', 0, 4, 1.35, { tracking: 24, fillStroke: '#FFF8E8', ink, strokeW: 15, inkExtra: 8, shadowDx: 7, shadowDy: 8, shadowColor: '#D9A73E', highW: 0 })}
  </g>`;

  // STAMP 3 (2440, 520): "PEACE" Midnight Navy Celestial Oval Stamp
  const s3 = `
  <g id="badge_3_peace_celestial_oval" transform="translate(2440, 525)">
    <ellipse cx="0" cy="0" rx="295" ry="205" fill="url(#navyB)" stroke="${ink}" stroke-width="10"/>
    <ellipse cx="0" cy="0" rx="262" ry="174" fill="none" stroke="url(#goldB)" stroke-width="6"/>
    <ellipse cx="0" cy="0" rx="242" ry="154" fill="none" stroke="#8EB4DE" stroke-width="3.5" stroke-dasharray="10 8"/>
    ${starSpark(0, -104, 26, 'url(#goldB)', ink, 3)}
    ${starSpark(0, 104, 26, 'url(#goldB)', ink, 3)}
    ${renderLettering('PEACE', 0, 2, 0.98, { tracking: 22, fillStroke: '#F2CA66', ink, strokeW: 14, inkExtra: 7, highW: 0 })}
  </g>`;

  // STAMP 4 (560, 1475): "CHEERS" Burgundy Ribbon Banner Badge
  const s4 = `
  <g id="badge_4_cheers_ribbon" transform="translate(560, 1480)">
    <path d="M -265 18 L -365 44 L -326 104 L -360 162 L -215 132 Z" fill="#580E1A" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
    <path d="M 265 18 L 365 44 L 326 104 L 360 162 L 215 132 Z" fill="#580E1A" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
    <path d="M -282 -68 C -115 -112, 115 -112, 282 -68 L 268 96 C 106 54, -106 54, -268 96 Z" fill="url(#crimB)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
    <path d="M -255 -46 C -104 -86, 104 -86, 255 -46" fill="none" stroke="#F6D884" stroke-width="5"/>
    <path d="M -245 70 C -98 32, 98 32, 245 70" fill="none" stroke="#F6D884" stroke-width="5"/>
    ${renderLettering('CHEERS', 0, 12, 0.85, { tracking: 20, fillStroke: '#FFFBF2', ink, strokeW: 13, inkExtra: 7, highW: 0 })}
  </g>`;

  // STAMP 5 (1500, 1475): "NOEL" Art-Deco Diamond Crest
  const s5 = `
  <g id="badge_5_noel_deco_diamond" transform="translate(1500, 1480)">
    <polygon points="0,-255 295,0 0,255 -295,0" fill="url(#pineB)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <polygon points="0,-215 248,0 0,215 -248,0" fill="none" stroke="url(#goldB)" stroke-width="6.5" stroke-linejoin="round"/>
    ${starSpark(0, -135, 28, 'url(#goldB)', ink, 3.5)}
    ${starSpark(0, 135, 28, 'url(#goldB)', ink, 3.5)}
    ${renderLettering('NOEL', 0, 4, 1.05, { tracking: 24, fillStroke: '#F5D072', ink, strokeW: 14, inkExtra: 8, highW: 0 })}
  </g>`;

  // STAMP 6 (2440, 1475): "WARM WISHES" Kraft Scalloped Circular Sticker
  let sc = '';
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    sc += `<circle cx="${(Math.cos(a) * 204).toFixed(1)}" cy="${(Math.sin(a) * 204).toFixed(1)}" r="46" fill="url(#kraftB)" stroke="${ink}" stroke-width="8.5"/>`;
  }
  const s6 = `
  <g id="badge_6_warm_wishes_kraft_seal" transform="translate(2440, 1480)">
    ${sc}
    <circle cx="0" cy="0" r="210" fill="url(#kraftB)"/>
    <circle cx="0" cy="0" r="178" fill="none" stroke="#1A4B38" stroke-width="6" stroke-dasharray="12 8"/>
    ${renderLettering('WARM', 0, -52, 0.72, { tracking: 22, fillStroke: '#1A4B38', ink, strokeW: 13, inkExtra: 6, highW: 0 })}
    ${renderLettering('WISHES', 0, 56, 0.74, { tracking: 16, fillStroke: '#9A1F33', ink, strokeW: 13, inkExtra: 6, highW: 0 })}
  </g>`;

  const body = `
  <g id="happy_holidays_greeting_badges_6in1_pack">
    ${s1}
    ${s2}
    ${s3}
    ${s4}
    ${s5}
    ${s6}
  </g>`;

  return wrapSvg(defs, body);
}

const ASSETS = [
  { id: 'S91', file: 'S91_happy_holidays_gold_serif_wreath_lettering_vector.svg', build: buildS91, transparent: true },
  { id: 'S92', file: 'S92_seasons_greetings_midnight_art_deco_badge_vector.svg', build: buildS92, transparent: true },
  { id: 'S93', file: 'S93_warm_wishes_retro_crimson_ribbon_lettering_vector.svg', build: buildS93, transparent: true },
  { id: 'S94', file: 'S94_joy_and_peace_botanical_holiday_emblem_vector.svg', build: buildS94, transparent: true },
  { id: 'S95', file: 'S95_happy_holidays_greeting_phrases_badges_set_vector.svg', build: buildS95, transparent: true },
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
    console.log(`PASS Gate 1: ${item.file} (${kb} KB) [6.00 MP, transparent=${item.transparent}, 0 <text> tags]`);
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
