import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_09');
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

function leafSvg(x, y, len, wid, rotDeg, fill, stroke = '#2A211C', sw = 3.5) {
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})">
    <path d="M 0 0 C ${(-wid).toFixed(1)} ${(-len * 0.3).toFixed(1)}, ${(-wid * 0.85).toFixed(1)} ${(-len * 0.78).toFixed(1)}, 0 ${(-len).toFixed(1)} C ${(wid * 0.85).toFixed(1)} ${(-len * 0.78).toFixed(1)}, ${wid.toFixed(1)} ${(-len * 0.3).toFixed(1)}, 0 0 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M 0 -5 L 0 ${(-len * 0.8).toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="${(sw * 0.65).toFixed(1)}" stroke-linecap="round"/>
  </g>`;
}

// ============================================================================
// S41: Set of 6 Isolated Lebaran Hampers, Cookie Jar, THR Envelope & Bedug
// ============================================================================
function buildS41() {
  const defs = `
    <linearGradient id="s41_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F6DB8D"/>
      <stop offset="50%" stop-color="#D7A442"/>
      <stop offset="100%" stop-color="#9A6C1E"/>
    </linearGradient>
    <linearGradient id="s41_sage" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#9BB69C"/>
      <stop offset="100%" stop-color="#5E7E61"/>
    </linearGradient>
    <linearGradient id="s41_apricot" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F3B380"/>
      <stop offset="100%" stop-color="#C9703E"/>
    </linearGradient>
    <linearGradient id="s41_glass" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.55"/>
      <stop offset="28%" stop-color="#EDF5F7" stop-opacity="0.22"/>
      <stop offset="78%" stop-color="#D5E4E8" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#9BB8C0" stop-opacity="0.4"/>
    </linearGradient>
    <linearGradient id="s41_wood" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#BD7746"/>
      <stop offset="55%" stop-color="#8C4E27"/>
      <stop offset="100%" stop-color="#5E3015"/>
    </linearGradient>`;

  // Item 1: Eid Gift Hamper Box with Ribbon Bow
  const item1 = `
    <g id="item_1_eid_hamper_box" transform="translate(550, 540)">
      <!-- Ribbon Bow Top -->
      <path d="M -12 -115 C -105 -215, -195 -145, -145 -85 C -105 -45, -45 -75, -12 -98 Z" fill="url(#s41_apricot)" stroke="#2F241D" stroke-width="7" stroke-linejoin="round"/>
      <path d="M 12 -115 C 105 -215, 195 -145, 145 -85 C 105 -45, 45 -75, 12 -98 Z" fill="url(#s41_apricot)" stroke="#2F241D" stroke-width="7" stroke-linejoin="round"/>
      <!-- Box Body -->
      <rect x="-185" y="-45" width="370" height="275" rx="18" fill="url(#s41_sage)" stroke="#2F241D" stroke-width="8"/>
      <!-- Box Lid -->
      <rect x="-205" y="-108" width="410" height="72" rx="14" fill="#FAF3E8" stroke="#2F241D" stroke-width="8"/>
      <!-- Vertical & Horizontal Ribbon -->
      <rect x="-34" y="-108" width="68" height="338" fill="url(#s41_apricot)" stroke="#2F241D" stroke-width="7"/>
      <rect x="-185" y="65" width="370" height="52" fill="url(#s41_gold)" stroke="#2F241D" stroke-width="6"/>
      <!-- Center Islamic Star Medallion -->
      <polygon points="${starPoints(0, 91, 46, 22, 8)}" fill="#FAF3E8" stroke="#2F241D" stroke-width="5"/>
      <circle cx="0" cy="91" r="14" fill="#C9703E"/>
      <!-- Center Bow Knot -->
      <rect x="-28" y="-128" width="56" height="42" rx="16" fill="url(#s41_apricot)" stroke="#2F241D" stroke-width="7"/>
    </g>`;

  // Item 2: Glass Cookie Jar Filled with Golden Nastar Tarts
  const nastars = [
    [-75, 165], [0, 175], [75, 165],
    [-105, 102], [-35, 108], [38, 108], [105, 102],
    [-72, 42], [0, 48], [72, 42],
    [-42, -14], [42, -14],
  ];
  const nastarSvg = nastars
    .map(
      ([x, y]) =>
        `<circle cx="${x}" cy="${y}" r="38" fill="#F2B84B" stroke="#2F241D" stroke-width="5.5"/>
         <ellipse cx="${x - 10}" cy="${y - 12}" rx="12" ry="7" transform="rotate(-22 ${x - 10} ${y - 12})" fill="#FFF2B8" opacity="0.7"/>
         <circle cx="${x}" cy="${y - 6}" r="5.5" fill="#4A2B18"/>`
    )
    .join('\n');

  const item2 = `
    <g id="item_2_nastar_cookie_jar" transform="translate(1500, 540)">
      <!-- Glass Jar Back -->
      <path d="M -115 -140 L 115 -140 L 165 -65 L 165 185 C 165 225, 130 245, 95 245 L -95 245 C -130 245, -165 225, -165 185 L -165 -65 Z" fill="#F6FAFB" stroke="#2F241D" stroke-width="8" stroke-linejoin="round"/>
      <!-- Golden Nastar Cookies Inside -->
      ${nastarSvg}
      <!-- Glass Sheen Overlay -->
      <path d="M -115 -140 L 115 -140 L 165 -65 L 165 185 C 165 225, 130 245, 95 245 L -95 245 C -130 245, -165 225, -165 185 L -165 -65 Z" fill="url(#s41_glass)" stroke="#2F241D" stroke-width="8" stroke-linejoin="round"/>
      <!-- Glass Vertical Highlight -->
      <path d="M -128 -45 L -128 175" fill="none" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" opacity="0.75"/>
      <!-- Brass Jar Lid & Ribbon Neck -->
      <rect x="-128" y="-198" width="256" height="58" rx="18" fill="url(#s41_gold)" stroke="#2F241D" stroke-width="8"/>
      <rect x="-118" y="-142" width="236" height="24" rx="8" fill="url(#s41_apricot)" stroke="#2F241D" stroke-width="6"/>
      <circle cx="0" cy="-215" r="24" fill="url(#s41_gold)" stroke="#2F241D" stroke-width="7"/>
    </g>`;

  // Item 3: Decorative Eid Money Envelope (Amplop THR) with Banknote Peek
  const item3 = `
    <g id="item_3_eid_thr_envelope" transform="translate(2450, 540)">
      <!-- Open Back Flap -->
      <polygon points="-215,-45 0,-195 215,-45" fill="#46694C" stroke="#2F241D" stroke-width="8" stroke-linejoin="round"/>
      <!-- Banknote Peeking Out -->
      <g transform="rotate(-6)">
        <rect x="-145" y="-145" width="290" height="150" rx="12" fill="#E8F3E5" stroke="#2F241D" stroke-width="7"/>
        <rect x="-122" y="-122" width="244" height="104" rx="8" fill="none" stroke="#5E7E61" stroke-width="4.5" stroke-dasharray="10 8"/>
        <circle cx="0" cy="-70" r="34" fill="#9BB69C" stroke="#2F241D" stroke-width="5"/>
        <polygon points="${starPoints(0, -70, 20, 9, 8)}" fill="#FAF3E8"/>
      </g>
      <!-- Envelope Front Pocket -->
      <rect x="-215" y="-45" width="430" height="265" rx="18" fill="url(#s41_sage)" stroke="#2F241D" stroke-width="8"/>
      <!-- Diagonal Fold Lines -->
      <path d="M -215 -45 L 0 95 L 215 -45" fill="#759678" stroke="#2F241D" stroke-width="7" stroke-linejoin="round"/>
      <path d="M -215 215 L -55 62" fill="none" stroke="#2F241D" stroke-width="6"/>
      <path d="M 215 215 L 55 62" fill="none" stroke="#2F241D" stroke-width="6"/>
      <!-- Wax Seal with 8-Point Star -->
      <circle cx="0" cy="95" r="46" fill="url(#s41_gold)" stroke="#2F241D" stroke-width="7"/>
      <polygon points="${starPoints(0, 95, 28, 12, 8)}" fill="#FAF3E8" stroke="#2F241D" stroke-width="3.5"/>
    </g>`;

  // Item 4: Traditional Wooden Bedug Drum & Mallet
  const item4 = `
    <g id="item_4_bedug_drum" transform="translate(550, 1465)">
      <!-- Wooden Crossed A-Frame Legs -->
      <line x1="-175" y1="215" x2="-95" y2="-135" stroke="#5E3015" stroke-width="26" stroke-linecap="round"/>
      <line x1="175" y1="215" x2="95" y2="-135" stroke="#5E3015" stroke-width="26" stroke-linecap="round"/>
      <line x1="-195" y1="165" x2="195" y2="165" stroke="#8C4E27" stroke-width="22" stroke-linecap="round"/>
      <!-- Drum Barrel Body -->
      <path d="M -175 -115 C -45 -155, 85 -145, 165 -105 L 165 95 C 85 135, -45 145, -175 105 Z" fill="url(#s41_wood)" stroke="#2F241D" stroke-width="8" stroke-linejoin="round"/>
      <!-- Decorative Brass Bands on Barrel -->
      <path d="M -65 -132 C -50 -35, -50 35, -65 128" fill="none" stroke="#D7A442" stroke-width="14"/>
      <path d="M 65 -125 C 80 -35, 80 35, 65 118" fill="none" stroke="#D7A442" stroke-width="14"/>
      <!-- Front Leather Drumhead -->
      <ellipse cx="-165" cy="-5" rx="68" ry="118" fill="#FAF3E8" stroke="#2F241D" stroke-width="8"/>
      <ellipse cx="-165" cy="-5" rx="48" ry="88" fill="none" stroke="#D7A442" stroke-width="5" stroke-dasharray="10 8"/>
      <!-- Drum Mallet (Tabuh) -->
      <g transform="translate(15, 195) rotate(-14)">
        <rect x="-135" y="-12" width="235" height="24" rx="10" fill="#BD7746" stroke="#2F241D" stroke-width="6"/>
        <ellipse cx="105" cy="0" rx="34" ry="26" fill="#FAF3E8" stroke="#2F241D" stroke-width="6"/>
      </g>
    </g>`;

  // Item 5: Brass Serving Tray with Medjool Dates & Baklava
  const item5 = `
    <g id="item_5_dates_baklava_tray" transform="translate(1500, 1485)">
      <!-- Ornate Brass Platter -->
      <ellipse cx="0" cy="95" rx="235" ry="72" fill="url(#s41_gold)" stroke="#2F241D" stroke-width="8"/>
      <ellipse cx="0" cy="82" rx="195" ry="50" fill="#FAF3E8" stroke="#9A6C1E" stroke-width="5"/>
      <!-- Diamond Baklava Pieces on Left -->
      <g transform="translate(-85, 35)">
        <polygon points="-75,20 0,-32 75,20 0,68" fill="#E8AE52" stroke="#2F241D" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="-75,20 0,68 0,98 -75,52" fill="#B8732A" stroke="#2F241D" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="75,20 0,68 0,98 75,52" fill="#9A5B1D" stroke="#2F241D" stroke-width="6" stroke-linejoin="round"/>
        <circle cx="0" cy="18" r="14" fill="#6D9B5E"/>
        <circle cx="-18" cy="22" r="8" fill="#4E7842"/>
        <circle cx="18" cy="22" r="8" fill="#4E7842"/>
      </g>
      <!-- Plump Medjool Dates on Right -->
      <g transform="translate(75, 45)">
        <ellipse cx="-25" cy="25" rx="46" ry="26" transform="rotate(-18 -25 25)" fill="#6E3524" stroke="#2F241D" stroke-width="6"/>
        <ellipse cx="42" cy="30" rx="46" ry="26" transform="rotate(15 42 30)" fill="#582618" stroke="#2F241D" stroke-width="6"/>
        <ellipse cx="10" cy="-12" rx="48" ry="27" transform="rotate(-5 10 -12)" fill="#7D3E2B" stroke="#2F241D" stroke-width="6"/>
        <path d="M -18 -16 Q 10 -26 36 -14" fill="none" stroke="#B5755C" stroke-width="5" stroke-linecap="round"/>
      </g>
      <!-- Olive Sprig Accent -->
      ${leafSvg(-165, 55, 78, 22, -55, '#7A9B7E', '#2F241D', 4.5)}
      ${leafSvg(175, 55, 78, 22, 55, '#5E7E61', '#2F241D', 4.5)}
    </g>`;

  // Item 6: Wax-Sealed Eid Greeting Card & Silk Tassel Gift Tag
  const item6 = `
    <g id="item_6_greeting_card_tag" transform="translate(2450, 1470)">
      <!-- Hanging Silk Tassel Tag Behind -->
      <g transform="translate(115, -20) rotate(16)">
        <path d="M -68 -125 L 68 -125 L 92 -72 L 92 145 L -92 145 L -92 -72 Z" fill="url(#s41_apricot)" stroke="#2F241D" stroke-width="7" stroke-linejoin="round"/>
        <circle cx="0" cy="-92" r="14" fill="#FAF3E8" stroke="#2F241D" stroke-width="5"/>
        <polygon points="${starPoints(0, 20, 42, 18, 8)}" fill="#FAF3E8" stroke="#2F241D" stroke-width="4.5"/>
      </g>
      <!-- Arched Greeting Card Front -->
      <g transform="translate(-55, 10) rotate(-6)">
        <path d="M -145 185 L -145 -65 C -145 -185, 145 -185, 145 -65 L 145 185 Z" fill="#FAF3E8" stroke="#2F241D" stroke-width="8" stroke-linejoin="round"/>
        <path d="M -115 155 L -115 -58 C -115 -148, 115 -148, 115 -58 L 115 155 Z" fill="none" stroke="#D7A442" stroke-width="6"/>
        <!-- Minimalist Islamic Arch Emblem (No Text) -->
        <polygon points="${starPoints(0, -45, 42, 18, 8)}" fill="url(#s41_sage)" stroke="#2F241D" stroke-width="4.5"/>
        <line x1="-75" y1="35" x2="75" y2="35" stroke="#9A6C1E" stroke-width="7" stroke-linecap="round"/>
        <line x1="-55" y1="68" x2="55" y2="68" stroke="#C9703E" stroke-width="6" stroke-linecap="round"/>
        <line x1="-35" y1="100" x2="35" y2="100" stroke="#5E7E61" stroke-width="6" stroke-linecap="round"/>
      </g>
    </g>`;

  return wrapSvg(defs, `${item1}\n${item2}\n${item3}\n${item4}\n${item5}\n${item6}`);
}

// ============================================================================
// S42: Luxury Artisanal Open Eid Gift Hamper Box Hero (Mode 1 Single Hero)
// ============================================================================
function buildS42() {
  const defs = `
    <linearGradient id="s42_teal" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#173D4A"/>
      <stop offset="35%" stop-color="#286375"/>
      <stop offset="75%" stop-color="#1D4E5E"/>
      <stop offset="100%" stop-color="#12313C"/>
    </linearGradient>
    <linearGradient id="s42_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7E09B"/>
      <stop offset="50%" stop-color="#D8AA4E"/>
      <stop offset="100%" stop-color="#96691B"/>
    </linearGradient>
    <linearGradient id="s42_rose" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#E5927D"/>
      <stop offset="55%" stop-color="#C96D5B"/>
      <stop offset="100%" stop-color="#8F3F31"/>
    </linearGradient>
    <linearGradient id="s42_honey" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#F5C85B"/>
      <stop offset="100%" stop-color="#B86B1A"/>
    </linearGradient>`;

  // Cookie jar cookies inside hamper
  const jarCookies = [
    [1170, 910], [1235, 915], [1300, 910],
    [1195, 845], [1270, 845],
    [1232, 785],
  ]
    .map(
      ([x, y]) =>
        `<circle cx="${x}" cy="${y}" r="34" fill="#F2B84B" stroke="#241E1A" stroke-width="5"/>
         <circle cx="${x}" cy="${y - 5}" r="5" fill="#4A2B18"/>`
    )
    .join('\n');

  const body = `
  <g id="hero_luxury_eid_gift_hamper" transform="translate(0, -30)">
    <!-- Open Tilted Box Lid Behind -->
    <g id="hamper_open_lid">
      <polygon points="945,985 1035,445 1965,445 2055,985" fill="#163945" stroke="#1E1A18" stroke-width="10" stroke-linejoin="round"/>
      <polygon points="995,955 1072,495 1928,495 2005,955" fill="#FBF6EE" stroke="#D8AA4E" stroke-width="7" stroke-linejoin="round"/>
      <!-- Decorative Gold Geometric Arch Inside Lid -->
      <path d="M 1180 865 L 1180 655 C 1180 545, 1820 545, 1820 655 L 1820 865" fill="none" stroke="url(#s42_gold)" stroke-width="8"/>
      <polygon points="${starPoints(1245, 575, 36, 15, 8)}" fill="url(#s42_gold)" stroke="#1E1A18" stroke-width="4"/>
      <polygon points="${starPoints(1755, 575, 36, 15, 8)}" fill="url(#s42_gold)" stroke="#1E1A18" stroke-width="4"/>
    </g>

    <!-- Ivory Tissue Paper & Olive Foliage -->
    <g id="tissue_and_foliage">
      <polygon points="975,1005 1085,785 1285,955 1500,765 1725,955 1915,785 2025,1005" fill="#FAF2E4" stroke="#1E1A18" stroke-width="7" stroke-linejoin="round"/>
      ${leafSvg(1035, 985, 225, 58, -42, '#5F8467', '#1E1A18', 5.5)}
      ${leafSvg(1965, 985, 225, 58, 42, '#5F8467', '#1E1A18', 5.5)}
      ${leafSvg(1415, 945, 195, 48, -18, '#87A88C', '#1E1A18', 5)}
      ${leafSvg(1595, 945, 195, 48, 18, '#87A88C', '#1E1A18', 5)}
    </g>

    <!-- Hamper Contents: Cookie Jar (Left), Honey Syrup Bottle (Center), Dates Box (Right) -->
    <g id="hamper_contents">
      <!-- Left: Glass Jar of Nastar Cookies -->
      <g id="hamper_cookie_jar">
        <rect x="1115" y="725" width="235" height="295" rx="34" fill="#F4F9FA" stroke="#1E1A18" stroke-width="8"/>
        ${jarCookies}
        <rect x="1115" y="725" width="235" height="295" rx="34" fill="#FFFFFF" opacity="0.22" stroke="#1E1A18" stroke-width="8"/>
        <rect x="1135" y="675" width="195" height="52" rx="14" fill="url(#s42_gold)" stroke="#1E1A18" stroke-width="7"/>
        <line x1="1152" y1="755" x2="1152" y2="955" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round" opacity="0.7"/>
      </g>

      <!-- Center: Artisanal Honey / Date Syrup Glass Bottle -->
      <g id="hamper_syrup_bottle">
        <path d="M 1465 555 L 1535 555 L 1545 675 L 1605 745 L 1605 1025 L 1395 1025 L 1395 745 L 1455 675 Z" fill="url(#s42_honey)" stroke="#1E1A18" stroke-width="8" stroke-linejoin="round"/>
        <rect x="1455" y="512" width="90" height="48" rx="10" fill="url(#s42_gold)" stroke="#1E1A18" stroke-width="7"/>
        <!-- Minimalist Bottle Label (Zero Text) -->
        <rect x="1425" y="795" width="150" height="145" rx="12" fill="#FBF6EE" stroke="#96691B" stroke-width="5"/>
        <polygon points="${starPoints(1500, 868, 36, 16, 8)}" fill="url(#s42_teal)" stroke="#1E1A18" stroke-width="3.5"/>
        <line x1="1428" y1="755" x2="1428" y2="955" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" opacity="0.5"/>
      </g>

      <!-- Right: Ceramic Bowl of Plump Medjool Dates & Gold Tin -->
      <g id="hamper_dates_tin">
        <rect x="1655" y="745" width="225" height="275" rx="22" fill="url(#s42_rose)" stroke="#1E1A18" stroke-width="8"/>
        <rect x="1645" y="715" width="245" height="44" rx="12" fill="url(#s42_gold)" stroke="#1E1A18" stroke-width="7"/>
        <circle cx="1768" cy="875" r="56" fill="#FBF6EE" stroke="#96691B" stroke-width="5"/>
        <ellipse cx="1752" cy="885" rx="24" ry="14" transform="rotate(-18 1752 885)" fill="#6E3524" stroke="#1E1A18" stroke-width="4"/>
        <ellipse cx="1786" cy="875" rx="24" ry="14" transform="rotate(18 1786 875)" fill="#582618" stroke="#1E1A18" stroke-width="4"/>
      </g>
    </g>

    <!-- Front Rigid Luxury Teal Gift Box -->
    <g id="hamper_front_box">
      <rect x="925" y="995" width="1150" height="695" rx="24" fill="url(#s42_teal)" stroke="#1E1A18" stroke-width="11"/>
      <!-- Gold Inlay Border Trim -->
      <rect x="965" y="1035" width="1070" height="615" rx="14" fill="none" stroke="url(#s42_gold)" stroke-width="7"/>
      <!-- Upper Box Rim Collar -->
      <rect x="905" y="965" width="1190" height="68" rx="16" fill="url(#s42_gold)" stroke="#1E1A18" stroke-width="9"/>
      <!-- Vertical Terracotta Silk Ribbon Band -->
      <rect x="1425" y="965" width="150" height="725" fill="url(#s42_rose)" stroke="#1E1A18" stroke-width="9"/>
      <line x1="1450" y1="972" x2="1450" y2="1682" stroke="#F7E09B" stroke-width="5"/>
      <line x1="1550" y1="972" x2="1550" y2="1682" stroke="#F7E09B" stroke-width="5"/>
    </g>

    <!-- Grand Sculpted Silk Bow on Front Box -->
    <g id="hamper_front_bow" transform="translate(1500, 1285)">
      <path d="M -25 25 C -95 145, -185 245, -245 345 L -155 315 L -135 385 C -75 275, -25 165, -5 45 Z" fill="url(#s42_rose)" stroke="#1E1A18" stroke-width="8" stroke-linejoin="round"/>
      <path d="M 25 25 C 95 145, 185 245, 245 345 L 155 315 L 135 385 C 75 275, 25 165, 5 45 Z" fill="url(#s42_rose)" stroke="#1E1A18" stroke-width="8" stroke-linejoin="round"/>
      <path d="M -20 -10 C -175 -165, -355 -65, -315 55 C -285 155, -135 115, -20 28 Z" fill="url(#s42_rose)" stroke="#1E1A18" stroke-width="9" stroke-linejoin="round"/>
      <path d="M 20 -10 C 175 -165, 355 -65, 315 55 C 285 155, 135 115, 20 28 Z" fill="url(#s42_rose)" stroke="#1E1A18" stroke-width="9" stroke-linejoin="round"/>
      <path d="M -45 12 C -145 -45, -235 -15, -225 35" fill="none" stroke="#7A2E22" stroke-width="7" stroke-linecap="round"/>
      <path d="M 45 12 C 145 -45, 235 -15, 225 35" fill="none" stroke="#7A2E22" stroke-width="7" stroke-linecap="round"/>
      <rect x="-54" y="-44" width="108" height="92" rx="30" fill="url(#s42_gold)" stroke="#1E1A18" stroke-width="8"/>
      <polygon points="${starPoints(0, 2, 28, 12, 8)}" fill="#FBF6EE" stroke="#1E1A18" stroke-width="3.5"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S43: Traditional Carved Wooden Bedug Drum on A-Frame Stand (Mode 1 Hero)
