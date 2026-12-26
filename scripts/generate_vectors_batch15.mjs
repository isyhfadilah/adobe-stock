import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_15');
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
// SHARED BOTANICAL & CELTIC CRAFT HELPERS (Senior Editorial Vector Standards)
// ============================================================================

// Heart-shaped clover leaflet pointing up from (0,0)
function cloverLeaflet(len, wid, fill, highFill, ink, sw = 5) {
  const w = wid;
  const l = len;
  return `
    <path d="M 0 0 C ${(-w * 0.25).toFixed(1)} ${(-l * 0.22).toFixed(1)}, ${(-w * 1.15).toFixed(1)} ${(-l * 0.45).toFixed(1)}, ${(-w * 0.88).toFixed(1)} ${(-l * 0.85).toFixed(1)} C ${(-w * 0.65).toFixed(1)} ${(-l * 1.12).toFixed(1)}, ${(-w * 0.14).toFixed(1)} ${(-l * 1.04).toFixed(1)}, 0 ${(-l * 0.78).toFixed(1)} C ${(w * 0.14).toFixed(1)} ${(-l * 1.04).toFixed(1)}, ${(w * 0.65).toFixed(1)} ${(-l * 1.12).toFixed(1)}, ${(w * 0.88).toFixed(1)} ${(-l * 0.85).toFixed(1)} C ${(w * 1.15).toFixed(1)} ${(-l * 0.45).toFixed(1)}, ${(w * 0.25).toFixed(1)} ${(-l * 0.22).toFixed(1)}, 0 0 Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M ${(-w * 0.14).toFixed(1)} ${(-l * 0.20).toFixed(1)} C ${(-w * 0.65).toFixed(1)} ${(-l * 0.48).toFixed(1)}, ${(-w * 0.62).toFixed(1)} ${(-l * 0.76).toFixed(1)}, ${(-w * 0.34).toFixed(1)} ${(-l * 0.84).toFixed(1)} C ${(-w * 0.22).toFixed(1)} ${(-l * 0.66).toFixed(1)}, ${(-w * 0.14).toFixed(1)} ${(-l * 0.42).toFixed(1)}, ${(-w * 0.14).toFixed(1)} ${(-l * 0.20).toFixed(1)} Z" fill="${highFill}" opacity="0.45"/>
    <path d="M 0 ${(-l * 0.08).toFixed(1)} Q ${(-w * 0.04).toFixed(1)} ${(-l * 0.42).toFixed(1)} 0 ${(-l * 0.68).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(sw * 0.52).toFixed(1)}" stroke-linecap="round"/>
    <path d="M 0 ${(-l * 0.34).toFixed(1)} L ${(-w * 0.36).toFixed(1)} ${(-l * 0.56).toFixed(1)} M 0 ${(-l * 0.34).toFixed(1)} L ${(w * 0.36).toFixed(1)} ${(-l * 0.56).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(sw * 0.42).toFixed(1)}" stroke-linecap="round"/>`;
}

// 3-leaf or 4-leaf shamrock with curved stem
function shamrockSvg(cx, cy, size, rotDeg, leaves = 3, fill = 'url(#emeraldGrad)', high = '#77C992', ink = '#172A1F', sw = 5.5, withStem = true) {
  let out = `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">`;
  if (withStem) {
    out += `<path d="M 0 0 C ${(size * 0.08).toFixed(1)} ${(size * 0.55).toFixed(1)}, ${(-size * 0.18).toFixed(1)} ${(size * 1.05).toFixed(1)}, ${(-size * 0.34).toFixed(1)} ${(size * 1.48).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(sw * 2.1).toFixed(1)}" stroke-linecap="round"/>`;
    out += `<path d="M 0 0 C ${(size * 0.08).toFixed(1)} ${(size * 0.55).toFixed(1)}, ${(-size * 0.18).toFixed(1)} ${(size * 1.05).toFixed(1)}, ${(-size * 0.34).toFixed(1)} ${(size * 1.48).toFixed(1)}" fill="none" stroke="#2D7A4E" stroke-width="${(sw * 1.1).toFixed(1)}" stroke-linecap="round"/>`;
  }
  const angles = leaves === 4 ? [-135, -45, 45, 135] : [-115, 0, 115];
  for (const a of angles) {
    out += `<g transform="rotate(${a})">${cloverLeaflet(size, size * 0.62, fill, high, ink, sw)}</g>`;
  }
  out += `<circle cx="0" cy="0" r="${(size * 0.12).toFixed(1)}" fill="#D9A844" stroke="${ink}" stroke-width="${(sw * 0.65).toFixed(1)}"/>`;
  out += `</g>`;
  return out;
}

// Golden barley stalk with layered kernels & whiskers (awns)
function barleyStalkSvg(x, y, len, rotDeg, curve = 45, fillMain = 'url(#barleyGold)', fillDark = '#B87E1E', ink = '#241911', sw = 4) {
  let out = `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">`;
  // Stem
  out += `<path d="M 0 0 Q ${(curve * 0.5).toFixed(1)} ${(-len * 0.5).toFixed(1)} ${curve.toFixed(1)} ${(-len).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(sw * 2.2).toFixed(1)}" stroke-linecap="round"/>`;
  out += `<path d="M 0 0 Q ${(curve * 0.5).toFixed(1)} ${(-len * 0.5).toFixed(1)} ${curve.toFixed(1)} ${(-len).toFixed(1)}" fill="none" stroke="#D4A039" stroke-width="${(sw * 1.1).toFixed(1)}" stroke-linecap="round"/>`;
  // Lower slender blade leaf
  out += `<path d="M ${(curve * 0.12).toFixed(1)} ${(-len * 0.22).toFixed(1)} Q ${(-len * 0.18).toFixed(1)} ${(-len * 0.42).toFixed(1)} ${(-len * 0.24).toFixed(1)} ${(-len * 0.62).toFixed(1)} Q ${(-len * 0.08).toFixed(1)} ${(-len * 0.44).toFixed(1)} ${(curve * 0.18).toFixed(1)} ${(-len * 0.30).toFixed(1)} Z" fill="#C99634" stroke="${ink}" stroke-width="${(sw * 0.9).toFixed(1)}" stroke-linejoin="round"/>`;

  // Paired barley kernels along upper 58% of stalk
  const pairs = 7;
  for (let i = 0; i < pairs; i++) {
    const t = 0.42 + (i / (pairs - 1)) * 0.54;
    const px = 2 * (1 - t) * t * (curve * 0.5) + t * t * curve;
    const py = -len * t;
    const kLen = len * (0.145 - i * 0.008);
    const kWid = kLen * 0.36;
    // Left whisker (awn)
    out += `<path d="M ${(px - kWid * 0.6).toFixed(1)} ${(py - kLen * 0.7).toFixed(1)} Q ${(px - kLen * 0.55).toFixed(1)} ${(py - kLen * 1.45).toFixed(1)} ${(px - kLen * 0.42).toFixed(1)} ${(py - kLen * 2.05).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(sw * 0.55).toFixed(1)}" stroke-linecap="round"/>`;
    // Right whisker (awn)
    out += `<path d="M ${(px + kWid * 0.6).toFixed(1)} ${(py - kLen * 0.7).toFixed(1)} Q ${(px + kLen * 0.55).toFixed(1)} ${(py - kLen * 1.45).toFixed(1)} ${(px + kLen * 0.42).toFixed(1)} ${(py - kLen * 2.05).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(sw * 0.55).toFixed(1)}" stroke-linecap="round"/>`;
    // Left kernel
    out += `<g transform="translate(${px.toFixed(1)},${py.toFixed(1)}) rotate(-32)">
      <path d="M 0 0 C ${(-kWid).toFixed(1)} ${(-kLen * 0.32).toFixed(1)}, ${(-kWid * 0.9).toFixed(1)} ${(-kLen * 0.78).toFixed(1)}, 0 ${(-kLen).toFixed(1)} C ${(kWid * 0.9).toFixed(1)} ${(-kLen * 0.78).toFixed(1)}, ${(kWid).toFixed(1)} ${(-kLen * 0.32).toFixed(1)}, 0 0 Z" fill="${fillMain}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M 0 ${(-kLen * 0.15).toFixed(1)} L 0 ${(-kLen * 0.78).toFixed(1)}" fill="none" stroke="${fillDark}" stroke-width="${(sw * 0.55).toFixed(1)}" stroke-linecap="round"/>
    </g>`;
    // Right kernel
    out += `<g transform="translate(${px.toFixed(1)},${(py - kLen * 0.16).toFixed(1)}) rotate(32)">
      <path d="M 0 0 C ${(-kWid).toFixed(1)} ${(-kLen * 0.32).toFixed(1)}, ${(-kWid * 0.9).toFixed(1)} ${(-kLen * 0.78).toFixed(1)}, 0 ${(-kLen).toFixed(1)} C ${(kWid * 0.9).toFixed(1)} ${(-kLen * 0.78).toFixed(1)}, ${(kWid).toFixed(1)} ${(-kLen * 0.32).toFixed(1)}, 0 0 Z" fill="${fillMain}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M 0 ${(-kLen * 0.15).toFixed(1)} L 0 ${(-kLen * 0.78).toFixed(1)}" fill="none" stroke="${fillDark}" stroke-width="${(sw * 0.55).toFixed(1)}" stroke-linecap="round"/>
    </g>`;
  }
  // Top terminal kernel
  out += `<g transform="translate(${curve.toFixed(1)},${(-len).toFixed(1)})">
    <path d="M 0 0 C -14 -18, -12 -46, 0 -64 C 12 -46, 14 -18, 0 0 Z" fill="${fillMain}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M 0 -62 L 0 -128" fill="none" stroke="${ink}" stroke-width="${(sw * 0.55).toFixed(1)}" stroke-linecap="round"/>
  </g>`;
  out += `</g>`;
  return out;
}

