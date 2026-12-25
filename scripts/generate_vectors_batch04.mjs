import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_04');
fs.mkdirSync(OUT_DIR, { recursive: true });

const CHROME_PATH = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

// Pure transparent SVG wrapper (NO background rect, NO text, NO image, NO filter)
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

// 3x2 grid centers on 3000x2000 artboard
const GRID = [
  [580, 540], [1500, 540], [2420, 540],
  [580, 1460], [1500, 1460], [2420, 1460],
];

// ============================================================================
// S16: Set of 6 Isolated Moroccan & Islamic Fanoos Lanterns (Transparent SVG)
// ============================================================================
function buildS16() {
  const defs = `
    <linearGradient id="g_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="35%" stop-color="#e5b342"/>
      <stop offset="75%" stop-color="#a87416"/>
      <stop offset="100%" stop-color="#f5d576"/>
    </linearGradient>
    <linearGradient id="g_em" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#10b981"/>
      <stop offset="100%" stop-color="#065f46"/>
    </linearGradient>
    <linearGradient id="g_navy" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2563eb"/>
      <stop offset="100%" stop-color="#1e3a8a"/>
    </linearGradient>
    <linearGradient id="g_crimson" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#e11d48"/>
      <stop offset="100%" stop-color="#881337"/>
    </linearGradient>
    <linearGradient id="g_iron" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#475569"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="g_amber" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fef9c3"/>
      <stop offset="55%" stop-color="#fde047"/>
      <stop offset="100%" stop-color="#f59e0b"/>
    </linearGradient>`;

  // Lantern 1: Classic Hexagonal Gold & Amber Fanoos
  const l1 = `
  <g id="lantern_1_classic_gold" transform="translate(${GRID[0][0]},${GRID[0][1]})">
    <circle cx="0" cy="-340" r="24" fill="none" stroke="#926314" stroke-width="10"/>
    <path d="M 0 -318 L 16 -272 Q 115 -230 140 -155 L -140 -155 Q -115 -230 -16 -272 Z" fill="url(#g_gold)" stroke="#714b0c" stroke-width="6"/>
    <rect x="-162" y="-155" width="324" height="32" rx="12" fill="url(#g_gold)" stroke="#714b0c" stroke-width="6"/>
    <polygon points="-135,-123 135,-123 108,165 -108,165" fill="url(#g_amber)" stroke="#714b0c" stroke-width="8"/>
    <path d="M -72 165 L -72 -12 Q -72 -82 0 -106 Q 72 -82 72 -12 L 72 165" fill="none" stroke="#85580f" stroke-width="8"/>
    <line x1="0" y1="-123" x2="0" y2="165" stroke="#85580f" stroke-width="6"/>
    <polygon points="${starPoints(0, 25, 36, 15, 8)}" fill="#ffffff" stroke="#b45309" stroke-width="3"/>
    <rect x="-132" y="165" width="264" height="32" rx="12" fill="url(#g_gold)" stroke="#714b0c" stroke-width="6"/>
    <polygon points="-104,197 104,197 52,262 -52,262" fill="url(#g_gold)" stroke="#714b0c" stroke-width="6"/>
    <path d="M 0 262 L 18 312 L 0 356 L -18 312 Z" fill="url(#g_gold)" stroke="#714b0c" stroke-width="5"/>
  </g>`;

  // Lantern 2: Tall Ottoman Spire Emerald & Gold Lantern
  const l2 = `
  <g id="lantern_2_ottoman_emerald" transform="translate(${GRID[1][0]},${GRID[1][1]})">
    <circle cx="0" cy="-355" r="22" fill="none" stroke="#065f46" stroke-width="9"/>
    <path d="M 0 -332 L 18 -260 Q 75 -220 96 -140 L -96 -140 Q -75 -220 -18 -260 Z" fill="url(#g_em)" stroke="#064e3b" stroke-width="6"/>
    <rect x="-118" y="-140" width="236" height="28" rx="10" fill="url(#g_gold)" stroke="#714b0c" stroke-width="5"/>
    <rect x="-98" y="-112" width="196" height="285" fill="url(#g_amber)" stroke="#064e3b" stroke-width="8"/>
    <!-- Twin pointed emerald windows -->
    <path d="M -68 173 L -68 -20 Q -68 -74 -34 -94 Q 0 -74 0 -20 L 0 173" fill="none" stroke="#065f46" stroke-width="7"/>
    <path d="M 0 173 L 0 -20 Q 0 -74 34 -94 Q 68 -74 68 -20 L 68 173" fill="none" stroke="#065f46" stroke-width="7"/>
    <rect x="-118" y="173" width="236" height="28" rx="10" fill="url(#g_gold)" stroke="#714b0c" stroke-width="5"/>
    <path d="M -92 201 L 92 201 Q 60 278 0 302 Q -60 278 -92 201 Z" fill="url(#g_em)" stroke="#064e3b" stroke-width="6"/>
    <circle cx="0" cy="328" r="20" fill="url(#g_gold)" stroke="#714b0c" stroke-width="5"/>
  </g>`;

  // Lantern 3: Round Moroccan Dome Lantern (Brass & Teal)
  const l3 = `
  <g id="lantern_3_round_moroccan" transform="translate(${GRID[2][0]},${GRID[2][1]})">
    <circle cx="0" cy="-340" r="22" fill="none" stroke="#714b0c" stroke-width="9"/>
    <path d="M -90 -180 Q -90 -265 0 -310 Q 90 -265 90 -180 Z" fill="url(#g_gold)" stroke="#714b0c" stroke-width="6"/>
    <rect x="-115" y="-185" width="230" height="28" rx="10" fill="#0f766e" stroke="#134e4a" stroke-width="5"/>
    <!-- Bulbous lantern glass belly -->
    <circle cx="0" cy="12" r="176" fill="url(#g_amber)" stroke="#714b0c" stroke-width="9"/>
    <circle cx="0" cy="12" r="142" fill="none" stroke="#0f766e" stroke-width="6" stroke-dasharray="16 12"/>
    <polygon points="${starPoints(0, 12, 92, 46, 8)}" fill="#0f766e" stroke="#714b0c" stroke-width="5"/>
    <polygon points="${starPoints(0, 12, 44, 20, 8, 22.5)}" fill="#fef08a"/>
    <rect x="-115" y="176" width="230" height="28" rx="10" fill="#0f766e" stroke="#134e4a" stroke-width="5"/>
    <polygon points="-78,204 78,204 28,278 -28,278" fill="url(#g_gold)" stroke="#714b0c" stroke-width="6"/>
    <path d="M 0 278 L 16 322 L 0 356 L -16 322 Z" fill="#0f766e" stroke="#134e4a" stroke-width="4"/>
  </g>`;

  // Lantern 4: Crimson & Gold Royal Star Lantern
  const l4 = `
  <g id="lantern_4_crimson_royal" transform="translate(${GRID[3][0]},${GRID[3][1]})">
    <circle cx="0" cy="-340" r="22" fill="none" stroke="#881337" stroke-width="9"/>
    <polygon points="0,-318 118,-175 -118,-175" fill="url(#g_crimson)" stroke="#4c0519" stroke-width="6"/>
    <rect x="-148" y="-175" width="296" height="32" rx="10" fill="url(#g_gold)" stroke="#714b0c" stroke-width="6"/>
    <polygon points="-124,-143 124,-143 152,18 118,175 -118,175 -152,18" fill="url(#g_amber)" stroke="#881337" stroke-width="8"/>
    <polygon points="0,-112 96,18 0,148 -96,18" fill="url(#g_crimson)" opacity="0.88" stroke="#714b0c" stroke-width="6"/>
    <polygon points="${starPoints(0, 18, 48, 22, 8)}" fill="#fef08a"/>
    <rect x="-142" y="175" width="284" height="32" rx="10" fill="url(#g_gold)" stroke="#714b0c" stroke-width="6"/>
    <polygon points="-98,207 98,207 42,272 -42,272" fill="url(#g_crimson)" stroke="#4c0519" stroke-width="6"/>
    <circle cx="0" cy="306" r="22" fill="url(#g_gold)" stroke="#714b0c" stroke-width="5"/>
  </g>`;

  // Lantern 5: Modern Minimalist Matte-Iron & Gold Lantern
  const l5 = `
  <g id="lantern_5_modern_iron" transform="translate(${GRID[4][0]},${GRID[4][1]})">
    <path d="M -52 -280 A 52 52 0 0 1 52 -280" fill="none" stroke="#1e293b" stroke-width="12" stroke-linecap="round"/>
    <polygon points="-95,-280 95,-280 148,-172 -148,-172" fill="url(#g_iron)" stroke="#0f172a" stroke-width="6"/>
    <rect x="-160" y="-172" width="320" height="28" rx="8" fill="url(#g_gold)" stroke="#0f172a" stroke-width="5"/>
    <rect x="-132" y="-144" width="264" height="316" rx="10" fill="url(#g_amber)" stroke="#0f172a" stroke-width="9"/>
    <!-- Minimalist pillar candle inside -->
    <rect x="-38" y="20" width="76" height="150" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="4"/>
    <path d="M 0 -58 Q 28 -10 0 18 Q -28 -10 0 -58 Z" fill="#f97316"/>
    <path d="M 0 -36 Q 14 -6 0 12 Q -14 -6 0 -36 Z" fill="#fef08a"/>
    <!-- Clean cross-bars -->
    <line x1="-132" y1="-144" x2="132" y2="172" stroke="#1e293b" stroke-width="6" opacity="0.45"/>
    <line x1="132" y1="-144" x2="-132" y2="172" stroke="#1e293b" stroke-width="6" opacity="0.45"/>
    <rect x="-160" y="172" width="320" height="36" rx="10" fill="url(#g_iron)" stroke="#0f172a" stroke-width="6"/>
    <rect x="-118" y="208" width="236" height="30" rx="8" fill="url(#g_gold)" stroke="#0f172a" stroke-width="5"/>
  </g>`;

  // Lantern 6: Double-Tier Royal Sapphire & Gold Fanoos
  const l6 = `
  <g id="lantern_6_sapphire_tiered" transform="translate(${GRID[5][0]},${GRID[5][1]})">
    <circle cx="0" cy="-348" r="22" fill="none" stroke="#1e3a8a" stroke-width="9"/>
    <path d="M 0 -324 Q 88 -258 112 -180 L -112 -180 Q -88 -258 0 -324 Z" fill="url(#g_navy)" stroke="#172554" stroke-width="6"/>
    <rect x="-136" y="-180" width="272" height="26" rx="8" fill="url(#g_gold)" stroke="#714b0c" stroke-width="5"/>
    <!-- Upper Tier -->
    <rect x="-110" y="-154" width="220" height="122" fill="url(#g_amber)" stroke="#1e3a8a" stroke-width="7"/>
    <line x1="-38" y1="-154" x2="-38" y2="-32" stroke="#1e3a8a" stroke-width="6"/>
    <line x1="38" y1="-154" x2="38" y2="-32" stroke="#1e3a8a" stroke-width="6"/>
    <!-- Mid Divider Belt -->
    <rect x="-148" y="-32" width="296" height="30" rx="10" fill="url(#g_navy)" stroke="#172554" stroke-width="5"/>
    <!-- Lower Tier -->
    <polygon points="-126,-2 126,-2 98,176 -98,176" fill="url(#g_amber)" stroke="#1e3a8a" stroke-width="7"/>
    <path d="M -56 176 L -56 68 Q -56 18 0 0 Q 56 18 56 68 L 56 176" fill="none" stroke="#1e3a8a" stroke-width="7"/>
    <rect x="-124" y="176" width="248" height="28" rx="10" fill="url(#g_gold)" stroke="#714b0c" stroke-width="5"/>
    <polygon points="-88,204 88,204 34,274 -34,274" fill="url(#g_navy)" stroke="#172554" stroke-width="6"/>
    <path d="M 0 274 L 18 320 L 0 356 L -18 320 Z" fill="url(#g_gold)" stroke="#714b0c" stroke-width="5"/>
  </g>`;

  return wrapSvg(defs, `${l1}\n${l2}\n${l3}\n${l4}\n${l5}\n${l6}`);
}

