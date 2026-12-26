import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_12');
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

// Helper: Leaf shape from (0,0) pointing up
function leafSvg(x, y, len, wid, rotDeg, fill, stroke = '#3B234A', sw = 3.5) {
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">
    <path d="M 0 0 C ${(-wid).toFixed(1)} ${(-len * 0.32).toFixed(1)}, ${(-wid * 0.88).toFixed(1)} ${(-len * 0.78).toFixed(1)}, 0 ${(-len).toFixed(1)} C ${(wid * 0.88).toFixed(1)} ${(-len * 0.78).toFixed(1)}, ${wid.toFixed(1)} ${(-len * 0.32).toFixed(1)}, 0 0 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M 0 -5 L 0 ${(-len * 0.82).toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="${(sw * 0.65).toFixed(1)}" stroke-linecap="round"/>
  </g>`;
}

// Helper: Mimosa fluffy puff blossom
function mimosaPuff(cx, cy, r, fillMain, fillHigh, stroke = '#4A2545') {
  let out = `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)})">`;
  const bumps = 9;
  for (let i = 0; i < bumps; i++) {
    const a = (i * Math.PI * 2) / bumps;
    const bx = Math.cos(a) * r * 0.56;
    const by = Math.sin(a) * r * 0.56;
    out += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${(r * 0.48).toFixed(1)}" fill="${fillMain}" stroke="${stroke}" stroke-width="2.6"/>`;
  }
  out += `<circle cx="0" cy="0" r="${(r * 0.78).toFixed(1)}" fill="${fillMain}"/>`;
  out += `<circle cx="${(-r * 0.18).toFixed(1)}" cy="${(-r * 0.18).toFixed(1)}" r="${(r * 0.42).toFixed(1)}" fill="${fillHigh}"/>`;
  out += `<circle cx="${(r * 0.22).toFixed(1)}" cy="${(r * 0.22).toFixed(1)}" r="${(r * 0.16).toFixed(1)}" fill="#C48512"/>`;
  out += `</g>`;
  return out;
}

// Helper: Pinnate mimosa fern sprig
function mimosaFern(x, y, len, rotDeg, stroke = '#3E5E4A', fill = '#6E967B') {
  let out = `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">`;
  out += `<path d="M 0 0 Q 6 ${(-len * 0.5).toFixed(1)} 0 ${(-len).toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="4.5" stroke-linecap="round"/>`;
  const pairs = 7;
  for (let i = 1; i <= pairs; i++) {
    const t = i / (pairs + 0.5);
    const py = -len * t;
    const lw = (1 - Math.abs(t - 0.45) * 0.9) * 34;
    out += `<ellipse cx="${(-lw * 0.55).toFixed(1)}" cy="${py.toFixed(1)}" rx="${(lw * 0.55).toFixed(1)}" ry="7.5" fill="${fill}" stroke="${stroke}" stroke-width="2.2" transform="rotate(-24 ${(-lw * 0.55).toFixed(1)} ${py.toFixed(1)})"/>`;
    out += `<ellipse cx="${(lw * 0.55).toFixed(1)}" cy="${py.toFixed(1)}" rx="${(lw * 0.55).toFixed(1)}" ry="7.5" fill="${fill}" stroke="${stroke}" stroke-width="2.2" transform="rotate(24 ${(lw * 0.55).toFixed(1)} ${py.toFixed(1)})"/>`;
  }
  out += `</g>`;
  return out;
}

// Helper: 4-point editorial starburst spark
function sparkSvg(cx, cy, r, fill, stroke = 'none', sw = 0) {
  const ir = r * 0.26;
  return `<path d="M ${cx} ${cy - r} Q ${cx} ${cy - ir} ${cx + r} ${cy} Q ${cx} ${cy + ir} ${cx} ${cy + r} Q ${cx} ${cy + ir} ${cx - r} ${cy} Q ${cx} ${cy - ir} ${cx} ${cy - r} Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
}

// Helper: Multi-layered botanical peony/ranunculus flower
function peonySvg(cx, cy, r, cOuter, cMid, cInner, cCenter, stroke = '#3E291A') {
  let out = `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)})">`;
  const outerCount = 8;
  for (let i = 0; i < outerCount; i++) {
    const deg = i * (360 / outerCount) + 12;
    out += `<ellipse cx="0" cy="${(-r * 0.54).toFixed(1)}" rx="${(r * 0.42).toFixed(1)}" ry="${(r * 0.52).toFixed(1)}" fill="${cOuter}" stroke="${stroke}" stroke-width="4" transform="rotate(${deg.toFixed(1)})"/>`;
  }
  const midCount = 7;
  for (let i = 0; i < midCount; i++) {
    const deg = i * (360 / midCount) + 28;
    out += `<ellipse cx="0" cy="${(-r * 0.36).toFixed(1)}" rx="${(r * 0.32).toFixed(1)}" ry="${(r * 0.40).toFixed(1)}" fill="${cMid}" stroke="${stroke}" stroke-width="3.5" transform="rotate(${deg.toFixed(1)})"/>`;
  }
  const inCount = 5;
  for (let i = 0; i < inCount; i++) {
    const deg = i * (360 / inCount) + 5;
    out += `<ellipse cx="0" cy="${(-r * 0.20).toFixed(1)}" rx="${(r * 0.22).toFixed(1)}" ry="${(r * 0.26).toFixed(1)}" fill="${cInner}" stroke="${stroke}" stroke-width="3" transform="rotate(${deg.toFixed(1)})"/>`;
  }
  out += `<circle cx="0" cy="0" r="${(r * 0.20).toFixed(1)}" fill="${cCenter}" stroke="${stroke}" stroke-width="3.2"/>`;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI * 2) / 8;
    out += `<circle cx="${(Math.cos(a) * r * 0.12).toFixed(1)}" cy="${(Math.sin(a) * r * 0.12).toFixed(1)}" r="4.2" fill="#FFF2B8"/>`;
  }
  out += `</g>`;
  return out;
}

// Helper: Sculpted tulip bloom
function tulipBloom(cx, cy, scale, rotDeg, cBack, cFront, cHigh, stroke = '#3E291A') {
  return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${scale})">
    <path d="M 0 58 C -56 58, -72 6, -54 -56 C -26 -36, -12 -18, 0 4 C 12 -18, 26 -36, 54 -56 C 72 6, 56 58, 0 58 Z" fill="${cBack}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M 0 58 C -36 54, -42 -22, 0 -72 C 42 -22, 36 54, 0 58 Z" fill="${cFront}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M -8 32 C -20 4, -18 -26, -2 -48 C 4 -24, 4 6, -8 32 Z" fill="${cHigh}" opacity="0.65"/>
  </g>`;
}

// Helper: Lavender sprig
function lavenderSprig(x, y, len, rotDeg, cMain = '#8E74AD', cLight = '#C2B0DB', cStem = '#4E6B56') {
  let out = `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">`;
  out += `<path d="M 0 0 Q 10 ${(-len * 0.5).toFixed(1)} 0 ${(-len).toFixed(1)}" fill="none" stroke="${cStem}" stroke-width="5" stroke-linecap="round"/>`;
  for (let i = 0; i < 6; i++) {
    const py = -len * (0.42 + i * 0.1);
    const rx = 14 - i * 1.1;
    out += `<ellipse cx="-14" cy="${py.toFixed(1)}" rx="${rx.toFixed(1)}" ry="10" fill="${cMain}" stroke="#3B234A" stroke-width="2.6" transform="rotate(-32 -14 ${py.toFixed(1)})"/>`;
    out += `<ellipse cx="14" cy="${(py - 8).toFixed(1)}" rx="${rx.toFixed(1)}" ry="10" fill="${cLight}" stroke="#3B234A" stroke-width="2.6" transform="rotate(32 14 ${(py - 8).toFixed(1)})"/>`;
  }
  out += `<ellipse cx="0" cy="${(-len - 10).toFixed(1)}" rx="10" ry="15" fill="${cMain}" stroke="#3B234A" stroke-width="2.6"/>`;
  out += `</g>`;
  return out;
}

