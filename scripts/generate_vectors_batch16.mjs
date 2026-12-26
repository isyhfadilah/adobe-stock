import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_16');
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
// SHARED BOTANICAL, WINTER & CRAFT HELPERS
// ============================================================================

// Evergreen Spruce Pine Sprig (from 0,0 pointing up)
function pineSprigSvg(x, y, len, rotDeg, cDark = '#1A4434', cMid = '#2E6B51', ink = '#15261F', sw = 4) {
  let out = `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">`;
  out += `<path d="M 0 0 Q 6 ${(-len * 0.5).toFixed(1)} 0 ${(-len).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(sw * 1.9).toFixed(1)}" stroke-linecap="round"/>`;
  out += `<path d="M 0 0 Q 6 ${(-len * 0.5).toFixed(1)} 0 ${(-len).toFixed(1)}" fill="none" stroke="#5D422E" stroke-width="${(sw * 0.9).toFixed(1)}" stroke-linecap="round"/>`;
  const pairs = 11;
  for (let i = 1; i <= pairs; i++) {
    const t = i / (pairs + 0.5);
    const py = -len * t;
    const nLen = (1 - Math.abs(t - 0.42) * 0.72) * (len * 0.25);
    const col = i % 2 === 0 ? cMid : cDark;
    out += `<path d="M 0 ${py.toFixed(1)} Q ${(-nLen * 0.45).toFixed(1)} ${(py - nLen * 0.22).toFixed(1)} ${(-nLen).toFixed(1)} ${(py - nLen * 0.65).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(sw * 1.8).toFixed(1)}" stroke-linecap="round"/>`;
    out += `<path d="M 0 ${py.toFixed(1)} Q ${(-nLen * 0.45).toFixed(1)} ${(py - nLen * 0.22).toFixed(1)} ${(-nLen).toFixed(1)} ${(py - nLen * 0.65).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(sw * 0.95).toFixed(1)}" stroke-linecap="round"/>`;
    out += `<path d="M 0 ${py.toFixed(1)} Q ${(nLen * 0.45).toFixed(1)} ${(py - nLen * 0.22).toFixed(1)} ${(nLen).toFixed(1)} ${(py - nLen * 0.65).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(sw * 1.8).toFixed(1)}" stroke-linecap="round"/>`;
    out += `<path d="M 0 ${py.toFixed(1)} Q ${(nLen * 0.45).toFixed(1)} ${(py - nLen * 0.22).toFixed(1)} ${(nLen).toFixed(1)} ${(py - nLen * 0.65).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(sw * 0.95).toFixed(1)}" stroke-linecap="round"/>`;
  }
  out += `</g>`;
  return out;
}

// Frosted Eucalyptus Sprig with round coin-shaped leaves
function eucalyptusSprigSvg(x, y, len, rotDeg, cFill = 'url(#eucGrad)', cHigh = '#C4DBCE', ink = '#192822', sw = 4) {
  let out = `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">`;
  out += `<path d="M 0 0 Q -8 ${(-len * 0.5).toFixed(1)} 0 ${(-len).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(sw * 1.6).toFixed(1)}" stroke-linecap="round"/>`;
  const pairs = 5;
  for (let i = 1; i <= pairs; i++) {
    const t = i / (pairs + 0.6);
    const py = -len * t;
    const r = (1 - t * 0.45) * (len * 0.135);
    // Left leaf
    out += `<ellipse cx="${(-r * 1.15).toFixed(1)}" cy="${py.toFixed(1)}" rx="${(r * 1.05).toFixed(1)}" ry="${(r * 0.88).toFixed(1)}" fill="${cFill}" stroke="${ink}" stroke-width="${sw}" transform="rotate(-24 ${(-r * 1.15).toFixed(1)} ${py.toFixed(1)})"/>`;
    out += `<path d="M ${(-r * 0.4).toFixed(1)} ${(py + r * 0.15).toFixed(1)} L ${(-r * 1.65).toFixed(1)} ${(py - r * 0.18).toFixed(1)}" fill="none" stroke="${cHigh}" stroke-width="${(sw * 0.55).toFixed(1)}" stroke-linecap="round" opacity="0.7"/>`;
    // Right leaf
    out += `<ellipse cx="${(r * 1.15).toFixed(1)}" cy="${(py - r * 0.32).toFixed(1)}" rx="${(r * 1.05).toFixed(1)}" ry="${(r * 0.88).toFixed(1)}" fill="${cFill}" stroke="${ink}" stroke-width="${sw}" transform="rotate(24 ${(r * 1.15).toFixed(1)} ${(py - r * 0.32).toFixed(1)})"/>`;
    out += `<path d="M ${(r * 0.4).toFixed(1)} ${(py - r * 0.18).toFixed(1)} L ${(r * 1.65).toFixed(1)} ${(py - r * 0.50).toFixed(1)}" fill="none" stroke="${cHigh}" stroke-width="${(sw * 0.55).toFixed(1)}" stroke-linecap="round" opacity="0.7"/>`;
  }
  // Terminal leaf
  const tr = len * 0.08;
  out += `<ellipse cx="0" cy="${(-len - tr * 0.6).toFixed(1)}" rx="${(tr * 0.9).toFixed(1)}" ry="${(tr * 1.1).toFixed(1)}" fill="${cFill}" stroke="${ink}" stroke-width="${sw}"/>`;
  out += `</g>`;
  return out;
}

// Sculpted Layered Cedar Pinecone
function pineconeSvg(cx, cy, scale, rotDeg, ink = '#241812') {
  let out = `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${scale})">`;
  const rows = [
    { y: 54, xs: [0], rx: 22, ry: 28, fill: '#613B24' },
    { y: 30, xs: [-22, 22], rx: 24, ry: 28, fill: '#75482D' },
    { y: 4, xs: [-30, 0, 30], rx: 24, ry: 28, fill: '#885636' },
    { y: -24, xs: [-24, 24], rx: 24, ry: 27, fill: '#996340' },
    { y: -50, xs: [-12, 12], rx: 20, ry: 24, fill: '#A8704A' },
    { y: -70, xs: [0], rx: 17, ry: 22, fill: '#B67E56' },
  ];
  for (const r of rows) {
    for (const x of r.xs) {
      out += `<ellipse cx="${x}" cy="${r.y}" rx="${r.rx}" ry="${r.ry}" fill="${r.fill}" stroke="${ink}" stroke-width="5.5"/>`;
      out += `<path d="M ${x - r.rx * 0.45} ${r.y - r.ry * 0.25} Q ${x} ${r.y - r.ry * 0.68} ${x + r.rx * 0.45} ${r.y - r.ry * 0.25}" fill="none" stroke="#D8A77E" stroke-width="3.5" stroke-linecap="round" opacity="0.65"/>`;
    }
  }
  out += `</g>`;
  return out;
}

