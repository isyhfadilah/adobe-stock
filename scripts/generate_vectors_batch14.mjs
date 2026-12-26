import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_14');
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

// Shared botanical helpers
function leafSvg(x, y, len, wid, rotDeg, fill, stroke = '#3A242D', sw = 4.5) {
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">
    <path d="M 0 0 C ${(-wid).toFixed(1)} ${(-len * 0.32).toFixed(1)}, ${(-wid * 0.88).toFixed(1)} ${(-len * 0.78).toFixed(1)}, 0 ${(-len).toFixed(1)} C ${(wid * 0.88).toFixed(1)} ${(-len * 0.78).toFixed(1)}, ${wid.toFixed(1)} ${(-len * 0.32).toFixed(1)}, 0 0 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M 0 -5 L 0 ${(-len * 0.82).toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="${(sw * 0.65).toFixed(1)}" stroke-linecap="round"/>
  </g>`;
}

function mimosaPuff(cx, cy, r, fillMain = '#F4C83D', fillHigh = '#FCE588', stroke = '#3E261C') {
  let out = `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)})">`;
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI * 2) / 9;
    out += `<circle cx="${(Math.cos(a) * r * 0.56).toFixed(1)}" cy="${(Math.sin(a) * r * 0.56).toFixed(1)}" r="${(r * 0.47).toFixed(1)}" fill="${fillMain}" stroke="${stroke}" stroke-width="2.8"/>`;
  }
  out += `<circle cx="0" cy="0" r="${(r * 0.78).toFixed(1)}" fill="${fillMain}"/>`;
  out += `<circle cx="${(-r * 0.18).toFixed(1)}" cy="${(-r * 0.18).toFixed(1)}" r="${(r * 0.40).toFixed(1)}" fill="${fillHigh}"/>`;
  out += `<circle cx="${(r * 0.22).toFixed(1)}" cy="${(r * 0.22).toFixed(1)}" r="${(r * 0.16).toFixed(1)}" fill="#C48512"/>`;
  out += `</g>`;
  return out;
}

function mimosaFern(x, y, len, rotDeg, stroke = '#3B5C47', fill = '#6E967B') {
  let out = `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">`;
  out += `<path d="M 0 0 Q 8 ${(-len * 0.5).toFixed(1)} 0 ${(-len).toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="5.5" stroke-linecap="round"/>`;
  for (let i = 1; i <= 7; i++) {
    const t = i / 7.6;
    const py = -len * t;
    const lw = (1 - Math.abs(t - 0.45) * 0.88) * 38;
    out += `<ellipse cx="${(-lw * 0.55).toFixed(1)}" cy="${py.toFixed(1)}" rx="${(lw * 0.55).toFixed(1)}" ry="8.5" fill="${fill}" stroke="${stroke}" stroke-width="2.4" transform="rotate(-24 ${(-lw * 0.55).toFixed(1)} ${py.toFixed(1)})"/>`;
    out += `<ellipse cx="${(lw * 0.55).toFixed(1)}" cy="${py.toFixed(1)}" rx="${(lw * 0.55).toFixed(1)}" ry="8.5" fill="${fill}" stroke="${stroke}" stroke-width="2.4" transform="rotate(24 ${(lw * 0.55).toFixed(1)} ${py.toFixed(1)})"/>`;
  }
  out += `</g>`;
  return out;
}

function peonySvg(cx, cy, r, cOuter, cMid, cInner, cCenter, stroke = '#3A242D') {
  let out = `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)})">`;
  for (let i = 0; i < 8; i++) {
    out += `<ellipse cx="0" cy="${(-r * 0.54).toFixed(1)}" rx="${(r * 0.42).toFixed(1)}" ry="${(r * 0.52).toFixed(1)}" fill="${cOuter}" stroke="${stroke}" stroke-width="4.2" transform="rotate(${(i * 45 + 12).toFixed(1)})"/>`;
  }
  for (let i = 0; i < 7; i++) {
    out += `<ellipse cx="0" cy="${(-r * 0.36).toFixed(1)}" rx="${(r * 0.32).toFixed(1)}" ry="${(r * 0.40).toFixed(1)}" fill="${cMid}" stroke="${stroke}" stroke-width="3.6" transform="rotate(${(i * 51.4 + 28).toFixed(1)})"/>`;
  }
  for (let i = 0; i < 5; i++) {
    out += `<ellipse cx="0" cy="${(-r * 0.20).toFixed(1)}" rx="${(r * 0.22).toFixed(1)}" ry="${(r * 0.26).toFixed(1)}" fill="${cInner}" stroke="${stroke}" stroke-width="3.2" transform="rotate(${(i * 72 + 5).toFixed(1)})"/>`;
  }
  out += `<circle cx="0" cy="0" r="${(r * 0.20).toFixed(1)}" fill="${cCenter}" stroke="${stroke}" stroke-width="3.5"/>`;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI * 2) / 8;
    out += `<circle cx="${(Math.cos(a) * r * 0.12).toFixed(1)}" cy="${(Math.sin(a) * r * 0.12).toFixed(1)}" r="4.5" fill="#FFF3BD"/>`;
  }
  out += `</g>`;
  return out;
}

