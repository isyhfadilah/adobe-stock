import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_03');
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

// Helper: 8-point Islamic star polygon points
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

// Helper: Ornate Moroccan Fanoos Lantern (pure vector)
function fanoosLantern(cx, topY, scale = 1, goldGrad = 'url(#s11_gold)', glowGrad = 'url(#s11_glow)') {
  return `
    <g transform="translate(${cx},${topY}) scale(${scale})">
      <!-- Hanging Chain -->
      <line x1="0" y1="-600" x2="0" y2="0" stroke="#e5b85c" stroke-width="4" stroke-dasharray="10 6"/>
      <circle cx="0" cy="14" r="14" fill="none" stroke="${goldGrad}" stroke-width="5"/>
      <!-- Warm Radial Lantern Glow -->
      <circle cx="0" cy="240" r="210" fill="${glowGrad}"/>
      <!-- Top Spire & Onion Dome -->
      <path d="M 0 28 L 10 56 Q 68 84 82 135 L -82 135 Q -68 84 -10 56 Z" fill="${goldGrad}" stroke="#785312" stroke-width="3"/>
      <rect x="-94" y="135" width="188" height="20" rx="8" fill="${goldGrad}" stroke="#785312" stroke-width="3"/>
      <!-- Glowing Glass Body -->
      <polygon points="-78,155 78,155 62,330 -62,330" fill="#fef08a" opacity="0.92" stroke="${goldGrad}" stroke-width="6"/>
      <!-- Inner Arch Filigree Bars -->
      <path d="M -42 330 L -42 225 Q -42 182 0 168 Q 42 182 42 225 L 42 330" fill="none" stroke="#926314" stroke-width="5"/>
      <line x1="0" y1="155" x2="0" y2="330" stroke="#926314" stroke-width="4" opacity="0.7"/>
      <polygon points="${starPoints(0, 245, 22, 10, 8)}" fill="#ffffff" opacity="0.85"/>
      <!-- Lantern Base & Tassel Finial -->
      <rect x="-76" y="330" width="152" height="20" rx="8" fill="${goldGrad}" stroke="#785312" stroke-width="3"/>
      <polygon points="-60,350 60,350 28,390 -28,390" fill="${goldGrad}" stroke="#785312" stroke-width="3"/>
      <path d="M 0 390 L 10 420 L 0 448 L -10 420 Z" fill="${goldGrad}"/>
    </g>`;
}