// ============================================================================
// S17: Set of 6 Isolated Eid / Lebaran Cultural Elements (Transparent SVG)
// ============================================================================
function buildS17() {
  const defs = `
    <linearGradient id="k_dark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2e7d47"/>
      <stop offset="100%" stop-color="#14532d"/>
    </linearGradient>
    <linearGradient id="k_light" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#86efac"/>
      <stop offset="100%" stop-color="#22c55e"/>
    </linearGradient>
    <linearGradient id="k_gold1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="100%" stop-color="#eab308"/>
    </linearGradient>
    <linearGradient id="k_gold2" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#92400e"/>
    </linearGradient>
    <linearGradient id="k_wood" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#a16207"/>
      <stop offset="45%" stop-color="#78350f"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
    <linearGradient id="k_date" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#9a3412"/>
      <stop offset="100%" stop-color="#431407"/>
    </linearGradient>`;

  function makeKetupat(cx, cy, g1, g2, strokeCol, id) {
    const size = 270;
    const cell = size / 3;
    let cells = '';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const x = -size / 2 + c * cell;
        const y = -size / 2 + r * cell;
        cells += `        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(cell - 5).toFixed(1)}" height="${(cell - 5).toFixed(1)}" rx="9" fill="${(r + c) % 2 === 0 ? g1 : g2}" stroke="${strokeCol}" stroke-width="4"/>\n`;
      }
    }
    return `
  <g id="${id}" transform="translate(${cx},${cy})">
    <path d="M -22 -190 L 0 -305 L 22 -190" fill="none" stroke="${strokeCol}" stroke-width="14" stroke-linejoin="round"/>
    <path d="M -20 185 Q -85 265 -132 315 L -78 326 Q -42 275 0 205 Z" fill="${g1}" stroke="${strokeCol}" stroke-width="6"/>
    <path d="M 20 185 Q 85 265 132 315 L 78 326 Q 42 275 0 205 Z" fill="${g2}" stroke="${strokeCol}" stroke-width="6"/>
    <g transform="rotate(45)">
      <rect x="${(-size / 2 - 10).toFixed(1)}" y="${(-size / 2 - 10).toFixed(1)}" width="${(size + 20).toFixed(1)}" height="${(size + 20).toFixed(1)}" rx="22" fill="${strokeCol}"/>
${cells}
    </g>
  </g>`;
  }

  // 1 & 2: Green Ketupat + Gold Ketupat
  const e1 = makeKetupat(GRID[0][0], GRID[0][1], 'url(#k_light)', 'url(#k_dark)', '#14532d', 'ketupat_green');
  const e2 = makeKetupat(GRID[1][0], GRID[1][1], 'url(#k_gold1)', 'url(#k_gold2)', '#713f12', 'ketupat_gold');

  // 3: Traditional Bedug Drum on Wooden Stand
  const e3 = `
  <g id="bedug_drum" transform="translate(${GRID[2][0]},${GRID[2][1]})">
    <!-- X-Frame Wooden Stand -->
    <line x1="-220" y1="270" x2="120" y2="-120" stroke="#78350f" stroke-width="34" stroke-linecap="round"/>
    <line x1="220" y1="270" x2="-120" y2="-120" stroke="#78350f" stroke-width="34" stroke-linecap="round"/>
    <rect x="-250" y="248" width="500" height="32" rx="12" fill="#451a03"/>
    <!-- Drum Barrel -->
    <path d="M -205 -150 Q 0 -215 205 -150 L 205 140 Q 0 205 -205 140 Z" fill="url(#k_wood)" stroke="#291002" stroke-width="7"/>
    <!-- Gold Drum Bands -->
    <path d="M -115 -172 Q -95 0 -115 164" fill="none" stroke="#eab308" stroke-width="14"/>
    <path d="M 115 -172 Q 95 0 115 164" fill="none" stroke="#eab308" stroke-width="14"/>
    <!-- Drumhead Leather Face (Right) -->
    <ellipse cx="205" cy="-5" rx="68" ry="145" fill="#fef3c7" stroke="#78350f" stroke-width="10"/>
    <ellipse cx="205" cy="-5" rx="46" ry="110" fill="none" stroke="#d97706" stroke-width="5" stroke-dasharray="10 10"/>
    <!-- Wooden Drumstick -->
    <line x1="-185" y1="-265" x2="95" y2="-185" stroke="#b45309" stroke-width="18" stroke-linecap="round"/>
    <circle cx="98" cy="-184" r="30" fill="#fef3c7" stroke="#78350f" stroke-width="6"/>
  </g>`;

  // 4: Ornate Gold Arabic Dallah Coffee Pot
  const e4 = `
  <g id="arabic_dallah_pot" transform="translate(${GRID[3][0]},${GRID[3][1]})">
    <!-- Curved Handle (Right) -->
    <path d="M 85 -115 C 245 -135, 265 110, 128 165" fill="none" stroke="#a16207" stroke-width="26" stroke-linecap="round"/>
    <path d="M 85 -115 C 245 -135, 265 110, 128 165" fill="none" stroke="#fef08a" stroke-width="10" stroke-linecap="round"/>
    <!-- Long Swept Spout (Left) -->
    <path d="M -98 65 C -225 45, -265 -140, -295 -195 L -235 -168 C -205 -110, -175 -18, -82 -25 Z" fill="url(#k_gold1)" stroke="#713f12" stroke-width="6" stroke-linejoin="round"/>
    <!-- Pot Body & Waisted Neck -->
    <path d="M -85 -145 L 85 -145 Q 68 -45 142 95 Q 175 210 112 272 L -112 272 Q -175 210 -142 95 Q -68 -45 -85 -145 Z" fill="url(#k_gold1)" stroke="#713f12" stroke-width="7"/>
    <!-- Decorative Waist Belt -->
    <rect x="-112" y="18" width="224" height="24" rx="10" fill="#b45309" stroke="#713f12" stroke-width="4"/>
    <!-- Domed Lid & Spire -->
    <path d="M -94 -145 Q -90 -240 0 -275 Q 90 -240 94 -145 Z" fill="url(#k_gold2)" stroke="#713f12" stroke-width="6"/>
    <line x1="0" y1="-275" x2="0" y2="-335" stroke="#713f12" stroke-width="10" stroke-linecap="round"/>
    <circle cx="0" cy="-315" r="16" fill="#fef08a" stroke="#713f12" stroke-width="5"/>
    <!-- Pedestal Foot -->
    <rect x="-132" y="272" width="264" height="32" rx="12" fill="url(#k_gold2)" stroke="#713f12" stroke-width="6"/>
  </g>`;

  // 5: Bowl of Sweet Dates (Kurma) with Palm Leaf
  const e5 = `
  <g id="dates_kurma_bowl" transform="translate(${GRID[4][0]},${GRID[4][1]})">
    <!-- Palm Leaf Accent Behind -->
    <path d="M 45 15 Q 175 -165 260 -195 Q 215 -45 85 45 Z" fill="url(#k_dark)" stroke="#14532d" stroke-width="5"/>
    <path d="M -45 15 Q -175 -155 -245 -180 Q -205 -35 -85 45 Z" fill="url(#k_light)" stroke="#14532d" stroke-width="5"/>
    <!-- Mound of Glossy Dates -->
    <ellipse cx="-115" cy="-15" rx="78" ry="44" transform="rotate(-18 -115 -15)" fill="url(#k_date)" stroke="#290c04" stroke-width="5"/>
    <ellipse cx="110" cy="-12" rx="78" ry="44" transform="rotate(20 110 -12)" fill="url(#k_date)" stroke="#290c04" stroke-width="5"/>
    <ellipse cx="-55" cy="-78" rx="74" ry="42" transform="rotate(-10 -55 -78)" fill="url(#k_date)" stroke="#290c04" stroke-width="5"/>
    <ellipse cx="60" cy="-76" rx="74" ry="42" transform="rotate(14 60 -76)" fill="url(#k_date)" stroke="#290c04" stroke-width="5"/>
    <ellipse cx="0" cy="-125" rx="72" ry="40" fill="url(#k_date)" stroke="#290c04" stroke-width="5"/>
    <ellipse cx="0" cy="-22" rx="82" ry="46" fill="url(#k_date)" stroke="#290c04" stroke-width="5"/>
    <!-- Specular highlights on dates -->
    <ellipse cx="-10" cy="-136" rx="28" ry="8" fill="#fdba74" opacity="0.45"/>
    <ellipse cx="-8" cy="-35" rx="34" ry="9" fill="#fdba74" opacity="0.45"/>
    <!-- Ornate Emerald & Gold Ceramic Bowl -->
    <path d="M -255 15 L 255 15 Q 225 225 0 245 Q -225 225 -255 15 Z" fill="url(#k_dark)" stroke="#064e3b" stroke-width="7"/>
    <rect x="-268" y="0" width="536" height="34" rx="14" fill="url(#k_gold1)" stroke="#713f12" stroke-width="6"/>
    <!-- Gold geometric band on bowl -->
    <path d="M -210 105 Q 0 142 210 105" fill="none" stroke="#fef08a" stroke-width="8" stroke-dasharray="18 14"/>
    <rect x="-118" y="235" width="236" height="34" rx="12" fill="url(#k_gold2)" stroke="#713f12" stroke-width="6"/>
  </g>`;

  // 6: Emerald & Gold Tasbih Prayer Beads Loop
  let beads = '';
  const nBeads = 22;
  for (let i = 0; i < nBeads; i++) {
    const a = -Math.PI / 2 + (i / nBeads) * Math.PI * 2;
    const bx = Math.cos(a) * 195;
    const by = -45 + Math.sin(a) * 215;
    const isGold = i % 7 === 0;
    beads += `    <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${isGold ? 28 : 24}" fill="${isGold ? 'url(#k_gold1)' : 'url(#k_dark)'}" stroke="${isGold ? '#713f12' : '#064e3b'}" stroke-width="5"/>\n`;
    beads += `    <circle cx="${(bx - 7).toFixed(1)}" cy="${(by - 7).toFixed(1)}" r="7" fill="#ffffff" opacity="0.45"/>\n`;
  }
  const e6 = `
  <g id="tasbih_prayer_beads" transform="translate(${GRID[5][0]},${GRID[5][1]})">
    <ellipse cx="0" cy="-45" rx="195" ry="215" fill="none" stroke="#a16207" stroke-width="8"/>
${beads}
    <!-- Imam Bead & Gold Tassel -->
    <rect x="-22" y="162" width="44" height="68" rx="16" fill="url(#k_gold1)" stroke="#713f12" stroke-width="5"/>
    <path d="M -18 230 L 18 230 L 42 335 L -42 335 Z" fill="url(#k_gold2)" stroke="#713f12" stroke-width="5"/>
    <line x1="-16" y1="250" x2="-24" y2="330" stroke="#fef08a" stroke-width="4" opacity="0.7"/>
    <line x1="0" y1="250" x2="0" y2="330" stroke="#fef08a" stroke-width="4" opacity="0.7"/>
    <line x1="16" y1="250" x2="24" y2="330" stroke="#fef08a" stroke-width="4" opacity="0.7"/>
  </g>`;

  return wrapSvg(defs, `${e1}\n${e2}\n${e3}\n${e4}\n${e5}\n${e6}`);
}

