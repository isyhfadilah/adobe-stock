import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_24');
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

function star4Path(cx, cy, r) {
  const ir = r * 0.28;
  return `M ${cx} ${(cy - r).toFixed(1)} Q ${(cx + ir * 0.3).toFixed(1)} ${(cy - ir * 0.3).toFixed(1)} ${(cx + r).toFixed(1)} ${cy} Q ${(cx + ir * 0.3).toFixed(1)} ${(cy + ir * 0.3).toFixed(1)} ${cx} ${(cy + r).toFixed(1)} Q ${(cx - ir * 0.3).toFixed(1)} ${(cy + ir * 0.3).toFixed(1)} ${(cx - r).toFixed(1)} ${cy} Q ${(cx - ir * 0.3).toFixed(1)} ${(cy - ir * 0.3).toFixed(1)} ${cx} ${(cy - r).toFixed(1)} Z`;
}

function regularPolygonPath(cx, cy, r, sides, rotDeg = -90) {
  const pts = [];
  for (let i = 0; i < sides; i++) {
    const a = (rotDeg + (360 / sides) * i) * Math.PI / 180;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + ' Z';
}

function scallopSealPath(cx, cy, rOuter, rInner, lobes = 16) {
  const pts = [];
  const total = lobes * 2;
  for (let i = 0; i < total; i++) {
    const a = (-90 + (360 / total) * i) * Math.PI / 180;
    const r = i % 2 === 0 ? rOuter : rInner;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  let d = '';
  for (let i = 0; i < total; i++) {
    const prev = pts[(i - 1 + total) % total];
    const curr = pts[i];
    const next = pts[(i + 1) % total];
    const mx1 = (prev[0] + curr[0]) / 2;
    const my1 = (prev[1] + curr[1]) / 2;
    const mx2 = (curr[0] + next[0]) / 2;
    const my2 = (curr[1] + next[1]) / 2;
    if (i === 0) d += `M ${mx1.toFixed(1)} ${my1.toFixed(1)} `;
    d += `Q ${curr[0].toFixed(1)} ${curr[1].toFixed(1)} ${mx2.toFixed(1)} ${my2.toFixed(1)} `;
  }
  return d + 'Z';
}

function starburstPath(cx, cy, rOuter, rInner, points = 12) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const a = (-90 + (180 / points) * i) * Math.PI / 180;
    const r = i % 2 === 0 ? rOuter : rInner;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + ' Z';
}

// ============================================================================
// S116: SET OF 6 MINIMALIST GEOMETRIC BADGES & BRAND SEALS (3x2 PACK)
// ============================================================================
function buildS116() {
  const ink = '#1B2533';
  const defs = `
    <linearGradient id="terraGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#DF7A57"/>
      <stop offset="100%" stop-color="#B85334"/>
    </linearGradient>
    <linearGradient id="navyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2D4363"/>
      <stop offset="100%" stop-color="#18263D"/>
    </linearGradient>
    <linearGradient id="sageGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4A8A70"/>
      <stop offset="100%" stop-color="#285946"/>
    </linearGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7DC88"/>
      <stop offset="55%" stop-color="#DFA83C"/>
      <stop offset="100%" stop-color="#B57E1C"/>
    </linearGradient>
    <linearGradient id="creamGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="100%" stop-color="#F1E5D3"/>
    </linearGradient>
    <linearGradient id="indigoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4C588C"/>
      <stop offset="100%" stop-color="#2B335C"/>
    </linearGradient>`;

  // 1. Scalloped Stamp Seal (620, 540)
  const b1 = `<g id="badge_1_scalloped_seal" transform="translate(620, 540)">
    <path d="${scallopSealPath(0, 0, 232, 202, 16)}" fill="url(#terraGrad)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <circle cx="0" cy="0" r="172" fill="url(#creamGrad)" stroke="${ink}" stroke-width="6.5"/>
    <circle cx="0" cy="0" r="144" fill="none" stroke="#B85334" stroke-width="4" stroke-dasharray="10 10"/>
    <path d="${star4Path(0, -96, 18)}" fill="#B85334" stroke="${ink}" stroke-width="3"/>
    <path d="${star4Path(0, 96, 18)}" fill="#B85334" stroke="${ink}" stroke-width="3"/>
    <line x1="-88" y1="0" x2="88" y2="0" stroke="${ink}" stroke-width="4.5" stroke-linecap="round" opacity="0.22"/>
  </g>`;

  // 2. Classic Double-Ring Emblem (1500, 540)
  const b2 = `<g id="badge_2_double_ring_emblem" transform="translate(1500, 540)">
    <circle cx="0" cy="0" r="222" fill="url(#navyGrad)" stroke="${ink}" stroke-width="10"/>
    <circle cx="0" cy="0" r="192" fill="none" stroke="url(#goldGrad)" stroke-width="7"/>
    <circle cx="0" cy="0" r="154" fill="url(#creamGrad)" stroke="${ink}" stroke-width="6.5"/>
    <circle cx="-173" cy="0" r="10" fill="url(#goldGrad)" stroke="${ink}" stroke-width="3.5"/>
    <circle cx="173" cy="0" r="10" fill="url(#goldGrad)" stroke="${ink}" stroke-width="3.5"/>
    <circle cx="0" cy="-173" r="10" fill="url(#goldGrad)" stroke="${ink}" stroke-width="3.5"/>
    <circle cx="0" cy="173" r="10" fill="url(#goldGrad)" stroke="${ink}" stroke-width="3.5"/>
    <rect x="-112" y="-36" width="224" height="72" rx="14" fill="url(#navyGrad)" stroke="${ink}" stroke-width="6"/>
  </g>`;

  // 3. Geometric Hexagonal Crest (2380, 540)
  const b3 = `<g id="badge_3_hexagonal_crest" transform="translate(2380, 540)">
    <path d="${regularPolygonPath(0, 0, 234, 6, -90)}" fill="url(#sageGrad)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="${regularPolygonPath(0, 0, 194, 6, -90)}" fill="url(#creamGrad)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
    <path d="${regularPolygonPath(0, 0, 166, 6, -90)}" fill="none" stroke="#285946" stroke-width="4" stroke-linejoin="round"/>
    <path d="${star4Path(0, -112, 20)}" fill="url(#goldGrad)" stroke="${ink}" stroke-width="3.5"/>
    <path d="${star4Path(0, 112, 20)}" fill="url(#goldGrad)" stroke="${ink}" stroke-width="3.5"/>
    <line x1="-105" y1="-26" x2="105" y2="-26" stroke="#285946" stroke-width="5" stroke-linecap="round"/>
    <line x1="-105" y1="26" x2="105" y2="26" stroke="#285946" stroke-width="5" stroke-linecap="round"/>
  </g>`;

  // 4. Rounded Arch Pill Label Badge (620, 1460)
  const b4 = `<g id="badge_4_arch_pill_label" transform="translate(620, 1460)">
    <path d="M -178 205 L -178 -42 C -178 -155, -98 -228, 0 -228 C 98 -228, 178 -155, 178 -42 L 178 205 Z" fill="url(#creamGrad)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M -148 175 L -148 -38 C -148 -132, -82 -196, 0 -196 C 82 -196, 148 -132, 148 -38 L 148 175 Z" fill="none" stroke="url(#goldGrad)" stroke-width="7" stroke-linejoin="round"/>
    <path d="M -148 112 L 148 112" stroke="${ink}" stroke-width="5.5"/>
    <circle cx="0" cy="-126" r="24" fill="url(#goldGrad)" stroke="${ink}" stroke-width="5.5"/>
    <circle cx="-112" cy="144" r="7" fill="${ink}"/>
    <circle cx="112" cy="144" r="7" fill="${ink}"/>
  </g>`;

  // 5. Starburst Promo Sticker Seal (1500, 1460)
  const b5 = `<g id="badge_5_starburst_sticker" transform="translate(1500, 1460)">
    <path d="${starburstPath(0, 0, 236, 186, 14)}" fill="url(#goldGrad)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <circle cx="0" cy="0" r="154" fill="url(#creamGrad)" stroke="${ink}" stroke-width="6.5"/>
    <circle cx="0" cy="0" r="130" fill="none" stroke="#B57E1C" stroke-width="4" stroke-dasharray="10 10"/>
    <circle cx="0" cy="-84" r="9" fill="#B57E1C"/>
    <circle cx="0" cy="84" r="9" fill="#B57E1C"/>
  </g>`;

  // 6. Minimalist Heritage Shield Crest (2380, 1460)
  const b6 = `<g id="badge_6_heritage_shield" transform="translate(2380, 1460)">
    <path d="M -182 -208 L 182 -208 L 182 -16 C 182 114, 96 196, 0 232 C -96 196, -182 114, -182 -16 Z" fill="url(#indigoGrad)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M -148 -174 L 148 -174 L 148 -18 C 148 92, 78 162, 0 194 C -78 162, -148 92, -148 -18 Z" fill="url(#creamGrad)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
    <path d="M -148 -98 L 148 -98" stroke="#384472" stroke-width="6"/>
    <path d="${star4Path(0, -136, 20)}" fill="url(#goldGrad)" stroke="${ink}" stroke-width="3.5"/>
    <circle cx="0" cy="134" r="10" fill="url(#goldGrad)" stroke="${ink}" stroke-width="3.5"/>
  </g>`;

  return wrapSvg(defs, `<g id="minimalist_geometric_badges_seals_set">${b1}${b2}${b3}${b4}${b5}${b6}</g>`);
}

// ============================================================================
// S117: SET OF 6 MODERN EDITORIAL ARROWS & INFOGRAPHIC POINTERS (3x2 PACK)
// ============================================================================
function buildS117() {
  const ink = '#192432';
  const defs = `
    <linearGradient id="blueArr" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4A89DC"/>
      <stop offset="100%" stop-color="#2255A4"/>
    </linearGradient>
    <linearGradient id="tealArr" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3FB89B"/>
      <stop offset="100%" stop-color="#1E7B66"/>
    </linearGradient>
    <linearGradient id="coralArr" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F27666"/>
      <stop offset="100%" stop-color="#C44234"/>
    </linearGradient>
    <linearGradient id="goldArr" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F9D976"/>
      <stop offset="100%" stop-color="#D49524"/>
    </linearGradient>
    <linearGradient id="navyArr" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3C547A"/>
      <stop offset="100%" stop-color="#1B2B44"/>
    </linearGradient>
    <linearGradient id="terraArr" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#E08156"/>
      <stop offset="100%" stop-color="#AE4E27"/>
    </linearGradient>`;

  // 1. Sweeping Curved Arc Arrow (620, 540)
  const a1 = `<g id="arrow_1_curved_arc" transform="translate(620, 540)">
    <path d="M -215 112 C -172 -96, -8 -154, 118 -64 L 154 -116 L 222 46 L 46 38 L 82 -14 C -8 -74, -122 -32, -162 126 Z" fill="url(#blueArr)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M -165 56 C -115 -58, -10 -94, 88 -40" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" opacity="0.45"/>
  </g>`;

  // 2. Bold Geometric Pill-Tail Arrow (1500, 540)
  const a2 = `<g id="arrow_2_geometric_pill" transform="translate(1500, 540)">
    <path d="M -226 -46 L 42 -46 L 42 -136 L 234 0 L 42 136 L 42 46 L -226 46 C -252 46, -252 -46, -226 -46 Z" fill="url(#tealArr)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <line x1="-196" y1="-16" x2="26" y2="-16" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" opacity="0.42"/>
  </g>`;

  // 3. Looped Editorial Callout Arrow (2380, 540)
  const a3 = `<g id="arrow_3_looped_callout" transform="translate(2380, 540)">
    <path d="M -214 114 C -112 138, 12 88, 22 -24 C 30 -114, -68 -134, -92 -66 C -114 -4, -34 52, 86 22 L 172 -4" fill="none" stroke="${ink}" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M -214 114 C -112 138, 12 88, 22 -24 C 30 -114, -68 -134, -92 -66 C -114 -4, -34 52, 86 22 L 172 -4" fill="none" stroke="url(#coralArr)" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 102 -84 L 228 -18 L 138 92 Z" fill="url(#coralArr)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
  </g>`;

  // 4. Split-Tail Retro Chevron Arrow (620, 1460)
  const a4 = `<g id="arrow_4_chevron_ribbon" transform="translate(620, 1460)">
    <path d="M -236 -74 L 68 -74 L 68 -142 L 242 0 L 68 142 L 68 74 L -236 74 L -162 0 Z" fill="url(#goldArr)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M -146 -38 L 96 -38 L 168 0" fill="none" stroke="#FFF9DE" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="0.65"/>
  </g>`;

  // 5. Circular Cycle Double-Arrow (1500, 1460)
  const a5 = `<g id="arrow_5_cycle_arrows" transform="translate(1500, 1460)">
    <!-- Top Arc Arrow -->
    <path d="M -166 -26 A 170 170 0 0 1 132 -106 L 166 -140 L 182 -16 L 56 -32 L 90 -66 A 116 116 0 0 0 -112 -26 Z" fill="url(#navyArr)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
    <!-- Bottom Arc Arrow -->
    <path d="M 166 26 A 170 170 0 0 1 -132 106 L -166 140 L -182 16 L -56 32 L -90 66 A 116 116 0 0 0 112 26 Z" fill="url(#tealArr)" stroke="${ink}" stroke-width="9.5" stroke-linejoin="round"/>
  </g>`;

  // 6. Stepped Ascending Growth Arrow (2380, 1460)
  const a6 = `<g id="arrow_6_ascending_growth" transform="translate(2380, 1460)">
    <path d="M -226 146 L -74 -6 L 26 74 L 122 -56 L 74 -92 L 222 -148 L 204 8 L 158 -28 L 42 134 C 28 152, 2 154, -14 140 L -74 88 L -182 190 Z" fill="url(#terraArr)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
  </g>`;

  return wrapSvg(defs, `<g id="modern_ui_arrows_pointers_set">${a1}${a2}${a3}${a4}${a5}${a6}</g>`);
}

// ============================================================================
// S118: SET OF 6 MINIMALIST SPEECH BUBBLES & CALLOUT BOXES (3x2 PACK)
// ============================================================================
function buildS118() {
  const ink = '#1F2633';
  const defs = `
    <linearGradient id="creamCard" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#F5ECDF"/>
    </linearGradient>
    <linearGradient id="mintBubble" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#E2F5EE"/>
      <stop offset="100%" stop-color="#B8E4D5"/>
    </linearGradient>
    <linearGradient id="blushCloud" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF7F4"/>
      <stop offset="100%" stop-color="#F7DFD8"/>
    </linearGradient>
    <linearGradient id="amberCallout" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FDE8A6"/>
      <stop offset="100%" stop-color="#F2C65A"/>
    </linearGradient>
    <linearGradient id="sageBubble" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4A8A70"/>
      <stop offset="100%" stop-color="#295B47"/>
    </linearGradient>
    <linearGradient id="sandNote" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="100%" stop-color="#EFE2CE"/>
    </linearGradient>`;

  // 1. Rounded Quote Bubble with Crisp Offset Shadow (620, 540)
  const c1 = `<g id="callout_1_quote_bubble" transform="translate(620, 540)">
    <path d="M -212 -148 L 228 -148 C 254 -148, 268 -134, 268 -108 L 268 78 C 268 104, 254 118, 228 118 L -64 118 L -142 192 L -132 118 L -212 118 C -238 118, -252 104, -252 78 L -252 -108 C -252 -134, -238 -148, -212 -148 Z" fill="#2A3E59" transform="translate(18, 18)"/>
    <path d="M -212 -148 L 228 -148 C 254 -148, 268 -134, 268 -108 L 268 78 C 268 104, 254 118, 228 118 L -64 118 L -142 192 L -132 118 L -212 118 C -238 118, -252 104, -252 78 L -252 -108 C -252 -134, -238 -148, -212 -148 Z" fill="url(#creamCard)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <line x1="-172" y1="-48" x2="188" y2="-48" stroke="#C8B69E" stroke-width="12" stroke-linecap="round"/>
    <line x1="-172" y1="12" x2="112" y2="12" stroke="#C8B69E" stroke-width="12" stroke-linecap="round"/>
  </g>`;

  // 2. Pill Chat Bubble with Typing Dots (1500, 540)
  const c2 = `<g id="callout_2_pill_chat" transform="translate(1500, 540)">
    <path d="M -138 -148 L 138 -148 C 222 -148, 266 -90, 266 -12 C 266 66, 222 124, 138 124 L 84 124 L 152 196 L 16 124 L -138 124 C -222 124, -266 66, -266 -12 C -266 -90, -222 -148, -138 -148 Z" fill="url(#mintBubble)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <circle cx="-86" cy="-12" r="22" fill="#236E5A" stroke="${ink}" stroke-width="6"/>
    <circle cx="0" cy="-12" r="22" fill="#236E5A" stroke="${ink}" stroke-width="6"/>
    <circle cx="86" cy="-12" r="22" fill="#236E5A" stroke="${ink}" stroke-width="6"/>
  </g>`;

  // 3. Soft Cloud Thought Bubble (2380, 540)
  const c3 = `<g id="callout_3_thought_cloud" transform="translate(2380, 540)">
    <path d="M -154 78 C -226 78, -266 28, -252 -32 C -242 -78, -198 -106, -152 -102 C -132 -164, -64 -196, 8 -182 C 62 -172, 102 -136, 114 -92 C 176 -108, 246 -68, 254 -4 C 262 56, 212 96, 148 90 C 118 122, 62 128, 16 108 C -26 128, -88 122, -124 88 C -134 82, -144 78, -154 78 Z" fill="url(#blushCloud)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <circle cx="-116" cy="156" r="26" fill="url(#blushCloud)" stroke="${ink}" stroke-width="9"/>
    <circle cx="-164" cy="204" r="15" fill="url(#blushCloud)" stroke="${ink}" stroke-width="8"/>
  </g>`;

  // 4. Angled Editorial Banner Callout (620, 1460)
  const c4 = `<g id="callout_4_angled_banner" transform="translate(620, 1460)">
    <path d="M -242 -108 L 254 -146 L 222 104 L -48 124 L -138 192 L -126 128 L -212 134 Z" fill="url(#amberCallout)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M -204 -80 L 220 -112" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" opacity="0.6"/>
    <path d="${star4Path(166, -66, 26)}" fill="#FFFFFF" stroke="${ink}" stroke-width="4.5"/>
  </g>`;

  // 5. Stacked Conversation Bubbles (1500, 1460)
  const c5 = `<g id="callout_5_stacked_chat" transform="translate(1500, 1460)">
    <!-- Back Right Bubble -->
    <path d="M -68 -166 L 218 -166 C 244 -166, 262 -148, 262 -122 L 262 8 C 262 34, 244 52, 218 52 L 162 52 L 204 114 L 106 52 L -68 52 C -94 52, -112 34, -112 8 L -112 -122 C -112 -148, -94 -166, -68 -166 Z" fill="url(#sageBubble)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <!-- Front Left Bubble -->
    <path d="M -218 -56 L 68 -56 C 94 -56, 112 -38, 112 -12 L 112 102 C 112 128, 94 146, 68 146 L -106 146 L -198 206 L -160 146 L -218 146 C -244 146, -262 128, -262 102 L -262 -12 C -262 -38, -244 -56, -218 -56 Z" fill="url(#creamCard)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <line x1="-194" y1="24" x2="44" y2="24" stroke="#B6A894" stroke-width="11" stroke-linecap="round"/>
    <line x1="-194" y1="74" x2="-28" y2="74" stroke="#B6A894" stroke-width="11" stroke-linecap="round"/>
  </g>`;

  // 6. Folded-Corner Minimalist Note Card (2380, 1460)
  const c6 = `<g id="callout_6_folded_note" transform="translate(2380, 1460)">
    <path d="M -226 -156 L 226 -156 L 226 68 L 122 172 L -226 172 Z" fill="url(#sandNote)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M 122 172 L 122 68 L 226 68 Z" fill="#D86F4B" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <rect x="-226" y="-156" width="452" height="54" fill="#2A3E59" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <circle cx="-184" cy="-129" r="10" fill="#F2C65A"/>
    <circle cx="-146" cy="-129" r="10" fill="#DF7A57"/>
    <circle cx="-108" cy="-129" r="10" fill="#5CB896"/>
    <line x1="-168" y1="-26" x2="156" y2="-26" stroke="#C2B098" stroke-width="11" stroke-linecap="round"/>
    <line x1="-168" y1="32" x2="86" y2="32" stroke="#C2B098" stroke-width="11" stroke-linecap="round"/>
    <line x1="-168" y1="90" x2="34" y2="90" stroke="#C2B098" stroke-width="11" stroke-linecap="round"/>
  </g>`;

  return wrapSvg(defs, `<g id="minimalist_speech_bubbles_callout_set">${c1}${c2}${c3}${c4}${c5}${c6}</g>`);
}

// ============================================================================
// S119: SET OF 6 BAUHAUS ABSTRACT GEOMETRIC COMPOSITIONS (3x2 PACK)
// ============================================================================
function buildS119() {
  const ink = '#1A212D';
  const defs = `
    <linearGradient id="bhTerra" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#E26D52"/>
      <stop offset="100%" stop-color="#BC482E"/>
    </linearGradient>
    <linearGradient id="bhMustard" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7D368"/>
      <stop offset="100%" stop-color="#D49B26"/>
    </linearGradient>
    <linearGradient id="bhNavy" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2D4A78"/>
      <stop offset="100%" stop-color="#172A48"/>
    </linearGradient>
    <linearGradient id="bhSage" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4D9478"/>
      <stop offset="100%" stop-color="#275E48"/>
    </linearGradient>
    <linearGradient id="bhCream" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="100%" stop-color="#EFE1CC"/>
    </linearGradient>
    <linearGradient id="bhCrimson" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#D43B4E"/>
      <stop offset="100%" stop-color="#9A1D2E"/>
    </linearGradient>`;

  // 1. Overlapping Sun & Semicircle Arch (620, 540)
  const g1 = `<g id="bauhaus_1_sun_arch" transform="translate(620, 540)">
    <path d="M -204 192 L -204 -24 A 204 204 0 0 1 204 -24 L 204 192 Z" fill="url(#bhCream)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M -126 192 L -126 14 A 126 126 0 0 1 126 14 L 126 192 Z" fill="url(#bhNavy)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <circle cx="0" cy="-64" r="78" fill="url(#bhTerra)" stroke="${ink}" stroke-width="9"/>
    <circle cx="0" cy="112" r="46" fill="url(#bhMustard)" stroke="${ink}" stroke-width="8"/>
  </g>`;

  // 2. Quarter-Circle Bauhaus Quartet (1500, 540)
  const g2 = `<g id="bauhaus_2_quarter_quartet" transform="translate(1500, 540)">
    <path d="M 0 0 L -204 0 A 204 204 0 0 1 0 -204 Z" fill="url(#bhNavy)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M 0 0 L 0 -204 A 204 204 0 0 1 204 0 Z" fill="url(#bhMustard)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M 0 0 L 204 0 A 204 204 0 0 1 0 204 Z" fill="url(#bhCream)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M 0 0 L 0 204 A 204 204 0 0 1 -204 0 Z" fill="url(#bhTerra)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <circle cx="0" cy="0" r="68" fill="url(#bhCream)" stroke="${ink}" stroke-width="9"/>
    <circle cx="0" cy="0" r="24" fill="${ink}"/>
  </g>`;

  // 3. Concentric Half-Moon & Stripes (2380, 540)
  const g3 = `<g id="bauhaus_3_concentric_moon" transform="translate(2380, 540)">
    <path d="M -212 146 A 212 212 0 0 1 212 146 Z" fill="url(#bhSage)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M -146 146 A 146 146 0 0 1 146 146 Z" fill="url(#bhCream)" stroke="${ink}" stroke-width="8.5" stroke-linejoin="round"/>
    <path d="M -82 146 A 82 82 0 0 1 82 146 Z" fill="url(#bhMustard)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
    <circle cx="0" cy="-142" r="56" fill="url(#bhTerra)" stroke="${ink}" stroke-width="9"/>
    <line x1="-212" y1="194" x2="212" y2="194" stroke="${ink}" stroke-width="12" stroke-linecap="round"/>
  </g>`;

  // 4. Diagonal Triangle & Circle Balance (620, 1460)
  const g4 = `<g id="bauhaus_4_triangle_balance" transform="translate(620, 1460)">
    <rect x="-204" y="-204" width="408" height="408" fill="url(#bhCream)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M -204 204 L 204 -204 L 204 204 Z" fill="url(#bhNavy)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <circle cx="-72" cy="-72" r="88" fill="url(#bhCrimson)" stroke="${ink}" stroke-width="9"/>
    <circle cx="84" cy="84" r="54" fill="url(#bhMustard)" stroke="${ink}" stroke-width="8"/>
  </g>`;

  // 5. Interlocking Capsule & Ring Totem (1500, 1460)
  const g5 = `<g id="bauhaus_5_capsule_totem" transform="translate(1500, 1460)">
    <rect x="-214" y="-86" width="428" height="172" rx="86" fill="url(#bhSage)" stroke="${ink}" stroke-width="10"/>
    <rect x="-86" y="-214" width="172" height="428" rx="86" fill="url(#bhCream)" stroke="${ink}" stroke-width="10"/>
    <circle cx="0" cy="-118" r="44" fill="url(#bhTerra)" stroke="${ink}" stroke-width="8"/>
    <circle cx="0" cy="118" r="44" fill="url(#bhNavy)" stroke="${ink}" stroke-width="8"/>
    <circle cx="0" cy="0" r="34" fill="url(#bhMustard)" stroke="${ink}" stroke-width="8"/>
  </g>`;

  // 6. Geometric Checkered Wave Block (2380, 1460)
  const g6 = `<g id="bauhaus_6_geometric_grid" transform="translate(2380, 1460)">
    <rect x="-204" y="-204" width="204" height="204" fill="url(#bhMustard)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <rect x="0" y="-204" width="204" height="204" fill="url(#bhCream)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <rect x="-204" y="0" width="204" height="204" fill="url(#bhCream)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <rect x="0" y="0" width="204" height="204" fill="url(#bhTerra)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <circle cx="102" cy="-102" r="64" fill="url(#bhNavy)" stroke="${ink}" stroke-width="8"/>
    <path d="M -164 164 L -102 44 L -40 164 Z" fill="url(#bhSage)" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
    <circle cx="-102" cy="-102" r="34" fill="url(#bhCream)" stroke="${ink}" stroke-width="7"/>
    <rect x="64" y="64" width="76" height="76" rx="14" fill="url(#bhMustard)" stroke="${ink}" stroke-width="7"/>
  </g>`;

  return wrapSvg(defs, `<g id="bauhaus_abstract_geometric_shapes_set">${g1}${g2}${g3}${g4}${g5}${g6}</g>`);
}

// ============================================================================
// S120: SET OF 6 MINIMALIST EDITORIAL DIVIDERS, BANNERS & FRAMES (3x2 PACK)
// ============================================================================
function buildS120() {
  const ink = '#1B2533';
  const defs = `
    <linearGradient id="divGold" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#C88E20"/>
      <stop offset="50%" stop-color="#FCE492"/>
      <stop offset="100%" stop-color="#B87F18"/>
    </linearGradient>
    <linearGradient id="divTerra" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#DF7856"/>
      <stop offset="100%" stop-color="#B04B2D"/>
    </linearGradient>
    <linearGradient id="divTerraDark" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#8C361D"/>
      <stop offset="100%" stop-color="#5E200F"/>
    </linearGradient>
    <linearGradient id="divCream" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="100%" stop-color="#F2E4CE"/>
    </linearGradient>
    <linearGradient id="divSage" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4A8A70"/>
      <stop offset="100%" stop-color="#275B46"/>
    </linearGradient>`;

  // 1. Diamond Centerpiece Ornamental Rule (620, 540)
  const d1 = `<g id="divider_1_diamond_rule" transform="translate(620, 540)">
    <line x1="-310" y1="0" x2="-78" y2="0" stroke="${ink}" stroke-width="10" stroke-linecap="round"/>
    <line x1="78" y1="0" x2="310" y2="0" stroke="${ink}" stroke-width="10" stroke-linecap="round"/>
    <line x1="-260" y1="-20" x2="-96" y2="-20" stroke="#D9A436" stroke-width="4.5" stroke-linecap="round"/>
    <line x1="96" y1="-20" x2="260" y2="-20" stroke="#D9A436" stroke-width="4.5" stroke-linecap="round"/>
    <line x1="-260" y1="20" x2="-96" y2="20" stroke="#D9A436" stroke-width="4.5" stroke-linecap="round"/>
    <line x1="96" y1="20" x2="260" y2="20" stroke="#D9A436" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M 0 -58 L 58 0 L 0 58 L -58 0 Z" fill="url(#divGold)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M 0 -24 L 24 0 L 0 24 L -24 0 Z" fill="${ink}"/>
    <circle cx="-310" cy="0" r="12" fill="url(#divGold)" stroke="${ink}" stroke-width="5"/>
    <circle cx="310" cy="0" r="12" fill="url(#divGold)" stroke="${ink}" stroke-width="5"/>
  </g>`;

  // 2. Minimalist Laurel-Leaf Branch Divider (1500, 540)
  const leafPairs = [-190, -125, -60, 60, 125, 190].map((lx) => {
    const dir = lx < 0 ? -1 : 1;
    return `
      <path d="M ${lx} 0 C ${lx + dir * 18} -42, ${lx + dir * 56} -48, ${lx + dir * 64} -14 C ${lx + dir * 44} -2, ${lx + dir * 20} 4, ${lx} 0 Z" fill="url(#divSage)" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M ${lx} 0 C ${lx + dir * 18} 42, ${lx + dir * 56} 48, ${lx + dir * 64} 14 C ${lx + dir * 44} 2, ${lx + dir * 20} -4, ${lx} 0 Z" fill="url(#divSage)" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
    `;
  }).join('');
  const d2 = `<g id="divider_2_laurel_branch" transform="translate(1500, 540)">
    <line x1="-295" y1="0" x2="295" y2="0" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    ${leafPairs}
    <circle cx="0" cy="0" r="30" fill="url(#divGold)" stroke="${ink}" stroke-width="8"/>
    <circle cx="0" cy="0" r="10" fill="${ink}"/>
  </g>`;

  // 3. Art-Deco Stepped Geometric Divider (2380, 540)
  const d3 = `<g id="divider_3_art_deco_rule" transform="translate(2380, 540)">
    <path d="M -310 0 L -162 0 L -126 -38 L 126 -38 L 162 0 L 310 0" fill="none" stroke="${ink}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M -310 0 L -162 0 L -126 38 L 126 38 L 162 0 L 310 0" fill="none" stroke="${ink}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="-112" y="-22" width="224" height="44" rx="8" fill="url(#divCream)" stroke="#D49A2B" stroke-width="6"/>
    <path d="${star4Path(0, 0, 26)}" fill="url(#divGold)" stroke="${ink}" stroke-width="4.5"/>
    <circle cx="-162" cy="0" r="10" fill="url(#divGold)" stroke="${ink}" stroke-width="4.5"/>
    <circle cx="162" cy="0" r="10" fill="url(#divGold)" stroke="${ink}" stroke-width="4.5"/>
  </g>`;

  // 4. Clean Folded Blank Ribbon Banner (620, 1460)
  const d4 = `<g id="divider_4_ribbon_banner" transform="translate(620, 1460)">
    <!-- Back Swallowtails -->
    <path d="M -212 -32 L -322 -32 L -284 26 L -322 84 L -186 84 Z" fill="url(#divTerraDark)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M 212 -32 L 322 -32 L 284 26 L 322 84 L 186 84 Z" fill="url(#divTerraDark)" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <!-- Front Main Banner -->
    <rect x="-232" y="-68" width="464" height="120" rx="16" fill="url(#divTerra)" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <rect x="-208" y="-48" width="416" height="80" rx="8" fill="none" stroke="#FFF2DC" stroke-width="4.5" stroke-dasharray="12 10" opacity="0.82"/>
  </g>`;

  // 5. Minimalist Double-Line Corner Frame Box (1500, 1460)
  const d5 = `<g id="divider_5_minimal_frame" transform="translate(1500, 1460)">
    <rect x="-284" y="-168" width="568" height="336" rx="14" fill="url(#divCream)" stroke="${ink}" stroke-width="10"/>
    <rect x="-252" y="-136" width="504" height="272" rx="6" fill="none" stroke="#D49A2B" stroke-width="6"/>
    <!-- Corner Squares -->
    <rect x="-296" y="-180" width="38" height="38" rx="6" fill="url(#divGold)" stroke="${ink}" stroke-width="7"/>
    <rect x="258" y="-180" width="38" height="38" rx="6" fill="url(#divGold)" stroke="${ink}" stroke-width="7"/>
    <rect x="-296" y="142" width="38" height="38" rx="6" fill="url(#divGold)" stroke="${ink}" stroke-width="7"/>
    <rect x="258" y="142" width="38" height="38" rx="6" fill="url(#divGold)" stroke="${ink}" stroke-width="7"/>
  </g>`;

  // 6. Sweeping Wave & Celestial Stars Divider (2380, 1460)
  const d6 = `<g id="divider_6_wave_stars" transform="translate(2380, 1460)">
    <path d="M -312 0 Q -234 -52 -156 0 T 0 0 T 156 0 T 312 0" fill="none" stroke="${ink}" stroke-width="10" stroke-linecap="round"/>
    <path d="M -276 28 Q -198 -24 -120 28 T 36 28 T 192 28 T 276 0" fill="none" stroke="#D49A2B" stroke-width="5.5" stroke-dasharray="10 12" stroke-linecap="round"/>
    <path d="${star4Path(0, 0, 42)}" fill="url(#divGold)" stroke="${ink}" stroke-width="6"/>
    <path d="${star4Path(-156, 0, 24)}" fill="url(#divTerra)" stroke="${ink}" stroke-width="4.5"/>
    <path d="${star4Path(156, 0, 24)}" fill="url(#divTerra)" stroke="${ink}" stroke-width="4.5"/>
    <circle cx="-312" cy="0" r="11" fill="${ink}"/>
    <circle cx="312" cy="0" r="11" fill="${ink}"/>
  </g>`;

  return wrapSvg(defs, `<g id="minimalist_decorative_dividers_frames_set">${d1}${d2}${d3}${d4}${d5}${d6}</g>`);
}

// ============================================================================
// ASSET REGISTRY & BATCH RUNNER + GATE 1 AUDIT + GATE 2 PUPPETEER PREVIEW
// ============================================================================
const ASSETS = [
  { id: 'S116', filename: 'S116_minimalist_geometric_badges_seals_set_vector.svg', build: buildS116 },
  { id: 'S117', filename: 'S117_modern_ui_arrows_pointers_curved_set_vector.svg', build: buildS117 },
  { id: 'S118', filename: 'S118_minimalist_speech_bubbles_callout_boxes_set_vector.svg', build: buildS118 },
  { id: 'S119', filename: 'S119_bauhaus_abstract_geometric_shapes_set_vector.svg', build: buildS119 },
  { id: 'S120', filename: 'S120_minimalist_decorative_dividers_frames_set_vector.svg', build: buildS120 },
];

const filterArg = process.argv[2]?.toUpperCase();
const skipPreview = process.argv.includes('--no-preview');
const targets = filterArg && !filterArg.startsWith('--')
  ? ASSETS.filter((a) => a.id === filterArg)
  : ASSETS;

if (targets.length === 0) {
  console.error(`No matching asset for filter: ${filterArg}`);
  process.exit(1);
}

const FORBIDDEN_RE = /<(text|tspan|image|filter|script|foreignObject|style)\b/i;
const EXTERNAL_URL_RE = /https?:\/\/(?!www\.w3\.org\/2000\/svg)/i;

for (const asset of targets) {
  const svg = asset.build();
  const outPath = path.join(OUT_DIR, asset.filename);
  fs.writeFileSync(outPath, svg, 'utf8');
  const sizeKB = (Buffer.byteLength(svg, 'utf8') / 1024).toFixed(1);
  const hasHeader = svg.startsWith('<?xml version="1.0" encoding="UTF-8"?>');
  const hasViewBox = svg.includes('viewBox="0 0 3000 2000" width="3000" height="2000"');
  const forbidden = FORBIDDEN_RE.test(svg);
  const extUrl = EXTERNAL_URL_RE.test(svg);
  const hasBgRect = /<rect[^>]*width="3000"[^>]*height="2000"/i.test(svg);

  console.log(`[GATE 1] ${asset.id} (${sizeKB} KB) | XML:${hasHeader} | 6MP:${hasViewBox} | Forbidden:${forbidden} | ExtURL:${extUrl} | Transparent:${!hasBgRect}`);
  if (!hasHeader || !hasViewBox || forbidden || extUrl || hasBgRect) {
    console.error(`GATE 1 FAILED for ${asset.id}`);
    process.exit(1);
  }
}

if (!skipPreview) {
  if (!CHROME_PATH) {
    console.error('Chrome/Edge not found for Puppeteer QC preview.');
    process.exit(1);
  }
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1500, height: 1000, deviceScaleFactor: 1 });
    for (const asset of targets) {
      const svgContent = fs.readFileSync(path.join(OUT_DIR, asset.filename), 'utf8');
      const html = `<!DOCTYPE html><html><head><style>
        html,body{margin:0;padding:0;width:1500px;height:1000px;background:#ffffff;overflow:hidden;display:flex;align-items:center;justify-content:center;}
        svg{width:1500px;height:1000px;display:block;}
      </style></head><body>${svgContent}</body></html>`;
      await page.setContent(html, { waitUntil: 'load' });
      const previewPath = path.join(OUT_DIR, `qc_preview_${asset.id}.png`);
      await page.screenshot({ path: previewPath, type: 'png' });
      console.log(`[GATE 2] Rendered ${previewPath}`);
    }
  } finally {
    await browser.close();
  }
}
