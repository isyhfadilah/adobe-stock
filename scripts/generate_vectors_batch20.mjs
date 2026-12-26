import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_20');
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
// 100% ORIGINAL PROCEDURAL OUTLINED LETTERING & NUMERAL ENGINE (0 <text> TAGS!)
// ============================================================================
const GLYPHS = {
  A: { w: 72, d: 'M 6 100 L 36 4 L 66 100 M 16 68 L 56 68' },
  C: { w: 68, d: 'M 62 22 C 54 6, 38 2, 26 4 C 10 8, 4 28, 4 50 C 4 74, 10 92, 26 96 C 38 98, 54 94, 62 78' },
  E: { w: 60, d: 'M 54 4 L 8 4 L 8 96 L 54 96 M 8 48 L 46 48' },
  H: { w: 68, d: 'M 8 4 L 8 96 M 60 4 L 60 96 M 8 48 L 60 48' },
  L: { w: 56, d: 'M 8 4 L 8 96 L 52 96' },
  N: { w: 70, d: 'M 8 96 L 8 4 L 62 96 L 62 4' },
  O: { w: 74, d: 'M 37 4 C 14 4, 4 24, 4 50 C 4 76, 14 96, 37 96 C 60 96, 70 76, 70 50 C 70 24, 60 4, 37 4 Z' },
  P: { w: 64, d: 'M 8 96 L 8 4 L 38 4 C 54 4, 60 16, 60 30 C 60 44, 54 56, 38 56 L 8 56' },
  R: { w: 66, d: 'M 8 96 L 8 4 L 38 4 C 54 4, 60 16, 60 30 C 60 44, 54 54, 38 54 L 8 54 M 36 54 L 60 96' },
  S: { w: 62, d: 'M 56 20 C 52 6, 38 2, 24 4 C 12 6, 6 16, 6 26 C 6 40, 18 44, 32 48 C 48 52, 58 58, 58 74 C 58 88, 46 98, 28 96 C 14 96, 6 88, 4 76' },
  W: { w: 92, d: 'M 6 4 L 22 96 L 46 34 L 70 96 L 86 4' },
  Y: { w: 66, d: 'M 6 4 L 33 52 L 60 4 M 33 52 L 33 96' },
  '0': { w: 72, d: 'M 36 4 C 14 4, 6 24, 6 50 C 6 76, 14 96, 36 96 C 58 96, 66 76, 66 50 C 66 24, 58 4, 36 4 Z' },
  '2': { w: 68, d: 'M 8 28 C 8 10, 22 4, 36 4 C 52 4, 62 14, 62 28 C 62 44, 48 54, 28 70 L 6 96 L 64 96' },
  '7': { w: 66, d: 'M 6 4 L 62 4 L 26 96' },
  ' ': { w: 34, d: '' },
};

function renderLettering(text, cx, cy, scale, opts = {}) {
  const {
    tracking = 18,
    fillStroke = '#E2B44B',
    ink = '#0E182B',
    highlight = '#FFF6D2',
    shadowColor = '#142647',
    strokeW = 14,
    inkExtra = 10,
    shadowDx = 0,
    shadowDy = 0,
    highW = 3.2,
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
      s += `<path d="${g.d}" transform="translate(${x.toFixed(1)}, -50)" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${opacity < 1 ? ` opacity="${opacity}"` : ''}/>`;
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
    out += buildLayer(highlight, highW, -strokeW * 0.14 * scale, -strokeW * 0.14 * scale, 0.75);
  }
  out += `</g>`;
  return out;
}

function starSpark(cx, cy, r, fill, ink = '#0E182B', sw = 4.5) {
  const ir = r * 0.24;
  return `<path d="M ${cx} ${cy - r} Q ${cx} ${cy - ir} ${cx + r} ${cy} Q ${cx} ${cy + ir} ${cx} ${cy + r} Q ${cx} ${cy + ir} ${cx - r} ${cy} Q ${cx} ${cy - ir} ${cx} ${cy - r} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`;
}