// Winter Berry Cluster (3-4 glossy berries on a fine stem)
function berryClusterSvg(cx, cy, r, rotDeg, cFill = '#8B2436', cHigh = '#E58A98', ink = '#1E1618') {
  return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">
    <path d="M 0 ${(r * 2.1).toFixed(1)} L 0 0 M 0 ${(r * 1.1).toFixed(1)} L ${(-r * 1.2).toFixed(1)} ${(r * 0.2).toFixed(1)} M 0 ${(r * 1.1).toFixed(1)} L ${(r * 1.2).toFixed(1)} ${(r * 0.2).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="${(-r * 1.25).toFixed(1)}" cy="${(r * 0.1).toFixed(1)}" r="${r.toFixed(1)}" fill="${cFill}" stroke="${ink}" stroke-width="4.5"/>
    <circle cx="${(-r * 1.5).toFixed(1)}" cy="${(-r * 0.2).toFixed(1)}" r="${(r * 0.28).toFixed(1)}" fill="${cHigh}" opacity="0.85"/>
    <circle cx="${(r * 1.25).toFixed(1)}" cy="${(r * 0.1).toFixed(1)}" r="${r.toFixed(1)}" fill="${cFill}" stroke="${ink}" stroke-width="4.5"/>
    <circle cx="${(r * 1.0).toFixed(1)}" cy="${(-r * 0.2).toFixed(1)}" r="${(r * 0.28).toFixed(1)}" fill="${cHigh}" opacity="0.85"/>
    <circle cx="0" cy="${(-r * 0.65).toFixed(1)}" r="${(r * 1.08).toFixed(1)}" fill="${cFill}" stroke="${ink}" stroke-width="4.5"/>
    <circle cx="${(-r * 0.3).toFixed(1)}" cy="${(-r * 0.98).toFixed(1)}" r="${(r * 0.3).toFixed(1)}" fill="${cHigh}" opacity="0.88"/>
  </g>`;
}

// ============================================================================
// S76: HEIRLOOM FROSTED EUCALYPTUS, PINE & CHAMPAGNE BERRY WINTER WREATH
// ============================================================================
function buildS76() {
  const ink = '#192822';
  const defs = `
    <linearGradient id="eucGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#A8C4B4"/>
      <stop offset="55%" stop-color="#709482"/>
      <stop offset="100%" stop-color="#486959"/>
    </linearGradient>
    <linearGradient id="champagneRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAF0D2"/>
      <stop offset="45%" stop-color="#E4C482"/>
      <stop offset="100%" stop-color="#B89042"/>
    </linearGradient>
    <linearGradient id="champagneDark" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#C8A255"/>
      <stop offset="100%" stop-color="#8F6B28"/>
    </linearGradient>
    <linearGradient id="goldRing" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FCEBB6"/>
      <stop offset="50%" stop-color="#D7A94B"/>
      <stop offset="100%" stop-color="#9A7020"/>
    </linearGradient>`;

  const cx = 1500;
  const cy = 940;
  const R = 595;

  // Build lush circular wreath sprigs wrapping tangentially clockwise around (cx, cy)
  // pineSprigSvg/eucalyptusSprigSvg point UP (-90 deg), so tangent clockwise at aDeg is aDeg + 180!
  let pineRing = '';
  let eucRing = '';
  let accentsRing = '';

  const count = 18;
  for (let i = 0; i < count; i++) {
    const aDeg = i * (360 / count) - 90;
    const rad = (aDeg * Math.PI) / 180;
    const px = cx + Math.cos(rad) * R;
    const py = cy + Math.sin(rad) * R;
    // Wrap tangentially along the hoop with slight organic outward/inward alternation
    pineRing += pineSprigSvg(px, py, 295, aDeg + 180 + (i % 2 === 0 ? 14 : -10), '#1A4434', '#2F6F54', ink, 4.2);
  }
  for (let i = 0; i < 14; i++) {
    const aDeg = i * (360 / 14) - 78;
    const rad = (aDeg * Math.PI) / 180;
    const ex = cx + Math.cos(rad) * (R + 12);
    const ey = cy + Math.sin(rad) * (R + 12);
    eucRing += eucalyptusSprigSvg(ex, ey, 265, aDeg + 182 + (i % 2 === 0 ? -12 : 12), 'url(#eucGrad)', '#D2E6DA', ink, 4.2);
  }

  // Symmetrical Pinecones & Winter Berry Clusters nestled into the foliage
  const coneAngles = [-145, -35, 35, 145];
  for (const deg of coneAngles) {
    const rad = (deg * Math.PI) / 180;
    const x = cx + Math.cos(rad) * (R + 6);
    const y = cy + Math.sin(rad) * (R + 6);
    accentsRing += pineconeSvg(x, y, 1.05, deg + 165, '#231712');
  }
  const berryAngles = [-90, -120, -60, 0, 180, 62, 118];
  for (const deg of berryAngles) {
    const rad = (deg * Math.PI) / 180;
    const x = cx + Math.cos(rad) * (R - 6);
    const y = cy + Math.sin(rad) * (R - 6);
    const isGold = deg === 0 || deg === 180;
    accentsRing += berryClusterSvg(x, y, 22, deg + 180, isGold ? '#D6A442' : '#8A2438', isGold ? '#FFF2BE' : '#EC90A2', ink);
  }

  const body = `
  <g id="heirloom_winter_botanical_wreath">
    <!-- Delicate Double Brass Structural Hoops (gives editorial architecture & crisp center copy-space border) -->
    <g id="structural_brass_hoops">
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${ink}" stroke-width="18"/>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="url(#goldRing)" stroke-width="9"/>
      <circle cx="${cx}" cy="${cy}" r="${R - 42}" fill="none" stroke="${ink}" stroke-width="7.5" opacity="0.8"/>
      <circle cx="${cx}" cy="${cy}" r="${R - 42}" fill="none" stroke="url(#goldRing)" stroke-width="3.5"/>
    </g>

    <!-- Back Spruce Pine Boughs -->
    <g id="spruce_pine_ring">
      ${pineRing}
    </g>

    <!-- Mid Frosted Eucalyptus Foliage -->
    <g id="frosted_eucalyptus_ring">
      ${eucRing}
    </g>

    <!-- Pinecones & Winter Berry Clusters -->
    <g id="pinecones_and_berries">
      ${accentsRing}
    </g>

    <!-- Flowing Champagne Satin Double Bow at Bottom (cx, cy + R) -->
    <g id="champagne_satin_bow" transform="translate(${cx}, ${cy + R + 12})">
      <!-- Left & Right Flowing Ribbon Tails -->
      <path d="M -28 24 C -95 112, -165 182, -212 246 L -142 222 L -112 276 C -72 204, -36 124, -4 34 Z" fill="url(#champagneRibbon)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <path d="M 28 24 C 95 112, 165 182, 212 246 L 142 222 L 112 276 C 72 204, 36 124, 4 34 Z" fill="url(#champagneRibbon)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <!-- Ribbon Tail Fold Highlights -->
      <path d="M -32 54 C -78 122, -124 176, -158 214" fill="none" stroke="#FFF9E6" stroke-width="5.5" stroke-linecap="round" opacity="0.72"/>
      <path d="M 32 54 C 78 122, 124 176, 158 214" fill="none" stroke="#FFF9E6" stroke-width="5.5" stroke-linecap="round" opacity="0.72"/>
      <!-- Inner Shadow Loops -->
      <path d="M -22 -10 C -132 -106, -242 -42, -214 38 C -192 98, -94 74, -22 20 Z" fill="url(#champagneDark)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <path d="M 22 -10 C 132 -106, 242 -42, 214 38 C 192 98, 94 74, 22 20 Z" fill="url(#champagneDark)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <!-- Front Sculpted Satin Loops -->
      <path d="M -18 -8 C -126 -112, -252 -66, -226 12 C -204 72, -102 52, -18 14 Z" fill="url(#champagneRibbon)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
      <path d="M 18 -8 C 126 -112, 252 -66, 226 12 C 204 72, 102 52, 18 14 Z" fill="url(#champagneRibbon)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
      <!-- Crease Lines inside Bow Loops -->
      <path d="M -42 2 C -106 -38, -162 -36, -188 -6" fill="none" stroke="#9A7228" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M 42 2 C 106 -38, 162 -36, 188 -6" fill="none" stroke="#9A7228" stroke-width="5.5" stroke-linecap="round"/>
      <!-- Center Satin Knot -->
      <rect x="-44" y="-34" width="88" height="72" rx="24" fill="url(#champagneRibbon)" stroke="${ink}" stroke-width="9.5"/>
      <path d="M -20 -18 L -20 18 M 20 -18 L 20 18" stroke="#B68B3C" stroke-width="4.5" stroke-linecap="round" opacity="0.65"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S77: SET OF 6 PRECISION GEOMETRIC SNOWFLAKES & CELESTIAL BRASS STARBURSTS
// ============================================================================
function buildS77() {
  const ink = '#131E33';
  const defs = `
    <linearGradient id="indigoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#304E82"/>
      <stop offset="55%" stop-color="#1B3058"/>
      <stop offset="100%" stop-color="#101D38"/>
    </linearGradient>
    <linearGradient id="luminousBlue" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#89B3DF"/>
      <stop offset="55%" stop-color="#4B74A6"/>
      <stop offset="100%" stop-color="#284673"/>
    </linearGradient>
    <linearGradient id="champagneGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF2C2"/>
      <stop offset="45%" stop-color="#E2B95E"/>
      <stop offset="100%" stop-color="#A67A22"/>
    </linearGradient>
    <linearGradient id="frostSilver" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7FAFD"/>
      <stop offset="55%" stop-color="#CBD9E8"/>
      <stop offset="100%" stop-color="#8CA4BF"/>
    </linearGradient>`;

  // ELEMENT 1 (560, 520): 6-Point Architectural Crystal Snowflake
  let e1Arms = '';
  for (let i = 0; i < 6; i++) {
    e1Arms += `<g transform="rotate(${i * 60})">
      <!-- Main crystal spear (polygon so gradient works cleanly at any angle!) -->
      <polygon points="0,-280 18,-225 9,-225 9,-55 -9,-55 -9,-225 -18,-225" fill="url(#luminousBlue)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
      <!-- Outer chevron branches -->
      <path d="M 0 -195 L -62 -245 M 0 -195 L 62 -245" fill="none" stroke="${ink}" stroke-width="16" stroke-linecap="round"/>
      <path d="M 0 -195 L -62 -245 M 0 -195 L 62 -245" fill="none" stroke="#89B3DF" stroke-width="7.5" stroke-linecap="round"/>
      <!-- Mid diamond chevron branches -->
      <path d="M 0 -128 L -78 -182 M 0 -128 L 78 -182" fill="none" stroke="${ink}" stroke-width="17" stroke-linecap="round"/>
      <path d="M 0 -128 L -78 -182 M 0 -128 L 78 -182" fill="none" stroke="#E2B95E" stroke-width="8" stroke-linecap="round"/>
      <!-- Terminal Gold Diamond -->
      <polygon points="0,-298 16,-276 0,-254 -16,-276" fill="url(#champagneGold)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
    </g>`;
  }
  const elem1 = `
  <g id="elem_1_architectural_crystal_snowflake" transform="translate(560, 525)">
    ${e1Arms}
    <polygon points="0,-68 59,-34 59,34 0,68 -59,34 -59,-34" fill="url(#indigoGrad)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
    <polygon points="0,-42 36,-21 36,21 0,42 -36,21 -36,-21" fill="url(#champagneGold)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
    <circle cx="0" cy="0" r="14" fill="#F7FAFD" stroke="${ink}" stroke-width="4.5"/>
  </g>`;

  // ELEMENT 2 (1500, 520): 8-Point Celestial Brass Compass Starburst with Orbital Rings
  let e2Rays = '';
  for (let i = 0; i < 8; i++) {
    const a = i * 45;
    const isMain = i % 2 === 0;
    const rOuter = isMain ? 285 : 210;
    const wBase = isMain ? 36 : 24;
    e2Rays += `<g transform="rotate(${a})">
      <polygon points="0,${-rOuter} ${wBase},0 0,0" fill="${isMain ? 'url(#champagneGold)' : 'url(#luminousBlue)'}" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
      <polygon points="0,${-rOuter} ${-wBase},0 0,0" fill="${isMain ? '#B88928' : '#1B3058'}" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
    </g>`;
  }
  const elem2 = `
  <g id="elem_2_celestial_brass_starburst" transform="translate(1500, 525)">
    <circle cx="0" cy="0" r="228" fill="none" stroke="${ink}" stroke-width="14"/>
    <circle cx="0" cy="0" r="228" fill="none" stroke="#E2B95E" stroke-width="6"/>
    <circle cx="0" cy="0" r="192" fill="none" stroke="#4B74A6" stroke-width="4" stroke-dasharray="10 10"/>
    ${e2Rays}
    <circle cx="0" cy="0" r="46" fill="url(#indigoGrad)" stroke="${ink}" stroke-width="7.5"/>
    <circle cx="0" cy="0" r="22" fill="url(#champagneGold)" stroke="${ink}" stroke-width="5"/>
    <circle cx="-160" cy="-160" r="14" fill="url(#champagneGold)" stroke="${ink}" stroke-width="4.5"/>
    <circle cx="160" cy="-160" r="14" fill="url(#champagneGold)" stroke="${ink}" stroke-width="4.5"/>
    <circle cx="-160" cy="160" r="14" fill="url(#champagneGold)" stroke="${ink}" stroke-width="4.5"/>
    <circle cx="160" cy="160" r="14" fill="url(#champagneGold)" stroke="${ink}" stroke-width="4.5"/>
  </g>`;

  // ELEMENT 3 (2440, 520): Geometric Winter Moon & Constellation Medallion
  const elem3 = `
  <g id="elem_3_winter_moon_constellation" transform="translate(2440, 525)">
    <!-- Outer Midnight Disc & Double Gold Rim -->
    <circle cx="0" cy="0" r="268" fill="url(#indigoGrad)" stroke="${ink}" stroke-width="10"/>
    <circle cx="0" cy="0" r="242" fill="none" stroke="url(#champagneGold)" stroke-width="6"/>
    <circle cx="0" cy="0" r="218" fill="none" stroke="#89B3DF" stroke-width="3" stroke-dasharray="8 10" opacity="0.8"/>
    <!-- Constellation Lines (angled, solid hex color!) -->
    <polyline points="-135,-95 -45,-145 55,-95 135,-125 95,-15 145,75 45,135" fill="none" stroke="#89B3DF" stroke-width="4" opacity="0.8"/>
    <circle cx="-135" cy="-95" r="9" fill="#FFF2C2" stroke="${ink}" stroke-width="3"/>
    <circle cx="-45" cy="-145" r="11" fill="#FFF2C2" stroke="${ink}" stroke-width="3"/>
    <circle cx="55" cy="-95" r="9" fill="#FFF2C2" stroke="${ink}" stroke-width="3"/>
    <circle cx="135" cy="-125" r="12" fill="#FFF2C2" stroke="${ink}" stroke-width="3"/>
    <circle cx="95" cy="-15" r="9" fill="#FFF2C2" stroke="${ink}" stroke-width="3"/>
    <circle cx="145" cy="75" r="10" fill="#FFF2C2" stroke="${ink}" stroke-width="3"/>
    <circle cx="45" cy="135" r="11" fill="#FFF2C2" stroke="${ink}" stroke-width="3"/>
    <!-- Sculpted Champagne Crescent Moon -->
    <path d="M 48 -148 C -72 -148, -162 -56, -162 12 C -162 112, -74 182, 48 164 C -36 142, -76 74, -76 10 C -76 -62, -26 -124, 48 -148 Z" fill="url(#champagneGold)" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
    <!-- Hanging 4-Point Star inside Crescent -->
    <path d="M 42 -36 Q 42 -6 72 0 Q 42 6 42 36 Q 42 6 12 0 Q 42 -6 42 -36 Z" fill="url(#frostSilver)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
  </g>`;

  // ELEMENT 4 (560, 1475): Scandinavian Filigree 6-Point Snow Star
  let e4Petals = '';
  for (let i = 0; i < 6; i++) {
    e4Petals += `<g transform="rotate(${i * 60})">
      <path d="M 0 -54 C -44 -115, -44 -205, 0 -276 C 44 -205, 44 -115, 0 -54 Z" fill="url(#frostSilver)" stroke="${ink}" stroke-width="7.5" stroke-linejoin="round"/>
      <path d="M 0 -86 C -22 -128, -22 -184, 0 -232 C 22 -184, 22 -128, 0 -86 Z" fill="url(#indigoGrad)" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="0" cy="-160" r="11" fill="url(#champagneGold)"/>
      <!-- Secondary gold spoke between petals -->
      <g transform="rotate(30)">
        <polygon points="0,-212 16,-145 0,-78 -16,-145" fill="url(#champagneGold)" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
        <circle cx="0" cy="-238" r="14" fill="url(#luminousBlue)" stroke="${ink}" stroke-width="5.5"/>
      </g>
    </g>`;
  }
  const elem4 = `
  <g id="elem_4_scandinavian_filigree_snow_star" transform="translate(560, 1475)">
    ${e4Petals}
    <circle cx="0" cy="0" r="56" fill="url(#champagneGold)" stroke="${ink}" stroke-width="8"/>
    <circle cx="0" cy="0" r="28" fill="url(#indigoGrad)" stroke="${ink}" stroke-width="5.5"/>
  </g>`;

  // ELEMENT 5 (1500, 1475): Art-Deco Faceted Diamond Bauble Ornament
  const elem5 = `
  <g id="elem_5_art_deco_faceted_bauble" transform="translate(1500, 1485)">
    <!-- Brass Hanging Ring & Cap -->
    <circle cx="0" cy="-262" r="26" fill="none" stroke="${ink}" stroke-width="14"/>
    <circle cx="0" cy="-262" r="26" fill="none" stroke="#E2B95E" stroke-width="6.5"/>
    <path d="M -42 -236 L 42 -236 L 52 -196 L -52 -196 Z" fill="url(#champagneGold)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
    <!-- Faceted Diamond Body -->
    <polygon points="0,-196 178,-22 0,248 -178,-22" fill="url(#indigoGrad)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <!-- Internal Art-Deco Facets -->
    <polygon points="0,-196 92,-22 0,248 -92,-22" fill="url(#luminousBlue)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
    <polygon points="0,-196 42,-22 0,248 -42,-22" fill="url(#indigoGrad)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
    <!-- Horizontal Gold Art-Deco Belt -->
    <polygon points="-178,-22 -92,-54 0,-22 92,-54 178,-22 92,10 0,-22 -92,10" fill="url(#champagneGold)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
    <polygon points="0,-74 42,-22 0,30 -42,-22" fill="url(#champagneGold)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
    <circle cx="0" cy="-22" r="14" fill="#FFFDF5" stroke="${ink}" stroke-width="4.5"/>
    <!-- Bottom Brass Tassel Finial -->
    <polygon points="0,248 20,278 0,304 -20,278" fill="url(#champagneGold)" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
  </g>`;

  // ELEMENT 6 (2440, 1475): Polar Star & Geometric Winter Laurel Crest
  let e6Leaves = '';
  for (let side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const a = 24 + i * 24;
      const rad = ((a + 90) * Math.PI) / 180;
      const lx = side * Math.sin((a * Math.PI) / 180) * 208;
      const ly = Math.cos((a * Math.PI) / 180) * 208;
      e6Leaves += `<g transform="translate(${lx.toFixed(1)},${ly.toFixed(1)}) rotate(${(side * (90 - a - 25)).toFixed(1)})">
        <path d="M 0 0 C -22 -24, -20 -66, 0 -86 C 20 -66, 22 -24, 0 0 Z" fill="${i % 2 === 0 ? 'url(#champagneGold)' : 'url(#luminousBlue)'}" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
      </g>`;
    }
  }
  const elem6 = `
  <g id="elem_6_polar_star_winter_crest" transform="translate(2440, 1485)">
    <!-- Arc stems -->
    <path d="M -38 206 C -172 184, -238 52, -198 -102" fill="none" stroke="${ink}" stroke-width="14" stroke-linecap="round"/>
    <path d="M -38 206 C -172 184, -238 52, -198 -102" fill="none" stroke="#E2B95E" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M 38 206 C 172 184, 238 52, 198 -102" fill="none" stroke="${ink}" stroke-width="14" stroke-linecap="round"/>
    <path d="M 38 206 C 172 184, 238 52, 198 -102" fill="none" stroke="#E2B95E" stroke-width="6.5" stroke-linecap="round"/>
    ${e6Leaves}
    <!-- Central Radiant Polar Star -->
    <path d="M 0 -225 Q 24 -36 142 0 Q 24 36 0 225 Q -24 36 -142 0 Q -24 -36 0 -225 Z" fill="url(#champagneGold)" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
    <path d="M 0 -138 Q 14 -22 86 0 Q 14 22 0 138 Q -14 22 -86 0 Q -14 -22 0 -138 Z" fill="url(#indigoGrad)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
    <circle cx="0" cy="0" r="24" fill="#FFF2C2" stroke="${ink}" stroke-width="5"/>
    <!-- Bottom Knot Ribbon -->
    <circle cx="0" cy="206" r="22" fill="url(#indigoGrad)" stroke="${ink}" stroke-width="7"/>
    <circle cx="0" cy="206" r="9" fill="#FFF2C2"/>
  </g>`;

  const body = `
  <g id="celestial_geometric_snowflakes_6in1_pack">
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
// S78: ARTISANAL KRAFT & LINEN HOLIDAY GIFT BOX WITH PINE SPRIG & WAX SEAL
// ============================================================================
function buildS78() {
  const ink = '#281A13';
  const defs = `
    <linearGradient id="kraftTop" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#EAD2B3"/>
      <stop offset="100%" stop-color="#D2AF84"/>
    </linearGradient>
    <linearGradient id="kraftLeft" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#D8B68C"/>
      <stop offset="100%" stop-color="#BC9467"/>
    </linearGradient>
    <linearGradient id="kraftRight" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#B98F62"/>
      <stop offset="100%" stop-color="#966D45"/>
    </linearGradient>
    <linearGradient id="velvetGreen" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2F7254"/>
      <stop offset="55%" stop-color="#1A4C36"/>
      <stop offset="100%" stop-color="#0E2E20"/>
    </linearGradient>
    <linearGradient id="velvetDark" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#143D2B"/>
      <stop offset="100%" stop-color="#0A2217"/>
    </linearGradient>
    <linearGradient id="waxSeal" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#C94558"/>
      <stop offset="50%" stop-color="#932334"/>
      <stop offset="100%" stop-color="#5E121E"/>
    </linearGradient>
    <linearGradient id="orangeSlice" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F2AA4C"/>
      <stop offset="60%" stop-color="#CE6C24"/>
      <stop offset="100%" stop-color="#994312"/>
    </linearGradient>
    <linearGradient id="cinnamonBark" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#A66238"/>
      <stop offset="55%" stop-color="#7A4020"/>
      <stop offset="100%" stop-color="#542812"/>
    </linearGradient>`;

  // Dried Orange Slice Helper
  let orangeSegments = '';
  for (let i = 0; i < 8; i++) {
    const a1 = (i * 45 + 6) * (Math.PI / 180);
    const a2 = ((i + 1) * 45 - 6) * (Math.PI / 180);
    const rIn = 14;
    const rOut = 74;
    const x1 = Math.cos(a1) * rIn, y1 = Math.sin(a1) * rIn;
    const x2 = Math.cos(a1) * rOut, y2 = Math.sin(a1) * rOut;
    const x3 = Math.cos(a2) * rOut, y3 = Math.sin(a2) * rOut;
    const x4 = Math.cos(a2) * rIn, y4 = Math.sin(a2) * rIn;
    orangeSegments += `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} A ${rOut} ${rOut} 0 0 1 ${x3.toFixed(1)} ${y3.toFixed(1)} L ${x4.toFixed(1)} ${y4.toFixed(1)} Z" fill="url(#orangeSlice)" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
  }

  const body = `
  <g id="artisanal_kraft_holiday_gift_box_hero">
    <!-- Grounding Soft Shadow -->
    <polygon points="1500,1748 920,1475 1500,1230 2080,1475" fill="#281A13" opacity="0.14"/>

    <!-- Isometric Gift Box Lower Base -->
    <g id="kraft_box_body">
      <!-- Left Face -->
      <polygon points="995,900 1500,1135 1500,1690 995,1445" fill="url(#kraftLeft)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
      <!-- Right Face -->
      <polygon points="1500,1135 2005,900 2005,1445 1500,1690" fill="url(#kraftRight)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
      <!-- Subtle Kraft Linen Texture Lines on Faces -->
      <path d="M 1045 1020 L 1450 1208 M 1045 1350 L 1450 1542" stroke="#9C754A" stroke-width="3.5" opacity="0.45"/>
      <path d="M 1550 1208 L 1955 1020 M 1550 1542 L 1955 1350" stroke="#7A5531" stroke-width="3.5" opacity="0.45"/>

      <!-- Velvet Forest Ribbon Bands Wrapping Body -->
      <polygon points="1192,992 1302,1044 1302,1594 1192,1541" fill="url(#velvetGreen)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
      <polygon points="1698,1044 1808,992 1808,1541 1698,1594" fill="url(#velvetDark)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
      <!-- Gold Edge Piping on Ribbon -->
      <line x1="1208" y1="1008" x2="1208" y2="1542" stroke="#E2BC67" stroke-width="4" opacity="0.75"/>
      <line x1="1286" y1="1044" x2="1286" y2="1578" stroke="#E2BC67" stroke-width="4" opacity="0.75"/>
      <line x1="1714" y1="1044" x2="1714" y2="1578" stroke="#E2BC67" stroke-width="4" opacity="0.75"/>
      <line x1="1792" y1="1008" x2="1792" y2="1542" stroke="#E2BC67" stroke-width="4" opacity="0.75"/>
    </g>

    <!-- Slightly Overhanging Kraft Box Lid -->
    <g id="kraft_box_lid">
      <!-- Lid Left Skirt -->
      <polygon points="962,768 1500,1018 1500,1152 962,902" fill="url(#kraftLeft)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
      <!-- Lid Right Skirt -->
      <polygon points="1500,1018 2038,768 2038,902 1500,1152" fill="url(#kraftRight)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
      <!-- Lid Top Face -->
      <polygon points="1500,524 2038,768 1500,1018 962,768" fill="url(#kraftTop)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>

      <!-- Crossing Velvet Ribbons on Lid -->
      <!-- Ribbon 1 (Back-Right to Front-Left) -->
      <polygon points="1712,620 1826,672 1288,920 1174,868" fill="url(#velvetGreen)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
      <polygon points="1174,868 1288,920 1288,1054 1174,1002" fill="url(#velvetGreen)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
      <!-- Ribbon 2 (Back-Left to Front-Right) -->
      <polygon points="1174,672 1288,620 1826,868 1712,920" fill="url(#velvetGreen)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
      <polygon points="1712,920 1826,868 1826,1002 1712,1054" fill="url(#velvetDark)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
    </g>

    <!-- Tucked Botanical Garnish on Top of Lid (Pine Sprigs, Cinnamon, Dried Orange) -->
    <g id="top_botanical_garnish">
      <!-- Pine Sprigs tucked behind bow -->
      ${pineSprigSvg(1475, 765, 360, -68, '#194534', '#2F7255', ink, 4.5)}
      ${pineSprigSvg(1535, 755, 340, 56, '#194534', '#2F7255', ink, 4.5)}
      ${pineSprigSvg(1495, 745, 290, -18, '#194534', '#2F7255', ink, 4.2)}

      <!-- Dried Orange Slice tucked right-back -->
      <g transform="translate(1665, 692) rotate(18) scale(1.05)">
        <circle cx="0" cy="0" r="92" fill="#8C3E14" stroke="${ink}" stroke-width="7.5"/>
        <circle cx="0" cy="0" r="81" fill="#F6E5C6" stroke="${ink}" stroke-width="3.5"/>
        ${orangeSegments}
        <circle cx="0" cy="0" r="12" fill="#F6E5C6"/>
      </g>

      <!-- Twin Cinnamon Sticks tucked left -->
      <g transform="translate(1335, 705) rotate(-36)">
        <rect x="-125" y="-26" width="250" height="44" rx="18" fill="url(#cinnamonBark)" stroke="${ink}" stroke-width="7.5"/>
        <ellipse cx="-112" cy="-4" rx="14" ry="20" fill="#47210E" stroke="${ink}" stroke-width="5"/>
        <path d="M -85 -10 L 95 -10 M -72 6 L 80 6" stroke="#C68454" stroke-width="4" stroke-linecap="round" opacity="0.65"/>
      </g>
    </g>

    <!-- Sculpted Velvet Satin Bow & Burgundy Wax Seal -->
    <g id="velvet_bow_and_wax_seal" transform="translate(1500, 748)">
      <!-- Ribbon Tails draping forward -->
      <path d="M -26 24 C -102 88, -162 146, -225 186 L -158 182 L -132 232 C -78 178, -32 112, 0 36 Z" fill="url(#velvetGreen)" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
      <path d="M 26 24 C 102 88, 162 146, 225 186 L 158 182 L 132 232 C 78 178, 32 112, 0 36 Z" fill="url(#velvetGreen)" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
      <!-- Sculpted Bow Loops -->
      <path d="M -18 -14 C -145 -148, -286 -82, -252 14 C -222 92, -98 62, -18 18 Z" fill="url(#velvetGreen)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
      <path d="M 18 -14 C 145 -148, 286 -82, 252 14 C 222 92, 98 62, 18 18 Z" fill="url(#velvetGreen)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
      <path d="M -45 -4 C -118 -54, -184 -48, -206 -12" fill="none" stroke="#4D9B74" stroke-width="6" stroke-linecap="round" opacity="0.65"/>
      <path d="M 45 -4 C 118 -54, 184 -48, 206 -12" fill="none" stroke="#4D9B74" stroke-width="6" stroke-linecap="round" opacity="0.65"/>
      <!-- Center Knot -->
      <rect x="-46" y="-36" width="92" height="74" rx="26" fill="url(#velvetGreen)" stroke="${ink}" stroke-width="9"/>

      <!-- Stamped Burgundy Wax Seal resting proudly on Bow Center -->
      <g transform="translate(0, 8)">
        <path d="M -62 -16 C -68 -48, -34 -68, 2 -64 C 42 -68, 70 -40, 64 -4 C 70 36, 42 66, 2 62 C -38 68, -68 42, -62 -16 Z" fill="url(#waxSeal)" stroke="${ink}" stroke-width="7.5" stroke-linejoin="round"/>
        <circle cx="0" cy="0" r="44" fill="none" stroke="#E58996" stroke-width="4" opacity="0.7"/>
        <!-- Embossed 8-Point Star inside Wax Seal -->
        <path d="M 0 -28 Q 5 -5 28 0 Q 5 5 0 28 Q -5 5 -28 0 Q -5 -5 0 -28 Z" fill="#F2C882" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>
      </g>
    </g>

    <!-- Blank Hanging Kraft Gift Tag (zero text, ready for buyer copy!) -->
    <g id="blank_kraft_gift_tag" transform="translate(1748, 1085) rotate(14)">
      <!-- Twine loop -->
      <path d="M 0 -86 C -18 -54, -12 -24, 0 -4" fill="none" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>
      <path d="M 0 -86 C -18 -54, -12 -24, 0 -4" fill="none" stroke="#E0C392" stroke-width="4" stroke-linecap="round"/>
      <!-- Tag Body -->
      <path d="M -52 -6 L 0 -46 L 52 -6 L 68 188 L -68 188 Z" fill="url(#kraftTop)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
      <path d="M -42 12 L 0 -24 L 42 12 L 54 170 L -54 170 Z" fill="none" stroke="#B68E60" stroke-width="3.5" stroke-dasharray="10 8"/>
      <!-- Brass Eyelet -->
      <circle cx="0" cy="-6" r="14" fill="#E2B95E" stroke="${ink}" stroke-width="5"/>
      <circle cx="0" cy="-6" r="6" fill="#FFFFFF" stroke="${ink}" stroke-width="3"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S79: HAND-PAINTED NORDIC CERAMIC MUG OF SPICED COCOA, CINNAMON & STAR ANISE
// ============================================================================
function buildS79() {
  const ink = '#261812';
  const defs = `
    <linearGradient id="ceramicCream" x1="0%" y1="0%" x2="100%" y2="8%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="36%" stop-color="#F5EDE0"/>
      <stop offset="78%" stop-color="#E3D3BC"/>
      <stop offset="100%" stop-color="#CEBA9E"/>
    </linearGradient>
    <linearGradient id="terracottaBand" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#D46C4B"/>
      <stop offset="48%" stop-color="#B64E32"/>
      <stop offset="100%" stop-color="#8A351F"/>
    </linearGradient>
    <linearGradient id="cocoaRich" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#6B371F"/>
      <stop offset="55%" stop-color="#472112"/>
      <stop offset="100%" stop-color="#2D130A"/>
    </linearGradient>
    <linearGradient id="woodTrivet" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#B87E4E"/>
      <stop offset="45%" stop-color="#9B6237"/>
      <stop offset="100%" stop-color="#6E4121"/>
    </linearGradient>
    <linearGradient id="marshGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="68%" stop-color="#F6ECE0"/>
      <stop offset="100%" stop-color="#DFC6A6"/>
    </linearGradient>
    <clipPath id="mugBodyClip">
      <path d="M 1058 688 L 1072 1355 C 1076 1515, 1225 1598, 1460 1598 C 1695 1598, 1844 1515, 1848 1355 L 1862 688 Z"/>
    </clipPath>`;

  // Nordic Folk Geometric Pattern across Mug Belly
  let folkMotifs = '';
  for (let i = 0; i < 6; i++) {
    const mx = 1132 + i * 132;
    folkMotifs += `
      <polygon points="${mx},1045 ${mx + 38},1110 ${mx},1175 ${mx - 38},1110" fill="#F5EDE0" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon points="${mx},1075 ${mx + 18},1110 ${mx},1145 ${mx - 18},1110" fill="#2A5C48"/>
      <circle cx="${mx + 66}" cy="1110" r="12" fill="#E6BE65" stroke="${ink}" stroke-width="4"/>`;
  }

  // Star Anise 8-point sculpted pod helper
  let anisePoints = '';
  for (let i = 0; i < 8; i++) {
    anisePoints += `<g transform="rotate(${i * 45})">
      <path d="M 0 0 C -18 -18, -14 -62, 0 -78 C 14 -62, 18 -18, 0 0 Z" fill="#6E351B" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round"/>
      <ellipse cx="0" cy="-38" rx="6" ry="14" fill="#B66B3A"/>
    </g>`;
  }

  const body = `
  <g id="nordic_ceramic_mug_spiced_cocoa_hero">
    <!-- Ground Shadow & Artisanal Wooden Trivet -->
    <g id="wooden_trivet_base">
      <ellipse cx="1475" cy="1680" rx="520" ry="86" fill="#261812" opacity="0.14"/>
      <path d="M 995 1575 L 995 1628 A 475 76 0 0 0 1945 1628 L 1945 1575 Z" fill="#6E4121" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <ellipse cx="1470" cy="1575" rx="475" ry="76" fill="url(#woodTrivet)" stroke="${ink}" stroke-width="10"/>
      <ellipse cx="1470" cy="1575" rx="418" ry="58" fill="none" stroke="#C99262" stroke-width="4.5" opacity="0.65"/>
    </g>

    <!-- Back Winter Pine & Berry Garnishes Flanking Base -->
    <g id="base_winter_garnish">
      ${pineSprigSvg(1085, 1555, 340, -64, '#1B4937', '#32765A', ink, 4.5)}
      ${pineSprigSvg(1855, 1555, 340, 62, '#1B4937', '#32765A', ink, 4.5)}
    </g>

    <!-- Gentle Curling Warm Steam Ribbons -->
    <g id="curling_steam">
      <path d="M 1340 482 C 1308 408, 1388 342, 1345 256 C 1322 212, 1348 175, 1372 152" fill="none" stroke="#D8C8B4" stroke-width="16" stroke-linecap="round" opacity="0.72"/>
      <path d="M 1485 452 C 1445 362, 1545 288, 1495 192 C 1475 152, 1498 118, 1522 98" fill="none" stroke="#E4D6C4" stroke-width="20" stroke-linecap="round" opacity="0.78"/>
      <path d="M 1625 495 C 1595 422, 1665 356, 1625 278" fill="none" stroke="#D8C8B4" stroke-width="14" stroke-linecap="round" opacity="0.68"/>
    </g>

    <!-- Sculpted Ceramic Mug Handle (Right Side) -->
    <g id="ceramic_mug_handle">
      <path d="M 1835 832 C 2048 832, 2068 1285, 1812 1325 L 1812 1232 C 1966 1205, 1954 926, 1835 926 Z" fill="url(#ceramicCream)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
      <path d="M 1862 872 C 1995 882, 2012 1212, 1848 1264" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" opacity="0.65"/>
    </g>

    <!-- Sculpted Stoneware Ceramic Mug Body -->
    <g id="stoneware_mug_body">
      <path d="M 1058 688 L 1072 1355 C 1076 1515, 1225 1598, 1460 1598 C 1695 1598, 1844 1515, 1848 1355 L 1862 688 Z" fill="url(#ceramicCream)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>

      <!-- Clipped Nordic Folk Painted Band -->
      <g clip-path="url(#mugBodyClip)">
        <!-- Deep Pine Trim Bars -->
        <rect x="1030" y="968" width="860" height="32" fill="#2A5C48" stroke="${ink}" stroke-width="6"/>
        <rect x="1030" y="1220" width="860" height="32" fill="#2A5C48" stroke="${ink}" stroke-width="6"/>
        <!-- Terracotta Folk Band -->
        <rect x="1030" y="1000" width="860" height="220" fill="url(#terracottaBand)" stroke="${ink}" stroke-width="6"/>
        ${folkMotifs}
        <!-- Glazed Ceramic Specular Reflection (Top-Left Key Light) -->
        <path d="M 1118 765 L 1126 1395 C 1128 1455, 1152 1505, 1185 1538 L 1235 1538 C 1202 1502, 1184 1452, 1182 1392 L 1174 765 Z" fill="#FFFFFF" opacity="0.34"/>
      </g>

      <!-- Re-stroke Outer Mug Body for Clean Edge -->
      <path d="M 1058 688 L 1072 1355 C 1076 1515, 1225 1598, 1460 1598 C 1695 1598, 1844 1515, 1848 1355 L 1862 688" fill="none" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>

      <!-- Ceramic Rim & Rich Spiced Cocoa Surface -->
      <ellipse cx="1460" cy="688" rx="402" ry="112" fill="url(#ceramicCream)" stroke="${ink}" stroke-width="11"/>
      <ellipse cx="1460" cy="696" rx="362" ry="88" fill="url(#cocoaRich)" stroke="${ink}" stroke-width="7.5"/>

      <!-- Cinnamon Stick Resting Diagonally inside Mug -->
      <g transform="translate(1655, 588) rotate(-52)">
        <rect x="-155" y="-26" width="310" height="52" rx="18" fill="#8C4B26" stroke="${ink}" stroke-width="8"/>
        <ellipse cx="142" cy="0" rx="15" ry="23" fill="#4E2410" stroke="${ink}" stroke-width="5"/>
        <path d="M -115 -10 L 105 -10 M -100 10 L 90 10" stroke="#C98352" stroke-width="4.5" stroke-linecap="round" opacity="0.65"/>
      </g>

      <!-- Toasted Marshmallows Floating on Spiced Cocoa -->
      <g id="toasted_marshmallows">
        <g transform="translate(1315, 658) rotate(-12)">
          <rect x="-66" y="-44" width="132" height="88" rx="28" fill="url(#marshGrad)" stroke="${ink}" stroke-width="7.5"/>
          <ellipse cx="0" cy="-28" rx="54" ry="16" fill="#FFFFFF" stroke="${ink}" stroke-width="4.5"/>
          <ellipse cx="-14" cy="-28" rx="22" ry="7" fill="#D49A62" opacity="0.55"/>
        </g>
        <g transform="translate(1475, 636) rotate(8)">
          <rect x="-68" y="-46" width="136" height="92" rx="28" fill="url(#marshGrad)" stroke="${ink}" stroke-width="7.5"/>
          <ellipse cx="0" cy="-30" rx="56" ry="16" fill="#FFFFFF" stroke="${ink}" stroke-width="4.5"/>
          <ellipse cx="12" cy="-30" rx="24" ry="7" fill="#D49A62" opacity="0.6"/>
        </g>
        <g transform="translate(1392, 708) rotate(4)">
          <rect x="-64" y="-42" width="128" height="84" rx="26" fill="url(#marshGrad)" stroke="${ink}" stroke-width="7.5"/>
          <ellipse cx="0" cy="-26" rx="52" ry="15" fill="#FFFFFF" stroke="${ink}" stroke-width="4.5"/>
        </g>
      </g>

      <!-- Sculpted Star Anise Floating Right -->
      <g transform="translate(1605, 704) scale(0.88)">
        ${anisePoints}
        <circle cx="0" cy="0" r="14" fill="#47200E" stroke="${ink}" stroke-width="4"/>
      </g>

      <!-- Front Ceramic Rim Lip Overlap (so cinnamon & marshmallows sit physically INSIDE the mug!) -->
      <path d="M 1058 688 A 402 112 0 0 0 1862 688" fill="none" stroke="url(#ceramicCream)" stroke-width="22"/>
      <path d="M 1058 688 A 402 112 0 0 0 1862 688" fill="none" stroke="${ink}" stroke-width="11"/>
    </g>

    <!-- Foreground Winter Berry Clusters on Trivet -->
    <g id="foreground_trivet_berries">
      ${berryClusterSvg(1075, 1555, 24, -26, '#8E2538', '#EB90A0', ink)}
      ${berryClusterSvg(1872, 1552, 24, 28, '#8E2538', '#EB90A0', ink)}
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S80: SET OF 6 QUIET-LUXURY INCLUSIVE HOLIDAY GIFTING & DECOR ELEMENTS
// ============================================================================
function buildS80() {
  const ink = '#241D1A';
  const defs = `
    <linearGradient id="amberGlass" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#9A4D1A"/>
      <stop offset="28%" stop-color="#D68338"/>
      <stop offset="56%" stop-color="#B96523"/>
      <stop offset="84%" stop-color="#E69E52"/>
      <stop offset="100%" stop-color="#7B3A11"/>
    </linearGradient>
    <linearGradient id="creamPaper" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="100%" stop-color="#E8DCC6"/>
    </linearGradient>
    <linearGradient id="kraftCard" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#E6C9A2"/>
      <stop offset="100%" stop-color="#C19A6B"/>
    </linearGradient>
    <linearGradient id="goldBrass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAF0BA"/>
      <stop offset="48%" stop-color="#D9A844"/>
      <stop offset="100%" stop-color="#966A1B"/>
    </linearGradient>
    <linearGradient id="sageCeram" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#87AD96"/>
      <stop offset="55%" stop-color="#4D7860"/>
      <stop offset="100%" stop-color="#2B4E3C"/>
    </linearGradient>
    <linearGradient id="burgundyWax" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#C64356"/>
      <stop offset="55%" stop-color="#8A2233"/>
      <stop offset="100%" stop-color="#58121E"/>
    </linearGradient>
    <radialGradient id="flameGlow" cx="50%" cy="62%" r="55%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="45%" stop-color="#FFE27A"/>
      <stop offset="100%" stop-color="#E87A24"/>
    </radialGradient>`;

  // ELEMENT 1 (560, 520): Amber Apothecary Winter Scented Candle
  const elem1 = `
  <g id="elem_1_amber_apothecary_candle" transform="translate(560, 540)">
    <!-- Soft Warm Halo behind flame -->
    <circle cx="0" cy="-182" r="78" fill="#FFE694" opacity="0.34"/>
    <!-- Glowing Candle Flame -->
    <path d="M 0 -248 C 32 -198, 42 -152, 0 -132 C -42 -152, -32 -198, 0 -248 Z" fill="url(#flameGlow)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
    <path d="M 0 -212 C 14 -184, 16 -156, 0 -144 C -16 -156, -14 -184, 0 -212 Z" fill="#FFFDF2"/>
    <!-- Wick -->
    <line x1="0" y1="-132" x2="0" y2="-98" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>
    <!-- Amber Glass Jar -->
    <path d="M -138 -95 L 138 -95 L 148 212 C 148 238, 128 256, 102 256 L -102 256 C -128 256, -148 238, -148 212 Z" fill="url(#amberGlass)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
    <!-- Jar Rim & Soy Wax Top -->
    <ellipse cx="0" cy="-95" rx="138" ry="28" fill="#F6EFE2" stroke="${ink}" stroke-width="8"/>
    <!-- Blank Minimalist Cream Apothecary Label -->
    <rect x="-106" y="-8" width="212" height="172" rx="10" fill="url(#creamPaper)" stroke="${ink}" stroke-width="6.5"/>
    <rect x="-90" y="8" width="180" height="140" rx="4" fill="none" stroke="#C89E4A" stroke-width="3.5"/>
    <!-- Tiny botanical emblem on label (zero text!) -->
    <path d="M 0 112 L 0 44 M 0 92 L -28 72 M 0 92 L 28 72 M 0 68 L -22 50 M 0 68 L 22 50" fill="none" stroke="#36624B" stroke-width="5" stroke-linecap="round"/>
    <!-- Glass Highlight -->
    <path d="M -118 -48 L -124 202" fill="none" stroke="#FFEAD2" stroke-width="10" stroke-linecap="round" opacity="0.55"/>
  </g>`;

  // ELEMENT 2 (1500, 520): Wax-Sealed Linen Envelope with Winter Pine Sprig
  const elem2 = `
  <g id="elem_2_wax_sealed_pine_envelope" transform="translate(1500, 540)">
    <!-- Tucked Pine Sprig behind envelope top-right -->
    ${pineSprigSvg(125, -75, 225, 36, '#1B4937', '#32765A', ink, 4.2)}
    <!-- Envelope Body -->
    <rect x="-245" y="-138" width="490" height="332" rx="18" fill="url(#creamPaper)" stroke="${ink}" stroke-width="9.5"/>
    <!-- Bottom & Side Fold Seams -->
    <path d="M -242 190 L -56 26 M 242 190 L 56 26" fill="none" stroke="#C8B69A" stroke-width="5.5" stroke-linecap="round"/>
    <!-- Top Triangular Flap -->
    <path d="M -242 -134 L 0 62 L 242 -134" fill="#EFE4D2" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
    <!-- Gold Trim Line along Flap -->
    <path d="M -212 -118 L 0 42 L 212 -118" fill="none" stroke="#D5A645" stroke-width="4" stroke-linejoin="round"/>
    <!-- Burgundy Wax Seal at Flap Point -->
    <g transform="translate(0, 56)">
      <path d="M -52 -12 C -58 -42, -28 -58, 2 -54 C 36 -58, 60 -34, 54 -2 C 60 32, 34 56, 2 52 C -32 58, -58 34, -52 -12 Z" fill="url(#burgundyWax)" stroke="${ink}" stroke-width="7"/>
      <circle cx="0" cy="0" r="34" fill="none" stroke="#EA93A0" stroke-width="3.5" opacity="0.72"/>
      <path d="M 0 -22 Q 4 -4 22 0 Q 4 4 0 22 Q -4 4 -22 0 Q -4 -4 0 -22 Z" fill="url(#goldBrass)"/>
    </g>
  </g>`;

  // ELEMENT 3 (2440, 520): Miniature Nordic Ceramic House Lantern
  const elem3 = `
  <g id="elem_3_nordic_ceramic_house_lantern" transform="translate(2440, 540)">
    <!-- Brass Hanging Loop on Chimney -->
    <circle cx="0" cy="-248" r="24" fill="none" stroke="${ink}" stroke-width="12"/>
    <circle cx="0" cy="-248" r="24" fill="none" stroke="#E2B95E" stroke-width="5.5"/>
    <!-- Chimney -->
    <rect x="64" y="-212" width="52" height="106" rx="6" fill="url(#sageCeram)" stroke="${ink}" stroke-width="8"/>
    <!-- House Ceramic Wall -->
    <path d="M -165 -64 L 0 -216 L 165 -64 L 165 242 L -165 242 Z" fill="url(#creamPaper)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
    <!-- Sloped Sage Glazed Roof -->
    <path d="M -204 -46 L 0 -234 L 204 -46 L 176 -16 L 0 -178 L -176 -16 Z" fill="url(#sageCeram)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <!-- Warm Glowing Arched Door & Windows -->
    <path d="M -42 242 L -42 126 A 42 42 0 0 1 42 126 L 42 242 Z" fill="url(#flameGlow)" stroke="${ink}" stroke-width="7.5"/>
    <rect x="-126" y="-8" width="66" height="76" rx="12" fill="url(#flameGlow)" stroke="${ink}" stroke-width="7"/>
    <rect x="60" y="-8" width="66" height="76" rx="12" fill="url(#flameGlow)" stroke="${ink}" stroke-width="7"/>
    <!-- Window Mullions -->
    <path d="M -93 -8 L -93 68 M -126 30 L -60 30 M 93 -8 L 93 68 M 60 30 L 126 30" stroke="${ink}" stroke-width="5"/>
    <!-- Attic Round Star Window -->
    <circle cx="0" cy="-98" r="30" fill="url(#flameGlow)" stroke="${ink}" stroke-width="7"/>
    <!-- Ceramic Base Plinth -->
    <rect x="-185" y="232" width="370" height="30" rx="10" fill="url(#goldBrass)" stroke="${ink}" stroke-width="8"/>
  </g>`;

  // ELEMENT 4 (560, 1475): Artisanal Glass & Brass Holiday Ornament Bauble
  const elem4 = `
  <g id="elem_4_glass_brass_ornament_bauble" transform="translate(560, 1485)">
    <!-- Brass Ring & Scalloped Cap -->
    <circle cx="0" cy="-252" r="24" fill="none" stroke="${ink}" stroke-width="12"/>
    <circle cx="0" cy="-252" r="24" fill="none" stroke="#E2B95E" stroke-width="5.5"/>
    <path d="M -48 -228 L 48 -228 L 58 -176 L -58 -176 Z" fill="url(#goldBrass)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
    <!-- Spherical Sage-Emerald Glass Bauble -->
    <circle cx="0" cy="48" r="228" fill="url(#sageCeram)" stroke="${ink}" stroke-width="10"/>
    <!-- Engraved Gold Equatorial Band & Stars -->
    <path d="M -224 22 C -112 68, 112 68, 224 22" fill="none" stroke="#F6DF98" stroke-width="9" stroke-linecap="round"/>
    <path d="M -224 76 C -112 122, 112 122, 224 76" fill="none" stroke="#F6DF98" stroke-width="9" stroke-linecap="round"/>
    <!-- Gold Botanical Stars across Band -->
    <path d="M 0 38 Q 6 66 32 72 Q 6 78 0 106 Q -6 78 -32 72 Q -6 66 0 38 Z" fill="url(#goldBrass)" stroke="${ink}" stroke-width="4.5"/>
    <circle cx="-116" cy="58" r="14" fill="url(#goldBrass)" stroke="${ink}" stroke-width="4"/>
    <circle cx="116" cy="58" r="14" fill="url(#goldBrass)" stroke="${ink}" stroke-width="4"/>
    <!-- Optical Glass Curved Specular Reflection -->
    <path d="M -146 -84 C -178 -28, -182 42, -158 98" fill="none" stroke="#FFFFFF" stroke-width="16" stroke-linecap="round" opacity="0.48"/>
    <circle cx="-122" cy="-118" r="12" fill="#FFFFFF" opacity="0.62"/>
  </g>`;

  // ELEMENT 5 (1500, 1475): Bundled Pine, Cedar Pinecone & Winter Berry Bouquet
  const elem5 = `
  <g id="elem_5_winter_pine_pinecone_bouquet" transform="translate(1500, 1485)">
    ${pineSprigSvg(-16, 175, 420, -28, '#1A4434', '#2F6F54', ink, 4.5)}
    ${pineSprigSvg(16, 175, 420, 28, '#1A4434', '#2F6F54', ink, 4.5)}
    ${pineSprigSvg(0, 185, 455, 0, '#1A4434', '#2F6F54', ink, 4.8)}
    ${pineconeSvg(-56, -24, 1.15, -18, ink)}
    ${pineconeSvg(68, 8, 1.05, 22, ink)}
    ${berryClusterSvg(8, -108, 22, 0, '#8E2538', '#EB90A0', ink)}
    <!-- Tied Hemp Twine & Brass Bow -->
    <g transform="translate(0, 132)">
      <path d="M -42 -12 C -98 -44, -112 18, -46 20 Z" fill="url(#goldBrass)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M 42 -12 C 98 -44, 112 18, 46 20 Z" fill="url(#goldBrass)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
      <rect x="-46" y="-16" width="92" height="32" rx="12" fill="url(#goldBrass)" stroke="${ink}" stroke-width="7"/>
      <path d="M -20 16 L -58 92 M 20 16 L 58 92" stroke="${ink}" stroke-width="12" stroke-linecap="round"/>
      <path d="M -20 16 L -58 92 M 20 16 L 58 92" stroke="#D9A844" stroke-width="5.5" stroke-linecap="round"/>
    </g>
  </g>`;

  // ELEMENT 6 (2440, 1475): Blank Scalloped Kraft Gift Tag with Velvet Ribbon Loop
  const elem6 = `
  <g id="elem_6_blank_kraft_gift_tag" transform="translate(2440, 1485)">
    <!-- Sweeping Velvet Ribbon Loop at Top -->
    <path d="M 0 -176 C -78 -292, 78 -292, 0 -176" fill="none" stroke="${ink}" stroke-width="20" stroke-linecap="round"/>
    <path d="M 0 -176 C -78 -292, 78 -292, 0 -176" fill="none" stroke="#8A2233" stroke-width="10" stroke-linecap="round"/>
    <!-- Kraft Tag Body with Cut Shoulders -->
    <path d="M -112 -174 L 112 -174 L 178 -98 L 178 242 C 178 258, 164 272, 148 272 L -148 272 C -164 272, -178 258, -178 242 L -178 -98 Z" fill="url(#kraftCard)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
    <!-- Inner Dashed Border (Leaves huge clean copy space for buyer text!) -->
    <path d="M -94 -146 L 94 -146 L 148 -84 L 148 242 L -148 242 L -148 -84 Z" fill="none" stroke="#8A6136" stroke-width="4.5" stroke-dasharray="14 10" stroke-linejoin="round"/>
    <!-- Reinforced Brass Eyelet -->
    <circle cx="0" cy="-118" r="30" fill="url(#goldBrass)" stroke="${ink}" stroke-width="6.5"/>
    <circle cx="0" cy="-118" r="14" fill="#FFFFFF" stroke="${ink}" stroke-width="4.5"/>
    <!-- Subtle Bottom Botanical Flourish (leaving center 60% blank for text) -->
    <path d="M -68 202 Q 0 182 68 202" fill="none" stroke="#36624B" stroke-width="5" stroke-linecap="round"/>
    <circle cx="0" cy="192" r="9" fill="#8A2233" stroke="${ink}" stroke-width="3.5"/>
  </g>`;

  const body = `
  <g id="quiet_luxury_holiday_gifting_6in1_pack">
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
  { id: 'S76', file: 'S76_winter_eucalyptus_pine_champagne_wreath_hero_vector.svg', build: buildS76, transparent: true },
  { id: 'S77', file: 'S77_geometric_snowflakes_celestial_starbursts_set_vector.svg', build: buildS77, transparent: true },
  { id: 'S78', file: 'S78_artisanal_kraft_holiday_gift_box_pine_hero_vector.svg', build: buildS78, transparent: true },
  { id: 'S79', file: 'S79_nordic_ceramic_mug_spiced_cocoa_hero_vector.svg', build: buildS79, transparent: true },
  { id: 'S80', file: 'S80_quiet_luxury_holiday_gifting_decor_set_vector.svg', build: buildS80, transparent: true },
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