// ============================================================================
// S18: Set of 6 Isolated Islamic Mosque Domes & Architectural Silhouettes
// ============================================================================
function buildS18() {
  const defs = `
    <linearGradient id="m_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fde047"/>
      <stop offset="50%" stop-color="#ca8a04"/>
      <stop offset="100%" stop-color="#854d0e"/>
    </linearGradient>
    <linearGradient id="m_em" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#059669"/>
      <stop offset="100%" stop-color="#064e3b"/>
    </linearGradient>
    <linearGradient id="m_navy" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1d4ed8"/>
      <stop offset="100%" stop-color="#172554"/>
    </linearGradient>
    <linearGradient id="m_terra" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ea580c"/>
      <stop offset="100%" stop-color="#7c2d12"/>
    </linearGradient>
    <linearGradient id="m_plum" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#9333ea"/>
      <stop offset="100%" stop-color="#4c1d95"/>
    </linearGradient>
    <linearGradient id="m_teal" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0d9488"/>
      <stop offset="100%" stop-color="#134e4a"/>
    </linearGradient>`;

  // 1: Emerald Grand Mosque with Twin Minarets
  const m1 = `
  <g id="mosque_1_emerald_grand" transform="translate(${GRID[0][0]},${GRID[0][1]})">
    <!-- Twin Minarets -->
    <rect x="-255" y="-175" width="44" height="405" fill="url(#m_em)"/>
    <path d="M -255 -175 Q -233 -255 -233 -255 Q -211 -175 -211 -175 Z" fill="url(#m_gold)"/>
    <rect x="-266" y="-110" width="66" height="16" rx="5" fill="url(#m_gold)"/>
    <rect x="211" y="-175" width="44" height="405" fill="url(#m_em)"/>
    <path d="M 211 -175 Q 233 -255 233 -255 Q 255 -175 255 -175 Z" fill="url(#m_gold)"/>
    <rect x="200" y="-110" width="66" height="16" rx="5" fill="url(#m_gold)"/>
    <!-- Central Onion Dome -->
    <path d="M -165 45 C -175 -75, -55 -135, 0 -195 C 55 -135, 175 -75, 165 45 Z" fill="url(#m_gold)"/>
    <line x1="0" y1="-195" x2="0" y2="-265" stroke="#a16207" stroke-width="8"/>
    <path d="M 16 -295 A 28 28 0 1 0 16 -245 A 22 22 0 1 1 16 -295 Z" fill="url(#m_gold)"/>
    <!-- Facade & Arch Cutout -->
    <rect x="-220" y="45" width="440" height="185" fill="url(#m_em)"/>
    <path d="M -56 230 L -56 135 Q -56 85 0 68 Q 56 85 56 135 L 56 230 Z" fill="#ffffff"/>
    <path d="M -165 230 L -165 155 Q -165 120 -130 108 Q -95 120 -95 155 L -95 230 Z" fill="#ffffff"/>
    <path d="M 95 230 L 95 155 Q 95 120 130 108 Q 165 120 165 155 L 165 230 Z" fill="#ffffff"/>
    <rect x="-280" y="230" width="560" height="24" rx="8" fill="url(#m_gold)"/>
  </g>`;

  // 2: Deep Navy Pointed Moorish Archway Gate
  const m2 = `
  <g id="mosque_2_navy_arch" transform="translate(${GRID[1][0]},${GRID[1][1]})">
    <rect x="-220" y="-235" width="440" height="485" rx="22" fill="url(#m_navy)" stroke="#ca8a04" stroke-width="10"/>
    <path d="M -145 250 L -145 20 Q -145 -115 0 -180 Q 145 -115 145 20 L 145 250 Z" fill="#ffffff" stroke="#ca8a04" stroke-width="10"/>
    <path d="M -112 250 L -112 30 Q -112 -85 0 -142 Q 112 -85 112 30 L 112 250" fill="none" stroke="#eab308" stroke-width="5" stroke-dasharray="12 8"/>
    <polygon points="${starPoints(-168, -182, 24, 10, 8)}" fill="#fde047"/>
    <polygon points="${starPoints(168, -182, 24, 10, 8)}" fill="#fde047"/>
  </g>`;

  // 3: Terracotta & Gold Classic Single Onion Dome
  const m3 = `
  <g id="mosque_3_terracotta_dome" transform="translate(${GRID[2][0]},${GRID[2][1]})">
    <path d="M -215 120 C -245 -35, -75 -135, 0 -225 C 75 -135, 245 -35, 215 120 Z" fill="url(#m_terra)" stroke="#431407" stroke-width="7"/>
    <!-- Decorative Vertical Gold Ribs on Dome -->
    <path d="M -115 120 C -130 -15, -45 -120, 0 -225" fill="none" stroke="#fde047" stroke-width="5" opacity="0.7"/>
    <path d="M 115 120 C 130 -15, 45 -120, 0 -225" fill="none" stroke="#fde047" stroke-width="5" opacity="0.7"/>
    <line x1="0" y1="-225" x2="0" y2="-300" stroke="#ca8a04" stroke-width="10"/>
    <path d="M 20 -335 A 32 32 0 1 0 20 -278 A 25 25 0 1 1 20 -335 Z" fill="url(#m_gold)"/>
    <rect x="-245" y="120" width="490" height="52" rx="10" fill="url(#m_gold)" stroke="#713f12" stroke-width="6"/>
    <rect x="-215" y="172" width="430" height="75" fill="url(#m_terra)" stroke="#431407" stroke-width="6"/>
  </g>`;

  // 4: Minimalist Teal 3-Dome Facade
  const m4 = `
  <g id="mosque_4_teal_facade" transform="translate(${GRID[3][0]},${GRID[3][1]})">
    <path d="M -225 40 A 85 95 0 0 1 -55 40 Z" fill="url(#m_teal)"/>
    <path d="M 55 40 A 85 95 0 0 1 225 40 Z" fill="url(#m_teal)"/>
    <path d="M -125 40 A 125 145 0 0 1 125 40 Z" fill="url(#m_gold)"/>
    <line x1="0" y1="-105" x2="0" y2="-172" stroke="#0f766e" stroke-width="8"/>
    <circle cx="0" cy="-180" r="16" fill="url(#m_gold)"/>
    <rect x="-265" y="40" width="530" height="205" rx="14" fill="url(#m_teal)"/>
    <path d="M -52 245 L -52 135 Q -52 92 0 75 Q 52 92 52 135 L 52 245 Z" fill="#ffffff"/>
    <path d="M -190 245 L -190 158 Q -190 125 -150 112 Q -110 125 -110 158 L -110 245 Z" fill="#ffffff"/>
    <path d="M 110 245 L 110 158 Q 110 125 150 112 Q 190 125 190 158 L 190 245 Z" fill="#ffffff"/>
  </g>`;

  // 5: Royal Plum & Gold Mosque Circular Emblem
  const m5 = `
  <g id="mosque_5_plum_emblem" transform="translate(${GRID[4][0]},${GRID[4][1]})">
    <circle cx="0" cy="0" r="255" fill="url(#m_plum)" stroke="#ca8a04" stroke-width="12"/>
    <circle cx="0" cy="0" r="228" fill="none" stroke="#fde047" stroke-width="4" stroke-dasharray="12 8"/>
    <!-- Crescent at Top -->
    <path d="M 28 -172 A 42 42 0 1 0 28 -102 A 34 34 0 1 1 28 -172 Z" fill="#fde047"/>
    <!-- Gold Mosque Silhouette inside Emblem -->
    <path d="M -115 72 C -122 -15, -40 -58, 0 -98 C 40 -58, 122 -15, 115 72 Z" fill="url(#m_gold)"/>
    <rect x="-155" y="-42" width="28" height="200" fill="url(#m_gold)"/>
    <rect x="127" y="-42" width="28" height="200" fill="url(#m_gold)"/>
    <rect x="-175" y="72" width="350" height="92" rx="12" fill="url(#m_gold)"/>
    <path d="M -42 164 L -42 110 Q -42 84 0 74 Q 42 84 42 110 L 42 164 Z" fill="#4c1d95"/>
  </g>`;

  // 6: Modern Geometric Line-Art Gold Mosque Icon Illustration
  const m6 = `
  <g id="mosque_6_geometric_modern" transform="translate(${GRID[5][0]},${GRID[5][1]})">
    <path d="M -165 65 C -175 -55, -55 -125, 0 -185 C 55 -125, 175 -55, 165 65 Z" fill="none" stroke="#a16207" stroke-width="14" stroke-linejoin="round"/>
    <rect x="-245" y="-110" width="46" height="350" rx="8" fill="none" stroke="#0f172a" stroke-width="12"/>
    <rect x="199" y="-110" width="46" height="350" rx="8" fill="none" stroke="#0f172a" stroke-width="12"/>
    <path d="M -245 -110 L -222 -175 L -199 -110 Z" fill="url(#m_gold)" stroke="#0f172a" stroke-width="8"/>
    <path d="M 199 -110 L 222 -175 L 245 -110 Z" fill="url(#m_gold)" stroke="#0f172a" stroke-width="8"/>
    <rect x="-195" y="65" width="390" height="175" fill="none" stroke="#0f172a" stroke-width="14"/>
    <path d="M -58 240 L -58 145 Q -58 100 0 82 Q 58 100 58 145 L 58 240" fill="url(#m_gold)" stroke="#0f172a" stroke-width="10"/>
    <line x1="0" y1="-185" x2="0" y2="-245" stroke="#a16207" stroke-width="10"/>
    <polygon points="${starPoints(0, -262, 26, 11, 8)}" fill="url(#m_gold)"/>
  </g>`;

  return wrapSvg(defs, `${m1}\n${m2}\n${m3}\n${m4}\n${m5}\n${m6}`);
}