// ============================================================================
function buildS43() {
  const defs = `
    <linearGradient id="s43_wood_v" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#C87E4B"/>
      <stop offset="35%" stop-color="#9B562B"/>
      <stop offset="75%" stop-color="#6F3918"/>
      <stop offset="100%" stop-color="#4A230D"/>
    </linearGradient>
    <linearGradient id="s43_stand" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#5B2D13"/>
      <stop offset="50%" stop-color="#8A4B24"/>
      <stop offset="100%" stop-color="#48220D"/>
    </linearGradient>
    <linearGradient id="s43_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7DC88"/>
      <stop offset="50%" stop-color="#D4A039"/>
      <stop offset="100%" stop-color="#8A5E14"/>
    </linearGradient>
    <radialGradient id="s43_leather" cx="42%" cy="42%" r="60%">
      <stop offset="0%" stop-color="#FFFBF2"/>
      <stop offset="68%" stop-color="#F1DFC2"/>
      <stop offset="100%" stop-color="#CCA876"/>
    </radialGradient>`;

  // Brass rivets around the front drumhead rim
  let rivets = '';
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    const rx = 1070 + Math.cos(a) * 195;
    const ry = 885 + Math.sin(a) * 335;
    rivets += `<circle cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" r="13" fill="url(#s43_gold)" stroke="#2E180A" stroke-width="4"/>\n`;
  }

  const body = `
  <g id="hero_traditional_bedug_drum">
    <!-- Ornate Wooden Top Crossbeam & Suspension Chains -->
    <g id="bedug_stand_frame">
      <!-- Left & Right A-Frame Carved Pillars -->
      <path d="M 795 1745 L 1015 365 L 1095 365 L 895 1745 Z" fill="url(#s43_stand)" stroke="#2E180A" stroke-width="10" stroke-linejoin="round"/>
      <path d="M 2205 1745 L 1985 365 L 1905 365 L 2105 1745 Z" fill="url(#s43_stand)" stroke="#2E180A" stroke-width="10" stroke-linejoin="round"/>
      <!-- Lower Cross Tie-Beam -->
      <rect x="815" y="1515" width="1370" height="68" rx="18" fill="url(#s43_stand)" stroke="#2E180A" stroke-width="10"/>
      <!-- Carved Top Arch Beam -->
      <path d="M 865 365 C 865 265, 2135 265, 2135 365 L 2135 425 L 865 425 Z" fill="url(#s43_stand)" stroke="#2E180A" stroke-width="10" stroke-linejoin="round"/>
      <polygon points="${starPoints(1500, 355, 52, 22, 8)}" fill="url(#s43_gold)" stroke="#2E180A" stroke-width="5"/>
      <!-- Solid Hex Suspension Ropes (Zero Gradient Stroke on Vertical Lines!) -->
      <line x1="1275" y1="425" x2="1275" y2="545" stroke="#C89635" stroke-width="18"/>
      <line x1="1765" y1="425" x2="1765" y2="565" stroke="#C89635" stroke-width="18"/>
      <!-- Decorative Emerald & Gold Tassels Hanging Freely from Outer Beam Ends -->
      <line x1="895" y1="425" x2="895" y2="565" stroke="#C89635" stroke-width="9"/>
      <path d="M 895 555 L 925 665 L 865 665 Z" fill="#1D6A54" stroke="#2E180A" stroke-width="6" stroke-linejoin="round"/>
      <circle cx="895" cy="560" r="18" fill="url(#s43_gold)" stroke="#2E180A" stroke-width="5"/>
      <line x1="2105" y1="425" x2="2105" y2="565" stroke="#C89635" stroke-width="9"/>
      <path d="M 2105 555 L 2135 665 L 2075 665 Z" fill="#1D6A54" stroke="#2E180A" stroke-width="6" stroke-linejoin="round"/>
      <circle cx="2105" cy="560" r="18" fill="url(#s43_gold)" stroke="#2E180A" stroke-width="5"/>
    </g>

    <!-- Main Wooden Bedug Barrel -->
    <g id="bedug_wooden_barrel">
      <path d="M 1065 525 C 1415 445, 1745 485, 2025 575 C 2135 765, 2135 1005, 2025 1195 C 1745 1285, 1415 1325, 1065 1245 Z" fill="url(#s43_wood_v)" stroke="#2E180A" stroke-width="11" stroke-linejoin="round"/>
      <!-- Stave Wood Grain Lines -->
      <path d="M 1225 695 C 1545 665, 1815 685, 2065 725" fill="none" stroke="#4A230D" stroke-width="6" opacity="0.7"/>
      <path d="M 1255 885 C 1565 885, 1825 885, 2095 885" fill="none" stroke="#4A230D" stroke-width="6" opacity="0.7"/>
      <path d="M 1225 1075 C 1545 1105, 1815 1085, 2065 1045" fill="none" stroke="#4A230D" stroke-width="6" opacity="0.7"/>
      <!-- Carved Brass Hoops Around Barrel -->
      <path d="M 1345 492 C 1425 755, 1425 1015, 1345 1278" fill="none" stroke="#D4A039" stroke-width="32"/>
      <path d="M 1345 492 C 1425 755, 1425 1015, 1345 1278" fill="none" stroke="#2E180A" stroke-width="6"/>
      <path d="M 1765 518 C 1845 755, 1845 1015, 1765 1252" fill="none" stroke="#D4A039" stroke-width="32"/>
      <path d="M 1765 518 C 1845 755, 1845 1015, 1765 1252" fill="none" stroke="#2E180A" stroke-width="6"/>
      <!-- Emerald Diamond Ornament on Barrel Center -->
      <polygon points="1575,785 1665,885 1575,985 1485,885" fill="#1D6A54" stroke="#F7DC88" stroke-width="8" stroke-linejoin="round"/>
      <polygon points="${starPoints(1575, 885, 42, 18, 8)}" fill="#F7DC88"/>
    </g>

    <!-- Front Taut Parchment Leather Drumhead -->
    <g id="bedug_leather_drumhead">
      <ellipse cx="1070" cy="885" rx="225" ry="375" fill="#5B2D13" stroke="#2E180A" stroke-width="11"/>
      <ellipse cx="1070" cy="885" rx="175" ry="305" fill="url(#s43_leather)" stroke="#2E180A" stroke-width="9"/>
      <ellipse cx="1070" cy="885" rx="135" ry="242" fill="none" stroke="#C89635" stroke-width="5" stroke-dasharray="16 12"/>
      ${rivets}
    </g>

    <!-- Wooden Bedug Mallet (Tabuh) Resting Horizontally Below -->
    <g id="bedug_mallet" transform="translate(1500, 1645) rotate(-4)">
      <rect x="-325" y="-22" width="565" height="44" rx="20" fill="url(#s43_wood_v)" stroke="#2E180A" stroke-width="9"/>
      <ellipse cx="265" cy="0" rx="74" ry="52" fill="url(#s43_leather)" stroke="#2E180A" stroke-width="9"/>
      <rect x="175" y="-28" width="28" height="56" rx="8" fill="url(#s43_gold)" stroke="#2E180A" stroke-width="6"/>
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

// ============================================================================
// S44: Set of 6 Isolated Eid Lebaran Cookies, Dates & Festive Sweets (Mode 2)
// ============================================================================
function buildS44() {
  const defs = `
    <linearGradient id="s44_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7DC88"/>
      <stop offset="50%" stop-color="#D4A039"/>
      <stop offset="100%" stop-color="#8A5E14"/>
    </linearGradient>
    <linearGradient id="s44_nastar" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F9D571"/>
      <stop offset="100%" stop-color="#CE8B28"/>
    </linearGradient>
    <linearGradient id="s44_plate" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#D9E6DF"/>
      <stop offset="50%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#C3D6CC"/>
    </linearGradient>`;

  // Item 1: Nastar Cookie Jar with Gingham Cloth Lid
  const nastarGrid = [[-65, 145], [0, 152], [65, 145], [-92, 85], [-30, 92], [32, 92], [92, 85], [-60, 28], [0, 32], [60, 28]];
  const item1 = `
    <g id="item_1_nastar_jar_cloth" transform="translate(550, 540)">
      <rect x="-145" y="-95" width="290" height="310" rx="52" fill="#F3F8F9" stroke="#2B211B" stroke-width="8"/>
      ${nastarGrid.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="35" fill="url(#s44_nastar)" stroke="#2B211B" stroke-width="5"/><circle cx="${x}" cy="${y - 6}" r="5" fill="#4A2914"/>`).join('\n')}
      <path d="M -112 -45 L -112 165" fill="none" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" opacity="0.7"/>
      <!-- Scalloped Cloth Topper -->
      <path d="M -125 -165 L 125 -165 L 145 -85 Q 110 -55 75 -85 Q 38 -55 0 -85 Q -38 -55 -75 -85 Q -110 -55 -145 -85 Z" fill="#C9684F" stroke="#2B211B" stroke-width="7" stroke-linejoin="round"/>
      <line x1="-118" y1="-115" x2="118" y2="-115" stroke="#F7DC88" stroke-width="10"/>
    </g>`;

  // Item 2: Golden Cheese Kastengel Sticks in Glass Jar
  const item2 = `
    <g id="item_2_kastengel_cheese_jar" transform="translate(1500, 540)">
      <rect x="-145" y="-95" width="290" height="310" rx="44" fill="#F3F8F9" stroke="#2B211B" stroke-width="8"/>
      <!-- Stacked Kastengel Cheese Bars -->
      <g>
        <rect x="-105" y="135" width="95" height="44" rx="10" fill="#E8AE44" stroke="#2B211B" stroke-width="5.5"/>
        <rect x="8" y="135" width="95" height="44" rx="10" fill="#F2C45A" stroke="#2B211B" stroke-width="5.5"/>
        <rect x="-105" y="82" width="95" height="44" rx="10" fill="#F2C45A" stroke="#2B211B" stroke-width="5.5"/>
        <rect x="8" y="82" width="95" height="44" rx="10" fill="#E8AE44" stroke="#2B211B" stroke-width="5.5"/>
        <rect x="-105" y="28" width="95" height="44" rx="10" fill="#E8AE44" stroke="#2B211B" stroke-width="5.5"/>
        <rect x="8" y="28" width="95" height="44" rx="10" fill="#F2C45A" stroke="#2B211B" stroke-width="5.5"/>
        <rect x="-55" y="-26" width="110" height="44" rx="10" fill="#F7D57E" stroke="#2B211B" stroke-width="5.5"/>
        <!-- Grated Cheese Sprinkles -->
        <line x1="-82" y1="152" x2="-35" y2="152" stroke="#FFF4C2" stroke-width="6" stroke-dasharray="10 8" stroke-linecap="round"/>
        <line x1="28" y1="98" x2="78" y2="98" stroke="#FFF4C2" stroke-width="6" stroke-dasharray="10 8" stroke-linecap="round"/>
        <line x1="-82" y1="45" x2="-35" y2="45" stroke="#FFF4C2" stroke-width="6" stroke-dasharray="10 8" stroke-linecap="round"/>
      </g>
      <rect x="-118" y="-158" width="236" height="62" rx="16" fill="url(#s44_gold)" stroke="#2B211B" stroke-width="8"/>
      <circle cx="0" cy="-175" r="22" fill="url(#s44_gold)" stroke="#2B211B" stroke-width="7"/>
    </g>`;

  // Item 3: Ceramic Bowl of Crescent Putri Salju (Snow White Crescent Cookies)
  const item3 = `
    <g id="item_3_putri_salju_bowl" transform="translate(2450, 560)">
      <!-- Crescent Cookies Piled in Bowl -->
      <path d="M -135 5 C -145 -85, -35 -115, 5 -45 C -35 -65, -85 -45, -75 15 Z" fill="#FAF7F0" stroke="#2B211B" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M 135 5 C 145 -85, 35 -115, -5 -45 C 35 -65, 85 -45, 75 15 Z" fill="#FFFFFF" stroke="#2B211B" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M -75 -55 C -45 -155, 75 -155, 95 -55 C 45 -95, -25 -95, -75 -55 Z" fill="#FFFFFF" stroke="#2B211B" stroke-width="6.5" stroke-linejoin="round"/>
      <!-- Powdered Sugar Dots -->
      <circle cx="-45" cy="-115" r="5" fill="#D4C9B8"/>
      <circle cx="35" cy="-105" r="6" fill="#D4C9B8"/>
      <circle cx="0" cy="-75" r="5" fill="#D4C9B8"/>
      <!-- Sage Ceramic Bowl -->
      <path d="M -195 -5 L 195 -5 C 195 145, 115 205, 0 205 C -115 205, -195 145, -195 -5 Z" fill="#6E9478" stroke="#2B211B" stroke-width="8" stroke-linejoin="round"/>
      <rect x="-205" y="-22" width="410" height="32" rx="14" fill="#8EB096" stroke="#2B211B" stroke-width="7"/>
      <path d="M -155 75 Q 0 115 155 75" fill="none" stroke="#F7DC88" stroke-width="8" stroke-linecap="round"/>
      <rect x="-78" y="195" width="156" height="28" rx="10" fill="#4D6E55" stroke="#2B211B" stroke-width="7"/>
    </g>`;

  // Item 4: Ornate Brass Footed Bowl of Plump Medjool Dates
  const item4 = `
    <g id="item_4_medjool_dates_bowl" transform="translate(550, 1480)">
      <!-- Piled Medjool Dates -->
      <ellipse cx="-85" cy="-25" rx="58" ry="34" transform="rotate(-24 -85 -25)" fill="#6E3524" stroke="#2B211B" stroke-width="6.5"/>
      <ellipse cx="85" cy="-25" rx="58" ry="34" transform="rotate(24 85 -25)" fill="#582618" stroke="#2B211B" stroke-width="6.5"/>
      <ellipse cx="0" cy="-42" rx="62" ry="36" fill="#7D3E2B" stroke="#2B211B" stroke-width="6.5"/>
      <ellipse cx="-42" cy="-82" rx="56" ry="32" transform="rotate(-12 -42 -82)" fill="#8B4834" stroke="#2B211B" stroke-width="6.5"/>
      <ellipse cx="45" cy="-78" rx="54" ry="32" transform="rotate(14 45 -78)" fill="#6E3524" stroke="#2B211B" stroke-width="6.5"/>
      <!-- Footed Brass Chalice Bowl -->
      <path d="M -195 -10 L 195 -10 C 175 115, 95 145, 0 145 C -95 145, -175 115, -195 -10 Z" fill="url(#s44_gold)" stroke="#2B211B" stroke-width="8" stroke-linejoin="round"/>
      <path d="M -32 145 L 32 145 L 95 225 L -95 225 Z" fill="url(#s44_gold)" stroke="#2B211B" stroke-width="8" stroke-linejoin="round"/>
      <rect x="-112" y="212" width="224" height="28" rx="12" fill="#9A6C1E" stroke="#2B211B" stroke-width="7"/>
    </g>`;

  // Item 5: Layered Diamond Pistachio Baklava on Plate
  const item5 = `
    <g id="item_5_pistachio_baklava_plate" transform="translate(1500, 1485)">
      <ellipse cx="0" cy="115" rx="225" ry="68" fill="url(#s44_plate)" stroke="#2B211B" stroke-width="8"/>
      <ellipse cx="0" cy="108" rx="168" ry="44" fill="none" stroke="#8EB096" stroke-width="4.5"/>
      <!-- Back Baklava Piece -->
      <g transform="translate(-58, -18) scale(0.9)">
        <polygon points="-110,10 0,-62 110,10 0,82" fill="#F2BE54" stroke="#2B211B" stroke-width="7" stroke-linejoin="round"/>
        <polygon points="-110,10 0,82 0,138 -110,66" fill="#C9832B" stroke="#2B211B" stroke-width="7" stroke-linejoin="round"/>
        <polygon points="110,10 0,82 0,138 110,66" fill="#9E621B" stroke="#2B211B" stroke-width="7" stroke-linejoin="round"/>
      </g>
      <!-- Front Hero Baklava Piece -->
      <g transform="translate(38, 12)">
        <polygon points="-115,10 0,-65 115,10 0,85" fill="#F7CE68" stroke="#2B211B" stroke-width="7" stroke-linejoin="round"/>
        <polygon points="-115,10 0,85 0,145 -115,70" fill="#D48E33" stroke="#2B211B" stroke-width="7" stroke-linejoin="round"/>
        <polygon points="115,10 0,85 0,145 115,70" fill="#A66A20" stroke="#2B211B" stroke-width="7" stroke-linejoin="round"/>
        <!-- Phyllo Layer Lines -->
        <line x1="-110" y1="30" x2="0" y2="105" stroke="#7A4810" stroke-width="4"/>
        <line x1="-110" y1="50" x2="0" y2="125" stroke="#7A4810" stroke-width="4"/>
        <line x1="110" y1="30" x2="0" y2="105" stroke="#5E3508" stroke-width="4"/>
        <line x1="110" y1="50" x2="0" y2="125" stroke="#5E3508" stroke-width="4"/>
        <!-- Crushed Green Pistachio Topping -->
        <circle cx="0" cy="8" r="22" fill="#7FA665" stroke="#2B211B" stroke-width="4"/>
        <circle cx="-26" cy="14" r="12" fill="#5C8544"/>
        <circle cx="26" cy="14" r="12" fill="#5C8544"/>
      </g>
    </g>`;

  // Item 6: Lapis Legit (Indonesian Thousand-Layer Eid Cake) Slice on Plate
  let layers = '';
  for (let i = 0; i < 8; i++) {
    const y = -85 + i * 24;
    layers += `<rect x="-125" y="${y}" width="250" height="12" fill="${i % 2 === 0 ? '#7A3E1A' : '#F2C15A'}"/>`;
  }
  const item6 = `
    <g id="item_6_lapis_legit_cake" transform="translate(2450, 1485)">
      <ellipse cx="0" cy="115" rx="225" ry="68" fill="url(#s44_plate)" stroke="#2B211B" stroke-width="8"/>
      <!-- Top Golden Crust Perspective -->
      <polygon points="-125,-85 -55,-145 195,-145 125,-85" fill="#B5652A" stroke="#2B211B" stroke-width="7" stroke-linejoin="round"/>
      <!-- Right Side Perspective -->
      <polygon points="125,-85 195,-145 195,48 125,108" fill="#8C481C" stroke="#2B211B" stroke-width="7" stroke-linejoin="round"/>
      <!-- Front Layered Face -->
      <rect x="-125" y="-85" width="250" height="193" fill="#F2C15A"/>
      ${layers}
      <rect x="-125" y="-85" width="250" height="193" fill="none" stroke="#2B211B" stroke-width="8"/>
      <!-- Mint Leaf Garnish on Top -->
      ${leafSvg(15, -118, 65, 22, -45, '#5C8D6D', '#2B211B', 4.5)}
      ${leafSvg(15, -118, 65, 22, 45, '#7EA68A', '#2B211B', 4.5)}
    </g>`;

  return wrapSvg(defs, `${item1}\n${item2}\n${item3}\n${item4}\n${item5}\n${item6}`);
}