// Botanical ivy / laurel leaf
function ivyLeafSvg(x, y, len, wid, rotDeg, fill, high, ink = '#172A1F', sw = 4.5) {
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">
    <path d="M 0 0 C ${(-wid * 0.95).toFixed(1)} ${(-len * 0.25).toFixed(1)}, ${(-wid * 0.92).toFixed(1)} ${(-len * 0.72).toFixed(1)}, 0 ${(-len).toFixed(1)} C ${(wid * 0.92).toFixed(1)} ${(-len * 0.72).toFixed(1)}, ${(wid * 0.95).toFixed(1)} ${(-len * 0.25).toFixed(1)}, 0 0 Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M ${(-wid * 0.12).toFixed(1)} ${(-len * 0.16).toFixed(1)} C ${(-wid * 0.56).toFixed(1)} ${(-len * 0.36).toFixed(1)}, ${(-wid * 0.52).toFixed(1)} ${(-len * 0.68).toFixed(1)}, ${(-wid * 0.08).toFixed(1)} ${(-len * 0.85).toFixed(1)} Z" fill="${high}" opacity="0.42"/>
    <path d="M 0 -4 L 0 ${(-len * 0.84).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(sw * 0.55).toFixed(1)}" stroke-linecap="round"/>
    <path d="M 0 ${(-len * 0.32).toFixed(1)} L ${(-wid * 0.42).toFixed(1)} ${(-len * 0.48).toFixed(1)} M 0 ${(-len * 0.56).toFixed(1)} L ${(wid * 0.38).toFixed(1)} ${(-len * 0.70).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(sw * 0.42).toFixed(1)}" stroke-linecap="round"/>
  </g>`;
}

// True over-under Celtic Triquetra knot at (cx, cy)
function celticTriquetraSvg(cx, cy, r, bandW, goldFill, ink, outerCutColor = '#FFFFFF', rotDeg = 0) {
  // 3 pointed vesica lobes at 0, 120, 240 deg
  const lobes = [0, 120, 240].map((deg) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    const tipX = Math.cos(rad) * r;
    const tipY = Math.sin(rad) * r;
    const radL = ((deg - 90 - 52) * Math.PI) / 180;
    const radR = ((deg - 90 + 52) * Math.PI) / 180;
    const c1x = Math.cos(radL) * r * 0.88;
    const c1y = Math.sin(radL) * r * 0.88;
    const c2x = Math.cos(radR) * r * 0.88;
    const c2y = Math.sin(radR) * r * 0.88;
    const radBase1 = ((deg - 90 - 120) * Math.PI) / 180;
    const radBase2 = ((deg - 90 + 120) * Math.PI) / 180;
    const b1x = Math.cos(radBase1) * r * 0.52;
    const b1y = Math.sin(radBase1) * r * 0.52;
    const b2x = Math.cos(radBase2) * r * 0.52;
    const b2y = Math.sin(radBase2) * r * 0.52;
    return `M ${b1x.toFixed(1)} ${b1y.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${(tipX * 0.88).toFixed(1)} ${(tipY * 0.88).toFixed(1)}, ${tipX.toFixed(1)} ${tipY.toFixed(1)} C ${(tipX * 0.88).toFixed(1)} ${(tipY * 0.88).toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${b2x.toFixed(1)} ${b2y.toFixed(1)}`;
  });

  // Interlaced inner ring
  const ringR = r * 0.46;
  let out = `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">`;
  // Base ring under-pass
  out += `<circle cx="0" cy="0" r="${ringR.toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(bandW + 10).toFixed(1)}"/>`;
  out += `<circle cx="0" cy="0" r="${ringR.toFixed(1)}" fill="none" stroke="${goldFill}" stroke-width="${bandW.toFixed(1)}"/>`;
  // Draw each lobe with ink border + gold core + subtle inner highlight
  for (const d of lobes) {
    out += `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${(bandW + 10).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    out += `<path d="${d}" fill="none" stroke="${goldFill}" stroke-width="${bandW.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    out += `<path d="${d}" fill="none" stroke="#FFF3C4" stroke-width="${(bandW * 0.22).toFixed(1)}" stroke-linecap="round" opacity="0.65"/>`;
  }
  // Over-pass ring arcs (3 short segments at 60, 180, 300 deg to create authentic weave)
  for (const deg of [60, 180, 300]) {
    const a1 = ((deg - 90 - 20) * Math.PI) / 180;
    const a2 = ((deg - 90 + 20) * Math.PI) / 180;
    const x1 = Math.cos(a1) * ringR;
    const y1 = Math.sin(a1) * ringR;
    const x2 = Math.cos(a2) * ringR;
    const y2 = Math.sin(a2) * ringR;
    const arc = `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${ringR.toFixed(1)} ${ringR.toFixed(1)} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    out += `<path d="${arc}" fill="none" stroke="${ink}" stroke-width="${(bandW + 10).toFixed(1)}" stroke-linecap="butt"/>`;
    out += `<path d="${arc}" fill="none" stroke="${goldFill}" stroke-width="${bandW.toFixed(1)}" stroke-linecap="butt"/>`;
    out += `<path d="${arc}" fill="none" stroke="#FFF3C4" stroke-width="${(bandW * 0.22).toFixed(1)}" stroke-linecap="butt" opacity="0.65"/>`;
  }
  out += `</g>`;
  return out;
}

// ============================================================================
// S71: ARTISANAL IRISH DRY STOUT PINT & GOLDEN BARLEY BOTANICAL HERO
// ============================================================================
function buildS71() {
  const ink = '#1F1611';
  const defs = `
    <linearGradient id="stoutLiquid" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#130A07"/>
      <stop offset="22%" stop-color="#2D160D"/>
      <stop offset="48%" stop-color="#4A2414"/>
      <stop offset="76%" stop-color="#23110A"/>
      <stop offset="100%" stop-color="#120906"/>
    </linearGradient>
    <linearGradient id="stoutCascade" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#7B4323" stop-opacity="0.72"/>
      <stop offset="45%" stop-color="#4B2512" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#1A0D08" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="foamGrad" x1="0%" y1="0%" x2="100%" y2="12%">
      <stop offset="0%" stop-color="#FFFDF7"/>
      <stop offset="38%" stop-color="#F8F0DF"/>
      <stop offset="78%" stop-color="#E7D7B9"/>
      <stop offset="100%" stop-color="#D7C19A"/>
    </linearGradient>
    <linearGradient id="foamTop" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#F1E5CE"/>
    </linearGradient>
    <linearGradient id="glassBase" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#C8C1B4"/>
      <stop offset="28%" stop-color="#F5F1E8"/>
      <stop offset="52%" stop-color="#DDD6C9"/>
      <stop offset="82%" stop-color="#F2ECE2"/>
      <stop offset="100%" stop-color="#A89F91"/>
    </linearGradient>
    <linearGradient id="brassRim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F8E29B"/>
      <stop offset="45%" stop-color="#D49F38"/>
      <stop offset="100%" stop-color="#8B5E15"/>
    </linearGradient>
    <linearGradient id="coasterFace" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#113C27"/>
      <stop offset="45%" stop-color="#1C5B3B"/>
      <stop offset="100%" stop-color="#0D2D1D"/>
    </linearGradient>
    <linearGradient id="barleyGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAE292"/>
      <stop offset="55%" stop-color="#DDA63B"/>
      <stop offset="100%" stop-color="#AD761B"/>
    </linearGradient>
    <linearGradient id="emeraldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#35995E"/>
      <stop offset="55%" stop-color="#1E6B40"/>
      <stop offset="100%" stop-color="#114428"/>
    </linearGradient>
    <clipPath id="pintInnerClip">
      <path d="M 1218 355 C 1200 545, 1188 730, 1236 935 C 1278 1115, 1304 1345, 1316 1545 L 1684 1545 C 1696 1345, 1722 1115, 1764 935 C 1812 730, 1800 545, 1782 355 Z"/>
    </clipPath>`;

  const body = `
  <g id="irish_dry_stout_pint_hero">
    <!-- Grounding Coaster -->
    <g id="brass_emerald_coaster">
      <ellipse cx="1500" cy="1715" rx="430" ry="76" fill="#2A1D15" opacity="0.16"/>
      <!-- Coaster thickness -->
      <path d="M 1110 1648 L 1110 1684 A 390 66 0 0 0 1890 1684 L 1890 1648 Z" fill="url(#brassRim)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <!-- Coaster top face -->
      <ellipse cx="1500" cy="1648" rx="390" ry="66" fill="url(#coasterFace)" stroke="${ink}" stroke-width="9"/>
      <ellipse cx="1500" cy="1648" rx="352" ry="54" fill="none" stroke="url(#brassRim)" stroke-width="6"/>
      <ellipse cx="1500" cy="1648" rx="322" ry="44" fill="none" stroke="#E8C978" stroke-width="3" stroke-dasharray="14 12" opacity="0.75"/>
    </g>

    <!-- Back Botanical Golden Barley Stalks (flanking left & right) -->
    <g id="back_barley_sprigs">
      ${barleyStalkSvg(1245, 1615, 760, -34, -55, 'url(#barleyGold)', '#9C6814', ink, 4.2)}
      ${barleyStalkSvg(1290, 1625, 620, -18, -32, 'url(#barleyGold)', '#9C6814', ink, 4.0)}
      ${barleyStalkSvg(1755, 1615, 750, 34, 55, 'url(#barleyGold)', '#9C6814', ink, 4.2)}
      ${barleyStalkSvg(1710, 1625, 610, 19, 34, 'url(#barleyGold)', '#9C6814', ink, 4.0)}
    </g>

    <!-- Sculpted Tulip Pint Glass -->
    <g id="tulip_stout_pint_glass">
      <!-- Outer Glass Silhouette Fill -->
      <path d="M 1200 335 C 1180 545, 1168 738, 1218 948 C 1262 1134, 1288 1368, 1300 1618 C 1303 1646, 1392 1666, 1500 1666 C 1608 1666, 1697 1646, 1700 1618 C 1712 1368, 1738 1134, 1782 948 C 1832 738, 1820 545, 1800 335 Z" fill="url(#glassBase)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>

      <!-- Clipped Stout Liquid & Creamy Nitrogen Head -->
      <g clip-path="url(#pintInnerClip)">
        <!-- Deep Mahogany-Obsidian Stout -->
        <rect x="1150" y="540" width="700" height="1060" fill="url(#stoutLiquid)"/>
        <!-- Creamy Nitrogen Cascade Gradient just under foam -->
        <rect x="1150" y="545" width="700" height="295" fill="url(#stoutCascade)"/>
        <!-- Subtle Ruby-Amber Rim Glow along bottom-left liquid -->
        <path d="M 1250 1050 C 1285 1220, 1306 1380, 1318 1540 L 1388 1540 C 1366 1360, 1340 1190, 1300 1030 Z" fill="#6F3316" opacity="0.45"/>

        <!-- Creamy Nitrogen Foam Head -->
        <path d="M 1170 330 L 1830 330 L 1830 568 C 1740 590, 1630 598, 1500 598 C 1370 598, 1260 590, 1170 568 Z" fill="url(#foamGrad)"/>
        <!-- Foam-Liquid Creamy Interface Band -->
        <path d="M 1185 562 C 1280 584, 1385 592, 1500 592 C 1615 592, 1720 584, 1815 562" fill="none" stroke="#C69D63" stroke-width="9" opacity="0.65"/>
        <!-- Micro-bubbles inside foam -->
        <circle cx="1310" cy="465" r="7" fill="#FFFFFF" opacity="0.8"/>
        <circle cx="1348" cy="512" r="5" fill="#D5BE97" opacity="0.75"/>
        <circle cx="1410" cy="435" r="6" fill="#FFFFFF" opacity="0.75"/>
        <circle cx="1585" cy="490" r="8" fill="#D2BA90" opacity="0.65"/>
        <circle cx="1660" cy="442" r="5.5" fill="#FFFFFF" opacity="0.8"/>
        <circle cx="1692" cy="518" r="6.5" fill="#CDB488" opacity="0.7"/>
        <circle cx="1475" cy="534" r="5" fill="#D5BE97" opacity="0.7"/>
      </g>

      <!-- Heavy Glass Base Refraction & Bottom Meniscus -->
      <path d="M 1312 1540 C 1378 1564, 1622 1564, 1688 1540 L 1696 1614 C 1692 1640, 1605 1658, 1500 1658 C 1395 1658, 1308 1640, 1304 1614 Z" fill="url(#glassBase)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M 1338 1586 C 1412 1606, 1588 1606, 1662 1586" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" opacity="0.7"/>
      <path d="M 1330 1544 C 1405 1566, 1595 1566, 1670 1544" fill="none" stroke="#4D2917" stroke-width="5" opacity="0.55"/>

      <!-- Domed Creamy Foam Cap Rising Slightly Above Rim -->
      <path d="M 1202 335 C 1228 272, 1345 248, 1500 248 C 1655 248, 1772 272, 1798 335 C 1756 364, 1640 378, 1500 378 C 1360 378, 1244 364, 1202 335 Z" fill="url(#foamTop)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <!-- Soft Foam Highlight & Dimple Details -->
      <path d="M 1264 316 C 1320 278, 1415 268, 1510 272" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" opacity="0.9"/>
      <ellipse cx="1415" cy="318" rx="44" ry="12" fill="#E8D7B8" opacity="0.55"/>
      <ellipse cx="1615" cy="306" rx="34" ry="10" fill="#E8D7B8" opacity="0.5"/>
      <circle cx="1518" cy="336" r="8" fill="#E2CFAF" opacity="0.65"/>

      <!-- Crisp Glass Rim Front Lip -->
      <path d="M 1200 335 C 1260 374, 1380 388, 1500 388 C 1620 388, 1740 374, 1800 335" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>

      <!-- Optical Specular Glass Highlights (Top-Left 315° Key Light) -->
      <path d="M 1246 410 C 1226 595, 1224 765, 1272 955 C 1312 1118, 1335 1315, 1346 1495 L 1382 1495 C 1368 1315, 1346 1118, 1308 955 C 1266 768, 1268 595, 1286 410 Z" fill="#FFFFFF" opacity="0.30"/>
      <path d="M 1230 422 C 1212 595, 1210 765, 1256 950 C 1295 1115, 1318 1315, 1330 1485" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity="0.58"/>
      <!-- Right Subtle Rim Reflection -->
      <path d="M 1762 435 C 1775 605, 1768 770, 1728 945 C 1692 1105, 1672 1290, 1662 1470" fill="none" stroke="#FFF4DC" stroke-width="6" stroke-linecap="round" opacity="0.32"/>

      <!-- Re-stroke Outer Glass Contour for Razor Clarity -->
      <path d="M 1200 335 C 1180 545, 1168 738, 1218 948 C 1262 1134, 1288 1368, 1300 1618 C 1303 1646, 1392 1666, 1500 1666 C 1608 1666, 1697 1646, 1700 1618 C 1712 1368, 1738 1134, 1782 948 C 1832 738, 1820 545, 1800 335" fill="none" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
    </g>

    <!-- Foreground Botanical Shamrock Clusters & Golden Berries -->
    <g id="foreground_shamrock_clusters">
      ${shamrockSvg(1145, 1545, 108, -26, 3, 'url(#emeraldGrad)', '#77C992', ink, 6, true)}
      ${shamrockSvg(1275, 1618, 92, 14, 4, 'url(#emeraldGrad)', '#77C992', ink, 5.5, true)}
      ${shamrockSvg(1855, 1540, 104, 28, 3, 'url(#emeraldGrad)', '#77C992', ink, 6, true)}
      ${shamrockSvg(1735, 1622, 86, -16, 3, 'url(#emeraldGrad)', '#77C992', ink, 5.5, true)}
      <!-- Subtle Golden Botanical Dots -->
      <circle cx="1055" cy="1445" r="14" fill="url(#brassRim)" stroke="${ink}" stroke-width="4.5"/>
      <circle cx="1028" cy="1495" r="10" fill="url(#brassRim)" stroke="${ink}" stroke-width="4"/>
      <circle cx="1948" cy="1448" r="14" fill="url(#brassRim)" stroke="${ink}" stroke-width="4.5"/>
      <circle cx="1972" cy="1498" r="10" fill="url(#brassRim)" stroke="${ink}" stroke-width="4"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S72: ILLUMINATED CELTIC KNOTWORK ARCH & BOTANICAL CLOVER COPY-SPACE FRAME
// ============================================================================
function buildS72() {
  const ink = '#13261B';
  const defs = `
    <linearGradient id="goldFoil" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAF0BA"/>
      <stop offset="32%" stop-color="#DFB148"/>
      <stop offset="68%" stop-color="#B98422"/>
      <stop offset="100%" stop-color="#F2D47D"/>
    </linearGradient>
    <linearGradient id="emeraldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#379D61"/>
      <stop offset="55%" stop-color="#1E6B40"/>
      <stop offset="100%" stop-color="#104026"/>
    </linearGradient>
    <linearGradient id="pineRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#0E3321"/>
      <stop offset="50%" stop-color="#1A5437"/>
      <stop offset="100%" stop-color="#0E3321"/>
    </linearGradient>`;

  // Braided Celtic wave border along left and right vertical pillars (xCenter, yStart to yEnd)
  function verticalBraid(cx, yStart, yEnd, amp, steps) {
    const stepH = (yEnd - yStart) / steps;
    let d1 = `M ${(cx - amp).toFixed(1)} ${yStart.toFixed(1)}`;
    let d2 = `M ${(cx + amp).toFixed(1)} ${yStart.toFixed(1)}`;
    for (let i = 0; i < steps; i++) {
      const y0 = yStart + i * stepH;
      const yMid = y0 + stepH * 0.5;
      const y1 = y0 + stepH;
      const s = i % 2 === 0 ? 1 : -1;
      d1 += ` C ${(cx - amp * s).toFixed(1)} ${(y0 + stepH * 0.35).toFixed(1)}, ${(cx + amp * s).toFixed(1)} ${(y0 + stepH * 0.65).toFixed(1)}, ${(cx + amp * s).toFixed(1)} ${y1.toFixed(1)}`;
      d2 += ` C ${(cx + amp * s).toFixed(1)} ${(y0 + stepH * 0.35).toFixed(1)}, ${(cx - amp * s).toFixed(1)} ${(y0 + stepH * 0.65).toFixed(1)}, ${(cx - amp * s).toFixed(1)} ${y1.toFixed(1)}`;
    }
    let out = `<g>`;
    // Under-pass strand 1
    out += `<path d="${d1}" fill="none" stroke="${ink}" stroke-width="24" stroke-linecap="round"/>`;
    out += `<path d="${d1}" fill="none" stroke="url(#goldFoil)" stroke-width="14" stroke-linecap="round"/>`;
    // Strand 2 full
    out += `<path d="${d2}" fill="none" stroke="${ink}" stroke-width="24" stroke-linecap="round"/>`;
    out += `<path d="${d2}" fill="none" stroke="url(#goldFoil)" stroke-width="14" stroke-linecap="round"/>`;
    // Over-pass patches for strand 1 at alternating crossings
    for (let i = 0; i < steps; i += 2) {
      const y0 = yStart + i * stepH;
      const y1 = y0 + stepH;
      const seg = `M ${(cx - amp).toFixed(1)} ${y0.toFixed(1)} C ${(cx - amp).toFixed(1)} ${(y0 + stepH * 0.35).toFixed(1)}, ${(cx + amp).toFixed(1)} ${(y0 + stepH * 0.65).toFixed(1)}, ${(cx + amp).toFixed(1)} ${y1.toFixed(1)}`;
      out += `<path d="${seg}" fill="none" stroke="${ink}" stroke-width="24" stroke-linecap="butt"/>`;
      out += `<path d="${seg}" fill="none" stroke="url(#goldFoil)" stroke-width="14" stroke-linecap="butt"/>`;
      out += `<path d="${seg}" fill="none" stroke="#FFF4C8" stroke-width="3" stroke-linecap="butt" opacity="0.65"/>`;
    }
    out += `</g>`;
    return out;
  }

  // Horizontal Celtic braid along bottom bar
  function horizontalBraid(xStart, xEnd, cy, amp, steps) {
    const stepW = (xEnd - xStart) / steps;
    let d1 = `M ${xStart.toFixed(1)} ${(cy - amp).toFixed(1)}`;
    let d2 = `M ${xStart.toFixed(1)} ${(cy + amp).toFixed(1)}`;
    for (let i = 0; i < steps; i++) {
      const x0 = xStart + i * stepW;
      const x1 = x0 + stepW;
      const s = i % 2 === 0 ? 1 : -1;
      d1 += ` C ${(x0 + stepW * 0.35).toFixed(1)} ${(cy - amp * s).toFixed(1)}, ${(x0 + stepW * 0.65).toFixed(1)} ${(cy + amp * s).toFixed(1)}, ${x1.toFixed(1)} ${(cy + amp * s).toFixed(1)}`;
      d2 += ` C ${(x0 + stepW * 0.35).toFixed(1)} ${(cy + amp * s).toFixed(1)}, ${(x0 + stepW * 0.65).toFixed(1)} ${(cy - amp * s).toFixed(1)}, ${x1.toFixed(1)} ${(cy - amp * s).toFixed(1)}`;
    }
    let out = `<g>`;
    out += `<path d="${d1}" fill="none" stroke="${ink}" stroke-width="24" stroke-linecap="round"/>`;
    out += `<path d="${d1}" fill="none" stroke="url(#goldFoil)" stroke-width="14" stroke-linecap="round"/>`;
    out += `<path d="${d2}" fill="none" stroke="${ink}" stroke-width="24" stroke-linecap="round"/>`;
    out += `<path d="${d2}" fill="none" stroke="url(#goldFoil)" stroke-width="14" stroke-linecap="round"/>`;
    for (let i = 0; i < steps; i += 2) {
      const x0 = xStart + i * stepW;
      const x1 = x0 + stepW;
      const seg = `M ${x0.toFixed(1)} ${(cy - amp).toFixed(1)} C ${(x0 + stepW * 0.35).toFixed(1)} ${(cy - amp).toFixed(1)}, ${(x0 + stepW * 0.65).toFixed(1)} ${(cy + amp).toFixed(1)}, ${x1.toFixed(1)} ${(cy + amp).toFixed(1)}`;
      out += `<path d="${seg}" fill="none" stroke="${ink}" stroke-width="24" stroke-linecap="butt"/>`;
      out += `<path d="${seg}" fill="none" stroke="url(#goldFoil)" stroke-width="14" stroke-linecap="butt"/>`;
      out += `<path d="${seg}" fill="none" stroke="#FFF4C8" stroke-width="3" stroke-linecap="butt" opacity="0.65"/>`;
    }
    out += `</g>`;
    return out;
  }

  // Architectural Pointed-Arch Frame Path (Outer & Inner, leaving center 100% transparent!)
  const archOuter = `M 470 1780 L 470 610 C 470 330, 880 185, 1500 185 C 2120 185, 2530 330, 2530 610 L 2530 1780 Z`;
  const archMid = `M 555 1700 L 555 628 C 555 395, 928 268, 1500 268 C 2072 268, 2445 395, 2445 628 L 2445 1700 Z`;
  const archInner = `M 605 1652 L 605 645 C 605 432, 955 316, 1500 316 C 2045 316, 2395 432, 2395 645 L 2395 1652 Z`;

  const body = `
  <g id="celtic_knotwork_arch_copy_space_frame">
    <!-- Outer Pine & Gold Double Architectural Frame Band (Hollow Center!) -->
    <g id="architectural_arch_borders">
      <path d="${archOuter}" fill="none" stroke="${ink}" stroke-width="26" stroke-linejoin="round"/>
      <path d="${archOuter}" fill="none" stroke="url(#pineRibbon)" stroke-width="16" stroke-linejoin="round"/>
      <path d="${archOuter}" fill="none" stroke="url(#goldFoil)" stroke-width="6" stroke-linejoin="round"/>

      <path d="${archMid}" fill="none" stroke="${ink}" stroke-width="14" stroke-linejoin="round"/>
      <path d="${archMid}" fill="none" stroke="url(#goldFoil)" stroke-width="7.5" stroke-linejoin="round"/>

      <path d="${archInner}" fill="none" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
      <path d="${archInner}" fill="none" stroke="#377C54" stroke-width="3.5" stroke-dasharray="16 12" stroke-linejoin="round"/>
    </g>

    <!-- Braided Celtic Side Pillars & Bottom Bar -->
    <g id="celtic_braid_pillars">
      ${verticalBraid(512, 690, 1650, 20, 10)}
      ${verticalBraid(2488, 690, 1650, 20, 10)}
      ${horizontalBraid(630, 2370, 1740, 18, 16)}
    </g>

    <!-- Crown Celtic Triquetra Medallion & Symmetrical Botanical Sprays -->
    <g id="arch_crown_ornament">
      <!-- Flanking Gold Scrolls along upper arch -->
      <path d="M 1320 222 C 1180 218, 1085 262, 1015 294 C 1095 295, 1175 265, 1270 258" fill="none" stroke="${ink}" stroke-width="14" stroke-linecap="round"/>
      <path d="M 1320 222 C 1180 218, 1085 262, 1015 294 C 1095 295, 1175 265, 1270 258" fill="none" stroke="url(#goldFoil)" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M 1680 222 C 1820 218, 1915 262, 1985 294 C 1905 295, 1825 265, 1730 258" fill="none" stroke="${ink}" stroke-width="14" stroke-linecap="round"/>
      <path d="M 1680 222 C 1820 218, 1915 262, 1985 294 C 1905 295, 1825 265, 1730 258" fill="none" stroke="url(#goldFoil)" stroke-width="7.5" stroke-linecap="round"/>

      <!-- Crown Emerald Shamrock Sprays -->
      ${shamrockSvg(1345, 224, 62, -52, 3, 'url(#emeraldGrad)', '#77C992', ink, 4.5, false)}
      ${shamrockSvg(1655, 224, 62, 52, 3, 'url(#emeraldGrad)', '#77C992', ink, 4.5, false)}
      ${ivyLeafSvg(1245, 240, 74, 24, -76, 'url(#emeraldGrad)', '#77C992', ink, 4)}
      ${ivyLeafSvg(1755, 240, 74, 24, 76, 'url(#emeraldGrad)', '#77C992', ink, 4)}

      <!-- Central Illuminated Crown Triquetra -->
      <circle cx="1500" cy="224" r="98" fill="url(#pineRibbon)" stroke="${ink}" stroke-width="10"/>
      <circle cx="1500" cy="224" r="84" fill="none" stroke="url(#goldFoil)" stroke-width="5"/>
      ${celticTriquetraSvg(1500, 226, 72, 15, 'url(#goldFoil)', ink)}
    </g>

    <!-- Upper Shoulder Medallions (Left & Right) -->
    <g id="shoulder_ornaments">
      <circle cx="512" cy="610" r="56" fill="url(#pineRibbon)" stroke="${ink}" stroke-width="9"/>
      ${shamrockSvg(512, 610, 46, -15, 4, 'url(#emeraldGrad)', '#77C992', ink, 4, false)}

      <circle cx="2488" cy="610" r="56" fill="url(#pineRibbon)" stroke="${ink}" stroke-width="9"/>
      ${shamrockSvg(2488, 610, 46, 15, 4, 'url(#emeraldGrad)', '#77C992', ink, 4, false)}
    </g>

    <!-- Bottom Corner Celtic Triquetra Knots & Clovers -->
    <g id="bottom_corner_knots">
      <!-- Bottom-Left -->
      <rect x="444" y="1674" width="136" height="136" rx="22" fill="url(#pineRibbon)" stroke="${ink}" stroke-width="10"/>
      ${celticTriquetraSvg(512, 1742, 52, 12, 'url(#goldFoil)', ink, '#FFFFFF', 180)}
      ${shamrockSvg(428, 1656, 56, -42, 3, 'url(#emeraldGrad)', '#77C992', ink, 4.5, false)}

      <!-- Bottom-Right -->
      <rect x="2420" y="1674" width="136" height="136" rx="22" fill="url(#pineRibbon)" stroke="${ink}" stroke-width="10"/>
      ${celticTriquetraSvg(2488, 1742, 52, 12, 'url(#goldFoil)', ink, '#FFFFFF', 180)}
      ${shamrockSvg(2572, 1656, 56, 42, 3, 'url(#emeraldGrad)', '#77C992', ink, 4.5, false)}

      <!-- Bottom Center Finial -->
      <ellipse cx="1500" cy="1740" rx="115" ry="48" fill="url(#pineRibbon)" stroke="${ink}" stroke-width="9"/>
      <ellipse cx="1500" cy="1740" rx="96" ry="34" fill="none" stroke="url(#goldFoil)" stroke-width="4"/>
      ${shamrockSvg(1500, 1740, 42, 0, 4, 'url(#emeraldGrad)', '#77C992', ink, 4, false)}
      <circle cx="1360" cy="1740" r="10" fill="url(#goldFoil)" stroke="${ink}" stroke-width="4"/>
      <circle cx="1640" cy="1740" r="10" fill="url(#goldFoil)" stroke="${ink}" stroke-width="4"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S73: SET OF 6 ARTISANAL IRISH CRAFT & BOTANICAL HERITAGE ELEMENTS
// ============================================================================
function buildS73() {
  const ink = '#1B2B22';
  const defs = `
    <linearGradient id="emeraldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3E9E63"/>
      <stop offset="55%" stop-color="#236E43"/>
      <stop offset="100%" stop-color="#134529"/>
    </linearGradient>
    <linearGradient id="sageGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#89B87A"/>
      <stop offset="55%" stop-color="#588A56"/>
      <stop offset="100%" stop-color="#375D3B"/>
    </linearGradient>
    <linearGradient id="barleyGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAE292"/>
      <stop offset="55%" stop-color="#D9A33A"/>
      <stop offset="100%" stop-color="#A67119"/>
    </linearGradient>
    <linearGradient id="copperGrad" x1="0%" y1="0%" x2="100%" y2="15%">
      <stop offset="0%" stop-color="#F2B480"/>
      <stop offset="28%" stop-color="#D67F45"/>
      <stop offset="68%" stop-color="#A65322"/>
      <stop offset="100%" stop-color="#6F3111"/>
    </linearGradient>
    <linearGradient id="brassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FBF0B7"/>
      <stop offset="48%" stop-color="#D8A338"/>
      <stop offset="100%" stop-color="#8E6014"/>
    </linearGradient>
    <linearGradient id="walnutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8B4D2E"/>
      <stop offset="55%" stop-color="#5B2D18"/>
      <stop offset="100%" stop-color="#391A0D"/>
    </linearGradient>
    <linearGradient id="creamRibbon" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="100%" stop-color="#EADDC4"/>
    </linearGradient>`;

  // ELEMENT 1 (560, 520): Botanical Shamrock Bouquet with Twine
  const elem1 = `
  <g id="elem_1_botanical_shamrock_cluster" transform="translate(560, 535)">
    <!-- Curved intersecting stems -->
    <path d="M -95 -65 C -45 65, -20 165, 28 285" fill="none" stroke="${ink}" stroke-width="18" stroke-linecap="round"/>
    <path d="M -95 -65 C -45 65, -20 165, 28 285" fill="none" stroke="#2D7D4E" stroke-width="9" stroke-linecap="round"/>
    <path d="M 105 -45 C 48 80, 15 170, -34 285" fill="none" stroke="${ink}" stroke-width="18" stroke-linecap="round"/>
    <path d="M 105 -45 C 48 80, 15 170, -34 285" fill="none" stroke="#2D7D4E" stroke-width="9" stroke-linecap="round"/>
    <path d="M 0 -175 C 4 -20, -6 140, 2 295" fill="none" stroke="${ink}" stroke-width="18" stroke-linecap="round"/>
    <path d="M 0 -175 C 4 -20, -6 140, 2 295" fill="none" stroke="#368E5A" stroke-width="9" stroke-linecap="round"/>
    <!-- Delicate curly tendrils -->
    <path d="M -16 95 C -95 90, -118 145, -72 162 C -46 170, -38 140, -60 132" fill="none" stroke="${ink}" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M 16 112 C 95 108, 120 162, 74 176 C 48 184, 42 156, 64 148" fill="none" stroke="${ink}" stroke-width="5.5" stroke-linecap="round"/>
    <!-- 3 Shamrock Heads -->
    ${shamrockSvg(-108, -75, 118, -26, 3, 'url(#emeraldGrad)', '#7ED198', ink, 6.5, false)}
    ${shamrockSvg(112, -55, 112, 24, 4, 'url(#emeraldGrad)', '#7ED198', ink, 6.5, false)}
    ${shamrockSvg(0, -185, 130, 0, 3, 'url(#emeraldGrad)', '#7ED198', ink, 7, false)}
    <!-- Tied Brass Twine Bow -->
    <g transform="translate(0, 185)">
      <path d="M -38 -14 C -85 -46, -104 14, -42 18 Z" fill="url(#brassGrad)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M 38 -14 C 85 -46, 104 14, 42 18 Z" fill="url(#brassGrad)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
      <rect x="-42" y="-16" width="84" height="32" rx="12" fill="url(#brassGrad)" stroke="${ink}" stroke-width="6.5"/>
      <path d="M -18 16 C -34 54, -52 84, -66 105" fill="none" stroke="${ink}" stroke-width="11" stroke-linecap="round"/>
      <path d="M -18 16 C -34 54, -52 84, -66 105" fill="none" stroke="#DDA83B" stroke-width="5" stroke-linecap="round"/>
      <path d="M 18 16 C 34 54, 54 82, 68 102" fill="none" stroke="${ink}" stroke-width="11" stroke-linecap="round"/>
      <path d="M 18 16 C 34 54, 54 82, 68 102" fill="none" stroke="#DDA83B" stroke-width="5" stroke-linecap="round"/>
    </g>
  </g>`;

  // ELEMENT 2 (1500, 520): Artisanal Golden Barley & Wheat Sheaf
  const elem2 = `
  <g id="elem_2_golden_barley_sheaf" transform="translate(1500, 550)">
    ${barleyStalkSvg(-22, 260, 560, -24, -40, 'url(#barleyGold)', '#9A6814', ink, 4.2)}
    ${barleyStalkSvg(22, 260, 560, 24, 40, 'url(#barleyGold)', '#9A6814', ink, 4.2)}
    ${barleyStalkSvg(-10, 270, 595, -11, -18, 'url(#barleyGold)', '#9A6814', ink, 4.4)}
    ${barleyStalkSvg(10, 270, 595, 11, 18, 'url(#barleyGold)', '#9A6814', ink, 4.4)}
    ${barleyStalkSvg(0, 278, 625, 0, 0, 'url(#barleyGold)', '#9A6814', ink, 4.6)}
    <!-- Heritage Emerald Ribbon Wrap -->
    <g transform="translate(0, 125)">
      <path d="M -52 -16 C -118 -56, -135 22, -55 24 Z" fill="url(#emeraldGrad)" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M 52 -16 C 118 -56, 135 22, 55 24 Z" fill="url(#emeraldGrad)" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M -46 20 L -95 112 L -56 96 L -38 124 L -10 24 Z" fill="url(#emeraldGrad)" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M 46 20 L 95 112 L 56 96 L 38 124 L 10 24 Z" fill="url(#emeraldGrad)" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>
      <rect x="-56" y="-22" width="112" height="44" rx="14" fill="url(#emeraldGrad)" stroke="${ink}" stroke-width="7.5"/>
      <line x1="-42" y1="0" x2="42" y2="0" stroke="#DFB148" stroke-width="5" stroke-linecap="round"/>
    </g>
  </g>`;

  // ELEMENT 3 (2440, 520): Traditional Irish Whiskey Copper Pot Still
  const elem3 = `
  <g id="elem_3_copper_pot_still" transform="translate(2440, 535)">
    <!-- Swan-neck Lyne Arm leading to right condenser -->
    <path d="M -60 -195 C -60 -310, 75 -310, 145 -225 L 205 -155" fill="none" stroke="${ink}" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M -60 -195 C -60 -310, 75 -310, 145 -225 L 205 -155" fill="none" stroke="url(#copperGrad)" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Right Condenser Drum -->
    <rect x="148" y="-148" width="128" height="395" rx="20" fill="url(#copperGrad)" stroke="${ink}" stroke-width="9"/>
    <rect x="140" y="-162" width="144" height="28" rx="10" fill="url(#brassGrad)" stroke="${ink}" stroke-width="7"/>
    <rect x="140" y="232" width="144" height="28" rx="10" fill="url(#brassGrad)" stroke="${ink}" stroke-width="7"/>
    <!-- Condenser Bands & Spout -->
    <rect x="148" y="-42" width="128" height="20" fill="url(#brassGrad)" stroke="${ink}" stroke-width="5.5"/>
    <rect x="148" y="102" width="128" height="20" fill="url(#brassGrad)" stroke="${ink}" stroke-width="5.5"/>
    <path d="M 276 185 L 316 185 L 316 218" fill="none" stroke="${ink}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 276 185 L 316 185 L 316 218" fill="none" stroke="#E8BC58" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>

    <!-- Main Copper Pot Still Body (Onion Dome + Tapered Neck) -->
    <path d="M -112 -185 L -8 -185 L 18 -38 C 98 15, 118 112, 92 225 L -212 225 C -238 112, -218 15, -138 -38 Z" fill="url(#copperGrad)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <!-- Brass Base Pedestal -->
    <path d="M -230 225 L 110 225 L 128 272 L -248 272 Z" fill="url(#walnutGrad)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <!-- Brass Neck Collar & Rivets -->
    <rect x="-126" y="-198" width="132" height="28" rx="10" fill="url(#brassGrad)" stroke="${ink}" stroke-width="7"/>
    <path d="M -146 -38 L 26 -38" fill="none" stroke="url(#brassGrad)" stroke-width="18" stroke-linecap="round"/>
    <path d="M -146 -38 L 26 -38" fill="none" stroke="${ink}" stroke-width="5" stroke-dasharray="2 22" stroke-linecap="round"/>
    <!-- Brass Hatch / Sight Glass on Belly -->
    <circle cx="-60" cy="96" r="56" fill="url(#brassGrad)" stroke="${ink}" stroke-width="7.5"/>
    <circle cx="-60" cy="96" r="34" fill="#32180C" stroke="${ink}" stroke-width="5"/>
    <path d="M -78 82 A 22 22 0 0 1 -46 76" fill="none" stroke="#F8E2A6" stroke-width="5" stroke-linecap="round"/>
    <!-- Copper Specular Highlights -->
    <path d="M -154 24 C -185 78, -188 142, -166 196" fill="none" stroke="#FFE5C4" stroke-width="12" stroke-linecap="round" opacity="0.62"/>
    <path d="M -94 -152 L -110 -58" fill="none" stroke="#FFE5C4" stroke-width="9" stroke-linecap="round" opacity="0.55"/>
  </g>`;

  // ELEMENT 4 (560, 1460): Gilded Celtic Harp Badge Emblem
  const elem4 = `
  <g id="elem_4_gilded_celtic_harp_emblem" transform="translate(560, 1465)">
    <!-- Strings (solid hex color, zero gradient stroke!) -->
    <line x1="-108" y1="-128" x2="-36" y2="165" stroke="#D8A338" stroke-width="4.5"/>
    <line x1="-82" y1="-155" x2="-12" y2="152" stroke="#D8A338" stroke-width="4.5"/>
    <line x1="-54" y1="-168" x2="12" y2="136" stroke="#D8A338" stroke-width="4.5"/>
    <line x1="-26" y1="-166" x2="36" y2="118" stroke="#D8A338" stroke-width="4.5"/>
    <line x1="2" y1="-156" x2="60" y2="96" stroke="#D8A338" stroke-width="4.5"/>
    <line x1="30" y1="-142" x2="82" y2="74" stroke="#D8A338" stroke-width="4.5"/>
    <line x1="58" y1="-128" x2="104" y2="52" stroke="#D8A338" stroke-width="4.5"/>
    <line x1="86" y1="-122" x2="126" y2="28" stroke="#D8A338" stroke-width="4.5"/>
    <!-- Curved Forepillar (Left) -->
    <path d="M -126 -160 C -222 -65, -218 125, -86 238 L -38 238 C -152 135, -160 -42, -88 -126 Z" fill="url(#brassGrad)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <!-- S-Curved Harmonic Neck (Top) -->
    <path d="M -144 -174 C -106 -248, -22 -252, 46 -208 C 98 -174, 152 -166, 184 -212 C 198 -178, 182 -128, 146 -112 C 92 -92, 34 -128, -22 -148 C -66 -164, -104 -148, -118 -118 Z" fill="url(#brassGrad)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <!-- Carved Walnut Soundbox (Right Diagonal) -->
    <path d="M 142 -120 L 182 -94 L 18 244 L -56 244 Z" fill="url(#walnutGrad)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
    <!-- Soundbox Gold Trim & Soundholes -->
    <circle cx="96" cy="-16" r="14" fill="url(#brassGrad)" stroke="${ink}" stroke-width="4.5"/>
    <circle cx="52" cy="76" r="17" fill="url(#brassGrad)" stroke="${ink}" stroke-width="4.5"/>
    <circle cx="6" cy="168" r="20" fill="url(#brassGrad)" stroke="${ink}" stroke-width="4.5"/>
    <!-- Pedestal Foot -->
    <path d="M -112 238 L 48 238 L 62 276 L -126 276 Z" fill="url(#brassGrad)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <!-- Small Emerald Clover Accent at Base -->
    ${shamrockSvg(-128, 224, 52, -28, 3, 'url(#emeraldGrad)', '#7ED198', ink, 4.5, false)}
  </g>`;

  // ELEMENT 5 (1500, 1460): Botanical Brewing Hops Cones & Vine Leaves
  function hopCone(cx, cy, scale, rotDeg) {
    let out = `<g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${scale})">`;
    // Layered overlapping hops bracts (bottom-up for depth)
    const rows = [
      { y: 78, xs: [0], rx: 32, ry: 44 },
      { y: 42, xs: [-28, 28], rx: 34, ry: 44 },
      { y: 4, xs: [-38, 0, 38], rx: 34, ry: 44 },
      { y: -38, xs: [-32, 32], rx: 34, ry: 42 },
      { y: -74, xs: [0], rx: 34, ry: 40 },
    ];
    for (const r of rows) {
      for (const x of r.xs) {
        out += `<ellipse cx="${x}" cy="${r.y}" rx="${r.rx}" ry="${r.ry}" fill="url(#sageGrad)" stroke="${ink}" stroke-width="6.5"/>`;
        out += `<path d="M ${x - r.rx * 0.45} ${r.y - r.ry * 0.2} Q ${x} ${r.y - r.ry * 0.65} ${x + r.rx * 0.45} ${r.y - r.ry * 0.2}" fill="none" stroke="#B6DB9C" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`;
      }
    }
    out += `</g>`;
    return out;
  }

  const elem5 = `
  <g id="elem_5_brewing_hops_sprig" transform="translate(1500, 1465)">
    <!-- Winding Vine Stem -->
    <path d="M -215 -148 C -92 -215, 75 -195, 195 -112" fill="none" stroke="${ink}" stroke-width="18" stroke-linecap="round"/>
    <path d="M -215 -148 C -92 -215, 75 -195, 195 -112" fill="none" stroke="#3B7847" stroke-width="9" stroke-linecap="round"/>
    <!-- Broad Botanical Hops Leaves -->
    ${ivyLeafSvg(-105, -172, 165, 74, -48, 'url(#emeraldGrad)', '#7ED198', ink, 6.5)}
    ${ivyLeafSvg(105, -162, 158, 70, 52, 'url(#emeraldGrad)', '#7ED198', ink, 6.5)}
    ${ivyLeafSvg(8, -178, 138, 56, 6, 'url(#emeraldGrad)', '#7ED198', ink, 6)}
    <!-- Hanging Stems to Hops Cones -->
    <path d="M -74 -175 Q -108 -95 -116 -32" fill="none" stroke="${ink}" stroke-width="12" stroke-linecap="round"/>
    <path d="M 62 -172 Q 108 -92 122 -24" fill="none" stroke="${ink}" stroke-width="12" stroke-linecap="round"/>
    <path d="M -4 -180 Q 6 -92 2 18" fill="none" stroke="${ink}" stroke-width="12" stroke-linecap="round"/>
    <!-- 3 Plump Hops Cones -->
    ${hopCone(-118, 45, 0.96, 14)}
    ${hopCone(124, 52, 0.92, -16)}
    ${hopCone(2, 118, 1.12, 2)}
  </g>`;

  // ELEMENT 6 (2440, 1460): Lucky Brass Horseshoe & Blank Scroll Ribbon Badge
  const elem6 = `
  <g id="elem_6_horseshoe_ribbon_seal" transform="translate(2440, 1460)">
    <!-- Flanking Emerald Clovers behind horseshoe -->
    ${shamrockSvg(-186, -42, 74, -38, 3, 'url(#emeraldGrad)', '#7ED198', ink, 5.5, false)}
    ${shamrockSvg(186, -42, 74, 38, 3, 'url(#emeraldGrad)', '#7ED198', ink, 5.5, false)}
    <!-- Heavy Brass Horseshoe (U-shape open top for luck) -->
    <path d="M -148 -178 C -192 -55, -196 155, 0 185 C 196 155, 192 -55, 148 -178 L 84 -162 C 118 -64, 116 94, 0 112 C -116 94, -118 -64, -84 -162 Z" fill="url(#brassGrad)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <!-- Inner Recessed Groove -->
    <path d="M -120 -142 C -154 -48, -152 122, 0 148 C 152 122, 154 -48, 120 -142" fill="none" stroke="#855812" stroke-width="10" stroke-linecap="round"/>
    <!-- Horseshoe Nail Holes -->
    <rect x="-142" y="-114" width="18" height="26" rx="5" fill="${ink}" transform="rotate(-14 -133 -101)"/>
    <rect x="-152" y="-36" width="18" height="26" rx="5" fill="${ink}" transform="rotate(-6 -143 -23)"/>
    <rect x="-136" y="42" width="18" height="26" rx="5" fill="${ink}" transform="rotate(14 -127 55)"/>
    <rect x="124" y="-114" width="18" height="26" rx="5" fill="${ink}" transform="rotate(14 133 -101)"/>
    <rect x="134" y="-36" width="18" height="26" rx="5" fill="${ink}" transform="rotate(6 143 -23)"/>
    <rect x="118" y="42" width="18" height="26" rx="5" fill="${ink}" transform="rotate(-14 127 55)"/>

    <!-- Blank Cream Scroll Ribbon across lower horseshoe (zero text!) -->
    <g transform="translate(0, 122)">
      <!-- Ribbon back swallowtails -->
      <path d="M -182 8 L -268 24 L -236 66 L -264 106 L -156 88 Z" fill="#D4C2A1" stroke="${ink}" stroke-width="7.5" stroke-linejoin="round"/>
      <path d="M 182 8 L 268 24 L 236 66 L 264 106 L 156 88 Z" fill="#D4C2A1" stroke="${ink}" stroke-width="7.5" stroke-linejoin="round"/>
      <!-- Ribbon front curved banner -->
      <path d="M -195 -16 C -80 22, 80 22, 195 -16 L 185 78 C 75 112, -75 112, -185 78 Z" fill="url(#creamRibbon)" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
      <path d="M -172 4 C -68 38, 68 38, 172 4" fill="none" stroke="#C89B3C" stroke-width="4" stroke-linecap="round"/>
      <path d="M -166 60 C -65 92, 65 92, 166 60" fill="none" stroke="#C89B3C" stroke-width="4" stroke-linecap="round"/>
    </g>
    <!-- Top Center 4-Leaf Clover Seal -->
    ${shamrockSvg(0, -142, 58, 0, 4, 'url(#emeraldGrad)', '#7ED198', ink, 5.5, false)}
  </g>`;

  const body = `
  <g id="irish_craft_botanical_6in1_pack">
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
// S74: HERITAGE EMERALD & BRASS BOTANICAL CLOVER & CELTIC SEAMLESS PATTERN
// ============================================================================
function buildS74() {
  const ink = '#092217';
  const gold = '#E0B962';
  const goldLight = '#F6DF9F';
  const sage = '#367A51';
  const sageLight = '#5DA677';
  const ivory = '#F3EAD8';

  // Helper: Small seamless clover motif inside 500x500 tile
  function tileClover(cx, cy, s, rot) {
    return `<g transform="translate(${cx},${cy}) rotate(${rot})">
      ${[0, 120, 240].map((a) => `<g transform="rotate(${a})">
        <path d="M 0 0 C ${(-s * 0.25).toFixed(1)} ${(-s * 0.25).toFixed(1)}, ${(-s * 1.1).toFixed(1)} ${(-s * 0.5).toFixed(1)}, ${(-s * 0.85).toFixed(1)} ${(-s * 0.85).toFixed(1)} C ${(-s * 0.6).toFixed(1)} ${(-s * 1.1).toFixed(1)}, ${(-s * 0.14).toFixed(1)} ${(-s * 1.02).toFixed(1)}, 0 ${(-s * 0.78).toFixed(1)} C ${(s * 0.14).toFixed(1)} ${(-s * 1.02).toFixed(1)}, ${(s * 0.6).toFixed(1)} ${(-s * 1.1).toFixed(1)}, ${(s * 0.85).toFixed(1)} ${(-s * 0.85).toFixed(1)} C ${(s * 1.1).toFixed(1)} ${(-s * 0.5).toFixed(1)}, ${(s * 0.25).toFixed(1)} ${(-s * 0.25).toFixed(1)}, 0 0 Z" fill="${sage}" stroke="${gold}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M 0 ${(-s * 0.15).toFixed(1)} L 0 ${(-s * 0.65).toFixed(1)}" fill="none" stroke="${sageLight}" stroke-width="2" stroke-linecap="round"/>
      </g>`).join('')}
      <circle cx="0" cy="0" r="${(s * 0.14).toFixed(1)}" fill="${goldLight}" stroke="${ink}" stroke-width="2"/>
    </g>`;
  }

  // Helper: Geometric Celtic Diamond Rosette Medallion
  function celticMedallion(cx, cy, r) {
    return `<g transform="translate(${cx},${cy})">
      <circle cx="0" cy="0" r="${r}" fill="#123F2B" stroke="${gold}" stroke-width="4.5"/>
      <circle cx="0" cy="0" r="${(r * 0.82).toFixed(1)}" fill="none" stroke="${goldLight}" stroke-width="2" stroke-dasharray="8 6"/>
      ${celticTriquetraSvg(0, 0, r * 0.68, 9, gold, ink, '#123F2B', 0)}
      ${[0, 90, 180, 270].map((a) => `<path d="M 0 ${(-r - 22).toFixed(1)} L 8 ${(-r - 6).toFixed(1)} L 0 ${(-r + 2).toFixed(1)} L -8 ${(-r - 6).toFixed(1)} Z" fill="${ivory}" transform="rotate(${a})"/>`).join('')}
    </g>`;
  }

  // Helper: Small ivory 4-petal botanical star blossom
  function starBlossom(cx, cy, r) {
    return `<g transform="translate(${cx},${cy})">
      ${[0, 45, 90, 135].map((a) => `<ellipse cx="0" cy="0" rx="${(r * 0.34).toFixed(1)}" ry="${r.toFixed(1)}" fill="${ivory}" opacity="0.92" transform="rotate(${a})"/>`).join('')}
      <circle cx="0" cy="0" r="${(r * 0.34).toFixed(1)}" fill="${gold}"/>
    </g>`;
  }

  // Build exact 500x500 mathematically seamless tile (divides 3000x2000 evenly into 6x4)
  const tileContent = `
    <!-- Deep Velvet Emerald Base -->
    <rect x="0" y="0" width="500" height="500" fill="#0E3323"/>

    <!-- Seamless Ogee Golden Vine Lattice (connects edges seamlessly at 0, 250, 500) -->
    <path d="M 0 0 C 125 65, 185 125, 250 250 C 315 125, 375 65, 500 0" fill="none" stroke="${gold}" stroke-width="4.5" opacity="0.72"/>
    <path d="M 0 500 C 125 435, 185 375, 250 250 C 315 375, 375 435, 500 500" fill="none" stroke="${gold}" stroke-width="4.5" opacity="0.72"/>
    <path d="M 0 250 C 65 125, 125 65, 250 0 C 375 65, 435 125, 500 250" fill="none" stroke="${sageLight}" stroke-width="3" stroke-dasharray="10 8" opacity="0.55"/>
    <path d="M 0 250 C 65 375, 125 435, 250 500 C 375 435, 435 375, 500 250" fill="none" stroke="${sageLight}" stroke-width="3" stroke-dasharray="10 8" opacity="0.55"/>

    <!-- Secondary Diagonal Botanical Leaves along Ogee curves -->
    ${ivyLeafSvg(125, 125, 48, 18, -45, sage, sageLight, ink, 2.5)}
    ${ivyLeafSvg(375, 125, 48, 18, 45, sage, sageLight, ink, 2.5)}
    ${ivyLeafSvg(125, 375, 48, 18, -135, sage, sageLight, ink, 2.5)}
    ${ivyLeafSvg(375, 375, 48, 18, 135, sage, sageLight, ink, 2.5)}

    <!-- 4 Radiating Clover Sprays around Center Medallion -->
    ${tileClover(125, 125, 44, -30)}
    ${tileClover(375, 125, 44, 30)}
    ${tileClover(125, 375, 44, -150)}
    ${tileClover(375, 375, 44, 150)}

    <!-- Edge-Midpoint Clovers (wrapped symmetrically at top/bottom & left/right) -->
    ${tileClover(250, 0, 50, 0)}
    ${tileClover(250, 500, 50, 0)}
    ${tileClover(0, 250, 50, 90)}
    ${tileClover(500, 250, 50, 90)}

    <!-- Ivory Botanical Star Blossoms -->
    ${starBlossom(250, 118, 16)}
    ${starBlossom(250, 382, 16)}
    ${starBlossom(118, 250, 16)}
    ${starBlossom(382, 250, 16)}

    <!-- Gold Dotwork Micro-Accents -->
    <circle cx="72" cy="185" r="4.5" fill="${goldLight}"/>
    <circle cx="428" cy="185" r="4.5" fill="${goldLight}"/>
    <circle cx="72" cy="315" r="4.5" fill="${goldLight}"/>
    <circle cx="428" cy="315" r="4.5" fill="${goldLight}"/>
    <circle cx="185" cy="72" r="4.5" fill="${goldLight}"/>
    <circle cx="315" cy="72" r="4.5" fill="${goldLight}"/>
    <circle cx="185" cy="428" r="4.5" fill="${goldLight}"/>
    <circle cx="315" cy="428" r="4.5" fill="${goldLight}"/>

    <!-- Center Celtic Medallion -->
    ${celticMedallion(250, 250, 74)}

    <!-- Wrapped Corner Celtic Medallions (exact 4-corner wrap for seamless tiling!) -->
    ${celticMedallion(0, 0, 68)}
    ${celticMedallion(500, 0, 68)}
    ${celticMedallion(0, 500, 68)}
    ${celticMedallion(500, 500, 68)}
  `;

  const defs = `
    <pattern id="heritageCelticBotanicalTile" x="0" y="0" width="500" height="500" patternUnits="userSpaceOnUse">
      ${tileContent}
    </pattern>`;

  const body = `
  <g id="heritage_emerald_brass_seamless_pattern">
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#heritageCelticBotanicalTile)"/>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S75: CARVED MAHOGANY & GILDED BRASS CELTIC HARP WITH BOTANICAL IVY HERO
// ============================================================================
function buildS75() {
  const ink = '#24140E';
  const defs = `
    <linearGradient id="mahoganyBody" x1="0%" y1="0%" x2="100%" y2="25%">
      <stop offset="0%" stop-color="#A85936"/>
      <stop offset="32%" stop-color="#7B371E"/>
      <stop offset="72%" stop-color="#532112"/>
      <stop offset="100%" stop-color="#36140A"/>
    </linearGradient>
    <linearGradient id="mahoganyDark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#6B2E19"/>
      <stop offset="100%" stop-color="#2E1109"/>
    </linearGradient>
    <linearGradient id="gildedBrass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF0B5"/>
      <stop offset="30%" stop-color="#E2AF42"/>
      <stop offset="70%" stop-color="#B07A1C"/>
      <stop offset="100%" stop-color="#F2D27C"/>
    </linearGradient>
    <linearGradient id="emeraldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#359A5E"/>
      <stop offset="55%" stop-color="#1B663C"/>
      <stop offset="100%" stop-color="#0E3E23"/>
    </linearGradient>`;

  // Generate 16 crisp angled metallic harp strings (solid hex colors — zero gradient strokes!)
  let stringsSvg = '';
  const numStrings = 16;
  for (let i = 0; i < numStrings; i++) {
    const t = i / (numStrings - 1);
    // Top attachment along S-curved harmonic neck
    const x1 = 1175 + t * 575;
    const y1 = 560 - Math.sin(t * Math.PI * 1.15) * 95 + t * 48;
    // Bottom attachment along slanted mahogany soundbox spine
    const x2 = 1368 + t * 476;
    const y2 = 1495 - t * 885;
    const strColor = i % 5 === 0 ? '#D99F32' : '#E7D7AE';
    stringsSvg += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${ink}" stroke-width="7.5" opacity="0.45"/>`;
    stringsSvg += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${strColor}" stroke-width="4"/>`;
    // Brass tuning pin on neck
    stringsSvg += `<circle cx="${x1.toFixed(1)}" cy="${(y1 - 24).toFixed(1)}" r="7.5" fill="url(#gildedBrass)" stroke="${ink}" stroke-width="3.2"/>`;
  }

  const body = `
  <g id="carved_mahogany_celtic_harp_hero">
    <!-- Subtle Ground Shadow -->
    <ellipse cx="1445" cy="1728" rx="395" ry="42" fill="#24140E" opacity="0.14"/>

    <!-- Taut Metallic Harp Strings -->
    <g id="harp_strings">
      ${stringsSvg}
    </g>

    <!-- Carved Mahogany Soundbox (Right Slanted Resonator) -->
    <g id="mahogany_soundbox">
      <!-- Side depth bevel -->
      <path d="M 1835 505 L 1962 562 L 1542 1622 L 1322 1622 Z" fill="url(#mahoganyDark)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
      <!-- Front soundboard face -->
      <path d="M 1780 482 L 1898 534 L 1465 1618 L 1288 1618 Z" fill="url(#mahoganyBody)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
      <!-- Gold Inlay Border on Soundboard -->
      <path d="M 1796 522 L 1862 552 L 1446 1582 L 1332 1582 Z" fill="none" stroke="url(#gildedBrass)" stroke-width="6.5" stroke-linejoin="round"/>
      <!-- Engraved Brass-Rimmed Soundholes -->
      <circle cx="1726" cy="795" r="30" fill="#2A1109" stroke="url(#gildedBrass)" stroke-width="8"/>
      <circle cx="1726" cy="795" r="35" fill="none" stroke="${ink}" stroke-width="4.5"/>
      <circle cx="1634" cy="1028" r="38" fill="#2A1109" stroke="url(#gildedBrass)" stroke-width="8.5"/>
      <circle cx="1634" cy="1028" r="44" fill="none" stroke="${ink}" stroke-width="4.5"/>
      <circle cx="1536" cy="1272" r="46" fill="#2A1109" stroke="url(#gildedBrass)" stroke-width="9"/>
      <circle cx="1536" cy="1272" r="52" fill="none" stroke="${ink}" stroke-width="4.5"/>
      <!-- Specular Wood Sheen -->
      <path d="M 1802 565 L 1408 1520" fill="none" stroke="#D99066" stroke-width="8" stroke-linecap="round" opacity="0.38"/>
    </g>

    <!-- Sweeping Gilded Brass Forepillar (Left Curved Column) -->
    <g id="gilded_brass_forepillar">
      <path d="M 1118 448 C 912 695, 922 1225, 1218 1618 L 1335 1618 C 1072 1265, 1058 755, 1226 522 Z" fill="url(#gildedBrass)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
      <!-- Carved Inner Recessed Channel along Forepillar -->
      <path d="M 1152 508 C 976 745, 988 1225, 1252 1575" fill="none" stroke="#8C5B12" stroke-width="18" stroke-linecap="round"/>
      <path d="M 1152 508 C 976 745, 988 1225, 1252 1575" fill="none" stroke="#FFF2BE" stroke-width="5" stroke-linecap="round" opacity="0.72"/>
      <!-- Engraved Spiral Motifs on Forepillar -->
      <circle cx="1058" cy="845" r="24" fill="none" stroke="${ink}" stroke-width="5.5"/>
      <circle cx="1058" cy="845" r="10" fill="url(#gildedBrass)" stroke="${ink}" stroke-width="4"/>
      <circle cx="1062" cy="1075" r="26" fill="none" stroke="${ink}" stroke-width="5.5"/>
      <circle cx="1062" cy="1075" r="11" fill="url(#gildedBrass)" stroke="${ink}" stroke-width="4"/>
      <circle cx="1115" cy="1305" r="24" fill="none" stroke="${ink}" stroke-width="5.5"/>
      <circle cx="1115" cy="1305" r="10" fill="url(#gildedBrass)" stroke="${ink}" stroke-width="4"/>
    </g>

    <!-- S-Curved Harmonic Neck & Finial Crown -->
    <g id="harmonic_neck_crown">
      <path d="M 1052 465 C 1112 292, 1295 256, 1495 348 C 1658 422, 1815 442, 1938 338 C 1986 418, 1958 532, 1868 572 C 1732 628, 1565 552, 1412 496 C 1278 446, 1184 485, 1142 562 Z" fill="url(#gildedBrass)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
      <!-- Mahogany Inlay Panel inside Harmonic Neck -->
      <path d="M 1126 446 C 1192 342, 1326 326, 1482 396 C 1632 462, 1775 492, 1888 426 C 1898 475, 1868 518, 1814 532 C 1696 562, 1554 495, 1418 448 C 1295 404, 1204 426, 1152 486 Z" fill="url(#mahoganyBody)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
      <!-- Crown Celtic Triquetra Medallion at Forepillar Junction -->
      <circle cx="1142" cy="442" r="76" fill="url(#gildedBrass)" stroke="${ink}" stroke-width="10"/>
      ${celticTriquetraSvg(1142, 444, 54, 11, '#1A5437', ink)}
      <!-- Top Specular Brass Highlight -->
      <path d="M 1222 330 C 1318 302, 1415 322, 1515 368" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity="0.72"/>
    </g>

    <!-- Sculpted Mahogany & Brass Pedestal Base -->
    <g id="harp_pedestal_base">
      <path d="M 1162 1605 L 1588 1605 L 1632 1678 L 1118 1678 Z" fill="url(#mahoganyBody)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <rect x="1140" y="1592" width="470" height="32" rx="10" fill="url(#gildedBrass)" stroke="${ink}" stroke-width="8"/>
      <rect x="1096" y="1674" width="558" height="38" rx="12" fill="url(#gildedBrass)" stroke="${ink}" stroke-width="9"/>
    </g>

    <!-- Sweeping Emerald Ivy & Clover Garland Cradling the Base -->
    <g id="botanical_ivy_garland">
      <!-- Graceful curved vine -->
      <path d="M 995 1472 C 1068 1645, 1255 1732, 1495 1712 C 1675 1698, 1805 1615, 1865 1468" fill="none" stroke="${ink}" stroke-width="16" stroke-linecap="round"/>
      <path d="M 995 1472 C 1068 1645, 1255 1732, 1495 1712 C 1675 1698, 1805 1615, 1865 1468" fill="none" stroke="#287649" stroke-width="8" stroke-linecap="round"/>
      <!-- Ivy leaves along garland -->
      ${ivyLeafSvg(1038, 1525, 118, 48, -58, 'url(#emeraldGrad)', '#7ED198', ink, 5.5)}
      ${ivyLeafSvg(1148, 1628, 112, 46, -122, 'url(#emeraldGrad)', '#7ED198', ink, 5.5)}
      ${ivyLeafSvg(1312, 1694, 108, 44, -155, 'url(#emeraldGrad)', '#7ED198', ink, 5.5)}
      ${ivyLeafSvg(1595, 1695, 112, 46, 148, 'url(#emeraldGrad)', '#7ED198', ink, 5.5)}
      ${ivyLeafSvg(1748, 1622, 116, 48, 115, 'url(#emeraldGrad)', '#7ED198', ink, 5.5)}
      ${ivyLeafSvg(1838, 1515, 118, 48, 56, 'url(#emeraldGrad)', '#7ED198', ink, 5.5)}
      <!-- Accent Clovers & Golden Berries -->
      ${shamrockSvg(1062, 1588, 86, -24, 3, 'url(#emeraldGrad)', '#7ED198', ink, 5.5, false)}
      ${shamrockSvg(1445, 1692, 92, 8, 4, 'url(#emeraldGrad)', '#7ED198', ink, 5.5, false)}
      ${shamrockSvg(1782, 1575, 84, 28, 3, 'url(#emeraldGrad)', '#7ED198', ink, 5.5, false)}
      <!-- Golden Berries -->
      <circle cx="1222" cy="1668" r="15" fill="url(#gildedBrass)" stroke="${ink}" stroke-width="4.5"/>
      <circle cx="1252" cy="1688" r="12" fill="url(#gildedBrass)" stroke="${ink}" stroke-width="4"/>
      <circle cx="1668" cy="1662" r="15" fill="url(#gildedBrass)" stroke="${ink}" stroke-width="4.5"/>
      <circle cx="1698" cy="1682" r="12" fill="url(#gildedBrass)" stroke="${ink}" stroke-width="4"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

const ASSETS = [
  { id: 'S71', file: 'S71_irish_dry_stout_pint_barley_hero_vector.svg', build: buildS71, transparent: true },
  { id: 'S72', file: 'S72_celtic_knotwork_arch_clover_frame_hero_vector.svg', build: buildS72, transparent: true },
  { id: 'S73', file: 'S73_irish_craft_brewing_botanical_elements_set_vector.svg', build: buildS73, transparent: true },
  { id: 'S74', file: 'S74_emerald_gold_clover_celtic_seamless_pattern_vector.svg', build: buildS74, transparent: false },
  { id: 'S75', file: 'S75_carved_mahogany_brass_celtic_harp_hero_vector.svg', build: buildS75, transparent: true },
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