// ============================================================================
// S19: Set of 6 Isolated Sculpted Crescent Moons & Star Ornaments
// ============================================================================
function buildS19() {
  const defs = `
    <linearGradient id="c_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="40%" stop-color="#eab308"/>
      <stop offset="100%" stop-color="#92400e"/>
    </linearGradient>
    <linearGradient id="c_rose" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fecdd3"/>
      <stop offset="45%" stop-color="#e11d48"/>
      <stop offset="100%" stop-color="#881337"/>
    </linearGradient>
    <linearGradient id="c_em" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#34d399"/>
      <stop offset="100%" stop-color="#065f46"/>
    </linearGradient>
    <linearGradient id="c_navy" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3b82f6"/>
      <stop offset="100%" stop-color="#1e3a8a"/>
    </linearGradient>`;

  // 1: Classic Beveled Gold Crescent & 8-Point Star
  const c1 = `
  <g id="crescent_1_classic_gold" transform="translate(${GRID[0][0]},${GRID[0][1]})">
    <path d="M 105 -215 A 235 235 0 1 0 105 215 A 182 182 0 1 1 105 -215 Z" fill="url(#c_gold)" stroke="#78350f" stroke-width="8"/>
    <polygon points="${starPoints(118, 0, 74, 32, 8)}" fill="url(#c_gold)" stroke="#78350f" stroke-width="6"/>
  </g>`;

  // 2: Emerald Geometric Crescent with Hanging Star
  const c2 = `
  <g id="crescent_2_emerald_hanging" transform="translate(${GRID[1][0]},${GRID[1][1]})">
    <path d="M 105 -220 A 240 240 0 1 0 105 220 A 188 188 0 1 1 105 -220 Z" fill="url(#c_em)" stroke="#064e3b" stroke-width="8"/>
    <line x1="92" y1="-208" x2="92" y2="-45" stroke="#ca8a04" stroke-width="8"/>
    <polygon points="${starPoints(92, 15, 68, 28, 8)}" fill="url(#c_gold)" stroke="#78350f" stroke-width="6"/>
  </g>`;

  // 3: Gold Crescent Cradling Mini Lantern
  const c3 = `
  <g id="crescent_3_lantern_charm" transform="translate(${GRID[2][0]},${GRID[2][1]})">
    <path d="M 110 -225 A 245 245 0 1 0 110 225 A 192 192 0 1 1 110 -225 Z" fill="url(#c_gold)" stroke="#78350f" stroke-width="8"/>
    <line x1="90" y1="-210" x2="90" y2="-95" stroke="#78350f" stroke-width="7"/>
    <path d="M 90 -95 Q 138 -62 146 -25 L 34 -25 Q 42 -62 90 -95 Z" fill="#1e3a8a" stroke="#0f172a" stroke-width="5"/>
    <polygon points="44,-25 136,-25 124,85 56,85" fill="#fef08a" stroke="#1e3a8a" stroke-width="6"/>
    <polygon points="48,85 132,85 106,120 74,120" fill="#1e3a8a" stroke="#0f172a" stroke-width="5"/>
  </g>`;

  // 4: Rose-Crimson Double-Rim Crescent with 3 Cascading Stars
  const c4 = `
  <g id="crescent_4_rose_stars" transform="translate(${GRID[3][0]},${GRID[3][1]})">
    <path d="M 105 -220 A 240 240 0 1 0 105 220 A 188 188 0 1 1 105 -220 Z" fill="url(#c_rose)" stroke="#4c0519" stroke-width="8"/>
    <line x1="18" y1="-186" x2="18" y2="-65" stroke="#ca8a04" stroke-width="6"/>
    <polygon points="${starPoints(18, -35, 34, 14, 8)}" fill="url(#c_gold)" stroke="#78350f" stroke-width="4"/>
    <line x1="88" y1="-212" x2="88" y2="25" stroke="#ca8a04" stroke-width="6"/>
    <polygon points="${starPoints(88, 62, 48, 20, 8)}" fill="url(#c_gold)" stroke="#78350f" stroke-width="5"/>
    <polygon points="${starPoints(155, -75, 28, 12, 8)}" fill="url(#c_gold)" stroke="#78350f" stroke-width="4"/>
  </g>`;

  // 5: Deep Navy Crescent Resting on Stylized Clouds
  const c5 = `
  <g id="crescent_5_navy_clouds" transform="translate(${GRID[4][0]},${GRID[4][1]})">
    <path d="M 95 -220 A 225 225 0 1 0 95 190 A 174 174 0 1 1 95 -220 Z" fill="url(#c_navy)" stroke="#172554" stroke-width="8"/>
    <polygon points="${starPoints(110, -45, 52, 22, 8)}" fill="url(#c_gold)" stroke="#78350f" stroke-width="5"/>
    <!-- Stylized Gold-Trimmed Cloud -->
    <path d="M -225 185 L 225 185 A 55 55 0 0 0 215 78 A 82 82 0 0 0 78 32 A 95 95 0 0 0 -92 48 A 65 65 0 0 0 -225 185 Z" fill="#e0f2fe" stroke="#1e3a8a" stroke-width="8" stroke-linejoin="round"/>
  </g>`;

  // 6: Mandala-Backed Golden Crescent Medallion
  const c6 = `
  <g id="crescent_6_mandala_badge" transform="translate(${GRID[5][0]},${GRID[5][1]})">
    <polygon points="${starPoints(0, 0, 265, 215, 16)}" fill="#064e3b" stroke="#ca8a04" stroke-width="8"/>
    <circle cx="0" cy="0" r="198" fill="#065f46" stroke="#fde047" stroke-width="6"/>
    <path d="M 70 -145 A 155 155 0 1 0 70 145 A 122 122 0 1 1 70 -145 Z" fill="url(#c_gold)" stroke="#fef08a" stroke-width="4"/>
    <polygon points="${starPoints(78, 0, 44, 18, 8)}" fill="#fef08a"/>
  </g>`;

  return wrapSvg(defs, `${c1}\n${c2}\n${c3}\n${c4}\n${c5}\n${c6}`);
}

