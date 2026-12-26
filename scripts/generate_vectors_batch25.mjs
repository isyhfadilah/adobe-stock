import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_25');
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
// PURE <path> SLEEK MODERN GROTESQUE LETTERING ENGINE (0 <text> TAGS!)
// ============================================================================
const GLYPHS = {
  A: { w: 70, d: 'M 6 96 L 35 4 L 64 96 M 17 66 L 53 66' },
  E: { w: 58, d: 'M 52 6 L 8 6 L 8 94 L 52 94 M 8 50 L 44 50' },
  H: { w: 66, d: 'M 8 4 L 8 96 M 58 4 L 58 96 M 8 50 L 58 50' },
  N: { w: 68, d: 'M 8 96 L 8 6 L 60 94 L 60 4' },
  P: { w: 62, d: 'M 8 96 L 8 6 L 36 6 C 52 6, 58 18, 58 30 C 58 44, 52 54, 36 54 L 8 54' },
  R: { w: 64, d: 'M 8 96 L 8 6 L 36 6 C 52 6, 58 18, 58 30 C 58 42, 52 52, 36 52 L 8 52 M 36 52 L 58 96' },
  W: { w: 88, d: 'M 6 4 L 22 94 L 44 34 L 66 94 L 82 4' },
  Y: { w: 64, d: 'M 6 4 L 32 50 L 58 4 M 32 50 L 32 96' },
  '0': { w: 72, d: 'M 36 6 C 14 6, 6 24, 6 50 C 6 76, 14 94, 36 94 C 58 94, 66 76, 66 50 C 66 24, 58 6, 36 6 Z' },
  '2': { w: 66, d: 'M 8 28 C 8 10, 22 6, 36 6 C 50 6, 60 14, 60 28 C 60 44, 46 54, 26 70 L 8 94 L 62 94' },
  '7': { w: 64, d: 'M 6 6 L 60 6 L 24 96' },
  ' ': { w: 32, d: '' },
};