function tulipBloom(cx, cy, scale, rotDeg, cBack, cFront, cHigh, stroke = '#3A242D') {
  return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${scale})">
    <path d="M 0 58 C -56 58, -72 6, -54 -56 C -26 -36, -12 -18, 0 4 C 12 -18, 26 -36, 54 -56 C 72 6, 56 58, 0 58 Z" fill="${cBack}" stroke="${stroke}" stroke-width="5.2" stroke-linejoin="round"/>
    <path d="M 0 58 C -36 54, -42 -22, 0 -72 C 42 -22, 36 54, 0 58 Z" fill="${cFront}" stroke="${stroke}" stroke-width="5.2" stroke-linejoin="round"/>
    <path d="M -8 32 C -20 4, -18 -26, -2 -48 C 4 -24, 4 6, -8 32 Z" fill="${cHigh}" opacity="0.65"/>
  </g>`;
}

function lavenderSprig(x, y, len, rotDeg, cMain = '#8E74AD', cLight = '#C2B0DB', cStem = '#4E6B56', ink = '#3A242D') {
  let out = `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">`;
  out += `<path d="M 0 0 Q 10 ${(-len * 0.5).toFixed(1)} 0 ${(-len).toFixed(1)}" fill="none" stroke="${cStem}" stroke-width="5.5" stroke-linecap="round"/>`;
  for (let i = 0; i < 6; i++) {
    const py = -len * (0.42 + i * 0.1);
    const rx = 15 - i * 1.1;
    out += `<ellipse cx="-15" cy="${py.toFixed(1)}" rx="${rx.toFixed(1)}" ry="10.5" fill="${cMain}" stroke="${ink}" stroke-width="2.8" transform="rotate(-32 -15 ${py.toFixed(1)})"/>`;
    out += `<ellipse cx="15" cy="${(py - 8).toFixed(1)}" rx="${rx.toFixed(1)}" ry="10.5" fill="${cLight}" stroke="${ink}" stroke-width="2.8" transform="rotate(32 15 ${(py - 8).toFixed(1)})"/>`;
  }
  out += `<ellipse cx="0" cy="${(-len - 10).toFixed(1)}" rx="10.5" ry="16" fill="${cMain}" stroke="${ink}" stroke-width="2.8"/>`;
  out += `</g>`;
  return out;
}