// Radial geometric firework burst (solid hex rays so zero gradient-stroke bugs!)
function fireworkBurst(cx, cy, r, cMain, cAccent, ink = '#0E182B', rays = 12) {
  let out = `<g transform="translate(${cx},${cy})">`;
  for (let i = 0; i < rays; i++) {
    const a = (i * Math.PI * 2) / rays;
    const len = i % 2 === 0 ? r : r * 0.72;
    const x1 = Math.cos(a) * (r * 0.22);
    const y1 = Math.sin(a) * (r * 0.22);
    const x2 = Math.cos(a) * len;
    const y2 = Math.sin(a) * len;
    const col = i % 2 === 0 ? cMain : cAccent;
    out += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${ink}" stroke-width="11" stroke-linecap="round"/>`;
    out += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="5.5" stroke-linecap="round"/>`;
    out += `<circle cx="${(Math.cos(a) * (len + 16)).toFixed(1)}" cy="${(Math.sin(a) * (len + 16)).toFixed(1)}" r="7" fill="${col}" stroke="${ink}" stroke-width="3"/>`;
  }
  out += `<circle cx="0" cy="0" r="14" fill="${cMain}" stroke="${ink}" stroke-width="4.5"/>`;
  out += `</g>`;
  return out;
}

// ============================================================================
// S96: "HAPPY NEW YEAR 2027" GOLD ART-DECO STARBURST EMBLEM
// ============================================================================
function buildS96() {
  const ink = '#0E182B';
  const defs = `
    <linearGradient id="goldFoil" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF4C4"/>
      <stop offset="45%" stop-color="#E5B74C"/>
      <stop offset="100%" stop-color="#9A6B19"/>
    </linearGradient>
    <linearGradient id="midnightBlue" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#28447A"/>
      <stop offset="100%" stop-color="#122140"/>
    </linearGradient>`;

  // Radiating Art-Deco Fan Crown at top
  let fanRays = '';
  for (let i = -4; i <= 4; i++) {
    const deg = i * 16;
    const len = 250 - Math.abs(i) * 26;
    fanRays += `<g transform="translate(1500, 560) rotate(${deg})">
      <polygon points="0,0 -14,${-len * 0.7} 0,${-len} 14,${-len * 0.7}" fill="${i % 2 === 0 ? 'url(#goldFoil)' : 'url(#midnightBlue)'}" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
    </g>`;
  }

  const body = `
  <g id="happy_new_year_2027_art_deco_emblem">
    <!-- Top Art-Deco Sunburst Crown -->
    <g id="art_deco_sunburst_crown">
      ${fanRays}
      <path d="M 1345 560 A 155 155 0 0 1 1655 560 Z" fill="url(#midnightBlue)" stroke="${ink}" stroke-width="9"/>
      <path d="M 1388 560 A 112 112 0 0 1 1612 560 Z" fill="none" stroke="url(#goldFoil)" stroke-width="6"/>
      ${starSpark(1500, 498, 42, 'url(#goldFoil)', ink, 4.5)}
    </g>

    <!-- Header: "HAPPY NEW YEAR" -->
    <g id="header_happy_new_year">
      <polygon points="620,695 885,688 885,702" fill="url(#goldFoil)" stroke="${ink}" stroke-width="5"/>
      <polygon points="2380,695 2115,688 2115,702" fill="url(#goldFoil)" stroke="${ink}" stroke-width="5"/>
      ${renderLettering('HAPPY NEW YEAR', 1500, 695, 1.05, {
        tracking: 24,
        fillStroke: '#1A315C',
        ink,
        highlight: '#7EA6DB',
        strokeW: 13,
        inkExtra: 8,
        highW: 2.5,
      })}
    </g>

    <!-- Monumental 3D-Extruded Gold "2027" -->
    <g id="hero_numerals_2027">
      ${renderLettering('2027', 1500, 1145, 5.15, {
        tracking: 30,
        fillStroke: '#E6B94E',
        ink,
        highlight: '#FFF8D6',
        strokeW: 16,
        inkExtra: 10,
        shadowDx: 22,
        shadowDy: 26,
        shadowColor: '#162A4F',
        highW: 4,
      })}
    </g>

    <!-- Bottom Symmetrical Art-Deco Chevron & Stars -->
    <g id="bottom_deco_flourish">
      <polygon points="785,1555 1415,1546 1415,1564" fill="url(#goldFoil)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon points="2215,1555 1585,1546 1585,1564" fill="url(#goldFoil)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon points="1500,1498 1568,1555 1500,1612 1432,1555" fill="url(#midnightBlue)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
      ${starSpark(1500, 1555, 36, 'url(#goldFoil)', ink, 4)}
      ${starSpark(395, 1145, 54, 'url(#goldFoil)', ink, 5)}
      ${starSpark(2605, 1145, 54, 'url(#goldFoil)', ink, 5)}
      <circle cx="485" cy="905" r="16" fill="url(#goldFoil)" stroke="${ink}" stroke-width="4.5"/>
      <circle cx="2515" cy="905" r="16" fill="url(#goldFoil)" stroke="${ink}" stroke-width="4.5"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S97: SCULPTED METALLIC GOLD FOIL "2027" NUMBER BALLOONS & CONFETTI HERO
// ============================================================================
function buildS97() {
  const ink = '#2A1B10';
  const defs = `
    <linearGradient id="balloonGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF7D4"/>
      <stop offset="28%" stop-color="#F6CE68"/>
      <stop offset="65%" stop-color="#D4972A"/>
      <stop offset="100%" stop-color="#8C5B10"/>
    </linearGradient>
    <linearGradient id="balloonRose" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFEAE2"/>
      <stop offset="32%" stop-color="#EBA990"/>
      <stop offset="68%" stop-color="#C67458"/>
      <stop offset="100%" stop-color="#85422D"/>
    </linearGradient>`;

  // Plump Inflated Foil Balloon Numeral Helper (extra-thick rounded contour + glossy specular ridges + dangling string!)
  function foilBalloon(char, cx, cy, rotDeg, gradId, baseColor, ribbonColor) {
    const g = GLYPHS[char];
    const scale = 5.4;
    return `<g transform="translate(${cx},${cy}) rotate(${rotDeg})">
      <!-- Dangling Curly String -->
      <path d="M 0 285 C -38 365, 42 435, -18 525 C -52 575, 18 625, -8 675" fill="none" stroke="${ink}" stroke-width="11" stroke-linecap="round"/>
      <path d="M 0 285 C -38 365, 42 435, -18 525 C -52 575, 18 625, -8 675" fill="none" stroke="${ribbonColor}" stroke-width="5" stroke-linecap="round"/>
      <!-- Inflated Balloon Knot Tab at bottom -->
      <polygon points="0,262 -22,294 22,294" fill="${baseColor}" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>
      <!-- Inflated Foil Numeral Silhouette -->
      <g transform="scale(${scale})">
        <path d="${g.d}" transform="translate(${(-g.w / 2).toFixed(1)}, -50)" fill="none" stroke="${ink}" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${g.d}" transform="translate(${(-g.w / 2).toFixed(1)}, -50)" fill="none" stroke="url(#${gradId})" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Soft Inner Crease Shadow -->
        <path d="${g.d}" transform="translate(${(-g.w / 2 + 1.4).toFixed(1)}, -48.6)" fill="none" stroke="#8C5B10" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity="0.28"/>
        <!-- Glossy Inflated Mylar Specular Highlight -->
        <path d="${g.d}" transform="translate(${(-g.w / 2 - 2.6).toFixed(1)}, -52.6)" fill="none" stroke="#FFFFFF" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.72"/>
      </g>
    </g>`;
  }

  const body = `
  <g id="foil_balloons_2027_hero">
    <!-- Floating Celebratory Stars & Confetti Dots -->
    <g id="floating_confetti">
      ${starSpark(520, 480, 56, 'url(#balloonGold)', ink, 5)}
      ${starSpark(2480, 460, 56, 'url(#balloonGold)', ink, 5)}
      ${starSpark(1185, 345, 42, 'url(#balloonRose)', ink, 4.5)}
      ${starSpark(1835, 365, 46, 'url(#balloonGold)', ink, 4.5)}
      ${starSpark(665, 1345, 38, 'url(#balloonRose)', ink, 4)}
      ${starSpark(2345, 1325, 38, 'url(#balloonGold)', ink, 4)}
      <circle cx="885" cy="415" r="18" fill="url(#balloonGold)" stroke="${ink}" stroke-width="4.5"/>
      <circle cx="1505" cy="315" r="15" fill="url(#balloonRose)" stroke="${ink}" stroke-width="4.5"/>
      <circle cx="2125" cy="425" r="18" fill="url(#balloonRose)" stroke="${ink}" stroke-width="4.5"/>
      <circle cx="1015" cy="1445" r="15" fill="url(#balloonGold)" stroke="${ink}" stroke-width="4.5"/>
      <circle cx="1985" cy="1435" r="16" fill="url(#balloonRose)" stroke="${ink}" stroke-width="4.5"/>
    </g>

    <!-- 4 Sculpted Metallic Foil Number Balloons: 2 - 0 - 2 - 7 -->
    <g id="metallic_number_balloons">
      ${foilBalloon('2', 805, 895, -9, 'balloonGold', '#E5B248', '#DFB14B')}
      ${foilBalloon('0', 1275, 835, 6, 'balloonRose', '#DA8D72', '#D88D72')}
      ${foilBalloon('2', 1735, 885, -6, 'balloonGold', '#E5B248', '#DFB14B')}
      ${foilBalloon('7', 2195, 835, 9, 'balloonRose', '#DA8D72', '#D88D72')}
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S98: "HAPPY NEW YEAR 2027" MIDNIGHT SAPPHIRE & ROSE-GOLD GALA ARCH BADGE
// ============================================================================
function buildS98() {
  const ink = '#0C1324';
  const defs = `
    <linearGradient id="sapphireGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#253A6B"/>
      <stop offset="55%" stop-color="#142242"/>
      <stop offset="100%" stop-color="#0B1329"/>
    </linearGradient>
    <linearGradient id="roseGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFE6DC"/>
      <stop offset="45%" stop-color="#E5A28A"/>
      <stop offset="100%" stop-color="#A65E46"/>
    </linearGradient>
    <linearGradient id="champGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF2BE"/>
      <stop offset="50%" stop-color="#E5B74C"/>
      <stop offset="100%" stop-color="#9A6C1A"/>
    </linearGradient>`;

  const body = `
  <g id="happy_new_year_2027_gala_arch_badge">
    <!-- Flanking Fireworks Bursting Behind Arch -->
    ${fireworkBurst(765, 545, 165, '#E5B74C', '#E5A28A', ink, 12)}
    ${fireworkBurst(2235, 545, 165, '#E5B74C', '#E5A28A', ink, 12)}

    <!-- Arched Sapphire Gala Crest -->
    <path d="M 885 1665 L 885 885 C 885 455, 1145 275, 1500 275 C 1855 275, 2115 455, 2115 885 L 2115 1665 Z" fill="url(#sapphireGrad)" stroke="${ink}" stroke-width="14" stroke-linejoin="round"/>
    <path d="M 935 1615 L 935 895 C 935 505, 1175 335, 1500 335 C 1825 335, 2065 505, 2065 895 L 2065 1615 Z" fill="none" stroke="url(#roseGold)" stroke-width="9" stroke-linejoin="round"/>
    <path d="M 975 1575 L 975 905 C 975 545, 1198 378, 1500 378 C 1802 378, 2025 545, 2025 905 L 2025 1575 Z" fill="none" stroke="#5B7DB3" stroke-width="4" stroke-dasharray="14 10"/>

    <!-- Top Crown Starburst -->
    ${starSpark(1500, 525, 76, 'url(#champGold)', ink, 5.5)}
    ${starSpark(1335, 555, 34, 'url(#roseGold)', ink, 4)}
    ${starSpark(1665, 555, 34, 'url(#roseGold)', ink, 4)}

    <!-- Stacked Gala Typography -->
    ${renderLettering('HAPPY', 1500, 745, 1.35, { tracking: 34, fillStroke: '#FFE8DC', ink, strokeW: 13, inkExtra: 7, highW: 0 })}
    ${renderLettering('NEW YEAR', 1500, 945, 1.35, { tracking: 24, fillStroke: '#E8A890', ink, strokeW: 13, inkExtra: 7, highW: 0 })}

    <!-- Gold Divider Line -->
    <polygon points="1075,1095 1445,1089 1445,1101" fill="url(#champGold)"/>
    <polygon points="1925,1095 1555,1089 1555,1101" fill="url(#champGold)"/>
    ${starSpark(1500, 1095, 26, 'url(#champGold)', ink, 3)}

    <!-- Grand "2027" Numerals -->
    ${renderLettering('2027', 1500, 1345, 2.75, {
      tracking: 28,
      fillStroke: '#F2C75C',
      ink,
      highlight: '#FFF8D6',
      strokeW: 15,
      inkExtra: 9,
      shadowDx: 10,
      shadowDy: 12,
      shadowColor: '#091022',
      highW: 3.5,
    })}
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S99: "HAPPY NEW YEAR 2027" RETRO EMERALD RIBBON & CREAM 3D BLOCK LOCKUP
// ============================================================================
function buildS99() {
  const ink = '#1F1612';
  const defs = `
    <linearGradient id="emeraldRib" x1="0%" y1="0%" x2="100%" y2="10%">
      <stop offset="0%" stop-color="#2D785A"/>
      <stop offset="50%" stop-color="#18523B"/>
      <stop offset="100%" stop-color="#0D3223"/>
    </linearGradient>
    <linearGradient id="brassG" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF2BE"/>
      <stop offset="48%" stop-color="#E2B249"/>
      <stop offset="100%" stop-color="#9A6C1A"/>
    </linearGradient>`;

  const body = `
  <g id="retro_2027_emerald_ribbon_lockup">
    <!-- Celebratory Fireworks Flanking Top (unobstructed!) -->
    ${fireworkBurst(485, 455, 145, '#E2B249', '#B52638', ink, 10)}
    ${fireworkBurst(2515, 455, 145, '#E2B249', '#B52638', ink, 10)}

    <!-- Monumental Retro Cream 3D-Extruded "2027" -->
    <g id="retro_2027_numerals">
      ${renderLettering('2027', 1500, 815, 4.95, {
        tracking: 30,
        fillStroke: '#FCF4E4',
        ink,
        highlight: '#FFFFFF',
        strokeW: 16,
        inkExtra: 11,
        shadowDx: 22,
        shadowDy: 26,
        shadowColor: '#18523B',
        highW: 4,
      })}
    </g>

    <!-- Sweeping Emerald Velvet Ribbon Holding "HAPPY NEW YEAR" -->
    <g id="emerald_ribbon_banner" transform="translate(1500, 1345)">
      <path d="M -735 45 L -935 82 L -865 168 L -925 248 L -645 212 Z" fill="#0E3324" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M 735 45 L 935 82 L 865 168 L 925 248 L 645 212 Z" fill="#0E3324" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M -765 -84 C -315 -148, 315 -148, 765 -84 L 742 138 C 295 76, -295 76, -742 138 Z" fill="url(#emeraldRib)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
      <path d="M -722 -52 C -292 -112, 292 -112, 722 -52" fill="none" stroke="#F6D884" stroke-width="6" stroke-linecap="round"/>
      <path d="M -705 104 C -282 48, 282 48, 705 104" fill="none" stroke="#F6D884" stroke-width="6" stroke-linecap="round"/>
      ${renderLettering('HAPPY NEW YEAR', 0, 2, 1.02, {
        tracking: 22,
        fillStroke: '#F7D77E',
        ink,
        highlight: '#FFF8D8',
        strokeW: 13,
        inkExtra: 8,
        highW: 2.5,
      })}
    </g>

    <!-- Top & Bottom Star Accents -->
    ${starSpark(1500, 355, 62, 'url(#brassG)', ink, 5.5)}
    ${starSpark(1325, 385, 32, '#B52638', ink, 4)}
    ${starSpark(1675, 385, 32, '#B52638', ink, 4)}
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S100: SET OF 6 NEW YEAR 2027 GREETING BADGES & STAMPS (6-IN-1 PACK)
// ============================================================================
function buildS100() {
  const ink = '#141820';
  const defs = `
    <linearGradient id="g100" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF2BE"/>
      <stop offset="48%" stop-color="#E2B249"/>
      <stop offset="100%" stop-color="#9A6C1A"/>
    </linearGradient>
    <linearGradient id="n100" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#284272"/>
      <stop offset="100%" stop-color="#111E3A"/>
    </linearGradient>
    <linearGradient id="e100" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2B6E52"/>
      <stop offset="100%" stop-color="#123828"/>
    </linearGradient>
    <linearGradient id="c100" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#C2364A"/>
      <stop offset="100%" stop-color="#781424"/>
    </linearGradient>
    <linearGradient id="r100" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FBE1D6"/>
      <stop offset="100%" stop-color="#CF8268"/>
    </linearGradient>
    <linearGradient id="cr100" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFDF7"/>
      <stop offset="100%" stop-color="#E8DAC2"/>
    </linearGradient>`;

  // BADGE 1 (560, 525): "2027" Midnight & Gold Circular Starburst Seal
  const b1 = `
  <g id="badge_1_2027_midnight_seal" transform="translate(560, 525)">
    <circle cx="0" cy="0" r="245" fill="url(#n100)" stroke="${ink}" stroke-width="10"/>
    <circle cx="0" cy="0" r="214" fill="none" stroke="url(#g100)" stroke-width="6.5"/>
    <circle cx="0" cy="0" r="192" fill="none" stroke="#85AAD6" stroke-width="3.5" stroke-dasharray="10 8"/>
    ${starSpark(0, -128, 30, 'url(#g100)', ink, 3.5)}
    ${starSpark(0, 128, 30, 'url(#g100)', ink, 3.5)}
    ${renderLettering('2027', 0, 4, 1.15, { tracking: 18, fillStroke: '#F4CC68', ink, strokeW: 15, inkExtra: 8, highW: 0 })}
  </g>`;

  // BADGE 2 (1500, 525): "HAPPY 2027" Scalloped Gold & Emerald Sticker
  let sc2 = '';
  for (let i = 0; i < 18; i++) {
    const a = (i * Math.PI * 2) / 18;
    sc2 += `<circle cx="${(Math.cos(a) * 204).toFixed(1)}" cy="${(Math.sin(a) * 204).toFixed(1)}" r="44" fill="url(#g100)" stroke="${ink}" stroke-width="8.5"/>`;
  }
  const b2 = `
  <g id="badge_2_happy_2027_scalloped" transform="translate(1500, 525)">
    ${sc2}
    <circle cx="0" cy="0" r="208" fill="url(#g100)"/>
    <circle cx="0" cy="0" r="176" fill="url(#e100)" stroke="${ink}" stroke-width="7.5"/>
    ${renderLettering('HAPPY', 0, -52, 0.62, { tracking: 20, fillStroke: '#FFFBF2', ink, strokeW: 13, inkExtra: 6, highW: 0 })}
    ${renderLettering('2027', 0, 54, 0.92, { tracking: 18, fillStroke: '#F6D272', ink, strokeW: 15, inkExtra: 7, highW: 0 })}
  </g>`;

  // BADGE 3 (2440, 525): "NEW YEAR" Sweeping Crimson Ribbon Banner
  const b3 = `
  <g id="badge_3_new_year_ribbon" transform="translate(2440, 525)">
    <path d="M -275 18 L -368 44 L -330 104 L -362 162 L -222 132 Z" fill="#5A0D1B" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
    <path d="M 275 18 L 368 44 L 330 104 L 362 162 L 222 132 Z" fill="#5A0D1B" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
    <path d="M -292 -68 C -115 -112, 115 -112, 292 -68 L 278 96 C 106 54, -106 54, -278 96 Z" fill="url(#c100)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
    <path d="M -265 -46 C -104 -86, 104 -86, 265 -46" fill="none" stroke="#F6D884" stroke-width="5"/>
    <path d="M -255 70 C -98 32, 98 32, 255 70" fill="none" stroke="#F6D884" stroke-width="5"/>
    ${renderLettering('NEW YEAR', 0, -4, 0.64, { tracking: 18, fillStroke: '#FFFBF2', ink, strokeW: 13, inkExtra: 7, highW: 0 })}
  </g>`;

  // BADGE 4 (560, 1475): "2027" Art-Deco Diamond Crest in Navy & Rose Gold
  const b4 = `
  <g id="badge_4_2027_deco_diamond" transform="translate(560, 1480)">
    <polygon points="0,-255 295,0 0,255 -295,0" fill="url(#n100)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <polygon points="0,-215 248,0 0,215 -248,0" fill="none" stroke="url(#r100)" stroke-width="6.5" stroke-linejoin="round"/>
    ${starSpark(0, -135, 28, 'url(#r100)', ink, 3.5)}
    ${starSpark(0, 135, 28, 'url(#r100)', ink, 3.5)}
    ${renderLettering('2027', 0, 4, 1.05, { tracking: 20, fillStroke: '#F5C1AD', ink, strokeW: 15, inkExtra: 8, highW: 0 })}
  </g>`;

  // BADGE 5 (1500, 1475): "CHEERS 2027" Arched Black-and-Gold Gala Badge
  const b5 = `
  <g id="badge_5_cheers_2027_arch" transform="translate(1500, 1480)">
    <path d="M -275 210 L -275 -65 C -275 -225, 275 -225, 275 -65 L 275 210 Z" fill="#1A1E26" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M -245 182 L -245 -55 C -245 -186, 245 -186, 245 -55 L 245 182 Z" fill="none" stroke="url(#g100)" stroke-width="6.5" stroke-linejoin="round"/>
    ${starSpark(0, -108, 32, 'url(#g100)', ink, 4)}
    ${renderLettering('CHEERS', 0, -4, 0.72, { tracking: 20, fillStroke: '#FAF4E6', ink, strokeW: 13, inkExtra: 7, highW: 0 })}
    ${renderLettering('2027', 0, 102, 0.92, { tracking: 20, fillStroke: '#F4CC68', ink, strokeW: 15, inkExtra: 7, highW: 0 })}
  </g>`;

  // BADGE 6 (2440, 1475): "HELLO 2027" Warm Cream & Brass Rounded Label
  const b6 = `
  <g id="badge_6_hello_2027_label" transform="translate(2440, 1480)">
    <rect x="-275" y="-195" width="550" height="390" rx="56" fill="url(#cr100)" stroke="${ink}" stroke-width="10"/>
    <rect x="-245" y="-165" width="490" height="330" rx="38" fill="none" stroke="url(#g100)" stroke-width="7"/>
    <rect x="-225" y="-145" width="450" height="290" rx="26" fill="none" stroke="#18523B" stroke-width="3.5" stroke-dasharray="12 8"/>
    ${renderLettering('HELLO', 0, -56, 0.78, { tracking: 24, fillStroke: '#18523B', ink, strokeW: 13, inkExtra: 6, highW: 0 })}
    ${renderLettering('2027', 0, 62, 1.05, { tracking: 22, fillStroke: '#9A1F33', ink, strokeW: 15, inkExtra: 7, highW: 0 })}
  </g>`;

  const body = `
  <g id="new_year_2027_badges_6in1_pack">
    ${b1}
    ${b2}
    ${b3}
    ${b4}
    ${b5}
    ${b6}
  </g>`;

  return wrapSvg(defs, body);
}

const ASSETS = [
  { id: 'S96', file: 'S96_happy_new_year_2027_gold_art_deco_emblem_vector.svg', build: buildS96, transparent: true },
  { id: 'S97', file: 'S97_2027_gold_foil_balloons_confetti_hero_vector.svg', build: buildS97, transparent: true },
  { id: 'S98', file: 'S98_happy_new_year_2027_midnight_gala_arch_badge_vector.svg', build: buildS98, transparent: true },
  { id: 'S99', file: 'S99_2027_retro_emerald_ribbon_fireworks_lettering_vector.svg', build: buildS99, transparent: true },
  { id: 'S100', file: 'S100_new_year_2027_greeting_badges_stamps_set_vector.svg', build: buildS100, transparent: true },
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
