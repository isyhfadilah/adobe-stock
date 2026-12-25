import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_05');
fs.mkdirSync(OUT_DIR, { recursive: true });

const CHROME_PATH = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

// Pure transparent SVG wrapper (NO background rect, NO text, NO image, NO filter)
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

function starPoints(cx, cy, rOuter, rInner, spikes = 8, rotDeg = 0) {
  const pts = [];
  const step = Math.PI / spikes;
  const start = (rotDeg * Math.PI) / 180;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = start + i * step;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
  }
  return pts.join(' ');
}

// ============================================================================
// S21: Ultra-Detailed Single Hero Ornate Moroccan Gold & Emerald Fanoos Lantern
// ============================================================================
function buildS21() {
  const defs = `
    <linearGradient id="s21_gold_h" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#85580f"/>
      <stop offset="22%" stop-color="#f5d576"/>
      <stop offset="44%" stop-color="#fff7cc"/>
      <stop offset="68%" stop-color="#c99228"/>
      <stop offset="90%" stop-color="#9a6814"/>
      <stop offset="100%" stop-color="#613d08"/>
    </linearGradient>
    <linearGradient id="s21_gold_d" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="42%" stop-color="#d99b26"/>
      <stop offset="100%" stop-color="#784b0a"/>
    </linearGradient>
    <linearGradient id="s21_em" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#10b981"/>
      <stop offset="55%" stop-color="#047857"/>
      <stop offset="100%" stop-color="#022c22"/>
    </linearGradient>
    <radialGradient id="s21_glass_c" cx="50%" cy="58%" r="60%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="32%" stop-color="#fef08a"/>
      <stop offset="72%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#b45309"/>
    </radialGradient>
    <linearGradient id="s21_glass_side" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fde047"/>
      <stop offset="55%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#78350f"/>
    </linearGradient>`;

  // Ornamental rivets along top and bottom brass cornice
  let rivets = '';
  for (let x = 1170; x <= 1830; x += 55) {
    rivets += `    <circle cx="${x}" cy="645" r="7" fill="#fff7cc" stroke="#613d08" stroke-width="2"/>\n`;
  }
  for (let x = 1230; x <= 1770; x += 54) {
    rivets += `    <circle cx="${x}" cy="1352" r="6.5" fill="#fff7cc" stroke="#613d08" stroke-width="2"/>\n`;
  }

  // Tassel strands
  let tasselStrands = '';
  for (let i = -5; i <= 5; i++) {
    const tx = 1500 + i * 9;
    const bx = 1500 + i * 14;
    tasselStrands += `    <line x1="${tx}" y1="1685" x2="${bx}" y2="1880" stroke="${i % 2 === 0 ? '#f5d576' : '#a87416'}" stroke-width="4" stroke-linecap="round"/>\n`;
  }

  const body = `
  <g id="hero_moroccan_fanoos_lantern">
    <!-- Top Suspension Ring & Finial Spire -->
    <g id="top_crown_spire">
      <circle cx="1500" cy="148" r="56" fill="none" stroke="#85580f" stroke-width="20"/>
      <circle cx="1500" cy="148" r="56" fill="none" stroke="#fef08a" stroke-width="7"/>
      <rect x="1474" y="198" width="52" height="34" rx="10" fill="url(#s21_gold_h)" stroke="#613d08" stroke-width="4"/>
      <circle cx="1500" cy="256" r="28" fill="url(#s21_em)" stroke="#613d08" stroke-width="5"/>
      <circle cx="1492" cy="248" r="7" fill="#a7f3d0" opacity="0.7"/>
      <!-- Pointed Spire Neck -->
      <path d="M 1500 282 L 1542 355 L 1458 355 Z" fill="url(#s21_gold_h)" stroke="#613d08" stroke-width="5" stroke-linejoin="round"/>
      <rect x="1438" y="352" width="124" height="24" rx="10" fill="url(#s21_gold_h)" stroke="#613d08" stroke-width="4"/>
    </g>

    <!-- Multi-Tiered Scalloped Dome Canopy -->
    <g id="ornate_dome_canopy">
      <!-- Main Ribbed Dome -->
      <path d="M 1185 615 C 1210 465, 1345 385, 1500 374 C 1655 385, 1790 465, 1815 615 Z" fill="url(#s21_gold_h)" stroke="#613d08" stroke-width="7"/>
      <!-- Embossed Structural Ribs on Dome -->
      <path d="M 1310 615 C 1330 480, 1415 395, 1500 374" fill="none" stroke="#784b0a" stroke-width="6"/>
      <path d="M 1690 615 C 1670 480, 1585 395, 1500 374" fill="none" stroke="#784b0a" stroke-width="6"/>
      <line x1="1500" y1="376" x2="1500" y2="615" stroke="#784b0a" stroke-width="5" opacity="0.7"/>
      <!-- Emerald Jewel Cabochons inlaid on Dome -->
      <ellipse cx="1500" cy="508" rx="44" ry="56" fill="url(#s21_em)" stroke="#fef08a" stroke-width="6"/>
      <polygon points="${starPoints(1500, 508, 24, 10, 8)}" fill="#fef08a"/>
      <ellipse cx="1312" cy="530" rx="28" ry="38" transform="rotate(-14 1312 530)" fill="url(#s21_em)" stroke="#fef08a" stroke-width="4.5"/>
      <ellipse cx="1688" cy="530" rx="28" ry="38" transform="rotate(14 1688 530)" fill="url(#s21_em)" stroke="#fef08a" stroke-width="4.5"/>

      <!-- Upper Stepped Brass Cornice -->
      <rect x="1125" y="615" width="750" height="58" rx="18" fill="url(#s21_gold_h)" stroke="#613d08" stroke-width="6"/>
      <rect x="1155" y="673" width="690" height="32" rx="8" fill="url(#s21_em)" stroke="#022c22" stroke-width="5"/>
      <!-- Scalloped Hanging Valance Border -->
      <path d="M 1165 705 Q 1215 745 1265 705 Q 1315 745 1365 705 Q 1415 745 1465 705 Q 1500 745 1535 705 Q 1585 745 1635 705 Q 1685 745 1735 705 Q 1785 745 1835 705" fill="url(#s21_gold_h)" stroke="#613d08" stroke-width="4"/>
    </g>

    <!-- 3-PANEL PERSPECTIVE GLASS CHAMBER -->
    <g id="glass_chamber">
      <!-- Left Angled Side Glass Panel -->
      <polygon points="1182,705 1332,705 1362,1315 1236,1315" fill="url(#s21_glass_side)" stroke="#613d08" stroke-width="8"/>
      <path d="M 1222 1315 L 1205 910 Q 1205 805 1265 775 Q 1315 805 1318 910 L 1335 1315" fill="none" stroke="#613d08" stroke-width="9"/>
      <polygon points="${starPoints(1268, 965, 34, 15, 8)}" fill="url(#s21_em)" stroke="#fef08a" stroke-width="3.5"/>

      <!-- Right Angled Side Glass Panel -->
      <polygon points="1668,705 1818,705 1764,1315 1638,1315" fill="url(#s21_glass_side)" stroke="#613d08" stroke-width="8"/>
      <path d="M 1665 1315 L 1682 910 Q 1685 805 1735 775 Q 1795 805 1795 910 L 1778 1315" fill="none" stroke="#613d08" stroke-width="9"/>
      <polygon points="${starPoints(1732, 965, 34, 15, 8)}" fill="url(#s21_em)" stroke="#fef08a" stroke-width="3.5"/>

      <!-- Center Main Glass Panel -->
      <polygon points="1332,705 1668,705 1638,1315 1362,1315" fill="url(#s21_glass_c)" stroke="#613d08" stroke-width="10"/>

      <!-- Glowing Pillar Candle Inside Center Chamber -->
      <rect x="1445" y="1065" width="110" height="248" rx="14" fill="#fffbeb" stroke="#d97706" stroke-width="4"/>
      <path d="M 1445 1085 Q 1475 1112 1500 1090 Q 1525 1120 1555 1088" fill="none" stroke="#fde68a" stroke-width="6"/>
      <!-- Multi-Layer Candle Flame -->
      <path d="M 1500 945 Q 1546 1018 1500 1062 Q 1454 1018 1500 945 Z" fill="#f97316"/>
      <path d="M 1500 975 Q 1526 1022 1500 1052 Q 1474 1022 1500 975 Z" fill="#fef08a"/>
      <circle cx="1500" cy="1032" r="10" fill="#ffffff"/>

      <!-- Ornate Moorish Arch Filigree Frame over Center Panel -->
      <path d="M 1362 1315 L 1362 705 L 1638 705 L 1638 1315 L 1600 1315 L 1600 940 Q 1600 818 1500 765 Q 1400 818 1400 940 L 1400 1315 Z" fill="url(#s21_em)" stroke="#613d08" stroke-width="7"/>
      <path d="M 1400 1315 L 1400 940 Q 1400 818 1500 765 Q 1600 818 1600 940 L 1600 1315" fill="none" stroke="#fef08a" stroke-width="6"/>
      <!-- Upper Spandrel Gold Stars -->
      <polygon points="${starPoints(1408, 765, 24, 10, 8)}" fill="#fef08a"/>
      <polygon points="${starPoints(1592, 765, 24, 10, 8)}" fill="#fef08a"/>

      <!-- Vertical Corner Brass Mullion Pillars -->
      <polygon points="1316,705 1348,705 1378,1315 1346,1315" fill="url(#s21_gold_h)" stroke="#613d08" stroke-width="4"/>
      <polygon points="1652,705 1684,705 1654,1315 1622,1315" fill="url(#s21_gold_h)" stroke="#613d08" stroke-width="4"/>
    </g>

    <!-- STEPPED HEXAGONAL BASE & SILK TASSEL -->
    <g id="ornate_base">
      <rect x="1190" y="1315" width="620" height="62" rx="18" fill="url(#s21_gold_h)" stroke="#613d08" stroke-width="6"/>
      <polygon points="1225,1377 1775,1377 1715,1515 1285,1515" fill="url(#s21_em)" stroke="#022c22" stroke-width="7"/>
      <!-- Geometric Diamond Vents on Base -->
      <polygon points="1500,1405 1542,1446 1500,1487 1458,1446" fill="url(#s21_gold_d)" stroke="#fef08a" stroke-width="4"/>
      <polygon points="1365,1412 1398,1446 1365,1480 1332,1446" fill="url(#s21_gold_d)" stroke="#fef08a" stroke-width="3.5"/>
      <polygon points="1635,1412 1668,1446 1635,1480 1602,1446" fill="url(#s21_gold_d)" stroke="#fef08a" stroke-width="3.5"/>

      <!-- Lower Molded Pedestal -->
      <rect x="1255" y="1515" width="490" height="44" rx="14" fill="url(#s21_gold_h)" stroke="#613d08" stroke-width="6"/>
      <polygon points="1335,1559 1665,1559 1565,1630 1435,1630" fill="url(#s21_gold_h)" stroke="#613d08" stroke-width="6"/>

      <!-- Braided Gold Silk Tassel -->
      <circle cx="1500" cy="1655" r="30" fill="url(#s21_em)" stroke="#fef08a" stroke-width="5"/>
      <rect x="1465" y="1675" width="70" height="24" rx="10" fill="url(#s21_gold_h)" stroke="#613d08" stroke-width="4"/>
${tasselStrands}
    </g>

    <!-- Brass Rivet Accents -->
    <g id="rivets">
${rivets}
    </g>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S22: Ultra-Detailed Single Hero Grand Architectural Islamic Mosque
// ============================================================================
function buildS22() {
  const defs = `
    <linearGradient id="s22_gold_h" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#8c5e11"/>
      <stop offset="28%" stop-color="#f6d87d"/>
      <stop offset="50%" stop-color="#fff6cc"/>
      <stop offset="76%" stop-color="#c99329"/>
      <stop offset="100%" stop-color="#70480a"/>
    </linearGradient>
    <linearGradient id="s22_stone" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fdf8ee"/>
      <stop offset="65%" stop-color="#efe3cc"/>
      <stop offset="100%" stop-color="#d8c39e"/>
    </linearGradient>
    <linearGradient id="s22_stone_side" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#d4be96"/>
      <stop offset="45%" stop-color="#f7eedd"/>
      <stop offset="100%" stop-color="#c6ab7e"/>
    </linearGradient>
    <linearGradient id="s22_em" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0d9488"/>
      <stop offset="55%" stop-color="#0f766e"/>
      <stop offset="100%" stop-color="#134e4a"/>
    </linearGradient>
    <linearGradient id="s22_arch_dark" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#062c2b"/>
      <stop offset="100%" stop-color="#115e59"/>
    </linearGradient>`;

  function detailedMinaret(cx, baseY, height, w) {
    const topY = baseY - height;
    const b1 = topY + height * 0.25;
    const b2 = topY + height * 0.52;
    return `
    <g>
      <!-- Main Shaft -->
      <rect x="${cx - w / 2}" y="${topY + 125}" width="${w}" height="${height - 125}" fill="url(#s22_stone_side)" stroke="#8c7248" stroke-width="5"/>
      <!-- Vertical Fluting Lines -->
      <line x1="${cx - w * 0.2}" y1="${topY + 135}" x2="${cx - w * 0.2}" y2="${baseY}" stroke="#b89d72" stroke-width="3" opacity="0.6"/>
      <line x1="${cx + w * 0.2}" y1="${topY + 135}" x2="${cx + w * 0.2}" y2="${baseY}" stroke="#b89d72" stroke-width="3" opacity="0.6"/>
      <!-- Upper Emerald Lantern Gallery -->
      <rect x="${cx - w * 0.44}" y="${topY + 125}" width="${w * 0.88}" height="72" fill="url(#s22_em)" stroke="#062c2b" stroke-width="4"/>
      <rect x="${cx - w * 0.14}" y="${topY + 142}" width="${w * 0.28}" height="46" rx="10" fill="#fef08a"/>
      <!-- Pointed Golden Spire Dome -->
      <path d="M ${cx - w * 0.52} ${topY + 125} Q ${cx - w * 0.45} ${topY + 52} ${cx} ${topY} Q ${cx + w * 0.45} ${topY + 52} ${cx + w * 0.52} ${topY + 125} Z" fill="url(#s22_gold_h)" stroke="#70480a" stroke-width="5"/>
      <!-- Spire Finial & Crescent -->
      <line x1="${cx}" y1="${topY}" x2="${cx}" y2="${topY - 65}" stroke="#8c5e11" stroke-width="7"/>
      <circle cx="${cx}" cy="${topY - 30}" r="11" fill="url(#s22_gold_h)"/>
      <path d="M ${cx + 14} ${topY - 92} A 22 22 0 1 0 ${cx + 14} ${topY - 54} A 17 17 0 1 1 ${cx + 14} ${topY - 92} Z" fill="url(#s22_gold_h)"/>
      <!-- Two Carved Balconies -->
      <rect x="${cx - w * 0.82}" y="${b1}" width="${w * 1.64}" height="34" rx="8" fill="url(#s22_em)" stroke="#062c2b" stroke-width="4"/>
      <rect x="${cx - w * 0.9}" y="${b1 - 14}" width="${w * 1.8}" height="16" rx="5" fill="url(#s22_gold_h)" stroke="#70480a" stroke-width="3.5"/>
      <rect x="${cx - w * 0.78}" y="${b2}" width="${w * 1.56}" height="32" rx="8" fill="url(#s22_em)" stroke="#062c2b" stroke-width="4"/>
      <rect x="${cx - w * 0.85}" y="${b2 - 14}" width="${w * 1.7}" height="16" rx="5" fill="url(#s22_gold_h)" stroke="#70480a" stroke-width="3.5"/>
    </g>`;
  }

  function archedWindow(cx, baseY, w, h) {
    return `
    <g>
      <path d="M ${cx - w / 2} ${baseY} L ${cx - w / 2} ${baseY - h * 0.58} Q ${cx - w / 2} ${baseY - h * 0.88} ${cx} ${baseY - h} Q ${cx + w / 2} ${baseY - h * 0.88} ${cx + w / 2} ${baseY - h * 0.58} L ${cx + w / 2} ${baseY} Z" fill="url(#s22_arch_dark)" stroke="#8c5e11" stroke-width="6"/>
      <!-- Golden Lattice Mullions -->
      <line x1="${cx}" y1="${baseY - h + 8}" x2="${cx}" y2="${baseY}" stroke="#eab308" stroke-width="4" opacity="0.75"/>
      <line x1="${cx - w / 2 + 6}" y1="${baseY - h * 0.42}" x2="${cx + w / 2 - 6}" y2="${baseY - h * 0.42}" stroke="#eab308" stroke-width="4" opacity="0.75"/>
      <polygon points="${starPoints(cx, baseY - h * 0.62, w * 0.22, w * 0.09, 8)}" fill="#fef08a"/>
    </g>`;
  }

  const body = `
  <g id="hero_grand_mosque">
    <!-- 4 ARCHITECTURAL MINARETS -->
    <g id="minarets">
      ${detailedMinaret(370, 1730, 1080, 96)}
      ${detailedMinaret(2630, 1730, 1080, 96)}
      ${detailedMinaret(790, 1730, 1340, 114)}
      ${detailedMinaret(2210, 1730, 1340, 114)}
    </g>

    <!-- FLANKING DOMES -->
    <g id="flanking_domes">
      <!-- Left Mid Dome -->
      <path d="M 855 1090 C 845 925, 965 845, 1045 770 C 1125 845, 1245 925, 1235 1090 Z" fill="url(#s22_em)" stroke="#062c2b" stroke-width="6"/>
      <path d="M 950 1090 C 950 935, 1005 845, 1045 770" fill="none" stroke="#5eead4" stroke-width="4" opacity="0.45"/>
      <line x1="1045" y1="770" x2="1045" y2="690" stroke="#8c5e11" stroke-width="7"/>
      <path d="M 1060 662 A 24 24 0 1 0 1060 704 A 18 18 0 1 1 1060 662 Z" fill="url(#s22_gold_h)"/>
      <!-- Right Mid Dome -->
      <path d="M 1765 1090 C 1755 925, 1875 845, 1955 770 C 2035 845, 2155 925, 2145 1090 Z" fill="url(#s22_em)" stroke="#062c2b" stroke-width="6"/>
      <path d="M 2050 1090 C 2050 935, 1995 845, 1955 770" fill="none" stroke="#5eead4" stroke-width="4" opacity="0.45"/>
      <line x1="1955" y1="770" x2="1955" y2="690" stroke="#8c5e11" stroke-width="7"/>
      <path d="M 1970 662 A 24 24 0 1 0 1970 704 A 18 18 0 1 1 1970 662 Z" fill="url(#s22_gold_h)"/>
    </g>

    <!-- GRAND CENTRAL RIBBED GOLDEN DOME -->
    <g id="grand_central_dome">
      <!-- Octagonal Dome Drum with Arched Clerestory Windows -->
      <rect x="1150" y="960" width="700" height="150" fill="url(#s22_stone)" stroke="#8c7248" stroke-width="6"/>
      <rect x="1132" y="938" width="736" height="28" rx="8" fill="url(#s22_gold_h)" stroke="#70480a" stroke-width="5"/>
      <!-- Ribbed Onion Dome -->
      <path d="M 1110 938 C 1075 680, 1320 510, 1500 375 C 1680 510, 1925 680, 1890 938 Z" fill="url(#s22_gold_h)" stroke="#70480a" stroke-width="8"/>
      <!-- Sculpted Architectural Dome Ribs -->
      <path d="M 1245 938 C 1225 690, 1385 510, 1500 375" fill="none" stroke="#8c5e11" stroke-width="6" opacity="0.7"/>
      <path d="M 1375 938 C 1365 700, 1442 515, 1500 375" fill="none" stroke="#8c5e11" stroke-width="5" opacity="0.6"/>
      <path d="M 1625 938 C 1635 700, 1558 515, 1500 375" fill="none" stroke="#8c5e11" stroke-width="5" opacity="0.6"/>
      <path d="M 1755 938 C 1775 690, 1615 510, 1500 375" fill="none" stroke="#8c5e11" stroke-width="6" opacity="0.7"/>
      <!-- Grand Spire Finial & Crescent -->
      <line x1="1500" y1="375" x2="1500" y2="235" stroke="#8c5e11" stroke-width="10"/>
      <circle cx="1500" cy="322" r="18" fill="url(#s22_gold_h)" stroke="#70480a" stroke-width="4"/>
      <circle cx="1500" cy="276" r="13" fill="url(#s22_gold_h)" stroke="#70480a" stroke-width="3.5"/>
      <path d="M 1528 178 A 46 46 0 1 0 1528 258 A 36 36 0 1 1 1528 178 Z" fill="url(#s22_gold_h)" stroke="#70480a" stroke-width="4"/>
    </g>

    <!-- MAIN SANDSTONE & EMERALD MOSQUE FACADE -->
    <g id="mosque_facade">
      <!-- Outer Wing Walls -->
      <rect x="440" y="1140" width="2120" height="590" fill="url(#s22_stone)" stroke="#8c7248" stroke-width="7"/>
      <!-- Emerald Ornamental Frieze Band -->
      <rect x="425" y="1105" width="2150" height="52" rx="10" fill="url(#s22_em)" stroke="#062c2b" stroke-width="6"/>
      <line x1="450" y1="1131" x2="2550" y2="1131" stroke="#fef08a" stroke-width="5" stroke-dasharray="22 18"/>

      <!-- Left & Right Colonnade Arched Windows -->
      ${archedWindow(610, 1645, 130, 310)}
      ${archedWindow(965, 1645, 145, 340)}
      ${archedWindow(2035, 1645, 145, 340)}
      ${archedWindow(2390, 1645, 130, 310)}

      <!-- Central Grand Pishtaq / Iwan Entrance Portal -->
      <rect x="1155" y="1025" width="690" height="705" fill="url(#s22_stone)" stroke="#8c5e11" stroke-width="8"/>
      <rect x="1135" y="1002" width="730" height="44" rx="10" fill="url(#s22_gold_h)" stroke="#70480a" stroke-width="6"/>
      <rect x="1185" y="1065" width="630" height="665" fill="url(#s22_em)" stroke="#8c5e11" stroke-width="6"/>
      <!-- Grand Recessed Pointed Archway -->
      <path d="M 1245 1730 L 1245 1385 Q 1245 1195 1500 1120 Q 1755 1195 1755 1385 L 1755 1730 Z" fill="url(#s22_arch_dark)" stroke="#fef08a" stroke-width="9"/>
      <!-- Inner Scalloped Gold Arch Rim -->
      <path d="M 1285 1730 L 1285 1395 Q 1285 1230 1500 1164 Q 1715 1230 1715 1395 L 1715 1730" fill="none" stroke="url(#s22_gold_h)" stroke-width="6" stroke-dasharray="16 10"/>
      <!-- Ornate Double Mosque Doors -->
      <rect x="1370" y="1420" width="260" height="310" fill="url(#s22_gold_h)" stroke="#613d08" stroke-width="6"/>
      <line x1="1500" y1="1420" x2="1500" y2="1730" stroke="#613d08" stroke-width="7"/>
      <polygon points="${starPoints(1435, 1565, 36, 15, 8)}" fill="url(#s22_em)" stroke="#613d08" stroke-width="4"/>
      <polygon points="${starPoints(1565, 1565, 36, 15, 8)}" fill="url(#s22_em)" stroke="#613d08" stroke-width="4"/>
      <!-- Spandrel Medallions -->
      <polygon points="${starPoints(1262, 1145, 32, 14, 8)}" fill="#fef08a"/>
      <polygon points="${starPoints(1738, 1145, 32, 14, 8)}" fill="#fef08a"/>

      <!-- Grand Stepped Marble Platform & Entrance Stairs -->
      <rect x="260" y="1730" width="2480" height="44" rx="10" fill="url(#s22_stone)" stroke="#8c7248" stroke-width="6"/>
      <rect x="200" y="1774" width="2600" height="48" rx="10" fill="url(#s22_em)" stroke="#062c2b" stroke-width="6"/>
      <rect x="140" y="1822" width="2720" height="44" rx="10" fill="url(#s22_gold_h)" stroke="#70480a" stroke-width="6"/>
    </g>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S23: Ultra-Detailed Single Hero 5x5 Woven Palm-Leaf Ketupat & Gold Silk Bow
// ============================================================================
function buildS23() {
  const defs = `
    <linearGradient id="s23_leaf1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#bef264"/>
      <stop offset="45%" stop-color="#4ade80"/>
      <stop offset="100%" stop-color="#16a34a"/>
    </linearGradient>
    <linearGradient id="s23_leaf2" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#22c55e"/>
      <stop offset="50%" stop-color="#15803d"/>
      <stop offset="100%" stop-color="#14532d"/>
    </linearGradient>
    <linearGradient id="s23_leaf3" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="50%" stop-color="#a3e635"/>
      <stop offset="100%" stop-color="#4d7c0f"/>
    </linearGradient>
    <linearGradient id="s23_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff7cc"/>
      <stop offset="35%" stop-color="#f5c84c"/>
      <stop offset="75%" stop-color="#b47b16"/>
      <stop offset="100%" stop-color="#fae084"/>
    </linearGradient>`;

  // 5x5 Woven Palm-Leaf Lattice with individual leaf-vein highlights & weave overlap shadows!
  const gridN = 5;
  const size = 760;
  const cell = size / gridN;
  let weaveCells = '';
  for (let r = 0; r < gridN; r++) {
    for (let c = 0; c < gridN; c++) {
      const x = -size / 2 + c * cell;
      const y = -size / 2 + r * cell;
      const isHorizOver = (r + c) % 2 === 0;
      const fill = isHorizOver ? (r % 2 === 0 ? 'url(#s23_leaf1)' : 'url(#s23_leaf3)') : 'url(#s23_leaf2)';
      // Draw cell + subtle longitudinal leaf veins + weave cast shadow at over/under edges
      weaveCells += `
      <g>
        <rect x="${(x + 4).toFixed(1)}" y="${(y + 4).toFixed(1)}" width="${(cell - 8).toFixed(1)}" height="${(cell - 8).toFixed(1)}" rx="16" fill="${fill}" stroke="#0f3d1e" stroke-width="5"/>
        <!-- Fine palm-leaf longitudinal veins -->
        ${isHorizOver
          ? `<line x1="${(x + 14).toFixed(1)}" y1="${(y + cell * 0.35).toFixed(1)}" x2="${(x + cell - 14).toFixed(1)}" y2="${(y + cell * 0.35).toFixed(1)}" stroke="#ffffff" stroke-width="3" opacity="0.32"/>
             <line x1="${(x + 14).toFixed(1)}" y1="${(y + cell * 0.68).toFixed(1)}" x2="${(x + cell - 14).toFixed(1)}" y2="${(y + cell * 0.68).toFixed(1)}" stroke="#0f3d1e" stroke-width="2.5" opacity="0.25"/>`
          : `<line x1="${(x + cell * 0.35).toFixed(1)}" y1="${(y + 14).toFixed(1)}" x2="${(x + cell * 0.35).toFixed(1)}" y2="${(y + cell - 14).toFixed(1)}" stroke="#ffffff" stroke-width="3" opacity="0.28"/>
             <line x1="${(x + cell * 0.68).toFixed(1)}" y1="${(y + 14).toFixed(1)}" x2="${(x + cell * 0.68).toFixed(1)}" y2="${(y + cell - 14).toFixed(1)}" stroke="#052e16" stroke-width="2.5" opacity="0.28"/>`}
      </g>`;
    }
  }

  const body = `
  <g id="hero_woven_ketupat" transform="translate(1500, 1020)">
    <!-- Top Braided Palm-Leaf Hanging Loop -->
    <g id="top_loop">
      <path d="M -52 -520 Q -65 -790 0 -860 Q 65 -790 52 -520" fill="none" stroke="#14532d" stroke-width="44" stroke-linecap="round"/>
      <path d="M -52 -520 Q -65 -790 0 -860 Q 65 -790 52 -520" fill="none" stroke="url(#s23_leaf1)" stroke-width="26" stroke-linecap="round"/>
    </g>

    <!-- Bottom Curled Natural Palm-Leaf Tails with Midrib Veins -->
    <g id="bottom_palm_tails">
      <!-- Left Leaf Tail -->
      <path d="M -32 515 Q -165 695 -360 830 Q -250 865 -165 815 Q -70 725 10 535 Z" fill="url(#s23_leaf1)" stroke="#0f3d1e" stroke-width="8" stroke-linejoin="round"/>
      <path d="M -18 540 Q -130 700 -285 815" fill="none" stroke="#14532d" stroke-width="4.5" opacity="0.65"/>
      <!-- Right Leaf Tail -->
      <path d="M 32 515 Q 165 695 360 830 Q 250 865 165 815 Q 70 725 -10 535 Z" fill="url(#s23_leaf2)" stroke="#0f3d1e" stroke-width="8" stroke-linejoin="round"/>
      <path d="M 18 540 Q 130 700 285 815" fill="none" stroke="#bbf7d0" stroke-width="4.5" opacity="0.45"/>
      <!-- Center Extra Small Frond -->
      <path d="M -18 525 Q 0 695 45 795 Q 92 745 36 530 Z" fill="url(#s23_leaf3)" stroke="#0f3d1e" stroke-width="7"/>
    </g>

    <!-- 5x5 WOVEN DIAMOND KETUPAT BODY (Rotated 45 deg) -->
    <g id="woven_diamond_body" transform="rotate(45)">
      <!-- Sculpted Rounded Border Frame -->
      <rect x="${(-size / 2 - 22).toFixed(1)}" y="${(-size / 2 - 22).toFixed(1)}" width="${(size + 44).toFixed(1)}" height="${(size + 44).toFixed(1)}" rx="52" fill="#0f3d1e" stroke="#052e16" stroke-width="10"/>
${weaveCells}
    </g>

    <!-- LUXURY GOLD SILK RIBBON BOW AT TOP KNOT -->
    <g id="gold_silk_bow" transform="translate(0, -560)">
      <!-- Flowing Ribbon Streamers -->
      <path d="M -25 25 Q -175 125 -290 250 L -215 268 Q -120 155 -8 45 Z" fill="url(#s23_gold)" stroke="#784b0a" stroke-width="6"/>
      <path d="M 25 25 Q 175 125 290 250 L 215 268 Q 120 155 8 45 Z" fill="url(#s23_gold)" stroke="#784b0a" stroke-width="6"/>
      <!-- Left Bow Loop -->
      <path d="M -18 0 C -195 -135, -310 55, -165 110 C -85 135, -35 55, -12 18 Z" fill="url(#s23_gold)" stroke="#784b0a" stroke-width="7"/>
      <path d="M -55 10 C -145 -45, -205 35, -135 65" fill="none" stroke="#92400e" stroke-width="5" opacity="0.55"/>
      <!-- Right Bow Loop -->
      <path d="M 18 0 C 195 -135, 310 55, 165 110 C 85 135, 35 55, 12 18 Z" fill="url(#s23_gold)" stroke="#784b0a" stroke-width="7"/>
      <path d="M 55 10 C 145 -45, 205 35, 135 65" fill="none" stroke="#92400e" stroke-width="5" opacity="0.55"/>
      <!-- Center Velvet-Gold Knot -->
      <rect x="-46" y="-42" width="92" height="84" rx="26" fill="url(#s23_gold)" stroke="#784b0a" stroke-width="7"/>
    </g>

    <!-- Delicate Floating Gold Sparkle Stars -->
    <g id="sparkles">
      <polygon points="${starPoints(-580, -340, 44, 17, 8)}" fill="url(#s23_gold)" stroke="#784b0a" stroke-width="3.5"/>
      <polygon points="${starPoints(590, -280, 38, 15, 8)}" fill="url(#s23_gold)" stroke="#784b0a" stroke-width="3.5"/>
      <polygon points="${starPoints(520, 420, 32, 13, 8)}" fill="url(#s23_gold)" stroke="#784b0a" stroke-width="3"/>
    </g>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S24: Ultra-Detailed Single Hero Engraved Arabic Dallah Coffee Pot & Finjan Cup
// ============================================================================
function buildS24() {
  const defs = `
    <linearGradient id="s24_brass_h" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#784b0a"/>
      <stop offset="22%" stop-color="#f6d574"/>
      <stop offset="42%" stop-color="#fff8d6"/>
      <stop offset="68%" stop-color="#c99124"/>
      <stop offset="90%" stop-color="#8c5c10"/>
      <stop offset="100%" stop-color="#573505"/>
    </linearGradient>
    <linearGradient id="s24_brass_d" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="45%" stop-color="#d49622"/>
      <stop offset="100%" stop-color="#6b4207"/>
    </linearGradient>
    <linearGradient id="s24_em" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#10b981"/>
      <stop offset="55%" stop-color="#047857"/>
      <stop offset="100%" stop-color="#022c22"/>
    </linearGradient>
    <linearGradient id="s24_coffee" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#451a03"/>
      <stop offset="50%" stop-color="#78350f"/>
      <stop offset="100%" stop-color="#290f02"/>
    </linearGradient>`;

  // Repeating engraved stars along the Dallah belly band
  let bellyStars = '';
  for (let x = 1130; x <= 1650; x += 86) {
    bellyStars += `      <polygon points="${starPoints(x, 1218, 28, 12, 8)}" fill="#fff8d6" stroke="#573505" stroke-width="2.5"/>\n`;
  }

  const body = `
  <g id="hero_arabic_dallah_set">
    <!-- ORNATE ENGRAVED ARABIC DALLAH COFFEE POT -->
    <g id="dallah_pot">
      <!-- S-Curved Scrolled Filigree Handle (Right) -->
      <path d="M 1575 745 C 1945 695, 2025 1175, 1715 1445 C 1655 1495, 1615 1445, 1655 1390 C 1885 1175, 1855 820, 1565 825 Z" fill="url(#s24_brass_d)" stroke="#573505" stroke-width="8" stroke-linejoin="round"/>
      <!-- Inner Scroll Accent on Handle -->
      <path d="M 1620 778 C 1895 758, 1945 1150, 1695 1405" fill="none" stroke="#fff8d6" stroke-width="7" opacity="0.65" stroke-linecap="round"/>

      <!-- Dramatic Sweeping Beak Spout (Left) -->
      <path d="M 1110 1245 C 865 1190, 745 845, 620 575 L 775 645 C 860 825, 945 1035, 1185 1025 Z" fill="url(#s24_brass_d)" stroke="#573505" stroke-width="8" stroke-linejoin="round"/>
      <!-- Spout Specular Ridge & Lid Flap -->
      <path d="M 678 625 C 805 875, 920 1095, 1125 1135" fill="none" stroke="#fff8d6" stroke-width="9" opacity="0.55" stroke-linecap="round"/>
      <polygon points="620,575 775,645 735,682 610,605" fill="url(#s24_em)" stroke="#022c22" stroke-width="5"/>

      <!-- Main Sculpted Waisted Dallah Body -->
      <path d="M 1200 665 L 1580 665 C 1540 845, 1565 955, 1695 1155 C 1795 1315, 1745 1545, 1610 1645 L 1170 1645 C 1035 1545, 985 1315, 1085 1155 C 1215 955, 1240 845, 1200 665 Z" fill="url(#s24_brass_h)" stroke="#573505" stroke-width="9"/>

      <!-- Engraved Waist Collar Ring -->
      <rect x="1165" y="965" width="450" height="44" rx="18" fill="url(#s24_brass_h)" stroke="#573505" stroke-width="6"/>
      <line x1="1185" y1="987" x2="1595" y2="987" stroke="#573505" stroke-width="4" stroke-dasharray="14 12"/>

      <!-- Engraved Emerald & Gold Arabesque Belly Band -->
      <path d="M 1068 1170 L 1712 1170 L 1726 1266 L 1054 1266 Z" fill="url(#s24_em)" stroke="#573505" stroke-width="6"/>
      <line x1="1065" y1="1182" x2="1715" y2="1182" stroke="#fef08a" stroke-width="4"/>
      <line x1="1058" y1="1254" x2="1722" y2="1254" stroke="#fef08a" stroke-width="4"/>
${bellyStars}

      <!-- Neck Specular Highlight -->
      <path d="M 1295 705 C 1295 835, 1285 910, 1245 955" fill="none" stroke="#ffffff" stroke-width="18" opacity="0.4" stroke-linecap="round"/>

      <!-- Hinged Domed Crown Lid & Tall Spire Finial -->
      <rect x="1175" y="635" width="430" height="38" rx="14" fill="url(#s24_brass_h)" stroke="#573505" stroke-width="6"/>
      <path d="M 1195 635 C 1205 465, 1320 385, 1390 345 C 1460 385, 1575 465, 1585 635 Z" fill="url(#s24_brass_h)" stroke="#573505" stroke-width="8"/>
      <!-- Emerald Lid Band -->
      <path d="M 1235 555 L 1545 555 L 1565 600 L 1215 600 Z" fill="url(#s24_em)" stroke="#573505" stroke-width="5"/>
      <!-- Tall Turned Spire -->
      <line x1="1390" y1="345" x2="1390" y2="185" stroke="#784b0a" stroke-width="16" stroke-linecap="round"/>
      <circle cx="1390" cy="305" r="30" fill="url(#s24_brass_d)" stroke="#573505" stroke-width="6"/>
      <circle cx="1390" cy="238" r="20" fill="url(#s24_em)" stroke="#fef08a" stroke-width="5"/>
      <circle cx="1390" cy="178" r="14" fill="url(#s24_brass_d)" stroke="#573505" stroke-width="4"/>

      <!-- Turned Pedestal Foot -->
      <rect x="1145" y="1645" width="490" height="44" rx="14" fill="url(#s24_brass_h)" stroke="#573505" stroke-width="6"/>
      <polygon points="1185,1689 1595,1689 1665,1795 1115,1795" fill="url(#s24_brass_h)" stroke="#573505" stroke-width="7" stroke-linejoin="round"/>
      <rect x="1085" y="1795" width="610" height="38" rx="14" fill="url(#s24_brass_h)" stroke="#573505" stroke-width="6"/>
    </g>

    <!-- MATCHING EMERALD & GOLD FINJAN COFFEE CUP (Right Foreground) -->
    <g id="finjan_cup" transform="translate(2165, 1585)">
      <!-- Gentle Aromatic Steam Wisps -->
      <path d="M -55 -245 Q -95 -315 -45 -385 Q 5 -445 -35 -505" fill="none" stroke="#94a3b8" stroke-width="11" stroke-linecap="round" opacity="0.5"/>
      <path d="M 45 -225 Q 85 -295 35 -365 Q -15 -425 25 -485" fill="none" stroke="#94a3b8" stroke-width="9" stroke-linecap="round" opacity="0.4"/>
      <!-- Cup Body -->
      <path d="M -185 -155 L 185 -155 C 165 55, 130 185, 88 215 L -88 215 C -130 185, -165 55, -185 -155 Z" fill="url(#s24_em)" stroke="#022c22" stroke-width="8"/>
      <!-- Gold Ornamental Band on Cup -->
      <path d="M -174 -85 L 174 -85 L 166 -28 L -166 -28 Z" fill="url(#s24_brass_h)" stroke="#573505" stroke-width="5"/>
      <polygon points="${starPoints(0, -56, 22, 9, 8)}" fill="url(#s24_em)"/>
      <polygon points="${starPoints(-95, -56, 20, 8, 8)}" fill="url(#s24_em)"/>
      <polygon points="${starPoints(95, -56, 20, 8, 8)}" fill="url(#s24_em)"/>
      <!-- Cup Rim & Dark Arabic Coffee Surface -->
      <ellipse cx="0" cy="-155" rx="185" ry="36" fill="url(#s24_brass_h)" stroke="#573505" stroke-width="6"/>
      <ellipse cx="0" cy="-155" rx="154" ry="24" fill="url(#s24_coffee)"/>
      <!-- Cup Foot -->
      <rect x="-102" y="215" width="204" height="32" rx="12" fill="url(#s24_brass_h)" stroke="#573505" stroke-width="6"/>
    </g>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S25: Ultra-Detailed Single Hero Luxury Filigree Golden Crescent Moon
// ============================================================================
function buildS25() {
  const defs = `
    <linearGradient id="s25_gold_d" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff8d6"/>
      <stop offset="28%" stop-color="#f5c94e"/>
      <stop offset="62%" stop-color="#c4891e"/>
      <stop offset="100%" stop-color="#7c4e09"/>
    </linearGradient>
    <linearGradient id="s25_sapphire" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1d4ed8"/>
      <stop offset="55%" stop-color="#1e3a8a"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="s25_em" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#10b981"/>
      <stop offset="100%" stop-color="#064e3b"/>
    </linearGradient>
    <radialGradient id="s25_lamp_glow" cx="50%" cy="55%" r="55%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="45%" stop-color="#fef08a"/>
      <stop offset="100%" stop-color="#f59e0b"/>
    </radialGradient>`;

  // Repeating ornamental jewel medallions curving cleanly along the crescent spine!
  // Crescent center is around (1500, 1000), spine radius ~640, angles from 118° to 242°
  const cx = 1500;
  const cy = 1000;
  let spineJewels = '';
  const angles = [132, 148, 164, 180, 196, 212, 228];
  angles.forEach((deg, idx) => {
    const rad = (deg * Math.PI) / 180;
    const dist = 635 - Math.abs(deg - 180) * 0.55;
    const jx = (cx + Math.cos(rad) * dist).toFixed(1);
    const jy = (cy + Math.sin(rad) * dist).toFixed(1);
    const r = idx === 3 ? 66 : (idx === 2 || idx === 4 ? 54 : (idx === 1 || idx === 5 ? 42 : 30));
    spineJewels += `
      <circle cx="${jx}" cy="${jy}" r="${r}" fill="${idx % 2 === 0 ? 'url(#s25_em)' : 'url(#s25_sapphire)'}" stroke="#fff8d6" stroke-width="5"/>
      <polygon points="${starPoints(Number(jx), Number(jy), r * 0.72, r * 0.32, 8)}" fill="url(#s25_gold_d)"/>`;
  });

  // Beaded pearl dots along inner edge of crescent
  let pearls = '';
  for (let deg = 124; deg <= 236; deg += 14) {
    const rad = (deg * Math.PI) / 180;
    const px = (cx + Math.cos(rad) * 742).toFixed(1);
    const py = (cy + Math.sin(rad) * 742).toFixed(1);
    pearls += `      <circle cx="${px}" cy="${py}" r="10" fill="#fff8d6" stroke="#7c4e09" stroke-width="2.5"/>\n`;
  }

  const body = `
  <g id="hero_filigree_crescent_moon">
    <!-- Outer Sculpted Beveled Gold Crescent Body -->
    <path d="M 1835 280 A 790 790 0 1 0 1835 1720 A 625 625 0 1 1 1835 280 Z" fill="url(#s25_gold_d)" stroke="#613d08" stroke-width="11" stroke-linejoin="round"/>

    <!-- Recessed Royal Sapphire Enamel Inlay Channel centered inside Gold Crescent -->
    <path d="M 1785 352 A 735 735 0 1 0 1785 1648 A 618 618 0 1 1 1785 352 Z" transform="translate(42, 0)" fill="url(#s25_sapphire)" stroke="#fef08a" stroke-width="6"/>

    <!-- Ornate Jewels & 8-Point Gold Stars along Crescent Spine -->
    <g id="crescent_filigree_jewels" transform="translate(38, 0)">
${spineJewels}
    </g>

    <!-- Pearl Studs along Outer Gold Rim -->
    <g id="outer_pearls" transform="translate(32, 0)">
${pearls}
    </g>

    <!-- HANGING JEWELED MINI LANTERN FROM UPPER CRESCENT HORN -->
    <g id="hanging_jewel_lantern">
      <!-- Beaded Gold Chain anchored cleanly at upper crescent horn (1792, 290) -->
      <line x1="1792" y1="286" x2="1792" y2="695" stroke="#c4891e" stroke-width="9" stroke-dasharray="16 10"/>
      <circle cx="1792" cy="435" r="14" fill="url(#s25_gold_d)" stroke="#613d08" stroke-width="3.5"/>
      <circle cx="1792" cy="565" r="14" fill="url(#s25_em)" stroke="#fef08a" stroke-width="3.5"/>

      <!-- Detailed Mini Lantern -->
      <g transform="translate(1792, 700)">
        <circle cx="0" cy="0" r="22" fill="none" stroke="#c4891e" stroke-width="8"/>
        <path d="M 0 22 L 18 68 Q 92 104 110 165 L -110 165 Q -92 104 -18 68 Z" fill="url(#s25_sapphire)" stroke="#fef08a" stroke-width="6"/>
        <rect x="-128" y="165" width="256" height="28" rx="10" fill="url(#s25_gold_d)" stroke="#613d08" stroke-width="5"/>
        <polygon points="-104,193 104,193 84,415 -84,415" fill="url(#s25_lamp_glow)" stroke="#613d08" stroke-width="8"/>
        <!-- Moorish Window Arch -->
        <path d="M -56 415 L -56 285 Q -56 226 0 208 Q 56 226 56 285 L 56 415" fill="none" stroke="#1e3a8a" stroke-width="8"/>
        <polygon points="${starPoints(0, 315, 28, 12, 8)}" fill="#ffffff" stroke="#b45309" stroke-width="3"/>
        <rect x="-102" y="415" width="204" height="28" rx="10" fill="url(#s25_gold_d)" stroke="#613d08" stroke-width="5"/>
        <polygon points="-76,443 76,443 34,502 -34,502" fill="url(#s25_em)" stroke="#fef08a" stroke-width="5"/>
        <path d="M 0 502 L 16 552 L 0 595 L -16 552 Z" fill="url(#s25_gold_d)" stroke="#613d08" stroke-width="4"/>
      </g>
    </g>

    <!-- SCULPTED BEVELED 8-POINT ACCENT STARS -->
    <g id="accent_stars">
      <line x1="1545" y1="392" x2="1545" y2="695" stroke="#c4891e" stroke-width="7"/>
      <polygon points="${starPoints(1545, 760, 74, 30, 8)}" fill="url(#s25_gold_d)" stroke="#613d08" stroke-width="5"/>
      <polygon points="${starPoints(1545, 760, 36, 16, 8, 22.5)}" fill="url(#s25_em)" stroke="#fef08a" stroke-width="3"/>

      <polygon points="${starPoints(2065, 865, 62, 24, 8)}" fill="url(#s25_gold_d)" stroke="#613d08" stroke-width="5"/>
      <polygon points="${starPoints(1995, 1185, 42, 16, 8)}" fill="url(#s25_gold_d)" stroke="#613d08" stroke-width="4"/>
      <polygon points="${starPoints(1560, 1235, 34, 13, 8)}" fill="url(#s25_gold_d)" stroke="#613d08" stroke-width="4"/>
    </g>
  </g>
`;
  return wrapSvg(defs, body);
}

const ASSETS = [
  { id: 'S21', file: 'S21_ornate_moroccan_gold_fanoos_lantern_hero_vector.svg', build: buildS21 },
  { id: 'S22', file: 'S22_grand_islamic_mosque_architectural_hero_vector.svg', build: buildS22 },
  { id: 'S23', file: 'S23_woven_ketupat_festive_ribbon_hero_vector.svg', build: buildS23 },
  { id: 'S24', file: 'S24_ornate_arabic_dallah_coffee_pot_hero_vector.svg', build: buildS24 },
  { id: 'S25', file: 'S25_luxury_golden_crescent_moon_arabesque_hero_vector.svg', build: buildS25 },
];

const filterIds = process.argv.slice(2).map((s) => s.toUpperCase());
const targets = filterIds.length ? ASSETS.filter((a) => filterIds.includes(a.id)) : ASSETS;

async function main() {
  for (const item of targets) {
    const svg = item.build();
    if (/<text\b|<tspan\b|<image\b|<filter\b|<script\b|<style\b/i.test(svg)) {
      throw new Error(`Compliance failure in ${item.file}: forbidden tag detected!`);
    }
    const outPath = path.join(OUT_DIR, item.file);
    fs.writeFileSync(outPath, svg, 'utf8');
    const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
    console.log(`Generated ${item.file} (${kb} KB)`);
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
      await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;overflow:hidden;background:#ffffff;"><div style="width:1500px;height:1000px;">${svgContent.replace(`width="${W}" height="${H}"`, 'width="1500" height="1000"')}</div></body></html>`, { waitUntil: 'load' });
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