// ============================================================================
// S11: Midnight Emerald & Gold Moorish Arch + Hanging Fanoos Lanterns Banner
// ============================================================================
function buildS11() {
  const defs = `
    <radialGradient id="s11_bg" cx="50%" cy="46%" r="68%">
      <stop offset="0%" stop-color="#0b4f4a"/>
      <stop offset="55%" stop-color="#05302f"/>
      <stop offset="100%" stop-color="#02191a"/>
    </radialGradient>
    <linearGradient id="s11_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff4c4"/>
      <stop offset="30%" stop-color="#e9be5f"/>
      <stop offset="65%" stop-color="#b68121"/>
      <stop offset="100%" stop-color="#f7dc8a"/>
    </linearGradient>
    <radialGradient id="s11_glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fde047" stop-opacity="0.55"/>
      <stop offset="45%" stop-color="#f59e0b" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
    </radialGradient>`;

  // Subtle background star field
  const stars = [
    [260, 260, 14], [420, 460, 10], [820, 220, 16], [1160, 180, 12],
    [1840, 190, 13], [2180, 230, 16], [2620, 310, 14], [2740, 560, 11],
    [320, 1680, 12], [2680, 1660, 12], [1500, 140, 18], [980, 380, 10], [2020, 380, 10],
  ];
  let starSvg = '';
  for (const [sx, sy, sr] of stars) {
    starSvg += `    <polygon points="${starPoints(sx, sy, sr, sr * 0.35, 8)}" fill="#fde68a" opacity="0.7"/>\n`;
  }

  // Subtle geometric lattice in top corners
  let cornerLattice = '';
  for (let i = 0; i < 4; i++) {
    const r = 120 + i * 75;
    cornerLattice += `    <circle cx="0" cy="0" r="${r}" fill="none" stroke="#e9be5f" stroke-width="1.5" opacity="0.16"/>\n`;
    cornerLattice += `    <circle cx="${W}" cy="0" r="${r}" fill="none" stroke="#e9be5f" stroke-width="1.5" opacity="0.16"/>\n`;
  }

  const body = `
  <g id="emerald_sky_bg">
    <rect width="${W}" height="${H}" fill="url(#s11_bg)"/>
${cornerLattice}
${starSvg}
  </g>

  <!-- GRAND POINTED MOORISH GOLDEN ARCHWAY FRAME (Generous Open Copy Space in Center) -->
  <g id="moorish_arch_frame">
    <!-- Outer Ornamental Border -->
    <rect x="90" y="90" width="2820" height="1820" rx="28" fill="none" stroke="url(#s11_gold)" stroke-width="6" opacity="0.85"/>
    <rect x="112" y="112" width="2776" height="1776" rx="20" fill="none" stroke="url(#s11_gold)" stroke-width="2" opacity="0.45"/>

    <!-- Left & Right Arch Pillar Silhouettes -->
    <path d="M 112 1888 L 112 112 L 1500 112 Q 1120 260 880 560 Q 720 760 720 1060 L 720 1888 Z" fill="#032122" opacity="0.58"/>
    <path d="M 2888 1888 L 2888 112 L 1500 112 Q 1880 260 2120 560 Q 2280 760 2280 1060 L 2280 1888 Z" fill="#032122" opacity="0.58"/>

    <!-- Double Pointed Islamic Arch Lines -->
    <path d="M 720 1888 L 720 1060 Q 720 760 880 560 Q 1120 260 1500 170 Q 1880 260 2120 560 Q 2280 760 2280 1060 L 2280 1888" fill="none" stroke="url(#s11_gold)" stroke-width="10"/>
    <path d="M 754 1888 L 754 1065 Q 754 780 908 588 Q 1138 300 1500 212 Q 1862 300 2092 588 Q 2246 780 2246 1065 L 2246 1888" fill="none" stroke="url(#s11_gold)" stroke-width="3.5" opacity="0.7"/>

    <!-- Apex Geometric Star Finial -->
    <polygon points="${starPoints(1500, 170, 38, 16, 8)}" fill="url(#s11_gold)"/>

    <!-- Corner Star Medallions -->
    <polygon points="${starPoints(170, 170, 34, 15, 8)}" fill="url(#s11_gold)" opacity="0.85"/>
    <polygon points="${starPoints(2830, 170, 34, 15, 8)}" fill="url(#s11_gold)" opacity="0.85"/>
    <polygon points="${starPoints(170, 1830, 34, 15, 8)}" fill="url(#s11_gold)" opacity="0.85"/>
    <polygon points="${starPoints(2830, 1830, 34, 15, 8)}" fill="url(#s11_gold)" opacity="0.85"/>
  </g>

  <!-- HANGING MOROCCAN FANOOS LANTERNS (Balanced Left & Right Framing) -->
  <g id="hanging_lanterns">
    ${fanoosLantern(430, 340, 1.05)}
    ${fanoosLantern(615, 580, 0.72)}
    ${fanoosLantern(2570, 340, 1.05)}
    ${fanoosLantern(2385, 580, 0.72)}
  </g>

  <!-- GOLDEN CRESCENT MOON AT UPPER ARCH CENTER -->
  <g id="crescent_moon">
    <circle cx="1500" cy="480" r="195" fill="url(#s11_glow)" opacity="0.5"/>
    <path d="M 1558 360 A 132 132 0 1 0 1558 600 A 104 104 0 1 1 1558 360 Z" fill="url(#s11_gold)"/>
    <polygon points="${starPoints(1568, 480, 28, 11, 8)}" fill="#fff4c4"/>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S12: Luxury Royal Sapphire & Champagne Gold Seamless Islamic Geometric Pattern
// ============================================================================
function buildS12() {
  const defs = `
    <linearGradient id="s12_bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b1d3a"/>
      <stop offset="50%" stop-color="#112b54"/>
      <stop offset="100%" stop-color="#08152b"/>
    </linearGradient>
    <linearGradient id="s12_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff1bd"/>
      <stop offset="35%" stop-color="#e5b85c"/>
      <stop offset="70%" stop-color="#b27e22"/>
      <stop offset="100%" stop-color="#f7dc8d"/>
    </linearGradient>
    <linearGradient id="s12_teal_facet" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#115e59"/>
      <stop offset="100%" stop-color="#0a3242"/>
    </linearGradient>
    <linearGradient id="s12_amber_facet" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#92400e"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>`;

  // Seamless 500x500 Islamic Khatam 8-point star + octagonal cross tessellation
  // 3000 / 500 = 6 columns, 2000 / 500 = 4 rows (perfectly tileable!)
  const tile = 500;
  let tiles = '';
  for (let row = 0; row <= 4; row++) {
    for (let col = 0; col <= 6; col++) {
      const cx = col * tile;
      const cy = row * tile;
      // Primary 8-point star at grid vertices
      tiles += `
      <g transform="translate(${cx},${cy})">
        <polygon points="${starPoints(0, 0, 178, 124, 8, 22.5)}" fill="url(#s12_teal_facet)" stroke="url(#s12_gold)" stroke-width="5"/>
        <polygon points="${starPoints(0, 0, 136, 72, 8, 0)}" fill="#0e254a" stroke="url(#s12_gold)" stroke-width="4.5"/>
        <polygon points="${starPoints(0, 0, 82, 42, 8, 22.5)}" fill="url(#s12_amber_facet)" stroke="url(#s12_gold)" stroke-width="3.5"/>
        <circle cx="0" cy="0" r="24" fill="url(#s12_gold)"/>
        <circle cx="0" cy="0" r="10" fill="#0b1d3a"/>
      </g>`;
    }
  }

  // Secondary interlocking rosettes at tile centers (250, 250) + connecting gold lattice
  let midTiles = '';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      const cx = col * tile + tile / 2;
      const cy = row * tile + tile / 2;
      midTiles += `
      <g transform="translate(${cx},${cy})">
        <!-- Connecting Gold Lattice Diamonds -->
        <polygon points="0,-250 250,0 0,250 -250,0" fill="none" stroke="url(#s12_gold)" stroke-width="4" opacity="0.55"/>
        <!-- Cross-bar petals -->
        <polygon points="0,-168 48,-82 0,-28 -48,-82" fill="#133863" stroke="url(#s12_gold)" stroke-width="3.5"/>
        <polygon points="0,168 48,82 0,28 -48,82" fill="#133863" stroke="url(#s12_gold)" stroke-width="3.5"/>
        <polygon points="-168,0 -82,-48 -28,0 -82,48" fill="#133863" stroke="url(#s12_gold)" stroke-width="3.5"/>
        <polygon points="168,0 82,-48 28,0 82,48" fill="#133863" stroke="url(#s12_gold)" stroke-width="3.5"/>
        <!-- Center 8-Point Rosette -->
        <polygon points="${starPoints(0, 0, 112, 58, 8, 22.5)}" fill="#0d2a4f" stroke="url(#s12_gold)" stroke-width="4.5"/>
        <polygon points="${starPoints(0, 0, 56, 26, 8, 0)}" fill="url(#s12_gold)"/>
        <circle cx="0" cy="0" r="14" fill="#0b1d3a"/>
      </g>`;
    }
  }

  const body = `
  <g id="sapphire_bg">
    <rect width="${W}" height="${H}" fill="url(#s12_bg)"/>
  </g>
  <g id="interlocking_mid_rosettes">
${midTiles}
  </g>
  <g id="primary_star_tessellation">
${tiles}
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S13: Pearl Ivory & Gold Minimalist Mosque Skyline & Luxury Greeting Frame
// ============================================================================
function buildS13() {
  const defs = `
    <radialGradient id="s13_bg" cx="50%" cy="40%" r="70%">
      <stop offset="0%" stop-color="#fffdf9"/>
      <stop offset="65%" stop-color="#f5efe3"/>
      <stop offset="100%" stop-color="#e8dcc8"/>
    </radialGradient>
    <linearGradient id="s13_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#e8c36b"/>
      <stop offset="35%" stop-color="#c99532"/>
      <stop offset="70%" stop-color="#a1711a"/>
      <stop offset="100%" stop-color="#dfc06e"/>
    </linearGradient>
    <linearGradient id="s13_dome_soft" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#e4cfa5"/>
      <stop offset="100%" stop-color="#cfb27c"/>
    </linearGradient>
    <linearGradient id="s13_dome_front" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#d4af5a"/>
      <stop offset="55%" stop-color="#b58429"/>
      <stop offset="100%" stop-color="#8b6116"/>
    </linearGradient>`;

  // Minaret helper
  function minaret(cx, baseY, h, w = 52, fill = 'url(#s13_dome_front)') {
    const topY = baseY - h;
    return `
    <g>
      <rect x="${cx - w / 2}" y="${topY + 95}" width="${w}" height="${h - 95}" fill="${fill}"/>
      <!-- Balcony ring -->
      <rect x="${cx - w * 0.72}" y="${topY + 135}" width="${w * 1.44}" height="18" rx="6" fill="url(#s13_gold)"/>
      <rect x="${cx - w * 0.65}" y="${topY + 255}" width="${w * 1.3}" height="16" rx="5" fill="url(#s13_gold)"/>
      <!-- Pointed Spire Cap -->
      <path d="M ${cx - w / 2} ${topY + 95} Q ${cx - w / 2} ${topY + 42} ${cx} ${topY} Q ${cx + w / 2} ${topY + 42} ${cx + w / 2} ${topY + 95} Z" fill="${fill}"/>
      <!-- Spire Finial -->
      <line x1="${cx}" y1="${topY}" x2="${cx}" y2="${topY - 42}" stroke="#c99532" stroke-width="5"/>
      <circle cx="${cx}" cy="${topY - 22}" r="7" fill="url(#s13_gold)"/>
    </g>`;
  }

  // Onion dome helper
  function onionDome(cx, baseY, rx, ry, fill = 'url(#s13_dome_front)') {
    return `
    <g>
      <path d="M ${cx - rx} ${baseY} C ${cx - rx * 1.08} ${baseY - ry * 0.58}, ${cx - rx * 0.35} ${baseY - ry * 0.85}, ${cx} ${baseY - ry} C ${cx + rx * 0.35} ${baseY - ry * 0.85}, ${cx + rx * 1.08} ${baseY - ry * 0.58}, ${cx + rx} ${baseY} Z" fill="${fill}"/>
      <line x1="${cx}" y1="${baseY - ry}" x2="${cx}" y2="${baseY - ry - 68}" stroke="#c99532" stroke-width="6"/>
      <circle cx="${cx}" cy="${baseY - ry - 32}" r="10" fill="url(#s13_gold)"/>
      <path d="M ${cx + 12} ${baseY - ry - 86} A 22 22 0 1 0 ${cx + 12} ${baseY - ry - 48} A 17 17 0 1 1 ${cx + 12} ${baseY - ry - 86} Z" fill="url(#s13_gold)"/>
    </g>`;
  }

  const body = `
  <g id="ivory_paper_bg">
    <rect width="${W}" height="${H}" fill="url(#s13_bg)"/>
    <!-- Subtle Large Concentric Halo behind Copy Space -->
    <circle cx="1500" cy="760" r="560" fill="none" stroke="url(#s13_gold)" stroke-width="2" opacity="0.22"/>
    <circle cx="1500" cy="760" r="520" fill="none" stroke="url(#s13_gold)" stroke-width="1.2" stroke-dasharray="10 10" opacity="0.28"/>
  </g>

  <!-- LUXURY DOUBLE-LINE GEOMETRIC BORDER FRAME -->
  <g id="luxury_frame">
    <rect x="110" y="110" width="2780" height="1780" fill="none" stroke="url(#s13_gold)" stroke-width="6"/>
    <rect x="136" y="136" width="2728" height="1728" fill="none" stroke="url(#s13_gold)" stroke-width="2.2" opacity="0.7"/>
    <!-- Geometric Corner Ornaments -->
    <polygon points="${starPoints(195, 195, 36, 15, 8)}" fill="url(#s13_gold)"/>
    <polygon points="${starPoints(2805, 195, 36, 15, 8)}" fill="url(#s13_gold)"/>
    <!-- Top Center Delicate Crescent & Star -->
    <path d="M 1538 228 A 56 56 0 1 0 1538 332 A 44 44 0 1 1 1538 228 Z" fill="url(#s13_gold)"/>
    <polygon points="${starPoints(1542, 280, 16, 7, 8)}" fill="url(#s13_gold)"/>
  </g>

  <!-- LAYERED ARCHITECTURAL MOSQUE SKYLINE (Bottom Third, Clean Copy Space Above) -->
  <g id="mosque_skyline_back" opacity="0.55">
    ${minaret(490, 1864, 620, 44, 'url(#s13_dome_soft)')}
    ${minaret(2510, 1864, 620, 44, 'url(#s13_dome_soft)')}
    ${onionDome(820, 1680, 175, 225, 'url(#s13_dome_soft)')}
    ${onionDome(2180, 1680, 175, 225, 'url(#s13_dome_soft)')}
    <rect x="440" y="1660" width="2120" height="204" fill="url(#s13_dome_soft)"/>
  </g>

  <g id="mosque_skyline_front">
    ${minaret(720, 1864, 720, 56, 'url(#s13_dome_front)')}
    ${minaret(2280, 1864, 720, 56, 'url(#s13_dome_front)')}
    ${onionDome(1080, 1640, 165, 210, 'url(#s13_dome_front)')}
    ${onionDome(1920, 1640, 165, 210, 'url(#s13_dome_front)')}
    <!-- Grand Central Dome -->
    ${onionDome(1500, 1595, 275, 330, 'url(#s13_dome_front)')}
    <!-- Main Mosque Facade Base -->
    <rect x="640" y="1595" width="1720" height="269" fill="url(#s13_dome_front)"/>
    <!-- Delicate Pointed Arch Arcade Cutouts along Facade -->
    <path d="M 1420 1864 L 1420 1735 Q 1420 1665 1500 1638 Q 1580 1665 1580 1735 L 1580 1864 Z" fill="#f5efe3"/>
    <path d="M 1180 1864 L 1180 1760 Q 1180 1705 1235 1685 Q 1290 1705 1290 1760 L 1290 1864 Z" fill="#f5efe3"/>
    <path d="M 1710 1864 L 1710 1760 Q 1710 1705 1765 1685 Q 1820 1705 1820 1760 L 1820 1864 Z" fill="#f5efe3"/>
    <path d="M 940 1864 L 940 1760 Q 940 1705 995 1685 Q 1050 1705 1050 1760 L 1050 1864 Z" fill="#f5efe3"/>
    <path d="M 1950 1864 L 1950 1760 Q 1950 1705 2005 1685 Q 2060 1705 2060 1760 L 2060 1864 Z" fill="#f5efe3"/>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S14: Festive Woven Ketupat Garland & Gold Crescent (Sage Olive Editorial)
