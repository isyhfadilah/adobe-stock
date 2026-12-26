import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_13');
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

// Helper: Beveled Gold Coin Stack (bottom center cx, bottomY, count, rx, ry, hStep)
function coinStackSvg(cx, bottomY, count, rx, ry, hStep, ink = '#2A1F14') {
  let out = `<g>`;
  for (let i = 0; i < count; i++) {
    const cy = bottomY - i * hStep;
    // Coin cylindrical rim side
    out += `<path d="M ${(cx - rx).toFixed(1)} ${cy.toFixed(1)} L ${(cx - rx).toFixed(1)} ${(cy + hStep * 0.85).toFixed(1)} A ${rx} ${ry} 0 0 0 ${(cx + rx).toFixed(1)} ${(cy + hStep * 0.85).toFixed(1)} L ${(cx + rx).toFixed(1)} ${cy.toFixed(1)} Z" fill="#C99220" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>`;
    // Ribbed metallic highlight on front edge
    out += `<path d="M ${(cx - rx * 0.55).toFixed(1)} ${(cy + ry * 0.85).toFixed(1)} L ${(cx - rx * 0.55).toFixed(1)} ${(cy + ry * 0.85 + hStep * 0.52).toFixed(1)} M ${(cx - rx * 0.18).toFixed(1)} ${(cy + ry * 0.96).toFixed(1)} L ${(cx - rx * 0.18).toFixed(1)} ${(cy + ry * 0.96 + hStep * 0.52).toFixed(1)} M ${(cx + rx * 0.22).toFixed(1)} ${(cy + ry * 0.95).toFixed(1)} L ${(cx + rx * 0.22).toFixed(1)} ${(cy + ry * 0.95 + hStep * 0.52).toFixed(1)}" fill="none" stroke="#F8DE82" stroke-width="4.5" stroke-linecap="round"/>`;
    // Coin top ellipse
    out += `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx}" ry="${ry}" fill="#F4CA54" stroke="${ink}" stroke-width="6"/>`;
    // Inner engraved ring on top coin
    if (i === count - 1) {
      out += `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(rx * 0.72).toFixed(1)}" ry="${(ry * 0.70).toFixed(1)}" fill="#E5B030" stroke="#A67414" stroke-width="4.5"/>`;
      out += `<ellipse cx="${(cx - rx * 0.18).toFixed(1)}" cy="${(cy - ry * 0.18).toFixed(1)}" rx="${(rx * 0.28).toFixed(1)}" ry="${(ry * 0.22).toFixed(1)}" fill="#FFF1B5" opacity="0.7"/>`;
    }
  }
  out += `</g>`;
  return out;
}