function eucalyptusBranch(x, y, len, rotDeg, ink = '#3A242D') {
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

function sparkSvg(cx, cy, r, fill, stroke = '#3A242D', sw = 3.2) {
  const ir = r * 0.25;
  return `<path d="M ${cx} ${cy - r} Q ${cx} ${cy - ir} ${cx + r} ${cy} Q ${cx} ${cy + ir} ${cx} ${cy + r} Q ${cx} ${cy + ir} ${cx - r} ${cy} Q ${cx} ${cy - ir} ${cx} ${cy - r} Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
}

// ============================================================================
// S66: Artisanal Ceramic Vase with Blooming Mimosa & Eucalyptus (Mode 1)
// ============================================================================
function buildS66() {
  const defs = `
    <linearGradient id="s66_cream" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="55%" stop-color="#F2E7D5"/>
      <stop offset="100%" stop-color="#D9C7AE"/>
    </linearGradient>
    <linearGradient id="s66_terra" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#E38E72"/>
      <stop offset="55%" stop-color="#C96B4E"/>
      <stop offset="100%" stop-color="#9A4932"/>
    </linearGradient>`;

  const ink = '#3B251B';

  let puffs = '';
  const coords = [
    // Left sweeping mimosa branch
    [1220, 620, 44], [1165, 535, 48], [1110, 455, 42], [1180, 420, 38], [1255, 495, 42], [1285, 575, 38],
    // Center tall mimosa plumes
    [1445, 395, 48], [1515, 325, 52], [1585, 395, 46], [1485, 490, 44], [1565, 515, 42], [1415, 575, 40],
    // Right arching mimosa cluster
    [1740, 465, 46], [1815, 525, 48], [1855, 610, 42], [1765, 595, 40], [1695, 555, 38],
    // Lower rim accent blossoms
    [1355, 765, 38], [1465, 735, 42], [1575, 755, 40], [1665, 785, 36],
  ];
  for (const [cx, cy, r] of coords) {
    puffs += mimosaPuff(cx, cy, r, '#F4C83D', '#FCE588', ink);
  }

  const body = `
  <g id="ceramic_vase_mimosa_hero">
    <!-- Botanical Stems & Eucalyptus Foliage Behind Vase Rim -->
    <g id="vase_foliage">
      <path d="M 1455 920 C 1395 720, 1275 560, 1135 435" fill="none" stroke="#3F614B" stroke-width="11" stroke-linecap="round"/>
      <path d="M 1500 920 C 1495 690, 1505 495, 1515 320" fill="none" stroke="#3F614B" stroke-width="12" stroke-linecap="round"/>
      <path d="M 1545 920 C 1625 735, 1735 595, 1845 505" fill="none" stroke="#3F614B" stroke-width="11" stroke-linecap="round"/>
      ${eucalyptusBranch(1385, 890, 520, -48, ink)}
      ${eucalyptusBranch(1615, 890, 520, 48, ink)}
      ${eucalyptusBranch(1455, 860, 560, -18, ink)}
      ${eucalyptusBranch(1545, 860, 560, 18, ink)}
      ${mimosaFern(1335, 825, 330, -64)}
      ${mimosaFern(1665, 825, 330, 64)}
      ${mimosaFern(1425, 755, 350, -28)}
      ${mimosaFern(1585, 755, 350, 28)}
    </g>

    <!-- Golden Mimosa Blossom Clusters -->
    <g id="mimosa_clusters">
      ${puffs}
    </g>

    <!-- Artisanal Two-Tone Ceramic Amphora Vase -->
    <g id="ceramic_vase_body">
      <!-- Twin Curved Ceramic Handles -->
      <path d="M 1345 1035 C 1155 1015, 1135 1285, 1245 1385" fill="none" stroke="${ink}" stroke-width="46" stroke-linecap="round"/>
      <path d="M 1345 1035 C 1155 1015, 1135 1285, 1245 1385" fill="none" stroke="url(#s66_terra)" stroke-width="26" stroke-linecap="round"/>
      <path d="M 1655 1035 C 1845 1015, 1865 1285, 1755 1385" fill="none" stroke="${ink}" stroke-width="46" stroke-linecap="round"/>
      <path d="M 1655 1035 C 1845 1015, 1865 1285, 1755 1385" fill="none" stroke="url(#s66_terra)" stroke-width="26" stroke-linecap="round"/>

      <!-- Main Vase Silhouette (Upper Cream Glaze) -->
      <path d="M 1335 885 L 1665 885 C 1650 995, 1665 1065, 1735 1165 C 1815 1280, 1825 1485, 1735 1675 C 1695 1755, 1655 1805, 1645 1825 L 1355 1825 C 1345 1805, 1305 1755, 1265 1675 C 1175 1485, 1185 1280, 1265 1165 C 1335 1065, 1350 995, 1335 885 Z" fill="url(#s66_cream)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>

      <!-- Lower Terracotta Dipped Base Band -->
      <path d="M 1218 1485 C 1385 1535, 1615 1535, 1782 1485 C 1775 1555, 1758 1625, 1735 1675 C 1695 1755, 1655 1805, 1645 1825 L 1355 1825 C 1345 1805, 1305 1755, 1265 1675 C 1242 1625, 1225 1555, 1218 1485 Z" fill="url(#s66_terra)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>

      <!-- Decorative Fluted Ceramic Contour Lines -->
      <path d="M 1405 1065 C 1365 1245, 1365 1465, 1415 1775 M 1500 1055 L 1500 1775 M 1595 1065 C 1635 1245, 1635 1465, 1585 1775" fill="none" stroke="#A68C72" stroke-width="5.5" stroke-linecap="round" opacity="0.55"/>

      <!-- Flared Vase Lip Rim -->
      <ellipse cx="1500" cy="885" rx="185" ry="38" fill="url(#s66_cream)" stroke="${ink}" stroke-width="9"/>
      <ellipse cx="1500" cy="885" rx="145" ry="20" fill="#52382B" stroke="${ink}" stroke-width="5"/>
      <!-- Foot Base Ring -->
      <rect x="1335" y="1805" width="330" height="36" rx="16" fill="#9A4932" stroke="${ink}" stroke-width="9"/>
    </g>

    ${sparkSvg(1065, 365, 36, '#F4C83D', ink, 3.5)}
    ${sparkSvg(1945, 455, 34, '#E38E72', ink, 3.5)}
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S67: Vintage Brass Botanical Hand-Mirror with Lavender & Roses (Mode 1)
// ============================================================================
function buildS67() {
  const defs = `
    <linearGradient id="s67_brass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAE088"/>
      <stop offset="48%" stop-color="#D6A136"/>
      <stop offset="100%" stop-color="#9A6B16"/>
    </linearGradient>
    <linearGradient id="s67_glass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF9FA"/>
      <stop offset="45%" stop-color="#E6EEF5"/>
      <stop offset="100%" stop-color="#CBD8E6"/>
    </linearGradient>`;

  const ink = '#36222E';

  // Beaded filigree pearls around oval mirror rim
  let pearls = '';
  for (let i = 0; i < 28; i++) {
    const a = (i * Math.PI * 2) / 28;
    const px = 1500 + Math.cos(a) * 388;
    const py = 745 + Math.sin(a) * 462;
    pearls += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="15" fill="#FBE596" stroke="${ink}" stroke-width="4"/>`;
  }

  const body = `
  <g id="vintage_brass_hand_mirror_hero">
    <!-- Lavender & Olive Foliage Framing Behind Mirror -->
    <g id="mirror_foliage_back">
      ${lavenderSprig(1165, 765, 420, -34, '#8E74AD', '#C4B3DC', '#4D6B55', ink)}
      ${lavenderSprig(1835, 765, 420, 34, '#8E74AD', '#C4B3DC', '#4D6B55', ink)}
      ${lavenderSprig(1235, 1145, 360, -72, '#8E74AD', '#C4B3DC', '#4D6B55', ink)}
      ${lavenderSprig(1765, 1145, 360, 72, '#8E74AD', '#C4B3DC', '#4D6B55', ink)}
      ${leafSvg(1145, 920, 210, 56, -68, '#6B9178', ink, 5.5)}
      ${leafSvg(1855, 920, 210, 56, 68, '#557A62', ink, 5.5)}
      ${leafSvg(1245, 445, 190, 48, -32, '#7EA68B', ink, 5)}
      ${leafSvg(1755, 445, 190, 48, 32, '#7EA68B', ink, 5)}
    </g>

    <!-- Ornate Vintage Brass Hand-Mirror -->
    <g id="brass_hand_mirror">
      <!-- Top Baroque Crest Ornament -->
      <path d="M 1500 175 C 1545 215, 1595 235, 1635 285 L 1365 285 C 1405 235, 1455 215, 1500 175 Z" fill="url(#s67_brass)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <circle cx="1500" cy="215" r="24" fill="#E38A8A" stroke="${ink}" stroke-width="6"/>

      <!-- Sculpted Turned Brass Handle -->
      <path d="M 1435 1215 L 1565 1215 C 1555 1315, 1538 1395, 1552 1535 C 1562 1635, 1572 1715, 1552 1785 C 1538 1825, 1462 1825, 1448 1785 C 1428 1715, 1438 1635, 1448 1535 C 1462 1395, 1445 1315, 1435 1215 Z" fill="url(#s67_brass)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <!-- Decorative collars on handle -->
      <rect x="1420" y="1245" width="160" height="44" rx="18" fill="url(#s67_brass)" stroke="${ink}" stroke-width="8"/>
      <rect x="1432" y="1475" width="136" height="36" rx="16" fill="url(#s67_brass)" stroke="${ink}" stroke-width="8"/>
      <!-- Bottom finial loop -->
      <circle cx="1500" cy="1835" r="42" fill="none" stroke="${ink}" stroke-width="26"/>
      <circle cx="1500" cy="1835" r="42" fill="none" stroke="#E5B642" stroke-width="12"/>

      <!-- Outer Brass Oval Frame -->
      <ellipse cx="1500" cy="745" rx="415" ry="492" fill="url(#s67_brass)" stroke="${ink}" stroke-width="11"/>
      ${pearls}
      <!-- Inner Reflective Glass Mirror Surface -->
      <ellipse cx="1500" cy="745" rx="332" ry="405" fill="url(#s67_glass)" stroke="${ink}" stroke-width="9"/>
      <!-- Diagonal Mirror Specular Reflections -->
      <path d="M 1315 445 L 1435 375 L 1225 895 L 1185 775 Z" fill="#FFFFFF" opacity="0.72"/>
      <path d="M 1495 365 L 1545 355 L 1275 1015 L 1235 965 Z" fill="#FFFFFF" opacity="0.52"/>
      <!-- Subtle etched inner oval line on glass -->
      <ellipse cx="1500" cy="745" rx="298" ry="370" fill="none" stroke="#9BB0C4" stroke-width="4" stroke-dasharray="16 12"/>
    </g>

    <!-- Wild Coral-Blush Roses & Twining Leaves Wrapping Lower Frame & Handle -->
    <g id="mirror_roses_front">
      ${leafSvg(1345, 1185, 145, 42, -52, '#5E856B', ink, 5)}
      ${leafSvg(1655, 1185, 145, 42, 52, '#5E856B', ink, 5)}
      ${peonySvg(1245, 1085, 118, '#D9727B', '#F0A2A9', '#FAD6D9', '#F2C649', ink)}
      ${peonySvg(1755, 1085, 108, '#9B82BA', '#C2B0DC', '#E6DCF5', '#F2C649', ink)}
      ${peonySvg(1500, 1235, 128, '#E07E74', '#F4AEA6', '#FCDAD5', '#F2C649', ink)}
      ${mimosaPuff(1365, 1185, 32, '#F4C83D', '#FCE588', ink)}
      ${mimosaPuff(1635, 1185, 32, '#F4C83D', '#FCE588', ink)}
    </g>

    ${sparkSvg(1065, 415, 36, '#F4C83D', ink, 3.5)}
    ${sparkSvg(1935, 435, 34, '#E07E74', ink, 3.5)}
    ${sparkSvg(1665, 625, 28, '#FFFFFF', ink, 3)}
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S68: Luxury Open Gift Box Overflowing with Peonies & Satin Ribbon (Mode 1)
// ============================================================================
function buildS68() {
  const defs = `
    <linearGradient id="s68_box" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF9F4"/>
      <stop offset="100%" stop-color="#EADAD0"/>
    </linearGradient>
    <linearGradient id="s68_lid" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F6D0CC"/>
      <stop offset="100%" stop-color="#DF9E98"/>
    </linearGradient>
    <linearGradient id="s68_gold_rib" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F8DA7A"/>
      <stop offset="50%" stop-color="#D9A336"/>
      <stop offset="100%" stop-color="#A67418"/>
    </linearGradient>`;

  const ink = '#3A2329';

  const body = `
  <g id="open_gift_box_peonies_hero">
    <!-- Angled Open Gift Box Lid Tilted Behind Box -->
    <g id="open_box_lid" transform="translate(1825, 1395) rotate(18)">
      <rect x="-155" y="-335" width="310" height="670" rx="28" fill="url(#s68_lid)" stroke="${ink}" stroke-width="10"/>
      <rect x="-155" y="-38" width="310" height="76" fill="url(#s68_gold_rib)" stroke="${ink}" stroke-width="8"/>
    </g>

    <!-- Inner Box Cavity Shadow -->
    <rect x="975" y="975" width="960" height="195" rx="22" fill="#8C535A" stroke="${ink}" stroke-width="9"/>

    <!-- Lush Overflowing Foliage, Peonies & Tulips Bursting Out of Box -->
    <g id="overflowing_flowers">
      ${eucalyptusBranch(1145, 995, 480, -48, ink)}
      ${eucalyptusBranch(1765, 995, 480, 48, ink)}
      ${eucalyptusBranch(1355, 945, 510, -18, ink)}
      ${eucalyptusBranch(1565, 945, 510, 18, ink)}
      ${leafSvg(1065, 1020, 260, 62, -55, '#587F66', ink, 5.5)}
      ${leafSvg(1845, 1020, 260, 62, 55, '#587F66', ink, 5.5)}
      <!-- Tulip Stems Connecting Cleanly into Bouquet -->
      <path d="M 1225 565 L 1325 785 M 1455 475 L 1455 785 M 1685 565 L 1585 785" fill="none" stroke="#466E54" stroke-width="14" stroke-linecap="round"/>

      <!-- Upper Tulip Arc -->
      ${tulipBloom(1215, 525, 1.55, -24, '#C45245', '#EB8476', '#FBD0C7', ink)}
      ${tulipBloom(1455, 445, 1.65, 0, '#C46072', '#EC96A6', '#FCE0E5', ink)}
      ${tulipBloom(1695, 525, 1.55, 24, '#C45245', '#EB8476', '#FBD0C7', ink)}

      <!-- Big Multi-Layered Peonies Overflowing Rim -->
      ${peonySvg(1145, 815, 165, '#E27D78', '#F2A8A3', '#FAD6D2', '#F2C144', ink)}
      ${peonySvg(1765, 815, 165, '#DF8B7D', '#F4B8AD', '#FCE0DA', '#F2C144', ink)}
      ${peonySvg(1345, 735, 175, '#D46672', '#EE96A0', '#FAD0D5', '#F2C144', ink)}
      ${peonySvg(1575, 755, 175, '#E89280', '#F5BCAD', '#FCE0D8', '#F2C144', ink)}
      ${peonySvg(1455, 925, 168, '#CF5F64', '#EB9396', '#FAD0D2', '#F4C83D', ink)}

      <!-- Golden Mimosa Accent Puffs -->
      ${mimosaPuff(1015, 675, 36, '#F4C83D', '#FCE588', ink)}
      ${mimosaPuff(1895, 675, 36, '#F4C83D', '#FCE588', ink)}
      ${mimosaPuff(1315, 525, 32, '#F4C83D', '#FCE588', ink)}
      ${mimosaPuff(1605, 525, 32, '#F4C83D', '#FCE588', ink)}
    </g>

    <!-- Front Luxury Blush-Cream Boutique Gift Box Body -->
    <g id="gift_box_front">
      <rect x="975" y="1025" width="960" height="795" rx="34" fill="url(#s68_box)" stroke="${ink}" stroke-width="11"/>
      <!-- Top Decorative Box Collar Rim -->
      <rect x="955" y="1005" width="1000" height="76" rx="22" fill="url(#s68_lid)" stroke="${ink}" stroke-width="10"/>
      <!-- Vertical & Horizontal Champagne-Gold Satin Ribbon Bands -->
      <rect x="1395" y="1005" width="120" height="815" fill="url(#s68_gold_rib)" stroke="${ink}" stroke-width="9"/>
      <rect x="975" y="1375" width="960" height="108" fill="url(#s68_gold_rib)" stroke="${ink}" stroke-width="9"/>
      <!-- Flowing Gold Satin Bow on Front Center -->
      <g transform="translate(1455, 1428)">
        <path d="M -18 22 C -75 135, -135 235, -175 335 L -98 298 L -62 355 C -38 235, -12 135, 0 28 Z" fill="url(#s68_gold_rib)" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
        <path d="M 18 22 C 75 135, 135 235, 175 335 L 98 298 L 62 355 C 38 235, 12 135, 0 28 Z" fill="url(#s68_gold_rib)" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
        <path d="M -16 -8 C -155 -135, -295 -48, -268 48 C -242 132, -118 96, -16 20 Z" fill="url(#s68_gold_rib)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
        <path d="M 16 -8 C 155 -135, 295 -48, 268 48 C 242 132, 118 96, 16 20 Z" fill="url(#s68_gold_rib)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
        <rect x="-46" y="-42" width="92" height="84" rx="28" fill="url(#s68_gold_rib)" stroke="${ink}" stroke-width="9"/>
      </g>
    </g>

    ${sparkSvg(915, 515, 36, '#F4C83D', ink, 3.5)}
    ${sparkSvg(2015, 575, 34, '#E27D78', ink, 3.5)}
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S69: Vintage Botanical Porcelain Teapot & Floral Teacup on Tray (Mode 1)
// ============================================================================
function buildS69() {
  const defs = `
    <linearGradient id="s69_porcelain" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFFDF9"/>
      <stop offset="60%" stop-color="#F6EDE2"/>
      <stop offset="100%" stop-color="#E2D2C0"/>
    </linearGradient>
    <linearGradient id="s69_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F8DC82"/>
      <stop offset="50%" stop-color="#D49E34"/>
      <stop offset="100%" stop-color="#9E6E16"/>
    </linearGradient>
    <linearGradient id="s69_blush" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7D5D0"/>
      <stop offset="100%" stop-color="#E0A59E"/>
    </linearGradient>`;

  const ink = '#3A2329';

  const body = `
  <g id="vintage_porcelain_teapot_teacup_hero">
    <!-- Scalloped Oval Porcelain Serving Tray -->
    <g id="serving_tray">
      <ellipse cx="1515" cy="1645" rx="795" ry="155" fill="url(#s69_gold)" stroke="${ink}" stroke-width="11"/>
      <ellipse cx="1515" cy="1625" rx="735" ry="118" fill="url(#s69_blush)" stroke="${ink}" stroke-width="8"/>
      <ellipse cx="1515" cy="1625" rx="645" ry="82" fill="none" stroke="#FFF8F2" stroke-width="5" stroke-dasharray="16 12"/>
    </g>

    <!-- Delicate Golden Rising Steam Curls -->
    <g id="steam_curls">
      <path d="M 1835 965 C 1805 885, 1875 835, 1845 755" fill="none" stroke="#D49E34" stroke-width="10" stroke-linecap="round"/>
      <path d="M 1925 945 C 1895 865, 1965 815, 1935 735" fill="none" stroke="#D49E34" stroke-width="10" stroke-linecap="round"/>
      <path d="M 1595 795 C 1575 725, 1625 685, 1605 625" fill="none" stroke="#D49E34" stroke-width="9" stroke-linecap="round"/>
    </g>

    <!-- Vintage Botanical Porcelain Teapot (Left-Center) -->
    <g id="porcelain_teapot">
      <!-- Ornate Scrolled Handle (Left) -->
      <path d="M 1045 965 C 805 915, 765 1295, 1025 1375" fill="none" stroke="${ink}" stroke-width="64" stroke-linecap="round"/>
      <path d="M 1045 965 C 805 915, 765 1295, 1025 1375" fill="none" stroke="url(#s69_porcelain)" stroke-width="42" stroke-linecap="round"/>
      <path d="M 1035 965 C 825 925, 795 1275, 1025 1365" fill="none" stroke="#D49E34" stroke-width="9" stroke-linecap="round"/>

      <!-- Graceful S-Curved Spout (Right) -->
      <path d="M 1525 1335 C 1655 1285, 1665 1035, 1745 915 L 1665 875 C 1585 965, 1565 1135, 1485 1175 Z" fill="url(#s69_porcelain)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <ellipse cx="1705" cy="895" rx="48" ry="22" fill="url(#s69_gold)" stroke="${ink}" stroke-width="7" transform="rotate(26 1705 895)"/>

      <!-- Teapot Foot Pedestal -->
      <path d="M 1145 1515 L 1465 1515 L 1495 1595 L 1115 1595 Z" fill="url(#s69_gold)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>

      <!-- Round Sculpted Porcelain Teapot Belly -->
      <ellipse cx="1305" cy="1225" rx="345" ry="325" fill="url(#s69_porcelain)" stroke="${ink}" stroke-width="11"/>
      <!-- Gold Decorative Belly Trim Bands -->
      <path d="M 1015 1045 Q 1305 1105 1595 1045" fill="none" stroke="#D49E34" stroke-width="11" stroke-linecap="round"/>
      <path d="M 1015 1415 Q 1305 1475 1595 1415" fill="none" stroke="#D49E34" stroke-width="11" stroke-linecap="round"/>

      <!-- Hand-Painted Botanical Rose Wreath Motif on Teapot Belly -->
      ${leafSvg(1205, 1265, 135, 38, -58, '#6B9178', ink, 5)}
      ${leafSvg(1405, 1265, 135, 38, 58, '#6B9178', ink, 5)}
      ${leafSvg(1235, 1185, 115, 32, -28, '#85AB91', ink, 4.5)}
      ${leafSvg(1375, 1185, 115, 32, 28, '#85AB91', ink, 4.5)}
      ${peonySvg(1305, 1245, 115, '#D9727B', '#F0A4AC', '#FAD7DA', '#F2C649', ink)}
      ${mimosaPuff(1165, 1215, 28, '#F4C83D', '#FCE588', ink)}
      ${mimosaPuff(1445, 1215, 28, '#F4C83D', '#FCE588', ink)}

      <!-- Domed Teapot Lid & Golden Finial Knob -->
      <path d="M 1115 925 C 1135 765, 1475 765, 1495 925 Z" fill="url(#s69_blush)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <ellipse cx="1305" cy="925" rx="205" ry="34" fill="url(#s69_gold)" stroke="${ink}" stroke-width="9"/>
      <circle cx="1305" cy="765" r="46" fill="url(#s69_gold)" stroke="${ink}" stroke-width="9"/>
      <circle cx="1290" cy="750" r="14" fill="#FFF4C2"/>
    </g>

    <!-- Matching Floral Porcelain Teacup & Saucer (Right) -->
    <g id="matching_floral_teacup" transform="translate(1885, 1365)">
      <!-- Curved Gold Handle -->
      <path d="M 175 -115 C 288 -125, 298 35, 172 72" fill="none" stroke="${ink}" stroke-width="34" stroke-linecap="round"/>
      <path d="M 175 -115 C 288 -125, 298 35, 172 72" fill="none" stroke="url(#s69_gold)" stroke-width="18" stroke-linecap="round"/>
      <!-- Cup Body -->
      <path d="M -205 -155 L 205 -155 C 195 75, 122 165, 0 165 C -122 165, -195 75, -205 -155 Z" fill="url(#s69_porcelain)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <!-- Gold Rim & Warm Tea Surface -->
      <ellipse cx="0" cy="-155" rx="205" ry="38" fill="url(#s69_gold)" stroke="${ink}" stroke-width="9"/>
      <ellipse cx="0" cy="-155" rx="175" ry="22" fill="#B86B4B" stroke="${ink}" stroke-width="5"/>
      <!-- Matching Rose Motif on Cup -->
      ${leafSvg(-42, 32, 95, 28, -48, '#6B9178', ink, 4.5)}
      ${leafSvg(42, 32, 95, 28, 48, '#6B9178', ink, 4.5)}
      ${peonySvg(0, -5, 68, '#D9727B', '#F0A4AC', '#FAD7DA', '#F2C649', ink)}
      <!-- Saucer -->
      <ellipse cx="0" cy="175" rx="255" ry="44" fill="url(#s69_porcelain)" stroke="${ink}" stroke-width="9"/>
      <ellipse cx="0" cy="172" rx="155" ry="18" fill="none" stroke="#D49E34" stroke-width="5"/>
    </g>

    ${sparkSvg(1035, 725, 34, '#F4C83D', ink, 3.5)}
    ${sparkSvg(2085, 895, 32, '#E07E74', ink, 3.5)}
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S70: Open Botanical Envelope Blooming with Spring Wildflowers (Mode 1)
// ============================================================================
function buildS70() {
  const defs = `
    <linearGradient id="s70_env" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="100%" stop-color="#EDE2D2"/>
    </linearGradient>
    <linearGradient id="s70_liner" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#F4CCC6"/>
      <stop offset="100%" stop-color="#DF9E96"/>
    </linearGradient>
    <linearGradient id="s70_seal" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7D877"/>
      <stop offset="50%" stop-color="#D49D30"/>
      <stop offset="100%" stop-color="#9E6D14"/>
    </linearGradient>`;

  const ink = '#3A242D';

  const body = `
  <g id="open_botanical_envelope_hero">
    <!-- Open Envelope Back & Blush-Lined Top Triangular Flap -->
    <g id="envelope_back_flap">
      <path d="M 865 985 L 1500 505 L 2135 985 Z" fill="url(#s70_env)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
      <path d="M 925 985 L 1500 565 L 2075 985 Z" fill="url(#s70_liner)" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>
      <rect x="865" y="985" width="1270" height="815" rx="28" fill="#E3D6C5" stroke="${ink}" stroke-width="10"/>
    </g>

    <!-- Joyful Wildflower Bouquet Blooming Out of Envelope Pocket -->
    <g id="envelope_wildflowers">
      ${eucalyptusBranch(1125, 1085, 560, -42, ink)}
      ${eucalyptusBranch(1875, 1085, 560, 42, ink)}
      ${lavenderSprig(1235, 1035, 580, -24, '#8E74AD', '#C4B3DC', '#4D6B55', ink)}
      ${lavenderSprig(1765, 1035, 580, 24, '#8E74AD', '#C4B3DC', '#4D6B55', ink)}
      ${mimosaFern(1065, 1065, 420, -64)}
      ${mimosaFern(1935, 1065, 420, 64)}
      ${leafSvg(1355, 1020, 320, 68, -14, '#5E856B', ink, 5.5)}
      ${leafSvg(1645, 1020, 320, 68, 14, '#5E856B', ink, 5.5)}

      <!-- Sculpted Coral & Rose Tulips -->
      ${tulipBloom(1315, 535, 1.55, -18, '#C45245', '#EB8476', '#FBD0C7', ink)}
      ${tulipBloom(1500, 435, 1.65, 0, '#C46072', '#EC96A6', '#FCE0E5', ink)}
      ${tulipBloom(1685, 535, 1.55, 18, '#C45245', '#EB8476', '#FBD0C7', ink)}

      <!-- Lush Ranunculus & Peony Blooms -->
      ${peonySvg(1145, 865, 152, '#E27D78', '#F2A8A3', '#FAD6D2', '#F4C83D', ink)}
      ${peonySvg(1855, 865, 152, '#9B82BA', '#C2B0DC', '#E6DCF5', '#F4C83D', ink)}
      ${peonySvg(1345, 795, 165, '#D46672', '#EE96A0', '#FAD0D5', '#F4C83D', ink)}
      ${peonySvg(1655, 795, 165, '#E89280', '#F5BCAD', '#FCE0D8', '#F4C83D', ink)}
      ${peonySvg(1500, 945, 172, '#CF5F64', '#EB9396', '#FAD0D2', '#F4C83D', ink)}

      <!-- Golden Mimosa Puffs -->
      ${mimosaPuff(1015, 735, 38, '#F4C83D', '#FCE588', ink)}
      ${mimosaPuff(1985, 735, 38, '#F4C83D', '#FCE588', ink)}
      ${mimosaPuff(1195, 625, 34, '#F4C83D', '#FCE588', ink)}
      ${mimosaPuff(1805, 625, 34, '#F4C83D', '#FCE588', ink)}
    </g>

    <!-- Front Envelope Pocket Folds & Gold Botanical Wax Seal -->
    <g id="envelope_front_folds">
      <!-- Left & Right Side Triangles -->
      <path d="M 865 985 L 1500 1445 L 865 1800 Z" fill="url(#s70_env)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M 2135 985 L 1500 1445 L 2135 1800 Z" fill="url(#s70_env)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <!-- Bottom Front Flap -->
      <path d="M 865 1800 L 1435 1355 C 1475 1325, 1525 1325, 1565 1355 L 2135 1800 Z" fill="#FAF4EA" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <!-- Fine Gold Stationery Border Accent on Bottom Flap -->
      <path d="M 965 1762 L 1460 1388 C 1485 1368, 1515 1368, 1540 1388 L 2035 1762" fill="none" stroke="#CFA044" stroke-width="6" stroke-dasharray="16 12" stroke-linecap="round"/>

      <!-- Embossed Burnished-Gold Wax Seal at Flap Apex -->
      <g transform="translate(1500, 1415)">
        <path d="M 0 -102 C 34 -105, 68 -86, 88 -58 C 108 -30, 112 10, 96 48 C 80 84, 42 106, 4 106 C -38 106, -78 86, -96 50 C -114 14, -108 -30, -86 -62 C -64 -92, -34 -99, 0 -102 Z" fill="url(#s70_seal)" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
        <circle cx="0" cy="2" r="72" fill="none" stroke="#FFF1B8" stroke-width="6"/>
        <path d="M 0 42 C -46 12, -55 -24, -30 -42 C -14 -53, -2 -40, 0 -28 C 2 -40, 14 -53, 30 -42 C 55 -24, 46 12, 0 42 Z" fill="#FFF1B8" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
      </g>
    </g>

    ${sparkSvg(915, 585, 36, '#F4C83D', ink, 3.5)}
    ${sparkSvg(2085, 585, 36, '#E27D78', ink, 3.5)}
  </g>`;

  return wrapSvg(defs, body);
}

const ASSETS = [
  { id: 'S66', file: 'S66_ceramic_vase_mimosa_eucalyptus_hero_vector.svg', build: buildS66, transparent: true },
  { id: 'S67', file: 'S67_vintage_brass_hand_mirror_lavender_roses_hero_vector.svg', build: buildS67, transparent: true },
  { id: 'S68', file: 'S68_luxury_open_gift_box_peonies_ribbon_hero_vector.svg', build: buildS68, transparent: true },
  { id: 'S69', file: 'S69_vintage_botanical_porcelain_teapot_teacup_hero_vector.svg', build: buildS69, transparent: true },
  { id: 'S70', file: 'S70_open_botanical_envelope_wildflowers_hero_vector.svg', build: buildS70, transparent: true },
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