// ============================================================================
function buildS14() {
  const defs = `
    <radialGradient id="s14_bg" cx="50%" cy="52%" r="68%">
      <stop offset="0%" stop-color="#f6faf6"/>
      <stop offset="65%" stop-color="#e3f0e5"/>
      <stop offset="100%" stop-color="#cde0d0"/>
    </radialGradient>
    <linearGradient id="s14_leaf_dark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2f7d4d"/>
      <stop offset="100%" stop-color="#1b5230"/>
    </linearGradient>
    <linearGradient id="s14_leaf_light" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#86cf72"/>
      <stop offset="100%" stop-color="#4ba14e"/>
    </linearGradient>
    <linearGradient id="s14_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="40%" stop-color="#eab308"/>
      <stop offset="100%" stop-color="#a16207"/>
    </linearGradient>`;

  // Woven Diamond Ketupat (pure geometric 3x3 woven palm-leaf lattice!)
  function wovenKetupat(cx, cy, size = 165, tiltDeg = 0) {
    const cell = size / 3;
    let weave = '';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const x = -size / 2 + c * cell;
        const y = -size / 2 + r * cell;
        const isLight = (r + c) % 2 === 0;
        weave += `        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(cell - 3).toFixed(1)}" height="${(cell - 3).toFixed(1)}" rx="5" fill="${isLight ? 'url(#s14_leaf_light)' : 'url(#s14_leaf_dark)'}" stroke="#144025" stroke-width="2.5"/>\n`;
      }
    }
    return `
    <g transform="translate(${cx},${cy}) rotate(${tiltDeg})">
      <!-- Top Hanging Ribbon Loop -->
      <path d="M -14 ${(-size * 0.72).toFixed(1)} L 0 ${(-size * 1.15).toFixed(1)} L 14 ${(-size * 0.72).toFixed(1)}" fill="none" stroke="url(#s14_gold)" stroke-width="7" stroke-linejoin="round"/>
      <!-- Bottom Twin Palm-Leaf Tails -->
      <path d="M -12 ${(size * 0.68).toFixed(1)} Q -48 ${(size * 1.05).toFixed(1)} -72 ${(size * 1.28).toFixed(1)} L -44 ${(size * 1.34).toFixed(1)} Q -24 ${(size * 1.08).toFixed(1)} 0 ${(size * 0.74).toFixed(1)} Z" fill="url(#s14_leaf_light)" stroke="#144025" stroke-width="3"/>
      <path d="M 12 ${(size * 0.68).toFixed(1)} Q 48 ${(size * 1.05).toFixed(1)} 72 ${(size * 1.28).toFixed(1)} L 44 ${(size * 1.34).toFixed(1)} Q 24 ${(size * 1.08).toFixed(1)} 0 ${(size * 0.74).toFixed(1)} Z" fill="url(#s14_leaf_dark)" stroke="#144025" stroke-width="3"/>
      <!-- Rotated 45-degree Woven Diamond Body -->
      <g transform="rotate(45)">
        <rect x="${(-size / 2 - 6).toFixed(1)}" y="${(-size / 2 - 6).toFixed(1)}" width="${(size + 12).toFixed(1)}" height="${(size + 12).toFixed(1)}" rx="14" fill="#144025"/>
${weave}
      </g>
    </g>`;
  }

  const body = `
  <g id="sage_editorial_bg">
    <rect width="${W}" height="${H}" fill="url(#s14_bg)"/>
    <!-- Subtle Geometric Islamic Border Frame -->
    <rect x="95" y="95" width="2810" height="1810" rx="34" fill="none" stroke="#2f7d4d" stroke-width="4" opacity="0.35"/>
    <rect x="120" y="120" width="2760" height="1760" rx="26" fill="none" stroke="url(#s14_gold)" stroke-width="2.5" opacity="0.65"/>
  </g>

  <!-- FESTIVE HANGING GOLD GARLAND CURVES -->
  <g id="garland_ribbons" fill="none" stroke="url(#s14_gold)" stroke-width="6">
    <path d="M 120 260 Q 800 540 1500 220 Q 2200 540 2880 260"/>
    <path d="M 120 310 Q 800 590 1500 270 Q 2200 590 2880 310" stroke-width="2.5" stroke-dasharray="12 10" opacity="0.7"/>
  </g>

  <!-- HANGING WOVEN KETUPAT SYMMETRICAL TRIO (Left & Right) -->
  <g id="ketupat_garland">
    <!-- Left pair -->
    <line x1="480" y1="365" x2="480" y2="515" stroke="#d49e1c" stroke-width="5" stroke-dasharray="9 6"/>
    ${wovenKetupat(480, 695, 165, -8)}
    <line x1="870" y1="398" x2="870" y2="605" stroke="#d49e1c" stroke-width="5" stroke-dasharray="9 6"/>
    ${wovenKetupat(870, 745, 128, 6)}

    <!-- Right pair -->
    <line x1="2520" y1="365" x2="2520" y2="515" stroke="#d49e1c" stroke-width="5" stroke-dasharray="9 6"/>
    ${wovenKetupat(2520, 695, 165, 8)}
    <line x1="2130" y1="398" x2="2130" y2="605" stroke="#d49e1c" stroke-width="5" stroke-dasharray="9 6"/>
    ${wovenKetupat(2130, 745, 128, -6)}
  </g>

  <!-- TOP CENTER SCULPTED GOLD CRESCENT & STARS -->
  <g id="center_crescent">
    <line x1="1500" y1="220" x2="1500" y2="305" stroke="#d49e1c" stroke-width="5"/>
    <path d="M 1572 308 A 145 145 0 1 0 1572 572 A 116 116 0 1 1 1572 308 Z" fill="url(#s14_gold)" stroke="#854d0e" stroke-width="3.5"/>
    <polygon points="${starPoints(1585, 440, 34, 14, 8)}" fill="url(#s14_gold)"/>
    <polygon points="${starPoints(1220, 320, 22, 9, 8)}" fill="url(#s14_gold)" opacity="0.8"/>
    <polygon points="${starPoints(1780, 320, 22, 9, 8)}" fill="url(#s14_gold)" opacity="0.8"/>
  </g>

  <!-- BOTTOM CORNER BOTANICAL GEOMETRIC MEDALLIONS (Clean Lower-Center Copy Space) -->
  <g id="bottom_accents">
    <polygon points="${starPoints(230, 1770, 56, 26, 8)}" fill="url(#s14_leaf_dark)" opacity="0.85"/>
    <polygon points="${starPoints(230, 1770, 30, 13, 8, 22.5)}" fill="url(#s14_gold)"/>
    <polygon points="${starPoints(2770, 1770, 56, 26, 8)}" fill="url(#s14_leaf_dark)" opacity="0.85"/>
    <polygon points="${starPoints(2770, 1770, 30, 13, 8, 22.5)}" fill="url(#s14_gold)"/>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S15: Royal Burgundy & Rose-Gold 16-Fold Islamic Mandala & Crescent Emblem
// ============================================================================
function buildS15() {
  const defs = `
    <radialGradient id="s15_bg" cx="50%" cy="50%" r="65%">
      <stop offset="0%" stop-color="#581031"/>
      <stop offset="55%" stop-color="#35081d"/>
      <stop offset="100%" stop-color="#19030e"/>
    </radialGradient>
    <linearGradient id="s15_rosegold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff0e6"/>
      <stop offset="30%" stop-color="#f3b79a"/>
      <stop offset="65%" stop-color="#c97b5d"/>
      <stop offset="100%" stop-color="#fde1cf"/>
    </linearGradient>
    <linearGradient id="s15_champagne" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff7d6"/>
      <stop offset="38%" stop-color="#eab963"/>
      <stop offset="75%" stop-color="#b47b21"/>
      <stop offset="100%" stop-color="#f9df97"/>
    </linearGradient>
    <radialGradient id="s15_halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.3"/>
      <stop offset="60%" stop-color="#e11d48" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="#19030e" stop-opacity="0"/>
    </radialGradient>`;

  // 16-Fold Concentric Islamic Rose-Mandala Petals (pure math geometry)
  const cx = 1500;
  const cy = 1000;
  let petalsOuter = '';
  let petalsMid = '';
  let dotsRing = '';
  for (let i = 0; i < 16; i++) {
    const deg = i * 22.5;
    petalsOuter += `      <path d="M 0 -760 Q 74 -610 0 -460 Q -74 -610 0 -760 Z" fill="#470c27" stroke="url(#s15_rosegold)" stroke-width="4" transform="rotate(${deg})"/>\n`;
    petalsMid += `      <path d="M 0 -610 Q 56 -485 0 -375 Q -56 -485 0 -610 Z" fill="none" stroke="url(#s15_champagne)" stroke-width="3.5" transform="rotate(${deg + 11.25})"/>\n`;
    const rad = ((deg + 11.25) * Math.PI) / 180;
    const dx = (Math.cos(rad) * 805).toFixed(1);
    const dy = (Math.sin(rad) * 805).toFixed(1);
    dotsRing += `      <circle cx="${dx}" cy="${dy}" r="11" fill="url(#s15_champagne)"/>\n`;
  }

  const body = `
  <g id="burgundy_velvet_bg">
    <rect width="${W}" height="${H}" fill="url(#s15_bg)"/>
    <circle cx="${cx}" cy="${cy}" r="940" fill="url(#s15_halo)"/>
    <!-- Delicate Corner Framing Lines -->
    <rect x="90" y="90" width="2820" height="1820" rx="28" fill="none" stroke="url(#s15_rosegold)" stroke-width="3.5" opacity="0.45"/>
  </g>

  <!-- 16-FOLD ISLAMIC GEOMETRIC MANDALA MEDALLION -->
  <g id="mandala_medallion" transform="translate(${cx},${cy})">
    <!-- Outer Lace Rings -->
    <circle cx="0" cy="0" r="835" fill="none" stroke="url(#s15_rosegold)" stroke-width="3" stroke-dasharray="14 10" opacity="0.6"/>
    <circle cx="0" cy="0" r="760" fill="none" stroke="url(#s15_champagne)" stroke-width="4" opacity="0.75"/>
