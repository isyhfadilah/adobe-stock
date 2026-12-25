import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_08');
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

// Helper: Egg path centered at (0,0) with half-width rx and half-height ry
function eggPath(rx, ry) {
  return `M 0 ${-ry} C ${(rx * 0.62).toFixed(1)} ${-ry}, ${rx.toFixed(1)} ${(-ry * 0.28).toFixed(1)}, ${rx.toFixed(1)} ${(ry * 0.2).toFixed(1)} C ${rx.toFixed(1)} ${(ry * 0.74).toFixed(1)}, ${(rx * 0.56).toFixed(1)} ${ry}, 0 ${ry} C ${(-rx * 0.56).toFixed(1)} ${ry}, ${(-rx).toFixed(1)} ${(ry * 0.74).toFixed(1)}, ${(-rx).toFixed(1)} ${(ry * 0.2).toFixed(1)} C ${(-rx).toFixed(1)} ${(-ry * 0.28).toFixed(1)}, ${(-rx * 0.62).toFixed(1)} ${-ry}, 0 ${-ry} Z`;
}

// Helper: Daisy / 8-petal flower centered at (cx, cy)
function daisySvg(cx, cy, rPetal, petals, fill, centerFill, stroke = '#2D3A30', sw = 2.5) {
  let out = `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)})">`;
  for (let i = 0; i < petals; i++) {
    const deg = (i * 360) / petals;
    out += `<ellipse cx="0" cy="${(-rPetal * 0.85).toFixed(1)}" rx="${(rPetal * 0.34).toFixed(1)}" ry="${(rPetal * 0.72).toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" transform="rotate(${deg.toFixed(1)})"/>`;
  }
  out += `<circle cx="0" cy="0" r="${(rPetal * 0.42).toFixed(1)}" fill="${centerFill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  out += `</g>`;
  return out;
}

// Helper: Folk tulip centered at (cx, cy), pointing up
function tulipSvg(cx, cy, scale, fill, darkFill, stroke = '#2D3A30') {
  return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) scale(${scale})">
    <path d="M 0 38 C -34 38, -44 6, -34 -34 C -18 -20, -8 -10, 0 2 C 8 -10, 18 -20, 34 -34 C 44 6, 34 38, 0 38 Z" fill="${darkFill}" stroke="${stroke}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M 0 38 C -22 36, -24 -12, 0 -46 C 24 -12, 22 36, 0 38 Z" fill="${fill}" stroke="${stroke}" stroke-width="4" stroke-linejoin="round"/>
  </g>`;
}