// ============================================================================
// S45: Moroccan Zellige 8-Point Star & Cross Seamless Pattern (Mode 3)
// Exact 500x500 mathematical tile repeated 6x4 across 3000x2000
// ============================================================================
function buildS45() {
  const defs = `
    <clipPath id="s45_artboard"><rect x="0" y="0" width="${W}" height="${H}"/></clipPath>
    <linearGradient id="s45_em" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#217865"/>
      <stop offset="100%" stop-color="#12473C"/>
    </linearGradient>
    <linearGradient id="s45_terra" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#D97D5E"/>
      <stop offset="100%" stop-color="#A85237"/>
    </linearGradient>`;

  function zelligeTile(ox, oy) {
    // 500x500 exact Moroccan Star & Cross geometric repeat
    const c = 250;
    return `<g transform="translate(${ox},${oy})">
      <!-- Corner Quarter Stars (join seamlessly across adjacent tiles) -->
      <polygon points="${starPoints(0, 0, 145, 92, 8, 22.5)}" fill="url(#s45_em)" stroke="#C89E4C" stroke-width="6"/>
      <polygon points="${starPoints(500, 0, 145, 92, 8, 22.5)}" fill="url(#s45_em)" stroke="#C89E4C" stroke-width="6"/>
      <polygon points="${starPoints(0, 500, 145, 92, 8, 22.5)}" fill="url(#s45_em)" stroke="#C89E4C" stroke-width="6"/>
      <polygon points="${starPoints(500, 500, 145, 92, 8, 22.5)}" fill="url(#s45_em)" stroke="#C89E4C" stroke-width="6"/>

      <!-- Center Large 8-Point Zellige Star -->
      <polygon points="${starPoints(c, c, 155, 98, 8, 22.5)}" fill="url(#s45_em)" stroke="#C89E4C" stroke-width="6.5"/>
      <polygon points="${starPoints(c, c, 108, 66, 8, 0)}" fill="#F4EFE4" stroke="#C89E4C" stroke-width="5"/>
      <polygon points="${starPoints(c, c, 58, 32, 8, 22.5)}" fill="url(#s45_terra)" stroke="#C89E4C" stroke-width="4.5"/>
      <circle cx="${c}" cy="${c}" r="16" fill="#F7DC88"/>

      <!-- 4 Interlocking Terracotta Cross Petals at Mid-Edges (Seamless Join) -->
      <polygon points="250,0 292,58 250,108 208,58" fill="url(#s45_terra)" stroke="#C89E4C" stroke-width="5"/>
      <polygon points="250,500 292,442 250,392 208,442" fill="url(#s45_terra)" stroke="#C89E4C" stroke-width="5"/>
      <polygon points="0,250 58,208 108,250 58,292" fill="url(#s45_terra)" stroke="#C89E4C" stroke-width="5"/>
      <polygon points="500,250 442,208 392,250 442,292" fill="url(#s45_terra)" stroke="#C89E4C" stroke-width="5"/>

      <!-- Diagonal Gold Accent Lozenge Tiles -->
      <polygon points="125,125 162,138 148,175 112,162" fill="#C89E4C" stroke="#12473C" stroke-width="3.5"/>
      <polygon points="375,125 388,162 352,175 338,138" fill="#C89E4C" stroke="#12473C" stroke-width="3.5"/>
      <polygon points="125,375 112,338 148,325 162,362" fill="#C89E4C" stroke="#12473C" stroke-width="3.5"/>
      <polygon points="375,375 338,362 352,325 388,338" fill="#C89E4C" stroke="#12473C" stroke-width="3.5"/>
    </g>`;
  }

  let tiles = '';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      tiles += zelligeTile(col * 500, row * 500) + '\n';
    }
  }

  const body = `
  <g id="moroccan_zellige_seamless_pattern" clip-path="url(#s45_artboard)">
    <rect id="pattern_bg" x="0" y="0" width="${W}" height="${H}" fill="#F4EFE4"/>
    <g id="zellige_tiles_6x4">
${tiles}
    </g>
  </g>`;

  return wrapSvg(defs, body);
}

const ASSETS = [
  { id: 'S41', file: 'S41_lebaran_hampers_cookies_thr_elements_set_vector.svg', build: buildS41, transparent: true },
  { id: 'S42', file: 'S42_luxury_eid_gift_hamper_box_hero_vector.svg', build: buildS42, transparent: true },
  { id: 'S43', file: 'S43_traditional_wooden_bedug_drum_hero_vector.svg', build: buildS43, transparent: true },
  { id: 'S44', file: 'S44_eid_cookies_nastar_dates_feast_set_vector.svg', build: buildS44, transparent: true },
  { id: 'S45', file: 'S45_eid_zellige_moroccan_tile_seamless_pattern_vector.svg', build: buildS45, transparent: false },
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
    const outPath = path.join(OUT_DIR, item.file);
    fs.writeFileSync(outPath, svg, 'utf8');
    const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
    console.log(`Generated ${item.file} (${kb} KB) [transparent=${item.transparent}]`);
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