// ============================================================================
// S20: Set of 6 Isolated Islamic Ornamental Frames & Badges (Copy-Space Ready)
// ============================================================================
function buildS20() {
  const defs = `
    <linearGradient id="f_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="40%" stop-color="#eab308"/>
      <stop offset="100%" stop-color="#92400e"/>
    </linearGradient>
    <linearGradient id="f_em" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#059669"/>
      <stop offset="100%" stop-color="#064e3b"/>
    </linearGradient>
    <linearGradient id="f_navy" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e40af"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="f_burg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#9f1239"/>
      <stop offset="100%" stop-color="#4c0519"/>
    </linearGradient>`;

  // 1: Octagonal 8-Point Khatam Star Badge (Emerald & Gold)
  const f1 = `
  <g id="frame_1_khatam_emerald" transform="translate(${GRID[0][0]},${GRID[0][1]})">
    <polygon points="${starPoints(0, 0, 295, 225, 8)}" fill="url(#f_em)" stroke="url(#f_gold)" stroke-width="12"/>
    <polygon points="${starPoints(0, 0, 260, 198, 8)}" fill="none" stroke="#fef08a" stroke-width="5"/>
    <circle cx="0" cy="0" r="168" fill="#ffffff" stroke="url(#f_gold)" stroke-width="8"/>
  </g>`;

  // 2: Pointed Moorish Arch Vertical Label Frame (Navy & Gold)
  const f2 = `
  <g id="frame_2_moorish_arch_label" transform="translate(${GRID[1][0]},${GRID[1][1]})">
    <path d="M -235 280 L -235 -30 Q -235 -195 0 -295 Q 235 -195 235 -30 L 235 280 Z" fill="url(#f_navy)" stroke="url(#f_gold)" stroke-width="12"/>
    <path d="M -198 245 L -198 -22 Q -198 -162 0 -248 Q 198 -162 198 -22 L 198 245 Z" fill="#ffffff" stroke="url(#f_gold)" stroke-width="7"/>
    <polygon points="${starPoints(0, -295, 32, 14, 8)}" fill="url(#f_gold)"/>
  </g>`;

  // 3: Royal Scalloped 16-Point Seal Badge (Burgundy & Gold)
  const f3 = `
  <g id="frame_3_burgundy_seal" transform="translate(${GRID[2][0]},${GRID[2][1]})">
    <polygon points="${starPoints(0, 0, 290, 245, 16)}" fill="url(#f_burg)" stroke="url(#f_gold)" stroke-width="10"/>
    <circle cx="0" cy="0" r="218" fill="none" stroke="#fef08a" stroke-width="5" stroke-dasharray="14 10"/>
    <circle cx="0" cy="0" r="192" fill="#fffdf7" stroke="url(#f_gold)" stroke-width="8"/>
  </g>`;

  // 4: Horizontal Arabesque Promo Ribbon Frame (Gold & Dark Teal)
  const f4 = `
  <g id="frame_4_arabesque_banner" transform="translate(${GRID[3][0]},${GRID[3][1]})">
    <path d="M -310 0 L -245 -150 L 245 -150 L 310 0 L 245 150 L -245 150 Z" fill="#0f766e" stroke="url(#f_gold)" stroke-width="12" stroke-linejoin="round"/>
    <path d="M -272 0 L -218 -118 L 218 -118 L 272 0 L 218 118 L -218 118 Z" fill="#ffffff" stroke="url(#f_gold)" stroke-width="7" stroke-linejoin="round"/>
    <polygon points="${starPoints(-310, 0, 28, 12, 8)}" fill="url(#f_gold)"/>
    <polygon points="${starPoints(310, 0, 28, 12, 8)}" fill="url(#f_gold)"/>
  </g>`;

  // 5: Circular Geometric Lace Wreath Frame (Bronze & Gold)
  const f5 = `
  <g id="frame_5_circular_lace" transform="translate(${GRID[4][0]},${GRID[4][1]})">
    <circle cx="0" cy="0" r="275" fill="none" stroke="#92400e" stroke-width="14"/>
    <polygon points="${starPoints(0, 0, 275, 222, 12)}" fill="none" stroke="url(#f_gold)" stroke-width="8"/>
    <circle cx="0" cy="0" r="215" fill="#fffbeb" stroke="#92400e" stroke-width="8"/>
    <circle cx="0" cy="0" r="194" fill="none" stroke="url(#f_gold)" stroke-width="4" stroke-dasharray="10 8"/>
  </g>`;

  // 6: Luxury Diamond-Cornered Square Sticker Frame (Charcoal & Gold)
  const f6 = `
  <g id="frame_6_luxury_square" transform="translate(${GRID[5][0]},${GRID[5][1]})">
    <rect x="-245" y="-245" width="490" height="490" rx="28" fill="#1e293b" stroke="url(#f_gold)" stroke-width="12"/>
    <rect x="-210" y="-210" width="420" height="420" rx="18" fill="#ffffff" stroke="url(#f_gold)" stroke-width="7"/>
    <polygon points="${starPoints(-245, -245, 34, 15, 8)}" fill="url(#f_gold)"/>
    <polygon points="${starPoints(245, -245, 34, 15, 8)}" fill="url(#f_gold)"/>
    <polygon points="${starPoints(-245, 245, 34, 15, 8)}" fill="url(#f_gold)"/>
    <polygon points="${starPoints(245, 245, 34, 15, 8)}" fill="url(#f_gold)"/>
  </g>`;

  return wrapSvg(defs, `${f1}\n${f2}\n${f3}\n${f4}\n${f5}\n${f6}`);
}

const ASSETS = [
  { id: 'S16', file: 'S16_ramadan_fanoos_lanterns_isolated_set_vector.svg', build: buildS16 },
  { id: 'S17', file: 'S17_eid_ketupat_lebaran_festive_elements_set_vector.svg', build: buildS17 },
  { id: 'S18', file: 'S18_islamic_mosque_domes_arches_isolated_set_vector.svg', build: buildS18 },
  { id: 'S19', file: 'S19_ramadan_crescent_moons_stars_ornaments_set_vector.svg', build: buildS19 },
  { id: 'S20', file: 'S20_islamic_ornamental_frames_badges_isolated_set_vector.svg', build: buildS20 },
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
      // Render on crisp white preview backdrop (matching Adobe Stock's white thumbnail display for transparent SVGs)
      await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;overflow:hidden;background:#ffffff;"><div style="width:1500px;height:1000px;">${svgContent.replace(`width="${W}" height="${H}"`, 'width="1500" height="1000"')}</div></body></html>`, { waitUntil: 'load' });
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
