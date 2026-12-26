import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_17');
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
function pineSprigSvg(x, y, len, rotDeg, cDark = '#1A4837', cMid = '#2E7257', ink = '#14241E', sw = 3.8) {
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

// ============================================================================
// S81: BRASS & CRYSTAL GLASS WINTER ALPINE SNOW GLOBE HERO
// ============================================================================
function buildS81() {
  const ink = '#1F1714';
  const defs = `
    <radialGradient id="alpineSky" cx="42%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#B9D9F2"/>
      <stop offset="48%" stop-color="#5A89B8"/>
      <stop offset="86%" stop-color="#27476E"/>
      <stop offset="100%" stop-color="#172D4A"/>
    </radialGradient>
    <linearGradient id="walnutBase" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#4A2315"/>
      <stop offset="28%" stop-color="#7B3E25"/>
      <stop offset="56%" stop-color="#5B2C19"/>
      <stop offset="82%" stop-color="#87462B"/>
      <stop offset="100%" stop-color="#3A1A0E"/>
    </linearGradient>
    <linearGradient id="brassMetal" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#9A6B19"/>
      <stop offset="26%" stop-color="#F7DF95"/>
      <stop offset="54%" stop-color="#D49E34"/>
      <stop offset="80%" stop-color="#FAE6A6"/>
      <stop offset="100%" stop-color="#855812"/>
    </linearGradient>
    <linearGradient id="snowDrift" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="68%" stop-color="#E6F0F8"/>
      <stop offset="100%" stop-color="#C2D5E6"/>
    </linearGradient>
    <linearGradient id="cabinWood" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#9C5B35"/>
      <stop offset="58%" stop-color="#753E21"/>
      <stop offset="100%" stop-color="#4D2612"/>
    </linearGradient>
    <radialGradient id="windowGlow" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="#FFFCE0"/>
      <stop offset="55%" stop-color="#FFD468"/>
      <stop offset="100%" stop-color="#E08B28"/>
    </radialGradient>
    <clipPath id="globeClip">
      <circle cx="1500" cy="795" r="548"/>
    </clipPath>`;

  // Stylized Pine Tree inside snow globe
  function alpineTree(tx, ty, s, cBody = '#1E543E') {
    return `<g transform="translate(${tx},${ty}) scale(${s})">
      <rect x="-14" y="0" width="28" height="44" fill="#542B17" stroke="${ink}" stroke-width="5"/>
      <polygon points="0,-168 -86,-42 86,-42" fill="${cBody}" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
      <polygon points="0,-232 -70,-112 70,-112" fill="${cBody}" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
      <polygon points="0,-288 -50,-182 50,-182" fill="${cBody}" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
      <!-- Snow caps on branches -->
      <path d="M 0 -288 L -28 -228 Q 0 -216 28 -228 Z" fill="#FFFFFF"/>
      <path d="M -52 -142 Q 0 -128 52 -142 L 62 -124 Q 0 -110 -62 -124 Z" fill="#FFFFFF" opacity="0.9"/>
    </g>`;
  }

  // Deterministic falling snow particles inside globe
  const flakes = [
    [1180, 520, 10], [1260, 420, 13], [1370, 355, 9], [1510, 330, 12], [1645, 375, 11],
    [1765, 465, 13], [1845, 585, 9], [1115, 655, 11], [1225, 605, 8], [1340, 520, 10],
    [1465, 455, 14], [1595, 505, 9], [1710, 595, 12], [1820, 710, 10], [1085, 800, 8],
    [1290, 720, 7], [1655, 700, 8], [1415, 585, 8], [1555, 410, 7], [1780, 620, 7],
  ];
  const flakesSvg = flakes.map(([fx, fy, fr]) => `<circle cx="${fx}" cy="${fy}" r="${fr}" fill="#FFFFFF" opacity="0.88"/>`).join('');

  const body = `
  <g id="antique_brass_winter_snow_globe_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1728" rx="455" ry="52" fill="#1F1714" opacity="0.16"/>

    <!-- Crystal Glass Sphere Interior (Clipped) -->
    <g id="snow_globe_sphere">
      <circle cx="1500" cy="795" r="564" fill="url(#alpineSky)" stroke="${ink}" stroke-width="11"/>
      <g clip-path="url(#globeClip)">
        <!-- Distant Snow-Capped Alpine Mountain Peaks -->
        <polygon points="940,1080 1240,685 1545,1080" fill="#3B628F" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="1240,685 1148,808 1212,785 1248,822 1288,788 1332,808" fill="#E8F3FB"/>
        <polygon points="1410,1080 1725,650 2060,1080" fill="#2E517A" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="1725,650 1625,786 1686,764 1732,804 1776,766 1825,786" fill="#E8F3FB"/>

        <!-- Glowing Winter Crescent Moon & Stars -->
        <path d="M 1665 445 C 1618 455, 1595 505, 1615 548 C 1635 588, 1686 602, 1724 578 C 1686 575, 1656 544, 1656 504 C 1656 478, 1658 458, 1665 445 Z" fill="#FFF3BD"/>
        <circle cx="1320" cy="435" r="7" fill="#FFF3BD"/>
        <circle cx="1455" cy="390" r="9" fill="#FFF3BD"/>

        <!-- Back Snow Hills -->
        <path d="M 920 1055 Q 1240 945 1545 1025 Q 1785 955 2080 1045 L 2080 1380 L 920 1380 Z" fill="url(#snowDrift)" stroke="${ink}" stroke-width="6"/>

        <!-- Evergreen Alpine Pines -->
        ${alpineTree(1195, 1048, 0.92, '#1A4B38')}
        ${alpineTree(1305, 1015, 0.72, '#245F47')}
        ${alpineTree(1795, 1042, 0.95, '#1A4B38')}
        ${alpineTree(1692, 1012, 0.68, '#245F47')}

        <!-- Cozy Alpine Timber Cabin -->
        <g id="alpine_cabin" transform="translate(1500, 965)">
          <!-- Stone Chimney & Puff of Smoke -->
          <rect x="74" y="-168" width="46" height="96" rx="5" fill="#7D6B62" stroke="${ink}" stroke-width="6.5"/>
          <circle cx="98" cy="-196" r="16" fill="#FFFFFF" opacity="0.72"/>
          <circle cx="114" cy="-226" r="22" fill="#FFFFFF" opacity="0.58"/>
          <!-- Timber Walls -->
          <path d="M -148 -18 L 0 -142 L 148 -18 L 148 135 L -148 135 Z" fill="url(#cabinWood)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
          <!-- Timber Log Seams -->
          <line x1="-142" y1="22" x2="142" y2="22" stroke="${ink}" stroke-width="4" opacity="0.45"/>
          <line x1="-142" y1="62" x2="142" y2="62" stroke="${ink}" stroke-width="4" opacity="0.45"/>
          <line x1="-142" y1="102" x2="142" y2="102" stroke="${ink}" stroke-width="4" opacity="0.45"/>
          <!-- Thick Snow-Covered Pitched Roof -->
          <path d="M -184 2 L 0 -164 L 184 2 L 160 28 L 0 -116 L -160 28 Z" fill="#FFFFFF" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
          <!-- Glowing Warm Windows & Arched Door -->
          <path d="M -36 135 L -36 48 A 36 36 0 0 1 36 48 L 36 135 Z" fill="#4A2112" stroke="${ink}" stroke-width="6.5"/>
          <circle cx="18" cy="96" r="5" fill="#F2C864"/>
          <rect x="-118" y="28" width="54" height="58" rx="8" fill="url(#windowGlow)" stroke="${ink}" stroke-width="6"/>
          <rect x="64" y="28" width="54" height="58" rx="8" fill="url(#windowGlow)" stroke="${ink}" stroke-width="6"/>
          <path d="M -91 28 L -91 86 M -118 57 L -64 57 M 91 28 L 91 86 M 64 57 L 118 57" stroke="${ink}" stroke-width="4.5"/>
          <!-- Attic Warm Round Window -->
          <circle cx="0" cy="-64" r="24" fill="url(#windowGlow)" stroke="${ink}" stroke-width="5.5"/>
        </g>

        <!-- Foreground Snow Drift Bank -->
        <path d="M 920 1105 Q 1245 1042 1500 1108 Q 1755 1048 2080 1105 L 2080 1390 L 920 1390 Z" fill="url(#snowDrift)" stroke="${ink}" stroke-width="6"/>

        <!-- Falling Snowflakes -->
        ${flakesSvg}

        <!-- Optical Crystal Glass Specular Reflections (Top-Left 315° Key Light) -->
        <path d="M 1032 695 C 1068 485, 1218 338, 1418 292 C 1272 365, 1142 508, 1088 712 Z" fill="#FFFFFF" opacity="0.46"/>
        <ellipse cx="1152" cy="495" rx="34" ry="82" fill="#FFFFFF" opacity="0.52" transform="rotate(38 1152 495)"/>
        <path d="M 1938 945 C 1898 1118, 1765 1235, 1605 1285" fill="none" stroke="#D8ECFA" stroke-width="14" stroke-linecap="round" opacity="0.38"/>
      </g>

      <!-- Crisp Outer Crystal Glass Contour -->
      <circle cx="1500" cy="795" r="564" fill="none" stroke="${ink}" stroke-width="11"/>
    </g>

    <!-- Carved Walnut & Brushed Brass Pedestal Base -->
    <g id="walnut_brass_pedestal">
      <!-- Upper Brass Collar Ring -->
      <path d="M 1138 1238 L 1862 1238 L 1892 1315 L 1108 1315 Z" fill="url(#brassMetal)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <!-- Carved Walnut Curved Plinth Body -->
      <path d="M 1118 1315 L 1882 1315 C 1898 1435, 1935 1525, 1968 1618 L 1032 1618 C 1065 1525, 1102 1435, 1118 1315 Z" fill="url(#walnutBase)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
      <!-- Lower Brass Foot Molding -->
      <rect x="1008" y="1615" width="984" height="58" rx="18" fill="url(#brassMetal)" stroke="${ink}" stroke-width="10"/>
      <rect x="1048" y="1673" width="904" height="32" rx="10" fill="url(#walnutBase)" stroke="${ink}" stroke-width="9"/>

      <!-- Blank Engraved Brass Plaque on Front of Base (Zero text — ready for buyer logo/year!) -->
      <path d="M 1315 1396 L 1685 1396 C 1705 1396, 1720 1412, 1720 1432 L 1720 1512 C 1720 1532, 1705 1548, 1685 1548 L 1315 1548 C 1295 1548, 1280 1532, 1280 1512 L 1280 1432 C 1280 1412, 1295 1396, 1315 1396 Z" fill="url(#brassMetal)" stroke="${ink}" stroke-width="8"/>
      <rect x="1300" y="1414" width="400" height="116" rx="16" fill="none" stroke="#855812" stroke-width="4"/>
      <circle cx="1316" cy="1472" r="7" fill="${ink}"/>
      <circle cx="1684" cy="1472" r="7" fill="${ink}"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S82: ART-DECO CHAMPAGNE GOLD & MIDNIGHT PINE RECTANGULAR GREETING FRAME
// ============================================================================
function buildS82() {
  const ink = '#10221D';
  const defs = `
    <linearGradient id="decoGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF2C2"/>
      <stop offset="32%" stop-color="#E2B95B"/>
      <stop offset="68%" stop-color="#B68526"/>
      <stop offset="100%" stop-color="#F6DC8C"/>
    </linearGradient>
    <linearGradient id="midnightPine" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1D4B3B"/>
      <stop offset="55%" stop-color="#113227"/>
      <stop offset="100%" stop-color="#091D16"/>
    </linearGradient>`;

  // Art-Deco Corner Fan Ornament (drawn at 0,0 oriented for top-left, then mirrored to all 4 corners!)
  function decoCorner(cx, cy, sx, sy) {
    return `<g transform="translate(${cx},${cy}) scale(${sx},${sy})">
      <!-- Stepped Deco Corner Bracket -->
      <path d="M 0 185 L 0 0 L 185 0 L 185 48 L 48 48 L 48 185 Z" fill="url(#midnightPine)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <path d="M 18 168 L 18 18 L 168 18" fill="none" stroke="url(#decoGold)" stroke-width="7" stroke-linejoin="round"/>
      <!-- Radiating Art-Deco Sunburst Fan -->
      <path d="M 48 48 L 148 48 A 100 100 0 0 1 48 148 Z" fill="url(#decoGold)" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M 48 48 L 138 78 M 48 48 L 118 118 M 48 48 L 78 138" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
      <path d="M 48 48 L 96 48 A 48 48 0 0 1 48 96 Z" fill="url(#midnightPine)" stroke="${ink}" stroke-width="6"/>
      <circle cx="64" cy="64" r="9" fill="#FFF2C2"/>
      <!-- Subtle ruby corner jewel -->
      <circle cx="24" cy="24" r="12" fill="#962436" stroke="${ink}" stroke-width="4.5"/>
    </g>`;
  }

  // Symmetrical Art-Deco Diamond Crest (for top & bottom center)
  function centerCrest(cx, cy, rot = 0, withPine = false) {
    const sprigs = withPine
      ? `${pineSprigSvg(-115, 0, 140, -90, '#1A4837', '#357E60', ink, 3.6)}${pineSprigSvg(115, 0, 140, 90, '#1A4837', '#357E60', ink, 3.6)}`
      : '';
    return `<g transform="translate(${cx},${cy}) rotate(${rot})">
      ${sprigs}
      <polygon points="0,-62 128,0 0,62 -128,0" fill="url(#midnightPine)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <polygon points="0,-42 92,0 0,42 -92,0" fill="none" stroke="url(#decoGold)" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 0 -30 Q 6 -6 30 0 Q 6 6 0 30 Q -6 6 -30 0 Q -6 -6 0 -30 Z" fill="url(#decoGold)" stroke="${ink}" stroke-width="4"/>
      <circle cx="-158" cy="0" r="11" fill="url(#decoGold)" stroke="${ink}" stroke-width="4.5"/>
      <circle cx="158" cy="0" r="11" fill="url(#decoGold)" stroke="${ink}" stroke-width="4.5"/>
    </g>`;
  }

  // Hollow Rectangular Double Stepped Frame (55% empty transparent copy-space interior!)
  const body = `
  <g id="art_deco_holiday_copy_space_frame">
    <!-- Outer Architectural Midnight Pine & Gold Border -->
    <g id="deco_frame_rails">
      <rect x="330" y="210" width="2340" height="1580" fill="none" stroke="${ink}" stroke-width="26" stroke-linejoin="round"/>
      <rect x="330" y="210" width="2340" height="1580" fill="none" stroke="url(#midnightPine)" stroke-width="16" stroke-linejoin="round"/>
      <rect x="330" y="210" width="2340" height="1580" fill="none" stroke="url(#decoGold)" stroke-width="6" stroke-linejoin="round"/>

      <!-- Middle Champagne Gold Rail -->
      <rect x="392" y="272" width="2216" height="1456" fill="none" stroke="${ink}" stroke-width="14" stroke-linejoin="round"/>
      <rect x="392" y="272" width="2216" height="1456" fill="none" stroke="url(#decoGold)" stroke-width="7.5" stroke-linejoin="round"/>

      <!-- Inner Hairline Dashed Accent -->
      <rect x="434" y="314" width="2132" height="1372" fill="none" stroke="#2D6A52" stroke-width="4" stroke-dasharray="18 14"/>
    </g>

    <!-- 4 Mirrored Art-Deco Corner Fans & Pine Accents -->
    <g id="deco_corners">
      ${decoCorner(318, 198, 1, 1)}
      ${decoCorner(2682, 198, -1, 1)}
      ${decoCorner(318, 1802, 1, -1)}
      ${decoCorner(2682, 1802, -1, -1)}
    </g>

    <!-- Top, Bottom & Side Center Art-Deco Diamond Crests -->
    <g id="deco_center_crests">
      ${centerCrest(1500, 240, 0, true)}
      ${centerCrest(1500, 1760, 0, true)}
      ${centerCrest(360, 1000, 90)}
      ${centerCrest(2640, 1000, 90)}
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S83: ARTISANAL HOLIDAY SPICED BUNDT CAKE WITH CRANBERRIES & ROSEMARY HERO
// ============================================================================
function buildS83() {
  const ink = '#281811';
  const defs = `
    <linearGradient id="cakeSpice" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#7B3E1C"/>
      <stop offset="28%" stop-color="#BC6F3A"/>
      <stop offset="56%" stop-color="#A65A2B"/>
      <stop offset="82%" stop-color="#C87C44"/>
      <stop offset="100%" stop-color="#6B3416"/>
    </linearGradient>
    <linearGradient id="cakeRidgeShadow" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#6B3214" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#3E1B0A" stop-opacity="0.15"/>
    </linearGradient>
    <linearGradient id="vanillaGlaze" x1="0%" y1="0%" x2="100%" y2="20%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="48%" stop-color="#FDF8EE"/>
      <stop offset="100%" stop-color="#EBDCBF"/>
    </linearGradient>
    <linearGradient id="ceramicStand" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#D4C5AE"/>
      <stop offset="32%" stop-color="#FAF4E8"/>
      <stop offset="68%" stop-color="#E7DAC5"/>
      <stop offset="100%" stop-color="#B9A68B"/>
    </linearGradient>
    <radialGradient id="cranberryGrad" cx="35%" cy="32%" r="65%">
      <stop offset="0%" stop-color="#E85A6C"/>
      <stop offset="50%" stop-color="#A61D33"/>
      <stop offset="100%" stop-color="#630E1C"/>
    </radialGradient>`;

  // Rosemary Sprig Helper
  function rosemarySprig(x, y, len, rotDeg) {
    let out = `<g transform="translate(${x},${y}) rotate(${rotDeg})">`;
    out += `<path d="M 0 0 Q 8 ${-len * 0.5} 0 ${-len}" fill="none" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>`;
    out += `<path d="M 0 0 Q 8 ${-len * 0.5} 0 ${-len}" fill="none" stroke="#3B7053" stroke-width="4.5" stroke-linecap="round"/>`;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8.8;
      const py = -len * t;
      const l = (1 - t * 0.35) * 52;
      out += `<path d="M 0 ${py.toFixed(1)} Q ${(-l * 0.6).toFixed(1)} ${(py - 12).toFixed(1)} ${(-l).toFixed(1)} ${(py - 32).toFixed(1)} Q ${(-l * 0.4).toFixed(1)} ${(py - 28).toFixed(1)} 0 ${(py - 8).toFixed(1)} Z" fill="#3B7A57" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>`;
      out += `<path d="M 0 ${py.toFixed(1)} Q ${(l * 0.6).toFixed(1)} ${(py - 12).toFixed(1)} ${(l).toFixed(1)} ${(py - 32).toFixed(1)} Q ${(l * 0.4).toFixed(1)} ${(py - 28).toFixed(1)} 0 ${(py - 8).toFixed(1)} Z" fill="#2A6143" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>`;
    }
    out += `</g>`;
    return out;
  }

  // Glossy Cranberry Helper
  function cranberry(cx, cy, r) {
    return `<g>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#cranberryGrad)" stroke="${ink}" stroke-width="5.5"/>
      <circle cx="${cx - r * 0.3}" cy="${cy - r * 0.32}" r="${(r * 0.28).toFixed(1)}" fill="#FFFFFF" opacity="0.82"/>
    </g>`;
  }

  const body = `
  <g id="holiday_spiced_bundt_cake_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1725" rx="465" ry="56" fill="#281811" opacity="0.15"/>

    <!-- Artisanal Ceramic Pedestal Cake Stand -->
    <g id="ceramic_cake_stand">
      <!-- Pedestal Foot -->
      <path d="M 1225 1662 C 1275 1612, 1385 1575, 1418 1442 L 1582 1442 C 1615 1575, 1725 1612, 1775 1662 C 1775 1692, 1652 1712, 1500 1712 C 1348 1712, 1225 1692, 1225 1662 Z" fill="url(#ceramicStand)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <!-- Pedestal Gold Collar Ring -->
      <ellipse cx="1500" cy="1478" rx="92" ry="22" fill="#E2B95B" stroke="${ink}" stroke-width="7"/>
      <!-- Wide Scalloped Platter Rim -->
      <path d="M 928 1318 L 928 1368 A 572 118 0 0 0 2072 1368 L 2072 1318 Z" fill="url(#ceramicStand)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <ellipse cx="1500" cy="1318" rx="572" ry="118" fill="#FAF4E8" stroke="${ink}" stroke-width="10"/>
      <ellipse cx="1500" cy="1318" rx="526" ry="96" fill="none" stroke="#D7AA48" stroke-width="5"/>
    </g>

    <!-- Sculpted Fluted Spiced Bundt Cake Body -->
    <g id="spiced_bundt_cake_body">
      <!-- Main Rounded Dome Silhouette -->
      <path d="M 1022 1265 C 1012 965, 1118 688, 1298 632 C 1372 608, 1628 608, 1702 632 C 1882 688, 1988 965, 1978 1265 C 1974 1348, 1765 1396, 1500 1396 C 1235 1396, 1026 1348, 1022 1265 Z" fill="url(#cakeSpice)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>

      <!-- Fluted Bundt Ridges (giving authentic sculpted bakeware dimension) -->
      <path d="M 1142 745 C 1098 945, 1096 1145, 1116 1325" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round" opacity="0.62"/>
      <path d="M 1272 678 C 1244 912, 1242 1145, 1258 1362" fill="none" stroke="${ink}" stroke-width="7.5" stroke-linecap="round" opacity="0.65"/>
      <path d="M 1422 652 C 1412 905, 1412 1152, 1422 1384" fill="none" stroke="${ink}" stroke-width="7.5" stroke-linecap="round" opacity="0.65"/>
      <path d="M 1578 652 C 1588 905, 1588 1152, 1578 1384" fill="none" stroke="${ink}" stroke-width="7.5" stroke-linecap="round" opacity="0.65"/>
      <path d="M 1728 678 C 1756 912, 1758 1145, 1742 1362" fill="none" stroke="${ink}" stroke-width="7.5" stroke-linecap="round" opacity="0.65"/>
      <path d="M 1858 745 C 1902 945, 1904 1145, 1884 1325" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round" opacity="0.62"/>

      <!-- Warm Ridge Highlights -->
      <path d="M 1192 730 C 1164 925, 1162 1125, 1178 1320" fill="none" stroke="#E29B62" stroke-width="10" stroke-linecap="round" opacity="0.45"/>
      <path d="M 1345 685 C 1332 905, 1332 1135, 1342 1355" fill="none" stroke="#E29B62" stroke-width="10" stroke-linecap="round" opacity="0.48"/>

      <!-- Bundt Center Cavity -->
      <ellipse cx="1500" cy="656" rx="116" ry="38" fill="#5D2B12" stroke="${ink}" stroke-width="8"/>

      <!-- Luscious Dripping Ivory Vanilla Glaze -->
      <path d="M 1158 722 C 1228 612, 1358 588, 1500 588 C 1642 588, 1772 612, 1842 722 C 1898 808, 1922 938, 1885 955 C 1848 972, 1835 855, 1796 862 C 1758 868, 1778 1068, 1732 1078 C 1686 1088, 1682 918, 1638 925 C 1594 932, 1605 1135, 1554 1142 C 1504 1148, 1508 942, 1462 942 C 1416 942, 1418 1098, 1372 1092 C 1326 1086, 1338 898, 1292 895 C 1246 892, 1255 1035, 1208 1028 C 1162 1022, 1185 848, 1146 842 C 1108 836, 1098 912, 1074 888 C 1052 865, 1096 792, 1158 722 Z" fill="url(#vanillaGlaze)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
      <!-- Center Donut Glaze Opening -->
      <ellipse cx="1500" cy="662" rx="94" ry="30" fill="#6D3417" stroke="${ink}" stroke-width="7"/>
      <!-- Glaze Specular Shine -->
      <path d="M 1225 695 C 1285 638, 1375 618, 1475 616" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" opacity="0.92"/>
      <path d="M 1548 965 L 1552 1095" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" opacity="0.8"/>
      <path d="M 1368 952 L 1372 1048" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity="0.8"/>
    </g>

    <!-- Crown Garnish: Fresh Rosemary Sprigs & Glossy Ruby Cranberries -->
    <g id="rosemary_and_cranberries_crown">
      ${rosemarySprig(1365, 655, 255, -66)}
      ${rosemarySprig(1635, 655, 255, 66)}
      ${rosemarySprig(1455, 622, 225, -24)}
      ${rosemarySprig(1555, 622, 225, 28)}
      <!-- Top Cranberries -->
      ${cranberry(1355, 658, 30)}
      ${cranberry(1412, 626, 28)}
      ${cranberry(1478, 608, 32)}
      ${cranberry(1542, 616, 29)}
      ${cranberry(1608, 636, 31)}
      ${cranberry(1656, 668, 28)}
      ${cranberry(1395, 696, 26)}
      ${cranberry(1585, 692, 27)}
      <!-- Platter Edge Accent Cranberries -->
      ${cranberry(1062, 1345, 25)}
      ${cranberry(1112, 1365, 23)}
      ${cranberry(1915, 1352, 25)}
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S84: SCANDINAVIAN FOLK-WINTER PINE, STAR & BERRY SEAMLESS WRAPPING PATTERN
// ============================================================================
function buildS84() {
  const navy = '#12233B';
  const cream = '#F6EFE2';
  const terra = '#C95B3E';
  const sage = '#4E8566';
  const sageLight = '#7FB493';
  const gold = '#E6BF63';

  // Geometric Nordic Folk Pine Tree inside 500x500 tile
  function nordicTree(cx, cy, s = 1) {
    return `<g transform="translate(${cx},${cy}) scale(${s})">
      <rect x="-8" y="42" width="16" height="28" fill="${terra}"/>
      <polygon points="0,-78 -56,-12 56,-12" fill="${sage}"/>
      <polygon points="0,-42 -68,26 68,26" fill="${sage}"/>
      <polygon points="0,-6 -78,52 78,52" fill="${sage}"/>
      <!-- Folk geometric stitch accents -->
      <path d="M 0 -78 L 0 52" stroke="${cream}" stroke-width="3" stroke-dasharray="6 6"/>
      <circle cx="-26" cy="4" r="5" fill="${gold}"/>
      <circle cx="26" cy="4" r="5" fill="${gold}"/>
      <circle cx="-38" cy="36" r="5.5" fill="${terra}"/>
      <circle cx="38" cy="36" r="5.5" fill="${terra}"/>
      <circle cx="0" cy="-92" r="7" fill="${gold}"/>
    </g>`;
  }

  // 8-Point Nordic Folk Star
  function nordicStar(cx, cy, r) {
    let pts = '';
    for (let i = 0; i < 8; i++) {
      pts += `<g transform="rotate(${i * 45})">
        <polygon points="0,${-r} ${(r * 0.16).toFixed(1)},${(-r * 0.28).toFixed(1)} 0,0 ${(-r * 0.16).toFixed(1)},${(-r * 0.28).toFixed(1)}" fill="${i % 2 === 0 ? gold : cream}"/>
      </g>`;
    }
    return `<g transform="translate(${cx},${cy})">
      ${pts}
      <circle cx="0" cy="0" r="${(r * 0.18).toFixed(1)}" fill="${terra}"/>
    </g>`;
  }

  // Nordic Folk Berry Diamond Sprig
  function berryMotif(cx, cy) {
    return `<g transform="translate(${cx},${cy})">
      <path d="M 0 28 L 0 -24 M 0 6 L -22 -12 M 0 6 L 22 -12" stroke="${sageLight}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="0" cy="-26" r="9.5" fill="${terra}"/>
      <circle cx="-24" cy="-14" r="8.5" fill="${terra}"/>
      <circle cx="24" cy="-14" r="8.5" fill="${terra}"/>
      <circle cx="-3" cy="-29" r="2.5" fill="${cream}"/>
      <circle cx="-26" cy="-16" r="2.2" fill="${cream}"/>
      <circle cx="22" cy="-16" r="2.2" fill="${cream}"/>
    </g>`;
  }

  // Exact 500x500 mathematically seamless tile (6x4 grid on 3000x2000)
  const tile = `
    <rect x="0" y="0" width="500" height="500" fill="${navy}"/>
    <!-- Subtle Dotted Diamond Folk Lattice -->
    <path d="M 0 250 L 250 0 L 500 250 L 250 500 Z" fill="none" stroke="${sageLight}" stroke-width="2.5" stroke-dasharray="8 10" opacity="0.45"/>
    <!-- Center Folk Pine Tree -->
    ${nordicTree(250, 255, 1.05)}
    <!-- Wrapped Corner Folk Pine Trees (exact 4-corner wrap) -->
    ${nordicTree(0, 5, 1.05)}
    ${nordicTree(500, 5, 1.05)}
    ${nordicTree(0, 505, 1.05)}
    ${nordicTree(500, 505, 1.05)}
    <!-- Edge-Midpoint Nordic Stars (wrapped top/bottom & left/right) -->
    ${nordicStar(250, 0, 54)}
    ${nordicStar(250, 500, 54)}
    ${nordicStar(0, 250, 54)}
    ${nordicStar(500, 250, 54)}
    <!-- Diagonal Berry Sprigs -->
    ${berryMotif(125, 128)}
    ${berryMotif(375, 128)}
    ${berryMotif(125, 378)}
    ${berryMotif(375, 378)}
    <!-- Falling Cream & Gold Snow Dots -->
    <circle cx="125" cy="48" r="5" fill="${cream}" opacity="0.8"/>
    <circle cx="375" cy="48" r="5" fill="${cream}" opacity="0.8"/>
    <circle cx="125" cy="452" r="5" fill="${cream}" opacity="0.8"/>
    <circle cx="375" cy="452" r="5" fill="${cream}" opacity="0.8"/>
    <circle cx="52" cy="185" r="4.5" fill="${gold}" opacity="0.85"/>
    <circle cx="448" cy="185" r="4.5" fill="${gold}" opacity="0.85"/>
    <circle cx="52" cy="315" r="4.5" fill="${gold}" opacity="0.85"/>
    <circle cx="448" cy="315" r="4.5" fill="${gold}" opacity="0.85"/>
    <circle cx="188" cy="185" r="4" fill="${cream}" opacity="0.7"/>
    <circle cx="312" cy="185" r="4" fill="${cream}" opacity="0.7"/>
    <circle cx="188" cy="322" r="4" fill="${cream}" opacity="0.7"/>
    <circle cx="312" cy="322" r="4" fill="${cream}" opacity="0.7"/>
  `;

  const defs = `
    <pattern id="nordicWinterFolkTile" x="0" y="0" width="500" height="500" patternUnits="userSpaceOnUse">
      ${tile}
    </pattern>`;

  const body = `
  <g id="scandinavian_folk_winter_seamless_pattern">
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#nordicWinterFolkTile)"/>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S85: SET OF 6 BLANK LUXURY HOLIDAY RIBBONS, SCALLOPED SEALS & DIVIDERS
// ============================================================================
function buildS85() {
  const ink = '#231A16';
  const defs = `
    <linearGradient id="burgundySatin" x1="0%" y1="0%" x2="100%" y2="10%">
      <stop offset="0%" stop-color="#B83549"/>
      <stop offset="50%" stop-color="#8A1E31"/>
      <stop offset="100%" stop-color="#5B101D"/>
    </linearGradient>
    <linearGradient id="emeraldSatin" x1="0%" y1="0%" x2="100%" y2="10%">
      <stop offset="0%" stop-color="#2D7556"/>
      <stop offset="50%" stop-color="#1A4E38"/>
      <stop offset="100%" stop-color="#0E2E20"/>
    </linearGradient>
    <linearGradient id="foilGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF2BE"/>
      <stop offset="45%" stop-color="#DFB14B"/>
      <stop offset="100%" stop-color="#9A6C1A"/>
    </linearGradient>
    <linearGradient id="ivoryCard" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="100%" stop-color="#EFE4CE"/>
    </linearGradient>`;

  // ELEMENT 1 (560, 520): Curved Burgundy Satin Scroll Ribbon (Blank Center)
  const elem1 = `
  <g id="elem_1_burgundy_scroll_ribbon" transform="translate(560, 525)">
    <!-- Back Folded Swallowtails -->
    <path d="M -255 24 L -365 44 L -322 104 L -358 162 L -205 138 Z" fill="#5B101D" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
    <path d="M 255 24 L 365 44 L 322 104 L 358 162 L 205 138 Z" fill="#5B101D" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
    <!-- Fold Triangles -->
    <polygon points="-255,24 -205,138 -205,65" fill="#3B0912" stroke="${ink}" stroke-width="6"/>
    <polygon points="255,24 205,138 205,65" fill="#3B0912" stroke="${ink}" stroke-width="6"/>
    <!-- Front Sweeping Curved Banner -->
    <path d="M -265 -42 C -105 -95, 105 -95, 265 -42 L 252 88 C 98 38, -98 38, -252 88 Z" fill="url(#burgundySatin)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
    <!-- Gold Inner Piping -->
    <path d="M -242 -22 C -94 -72, 94 -72, 242 -22" fill="none" stroke="#F4D784" stroke-width="5" stroke-linecap="round"/>
    <path d="M -232 64 C -88 18, 88 18, 232 64" fill="none" stroke="#F4D784" stroke-width="5" stroke-linecap="round"/>
  </g>`;

  // ELEMENT 2 (1500, 520): Forest Emerald Swallowtail Horizontal Ribbon Banner
  const elem2 = `
  <g id="elem_2_emerald_horizontal_banner" transform="translate(1500, 525)">
    <!-- Left & Right Swallowtail Extensions -->
    <path d="M -268 -24 L -362 -24 L -326 42 L -362 108 L -230 108 Z" fill="#0F3122" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
    <path d="M 268 -24 L 362 -24 L 326 42 L 362 108 L 230 108 Z" fill="#0F3122" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
    <!-- Main Horizontal Panel -->
    <rect x="-268" y="-68" width="536" height="142" rx="14" fill="url(#emeraldSatin)" stroke="${ink}" stroke-width="9.5"/>
    <rect x="-248" y="-48" width="496" height="102" rx="8" fill="none" stroke="#E8C268" stroke-width="5"/>
    <!-- Corner Gold Dots -->
    <circle cx="-224" cy="3" r="8" fill="#FFF2BE"/>
    <circle cx="224" cy="3" r="8" fill="#FFF2BE"/>
  </g>`;

  // ELEMENT 3 (2440, 520): Scalloped Gold Foil & Ivory Holiday Seal Badge (Blank)
  let scallops = '';
  const nScallops = 18;
  for (let i = 0; i < nScallops; i++) {
    const a = (i * Math.PI * 2) / nScallops;
    const sx = Math.cos(a) * 212;
    const sy = Math.sin(a) * 212;
    scallops += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="46" fill="url(#foilGold)" stroke="${ink}" stroke-width="8"/>`;
  }
  const elem3 = `
  <g id="elem_3_scalloped_gold_holiday_seal" transform="translate(2440, 525)">
    ${scallops}
    <circle cx="0" cy="0" r="218" fill="url(#foilGold)"/>
    <circle cx="0" cy="0" r="186" fill="url(#ivoryCard)" stroke="${ink}" stroke-width="8"/>
    <circle cx="0" cy="0" r="164" fill="none" stroke="#C99832" stroke-width="4.5" stroke-dasharray="10 8"/>
    <!-- Tiny Top & Bottom Stars (leaving 75% center completely blank!) -->
    <path d="M 0 -142 Q 4 -126 18 -122 Q 4 -118 0 -102 Q -4 -118 -18 -122 Q -4 -126 0 -142 Z" fill="url(#foilGold)" stroke="${ink}" stroke-width="3"/>
    <path d="M 0 102 Q 4 118 18 122 Q 4 126 0 142 Q -4 126 -18 122 Q -4 118 0 102 Z" fill="url(#foilGold)" stroke="${ink}" stroke-width="3"/>
  </g>`;

  // ELEMENT 4 (560, 1475): Oval Botanical Pine & Berry Crest Frame (Blank Center)
  const elem4 = `
  <g id="elem_4_botanical_oval_badge_frame" transform="translate(560, 1475)">
    ${pineSprigSvg(-220, 48, 220, -28, '#1A4837', '#2E7257', ink, 4)}
    ${pineSprigSvg(220, 48, 220, 28, '#1A4837', '#2E7257', ink, 4)}
    ${pineSprigSvg(-185, -75, 195, -62, '#1A4837', '#2E7257', ink, 3.8)}
    ${pineSprigSvg(185, -75, 195, 62, '#1A4837', '#2E7257', ink, 3.8)}
    <!-- Double Oval Frame -->
    <ellipse cx="0" cy="0" rx="236" ry="174" fill="url(#ivoryCard)" stroke="${ink}" stroke-width="9.5"/>
    <ellipse cx="0" cy="0" rx="212" ry="150" fill="none" stroke="url(#foilGold)" stroke-width="7"/>
    <ellipse cx="0" cy="0" rx="194" ry="132" fill="none" stroke="#1A4E38" stroke-width="3.5" stroke-dasharray="12 10"/>
    <!-- Burgundy Berry Accents at Top & Bottom -->
    <circle cx="0" cy="-174" r="18" fill="#8A1E31" stroke="${ink}" stroke-width="5"/>
    <circle cx="-24" cy="-168" r="13" fill="#8A1E31" stroke="${ink}" stroke-width="4.5"/>
    <circle cx="24" cy="-168" r="13" fill="#8A1E31" stroke="${ink}" stroke-width="4.5"/>
    <circle cx="0" cy="174" r="16" fill="url(#foilGold)" stroke="${ink}" stroke-width="5"/>
  </g>`;

  // ELEMENT 5 (1500, 1475): Ornamental Gold & Winter Berry Page Divider
  const elem5 = `
  <g id="elem_5_ornamental_berry_divider" transform="translate(1500, 1475)">
    <!-- Tapered Symmetrical Gold Rules (polygons, never horizontal gradient lines!) -->
    <polygon points="-370,0 -92,-12 -92,12" fill="url(#foilGold)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
    <polygon points="370,0 92,-12 92,12" fill="url(#foilGold)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
    <!-- Curled Filigree Scrolls -->
    <path d="M -92 -10 C -138 -62, -206 -52, -198 -12 C -192 12, -164 12, -158 -6" fill="none" stroke="${ink}" stroke-width="11" stroke-linecap="round"/>
    <path d="M -92 -10 C -138 -62, -206 -52, -198 -12 C -192 12, -164 12, -158 -6" fill="none" stroke="#DFB14B" stroke-width="5" stroke-linecap="round"/>
    <path d="M 92 -10 C 138 -62, 206 -52, 198 -12 C 192 12, 164 12, 158 -6" fill="none" stroke="${ink}" stroke-width="11" stroke-linecap="round"/>
    <path d="M 92 -10 C 138 -62, 206 -52, 198 -12 C 192 12, 164 12, 158 -6" fill="none" stroke="#DFB14B" stroke-width="5" stroke-linecap="round"/>
    <!-- Symmetrical Pine Sprigs & Central Berry Medallion -->
    ${pineSprigSvg(-42, 0, 145, -90, '#1A4837', '#2E7257', ink, 3.8)}
    ${pineSprigSvg(42, 0, 145, 90, '#1A4837', '#2E7257', ink, 3.8)}
    <polygon points="0,-54 68,0 0,54 -68,0" fill="url(#emeraldSatin)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
    <circle cx="0" cy="0" r="22" fill="#8A1E31" stroke="${ink}" stroke-width="5.5"/>
    <circle cx="-6" cy="-6" r="6" fill="#F294A4"/>
  </g>`;

  // ELEMENT 6 (2440, 1475): Symmetrical Celestial Starlight & Laurel Page Divider
  const elem6 = `
  <g id="elem_6_celestial_starlight_divider" transform="translate(2440, 1475)">
    <!-- Solid-fill Tapered Gold Bars -->
    <polygon points="-365,0 -118,-10 -118,10" fill="url(#foilGold)" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
    <polygon points="365,0 118,-10 118,10" fill="url(#foilGold)" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
    <!-- Symmetrical Emerald Laurel Leaves -->
    <g transform="translate(-158, 0) rotate(-32)">
      <path d="M 0 0 C -22 -24, -18 -64, 0 -84 C 18 -64, 22 -24, 0 0 Z" fill="url(#emeraldSatin)" stroke="${ink}" stroke-width="6"/>
    </g>
    <g transform="translate(-158, 0) rotate(-148)">
      <path d="M 0 0 C -22 -24, -18 -64, 0 -84 C 18 -64, 22 -24, 0 0 Z" fill="url(#emeraldSatin)" stroke="${ink}" stroke-width="6"/>
    </g>
    <g transform="translate(158, 0) rotate(32)">
      <path d="M 0 0 C -22 -24, -18 -64, 0 -84 C 18 -64, 22 -24, 0 0 Z" fill="url(#emeraldSatin)" stroke="${ink}" stroke-width="6"/>
    </g>
    <g transform="translate(158, 0) rotate(148)">
      <path d="M 0 0 C -22 -24, -18 -64, 0 -84 C 18 -64, 22 -24, 0 0 Z" fill="url(#emeraldSatin)" stroke="${ink}" stroke-width="6"/>
    </g>
    <!-- Flanking Mini Stars -->
    <circle cx="-258" cy="0" r="14" fill="url(#foilGold)" stroke="${ink}" stroke-width="5"/>
    <circle cx="258" cy="0" r="14" fill="url(#foilGold)" stroke="${ink}" stroke-width="5"/>
    <!-- Central 8-Point Celestial Starburst -->
    <path d="M 0 -92 Q 16 -18 92 0 Q 16 18 0 92 Q -16 18 -92 0 Q -16 -18 0 -92 Z" fill="url(#foilGold)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
    <circle cx="0" cy="0" r="24" fill="url(#burgundySatin)" stroke="${ink}" stroke-width="6"/>
    <circle cx="0" cy="0" r="9" fill="#FFF2BE"/>
  </g>`;

  const body = `
  <g id="luxury_holiday_ribbons_seals_dividers_6in1_pack">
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
  { id: 'S81', file: 'S81_antique_brass_winter_snow_globe_hero_vector.svg', build: buildS81, transparent: true },
  { id: 'S82', file: 'S82_art_deco_champagne_holiday_card_frame_hero_vector.svg', build: buildS82, transparent: true },
  { id: 'S83', file: 'S83_holiday_spiced_bundt_cake_cranberries_hero_vector.svg', build: buildS83, transparent: true },
  { id: 'S84', file: 'S84_scandinavian_folk_winter_wrapping_seamless_pattern_vector.svg', build: buildS84, transparent: false },
  { id: 'S85', file: 'S85_blank_luxury_holiday_ribbons_seals_dividers_set_vector.svg', build: buildS85, transparent: true },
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