${dotsRing}
${petalsOuter}
${petalsMid}
    <!-- 16-Pointed Star Ring -->
    <polygon points="${starPoints(0, 0, 520, 410, 16, 0)}" fill="#2b0617" stroke="url(#s15_champagne)" stroke-width="5"/>
    <circle cx="0" cy="0" r="392" fill="#210412" stroke="url(#s15_rosegold)" stroke-width="6"/>
    <circle cx="0" cy="0" r="365" fill="none" stroke="url(#s15_champagne)" stroke-width="2.5" stroke-dasharray="8 8" opacity="0.75"/>
  </g>

  <!-- HERO SCULPTED GOLDEN CRESCENT MOON & MINI LANTERN CHARM -->
  <g id="hero_crescent_emblem">
    <!-- Main Beveled Crescent -->
    <path d="M 1625 725 A 285 285 0 1 0 1625 1275 A 226 226 0 1 1 1625 725 Z" fill="url(#s15_champagne)" stroke="#fff7d6" stroke-width="5"/>
    <!-- Inner Filigree Rim on Crescent -->
    <path d="M 1575 760 A 250 250 0 1 0 1575 1240" fill="none" stroke="#8c5a12" stroke-width="3" opacity="0.5"/>

    <!-- Hanging Mini Lantern Inside Crescent Curve -->
    <g transform="translate(1585, 865)">
      <line x1="0" y1="-125" x2="0" y2="0" stroke="#eab963" stroke-width="4"/>
      <path d="M 0 0 L 14 26 Q 48 44 56 76 L -56 76 Q -48 44 -14 26 Z" fill="url(#s15_champagne)"/>
      <polygon points="-46,76 46,76 36,192 -36,192" fill="#fef08a" stroke="url(#s15_champagne)" stroke-width="5"/>
      <path d="M -24 192 L -24 126 Q -24 96 0 86 Q 24 96 24 126 L 24 192" fill="none" stroke="#926314" stroke-width="4"/>
      <polygon points="-42,192 42,192 20,226 -20,226" fill="url(#s15_champagne)"/>
      <path d="M 0 226 L 9 252 L 0 274 L -9 252 Z" fill="url(#s15_rosegold)"/>
    </g>

    <!-- Twin Accent 8-Point Stars -->
    <polygon points="${starPoints(1715, 920, 32, 13, 8)}" fill="url(#s15_champagne)"/>
    <polygon points="${starPoints(1690, 1085, 22, 9, 8)}" fill="url(#s15_rosegold)"/>
  </g>
`;
  return wrapSvg(defs, body);
}

const ASSETS = [
  { id: 'S11', file: 'S11_ramadan_hanging_gold_lanterns_arch_banner_vector.svg', build: buildS11 },
  { id: 'S12', file: 'S12_islamic_seamless_geometric_star_pattern_vector.svg', build: buildS12 },
  { id: 'S13', file: 'S13_eid_mubarak_ivory_gold_mosque_silhouette_frame_vector.svg', build: buildS13 },
  { id: 'S14', file: 'S14_ramadan_ketupat_crescent_festive_garland_vector.svg', build: buildS14 },
  { id: 'S15', file: 'S15_ramadan_crescent_moon_ornate_mandala_emblem_vector.svg', build: buildS15 },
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
      await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;overflow:hidden;background:#000;"><div style="width:1500px;height:1000px;">${svgContent.replace(`width="${W}" height="${H}"`, 'width="1500" height="1000"')}</div></body></html>`, { waitUntil: 'load' });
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