// Helper: Leaf shape from (0,0) pointing up of length L and width W
function leafSvg(x, y, len, wid, rotDeg, fill, veinColor = '#263B30', sw = 3) {
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">
    <path d="M 0 0 C ${(-wid).toFixed(1)} ${(-len * 0.3).toFixed(1)}, ${(-wid * 0.85).toFixed(1)} ${(-len * 0.78).toFixed(1)}, 0 ${(-len).toFixed(1)} C ${(wid * 0.85).toFixed(1)} ${(-len * 0.78).toFixed(1)}, ${wid.toFixed(1)} ${(-len * 0.3).toFixed(1)}, 0 0 Z" fill="${fill}" stroke="${veinColor}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M 0 -6 L 0 ${(-len * 0.82).toFixed(1)}" fill="none" stroke="${veinColor}" stroke-width="${(sw * 0.7).toFixed(1)}" stroke-linecap="round"/>
  </g>`;
}

// ============================================================================
// S36: Set of 6 Isolated Scandinavian Folk-Botanical Easter Eggs (Mode 2)
// ============================================================================
function buildS36() {
  const rx = 250;
  const ry = 320;
  const ep = eggPath(rx, ry);

  const defs = `
    <clipPath id="s36_egg_clip"><path d="${ep}"/></clipPath>
    <linearGradient id="s36_shade" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28"/>
      <stop offset="22%" stop-color="#ffffff" stop-opacity="0.06"/>
      <stop offset="72%" stop-color="#22201e" stop-opacity="0.0"/>
      <stop offset="100%" stop-color="#22201e" stop-opacity="0.22"/>
    </linearGradient>
    <radialGradient id="s36_spec" cx="32%" cy="28%" r="45%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="s36_g1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#DF8A71"/>
      <stop offset="100%" stop-color="#B85B43"/>
    </linearGradient>
    <linearGradient id="s36_g2" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#9EB49A"/>
      <stop offset="100%" stop-color="#6A8567"/>
    </linearGradient>
    <linearGradient id="s36_g3" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F5DC93"/>
      <stop offset="100%" stop-color="#D7AE4C"/>
    </linearGradient>
    <linearGradient id="s36_g4" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAF3E8"/>
      <stop offset="100%" stop-color="#E7D8C3"/>
    </linearGradient>
    <linearGradient id="s36_g5" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#C8B9D9"/>
      <stop offset="100%" stop-color="#8F7AA8"/>
    </linearGradient>
    <linearGradient id="s36_g6" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4F6654"/>
      <stop offset="100%" stop-color="#2B3D30"/>
    </linearGradient>`;

  // Egg 1: Terracotta Folk Tulip & Cream Scallops
  const egg1 = `
    <g id="egg_1_terracotta_tulip" transform="translate(550, 520)">
      <path d="${ep}" fill="url(#s36_g1)"/>
      <g clip-path="url(#s36_egg_clip)">
        <rect x="-280" y="-120" width="560" height="240" fill="#F6EFE6"/>
        <path d="M -280 -120 Q -210 -165 -140 -120 Q -70 -165 0 -120 Q 70 -165 140 -120 Q 210 -165 280 -120" fill="none" stroke="#3D4A3A" stroke-width="9"/>
        <path d="M -280 120 Q -210 165 -140 120 Q -70 165 0 120 Q 70 165 140 120 Q 210 165 280 120" fill="none" stroke="#3D4A3A" stroke-width="9"/>
        ${tulipSvg(0, -10, 1.35, '#C9684F', '#9E4731', '#3D4A3A')}
        ${tulipSvg(-145, -10, 0.9, '#E5B852', '#C2902E', '#3D4A3A')}
        ${tulipSvg(145, -10, 0.9, '#E5B852', '#C2902E', '#3D4A3A')}
        ${leafSvg(0, 92, 65, 22, -40, '#6A8567', '#3D4A3A', 4)}
        ${leafSvg(0, 92, 65, 22, 40, '#6A8567', '#3D4A3A', 4)}
        <circle cx="-110" cy="-215" r="14" fill="#F6EFE6"/>
        <circle cx="0" cy="-235" r="18" fill="#F5DC93"/>
        <circle cx="110" cy="-215" r="14" fill="#F6EFE6"/>
        <circle cx="-120" cy="215" r="16" fill="#F5DC93"/>
        <circle cx="0" cy="235" r="20" fill="#F6EFE6"/>
        <circle cx="120" cy="215" r="16" fill="#F5DC93"/>
      </g>
      <path d="${ep}" fill="url(#s36_shade)"/>
      <path d="${ep}" fill="url(#s36_spec)"/>
      <path d="${ep}" fill="none" stroke="#3D4A3A" stroke-width="11"/>
    </g>`;

  // Egg 2: Sage Green Botanical Olive Branch & Gold Dots
  let egg2Leaves = '';
  for (let i = -3; i <= 3; i++) {
    const y = i * 68;
    egg2Leaves += leafSvg(0, y, 74, 24, -48, '#F6EFE6', '#2D3A30', 4);
    egg2Leaves += leafSvg(0, y, 74, 24, 48, '#F6EFE6', '#2D3A30', 4);
  }
  const egg2 = `
    <g id="egg_2_sage_olive_sprig" transform="translate(1500, 520)">
      <path d="${ep}" fill="url(#s36_g2)"/>
      <g clip-path="url(#s36_egg_clip)">
        <path d="M 0 -275 C -12 -100, 12 100, 0 275" fill="none" stroke="#2D3A30" stroke-width="9" stroke-linecap="round"/>
        ${egg2Leaves}
        ${leafSvg(0, -245, 68, 22, 0, '#F5DC93', '#2D3A30', 4)}
        <circle cx="-155" cy="-120" r="16" fill="#F5DC93" stroke="#2D3A30" stroke-width="4"/>
        <circle cx="155" cy="-120" r="16" fill="#F5DC93" stroke="#2D3A30" stroke-width="4"/>
        <circle cx="-175" cy="40" r="20" fill="#DF8A71" stroke="#2D3A30" stroke-width="4"/>
        <circle cx="175" cy="40" r="20" fill="#DF8A71" stroke="#2D3A30" stroke-width="4"/>
        <circle cx="-145" cy="185" r="15" fill="#F5DC93" stroke="#2D3A30" stroke-width="4"/>
        <circle cx="145" cy="185" r="15" fill="#F5DC93" stroke="#2D3A30" stroke-width="4"/>
      </g>
      <path d="${ep}" fill="url(#s36_shade)"/>
      <path d="${ep}" fill="url(#s36_spec)"/>
      <path d="${ep}" fill="none" stroke="#2D3A30" stroke-width="11"/>
    </g>`;

  // Egg 3: Butter Yellow Art-Deco Geometric Arches
  let arches = '';
  for (let row = -2; row <= 3; row++) {
    const y = row * 115;
    const offset = row % 2 === 0 ? 0 : 75;
    for (let x = -300; x <= 300; x += 150) {
      const cx = x + offset;
      arches += `<path d="M ${cx - 75} ${y} A 75 75 0 0 1 ${cx + 75} ${y}" fill="${row % 2 === 0 ? '#FAF3E8' : '#E08269'}" stroke="#3D4A3A" stroke-width="7"/>`;
      arches += `<path d="M ${cx - 42} ${y} A 42 42 0 0 1 ${cx + 42} ${y}" fill="none" stroke="#3D4A3A" stroke-width="5"/>`;
      arches += `<circle cx="${cx}" cy="${y - 18}" r="11" fill="#4F6654"/>`;
    }
  }
  const egg3 = `
    <g id="egg_3_butter_artdeco_arches" transform="translate(2450, 520)">
      <path d="${ep}" fill="url(#s36_g3)"/>
      <g clip-path="url(#s36_egg_clip)">
        ${arches}
      </g>
      <path d="${ep}" fill="url(#s36_shade)"/>
      <path d="${ep}" fill="url(#s36_spec)"/>
      <path d="${ep}" fill="none" stroke="#3D4A3A" stroke-width="11"/>
    </g>`;

  // Egg 4: Warm Cream Terrazzo & Minimalist Speckle
  const chips = [
    { d: 'M -130 -180 L -75 -200 L -60 -145 L -115 -130 Z', fill: '#C9684F' },
    { d: 'M 40 -220 L 110 -195 L 85 -135 L 25 -165 Z', fill: '#6A8567' },
    { d: 'M -195 -40 L -120 -65 L -105 5 L -180 20 Z', fill: '#E5B852' },
    { d: 'M -45 -70 L 35 -95 L 55 -20 L -25 5 Z', fill: '#8F7AA8' },
    { d: 'M 115 -60 L 195 -85 L 205 -5 L 125 10 Z', fill: '#C9684F' },
    { d: 'M -175 110 L -95 85 L -70 160 L -155 175 Z', fill: '#4F6654' },
    { d: 'M -15 80 L 65 55 L 90 135 L 5 155 Z', fill: '#E5B852' },
    { d: 'M 125 105 L 200 80 L 185 170 L 115 165 Z', fill: '#8F7AA8' },
    { d: 'M -65 215 L 15 195 L 40 265 L -45 275 Z', fill: '#C9684F' },
    { d: 'M -15 -265 L 35 -255 L 18 -215 L -28 -225 Z', fill: '#4F6654' },
  ];
  let chipSvg = chips.map((c) => `<path d="${c.d}" fill="${c.fill}" stroke="#3D4A3A" stroke-width="5" stroke-linejoin="round"/>`).join('\n');
  const specks = [[-40, -155], [135, -135], [-85, 35], [85, 25], [-190, 65], [160, 50], [-95, 235], [100, 225], [15, -125], [-150, -125]];
  chipSvg += specks.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#3D4A3A"/>`).join('\n');

  const egg4 = `
    <g id="egg_4_cream_terrazzo" transform="translate(550, 1460)">
      <path d="${ep}" fill="url(#s36_g4)"/>
      <g clip-path="url(#s36_egg_clip)">
        ${chipSvg}
      </g>
      <path d="${ep}" fill="url(#s36_shade)"/>
      <path d="${ep}" fill="url(#s36_spec)"/>
      <path d="${ep}" fill="none" stroke="#3D4A3A" stroke-width="11"/>
    </g>`;

  // Egg 5: Dusty Lavender Blooming Daisies & Chevron Band
  const egg5 = `
    <g id="egg_5_lavender_daisy_meadow" transform="translate(1500, 1460)">
      <path d="${ep}" fill="url(#s36_g5)"/>
      <g clip-path="url(#s36_egg_clip)">
        <path d="M -270 -20 L -210 -65 L -150 -20 L -90 -65 L -30 -20 L 30 -65 L 90 -20 L 150 -65 L 210 -20 L 270 -65" fill="none" stroke="#FAF3E8" stroke-width="14" stroke-linejoin="round"/>
        <path d="M -270 115 L -210 70 L -150 115 L -90 70 L -30 115 L 30 70 L 90 115 L 150 70 L 210 115 L 270 70" fill="none" stroke="#FAF3E8" stroke-width="14" stroke-linejoin="round"/>
        ${daisySvg(0, -175, 58, 8, '#FAF3E8', '#E5B852', '#3D4A3A', 4)}
        ${daisySvg(-135, 25, 50, 8, '#FAF3E8', '#DF8A71', '#3D4A3A', 4)}
        ${daisySvg(135, 25, 50, 8, '#FAF3E8', '#DF8A71', '#3D4A3A', 4)}
        ${daisySvg(0, 200, 56, 8, '#FAF3E8', '#E5B852', '#3D4A3A', 4)}
        <circle cx="0" cy="25" r="22" fill="#F5DC93" stroke="#3D4A3A" stroke-width="4.5"/>
      </g>
      <path d="${ep}" fill="url(#s36_shade)"/>
      <path d="${ep}" fill="url(#s36_spec)"/>
      <path d="${ep}" fill="none" stroke="#3D4A3A" stroke-width="11"/>
    </g>`;

  // Egg 6: Deep Forest Woven Lattice & Golden Diamonds
  let lattice = '';
  for (let i = -5; i <= 5; i++) {
    const off = i * 95;
    lattice += `<line x1="${off - 320}" y1="-340" x2="${off + 320}" y2="340" stroke="#F5DC93" stroke-width="12"/>`;
    lattice += `<line x1="${off + 320}" y1="-340" x2="${off - 320}" y2="340" stroke="#9EB49A" stroke-width="12"/>`;
  }
  let diamonds = '';
  for (let y = -200; y <= 200; y += 100) {
    for (let x = -190; x <= 190; x += 95) {
      diamonds += `<polygon points="${x},${y - 22} ${x + 18},${y} ${x},${y + 22} ${x - 18},${y}" fill="#FAF3E8" stroke="#2B3D30" stroke-width="3.5"/>`;
    }
  }
  const egg6 = `
    <g id="egg_6_forest_woven_lattice" transform="translate(2450, 1460)">
      <path d="${ep}" fill="url(#s36_g6)"/>
      <g clip-path="url(#s36_egg_clip)">
        ${lattice}
        ${diamonds}
      </g>
      <path d="${ep}" fill="url(#s36_shade)"/>
      <path d="${ep}" fill="url(#s36_spec)"/>
      <path d="${ep}" fill="none" stroke="#223026" stroke-width="11"/>
    </g>`;

  return wrapSvg(defs, `${egg1}\n${egg2}\n${egg3}\n${egg4}\n${egg5}\n${egg6}`);
}