// ============================================================================
// S56: Continuous Line-Art Mimosa & Botanical Venus Emblem (Mode 1 Single Hero)
// ============================================================================
function buildS56() {
  const defs = `
    <linearGradient id="s56_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F6D55C"/>
      <stop offset="50%" stop-color="#E5AE2B"/>
      <stop offset="100%" stop-color="#BA8016"/>
    </linearGradient>
    <linearGradient id="s56_plum" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#6A3864"/>
      <stop offset="100%" stop-color="#3C1C38"/>
    </linearGradient>`;

  let puffs = '';
  const mimosaCoords = [
    // Left arc of Venus ring
    [1105, 645, 42], [1055, 725, 48], [1038, 820, 44], [1062, 912, 46], [1128, 985, 42],
    [1170, 580, 36], [1115, 780, 34], [1120, 885, 36],
    // Right upper cluster
    [1860, 520, 44], [1925, 595, 48], [1948, 690, 42], [1915, 780, 40], [1840, 640, 34],
    // Bottom stem botanical wrap
    [1415, 1345, 40], [1355, 1415, 44], [1425, 1495, 38],
    [1595, 1285, 38], [1655, 1355, 42], [1585, 1430, 34],
  ];
  for (const [cx, cy, r] of mimosaCoords) {
    puffs += mimosaPuff(cx, cy, r, '#F2C63D', '#FCE386', '#4A2545');
  }

  const body = `
  <g id="mimosa_venus_emblem_hero">
    <!-- Editorial Organic Risograph Color Shapes (Behind Line-Art) -->
    <g id="editorial_color_blocks">
      <path d="M 1020 560 C 920 740, 960 1080, 1180 1160 C 1380 1235, 1520 1140, 1610 1010 C 1690 890, 1660 640, 1480 510 C 1320 395, 1105 405, 1020 560 Z" fill="#F2B8A8" opacity="0.72"/>
      <path d="M 1490 360 C 1690 310, 1980 430, 2010 660 C 2040 890, 1860 1070, 1650 1050 C 1450 1030, 1360 820, 1380 620 C 1395 470, 1410 380, 1490 360 Z" fill="#D8C5E8" opacity="0.68"/>
      <path d="M 1240 1230 C 1170 1350, 1240 1590, 1450 1660 C 1640 1720, 1790 1580, 1770 1400 C 1750 1220, 1590 1150, 1440 1165 C 1340 1175, 1280 1160, 1240 1230 Z" fill="#F7E3A3" opacity="0.65"/>
      <circle cx="1500" cy="740" r="345" fill="#FAF5EE" opacity="0.82"/>
    </g>

    <!-- Mimosa Fern Leaves Behind Ring -->
    <g id="mimosa_ferns_back">
      ${mimosaFern(1125, 965, 250, -52)}
      ${mimosaFern(1070, 810, 260, -82)}
      ${mimosaFern(1135, 620, 230, -32)}
      ${mimosaFern(1855, 560, 240, 42)}
      ${mimosaFern(1915, 735, 245, 76)}
      ${mimosaFern(1445, 1480, 220, -125)}
      ${mimosaFern(1560, 1345, 225, 118)}
    </g>

    <!-- Sculpted Continuous Line-Art Venus Symbol -->
    <g id="venus_line_art">
      <!-- Outer decorative thin gold contour -->
      <circle cx="1500" cy="740" r="415" fill="none" stroke="#D49E2A" stroke-width="9" stroke-dasharray="18 14" stroke-linecap="round"/>
      <!-- Primary Deep Plum Ring (double editorial line) -->
      <circle cx="1500" cy="740" r="375" fill="none" stroke="#4A2545" stroke-width="24"/>
      <circle cx="1500" cy="740" r="340" fill="none" stroke="#D49E2A" stroke-width="10"/>
      <!-- Continuous vertical stem & horizontal crossbar (solid hex strokes!) -->
      <path d="M 1500 1115 L 1500 1785" fill="none" stroke="#4A2545" stroke-width="26" stroke-linecap="round"/>
      <path d="M 1500 1115 L 1500 1785" fill="none" stroke="#E5B63B" stroke-width="8" stroke-linecap="round"/>
      <path d="M 1225 1475 L 1775 1475" fill="none" stroke="#4A2545" stroke-width="24" stroke-linecap="round"/>
      <path d="M 1225 1475 L 1775 1475" fill="none" stroke="#E5B63B" stroke-width="7" stroke-linecap="round"/>
      <!-- Graceful continuous botanical loop weaving through center -->
      <path d="M 1260 1020 C 1170 860, 1205 560, 1410 475 C 1615 390, 1800 545, 1790 755 C 1780 945, 1615 1045, 1500 1115 C 1390 1185, 1345 1295, 1410 1390 C 1465 1470, 1615 1460, 1660 1370 C 1695 1300, 1645 1210, 1560 1205" fill="none" stroke="#4A2545" stroke-width="13" stroke-linecap="round"/>
      <!-- Inner central editorial botanical sprig inside Venus circle -->
      <g id="inner_botanical_accent">
        <path d="M 1500 985 C 1495 855, 1505 680, 1500 515" fill="none" stroke="#4A2545" stroke-width="10" stroke-linecap="round"/>
        ${leafSvg(1498, 860, 115, 38, -48, '#7CA688', '#4A2545', 5)}
        ${leafSvg(1502, 815, 115, 38, 48, '#5C876A', '#4A2545', 5)}
        ${leafSvg(1498, 705, 105, 34, -44, '#E89580', '#4A2545', 5)}
        ${leafSvg(1502, 665, 105, 34, 44, '#D97B66', '#4A2545', 5)}
        ${tulipBloom(1500, 505, 1.35, 0, '#C95B48', '#F29A86', '#FCE0D6', '#4A2545')}
      </g>
    </g>

    <!-- Mimosa Blossom Clusters Wrapping Emblem -->
    <g id="mimosa_blossoms_front">
      ${puffs}
    </g>

    <!-- Editorial Starburst Sparks & Accent Dots -->
    <g id="editorial_sparks">
      ${sparkSvg(1035, 435, 44, '#E5AE2B', '#4A2545', 3.5)}
      ${sparkSvg(1995, 445, 38, '#D9725B', '#4A2545', 3.5)}
      ${sparkSvg(1895, 1030, 42, '#E5AE2B', '#4A2545', 3.5)}
      ${sparkSvg(1145, 1575, 36, '#6E4B8A', '#4A2545', 3.5)}
      ${sparkSvg(1840, 1570, 32, '#5C876A', '#4A2545', 3)}
      <circle cx="1115" cy="365" r="14" fill="#4A2545"/>
      <circle cx="1940" cy="375" r="12" fill="#E5AE2B" stroke="#4A2545" stroke-width="3"/>
      <circle cx="1795" cy="1475" r="18" fill="#E5AE2B" stroke="#4A2545" stroke-width="5"/>
      <circle cx="1205" cy="1475" r="18" fill="#E5AE2B" stroke="#4A2545" stroke-width="5"/>
      <circle cx="1500" cy="1800" r="20" fill="#E5AE2B" stroke="#4A2545" stroke-width="5"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S57: Editorial Botanical Empowerment 6-in-1 Isolated Elements Pack (Mode 2)
// ============================================================================
function buildS57() {
  const defs = `
    <linearGradient id="s57_violet" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#7B5BB8"/>
      <stop offset="100%" stop-color="#4D3182"/>
    </linearGradient>
    <linearGradient id="s57_coral" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#EE856B"/>
      <stop offset="100%" stop-color="#C9563F"/>
    </linearGradient>
    <linearGradient id="s57_ochre" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F5CA5B"/>
      <stop offset="100%" stop-color="#D49522"/>
    </linearGradient>
    <linearGradient id="s57_teal" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3E9199"/>
      <stop offset="100%" stop-color="#1E5B61"/>
    </linearGradient>`;

  const ink = '#331D42';

  // Elem 1 (600, 530): Raised hand holding tulip & olive sprig
  const elem1 = `
  <g id="elem_1_hand_tulip" transform="translate(600, 530)">
    <path d="M -215 160 C -225 -95, -130 -245, 0 -245 C 130 -245, 225 -95, 215 160 Z" fill="#EDE4F7" stroke="${ink}" stroke-width="6"/>
    <!-- Botanical stem -->
    <path d="M -12 185 C -18 55, -25 -65, -10 -155" fill="none" stroke="#3D6B52" stroke-width="14" stroke-linecap="round"/>
    ${leafSvg(-20, -20, 115, 36, -52, '#6E9E7E', ink, 5.5)}
    ${leafSvg(-12, -55, 110, 34, 48, '#538264', ink, 5.5)}
    ${tulipBloom(-10, -185, 1.35, -4, '#B84735', '#EB7E65', '#FAD2C5', ink)}
    <!-- Stylized editorial raised forearm & hand gripping stem -->
    <path d="M -52 290 L -42 120 C -42 92, -92 85, -92 42 C -92 4, -55 -2, -30 10 L -30 -8 C -30 -35, 14 -35, 16 -8 L 22 -14 C 26 -38, 66 -32, 66 -2 L 72 -4 C 78 -24, 112 -14, 108 18 L 96 105 C 90 142, 62 158, 56 185 L 66 290 Z" fill="#E8A284" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
    <!-- Finger fold lines -->
    <path d="M -28 12 L -26 64 M 16 -4 L 16 58 M 62 4 L 58 62" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>
    <!-- Cuff band -->
    <rect x="-66" y="232" width="144" height="62" rx="14" fill="url(#s57_violet)" stroke="${ink}" stroke-width="8"/>
    <circle cx="0" cy="263" r="10" fill="#F5CA5B" stroke="${ink}" stroke-width="4"/>
    ${sparkSvg(155, -165, 30, '#E8AE38', ink, 3)}
    ${sparkSvg(-165, -125, 24, '#DE6E56', ink, 3)}
  </g>`;

  // Elem 2 (1500, 530): Botanical Laurel Leadership Crown
  let laurelLeaves = '';
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    // Bottom-left U-arc from 178 deg (left tip) down to 105 deg (near bottom knot)
    const angL = 178 - t * 73;
    const radL = (angL * Math.PI) / 180;
    const lx = Math.cos(radL) * 210;
    const ly = 25 + Math.sin(radL) * 205;
    laurelLeaves += leafSvg(lx, ly, 78, 25, angL - 125, i % 2 === 0 ? '#6E9E7E' : '#4F7D61', ink, 5);
    laurelLeaves += leafSvg(lx, ly, 68, 22, angL - 175, '#88B596', ink, 4.5);

    // Bottom-right U-arc from 2 deg (right tip) down to 75 deg (near bottom knot)
    const angR = 2 + t * 73;
    const radR = (angR * Math.PI) / 180;
    const rx = Math.cos(radR) * 210;
    const ry = 25 + Math.sin(radR) * 205;
    laurelLeaves += leafSvg(rx, ry, 78, 25, angR - 55, i % 2 === 0 ? '#6E9E7E' : '#4F7D61', ink, 5);
    laurelLeaves += leafSvg(rx, ry, 68, 22, angR - 5, '#88B596', ink, 4.5);
  }
  const elem2 = `
  <g id="elem_2_laurel_crown" transform="translate(1500, 530)">
    <path d="M -210 25 A 210 205 0 0 0 0 230 A 210 205 0 0 0 210 25" fill="none" stroke="${ink}" stroke-width="10" stroke-linecap="round"/>
    ${laurelLeaves}
    <!-- Central Stylized Golden Crown -->
    <path d="M -125 85 L -150 -85 L -62 -15 L 0 -135 L 62 -15 L 150 -85 L 125 85 Z" fill="url(#s57_ochre)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <rect x="-132" y="82" width="264" height="44" rx="16" fill="url(#s57_coral)" stroke="${ink}" stroke-width="8"/>
    <circle cx="0" cy="-148" r="20" fill="#DE6E56" stroke="${ink}" stroke-width="6"/>
    <circle cx="-154" cy="-98" r="16" fill="#7B5BB8" stroke="${ink}" stroke-width="6"/>
    <circle cx="154" cy="-98" r="16" fill="#7B5BB8" stroke="${ink}" stroke-width="6"/>
    <circle cx="0" cy="104" r="11" fill="#FCE694" stroke="${ink}" stroke-width="4"/>
    <circle cx="-68" cy="104" r="9" fill="#FCE694" stroke="${ink}" stroke-width="4"/>
    <circle cx="68" cy="104" r="9" fill="#FCE694" stroke="${ink}" stroke-width="4"/>
    <!-- Bottom ribbon knot -->
    <path d="M -68 232 L 0 212 L 68 232 L 48 278 L 0 252 L -48 278 Z" fill="url(#s57_violet)" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>
  </g>`;

  // Elem 3 (2400, 530): Geometric Megaphone Radiating Floral Sparks
  const elem3 = `
  <g id="elem_3_floral_megaphone" transform="translate(2400, 530)">
    <!-- Floral bursts radiating right -->
    <g transform="translate(175, -120)">
      ${peonySvg(0, 0, 62, '#EB7E65', '#F4A994', '#FAD8CD', '#E8AE38', ink)}
    </g>
    <g transform="translate(215, 35)">
      ${leafSvg(0, 0, 105, 34, 65, '#6E9E7E', ink, 5)}
    </g>
    <g transform="translate(150, 145)">
      ${tulipBloom(0, 0, 0.85, 38, '#5B3E96', '#9174C9', '#CFC0EB', ink)}
    </g>
    ${sparkSvg(245, -185, 32, '#E8AE38', ink, 3.5)}
    ${sparkSvg(255, 125, 26, '#3E9199', ink, 3)}
    <path d="M 110 -55 L 170 -85 M 120 10 L 185 10 M 110 75 L 165 110" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>
    <!-- Megaphone handle -->
    <path d="M -140 65 L -102 225 C -96 248, -62 248, -56 225 L -78 72 Z" fill="url(#s57_teal)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
    <!-- Megaphone main cone -->
    <path d="M -215 -35 L 75 -165 L 75 165 L -215 35 Z" fill="url(#s57_violet)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <!-- Front rim ellipse -->
    <ellipse cx="75" cy="0" rx="34" ry="165" fill="url(#s57_ochre)" stroke="${ink}" stroke-width="9"/>
    <ellipse cx="75" cy="0" rx="16" ry="88" fill="#DE6E56" stroke="${ink}" stroke-width="6"/>
    <!-- Back cap -->
    <rect x="-255" y="-52" width="54" height="104" rx="22" fill="url(#s57_coral)" stroke="${ink}" stroke-width="8"/>
  </g>`;

  // Elem 4 (600, 1450): Open Book with Sprouting Wildflowers
  const elem4 = `
  <g id="elem_4_blooming_book" transform="translate(600, 1450)">
    <!-- Sprouting wildflower stems -->
    <path d="M 0 40 C -10 -70, -65 -145, -115 -210" fill="none" stroke="#3D6B52" stroke-width="10" stroke-linecap="round"/>
    <path d="M 0 40 C 0 -85, 5 -180, 0 -250" fill="none" stroke="#3D6B52" stroke-width="11" stroke-linecap="round"/>
    <path d="M 0 40 C 18 -65, 78 -135, 130 -195" fill="none" stroke="#3D6B52" stroke-width="10" stroke-linecap="round"/>
    ${leafSvg(-42, -55, 110, 34, -58, '#6E9E7E', ink, 5)}
    ${leafSvg(46, -65, 110, 34, 58, '#538264', ink, 5)}
    ${leafSvg(-18, -135, 92, 28, -32, '#88B596', ink, 4.5)}
    ${peonySvg(0, -245, 78, '#DE6E56', '#F09D89', '#FAD4C8', '#F5CA5B', ink)}
    ${tulipBloom(-122, -218, 0.9, -28, '#5B3E96', '#8E71C7', '#CFC0EB', ink)}
    ${tulipBloom(135, -202, 0.9, 28, '#C88B14', '#F2C144', '#FCE49A', ink)}
    <!-- Book hardcover base -->
    <path d="M -255 60 L -255 215 Q -125 185 0 228 Q 125 185 255 215 L 255 60 Z" fill="url(#s57_teal)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <!-- Left & Right open cream pages -->
    <path d="M 0 205 Q -115 155 -232 182 L -232 25 Q -115 0 0 48 Z" fill="#FAF4EA" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M 0 205 Q 115 155 232 182 L 232 25 Q 115 0 0 48 Z" fill="#F2E8D8" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
    <!-- Decorative page lines -->
    <path d="M -195 75 Q -115 58 -40 85 M -195 118 Q -115 101 -40 128 M 40 85 Q 115 58 195 75 M 40 128 Q 115 101 195 118" fill="none" stroke="#9D8EA8" stroke-width="6" stroke-linecap="round"/>
    <!-- Bookmark ribbon -->
    <path d="M -18 205 L -18 282 L 0 262 L 18 282 L 18 205 Z" fill="url(#s57_coral)" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
  </g>`;

  // Elem 5 (1500, 1450): Botanical Scales of Equality
  const elem5 = `
  <g id="elem_5_botanical_scales" transform="translate(1500, 1450)">
    <!-- Base pedestal -->
    <path d="M -155 255 L 155 255 L 122 205 L -122 205 Z" fill="url(#s57_violet)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <rect x="-175" y="252" width="350" height="32" rx="14" fill="url(#s57_ochre)" stroke="${ink}" stroke-width="8"/>
    <!-- Central vertical pillar (rect, not gradient-stroked line!) -->
    <rect x="-16" y="-215" width="32" height="422" rx="10" fill="url(#s57_ochre)" stroke="${ink}" stroke-width="8"/>
    <!-- Top finial blossom -->
    <circle cx="0" cy="-232" r="34" fill="url(#s57_coral)" stroke="${ink}" stroke-width="8"/>
    <circle cx="0" cy="-232" r="13" fill="#FCE694"/>
    <!-- Horizontal balance beam -->
    <rect x="-245" y="-175" width="490" height="24" rx="12" fill="url(#s57_violet)" stroke="${ink}" stroke-width="8"/>
    <!-- Left hanging chains (solid hex stroke!) -->
    <path d="M -215 -152 L -295 38 M -215 -152 L -135 38" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>
    <!-- Right hanging chains -->
    <path d="M 215 -152 L 135 38 M 215 -152 L 295 38" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>
    <!-- Flowers sitting inside left & right pans -->
    ${leafSvg(-235, 38, 95, 30, -34, '#6E9E7E', ink, 5)}
    ${peonySvg(-215, -5, 58, '#DE6E56', '#F2A391', '#FAD8CD', '#F5CA5B', ink)}
    ${leafSvg(235, 38, 95, 30, 34, '#6E9E7E', ink, 5)}
    ${peonySvg(215, -5, 58, '#7B5BB8', '#A88EE0', '#DCD0F5', '#F5CA5B', ink)}
    <!-- Left & Right scale bowls -->
    <path d="M -312 38 L -118 38 C -126 105, -165 135, -215 135 C -265 135, -304 105, -312 38 Z" fill="url(#s57_ochre)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M 118 38 L 312 38 C 304 105, 265 135, 215 135 C 165 135, 126 105, 118 38 Z" fill="url(#s57_ochre)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
    <!-- Leafy accents on pillar -->
    ${leafSvg(-16, 125, 92, 28, -55, '#6E9E7E', ink, 5)}
    ${leafSvg(16, 125, 92, 28, 55, '#538264', ink, 5)}
  </g>`;

  // Elem 6 (2400, 1450): Ornate Heart-Shaped Botanical Ribbon Badge (Text-Free)
  const elem6 = `
  <g id="elem_6_heart_ribbon_badge" transform="translate(2400, 1450)">
    <!-- Flowing twin ribbon tails -->
    <path d="M -78 125 L -138 288 L -72 252 L -25 298 L 0 155 Z" fill="url(#s57_violet)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M 78 125 L 138 288 L 72 252 L 25 298 L 0 155 Z" fill="url(#s57_violet)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
    <!-- Side botanical sprays -->
    ${leafSvg(-185, 45, 125, 38, -68, '#6E9E7E', ink, 5.5)}
    ${leafSvg(-165, -45, 115, 34, -42, '#88B596', ink, 5.5)}
    ${leafSvg(185, 45, 125, 38, 68, '#6E9E7E', ink, 5.5)}
    ${leafSvg(165, -45, 115, 34, 42, '#88B596', ink, 5.5)}
    <!-- Outer sculpted heart badge -->
    <path d="M 0 205 C -195 85, -245 -85, -145 -185 C -82 -248, -12 -215, 0 -145 C 12 -215, 82 -248, 145 -185 C 245 -85, 195 85, 0 205 Z" fill="url(#s57_coral)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <!-- Inner cream copy-space heart -->
    <path d="M 0 152 C -145 58, -182 -68, -108 -142 C -62 -188, -10 -162, 0 -108 C 10 -162, 62 -188, 108 -142 C 182 -68, 145 58, 0 152 Z" fill="#FAF4EA" stroke="#E8AE38" stroke-width="8" stroke-dasharray="14 10"/>
    <!-- Small botanical floral crest at top dip -->
    ${mimosaPuff(0, -145, 34, '#F5CA5B', '#FCE694', ink)}
    ${sparkSvg(-185, -185, 28, '#E8AE38', ink, 3)}
    ${sparkSvg(185, -185, 28, '#E8AE38', ink, 3)}
  </g>`;

  const body = `
  <g id="womens_day_empowerment_6in1_pack">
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
// S58: Artisanal Kraft-Wrapped Tulip & Peony Bouquet (Mode 1 Single Hero)
// ============================================================================
function buildS58() {
  const defs = `
    <linearGradient id="s58_kraft_light" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#E6CBA4"/>
      <stop offset="100%" stop-color="#C89F70"/>
    </linearGradient>
    <linearGradient id="s58_kraft_dark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#C9A276"/>
      <stop offset="100%" stop-color="#9E7349"/>
    </linearGradient>
    <linearGradient id="s58_ribbon" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#EB8476"/>
      <stop offset="50%" stop-color="#D46053"/>
      <stop offset="100%" stop-color="#A83E33"/>
    </linearGradient>
    <linearGradient id="s58_tissue" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFBF5"/>
      <stop offset="100%" stop-color="#EFE3D3"/>
    </linearGradient>`;

  const ink = '#3D2719';

  // Eucalyptus branch helper
  function eucalyptusBranch(x, y, len, rotDeg) {
    let out = `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">`;
    out += `<path d="M 0 0 Q 14 ${(-len * 0.5).toFixed(1)} 0 ${(-len).toFixed(1)}" fill="none" stroke="#3F604D" stroke-width="7" stroke-linecap="round"/>`;
    for (let i = 1; i <= 5; i++) {
      const py = -len * (i / 5.5);
      const r = 34 - i * 3;
      out += `<ellipse cx="${(-r * 0.95).toFixed(1)}" cy="${py.toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * 0.78).toFixed(1)}" fill="#799E86" stroke="${ink}" stroke-width="4" transform="rotate(-20 ${(-r * 0.95).toFixed(1)} ${py.toFixed(1)})"/>`;
      out += `<ellipse cx="${(r * 0.95).toFixed(1)}" cy="${(py - 14).toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * 0.78).toFixed(1)}" fill="#5E856D" stroke="${ink}" stroke-width="4" transform="rotate(20 ${(r * 0.95).toFixed(1)} ${(py - 14).toFixed(1)})"/>`;
    }
    out += `<circle cx="0" cy="${(-len - 12).toFixed(1)}" r="20" fill="#89AD95" stroke="${ink}" stroke-width="4"/>`;
    out += `</g>`;
    return out;
  }

  // Waxflower tiny spray
  function waxCluster(cx, cy) {
    let out = `<g transform="translate(${cx},${cy})">`;
    const pts = [[0, 0], [-28, -22], [28, -18], [-18, 24], [22, 22]];
    for (const [px, py] of pts) {
      out += `<circle cx="${px}" cy="${py}" r="14" fill="#FFFDF8" stroke="${ink}" stroke-width="3.2"/>`;
      out += `<circle cx="${px}" cy="${py}" r="5.5" fill="#E6B23A"/>`;
    }
    out += `</g>`;
    return out;
  }

  const body = `
  <g id="artisan_tulip_peony_bouquet_hero">
    <!-- Back Kraft Paper Cone & Pleated Tissue Liner -->
    <g id="bouquet_back_wrap">
      <path d="M 1010 560 L 1385 1785 L 1615 1785 L 1990 560 C 1810 475, 1650 445, 1500 445 C 1350 445, 1190 475, 1010 560 Z" fill="url(#s58_kraft_dark)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <!-- Pleated Cream Tissue Paper Collar -->
      <path d="M 1065 610 C 1140 500, 1265 465, 1365 535 C 1435 450, 1565 450, 1635 535 C 1735 465, 1860 500, 1935 610 L 1715 1180 L 1285 1180 Z" fill="url(#s58_tissue)" stroke="${ink}" stroke-width="7.5" stroke-linejoin="round"/>
    </g>

    <!-- Lush Eucalyptus & Tulip Foliage -->
    <g id="bouquet_foliage">
      ${eucalyptusBranch(1245, 920, 440, -44)}
      ${eucalyptusBranch(1755, 920, 440, 44)}
      ${eucalyptusBranch(1380, 840, 460, -18)}
      ${eucalyptusBranch(1620, 840, 460, 18)}
      ${leafSvg(1190, 960, 320, 72, -32, '#4A735A', ink, 6)}
      ${leafSvg(1810, 960, 320, 72, 32, '#4A735A', ink, 6)}
      ${leafSvg(1500, 860, 340, 68, 0, '#5E8A6E', ink, 6)}
    </g>

    <!-- Sculpted Bouquet Flowers (Tulips + Peonies + Waxflowers) -->
    <g id="bouquet_flowers">
      <!-- Upper Tulip Arc -->
      ${tulipBloom(1250, 430, 1.55, -24, '#C45245', '#EB8476', '#FBD0C7', ink)}
      ${tulipBloom(1500, 345, 1.65, 0, '#C96574', '#F09AA6', '#FCE0E4', ink)}
      ${tulipBloom(1750, 430, 1.55, 24, '#C45245', '#EB8476', '#FBD0C7', ink)}
      ${tulipBloom(1115, 650, 1.42, -40, '#D48066', '#F4AF96', '#FCE2D7', ink)}
      ${tulipBloom(1885, 650, 1.42, 40, '#D48066', '#F4AF96', '#FCE2D7', ink)}

      <!-- Hero Multi-Layered Peonies -->
      ${peonySvg(1345, 645, 165, '#E27D78', '#F2A8A3', '#FAD6D2', '#E8B238', ink)}
      ${peonySvg(1655, 645, 165, '#E89682', '#F5BCB0', '#FCE0D9', '#E8B238', ink)}
      ${peonySvg(1500, 825, 185, '#D96B68', '#EE9894', '#FAD1CE', '#F2C144', ink)}

      <!-- Delicate Waxflower Sprays -->
      ${waxCluster(1185, 535)}
      ${waxCluster(1815, 535)}
      ${waxCluster(1500, 520)}
      ${waxCluster(1255, 845)}
      ${waxCluster(1745, 845)}
    </g>

    <!-- Front Folded Kraft Wrapping Paper & Exposed Stems -->
    <g id="bouquet_front_wrap">
      <!-- Exposed green flower stems at bottom -->
      <path d="M 1455 1680 L 1425 1865 M 1485 1680 L 1478 1885 M 1515 1680 L 1524 1885 M 1545 1680 L 1575 1865" fill="none" stroke="#4A735A" stroke-width="18" stroke-linecap="round"/>
      <!-- Left overlapping kraft panel -->
      <path d="M 1030 895 L 1565 1295 L 1595 1745 L 1405 1745 L 1030 895 Z" fill="url(#s58_kraft_light)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <!-- Right overlapping kraft panel -->
      <path d="M 1970 895 L 1395 1335 L 1415 1745 L 1595 1745 L 1970 895 Z" fill="url(#s58_kraft_light)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <!-- Crisp paper fold crease lines -->
      <path d="M 1110 960 L 1445 1350 M 1890 960 L 1550 1350" fill="none" stroke="#9E7349" stroke-width="5" stroke-linecap="round"/>
    </g>

    <!-- Flowing Satin Silk Ribbon Bow Tied at Waist -->
    <g id="bouquet_satin_bow" transform="translate(1500, 1405)">
      <!-- Waist wrap band -->
      <rect x="-152" y="-32" width="304" height="64" rx="22" fill="url(#s58_ribbon)" stroke="${ink}" stroke-width="8"/>
      <!-- Trailing forked silk tails -->
      <path d="M -25 25 C -95 155, -165 265, -215 385 L -128 345 L -88 415 C -55 275, -18 155, 0 35 Z" fill="url(#s58_ribbon)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
      <path d="M 25 25 C 95 155, 165 265, 215 385 L 128 345 L 88 415 C 55 275, 18 155, 0 35 Z" fill="url(#s58_ribbon)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
      <!-- Left & Right sculpted bow loops -->
      <path d="M -18 -8 C -165 -145, -315 -55, -285 45 C -255 135, -125 98, -18 22 Z" fill="url(#s58_ribbon)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <path d="M 18 -8 C 165 -145, 315 -55, 285 45 C 255 135, 125 98, 18 22 Z" fill="url(#s58_ribbon)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <!-- Inner shadow folds on bow loops -->
      <path d="M -42 4 C -135 -48, -215 -18, -210 22 C -175 45, -95 42, -38 14 Z" fill="#9E382E" opacity="0.45"/>
      <path d="M 42 4 C 135 -48, 215 -18, 210 22 C 175 45, 95 42, 38 14 Z" fill="#9E382E" opacity="0.45"/>
      <!-- Center knot -->
      <rect x="-46" y="-38" width="92" height="78" rx="28" fill="url(#s58_ribbon)" stroke="${ink}" stroke-width="8.5"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S59: Asymmetric Parisian Arch & Pressed-Flower Copy-Space Frame (Mode 1/3)
// ============================================================================
function buildS59() {
  const defs = `
    <linearGradient id="s59_seal" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#D97A72"/>
      <stop offset="100%" stop-color="#A64640"/>
    </linearGradient>`;

  const ink = '#3D2A38';
  const goldDark = '#B88D3D';
  const goldLight = '#D8B362';

  const body = `
  <g id="parisian_arch_pressed_flower_frame">
    <!-- Tall Asymmetric Parisian Double-Line Gold Arch (100% solid hex strokes for crisp vertical/horizontal edges!) -->
    <g id="arch_frame">
      <!-- Outer arch -->
      <path d="M 850 1825 L 850 760 A 650 610 0 0 1 2150 760 L 2150 1825 Z" fill="none" stroke="${goldDark}" stroke-width="11" stroke-linejoin="round"/>
      <!-- Inner arch -->
      <path d="M 892 1785 L 892 775 A 608 570 0 0 1 2108 775 L 2108 1785 Z" fill="none" stroke="${goldLight}" stroke-width="6" stroke-linejoin="round"/>
      <!-- Subtle diamond corner ornaments -->
      ${sparkSvg(1500, 150, 34, goldDark, ink, 3)}
      ${sparkSvg(2150, 1825, 26, goldDark, ink, 2.5)}
      ${sparkSvg(2108, 1785, 16, goldLight, ink, 2)}
    </g>

    <!-- Bottom-Left Asymmetric Pressed-Flower Cluster -->
    <g id="bottom_left_botanical">
      <!-- Olive & Eucalyptus foliage -->
      ${leafSvg(860, 1720, 260, 62, -55, '#59755D', ink, 5.5)}
      ${leafSvg(880, 1660, 240, 56, -20, '#749478', ink, 5.5)}
      ${leafSvg(960, 1785, 230, 54, 48, '#59755D', ink, 5.5)}
      ${leafSvg(1140, 1815, 210, 48, 72, '#82A386', ink, 5)}
      <!-- Lavender spikes -->
      ${lavenderSprig(835, 1580, 340, -18, '#8F77AD', '#C4B3DC', '#4E6B56')}
      ${lavenderSprig(1050, 1805, 285, 62, '#8F77AD', '#C4B3DC', '#4E6B56')}
      <!-- Mimosa golden puffs -->
      ${mimosaPuff(790, 1465, 34, '#F2C63D', '#FCE386', ink)}
      ${mimosaPuff(845, 1410, 30, '#F2C63D', '#FCE386', ink)}
      ${mimosaPuff(1170, 1755, 32, '#F2C63D', '#FCE386', ink)}
      ${mimosaPuff(1225, 1805, 28, '#F2C63D', '#FCE386', ink)}
      <!-- Hero Pressed Ranunculus Flowers -->
      ${peonySvg(875, 1745, 138, '#C98291', '#E3ACB8', '#F7DAE0', '#E5B23A', ink)}
      ${peonySvg(1045, 1815, 96, '#DF9486', '#F2BDB3', '#FCE0DA', '#E5B23A', ink)}
      ${peonySvg(825, 1565, 86, '#9B84BA', '#C2B0DC', '#E6DCF5', '#F2C63D', ink)}
      <!-- Small Wax Seal Accent at Arch Corner -->
      <circle cx="965" cy="1665" r="46" fill="url(#s59_seal)" stroke="${ink}" stroke-width="5"/>
      <circle cx="965" cy="1665" r="32" fill="none" stroke="#F6D58E" stroke-width="3.5"/>
      ${sparkSvg(965, 1665, 18, '#F6D58E')}
    </g>

    <!-- Top-Right Balancing Pressed-Flower Spray -->
    <g id="top_right_botanical">
      ${leafSvg(2065, 445, 220, 52, 42, '#59755D', ink, 5.5)}
      ${leafSvg(2095, 515, 210, 50, 78, '#749478', ink, 5.5)}
      ${leafSvg(1955, 335, 195, 46, -15, '#82A386', ink, 5)}
      ${lavenderSprig(2025, 395, 290, 28, '#8F77AD', '#C4B3DC', '#4E6B56')}
      ${lavenderSprig(2125, 585, 250, 118, '#8F77AD', '#C4B3DC', '#4E6B56')}
      ${mimosaPuff(1855, 275, 30, '#F2C63D', '#FCE386', ink)}
      ${mimosaPuff(1915, 240, 26, '#F2C63D', '#FCE386', ink)}
      ${mimosaPuff(2185, 655, 30, '#F2C63D', '#FCE386', ink)}
      ${peonySvg(2055, 445, 116, '#C98291', '#E3ACB8', '#F7DAE0', '#E5B23A', ink)}
      ${tulipBloom(1935, 325, 1.05, -28, '#B85D6E', '#DF8E9D', '#F7CFD7', ink)}
      ${tulipBloom(2145, 590, 0.95, 68, '#C97868', '#EB9F8F', '#FAD4CC', ink)}
    </g>

    <!-- Minimal Sparkle Dots Accenting Frame -->
    <g id="frame_sparks">
      ${sparkSvg(755, 1295, 28, goldDark, ink, 2.5)}
      ${sparkSvg(2255, 815, 28, goldDark, ink, 2.5)}
      <circle cx="1315" cy="1825" r="10" fill="${goldDark}" stroke="${ink}" stroke-width="2.5"/>
      <circle cx="1775" cy="215" r="10" fill="${goldDark}" stroke="${ink}" stroke-width="2.5"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S60: Luxury Boutique Gifting & Mother's Day 6-in-1 Pack (Mode 2)
// ============================================================================
function buildS60() {
  const defs = `
    <linearGradient id="s60_rose" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#DF8585"/>
      <stop offset="100%" stop-color="#B35252"/>
    </linearGradient>
    <linearGradient id="s60_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ECC76E"/>
      <stop offset="100%" stop-color="#BA8B32"/>
    </linearGradient>
    <linearGradient id="s60_cream" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FCF7F0"/>
      <stop offset="100%" stop-color="#E8DAC8"/>
    </linearGradient>
    <linearGradient id="s60_plum" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8F637F"/>
      <stop offset="100%" stop-color="#5D3A50"/>
    </linearGradient>
    <linearGradient id="s60_glass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF5F3"/>
      <stop offset="50%" stop-color="#F6D5D0"/>
      <stop offset="100%" stop-color="#E2ACA4"/>
    </linearGradient>`;

  const ink = '#3B232B';

  // Gift 1 (600, 540): Luxury Satin-Ribbon Gift Box
  const gift1 = `
  <g id="gift_1_luxury_box" transform="translate(600, 540)">
    <!-- Box body -->
    <rect x="-185" y="-55" width="370" height="315" rx="18" fill="url(#s60_cream)" stroke="${ink}" stroke-width="9"/>
    <!-- Vertical & Horizontal satin ribbon bands on box -->
    <rect x="-34" y="-55" width="68" height="315" fill="url(#s60_rose)" stroke="${ink}" stroke-width="7"/>
    <rect x="-185" y="75" width="370" height="58" fill="url(#s60_rose)" stroke="${ink}" stroke-width="7"/>
    <!-- Overhanging lid -->
    <rect x="-208" y="-128" width="416" height="84" rx="16" fill="#F2C8C2" stroke="${ink}" stroke-width="9"/>
    <rect x="-34" y="-128" width="68" height="84" fill="url(#s60_rose)" stroke="${ink}" stroke-width="7"/>
    <!-- Sculpted Satin Bow on Lid -->
    <path d="M -14 -132 C -125 -265, -235 -185, -195 -112 C -165 -65, -80 -85, -14 -115 Z" fill="url(#s60_rose)" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
    <path d="M 14 -132 C 125 -265, 235 -185, 195 -112 C 165 -65, 80 -85, 14 -115 Z" fill="url(#s60_rose)" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
    <rect x="-38" y="-154" width="76" height="52" rx="20" fill="url(#s60_gold)" stroke="${ink}" stroke-width="8"/>
    ${sparkSvg(205, -210, 28, '#CFA048', ink, 3)}
  </g>`;

  // Gift 2 (1500, 540): Wax-Sealed Envelope with Lavender Sprig
  const gift2 = `
  <g id="gift_2_wax_seal_envelope" transform="translate(1500, 540) rotate(-6)">
    <!-- Tucked lavender sprig behind envelope -->
    ${lavenderSprig(115, -45, 240, 32, '#8F74AD', '#C4B3DC', '#52735B')}
    <!-- Envelope body -->
    <rect x="-245" y="-135" width="490" height="325" rx="18" fill="url(#s60_cream)" stroke="${ink}" stroke-width="9"/>
    <!-- Inner side folds -->
    <path d="M -238 184 L -45 15 M 238 184 L 45 15" fill="none" stroke="#C5B29E" stroke-width="6" stroke-linecap="round"/>
    <!-- Top triangular flap -->
    <path d="M -242 -128 L 0 72 L 242 -128 Z" fill="#EFE2D2" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <!-- Round Wax Seal -->
    <circle cx="0" cy="65" r="56" fill="url(#s60_rose)" stroke="${ink}" stroke-width="7.5"/>
    <circle cx="0" cy="65" r="38" fill="none" stroke="#F4D388" stroke-width="4.5"/>
    <path d="M 0 84 C -24 68, -30 48, -16 38 C -8 32, 0 42, 0 48 C 0 42, 8 32, 16 38 C 30 48, 24 68, 0 84 Z" fill="#F4D388" stroke="${ink}" stroke-width="3.5"/>
  </g>`;

  // Gift 3 (2400, 540): Floral Ceramic Teacup & Saucer
  const gift3 = `
  <g id="gift_3_floral_teacup" transform="translate(2400, 540)">
    <!-- Rising steam curls -->
    <path d="M -48 -145 C -68 -195, -24 -225, -42 -275" fill="none" stroke="#CFA048" stroke-width="8" stroke-linecap="round"/>
    <path d="M 18 -155 C -2 -205, 42 -235, 24 -285" fill="none" stroke="#CFA048" stroke-width="8" stroke-linecap="round"/>
    <!-- Curved teacup handle -->
    <path d="M 155 -55 C 258 -65, 268 75, 152 105" fill="none" stroke="${ink}" stroke-width="28" stroke-linecap="round"/>
    <path d="M 155 -55 C 258 -65, 268 75, 152 105" fill="none" stroke="url(#s60_gold)" stroke-width="14" stroke-linecap="round"/>
    <!-- Teacup body -->
    <path d="M -185 -95 L 185 -95 C 175 115, 110 185, 0 185 C -110 185, -175 115, -185 -95 Z" fill="url(#s60_cream)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <!-- Gold rim & tea top ellipse -->
    <ellipse cx="0" cy="-95" rx="185" ry="34" fill="url(#s60_gold)" stroke="${ink}" stroke-width="8"/>
    <ellipse cx="0" cy="-95" rx="158" ry="20" fill="#B56D4E" stroke="${ink}" stroke-width="4.5"/>
    <!-- Floral motif painted on cup -->
    ${leafSvg(-32, 68, 86, 26, -42, '#74927B', ink, 4.5)}
    ${leafSvg(32, 68, 86, 26, 42, '#74927B', ink, 4.5)}
    ${peonySvg(0, 35, 58, '#CC6E6E', '#EB9E9B', '#FAD6D4', '#E8B238', ink)}
    <!-- Porcelain saucer -->
    <ellipse cx="0" cy="195" rx="235" ry="42" fill="#F2C6C2" stroke="${ink}" stroke-width="9"/>
    <ellipse cx="0" cy="192" rx="145" ry="18" fill="none" stroke="${ink}" stroke-width="5"/>
  </g>`;

  // Gift 4 (600, 1460): Blank Scalloped Boutique Gift Tag (Text-Free)
  const gift4 = `
  <g id="gift_4_scalloped_gift_tag" transform="translate(600, 1460) rotate(8)">
    <!-- Twine loop at top -->
    <path d="M 0 -225 C -55 -305, 55 -325, 32 -230" fill="none" stroke="#9C734B" stroke-width="10" stroke-linecap="round"/>
    <!-- Scalloped tag body -->
    <path d="M -135 -145 L 0 -250 L 135 -145 L 165 -115 L 165 215 C 165 245, 140 265, 110 265 L -110 265 C -140 265, -165 245, -165 215 L -165 -115 Z" fill="url(#s60_cream)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <!-- Inner gold dashed border (clean blank copy space inside!) -->
    <path d="M -112 -118 L 0 -206 L 112 -118 L 132 -95 L 132 195 C 132 215, 118 232, 95 232 L -95 232 C -118 232, -132 215, -132 195 L -132 -95 Z" fill="none" stroke="#CFA048" stroke-width="6" stroke-dasharray="14 10"/>
    <!-- Brass eyelet hole -->
    <circle cx="0" cy="-165" r="24" fill="url(#s60_gold)" stroke="${ink}" stroke-width="6.5"/>
    <circle cx="0" cy="-165" r="10" fill="#FFFFFF" stroke="${ink}" stroke-width="4.5"/>
    <!-- Delicate corner botanical accent at bottom -->
    ${leafSvg(-42, 208, 72, 22, -55, '#74927B', ink, 4.5)}
    ${leafSvg(42, 208, 72, 22, 55, '#74927B', ink, 4.5)}
    ${peonySvg(0, 198, 42, '#CC6E6E', '#EB9E9B', '#FAD6D4', '#E8B238', ink)}
  </g>`;

  // Gift 5 (1500, 1460): Artisanal Botanical Glass Perfume Bottle
  const gift5 = `
  <g id="gift_5_botanical_perfume" transform="translate(1500, 1460)">
    <!-- Plum sculpted cap -->
    <rect x="-56" y="-265" width="112" height="96" rx="28" fill="url(#s60_plum)" stroke="${ink}" stroke-width="8.5"/>
    <!-- Ribbed gold collar -->
    <rect x="-42" y="-172" width="84" height="46" rx="8" fill="url(#s60_gold)" stroke="${ink}" stroke-width="8"/>
    <path d="M -18 -172 L -18 -126 M 0 -172 L 0 -126 M 18 -172 L 18 -126" fill="none" stroke="${ink}" stroke-width="4.5"/>
    <!-- Faceted glass bottle body -->
    <path d="M -125 -125 L 125 -125 L 182 -45 L 182 215 C 182 248, 155 272, 122 272 L -122 272 C -155 272, -182 248, -182 215 L -182 -45 Z" fill="url(#s60_glass)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <!-- Inner blush perfume liquid -->
    <path d="M -154 25 L 154 25 L 154 205 C 154 228, 136 244, 114 244 L -114 244 C -136 244, -154 228, -154 205 Z" fill="#EB9C98" opacity="0.65"/>
    <!-- Clean blank boutique label -->
    <rect x="-118" y="-32" width="236" height="205" rx="14" fill="#FCF7F0" stroke="${ink}" stroke-width="7.5"/>
    <rect x="-98" y="-14" width="196" height="169" rx="8" fill="none" stroke="#CFA048" stroke-width="4.5"/>
    <!-- Small botanical sprig on label -->
    ${leafSvg(-22, 112, 64, 20, -40, '#74927B', ink, 4)}
    ${leafSvg(22, 112, 64, 20, 40, '#74927B', ink, 4)}
    ${tulipBloom(0, 52, 0.72, 0, '#B35252', '#DF8585', '#FAD6D4', ink)}
    <!-- Glass specular highlight -->
    <path d="M -146 -32 L -146 185" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" opacity="0.72"/>
  </g>`;

  // Gift 6 (2400, 1460): Ornate Heart Wax Seal & Silk Ribbon
  const gift6 = `
  <g id="gift_6_heart_wax_seal" transform="translate(2400, 1460)">
    <!-- Flowing blush silk ribbon behind seal -->
    <path d="M -255 68 C -155 15, -65 35, 0 55 C 65 75, 165 95, 255 32 L 228 118 C 145 162, 55 142, 0 125 C -65 105, -155 95, -238 148 Z" fill="#F2C6C2" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
    <!-- Botanical leaves behind seal -->
    ${leafSvg(-125, -45, 165, 44, -48, '#74927B', ink, 5.5)}
    ${leafSvg(125, -45, 165, 44, 48, '#5E7F6B', ink, 5.5)}
    <!-- Organic wavy wax seal blob -->
    <path d="M 0 -178 C 58 -182, 115 -148, 152 -102 C 188 -56, 195 15, 168 78 C 142 138, 78 182, 8 182 C -65 182, -135 148, -168 85 C -198 25, -188 -52, -148 -108 C -112 -158, -58 -174, 0 -178 Z" fill="url(#s60_rose)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <!-- Raised inner circular seal rim -->
    <circle cx="0" cy="2" r="126" fill="none" stroke="#F4D388" stroke-width="9"/>
    <circle cx="0" cy="2" r="108" fill="none" stroke="${ink}" stroke-width="4.5" stroke-dasharray="10 8"/>
    <!-- Embossed Gold Heart Crest -->
    <path d="M 0 78 C -85 22, -102 -45, -56 -78 C -26 -98, -4 -75, 0 -52 C 4 -75, 26 -98, 56 -78 C 102 -45, 85 22, 0 78 Z" fill="url(#s60_gold)" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>
    ${sparkSvg(0, -145, 22, '#F4D388', ink, 2.5)}
  </g>`;

  const body = `
  <g id="luxury_mothers_day_gifting_6in1_pack">
    ${gift1}
    ${gift2}
    ${gift3}
    ${gift4}
    ${gift5}
    ${gift6}
  </g>`;

  return wrapSvg(defs, body);
}

const ASSETS = [
  { id: 'S56', file: 'S56_mimosa_botanical_venus_emblem_hero_vector.svg', build: buildS56, transparent: true },
  { id: 'S57', file: 'S57_womens_day_botanical_empowerment_set_vector.svg', build: buildS57, transparent: true },
  { id: 'S58', file: 'S58_artisan_tulip_peony_bouquet_hero_vector.svg', build: buildS58, transparent: true },
  { id: 'S59', file: 'S59_parisian_arch_pressed_flower_frame_hero_vector.svg', build: buildS59, transparent: true },
  { id: 'S60', file: 'S60_luxury_mothers_day_gifting_set_vector.svg', build: buildS60, transparent: true },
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
