import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_18');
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

// Shared helper: Evergreen pine sprig pointing up from (0,0)
function pineSprigSvg(x, y, len, rotDeg, cDark = '#1A4837', cMid = '#2F7458', ink = '#15251E', sw = 4) {
  let out = `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">`;
  out += `<path d="M 0 0 Q 6 ${(-len * 0.5).toFixed(1)} 0 ${(-len).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(sw * 1.8).toFixed(1)}" stroke-linecap="round"/>`;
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

// Shared helper: Scalloped Holly Leaf pointing up from (0,0)
function hollyLeafSvg(x, y, len, wid, rotDeg, fill = 'url(#hollyGrad)', high = '#5EB282', ink = '#15251E', sw = 5.5) {
  const l = len;
  const w = wid;
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">
    <path d="M 0 0 C ${(-w * 0.35).toFixed(1)} ${(-l * 0.14).toFixed(1)}, ${(-w * 0.85).toFixed(1)} ${(-l * 0.18).toFixed(1)}, ${(-w * 0.95).toFixed(1)} ${(-l * 0.34).toFixed(1)} C ${(-w * 0.68).toFixed(1)} ${(-l * 0.44).toFixed(1)}, ${(-w * 0.72).toFixed(1)} ${(-l * 0.56).toFixed(1)}, ${(-w * 0.92).toFixed(1)} ${(-l * 0.68).toFixed(1)} C ${(-w * 0.56).toFixed(1)} ${(-l * 0.76).toFixed(1)}, ${(-w * 0.38).toFixed(1)} ${(-l * 0.88).toFixed(1)}, 0 ${(-l).toFixed(1)} C ${(w * 0.38).toFixed(1)} ${(-l * 0.88).toFixed(1)}, ${(w * 0.56).toFixed(1)} ${(-l * 0.76).toFixed(1)}, ${(w * 0.92).toFixed(1)} ${(-l * 0.68).toFixed(1)} C ${(w * 0.72).toFixed(1)} ${(-l * 0.56).toFixed(1)}, ${(w * 0.68).toFixed(1)} ${(-l * 0.44).toFixed(1)}, ${(w * 0.95).toFixed(1)} ${(-l * 0.34).toFixed(1)} C ${(w * 0.85).toFixed(1)} ${(-l * 0.18).toFixed(1)}, ${(w * 0.35).toFixed(1)} ${(-l * 0.14).toFixed(1)}, 0 0 Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M 0 -6 L 0 ${(-l * 0.88).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(sw * 0.6).toFixed(1)}" stroke-linecap="round"/>
    <path d="M 0 ${(-l * 0.30).toFixed(1)} L ${(-w * 0.52).toFixed(1)} ${(-l * 0.36).toFixed(1)} M 0 ${(-l * 0.58).toFixed(1)} L ${(-w * 0.52).toFixed(1)} ${(-l * 0.66).toFixed(1)} M 0 ${(-l * 0.30).toFixed(1)} L ${(w * 0.52).toFixed(1)} ${(-l * 0.36).toFixed(1)} M 0 ${(-l * 0.58).toFixed(1)} L ${(w * 0.52).toFixed(1)} ${(-l * 0.66).toFixed(1)}" fill="none" stroke="${high}" stroke-width="${(sw * 0.45).toFixed(1)}" stroke-linecap="round" opacity="0.72"/>
  </g>`;
}

// ============================================================================
// S86: VINTAGE BRASS HOLIDAY BELLS WITH VELVET BOW & HOLLY FOLIAGE HERO
// ============================================================================
function buildS86() {
  const ink = '#241612';
  const defs = `
    <linearGradient id="brassBell" x1="0%" y1="0%" x2="100%" y2="12%">
      <stop offset="0%" stop-color="#9A6A16"/>
      <stop offset="24%" stop-color="#FCE79D"/>
      <stop offset="48%" stop-color="#DFAA3C"/>
      <stop offset="76%" stop-color="#B67F1E"/>
      <stop offset="100%" stop-color="#784E0E"/>
    </linearGradient>
    <linearGradient id="bellInside" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#4A2D08"/>
      <stop offset="100%" stop-color="#8C5C14"/>
    </linearGradient>
    <linearGradient id="velvetCrimson" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#C4384C"/>
      <stop offset="52%" stop-color="#8F1C30"/>
      <stop offset="100%" stop-color="#570D1B"/>
    </linearGradient>
    <linearGradient id="velvetCrimsonDark" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#6E1222"/>
      <stop offset="100%" stop-color="#3E0812"/>
    </linearGradient>
    <linearGradient id="hollyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#358C5E"/>
      <stop offset="55%" stop-color="#1D5F3D"/>
      <stop offset="100%" stop-color="#0E3823"/>
    </linearGradient>`;

  // Sculpted Brass Bell centered at (0,0) top crown, flare at y=580
  function sculptedBell(cx, cy, rotDeg, scale = 1) {
    return `<g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${scale})">
      <!-- Top Hanging Crown Ring -->
      <circle cx="0" cy="-22" r="34" fill="none" stroke="${ink}" stroke-width="18"/>
      <circle cx="0" cy="-22" r="34" fill="none" stroke="#E5B74C" stroke-width="8"/>
      <!-- Bell Outer Silhouette -->
      <path d="M -92 14 C -152 42, -172 185, -198 335 C -222 455, -268 518, -304 562 C -215 612, 215 612, 304 562 C 268 518, 222 455, 198 335 C 172 185, 152 42, 92 14 C 48 -4, -48 -4, -92 14 Z" fill="url(#brassBell)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
      <!-- Engraved Decorative Bands on Bell -->
      <path d="M -178 242 C -65 268, 65 268, 178 242" fill="none" stroke="${ink}" stroke-width="7"/>
      <path d="M -186 278 C -68 304, 68 304, 186 278" fill="none" stroke="#FFF4C4" stroke-width="6" opacity="0.72"/>
      <path d="M -252 496 C -95 538, 95 538, 252 496" fill="none" stroke="${ink}" stroke-width="7.5"/>
      <path d="M -262 518 C -98 560, 98 560, 262 518" fill="none" stroke="#FFF4C4" stroke-width="6" opacity="0.7"/>
      <!-- Dark Interior Mouth & Brass Clapper -->
      <ellipse cx="0" cy="566" rx="284" ry="64" fill="url(#bellInside)" stroke="${ink}" stroke-width="10"/>
      <circle cx="0" cy="602" r="56" fill="url(#brassBell)" stroke="${ink}" stroke-width="9"/>
      <circle cx="-18" cy="586" r="16" fill="#FFF7D4" opacity="0.8"/>
      <!-- Specular Brass Highlight Curved Strip -->
      <path d="M -98 78 C -132 195, -158 345, -212 478" fill="none" stroke="#FFF9DF" stroke-width="18" stroke-linecap="round" opacity="0.65"/>
      <path d="M -66 102 C -94 212, -112 332, -148 446" fill="none" stroke="#FFF9DF" stroke-width="8" stroke-linecap="round" opacity="0.45"/>
    </g>`;
  }

  const body = `
  <g id="vintage_brass_holiday_bells_hero">
    <!-- Subtle Ground Shadow -->
    <ellipse cx="1500" cy="1718" rx="520" ry="52" fill="#241612" opacity="0.14"/>

    <!-- Back Evergreen Pine & Holly Foliage Spray -->
    <g id="bell_crown_foliage">
      ${pineSprigSvg(1445, 520, 440, -68, '#1A4837', '#2F7458', ink, 4.5)}
      ${pineSprigSvg(1555, 520, 440, 68, '#1A4837', '#2F7458', ink, 4.5)}
      ${hollyLeafSvg(1385, 550, 340, 118, -82, 'url(#hollyGrad)', '#62B886', ink, 7)}
      ${hollyLeafSvg(1615, 550, 340, 118, 82, 'url(#hollyGrad)', '#62B886', ink, 7)}
      ${hollyLeafSvg(1465, 525, 295, 102, -32, 'url(#hollyGrad)', '#62B886', ink, 6.5)}
      ${hollyLeafSvg(1535, 525, 295, 102, 32, 'url(#hollyGrad)', '#62B886', ink, 6.5)}
    </g>

    <!-- Twin Sculpted Brass Bells -->
    <g id="twin_brass_bells">
      ${sculptedBell(1585, 650, -24, 1.05)}
      ${sculptedBell(1415, 640, 26, 1.08)}
    </g>

    <!-- Flowing Crimson Velvet Double Bow at Crown -->
    <g id="crimson_velvet_bow" transform="translate(1500, 565)">
      <!-- Flowing Ribbon Tails -->
      <path d="M -32 32 C -122 155, -218 275, -295 365 L -208 340 L -175 408 C -112 292, -48 165, -8 42 Z" fill="url(#velvetCrimson)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M 32 32 C 122 155, 218 275, 295 365 L 208 340 L 175 408 C 112 292, 48 165, 8 42 Z" fill="url(#velvetCrimson)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <!-- Back Shadow Bow Loops -->
      <path d="M -24 -12 C -175 -168, -352 -88, -312 36 C -278 128, -124 94, -24 26 Z" fill="url(#velvetCrimsonDark)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M 24 -12 C 175 -168, 352 -88, 312 36 C 278 128, 124 94, 24 26 Z" fill="url(#velvetCrimsonDark)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <!-- Front Sculpted Velvet Bow Loops -->
      <path d="M -20 -10 C -172 -182, -365 -112, -326 8 C -292 104, -138 72, -20 18 Z" fill="url(#velvetCrimson)" stroke="${ink}" stroke-width="10.5" stroke-linejoin="round"/>
      <path d="M 20 -10 C 172 -182, 365 -112, 326 8 C 292 104, 138 72, 20 18 Z" fill="url(#velvetCrimson)" stroke="${ink}" stroke-width="10.5" stroke-linejoin="round"/>
      <!-- Gold Edge Piping & Velvet Fold Lines -->
      <path d="M -52 -2 C -145 -68, -232 -66, -268 -14" fill="none" stroke="#E5B74C" stroke-width="6.5" stroke-linecap="round" opacity="0.82"/>
      <path d="M 52 -2 C 145 -68, 232 -66, 268 -14" fill="none" stroke="#E5B74C" stroke-width="6.5" stroke-linecap="round" opacity="0.82"/>
      <!-- Center Knot -->
      <rect x="-56" y="-44" width="112" height="92" rx="30" fill="url(#velvetCrimson)" stroke="${ink}" stroke-width="10"/>
      <!-- Trio of Glossy Berries on Knot -->
      <circle cx="-26" cy="14" r="24" fill="url(#brassBell)" stroke="${ink}" stroke-width="6"/>
      <circle cx="26" cy="14" r="24" fill="url(#brassBell)" stroke="${ink}" stroke-width="6"/>
      <circle cx="0" cy="-16" r="26" fill="url(#brassBell)" stroke="${ink}" stroke-width="6"/>
      <circle cx="-8" cy="-24" r="7" fill="#FFF9DF"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S87: ANTIQUE BRONZE & GLASS WINTER HURRICANE LANTERN WITH CEDAR BASE HERO
// ============================================================================
function buildS87() {
  const ink = '#1D1815';
  const defs = `
    <linearGradient id="bronzeMetal" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#28221F"/>
      <stop offset="28%" stop-color="#584C44"/>
      <stop offset="56%" stop-color="#3A312C"/>
      <stop offset="82%" stop-color="#6B5C52"/>
      <stop offset="100%" stop-color="#1E1916"/>
    </linearGradient>
    <linearGradient id="brassTrim" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#9A6D1B"/>
      <stop offset="32%" stop-color="#F6DE92"/>
      <stop offset="68%" stop-color="#CFA03B"/>
      <stop offset="100%" stop-color="#875B14"/>
    </linearGradient>
    <radialGradient id="lanternGlow" cx="50%" cy="46%" r="54%">
      <stop offset="0%" stop-color="#FFFDF0"/>
      <stop offset="38%" stop-color="#FFE696" stop-opacity="0.88"/>
      <stop offset="76%" stop-color="#F4B254" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="#E69A3A" stop-opacity="0.08"/>
    </radialGradient>
    <linearGradient id="pillarWax" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#EADAC2"/>
      <stop offset="35%" stop-color="#FFFDF8"/>
      <stop offset="75%" stop-color="#F1E4CE"/>
      <stop offset="100%" stop-color="#D2BE9E"/>
    </linearGradient>
    <linearGradient id="hollyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#358C5E"/>
      <stop offset="55%" stop-color="#1D5F3D"/>
      <stop offset="100%" stop-color="#0E3823"/>
    </linearGradient>`;

  const body = `
  <g id="antique_bronze_winter_lantern_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1715" rx="495" ry="56" fill="#1D1815" opacity="0.15"/>

    <!-- Back Winter Cedar & Holly Crescent Wreath around Base -->
    <g id="lantern_base_foliage_back">
      ${pineSprigSvg(1145, 1615, 380, -68, '#1A4837', '#2F7458', ink, 4.5)}
      ${pineSprigSvg(1855, 1615, 380, 68, '#1A4837', '#2F7458', ink, 4.5)}
      ${hollyLeafSvg(1175, 1635, 225, 86, -54, 'url(#hollyGrad)', '#62B886', ink, 6)}
      ${hollyLeafSvg(1825, 1635, 225, 86, 54, 'url(#hollyGrad)', '#62B886', ink, 6)}
    </g>

    <!-- Tall Architectural Bronze & Brass Carriage Lantern -->
    <g id="bronze_carriage_lantern">
      <!-- Top Hanging Ring -->
      <circle cx="1500" cy="242" r="56" fill="none" stroke="${ink}" stroke-width="22"/>
      <circle cx="1500" cy="242" r="56" fill="none" stroke="#E2B756" stroke-width="10"/>

      <!-- Stepped Pagoda Dome Cap -->
      <path d="M 1455 292 L 1545 292 L 1575 362 L 1425 362 Z" fill="url(#brassTrim)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <path d="M 1365 362 L 1635 362 L 1758 518 L 1242 518 Z" fill="url(#bronzeMetal)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <!-- Vent Slots on Dome -->
      <rect x="1435" y="406" width="30" height="68" rx="12" fill="#FFE696" stroke="${ink}" stroke-width="5.5"/>
      <rect x="1485" y="406" width="30" height="68" rx="12" fill="#FFE696" stroke="${ink}" stroke-width="5.5"/>
      <rect x="1535" y="406" width="30" height="68" rx="12" fill="#FFE696" stroke="${ink}" stroke-width="5.5"/>
      <!-- Upper Cornice Molding -->
      <rect x="1192" y="514" width="616" height="44" rx="12" fill="url(#brassTrim)" stroke="${ink}" stroke-width="10"/>
      <rect x="1224" y="558" width="552" height="34" rx="8" fill="url(#bronzeMetal)" stroke="${ink}" stroke-width="9"/>

      <!-- Glass Chamber with Warm Candlelight Glow -->
      <rect x="1248" y="592" width="504" height="868" fill="url(#lanternGlow)" stroke="${ink}" stroke-width="10"/>

      <!-- Sculpted Ivory Pillar Candle Inside Chamber -->
      <g id="inner_pillar_candle">
        <!-- Candle Glow Halo -->
        <circle cx="1500" cy="878" r="148" fill="#FFE898" opacity="0.48"/>
        <!-- Flame -->
        <path d="M 1500 765 C 1542 835, 1554 902, 1500 928 C 1446 902, 1458 835, 1500 765 Z" fill="#FFB838" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>
        <path d="M 1500 818 C 1522 858, 1526 896, 1500 912 C 1474 896, 1478 858, 1500 818 Z" fill="#FFFDF0"/>
        <line x1="1500" y1="928" x2="1500" y2="968" stroke="${ink}" stroke-width="7.5" stroke-linecap="round"/>
        <!-- Pillar Candle Body with Melted Wax Drips -->
        <path d="M 1396 972 C 1422 958, 1578 958, 1604 972 L 1604 1454 L 1396 1454 Z" fill="url(#pillarWax)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
        <path d="M 1398 972 C 1435 998, 1458 1068, 1478 1062 C 1498 1056, 1496 998, 1532 998 C 1564 998, 1562 1082, 1584 1076 C 1598 1072, 1602 1012, 1604 972" fill="#FFFFFF" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
        <ellipse cx="1500" cy="972" rx="104" ry="22" fill="#FBF5E8" stroke="${ink}" stroke-width="6.5"/>
      </g>

      <!-- Architectural Bronze Corner Posts & Cross Mullions -->
      <rect x="1238" y="592" width="44" height="868" fill="url(#bronzeMetal)" stroke="${ink}" stroke-width="9"/>
      <rect x="1718" y="592" width="44" height="868" fill="url(#bronzeMetal)" stroke="${ink}" stroke-width="9"/>
      <!-- Arched Window Tracery inside Glass -->
      <path d="M 1282 785 C 1282 642, 1718 642, 1718 785" fill="none" stroke="${ink}" stroke-width="14"/>
      <path d="M 1282 785 C 1282 642, 1718 642, 1718 785" fill="none" stroke="#CFA03B" stroke-width="6"/>
      <!-- Optical Diagonal Glass Reflections -->
      <path d="M 1308 665 L 1348 665 L 1308 1395 L 1296 1395 Z" fill="#FFFFFF" opacity="0.34"/>
      <path d="M 1665 695 L 1685 695 L 1652 1345 L 1638 1345 Z" fill="#FFFFFF" opacity="0.22"/>

      <!-- Heavy Stepped Bronze & Brass Base -->
      <rect x="1212" y="1454" width="576" height="42" rx="10" fill="url(#brassTrim)" stroke="${ink}" stroke-width="9.5"/>
      <path d="M 1228 1496 L 1772 1496 L 1828 1618 L 1172 1618 Z" fill="url(#bronzeMetal)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <rect x="1148" y="1616" width="704" height="48" rx="14" fill="url(#brassTrim)" stroke="${ink}" stroke-width="10"/>
    </g>

    <!-- Foreground Snowberries & Ruby Winter Berries around Base -->
    <g id="foreground_base_berries">
      <circle cx="1152" cy="1618" r="24" fill="#9A1F33" stroke="${ink}" stroke-width="5.5"/>
      <circle cx="1192" cy="1648" r="22" fill="#9A1F33" stroke="${ink}" stroke-width="5.5"/>
      <circle cx="1118" cy="1654" r="20" fill="#F8F5EE" stroke="${ink}" stroke-width="5"/>
      <circle cx="1848" cy="1618" r="24" fill="#9A1F33" stroke="${ink}" stroke-width="5.5"/>
      <circle cx="1808" cy="1648" r="22" fill="#9A1F33" stroke="${ink}" stroke-width="5.5"/>
      <circle cx="1882" cy="1654" r="20" fill="#F8F5EE" stroke="${ink}" stroke-width="5"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S88: SET OF 6 ARTISANAL ICED HOLIDAY COOKIES & FESTIVE BAKERY TREATS
// ============================================================================
function buildS88() {
  const ink = '#2A1912';
  const defs = `
    <linearGradient id="gingerCookie" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#D4864A"/>
      <stop offset="55%" stop-color="#B6652E"/>
      <stop offset="100%" stop-color="#8A461C"/>
    </linearGradient>
    <linearGradient id="butterCookie" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F3D6A4"/>
      <stop offset="55%" stop-color="#DFB676"/>
      <stop offset="100%" stop-color="#BE8E4B"/>
    </linearGradient>
    <linearGradient id="royalIcing" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#EFE6D6"/>
    </linearGradient>
    <linearGradient id="mintIcing" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#89BFA0"/>
      <stop offset="100%" stop-color="#4A8666"/>
    </linearGradient>
    <linearGradient id="darkChoc" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#61331C"/>
      <stop offset="100%" stop-color="#381A0C"/>
    </linearGradient>`;

  // ELEMENT 1 (560, 525): Frosted Snowflake Sugar Cookie
  let e1Flake = '';
  for (let i = 0; i < 6; i++) {
    e1Flake += `<g transform="rotate(${i * 60})">
      <line x1="0" y1="-22" x2="0" y2="-165" stroke="#5A8FB8" stroke-width="11" stroke-linecap="round"/>
      <path d="M 0 -112 L -44 -144 M 0 -112 L 44 -144" fill="none" stroke="#5A8FB8" stroke-width="9" stroke-linecap="round"/>
      <circle cx="0" cy="-180" r="10" fill="#E2B95B" stroke="${ink}" stroke-width="3.5"/>
    </g>`;
  }
  const elem1 = `
  <g id="elem_1_snowflake_sugar_cookie" transform="translate(560, 525)">
    <circle cx="0" cy="0" r="245" fill="url(#butterCookie)" stroke="${ink}" stroke-width="10"/>
    <circle cx="0" cy="0" r="214" fill="url(#royalIcing)" stroke="${ink}" stroke-width="6.5"/>
    ${e1Flake}
    <circle cx="0" cy="0" r="24" fill="#5A8FB8" stroke="${ink}" stroke-width="4.5"/>
    <circle cx="0" cy="0" r="10" fill="#FFFDF5"/>
  </g>`;

  // ELEMENT 2 (1500, 525): Spiced Gingerbread 8-Point Star Cookie with Piped Lace
  const starPts = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    const r = i % 2 === 0 ? 255 : 148;
    starPts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
  }
  const innerPts = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    const r = i % 2 === 0 ? 212 : 118;
    innerPts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
  }
  const elem2 = `
  <g id="elem_2_gingerbread_star_cookie" transform="translate(1500, 525)">
    <polygon points="${starPts.join(' ')}" fill="url(#gingerCookie)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <polygon points="${innerPts.join(' ')}" fill="none" stroke="#FFFDF8" stroke-width="12" stroke-linejoin="round"/>
    <circle cx="0" cy="0" r="68" fill="none" stroke="#FFFDF8" stroke-width="9" stroke-dasharray="14 12"/>
    <circle cx="0" cy="0" r="28" fill="#B52638" stroke="${ink}" stroke-width="5"/>
    <circle cx="-8" cy="-8" r="7" fill="#FFFFFF" opacity="0.75"/>
  </g>`;

  // ELEMENT 3 (2440, 525): Chocolate-Dipped Peppermint Shortbread Cookie
  const elem3 = `
  <g id="elem_3_choc_peppermint_shortbread" transform="translate(2440, 525)">
    <rect x="-228" y="-175" width="456" height="350" rx="56" fill="url(#butterCookie)" stroke="${ink}" stroke-width="10"/>
    <!-- Diagonal Dark Chocolate Dip -->
    <path d="M -228 -119 C -228 -150, -203 -175, -172 -175 L 82 -175 L -128 175 L -172 175 C -203 175, -228 150, -228 119 Z" fill="url(#darkChoc)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
    <!-- Crushed Peppermint Candy Bits on Chocolate -->
    <rect x="-175" y="-118" width="28" height="18" rx="5" fill="#FFFFFF" stroke="${ink}" stroke-width="3.5" transform="rotate(-24 -161 -109)"/>
    <rect x="-112" y="-92" width="26" height="18" rx="5" fill="#C42B3E" stroke="${ink}" stroke-width="3.5" transform="rotate(18 -99 -83)"/>
    <rect x="-165" y="-32" width="30" height="18" rx="5" fill="#C42B3E" stroke="${ink}" stroke-width="3.5" transform="rotate(32 -150 -23)"/>
    <rect x="-102" y="18" width="26" height="18" rx="5" fill="#FFFFFF" stroke="${ink}" stroke-width="3.5" transform="rotate(-18 -89 27)"/>
    <rect x="-172" y="74" width="28" height="18" rx="5" fill="#FFFFFF" stroke="${ink}" stroke-width="3.5" transform="rotate(12 -158 83)"/>
    <!-- Shortbread Fork Prick Holes on Right -->
    <circle cx="88" cy="-58" r="9" fill="#9A6B34"/>
    <circle cx="142" cy="-58" r="9" fill="#9A6B34"/>
    <circle cx="88" cy="0" r="9" fill="#9A6B34"/>
    <circle cx="142" cy="0" r="9" fill="#9A6B34"/>
    <circle cx="88" cy="58" r="9" fill="#9A6B34"/>
    <circle cx="142" cy="58" r="9" fill="#9A6B34"/>
  </g>`;

  // ELEMENT 4 (560, 1475): Iced Evergreen Pine Tree Sugar Cookie
  const elem4 = `
  <g id="elem_4_iced_pine_tree_cookie" transform="translate(560, 1480)">
    <!-- Gingerbread Tree Cookie Base -->
    <path d="M 0 -262 L 106 -112 L 58 -112 L 164 38 L 108 38 L 214 188 L 46 188 L 46 252 L -46 252 L -46 188 L -214 188 L -108 38 L -164 38 L -58 -112 L -106 -112 Z" fill="url(#gingerCookie)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <!-- Mint Royal Icing Glaze -->
    <path d="M 0 -226 L 82 -106 L 38 -106 L 136 32 L 84 32 L 182 164 L -182 164 L -84 32 L -136 32 L -38 -106 L -82 -106 Z" fill="url(#mintIcing)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
    <!-- Piped White Icing Garland Swags -->
    <path d="M -64 -58 Q 0 -24 64 -58 M -108 58 Q 0 102 108 58" fill="none" stroke="#FFFDF8" stroke-width="11" stroke-linecap="round"/>
    <!-- Gold & Ruby Dragee Sprinkles -->
    <circle cx="0" cy="-162" r="16" fill="#E8BF5E" stroke="${ink}" stroke-width="4.5"/>
    <circle cx="-38" cy="14" r="14" fill="#B52638" stroke="${ink}" stroke-width="4"/>
    <circle cx="48" cy="24" r="14" fill="#E8BF5E" stroke="${ink}" stroke-width="4"/>
    <circle cx="-82" cy="126" r="15" fill="#E8BF5E" stroke="${ink}" stroke-width="4"/>
    <circle cx="0" cy="118" r="15" fill="#B52638" stroke="${ink}" stroke-width="4"/>
    <circle cx="88" cy="126" r="15" fill="#E8BF5E" stroke="${ink}" stroke-width="4"/>
  </g>`;

  // ELEMENT 5 (1500, 1475): Cranberry Jam Linzer Star Sandwich Cookie
  let linzerScallops = '';
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI * 2) / 14;
    linzerScallops += `<circle cx="${(Math.cos(a) * 204).toFixed(1)}" cy="${(Math.sin(a) * 204).toFixed(1)}" r="46" fill="url(#butterCookie)" stroke="${ink}" stroke-width="9"/>`;
  }
  const elem5 = `
  <g id="elem_5_cranberry_linzer_cookie" transform="translate(1500, 1480)">
    ${linzerScallops}
    <circle cx="0" cy="0" r="212" fill="url(#butterCookie)"/>
    <!-- Powdered Sugar Dusting Rim -->
    <circle cx="0" cy="0" r="192" fill="#FFFDF8" opacity="0.65"/>
    <!-- Star Cutout Window Revealing Glossy Ruby Cranberry Jam -->
    <polygon points="0,-116 32,-38 112,-36 48,14 72,94 0,46 -72,94 -48,14 -112,-36 -32,-38" fill="#9E1B30" stroke="${ink}" stroke-width="7.5" stroke-linejoin="round"/>
    <path d="M -26 -38 Q 0 -58 26 -38" fill="none" stroke="#F496A6" stroke-width="7" stroke-linecap="round" opacity="0.78"/>
  </g>`;

  // ELEMENT 6 (2440, 1475): Artisanal Striped Peppermint Candy Cane & Holly Bow
  const elem6 = `
  <g id="elem_6_peppermint_candy_cane" transform="translate(2440, 1480) rotate(14)">
    <!-- Candy Cane Hook Silhouette -->
    <path d="M -92 -82 C -92 -215, 92 -215, 92 -82 L 92 232 C 92 254, 40 254, 40 232 L 40 -82 C 40 -148, -40 -148, -40 -82 C -40 -58, -92 -58, -92 -82 Z" fill="#FFFDF8" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <!-- Crimson Diagonal Stripes -->
    <path d="M 40 -58 L 92 -88 L 92 -42 L 40 -12 Z" fill="#B52638"/>
    <path d="M 40 32 L 92 2 L 92 48 L 40 78 Z" fill="#B52638"/>
    <path d="M 40 122 L 92 92 L 92 138 L 40 168 Z" fill="#B52638"/>
    <path d="M -88 -122 L -36 -108 L -52 -66 L -92 -84 Z" fill="#B52638"/>
    <path d="M -18 -178 L 28 -164 L 12 -128 L -32 -142 Z" fill="#B52638"/>
    <!-- Re-stroke clean cane outline -->
    <path d="M -92 -82 C -92 -215, 92 -215, 92 -82 L 92 232 C 92 254, 40 254, 40 232 L 40 -82 C 40 -148, -40 -148, -40 -82 C -40 -58, -92 -58, -92 -82 Z" fill="none" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <!-- Mint Ribbon Bow & Holly Accent on Cane -->
    <g transform="translate(66, 22) rotate(-14)">
      <path d="M -18 -8 C -98 -68, -124 22, -22 18 Z" fill="url(#mintIcing)" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M 18 -8 C 98 -68, 124 22, 22 18 Z" fill="url(#mintIcing)" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>
      <rect x="-24" y="-18" width="48" height="40" rx="14" fill="url(#mintIcing)" stroke="${ink}" stroke-width="7"/>
    </g>
  </g>`;

  const body = `
  <g id="artisanal_holiday_cookies_6in1_pack">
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
// S89: RETRO CREAM-AND-CRIMSON VINTAGE HOLIDAY CAR WITH ROOF PINE TREE HERO
// ============================================================================
function buildS89() {
  const ink = '#211613';
  const defs = `
    <linearGradient id="carCrimson" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#C93849"/>
      <stop offset="52%" stop-color="#9B1F30"/>
      <stop offset="100%" stop-color="#6B1220"/>
    </linearGradient>
    <linearGradient id="carCream" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFDF7"/>
      <stop offset="100%" stop-color="#E7DAC4"/>
    </linearGradient>
    <linearGradient id="glassTint" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#DDF0FA"/>
      <stop offset="55%" stop-color="#9AC1DA"/>
      <stop offset="100%" stop-color="#6993B5"/>
    </linearGradient>
    <linearGradient id="chromeTrim" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="50%" stop-color="#D4DADF"/>
      <stop offset="100%" stop-color="#8C99A4"/>
    </linearGradient>
    <linearGradient id="pineTreeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#35825B"/>
      <stop offset="55%" stop-color="#1D5B3D"/>
      <stop offset="100%" stop-color="#103925"/>
    </linearGradient>`;

  // Vintage Whitewall Wheel Helper
  function wheel(cx, cy) {
    return `<g transform="translate(${cx},${cy})">
      <circle cx="0" cy="0" r="142" fill="#2A2726" stroke="${ink}" stroke-width="11"/>
      <circle cx="0" cy="0" r="102" fill="#F8F3E8" stroke="${ink}" stroke-width="8"/>
      <circle cx="0" cy="0" r="72" fill="url(#carCrimson)" stroke="${ink}" stroke-width="7"/>
      <circle cx="0" cy="0" r="46" fill="url(#chromeTrim)" stroke="${ink}" stroke-width="6.5"/>
      <circle cx="-12" cy="-12" r="12" fill="#FFFFFF" opacity="0.8"/>
    </g>`;
  }

  const body = `
  <g id="vintage_holiday_car_pine_tree_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1645" rx="920" ry="54" fill="#211613" opacity="0.16"/>

    <!-- Strapped Snow-Dusted Evergreen Pine Tree & Gift Box on Roof Rack -->
    <g id="roof_luggage_and_pine">
      <!-- Brass Roof Rack -->
      <path d="M 1038 776 L 1825 776 M 1125 776 L 1125 832 M 1735 776 L 1735 832" stroke="${ink}" stroke-width="16" stroke-linecap="round"/>
      <path d="M 1038 776 L 1825 776" stroke="#DFB14B" stroke-width="7" stroke-linecap="round"/>

      <!-- Wrapped Kraft Holiday Parcel Tucked Left on Roof -->
      <rect x="1038" y="618" width="198" height="156" rx="14" fill="#D9B486" stroke="${ink}" stroke-width="9.5"/>
      <rect x="1116" y="618" width="42" height="156" fill="#1C5339" stroke="${ink}" stroke-width="7"/>
      <path d="M 1116 618 C 1072 562, 1052 608, 1116 618 M 1158 618 C 1202 562, 1222 608, 1158 618" fill="#1C5339" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>

      <!-- Horizontal Snow-Dusted Pine Tree Tied to Roof -->
      <g transform="translate(1565, 655)">
        <!-- Cut Tree Trunk -->
        <rect x="-415" y="-26" width="115" height="52" rx="10" fill="#6E3D22" stroke="${ink}" stroke-width="8.5"/>
        <!-- 4 Layered Pine Tiers pointing right -->
        <polygon points="-325,-145 -85,-105 -325,145 -262,0" fill="url(#pineTreeGrad)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
        <polygon points="-215,-138 65,-88 -215,138 -155,0" fill="url(#pineTreeGrad)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
        <polygon points="-75,-122 215,-64 -75,122 -18,0" fill="url(#pineTreeGrad)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
        <polygon points="85,-96 365,0 85,96 132,0" fill="url(#pineTreeGrad)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
        <!-- Soft Snow Patches Resting on Upper Pine Branches -->
        <path d="M -292 -128 Q -185 -112 -118 -96 Q -198 -82 -268 -96 Z" fill="#FFFFFF" opacity="0.92"/>
        <path d="M -168 -118 Q -48 -98 28 -78 Q -58 -68 -142 -86 Z" fill="#FFFFFF" opacity="0.92"/>
        <path d="M -22 -102 Q 112 -74 185 -46 Q 92 -42 -4 -68 Z" fill="#FFFFFF" opacity="0.92"/>
        <path d="M 145 -76 Q 268 -36 335 -4 Q 245 -12 135 -42 Z" fill="#FFFFFF" opacity="0.92"/>
      </g>

      <!-- Hemp Rope Straps Tying Tree & Parcel to Roof Rack -->
      <path d="M 1315 572 L 1315 776 M 1625 588 L 1625 776" stroke="${ink}" stroke-width="14" stroke-linecap="round"/>
      <path d="M 1315 572 L 1315 776 M 1625 588 L 1625 776" stroke="#E5C272" stroke-width="6.5" stroke-linecap="round"/>
    </g>

    <!-- Classic Retro Station Wagon Body -->
    <g id="retro_station_wagon">
      <!-- Cream Upper Cabin Roof & Pillars -->
      <path d="M 945 1098 L 1068 836 C 1096 812, 1142 806, 1205 806 L 1765 806 C 1835 806, 1898 838, 1955 918 L 2048 1098 Z" fill="url(#carCream)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
      <!-- 3 Cabin Glass Windows -->
      <path d="M 1018 1072 L 1112 868 L 1352 868 L 1352 1072 Z" fill="url(#glassTint)" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
      <path d="M 1396 868 L 1668 868 L 1668 1072 L 1396 1072 Z" fill="url(#glassTint)" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
      <path d="M 1712 868 L 1858 868 C 1896 882, 1938 948, 1982 1072 L 1712 1072 Z" fill="url(#glassTint)" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
      <!-- Diagonal Window Reflections -->
      <path d="M 1162 885 L 1225 885 L 1142 1055 L 1085 1055 Z" fill="#FFFFFF" opacity="0.45"/>
      <path d="M 1468 885 L 1528 885 L 1445 1055 L 1398 1055 Z" fill="#FFFFFF" opacity="0.45"/>

      <!-- Sculpted Crimson Lower Chassis -->
      <path d="M 655 1295 C 655 1178, 725 1112, 855 1095 L 2145 1095 C 2282 1108, 2358 1175, 2362 1295 L 2362 1468 C 2362 1502, 2334 1525, 2295 1525 L 718 1525 C 678 1525, 655 1502, 655 1468 Z" fill="url(#carCrimson)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>

      <!-- Cream Side Trim Panel & Chrome Beltline -->
      <rect x="662" y="1248" width="1692" height="44" rx="14" fill="url(#chromeTrim)" stroke="${ink}" stroke-width="8"/>
      <!-- Door Seam & Chrome Handles -->
      <line x1="1374" y1="1098" x2="1374" y2="1515" stroke="${ink}" stroke-width="6.5"/>
      <line x1="1690" y1="1098" x2="1690" y2="1515" stroke="${ink}" stroke-width="6.5"/>
      <rect x="1425" y="1165" width="76" height="22" rx="10" fill="url(#chromeTrim)" stroke="${ink}" stroke-width="5.5"/>
      <rect x="1745" y="1165" width="76" height="22" rx="10" fill="url(#chromeTrim)" stroke="${ink}" stroke-width="5.5"/>

      <!-- Glowing Warm Headlight (Right Front) & Ruby Taillight (Left Rear) -->
      <ellipse cx="2342" cy="1218" rx="34" ry="52" fill="#FFF2B2" stroke="${ink}" stroke-width="8"/>
      <rect x="642" y="1168" width="38" height="92" rx="12" fill="#E8485A" stroke="${ink}" stroke-width="8"/>

      <!-- Front & Rear Chrome Bumpers -->
      <rect x="605" y="1418" width="165" height="62" rx="22" fill="url(#chromeTrim)" stroke="${ink}" stroke-width="9"/>
      <rect x="2235" y="1418" width="175" height="62" rx="22" fill="url(#chromeTrim)" stroke="${ink}" stroke-width="9"/>

      <!-- Wheel Arches & Vintage Whitewall Wheels -->
      <path d="M 852 1525 A 178 178 0 0 1 1208 1525 Z" fill="#1F1512" stroke="${ink}" stroke-width="9"/>
      <path d="M 1812 1525 A 178 178 0 0 1 2168 1525 Z" fill="#1F1512" stroke="${ink}" stroke-width="9"/>
      ${wheel(1030, 1502)}
      ${wheel(1990, 1502)}
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S90: SET OF 6 COZY WINTER KNITTED & HYGGE HOLIDAY APPAREL ELEMENTS
// ============================================================================
function buildS90() {
  const ink = '#211B18';
  const defs = `
    <linearGradient id="cranberryWool" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#C44254"/>
      <stop offset="55%" stop-color="#9A2638"/>
      <stop offset="100%" stop-color="#6B1624"/>
    </linearGradient>
    <linearGradient id="oatmealWool" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="100%" stop-color="#E5D8C2"/>
    </linearGradient>
    <linearGradient id="pineWool" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3B7E60"/>
      <stop offset="55%" stop-color="#245B43"/>
      <stop offset="100%" stop-color="#143929"/>
    </linearGradient>
    <linearGradient id="slateWool" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#658BB3"/>
      <stop offset="55%" stop-color="#3E6187"/>
      <stop offset="100%" stop-color="#253E5C"/>
    </linearGradient>
    <linearGradient id="mustardWool" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F2C868"/>
      <stop offset="100%" stop-color="#C68E28"/>
    </linearGradient>`;

  // ELEMENT 1 (560, 525): Fair-Isle Knitted Beanie Hat with Fluffy Pom-Pom
  const elem1 = `
  <g id="elem_1_knitted_winter_beanie" transform="translate(560, 545)">
    <!-- Fluffy Pom-Pom -->
    <circle cx="0" cy="-228" r="64" fill="url(#oatmealWool)" stroke="${ink}" stroke-width="9"/>
    <circle cx="-18" cy="-244" r="24" fill="#FFFFFF" opacity="0.75"/>
    <!-- Beanie Dome -->
    <path d="M -212 92 C -212 -125, -135 -198, 0 -198 C 135 -198, 212 -125, 212 92 Z" fill="url(#cranberryWool)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <!-- Fair-Isle Band across Beanie -->
    <path d="M -204 -8 L 204 -8 L 210 68 L -210 68 Z" fill="url(#pineWool)" stroke="${ink}" stroke-width="7"/>
    <!-- Nordic Diamonds on Band -->
    <polygon points="-140,30 -116,4 -92,30 -116,56" fill="url(#oatmealWool)" stroke="${ink}" stroke-width="4.5"/>
    <polygon points="-24,30 0,4 24,30 0,56" fill="url(#mustardWool)" stroke="${ink}" stroke-width="4.5"/>
    <polygon points="92,30 116,4 140,30 116,56" fill="url(#oatmealWool)" stroke="${ink}" stroke-width="4.5"/>
    <!-- Ribbed Folded Cuff -->
    <rect x="-236" y="76" width="472" height="122" rx="34" fill="url(#oatmealWool)" stroke="${ink}" stroke-width="10"/>
    <path d="M -180 82 L -180 192 M -120 82 L -120 192 M -60 82 L -60 192 M 0 82 L 0 192 M 60 82 L 60 192 M 120 82 L 120 192 M 180 82 L 180 192" stroke="#C6B498" stroke-width="7" stroke-linecap="round"/>
  </g>`;

  // ELEMENT 2 (1500, 525): Pair of Nordic Knitted Mittens
  function mitten(mx, my, rot, sx = 1) {
    return `<g transform="translate(${mx},${my}) rotate(${rot}) scale(${sx},1)">
      <!-- Thumb -->
      <path d="M 88 -12 C 158 -52, 198 18, 134 74 L 78 96 Z" fill="url(#slateWool)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <!-- Main Mitten Hand -->
      <path d="M -108 118 L -108 -72 C -108 -182, 92 -182, 92 -72 L 92 118 Z" fill="url(#slateWool)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
      <!-- Nordic Stripe Pattern -->
      <rect x="-106" y="-42" width="196" height="58" fill="url(#cranberryWool)" stroke="${ink}" stroke-width="6"/>
      <circle cx="-54" cy="-13" r="11" fill="#FFFDF8"/>
      <circle cx="-8" cy="-13" r="11" fill="#F2C868"/>
      <circle cx="38" cy="-13" r="11" fill="#FFFDF8"/>
      <!-- Ribbed Cuff -->
      <rect x="-122" y="108" width="228" height="72" rx="20" fill="url(#oatmealWool)" stroke="${ink}" stroke-width="9"/>
      <path d="M -78 114 L -78 174 M -34 114 L -34 174 M 10 114 L 10 174 M 54 114 L 54 174" stroke="#C6B498" stroke-width="6" stroke-linecap="round"/>
    </g>`;
  }
  const elem2 = `
  <g id="elem_2_nordic_knitted_mittens" transform="translate(1500, 535)">
    <!-- Connecting Yarn Cord -->
    <path d="M -120 155 C -45 245, 45 245, 120 155" fill="none" stroke="${ink}" stroke-width="14" stroke-linecap="round"/>
    <path d="M -120 155 C -45 245, 45 245, 120 155" fill="none" stroke="#DFB14B" stroke-width="6" stroke-linecap="round"/>
    ${mitten(-128, 0, -16, 1)}
    ${mitten(128, 0, 16, -1)}
  </g>`;

  // ELEMENT 3 (2440, 525): Cozy Fringed Winter Cashmere Scarf
  const elem3 = `
  <g id="elem_3_cozy_winter_scarf" transform="translate(2440, 530)">
    <!-- Hanging Back Tail -->
    <rect x="-148" y="-12" width="136" height="238" rx="18" fill="url(#pineWool)" stroke="${ink}" stroke-width="9"/>
    <rect x="-146" y="128" width="132" height="36" fill="url(#mustardWool)" stroke="${ink}" stroke-width="5.5"/>
    <!-- Hanging Front Tail -->
    <rect x="22" y="8" width="142" height="258" rx="18" fill="url(#cranberryWool)" stroke="${ink}" stroke-width="9.5"/>
    <rect x="24" y="156" width="138" height="38" fill="url(#oatmealWool)" stroke="${ink}" stroke-width="5.5"/>
    <!-- Fringe Tassels -->
    <path d="M -132 226 L -132 272 M -96 226 L -96 272 M -60 226 L -60 272 M -26 226 L -26 272" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>
    <path d="M 42 266 L 42 312 M 76 266 L 76 312 M 110 266 L 110 312 M 144 266 L 144 312" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>
    <!-- Draped Neck Loop -->
    <path d="M -215 -112 C -215 -225, 215 -225, 215 -112 C 215 18, 168 62, 0 62 C -168 62, -215 18, -215 -112 Z" fill="url(#cranberryWool)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M -142 -106 C -142 -162, 142 -162, 142 -106 C 142 -42, 92 -24, 0 -24 C -92 -24, -142 -42, -142 -106 Z" fill="#5A101D" stroke="${ink}" stroke-width="8"/>
    <path d="M -198 -42 Q 0 18 198 -42" fill="none" stroke="#F2C868" stroke-width="12" stroke-linecap="round"/>
  </g>`;

  // ELEMENT 4 (560, 1475): Vintage Laced Winter Ice Skate
  const elem4 = `
  <g id="elem_4_vintage_ice_skate" transform="translate(560, 1485)">
    <!-- Steel Skate Blade -->
    <path d="M -205 182 L 215 182 C 258 182, 272 142, 245 122" fill="none" stroke="${ink}" stroke-width="24" stroke-linecap="round"/>
    <path d="M -205 182 L 215 182 C 258 182, 272 142, 245 122" fill="none" stroke="#D8E2EA" stroke-width="12" stroke-linecap="round"/>
    <rect x="-142" y="122" width="32" height="58" fill="#C4D0DA" stroke="${ink}" stroke-width="7"/>
    <rect x="108" y="122" width="32" height="58" fill="#C4D0DA" stroke="${ink}" stroke-width="7"/>
    <!-- Boot Sole & Heel -->
    <path d="M -195 92 L 222 92 L 215 132 L -195 132 Z" fill="#5A2F19" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
    <!-- Vintage Cream Leather Boot Upper -->
    <path d="M -178 92 L -178 -198 L -28 -198 L -18 -24 C 58 -24, 152 -4, 212 52 C 228 68, 224 92, 206 92 Z" fill="url(#oatmealWool)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <!-- Fur Ankle Cuff -->
    <rect x="-194" y="-228" width="182" height="54" rx="24" fill="#FFFFFF" stroke="${ink}" stroke-width="8.5"/>
    <!-- Crimson Cross Laces -->
    <path d="M -32 -142 L 16 -122 M -28 -96 L 22 -76 M -22 -48 L 32 -28" stroke="#9A2638" stroke-width="9" stroke-linecap="round"/>
    <circle cx="-32" cy="-142" r="7" fill="#D9A13B" stroke="${ink}" stroke-width="3.5"/>
    <circle cx="-28" cy="-96" r="7" fill="#D9A13B" stroke="${ink}" stroke-width="3.5"/>
    <circle cx="-22" cy="-48" r="7" fill="#D9A13B" stroke="${ink}" stroke-width="3.5"/>
  </g>`;

  // ELEMENT 5 (1500, 1475): Cozy Cable-Knit Wool Winter Sock
  const elem5 = `
  <g id="elem_5_cozy_knitted_wool_sock" transform="translate(1500, 1480)">
    <!-- Sock Silhouette -->
    <path d="M -112 -218 L 88 -218 L 88 22 C 88 84, 138 112, 188 134 C 238 156, 232 238, 165 248 C 98 258, -58 238, -112 188 C -148 154, -124 88, -112 22 Z" fill="url(#pineWool)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <!-- Heel & Toe Oatmeal Patches -->
    <path d="M -116 96 C -52 96, -32 158, -82 204 C -118 182, -138 142, -116 96 Z" fill="url(#oatmealWool)" stroke="${ink}" stroke-width="7.5"/>
    <path d="M 148 122 C 232 146, 232 236, 162 246 C 122 236, 118 168, 148 122 Z" fill="url(#oatmealWool)" stroke="${ink}" stroke-width="7.5"/>
    <!-- Cranberry Ribbed Stripes -->
    <rect x="-112" y="-118" width="200" height="44" fill="url(#cranberryWool)" stroke="${ink}" stroke-width="6.5"/>
    <rect x="-112" y="-52" width="200" height="24" fill="url(#mustardWool)" stroke="${ink}" stroke-width="5.5"/>
    <!-- Top Folded Cuff -->
    <rect x="-132" y="-254" width="240" height="72" rx="22" fill="url(#oatmealWool)" stroke="${ink}" stroke-width="9.5"/>
    <path d="M -86 -248 L -86 -188 M -38 -248 L -38 -188 M 10 -248 L 10 -188 M 58 -248 L 58 -188" stroke="#C6B498" stroke-width="6.5" stroke-linecap="round"/>
  </g>`;

  // ELEMENT 6 (2440, 1475): Rolled Woven Plaid Blanket with Leather Strap
  const elem6 = `
  <g id="elem_6_rolled_plaid_blanket" transform="translate(2440, 1485)">
    <!-- Rolled Cylinder Body -->
    <path d="M -215 -118 L 195 -118 C 258 -118, 258 128, 195 128 L -215 128 Z" fill="url(#cranberryWool)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <!-- Plaid Stripe Accents on Blanket -->
    <rect x="-148" y="-118" width="42" height="246" fill="url(#pineWool)" stroke="${ink}" stroke-width="5.5"/>
    <rect x="68" y="-118" width="42" height="246" fill="url(#pineWool)" stroke="${ink}" stroke-width="5.5"/>
    <rect x="-215" y="-24" width="452" height="42" fill="#1D4B37" opacity="0.58"/>
    <line x1="-215" y1="-2" x2="235" y2="-2" stroke="#F2C868" stroke-width="7"/>
    <!-- Spiral Roll End (Left) -->
    <ellipse cx="-215" cy="5" rx="68" ry="123" fill="url(#oatmealWool)" stroke="${ink}" stroke-width="10"/>
    <path d="M -215 5 C -232 -28, -192 -56, -182 -12 C -172 42, -236 72, -252 12 C -266 -48, -212 -96, -172 -62" fill="none" stroke="${ink}" stroke-width="7.5" stroke-linecap="round"/>
    <!-- Leather Carrying Harness & Brass Buckles -->
    <rect x="-86" y="-126" width="38" height="262" rx="8" fill="#6E3B1E" stroke="${ink}" stroke-width="7.5"/>
    <rect x="122" y="-126" width="38" height="262" rx="8" fill="#6E3B1E" stroke="${ink}" stroke-width="7.5"/>
    <!-- Carrying Handle Arch -->
    <path d="M -67 -126 C -67 -225, 141 -225, 141 -126" fill="none" stroke="${ink}" stroke-width="24" stroke-linecap="round"/>
    <path d="M -67 -126 C -67 -225, 141 -225, 141 -126" fill="none" stroke="#8C4E28" stroke-width="12" stroke-linecap="round"/>
    <!-- Brass Buckles -->
    <rect x="-94" y="18" width="54" height="44" rx="8" fill="url(#mustardWool)" stroke="${ink}" stroke-width="6.5"/>
    <rect x="114" y="18" width="54" height="44" rx="8" fill="url(#mustardWool)" stroke="${ink}" stroke-width="6.5"/>
  </g>`;

  const body = `
  <g id="cozy_winter_apparel_hygge_6in1_pack">
    ${elem1}
    ${elem2}
    ${elem3}
    ${elem4}
    ${elem5}
    ${elem6}
  </g>`;

  return wrapSvg(defs, body);
}

const ASSETS = [
  { id: 'S86', file: 'S86_vintage_brass_holiday_sleigh_bells_pine_hero_vector.svg', build: buildS86, transparent: true },
  { id: 'S87', file: 'S87_antique_bronze_winter_hurricane_lantern_hero_vector.svg', build: buildS87, transparent: true },
  { id: 'S88', file: 'S88_holiday_baked_cookies_gingerbread_treats_set_vector.svg', build: buildS88, transparent: true },
  { id: 'S89', file: 'S89_vintage_red_station_wagon_winter_pine_roof_hero_vector.svg', build: buildS89, transparent: true },
  { id: 'S90', file: 'S90_cozy_winter_apparel_knitted_hygge_elements_set_vector.svg', build: buildS90, transparent: true },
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