// ============================================================================
// S37: Mid-Century Botanical Wildflower & Honeybee Seamless Pattern (Mode 3)
// Exact 500x500 mathematical tile repeated 6x4 across 3000x2000
// ============================================================================
function buildS37() {
  const defs = `
    <clipPath id="s37_artboard"><rect x="0" y="0" width="${W}" height="${H}"/></clipPath>`;

  function beeSvg(cx, cy, rotDeg, scale = 1) {
    return `<g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${scale})">
      <ellipse cx="-14" cy="-20" rx="18" ry="11" transform="rotate(-25 -14 -20)" fill="#E7F0F7" stroke="#2B3A30" stroke-width="3.5"/>
      <ellipse cx="14" cy="-20" rx="18" ry="11" transform="rotate(25 14 -20)" fill="#E7F0F7" stroke="#2B3A30" stroke-width="3.5"/>
      <ellipse cx="0" cy="4" rx="22" ry="15" fill="#F2BE42" stroke="#2B3A30" stroke-width="4"/>
      <line x1="-6" y1="-10" x2="-6" y2="18" stroke="#2B3A30" stroke-width="5.5"/>
      <line x1="6" y1="-10" x2="6" y2="18" stroke="#2B3A30" stroke-width="5.5"/>
      <circle cx="20" cy="2" r="8" fill="#2B3A30"/>
      <path d="M 25 -4 Q 33 -12 36 -8" fill="none" stroke="#2B3A30" stroke-width="3" stroke-linecap="round"/>
      <path d="M 25 2 Q 34 4 36 10" fill="none" stroke="#2B3A30" stroke-width="3" stroke-linecap="round"/>
    </g>`;
  }

  function singleTile(ox, oy) {
    // Motifs carefully placed inside 500x500 with wrap-around symmetry on edges
    return `<g transform="translate(${ox},${oy})">
      <!-- Stems & Eucalyptus Sprigs -->
      <path d="M 115 240 C 115 170, 125 130, 130 95" fill="none" stroke="#3D6B4F" stroke-width="7" stroke-linecap="round"/>
      ${leafSvg(120, 215, 72, 22, -48, '#5C8D6D', '#2B3A30', 3.5)}
      ${leafSvg(120, 195, 68, 20, 44, '#3D6B4F', '#2B3A30', 3.5)}
      ${tulipSvg(130, 82, 0.95, '#E05F45', '#B9432C', '#2B3A30')}

      <!-- Periwinkle & Cream Daisy Cluster -->
      <path d="M 370 390 C 375 330, 360 285, 355 245" fill="none" stroke="#3D6B4F" stroke-width="6.5" stroke-linecap="round"/>
      ${leafSvg(368, 360, 62, 19, -42, '#7EA68A', '#2B3A30', 3)}
      ${leafSvg(366, 330, 62, 19, 45, '#5C8D6D', '#2B3A30', 3)}
      ${daisySvg(355, 225, 48, 8, '#FFFFFF', '#E5AE3C', '#2B3A30', 3.5)}

      <!-- Bottom-Left Ochre Wildflower -->
      <path d="M 145 455 C 140 410, 155 375, 165 345" fill="none" stroke="#3D6B4F" stroke-width="6" stroke-linecap="round"/>
      ${leafSvg(148, 430, 56, 17, -50, '#5C8D6D', '#2B3A30', 3)}
      ${daisySvg(168, 330, 38, 6, '#F2C14E', '#C85A3F', '#2B3A30', 3.5)}

      <!-- Top-Right Periwinkle Blossom -->
      <path d="M 385 155 C 390 115, 375 85, 365 65" fill="none" stroke="#3D6B4F" stroke-width="5.5" stroke-linecap="round"/>
      ${leafSvg(382, 130, 52, 16, 48, '#7EA68A', '#2B3A30', 3)}
      ${daisySvg(360, 58, 34, 6, '#849AD1', '#F7E19C', '#2B3A30', 3)}

      <!-- Honeybee & Dashed Flight Dots -->
      ${beeSvg(260, 145, -18, 0.92)}
      <circle cx="215" cy="175" r="5" fill="#C85A3F"/>
      <circle cx="195" cy="188" r="4" fill="#C85A3F"/>
      <circle cx="178" cy="202" r="3.5" fill="#C85A3F"/>

      <!-- Decorative Floating Buds & Seeds -->
      ${leafSvg(255, 425, 48, 15, -35, '#3D6B4F', '#2B3A30', 3)}
      ${leafSvg(255, 425, 48, 15, 35, '#7EA68A', '#2B3A30', 3)}
      <circle cx="255" cy="365" r="10" fill="#E05F45" stroke="#2B3A30" stroke-width="3"/>
      <circle cx="45" cy="270" r="12" fill="#849AD1" stroke="#2B3A30" stroke-width="3"/>
      <circle cx="455" cy="270" r="12" fill="#F2C14E" stroke="#2B3A30" stroke-width="3"/>
      <circle cx="250" cy="25" r="9" fill="#E05F45" stroke="#2B3A30" stroke-width="3"/>
      <circle cx="455" cy="455" r="11" fill="#5C8D6D" stroke="#2B3A30" stroke-width="3"/>
      <circle cx="45" cy="45" r="11" fill="#F2C14E" stroke="#2B3A30" stroke-width="3"/>
    </g>`;
  }

  let tiles = '';
  // Half-drop brick seamless pattern: exact 1000x500 repeating unit (3x4 across 3000x2000)
  for (let col = 0; col < 6; col++) {
    const yShift = col % 2 === 1 ? 250 : 0;
    for (let row = -1; row < 4; row++) {
      tiles += singleTile(col * 500, row * 500 + yShift) + '\n';
    }
  }

  const body = `
  <g id="spring_wildflower_seamless_pattern" clip-path="url(#s37_artboard)">
    <rect id="pattern_bg" x="0" y="0" width="${W}" height="${H}" fill="#FAF5EC"/>
    <g id="seamless_tiles_6x4">
${tiles}
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S38: Architectural Botanical Wreath & Ribbon Copy-Space Frame (Mode 1 Hero)
// ============================================================================
function buildS38() {
  const defs = `
    <linearGradient id="s38_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#E7C878"/>
      <stop offset="50%" stop-color="#C59B43"/>
      <stop offset="100%" stop-color="#8C6720"/>
    </linearGradient>
    <linearGradient id="s38_ribbon" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#EBA99E"/>
      <stop offset="50%" stop-color="#D47E73"/>
      <stop offset="100%" stop-color="#A8554B"/>
    </linearGradient>
    <linearGradient id="s38_blossom" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF5F3"/>
      <stop offset="55%" stop-color="#F2B8B2"/>
      <stop offset="100%" stop-color="#D8837C"/>
    </linearGradient>`;

  // Build symmetric left & right botanical wreath clusters along an architectural oval
  // Center (1500, 960), rx=740, ry=680 — leaves huge clean copy space inside!
  const cx = 1500;
  const cy = 960;
  const rx = 740;
  const ry = 675;

  let leaves = '';
  const anglesDeg = [-165, -148, -130, -112, -95, -75, -55, -35, -15, 5, 25, 45, 65, 85, 105, 125, 145, 165, 185, 205];
  for (let i = 0; i < anglesDeg.length; i++) {
    const a = (anglesDeg[i] * Math.PI) / 180;
    const x = cx + Math.cos(a) * rx;
    const y = cy + Math.sin(a) * ry;
    const tangentDeg = (Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)) * 180) / Math.PI + 90;
    const fill1 = i % 3 === 0 ? '#4B6B56' : i % 3 === 1 ? '#7B9B82' : '#2F4A3B';
    const fill2 = i % 2 === 0 ? '#97B39C' : '#5F826A';
    leaves += leafSvg(x, y, 145, 44, tangentDeg - 28, fill1, '#23352B', 4.5);
    leaves += leafSvg(x, y, 125, 38, tangentDeg + 26, fill2, '#23352B', 4);
  }

  // Magnolia / Sakura Blossom clusters at key aesthetic anchor points (asymmetric luxury balance)
  function magnoliaSvg(x, y, s, rot) {
    return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
      <ellipse cx="0" cy="-58" rx="30" ry="56" fill="url(#s38_blossom)" stroke="#23352B" stroke-width="4"/>
      <ellipse cx="54" cy="-18" rx="30" ry="56" transform="rotate(72 54 -18)" fill="url(#s38_blossom)" stroke="#23352B" stroke-width="4"/>
      <ellipse cx="34" cy="48" rx="30" ry="56" transform="rotate(144 34 48)" fill="url(#s38_blossom)" stroke="#23352B" stroke-width="4"/>
      <ellipse cx="-34" cy="48" rx="30" ry="56" transform="rotate(216 -34 48)" fill="url(#s38_blossom)" stroke="#23352B" stroke-width="4"/>
      <ellipse cx="-54" cy="-18" rx="30" ry="56" transform="rotate(288 -54 -18)" fill="url(#s38_blossom)" stroke="#23352B" stroke-width="4"/>
      <circle cx="0" cy="0" r="24" fill="#E7C878" stroke="#23352B" stroke-width="4"/>
      <circle cx="-8" cy="-6" r="5" fill="#8C6720"/>
      <circle cx="8" cy="-4" r="5" fill="#8C6720"/>
      <circle cx="0" cy="9" r="5" fill="#8C6720"/>
    </g>`;
  }

  const blossoms = `
    ${magnoliaSvg(860, 560, 1.35, -20)}
    ${magnoliaSvg(765, 735, 0.95, 15)}
    ${magnoliaSvg(1010, 420, 0.88, 25)}
    ${magnoliaSvg(2140, 560, 1.35, 20)}
    ${magnoliaSvg(2235, 735, 0.95, -15)}
    ${magnoliaSvg(1990, 420, 0.88, -25)}
    ${magnoliaSvg(885, 1385, 1.25, 12)}
    ${magnoliaSvg(2115, 1385, 1.25, -12)}
    ${magnoliaSvg(1500, 285, 1.15, 0)}`;

  // Golden berries around the rim
  const berryPts = [
    [1180, 315], [1340, 290], [1660, 290], [1820, 315],
    [760, 960], [785, 1140], [2240, 960], [2215, 1140],
    [1120, 1555], [1880, 1555],
  ];
  const berries = berryPts
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="18" fill="url(#s38_gold)" stroke="#23352B" stroke-width="4"/>`)
    .join('\n');

  const body = `
  <g id="hero_botanical_wreath_frame">
    <!-- Outer & Inner Architectural Gold Wire Rings -->
    <g id="gold_wire_rings">
      <ellipse cx="${cx}" cy="${cy}" rx="${rx + 24}" ry="${ry + 22}" fill="none" stroke="url(#s38_gold)" stroke-width="10"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx - 22}" ry="${ry - 20}" fill="none" stroke="#8C6720" stroke-width="5"/>
    </g>

    <!-- Layered Foliage Wreath -->
    <g id="botanical_foliage_ring">
      ${leaves}
    </g>

    <!-- Golden Berry Accents -->
    <g id="golden_berries">
      ${berries}
    </g>

    <!-- Magnolia & Cherry Blossoms -->
    <g id="magnolia_blossoms">
      ${blossoms}
    </g>

    <!-- Sculpted Silk Ribbon Bow at Bottom Center -->
    <g id="bottom_silk_ribbon_bow" transform="translate(1500, 1635)">
      <!-- Flowing Tails -->
      <path d="M -25 25 C -85 110, -175 185, -245 245 L -165 225 L -150 280 C -90 200, -35 125, -5 45 Z" fill="url(#s38_ribbon)" stroke="#23352B" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 25 25 C 85 110, 175 185, 245 245 L 165 225 L 150 280 C 90 200, 35 125, 5 45 Z" fill="url(#s38_ribbon)" stroke="#23352B" stroke-width="5.5" stroke-linejoin="round"/>
      <!-- Left & Right Loops -->
      <path d="M -18 -5 C -135 -115, -275 -45, -245 45 C -220 115, -105 90, -18 20 Z" fill="url(#s38_ribbon)" stroke="#23352B" stroke-width="6" stroke-linejoin="round"/>
      <path d="M 18 -5 C 135 -115, 275 -45, 245 45 C 220 115, 105 90, 18 20 Z" fill="url(#s38_ribbon)" stroke="#23352B" stroke-width="6" stroke-linejoin="round"/>
      <!-- Inner Fold Creases -->
      <path d="M -35 8 C -115 -35, -180 -10, -175 28" fill="none" stroke="#8F3F36" stroke-width="5" stroke-linecap="round"/>
      <path d="M 35 8 C 115 -35, 180 -10, 175 28" fill="none" stroke="#8F3F36" stroke-width="5" stroke-linecap="round"/>
      <!-- Center Knot -->
      <rect x="-42" y="-32" width="84" height="72" rx="26" fill="url(#s38_ribbon)" stroke="#23352B" stroke-width="6"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S39: Set of 6 Isolated Spring Gardening & Botanical Elements (Mode 2 Pack)
// ============================================================================
function buildS39() {
  const defs = `
    <linearGradient id="s39_terra" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#E28B6B"/>
      <stop offset="55%" stop-color="#C86849"/>
      <stop offset="100%" stop-color="#9A4830"/>
    </linearGradient>
    <linearGradient id="s39_copper" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F2B888"/>
      <stop offset="50%" stop-color="#CE7D4A"/>
      <stop offset="100%" stop-color="#8B4823"/>
    </linearGradient>
    <linearGradient id="s39_wicker" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#E5C087"/>
      <stop offset="100%" stop-color="#B08145"/>
    </linearGradient>
    <linearGradient id="s39_steel" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#EDF2F5"/>
      <stop offset="55%" stop-color="#B8C5CE"/>
      <stop offset="100%" stop-color="#75848F"/>
    </linearGradient>
    <clipPath id="s39_basket_clip">
      <path d="M -215 -10 L 215 -10 L 165 215 C 155 245, -155 245, -165 215 Z"/>
    </clipPath>`;

  // Item 1: Terracotta Pot with Blooming Tulips
  const item1 = `
    <g id="item_1_terracotta_tulip_pot" transform="translate(550, 540)">
      <path d="M 0 15 L 0 -175" fill="none" stroke="#3D6B4F" stroke-width="11" stroke-linecap="round"/>
      <path d="M -25 15 C -55 -55, -85 -115, -100 -155" fill="none" stroke="#3D6B4F" stroke-width="10" stroke-linecap="round"/>
      <path d="M 25 15 C 55 -55, 85 -115, 100 -155" fill="none" stroke="#3D6B4F" stroke-width="10" stroke-linecap="round"/>
      ${leafSvg(-35, 20, 155, 42, -32, '#5C8D6D', '#2B3A30', 5)}
      ${leafSvg(35, 20, 155, 42, 32, '#477558', '#2B3A30', 5)}
      ${tulipSvg(-105, -175, 1.35, '#F2C14E', '#CE9829', '#2B3A30')}
      ${tulipSvg(105, -175, 1.35, '#F2B1A8', '#D17E73', '#2B3A30')}
      ${tulipSvg(0, -210, 1.55, '#E05F45', '#B2402A', '#2B3A30')}
      <!-- Soil Mound -->
      <ellipse cx="0" cy="30" rx="145" ry="26" fill="#5C4033" stroke="#2B3A30" stroke-width="6"/>
      <!-- Terracotta Pot Body -->
      <polygon points="-145,55 145,55 110,285 -110,285" fill="url(#s39_terra)" stroke="#2B3A30" stroke-width="8" stroke-linejoin="round"/>
      <!-- Pot Rim -->
      <rect x="-165" y="12" width="330" height="58" rx="14" fill="url(#s39_terra)" stroke="#2B3A30" stroke-width="8"/>
      <!-- Subtle Decorative Band -->
      <line x1="-132" y1="135" x2="132" y2="135" stroke="#FAF3E8" stroke-width="8" opacity="0.65"/>
    </g>`;

  // Item 2: Classic Copper Watering Can
  const item2 = `
    <g id="item_2_copper_watering_can" transform="translate(1500, 560)">
      <!-- Back Handle -->
      <path d="M 85 -95 C 215 -145, 265 45, 125 145" fill="none" stroke="#8B4823" stroke-width="32" stroke-linecap="round"/>
      <path d="M 85 -95 C 215 -145, 265 45, 125 145" fill="none" stroke="#F2B888" stroke-width="14" stroke-linecap="round"/>
      <!-- Top Carry Handle -->
      <path d="M -95 -105 C -85 -235, 95 -235, 105 -105" fill="none" stroke="#8B4823" stroke-width="26" stroke-linecap="round"/>
      <path d="M -95 -105 C -85 -235, 95 -235, 105 -105" fill="none" stroke="#F2B888" stroke-width="10" stroke-linecap="round"/>
      <!-- Long Spout -->
      <polygon points="-115,120 -295,-95 -265,-125 -95,45" fill="url(#s39_copper)" stroke="#2B3A30" stroke-width="8" stroke-linejoin="round"/>
      <!-- Brass Sprinkler Rose Head -->
      <ellipse cx="-292" cy="-120" rx="28" ry="62" transform="rotate(-42 -292 -120)" fill="#E7C878" stroke="#2B3A30" stroke-width="7"/>
      <circle cx="-304" cy="-125" r="5" fill="#2B3A30"/>
      <circle cx="-288" cy="-108" r="5" fill="#2B3A30"/>
      <circle cx="-282" cy="-134" r="5" fill="#2B3A30"/>
      <!-- Main Cylindrical Body -->
      <path d="M -115 -105 L 115 -105 L 135 205 C 135 235, -135 235, -135 205 Z" fill="url(#s39_copper)" stroke="#2B3A30" stroke-width="8" stroke-linejoin="round"/>
      <!-- Top Splash Guard & Rim -->
      <ellipse cx="0" cy="-105" rx="115" ry="26" fill="#5C3118" stroke="#2B3A30" stroke-width="7"/>
      <path d="M -115 -105 C -65 -135, 45 -135, 115 -105 C 55 -88, -55 -88, -115 -105 Z" fill="#F2B888" stroke="#2B3A30" stroke-width="6"/>
      <!-- Brass Medallion -->
      <circle cx="0" cy="55" r="46" fill="#E7C878" stroke="#2B3A30" stroke-width="6"/>
      ${leafSvg(0, 82, 54, 18, 0, '#4F6654', '#2B3A30', 3.5)}
    </g>`;

  // Item 3: Botanical Monarch-Style Spring Butterfly
  const item3 = `
    <g id="item_3_editorial_butterfly" transform="translate(2450, 540)">
      <!-- Upper Wings -->
      <path d="M -16 -20 C -115 -225, -315 -215, -285 -55 C -265 45, -115 65, -16 30 Z" fill="#E89A5B" stroke="#2B3A30" stroke-width="9" stroke-linejoin="round"/>
      <path d="M 16 -20 C 115 -225, 315 -215, 285 -55 C 265 45, 115 65, 16 30 Z" fill="#E89A5B" stroke="#2B3A30" stroke-width="9" stroke-linejoin="round"/>
      <!-- Lower Wings -->
      <path d="M -16 35 C -145 55, -245 185, -145 235 C -65 275, -18 175, -12 85 Z" fill="#F2C864" stroke="#2B3A30" stroke-width="9" stroke-linejoin="round"/>
      <path d="M 16 35 C 145 55, 245 185, 145 235 C 65 275, 18 175, 12 85 Z" fill="#F2C864" stroke="#2B3A30" stroke-width="9" stroke-linejoin="round"/>
      <!-- Wing Geometric Markings -->
      <circle cx="-175" cy="-75" r="42" fill="#FAF3E8" stroke="#2B3A30" stroke-width="6"/>
      <circle cx="-175" cy="-75" r="18" fill="#5C8D6D"/>
      <circle cx="175" cy="-75" r="42" fill="#FAF3E8" stroke="#2B3A30" stroke-width="6"/>
      <circle cx="175" cy="-75" r="18" fill="#5C8D6D"/>
      <circle cx="-120" cy="155" r="28" fill="#FAF3E8" stroke="#2B3A30" stroke-width="5"/>
      <circle cx="120" cy="155" r="28" fill="#FAF3E8" stroke="#2B3A30" stroke-width="5"/>
      <!-- Body & Antennae -->
      <ellipse cx="0" cy="35" rx="22" ry="135" fill="#2B3A30"/>
      <circle cx="0" cy="-105" r="24" fill="#2B3A30"/>
      <path d="M -10 -125 C -45 -215, -95 -225, -115 -205" fill="none" stroke="#2B3A30" stroke-width="7" stroke-linecap="round"/>
      <path d="M 10 -125 C 45 -215, 95 -225, 115 -205" fill="none" stroke="#2B3A30" stroke-width="7" stroke-linecap="round"/>
      <circle cx="-115" cy="-205" r="10" fill="#E89A5B" stroke="#2B3A30" stroke-width="4"/>
      <circle cx="115" cy="-205" r="10" fill="#E89A5B" stroke="#2B3A30" stroke-width="4"/>
    </g>`;

  // Item 4: Garden Trowel & Pruning Shears Crossed
  const item4 = `
    <g id="item_4_garden_tools_crossed" transform="translate(550, 1460)">
      <!-- Trowel rotated -38 deg -->
      <g transform="rotate(-38)">
        <rect x="-24" y="65" width="48" height="195" rx="22" fill="url(#s39_terra)" stroke="#2B3A30" stroke-width="8"/>
        <rect x="-32" y="45" width="64" height="30" rx="8" fill="#E7C878" stroke="#2B3A30" stroke-width="6"/>
        <path d="M -12 45 L -12 -25 L 12 -25 L 12 45 Z" fill="url(#s39_steel)" stroke="#2B3A30" stroke-width="6"/>
        <path d="M -78 -25 C -82 -145, -45 -235, 0 -275 C 45 -235, 82 -145, 78 -25 Z" fill="url(#s39_steel)" stroke="#2B3A30" stroke-width="8" stroke-linejoin="round"/>
        <line x1="0" y1="-25" x2="0" y2="-235" stroke="#5A6973" stroke-width="5"/>
      </g>
      <!-- Hand Rake / Fork rotated +38 deg -->
      <g transform="rotate(38)">
        <rect x="-24" y="65" width="48" height="195" rx="22" fill="#5C8D6D" stroke="#2B3A30" stroke-width="8"/>
        <rect x="-32" y="45" width="64" height="30" rx="8" fill="#E7C878" stroke="#2B3A30" stroke-width="6"/>
        <path d="M -12 45 L -12 -35 L 12 -35 L 12 45 Z" fill="url(#s39_steel)" stroke="#2B3A30" stroke-width="6"/>
        <path d="M -85 -35 L 85 -35 L 85 -195 L 55 -195 L 55 -65 L 15 -65 L 15 -225 L -15 -225 L -15 -65 L -55 -65 L -55 -195 L -85 -195 Z" fill="url(#s39_steel)" stroke="#2B3A30" stroke-width="8" stroke-linejoin="round"/>
      </g>
    </g>`;

  // Item 5: Woven Mini Picnic/Spring Basket with Foliage
  const item5 = `
    <g id="item_5_spring_picnic_basket" transform="translate(1500, 1475)">
      <!-- Arch Handle -->
      <path d="M -175 -20 C -175 -245, 175 -245, 175 -20" fill="none" stroke="#9A6D35" stroke-width="34" stroke-linecap="round"/>
      <path d="M -175 -20 C -175 -245, 175 -245, 175 -20" fill="none" stroke="#E5C087" stroke-width="14" stroke-linecap="round"/>
      <!-- Foliage & Daisies peeking out -->
      ${leafSvg(-115, -15, 135, 36, -38, '#5C8D6D', '#2B3A30', 5)}
      ${leafSvg(115, -15, 135, 36, 38, '#477558', '#2B3A30', 5)}
      ${daisySvg(-75, -75, 48, 8, '#FAF3E8', '#E5AE3C', '#2B3A30', 4)}
      ${daisySvg(75, -70, 44, 8, '#F2B8B2', '#E5AE3C', '#2B3A30', 4)}
      ${tulipSvg(0, -95, 1.15, '#E05F45', '#B2402A', '#2B3A30')}
      <!-- Basket Body -->
      <path d="M -215 -10 L 215 -10 L 165 215 C 155 245, -155 245, -165 215 Z" fill="url(#s39_wicker)"/>
      <!-- Woven Horizontal & Vertical Strands (clipped cleanly inside body) -->
      <g clip-path="url(#s39_basket_clip)">
        <line x1="-220" y1="60" x2="220" y2="60" stroke="#7A5222" stroke-width="6"/>
        <line x1="-220" y1="130" x2="220" y2="130" stroke="#7A5222" stroke-width="6"/>
        <line x1="-220" y1="195" x2="220" y2="195" stroke="#7A5222" stroke-width="6"/>
        <line x1="-100" y1="-10" x2="-80" y2="245" stroke="#7A5222" stroke-width="6"/>
        <line x1="0" y1="-10" x2="0" y2="245" stroke="#7A5222" stroke-width="6"/>
        <line x1="100" y1="-10" x2="80" y2="245" stroke="#7A5222" stroke-width="6"/>
      </g>
      <path d="M -215 -10 L 215 -10 L 165 215 C 155 245, -155 245, -165 215 Z" fill="none" stroke="#2B3A30" stroke-width="8" stroke-linejoin="round"/>
      <!-- Scalloped Linen Rim -->
      <path d="M -228 -22 L 228 -22 L 228 22 Q 190 52 152 22 Q 114 52 76 22 Q 38 52 0 22 Q -38 52 -76 22 Q -114 52 -152 22 Q -190 52 -228 22 Z" fill="#FAF3E8" stroke="#2B3A30" stroke-width="7" stroke-linejoin="round"/>
    </g>`;

  // Item 6: Blooming Cherry Blossom Branch & Honeybee
  const item6 = `
    <g id="item_6_blossom_branch_bee" transform="translate(2450, 1465)">
      <!-- Main Curved Woody Branch -->
      <path d="M -265 165 C -125 65, 25 -15, 255 -135" fill="none" stroke="#6E4735" stroke-width="24" stroke-linecap="round"/>
      <path d="M -45 35 C -65 -55, -125 -115, -185 -165" fill="none" stroke="#6E4735" stroke-width="15" stroke-linecap="round"/>
      <path d="M 65 -25 C 125 25, 175 65, 225 85" fill="none" stroke="#6E4735" stroke-width="14" stroke-linecap="round"/>
      <!-- Leaves -->
      ${leafSvg(-165, 95, 95, 28, -55, '#5C8D6D', '#2B3A30', 4.5)}
      ${leafSvg(155, -85, 92, 26, 25, '#477558', '#2B3A30', 4.5)}
      ${leafSvg(175, 55, 85, 24, 120, '#7EA68A', '#2B3A30', 4.5)}
      <!-- Cherry Blossoms -->
      ${daisySvg(-135, -125, 52, 5, '#F6C2BE', '#E5AE3C', '#2B3A30', 4.5)}
      ${daisySvg(-15, 10, 62, 5, '#FFF2F0', '#E05F45', '#2B3A30', 4.5)}
      ${daisySvg(135, -75, 56, 5, '#F6C2BE', '#E5AE3C', '#2B3A30', 4.5)}
      ${daisySvg(225, -135, 42, 5, '#FFF2F0', '#E5AE3C', '#2B3A30', 4)}
      <!-- Honeybee hovering above branch -->
      <g transform="translate(55, -185) rotate(-15) scale(1.6)">
        <ellipse cx="-14" cy="-20" rx="18" ry="11" transform="rotate(-25 -14 -20)" fill="#E7F0F7" stroke="#2B3A30" stroke-width="3.5"/>
        <ellipse cx="14" cy="-20" rx="18" ry="11" transform="rotate(25 14 -20)" fill="#E7F0F7" stroke="#2B3A30" stroke-width="3.5"/>
        <ellipse cx="0" cy="4" rx="22" ry="15" fill="#F2BE42" stroke="#2B3A30" stroke-width="4"/>
        <line x1="-6" y1="-10" x2="-6" y2="18" stroke="#2B3A30" stroke-width="5.5"/>
        <line x1="6" y1="-10" x2="6" y2="18" stroke="#2B3A30" stroke-width="5.5"/>
        <circle cx="20" cy="2" r="8" fill="#2B3A30"/>
      </g>
    </g>`;

  return wrapSvg(defs, `${item1}\n${item2}\n${item3}\n${item4}\n${item5}\n${item6}`);
}

// ============================================================================
// S40: Single Hero Artisanal Woven Easter Basket with Floral Eggs (Mode 1)
// ============================================================================
function buildS40() {
  const defs = `
    <linearGradient id="s40_wicker_main" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#C99654"/>
      <stop offset="30%" stop-color="#EBC88E"/>
      <stop offset="70%" stop-color="#D4A15D"/>
      <stop offset="100%" stop-color="#9A6B32"/>
    </linearGradient>
    <linearGradient id="s40_wicker_dark" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#A87639"/>
      <stop offset="100%" stop-color="#6E481D"/>
    </linearGradient>
    <linearGradient id="s40_ribbon" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#E58B73"/>
      <stop offset="50%" stop-color="#C9644C"/>
      <stop offset="100%" stop-color="#943F2C"/>
    </linearGradient>
    <clipPath id="s40_basket_clip">
      <path d="M 885 1065 L 2115 1065 L 1955 1685 C 1925 1785, 1075 1785, 1045 1685 Z"/>
    </clipPath>`;

  // Generate rich woven basket pattern inside basket clip
  let weave = '';
  for (let row = 0; row < 9; row++) {
    const y = 1090 + row * 78;
    weave += `<line x1="860" y1="${y}" x2="2140" y2="${y}" stroke="#6E481D" stroke-width="7"/>`;
    for (let col = 0; col < 12; col++) {
      const x = 910 + col * 110 + (row % 2 === 0 ? 0 : 55);
      weave += `<rect x="${x}" y="${y + 8}" width="88" height="58" rx="14" fill="${(row + col) % 2 === 0 ? '#EBC88E' : '#C6914E'}" stroke="#6E481D" stroke-width="4.5"/>`;
    }
  }

  // Helper for decorated eggs nestled in the basket
  function nestledEgg(cx, cy, rotDeg, rx, ry, baseFill, stripeFill, dotFill) {
    const ep = eggPath(rx, ry);
    return `<g transform="translate(${cx},${cy}) rotate(${rotDeg})">
      <path d="${ep}" fill="${baseFill}" stroke="#2B3A30" stroke-width="8"/>
      <path d="M ${(-rx * 0.92).toFixed(1)} 0 Q 0 -38 ${(rx * 0.92).toFixed(1)} 0 Q 0 38 ${(-rx * 0.92).toFixed(1)} 0 Z" fill="${stripeFill}" stroke="#2B3A30" stroke-width="4.5"/>
      <circle cx="0" cy="${(-ry * 0.42).toFixed(1)}" r="15" fill="${dotFill}" stroke="#2B3A30" stroke-width="3.5"/>
      <circle cx="${(-rx * 0.42).toFixed(1)}" cy="${(-ry * 0.25).toFixed(1)}" r="11" fill="${dotFill}" stroke="#2B3A30" stroke-width="3"/>
      <circle cx="${(rx * 0.42).toFixed(1)}" cy="${(-ry * 0.25).toFixed(1)}" r="11" fill="${dotFill}" stroke="#2B3A30" stroke-width="3"/>
      <ellipse cx="${(-rx * 0.34).toFixed(1)}" cy="${(-ry * 0.38).toFixed(1)}" rx="${(rx * 0.14).toFixed(1)}" ry="${(ry * 0.28).toFixed(1)}" transform="rotate(-18 ${(-rx * 0.34).toFixed(1)} ${(-ry * 0.38).toFixed(1)})" fill="#FFFFFF" opacity="0.35"/>
    </g>`;
  }

  const body = `
  <g id="hero_woven_easter_basket" transform="translate(0, -90)">
    <!-- Braided Arch Handle -->
    <g id="braided_basket_handle">
      <path d="M 945 1045 C 945 215, 2055 215, 2055 1045" fill="none" stroke="#6E481D" stroke-width="76" stroke-linecap="round"/>
      <path d="M 945 1045 C 945 215, 2055 215, 2055 1045" fill="none" stroke="url(#s40_wicker_main)" stroke-width="58" stroke-linecap="round"/>
      <path d="M 945 1045 C 945 215, 2055 215, 2055 1045" fill="none" stroke="#7A5222" stroke-width="10" stroke-dasharray="28 24" stroke-linecap="round"/>
    </g>

    <!-- Back Foliage & Spring Tulips -->
    <g id="spring_foliage_backdrop">
      ${leafSvg(1060, 1020, 260, 68, -42, '#4B6B56', '#23352B', 6)}
      ${leafSvg(1180, 995, 240, 62, -22, '#7B9B82', '#23352B', 6)}
      ${leafSvg(1940, 1020, 260, 68, 42, '#4B6B56', '#23352B', 6)}
      ${leafSvg(1820, 995, 240, 62, 22, '#7B9B82', '#23352B', 6)}
      ${leafSvg(1500, 940, 255, 65, 0, '#5C8D6D', '#23352B', 6)}
      ${tulipSvg(1110, 790, 1.8, '#E05F45', '#B2402A', '#23352B')}
      ${tulipSvg(1890, 790, 1.8, '#F2C14E', '#CC9628', '#23352B')}
      ${tulipSvg(1500, 710, 1.95, '#F2B8B2', '#CE7B73', '#23352B')}
    </g>

    <!-- Nestled Patterned Easter Eggs -->
    <g id="nestled_easter_eggs">
      ${nestledEgg(1195, 975, -18, 145, 190, '#9EB49A', '#FAF3E8', '#F2C14E')}
      ${nestledEgg(1805, 975, 18, 145, 190, '#C8B9D9', '#FAF3E8', '#E05F45')}
      ${nestledEgg(1375, 945, -7, 155, 205, '#F5DC93', '#DF8A71', '#4B6B56')}
      ${nestledEgg(1625, 945, 7, 155, 205, '#DF8A71', '#FAF3E8', '#F5DC93')}
      ${nestledEgg(1500, 980, 0, 162, 212, '#FAF3E8', '#7B9B82', '#DF8A71')}
    </g>

    <!-- Front Daisy & Blossom Accents -->
    <g id="front_daisies">
      ${daisySvg(1035, 985, 62, 8, '#FAF3E8', '#E5AE3C', '#23352B', 5)}
      ${daisySvg(1965, 985, 62, 8, '#FAF3E8', '#E5AE3C', '#23352B', 5)}
      ${daisySvg(1295, 1020, 48, 8, '#FFF4F2', '#E05F45', '#23352B', 4.5)}
      ${daisySvg(1705, 1020, 48, 8, '#FFF4F2', '#E05F45', '#23352B', 4.5)}
    </g>

    <!-- Woven Basket Body -->
    <g id="woven_basket_body">
      <path d="M 885 1065 L 2115 1065 L 1955 1685 C 1925 1785, 1075 1785, 1045 1685 Z" fill="url(#s40_wicker_main)"/>
      <g clip-path="url(#s40_basket_clip)">
        ${weave}
      </g>
      <path d="M 885 1065 L 2115 1065 L 1955 1685 C 1925 1785, 1075 1785, 1045 1685 Z" fill="none" stroke="#3D2610" stroke-width="11" stroke-linejoin="round"/>
      <!-- Base Foot Rim -->
      <rect x="1045" y="1725" width="910" height="58" rx="28" fill="url(#s40_wicker_dark)" stroke="#3D2610" stroke-width="9"/>
    </g>

    <!-- Scalloped Cream Linen Liner & Braided Top Rim -->
    <g id="basket_rim_and_linen">
      <path d="M 865 1065 L 2135 1065 L 2135 1145 Q 2045 1210 1955 1145 Q 1865 1210 1775 1145 Q 1685 1210 1595 1145 Q 1500 1210 1405 1145 Q 1315 1210 1225 1145 Q 1135 1210 1045 1145 Q 955 1210 865 1145 Z" fill="#FAF3E8" stroke="#3D2610" stroke-width="8" stroke-linejoin="round"/>
      <rect x="845" y="1025" width="1310" height="72" rx="36" fill="url(#s40_wicker_main)" stroke="#3D2610" stroke-width="10"/>
      <line x1="885" y1="1061" x2="2115" y2="1061" stroke="#7A5222" stroke-width="8" stroke-dasharray="32 24" stroke-linecap="round"/>
    </g>

    <!-- Sculpted Terracotta Silk Bow Tied on Right Handle -->
    <g id="handle_silk_bow" transform="translate(1945, 585) rotate(36)">
      <path d="M -10 15 C -55 95, -95 165, -115 235 L -55 205 L -25 245 C -15 165, 5 95, 10 25 Z" fill="url(#s40_ribbon)" stroke="#3D2610" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M 15 15 C 65 95, 115 165, 145 225 L 85 205 L 65 245 C 45 165, 25 95, 5 25 Z" fill="url(#s40_ribbon)" stroke="#3D2610" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M -15 -5 C -115 -95, -215 -35, -195 35 C -175 95, -85 75, -15 18 Z" fill="url(#s40_ribbon)" stroke="#3D2610" stroke-width="7" stroke-linejoin="round"/>
      <path d="M 15 -5 C 115 -95, 215 -35, 195 35 C 175 95, 85 75, 15 18 Z" fill="url(#s40_ribbon)" stroke="#3D2610" stroke-width="7" stroke-linejoin="round"/>
      <rect x="-34" y="-26" width="68" height="58" rx="22" fill="url(#s40_ribbon)" stroke="#3D2610" stroke-width="7"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

const ASSETS = [
  { id: 'S36', file: 'S36_scandinavian_botanical_easter_eggs_set_vector.svg', build: buildS36, transparent: true },
  { id: 'S37', file: 'S37_spring_wildflower_honeybee_seamless_pattern_vector.svg', build: buildS37, transparent: false },
  { id: 'S38', file: 'S38_spring_botanical_wreath_arch_frame_hero_vector.svg', build: buildS38, transparent: true },
  { id: 'S39', file: 'S39_spring_gardening_botanical_elements_set_vector.svg', build: buildS39, transparent: true },
  { id: 'S40', file: 'S40_easter_woven_basket_floral_eggs_hero_vector.svg', build: buildS40, transparent: true },
];

const filterIds = process.argv.slice(2).map((s) => s.toUpperCase());
const targets = filterIds.length ? ASSETS.filter((a) => filterIds.includes(a.id)) : ASSETS;

async function main() {
  for (const item of targets) {
    const svg = item.build();
    // Gate 1 automated checks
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