function renderType(text, cx, cy, scale, strokeColor, sw = 12, tracking = 24, opacity = 1) {
  const chars = text.toUpperCase().split('');
  let totalW = 0;
  chars.forEach((ch, idx) => {
    const g = GLYPHS[ch] || GLYPHS[' '];
    totalW += g.w;
    if (idx < chars.length - 1) totalW += tracking;
  });
  let xCursor = -totalW / 2;
  let out = `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) scale(${scale})"${opacity < 1 ? ` opacity="${opacity}"` : ''}>`;
  for (const ch of chars) {
    const g = GLYPHS[ch] || GLYPHS[' '];
    if (g.d) {
      out += `<path d="${g.d}" transform="translate(${xCursor.toFixed(1)}, -50)" fill="none" stroke="${strokeColor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    xCursor += g.w + tracking;
  }
  out += `</g>`;
  return out;
}

// 4-point glass spark star
function glassStar(cx, cy, r, fill, opacity = 0.9) {
  const ir = r * 0.22;
  return `<path d="M ${cx} ${cy - r} Q ${cx} ${cy - ir} ${cx + r} ${cy} Q ${cx} ${cy + ir} ${cx} ${cy + r} Q ${cx} ${cy + ir} ${cx - r} ${cy} Q ${cx} ${cy - ir} ${cx} ${cy - r} Z" fill="${fill}" opacity="${opacity}"/>`;
}

// Subtle Tech Dot-Grid Helper
function dotGrid(x0, y0, cols, rows, step, r, color, opacity = 0.25) {
  let out = `<g fill="${color}" opacity="${opacity}">`;
  for (let c = 0; c < cols; c++) {
    for (let rr = 0; rr < rows; rr++) {
      out += `<circle cx="${x0 + c * step}" cy="${y0 + rr * step}" r="${r}"/>`;
    }
  }
  out += `</g>`;
  return out;
}

// ============================================================================
// S121: DARK-MODE AURORA & LIQUID GLASS CORPORATE SAAS 2027 CARD
// ============================================================================
function buildS121() {
  const defs = `
    <linearGradient id="bgDark121" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#070B18"/>
      <stop offset="50%" stop-color="#0D142B"/>
      <stop offset="100%" stop-color="#090D1D"/>
    </linearGradient>
    <radialGradient id="orbBlue121" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#3B82FF" stop-opacity="0.92"/>
      <stop offset="42%" stop-color="#2556E8" stop-opacity="0.46"/>
      <stop offset="78%" stop-color="#142C80" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#0A1026" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="orbViolet121" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#A855F7" stop-opacity="0.88"/>
      <stop offset="45%" stop-color="#7C3AED" stop-opacity="0.42"/>
      <stop offset="80%" stop-color="#3B1A78" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="#0A1026" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="orbTeal121" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#2DD4BF" stop-opacity="0.85"/>
      <stop offset="46%" stop-color="#0D9488" stop-opacity="0.38"/>
      <stop offset="82%" stop-color="#0A3B3D" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#0A1026" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="glassFill121" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.22"/>
      <stop offset="45%" stop-color="#DCEBFF" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.15"/>
    </linearGradient>
    <linearGradient id="glassRim121" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.88"/>
      <stop offset="35%" stop-color="#93C5FD" stop-opacity="0.35"/>
      <stop offset="70%" stop-color="#C4B5FD" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.65"/>
    </linearGradient>
    <linearGradient id="glassSheen121" x1="0%" y1="0%" x2="65%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.26"/>
      <stop offset="42%" stop-color="#FFFFFF" stop-opacity="0.04"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="cardClip121">
      <rect x="460" y="300" width="2080" height="1400" rx="68"/>
    </clipPath>`;

  const body = `
  <g id="dark_aurora_liquid_glass_2027_card">
    <!-- Deep Cosmic Canvas -->
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#bgDark121)"/>

    <!-- Background Fluid Aurora Mesh Orbs -->
    <g id="aurora_backdrop_orbs">
      <circle cx="620" cy="460" r="820" fill="url(#orbViolet121)"/>
      <circle cx="2380" cy="1480" r="920" fill="url(#orbBlue121)"/>
      <circle cx="2220" cy="420" r="760" fill="url(#orbTeal121)"/>
      <circle cx="880" cy="1580" r="680" fill="url(#orbBlue121)"/>
      <!-- Floating 3D-Shaded Ambient Glass Spheres Behind Card -->
      <circle cx="515" cy="435" r="185" fill="url(#orbViolet121)"/>
      <circle cx="2475" cy="1525" r="225" fill="url(#orbTeal121)"/>
      ${dotGrid(135, 135, 8, 6, 48, 4, '#93C5FD', 0.25)}
      ${dotGrid(2525, 1525, 8, 6, 48, 4, '#5EEAD4', 0.25)}
    </g>

    <!-- Soft Layered Ambient Elevation Shadow under Floating Card -->
    <rect x="478" y="348" width="2080" height="1400" rx="68" fill="#02040A" opacity="0.42"/>
    <rect x="468" y="324" width="2080" height="1400" rx="68" fill="#02040A" opacity="0.28"/>

    <!-- Floating Liquid Glass Card (Clipped Simulated Frosted Refraction!) -->
    <g id="liquid_glass_panel">
      <g clip-path="url(#cardClip121)">
        <!-- Frosted Dark Tint Base -->
        <rect x="460" y="300" width="2080" height="1400" fill="#101A38" opacity="0.62"/>
        <!-- Expanded Soft-Diffused Refracted Aurora Orbs inside Glass -->
        <circle cx="680" cy="520" r="1050" fill="url(#orbViolet121)" opacity="0.65"/>
        <circle cx="2320" cy="1420" r="1120" fill="url(#orbBlue121)" opacity="0.65"/>
        <circle cx="2150" cy="480" r="980" fill="url(#orbTeal121)" opacity="0.58"/>
        <!-- Translucent Frosted Glass Sheen Layer -->
        <rect x="460" y="300" width="2080" height="1400" fill="url(#glassFill121)"/>
        <!-- Diagonal Optical Specular Reflection Band -->
        <polygon points="460,300 1480,300 940,1700 460,1700" fill="url(#glassSheen121)"/>
      </g>

      <!-- Crisp Luminous Hairline Glass Borders -->
      <rect x="460" y="300" width="2080" height="1400" rx="68" fill="none" stroke="url(#glassRim121)" stroke-width="5"/>
      <rect x="474" y="314" width="2052" height="1372" rx="56" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.18"/>

      <!-- Minimal SaaS UI Accent Pill at Top Center -->
      <rect x="1065" y="475" width="870" height="108" rx="54" fill="#FFFFFF" opacity="0.11"/>
      <rect x="1065" y="475" width="870" height="108" rx="54" fill="none" stroke="#FFFFFF" stroke-width="2.5" opacity="0.42"/>
      <circle cx="1125" cy="529" r="14" fill="#2DD4BF"/>
      <circle cx="1875" cy="529" r="14" fill="#A855F7"/>
      ${renderType('HAPPY NEW YEAR', 1500, 529, 0.48, '#F8FAFC', 13, 30, 0.96)}

      <!-- Sculpted Luminous Chrome-White "2027" Numerals -->
      ${renderType('2027', 1510, 1022, 4.45, '#070B18', 18, 28, 0.38)}
      ${renderType('2027', 1500, 1010, 4.45, '#FFFFFF', 16, 28, 0.96)}
      ${renderType('2027', 1495, 1004, 4.45, '#BAE6FD', 5, 28, 0.72)}

      <!-- Subtle Minimalist Bottom Copy-Space Divider & Starlights -->
      <rect x="960" y="1415" width="1080" height="3" fill="#FFFFFF" opacity="0.28"/>
      ${glassStar(1500, 1416, 32, '#FFFFFF', 0.92)}
      ${glassStar(760, 740, 42, '#93C5FD', 0.85)}
      ${glassStar(2240, 1260, 42, '#5EEAD4', 0.85)}
      <circle cx="725" cy="1285" r="10" fill="#FFFFFF" opacity="0.55"/>
      <circle cx="2275" cy="715" r="10" fill="#FFFFFF" opacity="0.55"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S122: LIGHT-MODE CHAMPAGNE & ROSE-QUARTZ FROSTED GLASS 2027 CARD
// ============================================================================
function buildS122() {
  const defs = `
    <linearGradient id="bgLight122" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FDF9F3"/>
      <stop offset="50%" stop-color="#F7EFE6"/>
      <stop offset="100%" stop-color="#F5EBF0"/>
    </linearGradient>
    <radialGradient id="orbChamp122" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#F5C26B" stop-opacity="0.78"/>
      <stop offset="48%" stop-color="#F2D194" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="#FAF6F0" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="orbRose122" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#F29BB2" stop-opacity="0.72"/>
      <stop offset="48%" stop-color="#F6B8C8" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#FAF6F0" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="orbLav122" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#C4B5FD" stop-opacity="0.68"/>
      <stop offset="50%" stop-color="#DDD6FE" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="#FAF6F0" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="glassLightFill" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.68"/>
      <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.36"/>
      <stop offset="100%" stop-color="#FFF9F0" stop-opacity="0.58"/>
    </linearGradient>
    <linearGradient id="champGoldRim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="42%" stop-color="#E5BE6F"/>
      <stop offset="78%" stop-color="#F7DFAD"/>
      <stop offset="100%" stop-color="#FFFFFF"/>
    </linearGradient>
    <clipPath id="cardClip122">
      <rect x="460" y="300" width="2080" height="1400" rx="76"/>
    </clipPath>`;

  const body = `
  <g id="light_champagne_rose_quartz_glass_2027_card">
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#bgLight122)"/>

    <!-- Dreamy Ambient Pastel Mesh Orbs -->
    <g id="pastel_ambient_orbs">
      <circle cx="640" cy="480" r="880" fill="url(#orbRose122)"/>
      <circle cx="2360" cy="1460" r="920" fill="url(#orbChamp122)"/>
      <circle cx="2280" cy="440" r="760" fill="url(#orbLav122)"/>
      <circle cx="760" cy="1540" r="720" fill="url(#orbChamp122)"/>
      <!-- Crisp Floating Pastel Spheres Behind Glass -->
      <circle cx="525" cy="1485" r="165" fill="url(#orbRose122)"/>
      <circle cx="2485" cy="495" r="185" fill="url(#orbChamp122)"/>
    </g>

    <!-- Soft Diffused Warm Elevation Shadow -->
    <rect x="478" y="342" width="2080" height="1400" rx="76" fill="#8C6A52" opacity="0.14"/>
    <rect x="468" y="322" width="2080" height="1400" rx="76" fill="#8C6A52" opacity="0.09"/>

    <!-- Light-Mode Frosted Crystal Card -->
    <g id="light_frosted_panel">
      <g clip-path="url(#cardClip122)">
        <rect x="460" y="300" width="2080" height="1400" fill="#FFFFFF" opacity="0.32"/>
        <!-- Softened Refracted Pastel Glows Inside Card -->
        <circle cx="720" cy="540" r="1020" fill="url(#orbRose122)" opacity="0.48"/>
        <circle cx="2280" cy="1420" r="1060" fill="url(#orbChamp122)" opacity="0.52"/>
        <circle cx="2180" cy="520" r="920" fill="url(#orbLav122)" opacity="0.42"/>
        <rect x="460" y="300" width="2080" height="1400" fill="url(#glassLightFill)"/>
        <!-- Diagonal Crystal Glass Glint -->
        <polygon points="460,300 1380,300 840,1700 460,1700" fill="#FFFFFF" opacity="0.32"/>
      </g>

      <!-- Champagne-Gold & White Luminous Glass Border -->
      <rect x="460" y="300" width="2080" height="1400" rx="76" fill="none" stroke="url(#champGoldRim)" stroke-width="6"/>
      <rect x="488" y="328" width="2024" height="1344" rx="54" fill="none" stroke="#D9AF5B" stroke-width="2.5" opacity="0.45"/>

      <!-- Refined Champagne Header -->
      ${glassStar(1500, 445, 42, '#C9963B', 0.92)}
      ${renderType('HAPPY NEW YEAR', 1500, 585, 0.56, '#4A313D', 12, 34, 0.92)}

      <!-- Elegant Deep Plum & Champagne-Gold "2027" -->
      ${renderType('2027', 1508, 1020, 4.45, '#D9A748', 16, 28, 0.45)}
      ${renderType('2027', 1500, 1010, 4.45, '#3E2631', 15, 28, 0.94)}

      <!-- Clean Bottom Luxury Accent Line -->
      <rect x="1085" y="1425" width="830" height="4" fill="#C9963B" opacity="0.65"/>
      <circle cx="1085" cy="1427" r="10" fill="#C9963B"/>
      <circle cx="1500" cy="1427" r="12" fill="#D97B92"/>
      <circle cx="1915" cy="1427" r="10" fill="#C9963B"/>
      ${glassStar(765, 765, 36, '#C9963B', 0.75)}
      ${glassStar(2235, 1245, 36, '#D97B92', 0.78)}
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S123: MODULAR BENTO-GRID GLASSMORPHISM 2027 UI CARD LAYOUT
// ============================================================================
function buildS123() {
  const defs = `
    <linearGradient id="bgBento123" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0B1126"/>
      <stop offset="50%" stop-color="#131B3A"/>
      <stop offset="100%" stop-color="#090E21"/>
    </linearGradient>
    <radialGradient id="orbCyan123" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#06B6D4" stop-opacity="0.88"/>
      <stop offset="48%" stop-color="#0284C7" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="#0B1126" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="orbMag123" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#EC4899" stop-opacity="0.82"/>
      <stop offset="48%" stop-color="#9333EA" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="#0B1126" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bentoGlass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.20"/>
      <stop offset="50%" stop-color="#E0F2FE" stop-opacity="0.07"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.14"/>
    </linearGradient>
    <linearGradient id="bentoRim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.82"/>
      <stop offset="45%" stop-color="#38BDF8" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#F472B6" stop-opacity="0.58"/>
    </linearGradient>
    <clipPath id="bentoMainClip"><rect x="260" y="240" width="1540" height="1520" rx="56"/></clipPath>
    <clipPath id="bentoTopRClip"><rect x="1860" y="240" width="880" height="720" rx="56"/></clipPath>
    <clipPath id="bentoBotRClip"><rect x="1860" y="1020" width="880" height="740" rx="56"/></clipPath>`;

  const body = `
  <g id="bento_grid_glassmorphism_2027_ui_card">
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#bgBento123)"/>

    <!-- Vibrant Tech Mesh Orbs Behind Bento Grid -->
    <circle cx="540" cy="480" r="880" fill="url(#orbCyan123)"/>
    <circle cx="2380" cy="560" r="840" fill="url(#orbMag123)"/>
    <circle cx="1680" cy="1580" r="920" fill="url(#orbCyan123)"/>
    <circle cx="2420" cy="1560" r="760" fill="url(#orbMag123)"/>

    <!-- BENTO CARD 1 (Main Left Hero Glass Panel: 2027) -->
    <g id="bento_card_main">
      <rect x="276" y="272" width="1540" height="1520" rx="56" fill="#03050D" opacity="0.38"/>
      <g clip-path="url(#bentoMainClip)">
        <rect x="260" y="240" width="1540" height="1520" fill="#0F1733" opacity="0.58"/>
        <circle cx="580" cy="520" r="980" fill="url(#orbCyan123)" opacity="0.55"/>
        <circle cx="1640" cy="1480" r="920" fill="url(#orbMag123)" opacity="0.48"/>
        <rect x="260" y="240" width="1540" height="1520" fill="url(#bentoGlass)"/>
        <polygon points="260,240 1080,240 620,1760 260,1760" fill="#FFFFFF" opacity="0.12"/>
      </g>
      <rect x="260" y="240" width="1540" height="1520" rx="56" fill="none" stroke="url(#bentoRim)" stroke-width="4.5"/>

      <!-- Top UI Pill -->
      <rect x="370" y="365" width="760" height="92" rx="46" fill="#FFFFFF" opacity="0.12"/>
      <rect x="370" y="365" width="760" height="92" rx="46" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.38"/>
      <circle cx="422" cy="411" r="14" fill="#22D3EE"/>
      ${renderType('HAPPY NEW YEAR', 765, 411, 0.42, '#FFFFFF', 13, 24, 0.96)}

      <!-- Giant Sculpted "2027" -->
      ${renderType('2027', 1038, 1022, 3.65, '#060A18', 18, 26, 0.4)}
      ${renderType('2027', 1030, 1012, 3.65, '#FFFFFF', 16, 26, 0.98)}
      ${renderType('2027', 1026, 1006, 3.65, '#67E8F9', 5, 26, 0.72)}

      <!-- Subtle UI Footer Progress Bar Accent -->
      <rect x="370" y="1565" width="1320" height="16" rx="8" fill="#FFFFFF" opacity="0.14"/>
      <rect x="370" y="1565" width="840" height="16" rx="8" fill="#38BDF8" opacity="0.88"/>
      <circle cx="1210" cy="1573" r="18" fill="#FFFFFF"/>
    </g>

    <!-- BENTO CARD 2 (Top-Right Glass Starlight & Constellation Widget) -->
    <g id="bento_card_top_right">
      <rect x="1876" y="272" width="880" height="720" rx="56" fill="#03050D" opacity="0.36"/>
      <g clip-path="url(#bentoTopRClip)">
        <rect x="1860" y="240" width="880" height="720" fill="#131B38" opacity="0.58"/>
        <circle cx="2360" cy="580" r="680" fill="url(#orbMag123)" opacity="0.55"/>
        <rect x="1860" y="240" width="880" height="720" fill="url(#bentoGlass)"/>
      </g>
      <rect x="1860" y="240" width="880" height="720" rx="56" fill="none" stroke="url(#bentoRim)" stroke-width="4.5"/>
      <!-- Glowing Orbital Ring & Starburst Graphic -->
      <circle cx="2300" cy="600" r="215" fill="none" stroke="#FFFFFF" stroke-width="3" opacity="0.35"/>
      <circle cx="2300" cy="600" r="155" fill="none" stroke="#38BDF8" stroke-width="3" stroke-dasharray="14 10" opacity="0.65"/>
      ${glassStar(2300, 600, 128, '#FFFFFF', 0.95)}
      ${glassStar(2115, 425, 36, '#38BDF8', 0.9)}
      ${glassStar(2485, 765, 36, '#F472B6', 0.9)}
      <circle cx="2465" cy="455" r="14" fill="#FFFFFF" opacity="0.75"/>
      <circle cx="2135" cy="745" r="14" fill="#FFFFFF" opacity="0.75"/>
    </g>

    <!-- BENTO CARD 3 (Bottom-Right Clean Copy-Space Glass Card for Buyer Logo/Message) -->
    <g id="bento_card_bottom_right">
      <rect x="1876" y="1052" width="880" height="740" rx="56" fill="#03050D" opacity="0.36"/>
      <g clip-path="url(#bentoBotRClip)">
        <rect x="1860" y="1020" width="880" height="740" fill="#101A36" opacity="0.58"/>
        <circle cx="2220" cy="1520" r="660" fill="url(#orbCyan123)" opacity="0.52"/>
        <rect x="1860" y="1020" width="880" height="740" fill="url(#bentoGlass)"/>
      </g>
      <rect x="1860" y="1020" width="880" height="740" rx="56" fill="none" stroke="url(#bentoRim)" stroke-width="4.5"/>
      <!-- Clean Minimal UI Placeholders / Framing Dots (Leaves 80% open copy space!) -->
      <circle cx="1955" cy="1115" r="14" fill="#F472B6"/>
      <circle cx="2005" cy="1115" r="14" fill="#38BDF8"/>
      <circle cx="2055" cy="1115" r="14" fill="#FFFFFF" opacity="0.55"/>
      <rect x="1955" y="1645" width="320" height="14" rx="7" fill="#FFFFFF" opacity="0.38"/>
      <rect x="2575" y="1625" width="70" height="54" rx="27" fill="#FFFFFF" opacity="0.18"/>
      ${glassStar(2610, 1652, 18, '#FFFFFF', 0.9)}
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S124: IRIDESCENT HOLOGRAPHIC PRISM & LAYERED GLASS 2027 CARD
// ============================================================================
function buildS124() {
  const defs = `
    <linearGradient id="bgHolo124" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0E101A"/>
      <stop offset="50%" stop-color="#17162B"/>
      <stop offset="100%" stop-color="#0D121F"/>
    </linearGradient>
    <linearGradient id="prismRibbon1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38F2FF"/>
      <stop offset="48%" stop-color="#C084FC"/>
      <stop offset="100%" stop-color="#FF5CB8"/>
    </linearGradient>
    <linearGradient id="prismRibbon2" x1="100%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FDE047"/>
      <stop offset="50%" stop-color="#FF6B9D"/>
      <stop offset="100%" stop-color="#38BDF8"/>
    </linearGradient>
    <radialGradient id="holoGlowA" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FF5CB8" stop-opacity="0.72"/>
      <stop offset="52%" stop-color="#A855F7" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="#0E101A" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="holoGlowB" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#38F2FF" stop-opacity="0.72"/>
      <stop offset="52%" stop-color="#3B82F6" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#0E101A" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="holoRim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#67E8F9"/>
      <stop offset="35%" stop-color="#FFFFFF"/>
      <stop offset="68%" stop-color="#F472B6"/>
      <stop offset="100%" stop-color="#FDE047"/>
    </linearGradient>
    <linearGradient id="holoGlassFill" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.24"/>
      <stop offset="48%" stop-color="#E8F4FF" stop-opacity="0.09"/>
      <stop offset="100%" stop-color="#FCE7F3" stop-opacity="0.18"/>
    </linearGradient>
    <clipPath id="holoCardClip"><rect x="520" y="340" width="1960" height="1320" rx="64"/></clipPath>`;

  const body = `
  <g id="holographic_prism_glass_2027_card">
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#bgHolo124)"/>

    <!-- Ambient Holographic Glows & Sweeping Prismatic Glass Ribbons -->
    <circle cx="820" cy="540" r="880" fill="url(#holoGlowB)"/>
    <circle cx="2220" cy="1460" r="920" fill="url(#holoGlowA)"/>
    <!-- Sweeping Iridescent Ribbons Crossing Behind Card -->
    <path d="M -120 1580 C 560 1120, 1280 1480, 1940 760 C 2340 320, 2720 420, 3120 220" fill="none" stroke="url(#prismRibbon1)" stroke-width="145" stroke-linecap="round" opacity="0.82"/>
    <path d="M -120 520 C 620 820, 1180 280, 1860 980 C 2320 1460, 2680 1280, 3120 1540" fill="none" stroke="url(#prismRibbon2)" stroke-width="115" stroke-linecap="round" opacity="0.72"/>

    <!-- Back Tilted Translucent Glass Layer (gives multi-plane 3D glass depth!) -->
    <g transform="rotate(-4 1500 1000)">
      <rect x="520" y="340" width="1960" height="1320" rx="64" fill="#FFFFFF" opacity="0.08" stroke="url(#holoRim)" stroke-width="3.5" opacity="0.55"/>
    </g>

    <!-- Front Hero Frosted Prismatic Glass Card -->
    <g id="front_holographic_glass_card">
      <rect x="536" y="376" width="1960" height="1320" rx="64" fill="#04050B" opacity="0.45"/>
      <g clip-path="url(#holoCardClip)">
        <rect x="520" y="340" width="1960" height="1320" fill="#141428" opacity="0.62"/>
        <!-- Softened Refracted Ribbons inside Frosted Glass -->
        <circle cx="960" cy="640" r="880" fill="url(#holoGlowB)" opacity="0.52"/>
        <circle cx="2080" cy="1380" r="880" fill="url(#holoGlowA)" opacity="0.52"/>
        <rect x="520" y="340" width="1960" height="1320" fill="url(#holoGlassFill)"/>
        <!-- Specular Diagonal Prismatic Glare -->
        <polygon points="520,340 1520,340 980,1660 520,1660" fill="#FFFFFF" opacity="0.16"/>
      </g>
      <rect x="520" y="340" width="1960" height="1320" rx="64" fill="none" stroke="url(#holoRim)" stroke-width="6"/>

      <!-- Crisp Pearlescent Typography -->
      ${renderType('HAPPY NEW YEAR', 1500, 565, 0.56, '#FFFFFF', 12, 34, 0.94)}
      ${renderType('2027', 1510, 1022, 4.45, '#070812', 18, 28, 0.42)}
      ${renderType('2027', 1500, 1010, 4.45, '#FFFFFF', 16, 28, 0.98)}
      ${renderType('2027', 1495, 1004, 4.45, '#67E8F9', 5, 28, 0.72)}

      <!-- Prismatic Starlight Accents -->
      ${glassStar(1500, 1415, 48, '#FFFFFF', 0.95)}
      ${glassStar(790, 740, 46, '#67E8F9', 0.92)}
      ${glassStar(2210, 1265, 46, '#F472B6', 0.92)}
      <circle cx="1365" cy="1415" r="10" fill="#FDE047"/>
      <circle cx="1635" cy="1415" r="10" fill="#67E8F9"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S125: LUXURY EMERALD & CHAMPAGNE-GOLD FROSTED ARCH VIP 2027 CARD
// ============================================================================
function buildS125() {
  const defs = `
    <linearGradient id="bgEmer125" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#061410"/>
      <stop offset="50%" stop-color="#0C241D"/>
      <stop offset="100%" stop-color="#071612"/>
    </linearGradient>
    <radialGradient id="orbGold125" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#F7CF65" stop-opacity="0.88"/>
      <stop offset="46%" stop-color="#C99228" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="#061410" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="orbJade125" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#22B58B" stop-opacity="0.82"/>
      <stop offset="48%" stop-color="#116E54" stop-opacity="0.36"/>
      <stop offset="100%" stop-color="#061410" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="goldGlassRim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF5C8"/>
      <stop offset="38%" stop-color="#E2B249"/>
      <stop offset="72%" stop-color="#8A641B"/>
      <stop offset="100%" stop-color="#FFF0B8"/>
    </linearGradient>
    <linearGradient id="emerGlassFill" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF8E2" stop-opacity="0.20"/>
      <stop offset="50%" stop-color="#D1FAE5" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#FFF4CC" stop-opacity="0.16"/>
    </linearGradient>
    <clipPath id="archCardClip125">
      <path d="M 620 1740 L 620 820 C 620 420, 960 240, 1500 240 C 2040 240, 2380 420, 2380 820 L 2380 1740 Z"/>
    </clipPath>`;

  const archPath = `M 620 1740 L 620 820 C 620 420, 960 240, 1500 240 C 2040 240, 2380 420, 2380 820 L 2380 1740 Z`;

  const body = `
  <g id="emerald_gold_frosted_glass_2027_vip_card">
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#bgEmer125)"/>

    <!-- Glowing Champagne Gold & Emerald Aurora Spheres -->
    <circle cx="720" cy="480" r="880" fill="url(#orbJade125)"/>
    <circle cx="2280" cy="1480" r="920" fill="url(#orbGold125)"/>
    <circle cx="1500" cy="360" r="760" fill="url(#orbGold125)"/>
    <circle cx="620" cy="1540" r="680" fill="url(#orbJade125)"/>

    <!-- Elevation Shadow -->
    <path d="${archPath}" transform="translate(16, 28)" fill="#020806" opacity="0.45"/>

    <!-- Arch-Topped Frosted VIP Glass Card -->
    <g id="vip_frosted_arch_card">
      <g clip-path="url(#archCardClip125)">
        <rect x="600" y="220" width="1800" height="1540" fill="#0B221B" opacity="0.62"/>
        <circle cx="1500" cy="460" r="940" fill="url(#orbGold125)" opacity="0.52"/>
        <circle cx="880" cy="1440" r="880" fill="url(#orbJade125)" opacity="0.52"/>
        <rect x="600" y="220" width="1800" height="1540" fill="url(#emerGlassFill)"/>
        <!-- Diagonal Glass Specular Reflection -->
        <polygon points="620,240 1560,240 1020,1740 620,1740" fill="#FFFDF5" opacity="0.14"/>
      </g>

      <!-- Champagne-Gold Luminous Hairline Arch Borders -->
      <path d="${archPath}" fill="none" stroke="url(#goldGlassRim)" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M 656 1704 L 656 832 C 656 462, 982 282, 1500 282 C 2018 282, 2344 462, 2344 832 L 2344 1704 Z" fill="none" stroke="#FFF0B8" stroke-width="2" opacity="0.32" stroke-linejoin="round"/>

      <!-- Crown Starlight & VIP Typography -->
      ${glassStar(1500, 485, 68, '#FCE79C', 0.95)}
      ${glassStar(1325, 515, 28, '#FFFFFF', 0.78)}
      ${glassStar(1675, 515, 28, '#FFFFFF', 0.78)}

      ${renderType('HAPPY NEW YEAR', 1500, 725, 0.56, '#FFF7DF', 12, 34, 0.95)}

      <!-- Gleaming Champagne-Gold "2027" -->
      ${renderType('2027', 1510, 1122, 4.15, '#040F0B', 18, 28, 0.42)}
      ${renderType('2027', 1500, 1110, 4.15, '#F6CE68', 16, 28, 0.98)}
      ${renderType('2027', 1495, 1104, 4.15, '#FFFDF0', 5, 28, 0.78)}

      <!-- Bottom Copy-Space Gold Rule -->
      <rect x="980" y="1485" width="1040" height="3.5" fill="#F6CE68" opacity="0.55"/>
      <circle cx="980" cy="1487" r="9" fill="#F6CE68"/>
      <circle cx="1500" cy="1487" r="12" fill="#FFF7DF"/>
      <circle cx="2020" cy="1487" r="9" fill="#F6CE68"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

const ASSETS = [
  { id: 'S121', file: 'S121_dark_aurora_liquid_glass_2027_saas_card_vector.svg', build: buildS121, transparent: false },
  { id: 'S122', file: 'S122_light_champagne_rose_quartz_glass_2027_card_vector.svg', build: buildS122, transparent: false },
  { id: 'S123', file: 'S123_bento_grid_glassmorphism_2027_ui_card_vector.svg', build: buildS123, transparent: false },
  { id: 'S124', file: 'S124_holographic_prism_glass_2027_celebration_card_vector.svg', build: buildS124, transparent: false },
  { id: 'S125', file: 'S125_emerald_gold_frosted_glass_2027_vip_card_vector.svg', build: buildS125, transparent: false },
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
    const extUrls = (svg.match(/https?:\/\/[^\s"'<>]+/gi) || []).filter((u) => u !== 'http://www.w3.org/2000/svg');
    if (extUrls.length > 0) {
      throw new Error(`${item.file}: External URLs found: ${extUrls.join(', ')}`);
    }
    const outPath = path.join(OUT_DIR, item.file);
    fs.writeFileSync(outPath, svg, 'utf8');
    const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
    console.log(`PASS Gate 1: ${item.file} (${kb} KB) [6.00 MP, 0 <filter>, 0 <text>]`);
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