// Helper: 4-point crisp sparkle
function sparkSvg(cx, cy, r, fill, stroke = '#1E2C3E', sw = 3.5) {
  const ir = r * 0.25;
  return `<path d="M ${cx} ${cy - r} Q ${cx} ${cy - ir} ${cx + r} ${cy} Q ${cx} ${cy + ir} ${cx} ${cy + r} Q ${cx} ${cy + ir} ${cx - r} ${cy} Q ${cx} ${cy - ir} ${cx} ${cy - r} Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
}

// ============================================================================
// S61: Tactile Desktop Financial Calculator & Printed Receipt Tape (Mode 1)
// ============================================================================
function buildS61() {
  const defs = `
    <linearGradient id="s61_body" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3C526E"/>
      <stop offset="100%" stop-color="#223246"/>
    </linearGradient>
    <linearGradient id="s61_face" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#F5F0E6"/>
      <stop offset="100%" stop-color="#E3DACB"/>
    </linearGradient>
    <linearGradient id="s61_lcd" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#CFECE0"/>
      <stop offset="100%" stop-color="#9CCBB8"/>
    </linearGradient>
    <linearGradient id="s61_brass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F2C65A"/>
      <stop offset="100%" stop-color="#C88E22"/>
    </linearGradient>
    <linearGradient id="s61_coral" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#EB826B"/>
      <stop offset="100%" stop-color="#C4533D"/>
    </linearGradient>
    <linearGradient id="s61_paper" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFDF9"/>
      <stop offset="100%" stop-color="#EFE7D8"/>
    </linearGradient>`;

  const ink = '#1A2533';

  // Generate 4x4 tactile calculator keypad buttons
  let keys = '';
  const startX = 1095;
  const startY = 1030;
  const gapX = 205;
  const gapY = 178;
  const kw = 165;
  const kh = 138;

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      // Bottom-right tall brass key spans row 2 & 3, col 3
      if (col === 3 && row === 3) continue;
      const x = startX + col * gapX;
      const y = startY + row * gapY;
      const isClear = row === 0 && col === 0;
      const isTallBrass = col === 3 && row === 2;
      const isAccentCol = col === 3 && row < 2;
      const h = isTallBrass ? kh * 2 + (gapY - kh) : kh;

      const shadowFill = isClear ? '#8F3828' : isTallBrass ? '#8F6212' : isAccentCol ? '#203145' : '#BFB5A4';
      const topFill = isClear ? 'url(#s61_coral)' : isTallBrass ? 'url(#s61_brass)' : isAccentCol ? '#364D69' : '#FCF9F2';

      // Key base shadow bevel
      keys += `<rect x="${x}" y="${y + 14}" width="${kw}" height="${h}" rx="28" fill="${shadowFill}" stroke="${ink}" stroke-width="7"/>`;
      // Key top cap
      keys += `<rect x="${x}" y="${y}" width="${kw}" height="${h}" rx="28" fill="${topFill}" stroke="${ink}" stroke-width="7"/>`;

      // Minimal geometric non-text symbol on keys
      const cx = x + kw / 2;
      const cy = y + h / 2;
      if (isTallBrass) {
        // Bold "=" symbol
        keys += `<rect x="${cx - 38}" y="${cy - 22}" width="76" height="14" rx="7" fill="${ink}"/>`;
        keys += `<rect x="${cx - 38}" y="${cy + 10}" width="76" height="14" rx="7" fill="${ink}"/>`;
      } else if (isClear) {
        // Bold circle ring icon
        keys += `<circle cx="${cx}" cy="${cy}" r="26" fill="none" stroke="#FFFDF9" stroke-width="11"/>`;
      } else if (col === 3 && row === 0) {
        // Minus bar
        keys += `<rect x="${cx - 32}" y="${cy - 7}" width="64" height="14" rx="7" fill="#F5F0E6"/>`;
      } else if (col === 3 && row === 1) {
        // Plus sign
        keys += `<rect x="${cx - 32}" y="${cy - 7}" width="64" height="14" rx="7" fill="#F5F0E6"/>`;
        keys += `<rect x="${cx - 7}" y="${cy - 32}" width="14" height="64" rx="7" fill="#F5F0E6"/>`;
      } else {
        // Clean tactile dot indicator (zero text!)
        keys += `<circle cx="${cx}" cy="${cy}" r="14" fill="${row === 0 ? '#3C526E' : '#8A8175'}"/>`;
      }
    }
  }

  // Serrated zigzag top edge for receipt tape
  let zigzag = 'M 1165 185 ';
  const zigSteps = 14;
  const zigW = 670 / zigSteps;
  for (let i = 0; i < zigSteps; i++) {
    const x1 = 1165 + i * zigW + zigW * 0.5;
    const x2 = 1165 + (i + 1) * zigW;
    zigzag += `L ${x1.toFixed(1)} 155 L ${x2.toFixed(1)} 185 `;
  }
  zigzag += 'L 1835 585 L 1165 585 Z';

  const body = `
  <g id="desktop_calculator_receipt_hero">
    <!-- Printed Receipt Paper Tape Emerging from Top Slot -->
    <g id="printed_receipt_tape">
      <path d="${zigzag}" fill="url(#s61_paper)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <!-- Clean geometric ledger lines on receipt (text-free) -->
      <rect x="1235" y="235" width="230" height="22" rx="11" fill="#3C526E"/>
      <rect x="1635" y="235" width="130" height="22" rx="11" fill="#C4B9A7"/>
      <rect x="1235" y="295" width="310" height="18" rx="9" fill="#B5AA98"/>
      <rect x="1655" y="295" width="110" height="18" rx="9" fill="#B5AA98"/>
      <rect x="1235" y="345" width="265" height="18" rx="9" fill="#B5AA98"/>
      <rect x="1625" y="345" width="140" height="18" rx="9" fill="#B5AA98"/>
      <rect x="1235" y="395" width="290" height="18" rx="9" fill="#B5AA98"/>
      <rect x="1645" y="395" width="120" height="18" rx="9" fill="#B5AA98"/>
      <!-- Dashed divider -->
      <path d="M 1230 445 L 1770 445" fill="none" stroke="#8C8275" stroke-width="6" stroke-dasharray="16 12" stroke-linecap="round"/>
      <!-- Highlighted emerald total row -->
      <rect x="1235" y="478" width="210" height="28" rx="14" fill="#3C8D6E"/>
      <rect x="1595" y="478" width="170" height="28" rx="14" fill="#DCA438"/>
    </g>

    <!-- Calculator Chassis Base (3D thickness bevel) -->
    <g id="calculator_chassis">
      <!-- Printer slot housing -->
      <rect x="1105" y="545" width="790" height="65" rx="22" fill="#1B2838" stroke="${ink}" stroke-width="9"/>
      <!-- Lower 3D chassis depth -->
      <rect x="975" y="615" width="1050" height="1245" rx="76" fill="#182433" stroke="${ink}" stroke-width="10"/>
      <!-- Main slate-navy top shell -->
      <rect x="975" y="575" width="1050" height="1235" rx="76" fill="url(#s61_body)" stroke="${ink}" stroke-width="10"/>
      <!-- Inner recessed warm-ivory keypad plate -->
      <rect x="1038" y="975" width="924" height="785" rx="46" fill="url(#s61_face)" stroke="${ink}" stroke-width="8"/>
    </g>

    <!-- Recessed Mint-Sage LCD Display Screen -->
    <g id="calculator_lcd">
      <rect x="1045" y="645" width="910" height="275" rx="34" fill="#1B2838" stroke="${ink}" stroke-width="8"/>
      <rect x="1068" y="668" width="864" height="229" rx="22" fill="url(#s61_lcd)" stroke="${ink}" stroke-width="6"/>
      <!-- Geometric bar-chart & digital segment indicators on LCD (zero text) -->
      <rect x="1125" y="815" width="46" height="44" rx="8" fill="#2A5E4E"/>
      <rect x="1192" y="775" width="46" height="84" rx="8" fill="#2A5E4E"/>
      <rect x="1259" y="730" width="46" height="129" rx="8" fill="#3B826B"/>
      <rect x="1326" y="698" width="46" height="161" rx="8" fill="#1E473B"/>
      <!-- Right-aligned segmented value bars -->
      <rect x="1505" y="725" width="365" height="32" rx="14" fill="#1E473B"/>
      <rect x="1625" y="782" width="245" height="26" rx="12" fill="#3B826B"/>
      <rect x="1715" y="832" width="155" height="22" rx="10" fill="#509981"/>
      <!-- Diagonal glass glare -->
      <path d="M 1110 676 L 1220 676 L 1095 888 L 1076 888 Z" fill="#FFFFFF" opacity="0.32"/>
    </g>

    <!-- Tactile Keypad Buttons -->
    <g id="calculator_keypad">
      ${keys}
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S62: Brass Optical Magnifying Glass Inspecting Audit Document (Mode 1)
// ============================================================================
function buildS62() {
  const defs = `
    <linearGradient id="s62_paper" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="100%" stop-color="#EFE7D8"/>
    </linearGradient>
    <linearGradient id="s62_brass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F6D574"/>
      <stop offset="50%" stop-color="#D4A036"/>
      <stop offset="100%" stop-color="#9A6C18"/>
    </linearGradient>
    <linearGradient id="s62_wood" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#9C6644"/>
      <stop offset="100%" stop-color="#5E3922"/>
    </linearGradient>
    <radialGradient id="s62_lens" cx="35%" cy="32%" r="65%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.72"/>
      <stop offset="55%" stop-color="#DDF2F5" stop-opacity="0.48"/>
      <stop offset="100%" stop-color="#9ACCD6" stop-opacity="0.62"/>
    </radialGradient>
    <linearGradient id="s62_emerald" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4EA882"/>
      <stop offset="100%" stop-color="#296E52"/>
    </linearGradient>`;

  const ink = '#1F2A33';

  const body = `
  <g id="magnifying_glass_audit_document_hero">
    <!-- Back Stacked Audit Paper Sheet (Slight Angle for Depth) -->
    <g id="audit_back_sheet" transform="rotate(-5 1420 1000)">
      <rect x="865" y="245" width="1080" height="1450" rx="46" fill="#E3D9C8" stroke="${ink}" stroke-width="9"/>
    </g>

    <!-- Primary Ivory Financial Audit Ledger Document -->
    <g id="audit_main_document">
      <rect x="885" y="220" width="1080" height="1460" rx="46" fill="url(#s62_paper)" stroke="${ink}" stroke-width="10"/>
      <!-- Top Header Accent Band -->
      <rect x="975" y="315" width="385" height="36" rx="18" fill="#225D66"/>
      <rect x="975" y="378" width="245" height="22" rx="11" fill="#A6B8BC"/>
      <!-- Top-Right Pie Donut Summary Chart -->
      <circle cx="1755" cy="395" r="92" fill="#E3ECEE" stroke="${ink}" stroke-width="7"/>
      <path d="M 1755 395 L 1755 303 A 92 92 0 1 1 1672 435 Z" fill="#225D66" stroke="${ink}" stroke-width="6"/>
      <path d="M 1755 395 L 1672 435 A 92 92 0 0 1 1755 303 Z" fill="#DCA438" stroke="${ink}" stroke-width="6"/>
      <circle cx="1755" cy="395" r="42" fill="#FFFDF8" stroke="${ink}" stroke-width="6"/>

      <!-- Rising Financial Bar Chart Block -->
      <rect x="975" y="545" width="895" height="395" rx="28" fill="#F2ECE0" stroke="#D1C7B6" stroke-width="5"/>
      <path d="M 1035 875 L 1810 875" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>
      <rect x="1085" y="765" width="96" height="110" rx="14" fill="#6BA3A8" stroke="${ink}" stroke-width="6.5"/>
      <rect x="1245" y="705" width="96" height="170" rx="14" fill="#3B7F87" stroke="${ink}" stroke-width="6.5"/>
      <rect x="1405" y="645" width="96" height="230" rx="14" fill="#225D66" stroke="${ink}" stroke-width="6.5"/>
      <rect x="1565" y="595" width="96" height="280" rx="14" fill="url(#s62_emerald)" stroke="${ink}" stroke-width="6.5"/>
      <!-- Rising trend line above bars -->
      <path d="M 1133 720 L 1293 660 L 1453 605 L 1613 555" fill="none" stroke="#D49A28" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="1133" cy="720" r="14" fill="#F6D574" stroke="${ink}" stroke-width="5"/>
      <circle cx="1293" cy="660" r="14" fill="#F6D574" stroke="${ink}" stroke-width="5"/>
      <circle cx="1453" cy="605" r="14" fill="#F6D574" stroke="${ink}" stroke-width="5"/>
      <circle cx="1613" cy="555" r="14" fill="#F6D574" stroke="${ink}" stroke-width="5"/>

      <!-- Clean Ledger Summary Rows -->
      <rect x="975" y="1025" width="540" height="26" rx="13" fill="#B8B0A0"/>
      <rect x="1665" y="1025" width="205" height="26" rx="13" fill="#225D66"/>
      <rect x="975" y="1095" width="465" height="24" rx="12" fill="#CFC7B8"/>
      <rect x="1695" y="1095" width="175" height="24" rx="12" fill="#6BA3A8"/>
      <rect x="975" y="1165" width="510" height="24" rx="12" fill="#CFC7B8"/>
      <rect x="1645" y="1165" width="225" height="24" rx="12" fill="#6BA3A8"/>
      <rect x="975" y="1235" width="420" height="24" rx="12" fill="#CFC7B8"/>
      <rect x="1685" y="1235" width="185" height="24" rx="12" fill="#6BA3A8"/>

      <!-- Bottom-Left Emerald Verification Stamp Seal -->
      <circle cx="1115" cy="1475" r="112" fill="url(#s62_emerald)" stroke="${ink}" stroke-width="8"/>
      <circle cx="1115" cy="1475" r="88" fill="none" stroke="#CBEAD9" stroke-width="5" stroke-dasharray="12 10"/>
      <path d="M 1062 1475 L 1100 1514 L 1172 1438" fill="none" stroke="#FFFFFF" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Bottom-Right Signature Accent Line -->
      <path d="M 1340 1515 C 1395 1445, 1445 1545, 1515 1475 C 1565 1430, 1605 1525, 1675 1485" fill="none" stroke="#225D66" stroke-width="10" stroke-linecap="round"/>
      <path d="M 1325 1558 L 1795 1558" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>
    </g>

    <!-- Burnished Brass & Walnut Optical Magnifying Glass Hovering at Lower-Right -->
    <g id="brass_magnifying_glass" transform="translate(1735, 1135) rotate(38)">
      <!-- Brass ferrule collar connecting lens to handle -->
      <rect x="-38" y="295" width="76" height="95" rx="14" fill="url(#s62_brass)" stroke="${ink}" stroke-width="9"/>
      <path d="M -36 330 L 36 330 M -36 360 L 36 360" fill="none" stroke="${ink}" stroke-width="5"/>
      <!-- Turned walnut wooden handle -->
      <path d="M -46 385 L 46 385 L 58 795 C 58 838, 34 868, 0 868 C -34 868, -58 838, -58 795 Z" fill="url(#s62_wood)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <!-- Handle wood specular stripe -->
      <path d="M -18 425 L -22 785" fill="none" stroke="#C48F68" stroke-width="14" stroke-linecap="round" opacity="0.6"/>
      <!-- Brass butt cap -->
      <path d="M -52 785 L 52 785 L 48 825 C 44 852, 24 868, 0 868 C -24 868, -44 852, -48 825 Z" fill="url(#s62_brass)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <!-- Outer heavy brass lens bezel -->
      <circle cx="0" cy="0" r="315" fill="url(#s62_brass)" stroke="${ink}" stroke-width="11"/>
      <circle cx="0" cy="0" r="265" fill="url(#s62_lens)" stroke="${ink}" stroke-width="9"/>
      <!-- Crisp optical glass specular glare arcs -->
      <path d="M -175 -115 A 205 205 0 0 1 85 -185" fill="none" stroke="#FFFFFF" stroke-width="24" stroke-linecap="round" opacity="0.82"/>
      <path d="M -195 -35 A 205 205 0 0 1 -175 -85" fill="none" stroke="#FFFFFF" stroke-width="18" stroke-linecap="round" opacity="0.65"/>
      <!-- Magnified mini verification sparkle inside lens -->
      ${sparkSvg(105, -105, 34, '#FFFFFF', ink, 3)}
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S63: Faceted Security Shield & Gold Coin Stacks (Mode 1 Single Hero)
// ============================================================================
function buildS63() {
  const defs = `
    <linearGradient id="s63_silver" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F2F6FA"/>
      <stop offset="50%" stop-color="#C8D5E3"/>
      <stop offset="100%" stop-color="#8FA3B8"/>
    </linearGradient>
    <linearGradient id="s63_navy" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2D4A6E"/>
      <stop offset="100%" stop-color="#17283D"/>
    </linearGradient>
    <linearGradient id="s63_emerald" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3DA391"/>
      <stop offset="100%" stop-color="#1E665A"/>
    </linearGradient>
    <linearGradient id="s63_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAE082"/>
      <stop offset="48%" stop-color="#E5AF30"/>
      <stop offset="100%" stop-color="#B07A14"/>
    </linearGradient>`;

  const ink = '#152230';

  const body = `
  <g id="financial_security_shield_coins_hero">
    <!-- Flanking Stacked Gold Coins Behind Lower Shield Edges -->
    <g id="left_coin_stack">
      ${coinStackSvg(965, 1615, 7, 165, 52, 62, ink)}
    </g>
    <g id="right_coin_stack">
      ${coinStackSvg(2035, 1615, 5, 165, 52, 62, ink)}
      ${coinStackSvg(1895, 1710, 3, 138, 44, 54, ink)}
    </g>

    <!-- Sculpted Faceted Heraldic Security Shield -->
    <g id="security_shield_body">
      <!-- Outer Brushed Silver Rim -->
      <path d="M 1500 185 L 2045 395 L 2045 965 C 2045 1375, 1785 1665, 1500 1815 C 1215 1665, 955 1375, 955 965 L 955 395 Z" fill="url(#s63_silver)" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
      <!-- Left Faceted Half (Deep Navy) -->
      <path d="M 1500 255 L 1500 1735 C 1255 1598, 1025 1340, 1025 965 L 1025 445 Z" fill="url(#s63_navy)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
      <!-- Right Faceted Half (Emerald Teal) -->
      <path d="M 1500 255 L 1975 445 L 1975 965 C 1975 1340, 1745 1598, 1500 1735 Z" fill="url(#s63_emerald)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
      <!-- Inner Fine Gold Security Border -->
      <path d="M 1500 315 L 1922 482 L 1922 960 C 1922 1295, 1715 1532, 1500 1662 C 1285 1532, 1078 1295, 1078 960 L 1078 482 Z" fill="none" stroke="#E8C05A" stroke-width="7" stroke-linejoin="round" opacity="0.88"/>
    </g>

    <!-- Central Heavy Gold Padlock Emblem -->
    <g id="central_gold_padlock" transform="translate(1500, 965)">
      <!-- Heavy Steel Padlock Shackle -->
      <path d="M -135 -65 L -135 -215 A 135 135 0 0 1 135 -215 L 135 -65" fill="none" stroke="${ink}" stroke-width="78" stroke-linecap="round"/>
      <path d="M -135 -65 L -135 -215 A 135 135 0 0 1 135 -215 L 135 -65" fill="none" stroke="url(#s63_silver)" stroke-width="54" stroke-linecap="round"/>
      <!-- Padlock Body -->
      <rect x="-215" y="-75" width="430" height="365" rx="46" fill="url(#s63_gold)" stroke="${ink}" stroke-width="11"/>
      <!-- Subtle Metallic Side Bevel on Padlock -->
      <path d="M 155 -68 L 169 -68 C 192 -68, 208 -52, 208 -29 L 208 244 C 208 267, 192 283, 169 283 L 155 283 Z" fill="#A67210" opacity="0.35"/>
      <!-- Recessed Dark Keyhole -->
      <circle cx="0" cy="78" r="56" fill="#1A2A3D" stroke="${ink}" stroke-width="8"/>
      <path d="M -26 112 L -42 215 L 42 215 L 26 112 Z" fill="#1A2A3D" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
      <!-- Inner Gold Keyhole Rim -->
      <circle cx="0" cy="78" r="24" fill="#F4CA54"/>
    </g>

    <!-- Front Left Coin Stack Overlapping Slightly -->
    <g id="front_left_coins">
      ${coinStackSvg(1125, 1710, 4, 142, 46, 54, ink)}
    </g>

    <!-- Crisp Specular Sparkles -->
    <g id="shield_sparks">
      ${sparkSvg(1035, 295, 42, '#F4CA54', ink, 4)}
      ${sparkSvg(1995, 295, 34, '#3DA391', ink, 3.5)}
      ${sparkSvg(2165, 1145, 36, '#F4CA54', ink, 3.5)}
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S64: Artisanal Leather Tax Folder & Rising Growth Bar Chart (Mode 1)
// ============================================================================
function buildS64() {
  const defs = `
    <linearGradient id="s64_leather_back" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#B8563A"/>
      <stop offset="100%" stop-color="#873822"/>
    </linearGradient>
    <linearGradient id="s64_leather_front" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#DC7C5E"/>
      <stop offset="100%" stop-color="#B05035"/>
    </linearGradient>
    <linearGradient id="s64_emerald" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#58B08C"/>
      <stop offset="100%" stop-color="#2D6E55"/>
    </linearGradient>
    <linearGradient id="s64_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7D56D"/>
      <stop offset="100%" stop-color="#C98E1E"/>
    </linearGradient>`;

  const ink = '#2A1B14';

  const body = `
  <g id="leather_tax_folder_growth_hero">
    <!-- Back Leather Folder Panel with Left Tab -->
    <g id="folder_back_panel">
      <path d="M 855 685 L 855 585 C 855 545, 888 515, 928 515 L 1285 515 C 1320 515, 1345 538, 1365 568 L 1435 665 L 2095 665 C 2135 665, 2165 695, 2165 735 L 2165 1745 C 2165 1785, 2135 1815, 2095 1815 L 925 1815 C 885 1815, 855 1785, 855 1745 Z" fill="url(#s64_leather_back)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    </g>

    <!-- Color-Coded Archival Document Sheets & Index Tabs Peeking Out -->
    <g id="archival_sheets">
      <!-- Slate Blue Tab Sheet -->
      <path d="M 945 735 L 945 645 L 1545 645 L 1545 585 C 1545 555, 1568 535, 1598 535 L 1815 535 C 1845 535, 1868 555, 1868 585 L 1868 645 L 2075 645 L 2075 1125 L 945 1125 Z" fill="#4E738A" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
      <!-- Warm Cream Main Ledger Sheet -->
      <rect x="925" y="715" width="1150" height="650" rx="28" fill="#FAF4E8" stroke="${ink}" stroke-width="9"/>
      <!-- Clean geometric lines on cream ledger sheet -->
      <rect x="995" y="785" width="295" height="24" rx="12" fill="#C4B9A6"/>
      <rect x="995" y="838" width="215" height="20" rx="10" fill="#D8CEBE"/>
    </g>

    <!-- 4 Crisp Rising Emerald Growth Bar Columns Emerging from Folder -->
    <g id="rising_growth_bars">
      <!-- Bar 1 -->
      <rect x="1035" y="795" width="165" height="445" rx="22" fill="#7AC2A5" stroke="${ink}" stroke-width="9"/>
      <!-- Bar 2 -->
      <rect x="1265" y="645" width="165" height="595" rx="22" fill="#58B08C" stroke="${ink}" stroke-width="9"/>
      <!-- Bar 3 -->
      <rect x="1495" y="485" width="165" height="755" rx="22" fill="#3D8F6F" stroke="${ink}" stroke-width="9"/>
      <!-- Bar 4 (Tallest Hero Bar) -->
      <rect x="1725" y="325" width="165" height="915" rx="22" fill="url(#s64_emerald)" stroke="${ink}" stroke-width="9"/>
      <!-- Crisp vertical highlight stripes on bars -->
      <path d="M 1072 835 L 1072 1045 M 1302 685 L 1302 1045 M 1532 525 L 1532 1045 M 1762 365 L 1762 1045" fill="none" stroke="#B8E8D5" stroke-width="12" stroke-linecap="round" opacity="0.55"/>
    </g>

    <!-- Sweeping Golden Upward Growth Arrow -->
    <g id="golden_growth_arrow">
      <path d="M 975 725 C 1225 655, 1485 485, 1695 245" fill="none" stroke="${ink}" stroke-width="48" stroke-linecap="round"/>
      <path d="M 975 725 C 1225 655, 1485 485, 1695 245" fill="none" stroke="url(#s64_gold)" stroke-width="28" stroke-linecap="round"/>
      <!-- Arrowhead -->
      <path d="M 1610 198 L 1755 182 L 1725 328 Z" fill="url(#s64_gold)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    </g>

    <!-- Front Terracotta Leather Folder Pocket & Brass Clasp -->
    <g id="folder_front_pocket">
      <path d="M 815 1045 L 2185 1045 L 2155 1745 C 2152 1785, 2122 1815, 2082 1815 L 918 1815 C 878 1815, 848 1785, 845 1745 Z" fill="url(#s64_leather_front)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      <!-- Artisanal dashed leather stitching -->
      <path d="M 865 1095 L 2135 1095 L 2110 1735 C 2108 1758, 2092 1770, 2068 1770 L 932 1770 C 908 1770, 892 1758, 890 1735 Z" fill="none" stroke="#F4D2BE" stroke-width="6" stroke-dasharray="18 14" stroke-linejoin="round"/>
      <!-- Center Brass Buckle Clasp Strap -->
      <path d="M 1415 1045 L 1585 1045 L 1585 1315 C 1585 1362, 1547 1398, 1500 1398 C 1453 1398, 1415 1362, 1415 1315 Z" fill="url(#s64_leather_back)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
      <circle cx="1500" cy="1305" r="46" fill="url(#s64_gold)" stroke="${ink}" stroke-width="8"/>
      <circle cx="1500" cy="1305" r="18" fill="#873822" stroke="${ink}" stroke-width="5"/>
      <!-- Embossed Blank Brass Label Plate at Bottom-Right -->
      <rect x="1715" y="1565" width="325" height="125" rx="22" fill="#FAF4E8" stroke="${ink}" stroke-width="8"/>
      <rect x="1755" y="1605" width="185" height="20" rx="10" fill="#B8563A"/>
      <rect x="1755" y="1642" width="125" height="16" rx="8" fill="#C4B9A6"/>
    </g>

    ${sparkSvg(1845, 225, 38, '#F7D56D', ink, 3.5)}
    ${sparkSvg(935, 425, 32, '#58B08C', ink, 3.5)}
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S65: Digital Mobile Tax-Filing Smartphone & Gold Coin Stack (Mode 1)
// ============================================================================
function buildS65() {
  const defs = `
    <linearGradient id="s65_chassis" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#374759"/>
      <stop offset="100%" stop-color="#1B2530"/>
    </linearGradient>
    <linearGradient id="s65_screen" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#EEF4F8"/>
    </linearGradient>
    <linearGradient id="s65_emerald" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4EB38B"/>
      <stop offset="100%" stop-color="#277357"/>
    </linearGradient>
    <linearGradient id="s65_teal" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3A8C96"/>
      <stop offset="100%" stop-color="#1F5961"/>
    </linearGradient>`;

  const ink = '#15202B';

  const body = `
  <g id="mobile_tax_filing_smartphone_hero">
    <!-- Floating Tilted Ivory Receipt Card Behind Right Side of Phone -->
    <g id="floating_receipt_card" transform="translate(1885, 625) rotate(12)">
      <rect x="-215" y="-265" width="430" height="530" rx="34" fill="#FAF5EB" stroke="${ink}" stroke-width="9"/>
      <rect x="-155" y="-195" width="210" height="24" rx="12" fill="#2A6D75"/>
      <rect x="-155" y="-140" width="310" height="18" rx="9" fill="#C9C0B1"/>
      <rect x="-155" y="-95" width="265" height="18" rx="9" fill="#C9C0B1"/>
      <rect x="-155" y="-50" width="290" height="18" rx="9" fill="#C9C0B1"/>
      <path d="M -155 15 L 155 15" fill="none" stroke="#9E9587" stroke-width="6" stroke-dasharray="14 10" stroke-linecap="round"/>
      <rect x="-155" y="55" width="165" height="28" rx="14" fill="#DCA438"/>
      <!-- Small emerald checkmark badge -->
      <circle cx="95" cy="145" r="56" fill="url(#s65_emerald)" stroke="${ink}" stroke-width="7"/>
      <path d="M 68 145 L 88 166 L 125 124" fill="none" stroke="#FFFFFF" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
    </g>

    <!-- Sleek Matte-Charcoal Modern Smartphone Body -->
    <g id="smartphone_body">
      <!-- Outer Metallic Frame -->
      <rect x="935" y="175" width="840" height="1650" rx="96" fill="url(#s65_chassis)" stroke="${ink}" stroke-width="11"/>
      <!-- Side hardware buttons -->
      <rect x="915" y="465" width="20" height="115" rx="8" fill="#1B2530" stroke="${ink}" stroke-width="6"/>
      <rect x="915" y="615" width="20" height="115" rx="8" fill="#1B2530" stroke="${ink}" stroke-width="6"/>
      <rect x="1775" y="535" width="20" height="165" rx="8" fill="#1B2530" stroke="${ink}" stroke-width="6"/>
      <!-- Clean White UI Screen -->
      <rect x="985" y="225" width="740" height="1550" rx="64" fill="url(#s65_screen)" stroke="${ink}" stroke-width="8"/>
      <!-- Top Dynamic Pill Notch -->
      <rect x="1255" y="262" width="200" height="44" rx="22" fill="#1B2530"/>

      <!-- Clean Text-Free Financial Dashboard UI Inside Screen -->
      <!-- Header status card -->
      <rect x="1045" y="355" width="620" height="165" rx="30" fill="url(#s65_teal)" stroke="${ink}" stroke-width="7"/>
      <circle cx="1135" cy="437" r="46" fill="#F4CA54" stroke="${ink}" stroke-width="6"/>
      <path d="M 1114 437 L 1130 454 L 1158 422" fill="none" stroke="${ink}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="1215" y="402" width="355" height="28" rx="14" fill="#FFFFFF"/>
      <rect x="1215" y="448" width="235" height="22" rx="11" fill="#A2D6DC"/>

      <!-- Circular Donut Progress Ring Card -->
      <rect x="1045" y="562" width="620" height="455" rx="32" fill="#FFFFFF" stroke="#CFDCE6" stroke-width="6"/>
      <circle cx="1355" cy="790" r="158" fill="none" stroke="#E4EEF4" stroke-width="44"/>
      <!-- Teal 65% arc -->
      <path d="M 1355 632 A 158 158 0 1 1 1218 868" fill="none" stroke="#2D8576" stroke-width="44" stroke-linecap="round"/>
      <!-- Gold 22% accent arc -->
      <path d="M 1205 832 A 158 158 0 0 1 1318 636" fill="none" stroke="#E8B43C" stroke-width="44" stroke-linecap="round"/>
      <!-- Center rising mini-bars inside ring -->
      <rect x="1295" y="805" width="28" height="45" rx="7" fill="#7ABAB0"/>
      <rect x="1341" y="770" width="28" height="80" rx="7" fill="#2D8576"/>
      <rect x="1387" y="735" width="28" height="115" rx="7" fill="#E8B43C"/>

      <!-- 3 Clean Summary Metric Rows -->
      <rect x="1045" y="1062" width="620" height="112" rx="24" fill="#FFFFFF" stroke="#CFDCE6" stroke-width="5.5"/>
      <circle cx="1115" cy="1118" r="28" fill="#4EB38B"/>
      <rect x="1175" y="1104" width="255" height="26" rx="13" fill="#2C3E55"/>
      <rect x="1505" y="1104" width="115" height="26" rx="13" fill="#4EB38B"/>

      <rect x="1045" y="1205" width="620" height="112" rx="24" fill="#FFFFFF" stroke="#CFDCE6" stroke-width="5.5"/>
      <circle cx="1115" cy="1261" r="28" fill="#E8B43C"/>
      <rect x="1175" y="1247" width="295" height="26" rx="13" fill="#2C3E55"/>
      <rect x="1525" y="1247" width="95" height="26" rx="13" fill="#E8B43C"/>

      <rect x="1045" y="1348" width="620" height="112" rx="24" fill="#FFFFFF" stroke="#CFDCE6" stroke-width="5.5"/>
      <circle cx="1115" cy="1404" r="28" fill="#3A8C96"/>
      <rect x="1175" y="1390" width="225" height="26" rx="13" fill="#2C3E55"/>
      <rect x="1485" y="1390" width="135" height="26" rx="13" fill="#3A8C96"/>

      <!-- Bottom Action Pill Button (Text-Free) -->
      <rect x="1045" y="1518" width="620" height="118" rx="34" fill="url(#s65_emerald)" stroke="${ink}" stroke-width="7"/>
      <rect x="1255" y="1564" width="200" height="26" rx="13" fill="#FFFFFF"/>

      <!-- Home Indicator Bar -->
      <rect x="1235" y="1722" width="240" height="14" rx="7" fill="#9BB0C2"/>
    </g>

    <!-- Foreground Gold Coin Stacks Anchoring Bottom-Right -->
    <g id="foreground_gold_coins">
      ${coinStackSvg(1975, 1655, 7, 170, 52, 62, ink)}
      ${coinStackSvg(1765, 1755, 4, 152, 46, 56, ink)}
    </g>

    ${sparkSvg(865, 315, 36, '#E8B43C', ink, 3.5)}
    ${sparkSvg(2145, 965, 34, '#4EB38B', ink, 3.5)}
  </g>`;

  return wrapSvg(defs, body);
}

const ASSETS = [
  { id: 'S61', file: 'S61_desktop_financial_calculator_receipt_hero_vector.svg', build: buildS61, transparent: true },
  { id: 'S62', file: 'S62_brass_magnifying_glass_audit_document_hero_vector.svg', build: buildS62, transparent: true },
  { id: 'S63', file: 'S63_financial_security_shield_gold_coins_hero_vector.svg', build: buildS63, transparent: true },
  { id: 'S64', file: 'S64_leather_tax_folder_growth_chart_hero_vector.svg', build: buildS64, transparent: true },
  { id: 'S65', file: 'S65_mobile_tax_filing_smartphone_coins_hero_vector.svg', build: buildS65, transparent: true },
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
