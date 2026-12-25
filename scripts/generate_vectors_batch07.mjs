import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_07');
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

function starPoints(cx, cy, rOuter, rInner, spikes = 5, rotDeg = -90) {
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

function sparklePath(cx, cy, rx, ry) {
  return `M ${cx} ${(cy - ry).toFixed(1)} Q ${cx} ${cy} ${(cx + rx).toFixed(1)} ${cy} Q ${cx} ${cy} ${cx} ${(cy + ry).toFixed(1)} Q ${cx} ${cy} ${(cx - rx).toFixed(1)} ${cy} Q ${cx} ${cy} ${cx} ${(cy - ry).toFixed(1)} Z`;
}

// ============================================================================
// S31: Single Hero — Cute Kawaii Cat Wearing Party Hat Holding Sparkler & Flute
// ============================================================================
function buildS31() {
  const defs = `
    <linearGradient id="s31_fur" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fdba74"/>
      <stop offset="55%" stop-color="#fb923c"/>
      <stop offset="100%" stop-color="#ea580c"/>
    </linearGradient>
    <linearGradient id="s31_cream" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fffbeb"/>
      <stop offset="100%" stop-color="#fde68a"/>
    </linearGradient>
    <linearGradient id="s31_hat" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2dd4bf"/>
      <stop offset="55%" stop-color="#0d9488"/>
      <stop offset="100%" stop-color="#115e59"/>
    </linearGradient>
    <linearGradient id="s31_pink" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f472b6"/>
      <stop offset="100%" stop-color="#db2777"/>
    </linearGradient>
    <linearGradient id="s31_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="50%" stop-color="#facc15"/>
      <stop offset="100%" stop-color="#ca8a04"/>
    </linearGradient>`;

  // Sparkler rays around (2090, 740)
  let sparkler = '';
  for (let i = 0; i < 14; i++) {
    const a = (i * (360 / 14) * Math.PI) / 180;
    const r1 = 36;
    const r2 = i % 2 === 0 ? 185 : 125;
    const x1 = (2090 + Math.cos(a) * r1).toFixed(1);
    const y1 = (740 + Math.sin(a) * r1).toFixed(1);
    const x2 = (2090 + Math.cos(a) * r2).toFixed(1);
    const y2 = (740 + Math.sin(a) * r2).toFixed(1);
    sparkler += `      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${i % 2 === 0 ? '#f59e0b' : '#f43f5e'}" stroke-width="${i % 2 === 0 ? 10 : 7}" stroke-linecap="round"/>\n`;
    if (i % 2 === 0) {
      const dx = (2090 + Math.cos(a) * (r2 + 22)).toFixed(1);
      const dy = (740 + Math.sin(a) * (r2 + 22)).toFixed(1);
      sparkler += `      <circle cx="${dx}" cy="${dy}" r="11" fill="#fde047" stroke="#92400e" stroke-width="3.5"/>\n`;
    }
  }

  const body = `
  <g id="hero_kawaii_party_cat">
    <!-- Floating Confetti & Stars -->
    <g id="party_confetti">
      <polygon points="${starPoints(825, 515, 52, 22, 5)}" fill="url(#s31_gold)" stroke="#78350f" stroke-width="5"/>
      <polygon points="${starPoints(2265, 1185, 46, 20, 5)}" fill="url(#s31_pink)" stroke="#831843" stroke-width="5"/>
      <polygon points="${starPoints(760, 1215, 38, 16, 5)}" fill="url(#s31_hat)" stroke="#115e59" stroke-width="4.5"/>
      <path d="${sparklePath(1065, 345, 42, 42)}" fill="url(#s31_gold)" stroke="#78350f" stroke-width="4"/>
      <path d="${sparklePath(1885, 415, 46, 46)}" fill="url(#s31_pink)" stroke="#831843" stroke-width="4"/>
      <path d="M 735 940 C 690 845, 795 795, 765 705" fill="none" stroke="#ec4899" stroke-width="14" stroke-linecap="round"/>
      <path d="M 2255 965 C 2310 880, 2225 815, 2285 735" fill="none" stroke="#14b8a6" stroke-width="14" stroke-linecap="round"/>
      <circle cx="945" cy="705" r="16" fill="#facc15" stroke="#78350f" stroke-width="4"/>
      <circle cx="2155" cy="1055" r="18" fill="#14b8a6" stroke="#115e59" stroke-width="4"/>
      <circle cx="885" cy="1465" r="15" fill="#f472b6" stroke="#831843" stroke-width="4"/>
    </g>

    <!-- Fluffy Curled Cat Tail -->
    <g id="cat_tail">
      <path d="M 1765 1585 C 1975 1595, 2085 1445, 2045 1295 C 2015 1185, 1915 1205, 1925 1285 C 1935 1355, 1895 1445, 1745 1465" fill="url(#s31_fur)" stroke="#431407" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 2005 1235 C 2035 1255, 2045 1295, 2025 1330" fill="none" stroke="#c2410c" stroke-width="16" stroke-linecap="round"/>
    </g>

    <!-- Chubby Cat Body & Cream Belly -->
    <g id="cat_body">
      <path d="M 1145 1265 C 1095 1585, 1215 1785, 1500 1785 C 1785 1785, 1905 1585, 1855 1265 C 1825 1105, 1175 1105, 1145 1265 Z" fill="url(#s31_fur)" stroke="#431407" stroke-width="12" stroke-linejoin="round"/>
      <!-- Soft Cream Belly Patch -->
      <ellipse cx="1500" cy="1495" rx="225" ry="235" fill="url(#s31_cream)" stroke="#d97706" stroke-width="5"/>
      <!-- Cute Festive Bowtie -->
      <g id="cat_bowtie" transform="translate(1500, 1225)">
        <path d="M 0 0 L -115 -56 C -132 -12, -132 12, -115 56 Z" fill="url(#s31_pink)" stroke="#431407" stroke-width="9" stroke-linejoin="round"/>
        <path d="M 0 0 L 115 -56 C 132 -12, 132 12, 115 56 Z" fill="url(#s31_pink)" stroke="#431407" stroke-width="9" stroke-linejoin="round"/>
        <circle cx="0" cy="0" r="32" fill="url(#s31_gold)" stroke="#431407" stroke-width="8"/>
      </g>
      <!-- Chubby Sitting Paws -->
      <ellipse cx="1310" cy="1735" rx="95" ry="62" fill="url(#s31_cream)" stroke="#431407" stroke-width="11"/>
      <ellipse cx="1690" cy="1735" rx="95" ry="62" fill="url(#s31_cream)" stroke="#431407" stroke-width="11"/>
      <circle cx="1310" cy="1742" r="24" fill="#f9a8d4"/>
      <circle cx="1690" cy="1742" r="24" fill="#f9a8d4"/>
    </g>

    <!-- Left Arm Holding Cute Bubbly Party Glass -->
    <g id="left_paw_glass">
      <g transform="translate(1035, 1085) rotate(-14)">
        <ellipse cx="0" cy="210" rx="58" ry="16" fill="#e2e8f0" stroke="#334155" stroke-width="7"/>
        <line x1="0" y1="70" x2="0" y2="205" stroke="#334155" stroke-width="11"/>
        <path d="M -52 -105 L 52 -105 L 40 25 C 34 62, 16 74, 0 74 C -16 74, -34 62, -40 25 Z" fill="#fef08a" stroke="#334155" stroke-width="8" stroke-linejoin="round"/>
        <path d="M -60 -155 L 60 -155 L 44 25 C 36 68, 18 82, 0 82 C -18 82, -36 68, -44 25 Z" fill="#ffffff" fill-opacity="0.32" stroke="#1e293b" stroke-width="8" stroke-linejoin="round"/>
        <circle cx="-12" cy="-35" r="7" fill="#ffffff"/>
        <circle cx="14" cy="-70" r="9" fill="#ffffff"/>
      </g>
      <!-- Raised Left Paw -->
      <path d="M 1210 1315 C 1100 1315, 1025 1245, 1035 1175 C 1045 1115, 1135 1125, 1190 1195" fill="url(#s31_fur)" stroke="#431407" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="1075" cy="1185" rx="52" ry="44" fill="url(#s31_cream)" stroke="#431407" stroke-width="9"/>
    </g>

    <!-- Right Arm Holding Glowing Sparkler -->
    <g id="right_paw_sparkler">
      <line x1="1865" y1="1155" x2="2090" y2="740" stroke="#334155" stroke-width="14" stroke-linecap="round"/>
      <line x1="1995" y1="915" x2="2090" y2="740" stroke="#92400e" stroke-width="22" stroke-linecap="round"/>
${sparkler}
      <polygon points="${starPoints(2090, 740, 62, 26, 8)}" fill="#fef08a" stroke="#b45309" stroke-width="5"/>
      <circle cx="2090" cy="740" r="24" fill="#ffffff" stroke="#d97706" stroke-width="5"/>
      <!-- Raised Right Paw -->
      <path d="M 1790 1315 C 1900 1315, 1965 1235, 1945 1165 C 1925 1105, 1845 1125, 1805 1195" fill="url(#s31_fur)" stroke="#431407" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="1905" cy="1175" rx="52" ry="44" fill="url(#s31_cream)" stroke="#431407" stroke-width="9"/>
    </g>

    <!-- Big Adorable Kawaii Cat Head -->
    <g id="cat_head">
      <!-- Pointed Cat Ears -->
      <path d="M 1185 745 L 1115 475 L 1365 615 Z" fill="url(#s31_fur)" stroke="#431407" stroke-width="12" stroke-linejoin="round"/>
      <path d="M 1210 695 L 1168 538 L 1315 620 Z" fill="#fda4af"/>
      <path d="M 1815 745 L 1885 475 L 1635 615 Z" fill="url(#s31_fur)" stroke="#431407" stroke-width="12" stroke-linejoin="round"/>
      <path d="M 1790 695 L 1832 538 L 1685 620 Z" fill="#fda4af"/>

      <!-- Round Chubby Face -->
      <ellipse cx="1500" cy="885" rx="365" ry="315" fill="url(#s31_fur)" stroke="#431407" stroke-width="12"/>
      <!-- Tabby Forehead Stripes -->
      <path d="M 1500 572 L 1500 662" stroke="#c2410c" stroke-width="20" stroke-linecap="round"/>
      <path d="M 1435 584 L 1450 658" stroke="#c2410c" stroke-width="16" stroke-linecap="round"/>
      <path d="M 1565 584 L 1550 658" stroke="#c2410c" stroke-width="16" stroke-linecap="round"/>
      <!-- Cheek Stripes -->
      <path d="M 1152 885 L 1225 895" stroke="#c2410c" stroke-width="14" stroke-linecap="round"/>
      <path d="M 1162 945 L 1230 945" stroke="#c2410c" stroke-width="14" stroke-linecap="round"/>
      <path d="M 1848 885 L 1775 895" stroke="#c2410c" stroke-width="14" stroke-linecap="round"/>
      <path d="M 1838 945 L 1770 945" stroke="#c2410c" stroke-width="14" stroke-linecap="round"/>

      <!-- Sparkling Kawaii Eyes -->
      <circle cx="1355" cy="865" r="56" fill="#29150c"/>
      <circle cx="1338" cy="842" r="20" fill="#ffffff"/>
      <circle cx="1376" cy="886" r="10" fill="#ffffff"/>
      <circle cx="1645" cy="865" r="56" fill="#29150c"/>
      <circle cx="1628" cy="842" r="20" fill="#ffffff"/>
      <circle cx="1666" cy="886" r="10" fill="#ffffff"/>

      <!-- Rosy Blushing Cheeks -->
      <ellipse cx="1255" cy="965" rx="54" ry="30" fill="#fb7185" opacity="0.65"/>
      <ellipse cx="1745" cy="965" rx="54" ry="30" fill="#fb7185" opacity="0.65"/>

      <!-- Cream Muzzle & Cute ":3" Smiling Mouth -->
      <ellipse cx="1500" cy="985" rx="115" ry="72" fill="url(#s31_cream)"/>
      <polygon points="1480,948 1520,948 1500,972" fill="#f43f5e" stroke="#431407" stroke-width="5" stroke-linejoin="round"/>
      <path d="M 1500 972 L 1500 996 M 1438 996 Q 1468 1032 1500 996 Q 1532 1032 1562 996" fill="none" stroke="#431407" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- Whiskers -->
      <line x1="1195" y1="925" x2="1065" y2="895" stroke="#431407" stroke-width="8" stroke-linecap="round"/>
      <line x1="1195" y1="965" x2="1060" y2="975" stroke="#431407" stroke-width="8" stroke-linecap="round"/>
      <line x1="1805" y1="925" x2="1935" y2="895" stroke="#431407" stroke-width="8" stroke-linecap="round"/>
      <line x1="1805" y1="965" x2="1940" y2="975" stroke="#431407" stroke-width="8" stroke-linecap="round"/>
    </g>

    <!-- Tilted Festive Polka-Dot Party Hat on Head -->
    <g id="cat_party_hat" transform="translate(1525, 440) rotate(12)">
      <path d="M 0 -225 L 155 155 Q 0 198 -155 155 Z" fill="url(#s31_hat)" stroke="#115e59" stroke-width="11" stroke-linejoin="round"/>
      <circle cx="-20" cy="-65" r="24" fill="#fef08a" stroke="#78350f" stroke-width="4"/>
      <circle cx="48" cy="25" r="26" fill="#f472b6" stroke="#831843" stroke-width="4"/>
      <circle cx="-62" cy="68" r="24" fill="#f472b6" stroke="#831843" stroke-width="4"/>
      <circle cx="15" cy="115" r="22" fill="#fef08a" stroke="#78350f" stroke-width="4"/>
      <!-- Fluffy Rim -->
      <circle cx="-132" cy="158" r="26" fill="url(#s31_pink)" stroke="#831843" stroke-width="6"/>
      <circle cx="-66" cy="172" r="26" fill="url(#s31_gold)" stroke="#78350f" stroke-width="6"/>
      <circle cx="0" cy="178" r="26" fill="url(#s31_pink)" stroke="#831843" stroke-width="6"/>
      <circle cx="66" cy="172" r="26" fill="url(#s31_gold)" stroke="#78350f" stroke-width="6"/>
      <circle cx="132" cy="158" r="26" fill="url(#s31_pink)" stroke="#831843" stroke-width="6"/>
      <!-- Pom-Pom -->
      <polygon points="${starPoints(0, -238, 62, 38, 12)}" fill="url(#s31_gold)" stroke="#78350f" stroke-width="7"/>
      <circle cx="0" cy="-238" r="22" fill="#fffbeb"/>
    </g>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S32: Single Hero — Funny Chubby Penguin Popping Confetti Cannon
// ============================================================================
function buildS32() {
  const defs = `
    <linearGradient id="s32_body" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#334155"/>
      <stop offset="60%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="s32_scarf" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fb7185"/>
      <stop offset="55%" stop-color="#e11d48"/>
      <stop offset="100%" stop-color="#9f1239"/>
    </linearGradient>
    <linearGradient id="s32_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="50%" stop-color="#facc15"/>
      <stop offset="100%" stop-color="#b45309"/>
    </linearGradient>
    <linearGradient id="s32_teal" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#5eead4"/>
      <stop offset="55%" stop-color="#14b8a6"/>
      <stop offset="100%" stop-color="#0f766e"/>
    </linearGradient>
    <linearGradient id="s32_violet" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#c4b5fd"/>
      <stop offset="55%" stop-color="#7c3aed"/>
      <stop offset="100%" stop-color="#4c1d95"/>
    </linearGradient>`;

  const body = `
  <g id="hero_funny_party_penguin">
    <!-- Explosive Confetti & Streamers Shooting Out of Cannon -->
    <g id="cannon_confetti">
      <path d="M 1835 915 C 1975 705, 2115 735, 2245 545 C 2345 405, 2485 435, 2555 345" fill="none" stroke="#b45309" stroke-width="28" stroke-linecap="round"/>
      <path d="M 1835 915 C 1975 705, 2115 735, 2245 545 C 2345 405, 2485 435, 2555 345" fill="none" stroke="#facc15" stroke-width="15" stroke-linecap="round"/>

      <path d="M 1865 945 C 2095 815, 2245 915, 2455 765 C 2545 705, 2615 735, 2675 685" fill="none" stroke="#0f766e" stroke-width="28" stroke-linecap="round"/>
      <path d="M 1865 945 C 2095 815, 2245 915, 2455 765 C 2545 705, 2615 735, 2675 685" fill="none" stroke="#14b8a6" stroke-width="15" stroke-linecap="round"/>

      <path d="M 1885 985 C 2135 975, 2285 1135, 2545 1045" fill="none" stroke="#9f1239" stroke-width="26" stroke-linecap="round"/>
      <path d="M 1885 985 C 2135 975, 2285 1135, 2545 1045" fill="none" stroke="#fb7185" stroke-width="14" stroke-linecap="round"/>

      <polygon points="${starPoints(2065, 525, 58, 25, 5)}" fill="url(#s32_gold)" stroke="#78350f" stroke-width="5"/>
      <polygon points="${starPoints(2395, 565, 52, 22, 5)}" fill="url(#s32_scarf)" stroke="#881337" stroke-width="5"/>
      <polygon points="${starPoints(2325, 965, 48, 20, 5)}" fill="url(#s32_violet)" stroke="#4c1d95" stroke-width="5"/>
      <path d="${sparklePath(2215, 365, 48, 48)}" fill="url(#s32_teal)" stroke="#0f766e" stroke-width="4.5"/>
      <path d="${sparklePath(2595, 885, 44, 44)}" fill="url(#s32_gold)" stroke="#78350f" stroke-width="4"/>
      <rect x="2005" y="725" width="48" height="22" rx="6" transform="rotate(-28 2029 736)" fill="#f43f5e" stroke="#881337" stroke-width="4"/>
      <rect x="2495" y="485" width="52" height="24" rx="6" transform="rotate(24 2521 497)" fill="#14b8a6" stroke="#0f766e" stroke-width="4"/>
      <rect x="2195" y="1105" width="48" height="22" rx="6" transform="rotate(-18 2219 1116)" fill="#facc15" stroke="#78350f" stroke-width="4"/>
      <circle cx="1955" cy="625" r="16" fill="#7c3aed" stroke="#4c1d95" stroke-width="4"/>
      <circle cx="2495" cy="925" r="18" fill="#facc15" stroke="#78350f" stroke-width="4"/>
    </g>

    <!-- Chubby Penguin Feet -->
    <g id="penguin_feet">
      <ellipse cx="965" cy="1745" rx="122" ry="52" transform="rotate(-10 965 1745)" fill="url(#s32_gold)" stroke="#451a03" stroke-width="11"/>
      <ellipse cx="1315" cy="1745" rx="122" ry="52" transform="rotate(10 1315 1745)" fill="url(#s32_gold)" stroke="#451a03" stroke-width="11"/>
    </g>

    <!-- Chubby Round Penguin Body -->
    <g id="penguin_body">
      <ellipse cx="1140" cy="1175" rx="415" ry="535" fill="url(#s32_body)" stroke="#020617" stroke-width="12"/>
      <!-- Snowy White Belly & Face Mask -->
      <path d="M 1140 815 C 1025 715, 835 805, 855 965 C 865 1045, 815 1135, 815 1275 C 815 1545, 965 1675, 1140 1675 C 1315 1675, 1465 1545, 1465 1275 C 1465 1135, 1415 1045, 1425 965 C 1445 805, 1255 715, 1140 815 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/>
      <!-- Left Flipper Waving Happily -->
      <path d="M 745 1125 C 585 1035, 515 1145, 575 1265 C 625 1355, 735 1335, 775 1275" fill="url(#s32_body)" stroke="#020617" stroke-width="12" stroke-linejoin="round"/>
    </g>

    <!-- Cozy Red Striped Winter Scarf -->
    <g id="penguin_scarf">
      <path d="M 805 1065 Q 1140 1185 1475 1065 L 1495 1155 Q 1140 1275 785 1155 Z" fill="url(#s32_scarf)" stroke="#4c0519" stroke-width="10" stroke-linejoin="round"/>
      <!-- Hanging Scarf Tail -->
      <path d="M 855 1165 L 955 1195 L 925 1435 L 805 1405 Z" fill="url(#s32_scarf)" stroke="#4c0519" stroke-width="10" stroke-linejoin="round"/>
      <line x1="835" y1="1335" x2="935" y2="1365" stroke="#fef08a" stroke-width="14"/>
      <line x1="825" y1="1375" x2="925" y2="1405" stroke="#fef08a" stroke-width="14"/>
    </g>

    <!-- Oversized Striped Confetti Cannon Held Under Right Flipper -->
    <g id="confetti_cannon" transform="translate(1625, 1085) rotate(52)">
      <path d="M 0 345 L -165 -210 L 165 -210 Z" fill="url(#s32_violet)" stroke="#2e1065" stroke-width="11" stroke-linejoin="round"/>
      <polygon points="-130,-95 130,-95 110,-25 -110,-25" fill="url(#s32_gold)" stroke="#78350f" stroke-width="5"/>
      <polygon points="-85,55 85,55 64,125 -64,125" fill="url(#s32_teal)" stroke="#0f766e" stroke-width="5"/>
      <ellipse cx="0" cy="-210" rx="165" ry="54" fill="#2e1065" stroke="#fef08a" stroke-width="10"/>
      <ellipse cx="0" cy="-210" rx="115" ry="32" fill="#facc15"/>
      <circle cx="0" cy="345" r="24" fill="url(#s32_gold)" stroke="#2e1065" stroke-width="7"/>
    </g>

    <!-- Right Flipper Hugging Cannon -->
    <path d="M 1455 1175 C 1595 1155, 1665 1255, 1595 1335 C 1535 1405, 1435 1355, 1415 1295" fill="url(#s32_body)" stroke="#020617" stroke-width="12" stroke-linejoin="round"/>

    <!-- Funny Star-Shaped Party Sunglasses & Happy Beak -->
    <g id="penguin_face">
      <!-- Rosy Cheeks -->
      <ellipse cx="925" cy="995" rx="46" ry="26" fill="#fb7185" opacity="0.65"/>
      <ellipse cx="1355" cy="995" rx="46" ry="26" fill="#fb7185" opacity="0.65"/>
      <!-- Wide Laughing Beak -->
      <path d="M 1065 955 Q 1140 905 1215 955 Q 1140 1055 1065 955 Z" fill="url(#s32_gold)" stroke="#451a03" stroke-width="9" stroke-linejoin="round"/>
      <path d="M 1090 965 Q 1140 1025 1190 965 Z" fill="#f43f5e" stroke="#451a03" stroke-width="5"/>
      <!-- Star-Shaped Cool Party Sunglasses -->
      <line x1="1085" y1="865" x2="1195" y2="865" stroke="#b45309" stroke-width="14" stroke-linecap="round"/>
      <polygon points="${starPoints(995, 865, 118, 56, 5)}" fill="url(#s32_gold)" stroke="#451a03" stroke-width="9" stroke-linejoin="round"/>
      <polygon points="${starPoints(995, 865, 76, 36, 5)}" fill="#0ea5e9" stroke="#0369a1" stroke-width="5"/>
      <polygon points="${starPoints(1285, 865, 118, 56, 5)}" fill="url(#s32_gold)" stroke="#451a03" stroke-width="9" stroke-linejoin="round"/>
      <polygon points="${starPoints(1285, 865, 76, 36, 5)}" fill="#0ea5e9" stroke="#0369a1" stroke-width="5"/>
    </g>

    <!-- Tiny Festive Crown Perched on Penguin's Head -->
    <g id="penguin_crown" transform="translate(1140, 565) rotate(-6)">
      <path d="M -115 75 L -135 -65 L -45 5 L 0 -95 L 45 5 L 135 -65 L 115 75 Z" fill="url(#s32_gold)" stroke="#451a03" stroke-width="10" stroke-linejoin="round"/>
      <circle cx="-135" cy="-65" r="18" fill="#fb7185" stroke="#451a03" stroke-width="6"/>
      <circle cx="0" cy="-95" r="22" fill="#14b8a6" stroke="#451a03" stroke-width="6"/>
      <circle cx="135" cy="-65" r="18" fill="#fb7185" stroke="#451a03" stroke-width="6"/>
    </g>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S33: 6-in-1 Kawaii Pack — 6 Cute Smiling New Year Object Mascots
// ============================================================================
function buildS33() {
  const defs = `
    <linearGradient id="s33_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="55%" stop-color="#facc15"/>
      <stop offset="100%" stop-color="#ca8a04"/>
    </linearGradient>
    <linearGradient id="s33_green" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#34d399"/>
      <stop offset="60%" stop-color="#059669"/>
      <stop offset="100%" stop-color="#064e3b"/>
    </linearGradient>
    <linearGradient id="s33_pink" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fb7185"/>
      <stop offset="55%" stop-color="#e11d48"/>
      <stop offset="100%" stop-color="#881337"/>
    </linearGradient>
    <linearGradient id="s33_blue" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#60a5fa"/>
      <stop offset="55%" stop-color="#2563eb"/>
      <stop offset="100%" stop-color="#1e3a8a"/>
    </linearGradient>
    <linearGradient id="s33_violet" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#c4b5fd"/>
      <stop offset="55%" stop-color="#7c3aed"/>
      <stop offset="100%" stop-color="#4c1d95"/>
    </linearGradient>
    <radialGradient id="s33_silver" cx="38%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="45%" stop-color="#cbd5e1"/>
      <stop offset="100%" stop-color="#475569"/>
    </radialGradient>`;

  function kawaiiFace(cx, cy, scale = 1) {
    return `    <g transform="translate(${cx}, ${cy}) scale(${scale})">
      <circle cx="-58" cy="-8" r="18" fill="#1e1b4b"/>
      <circle cx="-64" cy="-14" r="6" fill="#ffffff"/>
      <circle cx="58" cy="-8" r="18" fill="#1e1b4b"/>
      <circle cx="52" cy="-14" r="6" fill="#ffffff"/>
      <ellipse cx="-88" cy="18" rx="22" ry="12" fill="#fb7185" opacity="0.7"/>
      <ellipse cx="88" cy="18" rx="22" ry="12" fill="#fb7185" opacity="0.7"/>
      <path d="M -26 12 Q 0 42 26 12" fill="none" stroke="#1e1b4b" stroke-width="8" stroke-linecap="round"/>
    </g>`;
  }

  const body = `
  <!-- 1. Happy Kawaii Champagne Bottle Mascot (Top-Left) -->
  <g id="mascot_1_champagne_bottle">
    <!-- Little Waving Arms & Feet -->
    <path d="M 410 565 C 340 535, 320 465, 355 435" fill="none" stroke="#1e1b4b" stroke-width="14" stroke-linecap="round"/>
    <path d="M 670 565 C 740 535, 760 465, 725 435" fill="none" stroke="#1e1b4b" stroke-width="14" stroke-linecap="round"/>
    <line x1="485" y1="815" x2="485" y2="865" stroke="#1e1b4b" stroke-width="14" stroke-linecap="round"/>
    <line x1="595" y1="815" x2="595" y2="865" stroke="#1e1b4b" stroke-width="14" stroke-linecap="round"/>
    <!-- Bottle Body -->
    <path d="M 498 215 L 582 215 L 594 355 C 602 415, 675 455, 675 545 L 675 775 C 675 812, 645 830, 608 830 L 472 830 C 435 830, 405 812, 405 775 L 405 545 C 405 455, 478 415, 486 355 Z" fill="url(#s33_green)" stroke="#1e1b4b" stroke-width="11" stroke-linejoin="round"/>
    <!-- Gold Foil Neck -->
    <path d="M 498 215 L 582 215 L 594 365 L 486 365 Z" fill="url(#s33_gold)" stroke="#1e1b4b" stroke-width="8"/>
    <rect x="490" y="195" width="100" height="28" rx="10" fill="url(#s33_gold)" stroke="#1e1b4b" stroke-width="8"/>
    <!-- Cream Label with Cute Face -->
    <rect x="435" y="545" width="210" height="195" rx="22" fill="#fffbeb" stroke="#ca8a04" stroke-width="7"/>
${kawaiiFace(540, 645, 0.85)}
    <!-- Floating Fizz Bubbles -->
    <circle cx="515" cy="155" r="14" fill="#fef08a" stroke="#92400e" stroke-width="4"/>
    <circle cx="575" cy="135" r="18" fill="#fef08a" stroke="#92400e" stroke-width="4"/>
  </g>

  <!-- 2. Blushing Kawaii Midnight Alarm Clock (Top-Center) -->
  <g id="mascot_2_alarm_clock">
    <!-- Ringing Bells on Top -->
    <circle cx="1335" cy="315" r="78" fill="url(#s33_gold)" stroke="#1e1b4b" stroke-width="10"/>
    <circle cx="1665" cy="315" r="78" fill="url(#s33_gold)" stroke="#1e1b4b" stroke-width="10"/>
    <!-- Sound Motion Lines -->
    <path d="M 1225 245 Q 1245 195 1295 185" fill="none" stroke="#e11d48" stroke-width="10" stroke-linecap="round"/>
    <path d="M 1775 245 Q 1755 195 1705 185" fill="none" stroke="#e11d48" stroke-width="10" stroke-linecap="round"/>
    <!-- Legs -->
    <line x1="1375" y1="745" x2="1325" y2="835" stroke="#1e1b4b" stroke-width="18" stroke-linecap="round"/>
    <line x1="1625" y1="745" x2="1675" y2="835" stroke="#1e1b4b" stroke-width="18" stroke-linecap="round"/>
    <!-- Clock Case -->
    <circle cx="1500" cy="545" r="245" fill="url(#s33_pink)" stroke="#1e1b4b" stroke-width="12"/>
    <circle cx="1500" cy="545" r="196" fill="#fffbeb" stroke="#881337" stroke-width="8"/>
    <!-- Clock Hands at 12:00 (above face) -->
    <line x1="1500" y1="455" x2="1500" y2="385" stroke="#1e1b4b" stroke-width="12" stroke-linecap="round"/>
    <line x1="1500" y1="455" x2="1552" y2="412" stroke="#e11d48" stroke-width="10" stroke-linecap="round"/>
    <circle cx="1500" cy="455" r="12" fill="#1e1b4b"/>
${kawaiiFace(1500, 585, 1.05)}
  </g>

  <!-- 3. Cool Kawaii Golden Star Mascot with Sunglasses (Top-Right) -->
  <g id="mascot_3_cool_star">
    <polygon points="${starPoints(2460, 545, 315, 158, 5)}" fill="url(#s33_gold)" stroke="#1e1b4b" stroke-width="12" stroke-linejoin="round"/>
    <!-- Cool Sunglasses -->
    <rect x="2342" y="485" width="102" height="62" rx="16" fill="#1e293b" stroke="#0f172a" stroke-width="8"/>
    <rect x="2476" y="485" width="102" height="62" rx="16" fill="#1e293b" stroke="#0f172a" stroke-width="8"/>
    <line x1="2444" y1="512" x2="2476" y2="512" stroke="#0f172a" stroke-width="10"/>
    <line x1="2362" y1="505" x2="2395" y2="505" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="0.8"/>
    <line x1="2496" y1="505" x2="2529" y2="505" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="0.8"/>
    <!-- Cheeks & Big Grin -->
    <ellipse cx="2340" cy="578" rx="26" ry="14" fill="#fb7185" opacity="0.7"/>
    <ellipse cx="2580" cy="578" rx="26" ry="14" fill="#fb7185" opacity="0.7"/>
    <path d="M 2418 572 Q 2460 632 2502 572 Z" fill="#e11d48" stroke="#1e1b4b" stroke-width="7" stroke-linejoin="round"/>
  </g>

  <!-- 4. Cute Smiling Gift Box Mascot (Bottom-Left) -->
  <g id="mascot_4_gift_box">
    <!-- Box Body -->
    <rect x="335" y="1375" width="410" height="355" rx="32" fill="url(#s33_blue)" stroke="#1e1b4b" stroke-width="12"/>
    <rect x="505" y="1375" width="70" height="355" fill="url(#s33_gold)" stroke="#1e1b4b" stroke-width="7"/>
    <!-- Tilted Popping Lid -->
    <g transform="translate(540, 1345) rotate(-8)">
      <rect x="-228" y="-58" width="456" height="96" rx="24" fill="url(#s33_blue)" stroke="#1e1b4b" stroke-width="12"/>
      <rect x="-35" y="-58" width="70" height="96" fill="url(#s33_gold)" stroke="#1e1b4b" stroke-width="7"/>
      <path d="M 0 -58 C -75 -165, -175 -135, -145 -68 C -125 -42, -45 -52, 0 -58 Z" fill="url(#s33_pink)" stroke="#1e1b4b" stroke-width="9"/>
      <path d="M 0 -58 C 75 -165, 175 -135, 145 -68 C 125 -42, 45 -52, 0 -58 Z" fill="url(#s33_pink)" stroke="#1e1b4b" stroke-width="9"/>
      <circle cx="0" cy="-65" r="28" fill="url(#s33_gold)" stroke="#1e1b4b" stroke-width="7"/>
    </g>
    <!-- Cute Face on White Badge -->
    <rect x="405" y="1485" width="270" height="165" rx="34" fill="#ffffff" stroke="#1e1b4b" stroke-width="7"/>
${kawaiiFace(540, 1568, 0.95)}
  </g>

  <!-- 5. Joyful Kawaii Firework Rocket Character (Bottom-Center) -->
  <g id="mascot_5_firework_rocket">
    <g transform="translate(1500, 1495) rotate(24)">
      <!-- Sparkling Flame Tail -->
      <path d="M -55 215 Q 0 365 55 215 Z" fill="#facc15" stroke="#ea580c" stroke-width="9" stroke-linejoin="round"/>
      <path d="M -28 215 Q 0 305 28 215 Z" fill="#fef08a"/>
      <!-- Side Fins -->
      <path d="M -105 95 L -185 215 L -95 195 Z" fill="url(#s33_pink)" stroke="#1e1b4b" stroke-width="10" stroke-linejoin="round"/>
      <path d="M 105 95 L 185 215 L 95 195 Z" fill="url(#s33_pink)" stroke="#1e1b4b" stroke-width="10" stroke-linejoin="round"/>
      <!-- Rocket Cylinder -->
      <rect x="-105" y="-115" width="210" height="325" rx="32" fill="url(#s33_violet)" stroke="#1e1b4b" stroke-width="12"/>
      <!-- Yellow Stripe -->
      <rect x="-105" y="115" width="210" height="52" fill="url(#s33_gold)" stroke="#1e1b4b" stroke-width="7"/>
      <!-- Pointed Nose Cone -->
      <path d="M -128 -105 L 0 -305 L 128 -105 Z" fill="url(#s33_pink)" stroke="#1e1b4b" stroke-width="12" stroke-linejoin="round"/>
${kawaiiFace(0, 5, 0.85)}
    </g>
    <polygon points="${starPoints(1335, 1735, 34, 14, 5)}" fill="url(#s33_gold)" stroke="#78350f" stroke-width="4"/>
    <polygon points="${starPoints(1685, 1345, 32, 14, 5)}" fill="url(#s33_pink)" stroke="#881337" stroke-width="4"/>
  </g>

  <!-- 6. Cute Winking Disco Ball Mascot (Bottom-Right) -->
  <g id="mascot_6_disco_ball">
    <line x1="2460" y1="1155" x2="2460" y2="1275" stroke="#475569" stroke-width="12" stroke-dasharray="16 10"/>
    <rect x="2425" y="1265" width="70" height="34" rx="10" fill="url(#s33_gold)" stroke="#1e1b4b" stroke-width="7"/>
    <circle cx="2460" cy="1515" r="225" fill="url(#s33_silver)" stroke="#1e1b4b" stroke-width="12"/>
    <!-- Subtle Horizontal & Vertical Disco Lines -->
    <line x1="2245" y1="1435" x2="2675" y2="1435" stroke="#64748b" stroke-width="4" opacity="0.55"/>
    <line x1="2245" y1="1595" x2="2675" y2="1595" stroke="#64748b" stroke-width="4" opacity="0.55"/>
    <line x1="2385" y1="1305" x2="2385" y2="1725" stroke="#64748b" stroke-width="4" opacity="0.55"/>
    <line x1="2535" y1="1305" x2="2535" y2="1725" stroke="#64748b" stroke-width="4" opacity="0.55"/>
    <!-- Winking Kawaii Face -->
    <circle cx="2395" cy="1505" r="20" fill="#1e1b4b"/>
    <circle cx="2389" cy="1498" r="7" fill="#ffffff"/>
    <path d="M 2500 1505 Q 2525 1480 2550 1505" fill="none" stroke="#1e1b4b" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="2355" cy="1545" rx="26" ry="14" fill="#fb7185" opacity="0.75"/>
    <ellipse cx="2565" cy="1545" rx="26" ry="14" fill="#fb7185" opacity="0.75"/>
    <path d="M 2428 1538 Q 2460 1578 2492 1538" fill="none" stroke="#1e1b4b" stroke-width="9" stroke-linecap="round"/>
    <!-- Sparkles -->
    <path d="${sparklePath(2205, 1375, 42, 42)}" fill="url(#s33_gold)" stroke="#78350f" stroke-width="4"/>
    <path d="${sparklePath(2725, 1445, 46, 46)}" fill="url(#s33_pink)" stroke="#881337" stroke-width="4"/>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S34: Single Hero — Cute Shiba Inu Puppy Riding a Festive Firework Rocket
// ============================================================================
function buildS34() {
  const defs = `
    <linearGradient id="s34_shiba" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fcd34d"/>
      <stop offset="55%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#b45309"/>
    </linearGradient>
    <linearGradient id="s34_red" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fb7185"/>
      <stop offset="50%" stop-color="#ef4444"/>
      <stop offset="100%" stop-color="#991b1b"/>
    </linearGradient>
    <linearGradient id="s34_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="50%" stop-color="#facc15"/>
      <stop offset="100%" stop-color="#ca8a04"/>
    </linearGradient>
    <linearGradient id="s34_cyan" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#bae6fd"/>
      <stop offset="55%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#0284c7"/>
    </linearGradient>
    <linearGradient id="s34_trail" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f43f5e"/>
      <stop offset="45%" stop-color="#facc15"/>
      <stop offset="100%" stop-color="#14b8a6"/>
    </linearGradient>`;

  const body = `
  <g id="hero_shiba_riding_rocket">
    <!-- Colorful Rainbow Exhaust Trail & Fluffy Clouds (Connected seamlessly to nozzle ~1193,1310) -->
    <g id="rocket_exhaust_trail">
      <path d="M 485 1745 Q 845 1545 1215 1295" fill="none" stroke="#991b1b" stroke-width="102" stroke-linecap="round"/>
      <path d="M 485 1745 Q 845 1545 1215 1295" fill="none" stroke="url(#s34_trail)" stroke-width="80" stroke-linecap="round"/>
      <path d="M 555 1705 Q 885 1515 1215 1295" fill="none" stroke="#fef9c3" stroke-width="28" stroke-linecap="round"/>
      <!-- Fluffy Exhaust Smoke Puffs -->
      <circle cx="1115" cy="1365" r="76" fill="#fef08a" stroke="#b45309" stroke-width="9"/>
      <circle cx="995" cy="1445" r="72" fill="#fffbeb" stroke="#d97706" stroke-width="9"/>
      <circle cx="875" cy="1520" r="62" fill="#fef3c7" stroke="#d97706" stroke-width="8"/>
      <circle cx="765" cy="1585" r="50" fill="#fffbeb" stroke="#d97706" stroke-width="8"/>
      <!-- Flying Celebration Stars & Sparkles -->
      <polygon points="${starPoints(1145, 525, 56, 24, 5)}" fill="url(#s34_gold)" stroke="#78350f" stroke-width="5"/>
      <polygon points="${starPoints(2345, 515, 52, 22, 5)}" fill="url(#s34_gold)" stroke="#78350f" stroke-width="5"/>
      <polygon points="${starPoints(2195, 1345, 48, 20, 5)}" fill="url(#s34_red)" stroke="#7f1d1d" stroke-width="5"/>
      <polygon points="${starPoints(665, 1325, 42, 18, 5)}" fill="url(#s34_cyan)" stroke="#0369a1" stroke-width="4.5"/>
      <path d="${sparklePath(1585, 345, 48, 48)}" fill="url(#s34_gold)" stroke="#78350f" stroke-width="4.5"/>
      <path d="${sparklePath(2485, 925, 44, 44)}" fill="url(#s34_cyan)" stroke="#0369a1" stroke-width="4.5"/>
      <path d="${sparklePath(1225, 1545, 42, 42)}" fill="url(#s34_gold)" stroke="#78350f" stroke-width="4"/>
    </g>

    <!-- Diagonal Group: Striped Firework Rocket + Shiba Puppy Rider -->
    <g id="rocket_and_shiba" transform="translate(1585, 1025) rotate(54)">
      <!-- Rocket Side Fins -->
      <path d="M -165 265 L -295 455 L -155 415 Z" fill="url(#s34_gold)" stroke="#451a03" stroke-width="12" stroke-linejoin="round"/>
      <path d="M 165 265 L 295 455 L 155 415 Z" fill="url(#s34_gold)" stroke="#451a03" stroke-width="12" stroke-linejoin="round"/>
      <!-- Rocket Nozzle -->
      <path d="M -95 415 L 95 415 L 128 485 L -128 485 Z" fill="#334155" stroke="#0f172a" stroke-width="11" stroke-linejoin="round"/>

      <!-- Main Striped Firework Rocket Body -->
      <rect x="-165" y="-265" width="330" height="685" rx="48" fill="url(#s34_red)" stroke="#450a0a" stroke-width="12"/>
      <!-- Festive Gold & Cyan Stripes on Rocket -->
      <rect x="-165" y="-115" width="330" height="86" fill="url(#s34_gold)" stroke="#450a0a" stroke-width="7"/>
      <rect x="-165" y="135" width="330" height="86" fill="url(#s34_cyan)" stroke="#450a0a" stroke-width="7"/>
      <!-- Pointed Nose Cone -->
      <path d="M -195 -255 L 0 -585 L 195 -255 Z" fill="url(#s34_gold)" stroke="#451a03" stroke-width="12" stroke-linejoin="round"/>
      <circle cx="0" cy="-355" r="34" fill="url(#s34_red)" stroke="#450a0a" stroke-width="7"/>
    </g>

    <!-- Cute Shiba Inu Puppy Sitting Joyfully on Top of the Rocket -->
    <g id="shiba_puppy_rider" transform="translate(1565, 815) rotate(-14)">
      <!-- Fluttering Red Superhero Cape -->
      <path d="M -65 75 C -225 95, -315 215, -365 185 C -295 275, -185 265, -45 195 Z" fill="url(#s34_red)" stroke="#450a0a" stroke-width="11" stroke-linejoin="round"/>
      <!-- Shiba Fluffy Curled Tail -->
      <path d="M -145 145 C -235 95, -245 15, -185 -15 C -135 -35, -105 25, -125 65" fill="url(#s34_shiba)" stroke="#451a03" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Shiba Body & Cream Chest -->
      <ellipse cx="0" cy="145" rx="155" ry="132" fill="url(#s34_shiba)" stroke="#451a03" stroke-width="12"/>
      <ellipse cx="38" cy="165" rx="95" ry="88" fill="#fffbeb"/>
      <!-- Cute Front Paws Holding Rocket -->
      <ellipse cx="125" cy="195" rx="54" ry="38" transform="rotate(25 125 195)" fill="#fffbeb" stroke="#451a03" stroke-width="10"/>
      <ellipse cx="-25" cy="235" rx="54" ry="38" transform="rotate(-15 -25 235)" fill="#fffbeb" stroke="#451a03" stroke-width="10"/>

      <!-- Shiba Inu Head -->
      <g id="shiba_head" transform="translate(25, -55)">
        <!-- Pointed Shiba Ears -->
        <path d="M -145 -85 L -185 -265 L -35 -165 Z" fill="url(#s34_shiba)" stroke="#451a03" stroke-width="12" stroke-linejoin="round"/>
        <path d="M -128 -115 L -155 -225 L -65 -155 Z" fill="#fffbeb"/>
        <path d="M 145 -85 L 185 -265 L 35 -165 Z" fill="url(#s34_shiba)" stroke="#451a03" stroke-width="12" stroke-linejoin="round"/>
        <path d="M 128 -115 L 155 -225 L 65 -155 Z" fill="#fffbeb"/>

        <!-- Round Fluffy Shiba Face -->
        <ellipse cx="0" cy="0" rx="215" ry="185" fill="url(#s34_shiba)" stroke="#451a03" stroke-width="12"/>
        <!-- Iconic Cream Shiba Cheek & Muzzle Mask -->
        <path d="M -195 25 C -185 135, -85 182, 0 182 C 85 182, 185 135, 195 25 C 145 -25, 65 -5, 0 28 C -65 -5, -145 -25, -195 25 Z" fill="#fffbeb"/>
        <!-- Cute Cream Eyebrow Dots -->
        <ellipse cx="-68" cy="-78" rx="22" ry="14" fill="#fffbeb"/>
        <ellipse cx="68" cy="-78" rx="22" ry="14" fill="#fffbeb"/>

        <!-- Aviator Goggles Perched on Forehead -->
        <rect x="-185" y="-145" width="370" height="32" rx="14" fill="#78350f" stroke="#451a03" stroke-width="7"/>
        <circle cx="-68" cy="-128" r="56" fill="url(#s34_cyan)" stroke="#451a03" stroke-width="10"/>
        <circle cx="68" cy="-128" r="56" fill="url(#s34_cyan)" stroke="#451a03" stroke-width="10"/>
        <path d="M -92 -148 Q -72 -165 -52 -152" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>
        <path d="M 44 -148 Q 64 -165 84 -152" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>

        <!-- Happy Sparkling Eyes -->
        <circle cx="-75" cy="12" r="26" fill="#29150c"/>
        <circle cx="-83" cy="2" r="9" fill="#ffffff"/>
        <circle cx="75" cy="12" r="26" fill="#29150c"/>
        <circle cx="67" cy="2" r="9" fill="#ffffff"/>

        <!-- Rosy Cheeks & Happy Open Tongue Smile -->
        <ellipse cx="-132" cy="58" rx="34" ry="18" fill="#fb7185" opacity="0.65"/>
        <ellipse cx="132" cy="58" rx="34" ry="18" fill="#fb7185" opacity="0.65"/>
        <ellipse cx="0" cy="48" rx="24" ry="17" fill="#29150c"/>
        <path d="M -48 78 Q 0 135 48 78 Z" fill="#f43f5e" stroke="#451a03" stroke-width="8" stroke-linejoin="round"/>
        <ellipse cx="0" cy="108" rx="22" ry="14" fill="#fda4af"/>
      </g>
    </g>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S35: 6-in-1 Kawaii Pack — 6 Cute New Year Party Animal Characters
// ============================================================================
function buildS35() {
  const defs = `
    <linearGradient id="s35_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="55%" stop-color="#facc15"/>
      <stop offset="100%" stop-color="#ca8a04"/>
    </linearGradient>
    <linearGradient id="s35_pink" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f9a8d4"/>
      <stop offset="55%" stop-color="#ec4899"/>
      <stop offset="100%" stop-color="#9d174d"/>
    </linearGradient>
    <linearGradient id="s35_teal" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#5eead4"/>
      <stop offset="55%" stop-color="#14b8a6"/>
      <stop offset="100%" stop-color="#0f766e"/>
    </linearGradient>
    <linearGradient id="s35_bear" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#78350f"/>
    </linearGradient>
    <linearGradient id="s35_fox" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fb923c"/>
      <stop offset="100%" stop-color="#c2410c"/>
    </linearGradient>
    <linearGradient id="s35_frog" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#86efac"/>
      <stop offset="55%" stop-color="#22c55e"/>
      <stop offset="100%" stop-color="#15803d"/>
    </linearGradient>`;

  const body = `
  <!-- 1. Cute Panda with Gold Crown (Top-Left: 540, 540) -->
  <g id="animal_1_party_panda">
    <circle cx="355" cy="365" r="76" fill="#1e293b" stroke="#0f172a" stroke-width="11"/>
    <circle cx="725" cy="365" r="76" fill="#1e293b" stroke="#0f172a" stroke-width="11"/>
    <ellipse cx="540" cy="565" rx="235" ry="205" fill="#ffffff" stroke="#0f172a" stroke-width="12"/>
    <!-- Eye Patches -->
    <ellipse cx="445" cy="545" rx="58" ry="48" transform="rotate(-18 445 545)" fill="#1e293b"/>
    <ellipse cx="635" cy="545" rx="58" ry="48" transform="rotate(18 635 545)" fill="#1e293b"/>
    <circle cx="445" cy="540" r="17" fill="#ffffff"/>
    <circle cx="635" cy="540" r="17" fill="#ffffff"/>
    <!-- Blush & Smile -->
    <ellipse cx="385" cy="615" rx="34" ry="18" fill="#fb7185" opacity="0.7"/>
    <ellipse cx="695" cy="615" rx="34" ry="18" fill="#fb7185" opacity="0.7"/>
    <ellipse cx="540" cy="595" rx="22" ry="15" fill="#0f172a"/>
    <path d="M 495 628 Q 518 655 540 628 Q 562 655 585 628" fill="none" stroke="#0f172a" stroke-width="9" stroke-linecap="round"/>
    <!-- Gold Crown -->
    <path d="M 445 365 L 425 235 L 495 295 L 540 205 L 585 295 L 655 235 L 635 365 Z" fill="url(#s35_gold)" stroke="#451a03" stroke-width="10" stroke-linejoin="round"/>
    <circle cx="540" cy="205" r="18" fill="#ec4899" stroke="#451a03" stroke-width="6"/>
  </g>

  <!-- 2. Happy Bunny with Party Hat & Blower (Top-Center: 1500, 540) -->
  <g id="animal_2_party_bunny">
    <!-- Long Bunny Ears -->
    <ellipse cx="1395" cy="315" rx="52" ry="155" transform="rotate(-14 1395 315)" fill="#fff1f2" stroke="#4c0519" stroke-width="11"/>
    <ellipse cx="1395" cy="325" rx="26" ry="105" transform="rotate(-14 1395 325)" fill="#fda4af"/>
    <ellipse cx="1605" cy="315" rx="52" ry="155" transform="rotate(14 1605 315)" fill="#fff1f2" stroke="#4c0519" stroke-width="11"/>
    <ellipse cx="1605" cy="325" rx="26" ry="105" transform="rotate(14 1605 325)" fill="#fda4af"/>
    <!-- Bunny Face -->
    <ellipse cx="1500" cy="585" rx="215" ry="188" fill="#fff1f2" stroke="#4c0519" stroke-width="12"/>
    <circle cx="1415" cy="555" r="24" fill="#29150c"/>
    <circle cx="1408" cy="547" r="8" fill="#ffffff"/>
    <circle cx="1585" cy="555" r="24" fill="#29150c"/>
    <circle cx="1578" cy="547" r="8" fill="#ffffff"/>
    <ellipse cx="1365" cy="615" rx="34" ry="18" fill="#fb7185" opacity="0.7"/>
    <ellipse cx="1635" cy="615" rx="34" ry="18" fill="#fb7185" opacity="0.7"/>
    <polygon points="1484,588 1516,588 1500,608" fill="#ec4899"/>
    <!-- Party Blower Shooting Out of Mouth -->
    <path d="M 1500 635 L 1755 685 C 1805 695, 1805 745, 1765 755 C 1725 765, 1715 725, 1745 715" fill="none" stroke="#14b8a6" stroke-width="22" stroke-linecap="round"/>
    <path d="M 1500 635 L 1735 680" stroke="#facc15" stroke-width="8" stroke-dasharray="18 16"/>
    <!-- Mini Party Hat Between Ears -->
    <path d="M 1500 225 L 1575 405 Q 1500 425 1425 405 Z" fill="url(#s35_pink)" stroke="#4c0519" stroke-width="10" stroke-linejoin="round"/>
    <circle cx="1500" cy="215" r="24" fill="url(#s35_gold)" stroke="#451a03" stroke-width="7"/>
  </g>

  <!-- 3. Smiling Bear with Festive Bowtie (Top-Right: 2460, 540) -->
  <g id="animal_3_party_bear">
    <circle cx="2285" cy="375" r="72" fill="url(#s35_bear)" stroke="#29150c" stroke-width="11"/>
    <circle cx="2285" cy="375" r="36" fill="#fde68a"/>
    <circle cx="2635" cy="375" r="72" fill="url(#s35_bear)" stroke="#29150c" stroke-width="11"/>
    <circle cx="2635" cy="375" r="36" fill="#fde68a"/>
    <ellipse cx="2460" cy="555" rx="225" ry="205" fill="url(#s35_bear)" stroke="#29150c" stroke-width="12"/>
    <ellipse cx="2460" cy="605" rx="95" ry="72" fill="#fef3c7"/>
    <circle cx="2375" cy="525" r="24" fill="#29150c"/>
    <circle cx="2368" cy="517" r="8" fill="#ffffff"/>
    <circle cx="2545" cy="525" r="24" fill="#29150c"/>
    <circle cx="2538" cy="517" r="8" fill="#ffffff"/>
    <ellipse cx="2315" cy="585" rx="32" ry="18" fill="#fb7185" opacity="0.65"/>
    <ellipse cx="2605" cy="585" rx="32" ry="18" fill="#fb7185" opacity="0.65"/>
    <ellipse cx="2460" cy="575" rx="26" ry="18" fill="#29150c"/>
    <path d="M 2425 618 Q 2460 652 2495 618" fill="none" stroke="#29150c" stroke-width="9" stroke-linecap="round"/>
    <!-- Festive Teal & Gold Bowtie -->
    <path d="M 2460 765 L 2345 710 L 2345 820 Z" fill="url(#s35_teal)" stroke="#0f766e" stroke-width="9" stroke-linejoin="round"/>
    <path d="M 2460 765 L 2575 710 L 2575 820 Z" fill="url(#s35_teal)" stroke="#0f766e" stroke-width="9" stroke-linejoin="round"/>
    <circle cx="2460" cy="765" r="28" fill="url(#s35_gold)" stroke="#451a03" stroke-width="7"/>
  </g>

  <!-- 4. Cool Fox with Star Sunglasses (Bottom-Left: 540, 1500) -->
  <g id="animal_4_cool_fox">
    <path d="M 335 1485 L 315 1195 L 525 1405 Z" fill="url(#s35_fox)" stroke="#431407" stroke-width="11" stroke-linejoin="round"/>
    <path d="M 365 1435 L 348 1255 L 478 1390 Z" fill="#fde68a"/>
    <path d="M 745 1485 L 765 1195 L 555 1405 Z" fill="url(#s35_fox)" stroke="#431407" stroke-width="11" stroke-linejoin="round"/>
    <path d="M 715 1435 L 732 1255 L 602 1390 Z" fill="#fde68a"/>
    <path d="M 315 1515 C 315 1335, 765 1335, 765 1515 C 765 1665, 625 1745, 540 1745 C 455 1745, 315 1665, 315 1515 Z" fill="url(#s35_fox)" stroke="#431407" stroke-width="12"/>
    <!-- Cream Fox Cheeks -->
    <path d="M 322 1535 C 395 1515, 485 1585, 540 1735 C 435 1735, 335 1655, 322 1535 Z" fill="#fffbeb"/>
    <path d="M 758 1535 C 685 1515, 595 1585, 540 1735 C 645 1735, 745 1655, 758 1535 Z" fill="#fffbeb"/>
    <!-- Star Sunglasses -->
    <line x1="495" y1="1495" x2="585" y2="1495" stroke="#78350f" stroke-width="12"/>
    <polygon points="${starPoints(435, 1495, 86, 40, 5)}" fill="url(#s35_gold)" stroke="#431407" stroke-width="8" stroke-linejoin="round"/>
    <polygon points="${starPoints(435, 1495, 52, 24, 5)}" fill="#ec4899"/>
    <polygon points="${starPoints(645, 1495, 86, 40, 5)}" fill="url(#s35_gold)" stroke="#431407" stroke-width="8" stroke-linejoin="round"/>
    <polygon points="${starPoints(645, 1495, 52, 24, 5)}" fill="#ec4899"/>
    <!-- Nose & Grin -->
    <ellipse cx="540" cy="1615" rx="24" ry="16" fill="#29150c"/>
    <path d="M 498 1648 Q 540 1685 582 1648" fill="none" stroke="#29150c" stroke-width="9" stroke-linecap="round"/>
  </g>

  <!-- 5. Cute Smiling Frog with Party Hat (Bottom-Center: 1500, 1500) -->
  <g id="animal_5_party_frog">
    <!-- Big Frog Eye Bumps -->
    <circle cx="1365" cy="1365" r="82" fill="url(#s35_frog)" stroke="#14532d" stroke-width="11"/>
    <circle cx="1635" cy="1365" r="82" fill="url(#s35_frog)" stroke="#14532d" stroke-width="11"/>
    <!-- Frog Head -->
    <ellipse cx="1500" cy="1545" rx="245" ry="185" fill="url(#s35_frog)" stroke="#14532d" stroke-width="12"/>
    <!-- Big Cute Eyes -->
    <circle cx="1365" cy="1365" r="46" fill="#ffffff" stroke="#14532d" stroke-width="7"/>
    <circle cx="1365" cy="1365" r="24" fill="#0f172a"/>
    <circle cx="1357" cy="1357" r="8" fill="#ffffff"/>
    <circle cx="1635" cy="1365" r="46" fill="#ffffff" stroke="#14532d" stroke-width="7"/>
    <circle cx="1635" cy="1365" r="24" fill="#0f172a"/>
    <circle cx="1627" cy="1357" r="8" fill="#ffffff"/>
    <!-- Blush & Wide Happy Frog Smile -->
    <ellipse cx="1335" cy="1565" rx="38" ry="20" fill="#fb7185" opacity="0.72"/>
    <ellipse cx="1665" cy="1565" rx="38" ry="20" fill="#fb7185" opacity="0.72"/>
    <path d="M 1395 1545 Q 1500 1655 1605 1545" fill="none" stroke="#14532d" stroke-width="11" stroke-linecap="round"/>
    <!-- Cute Striped Party Hat Between Eyes -->
    <path d="M 1500 1165 L 1575 1355 Q 1500 1378 1425 1355 Z" fill="url(#s35_teal)" stroke="#0f766e" stroke-width="10" stroke-linejoin="round"/>
    <circle cx="1500" cy="1155" r="26" fill="url(#s35_gold)" stroke="#78350f" stroke-width="7"/>
  </g>

  <!-- 6. Happy Duckling Wearing Party Scarf & Crown (Bottom-Right: 2460, 1500) -->
  <g id="animal_6_party_duckling">
    <ellipse cx="2460" cy="1525" rx="225" ry="205" fill="url(#s35_gold)" stroke="#78350f" stroke-width="12"/>
    <!-- Eyes & Blush -->
    <circle cx="2365" cy="1485" r="24" fill="#29150c"/>
    <circle cx="2358" cy="1477" r="8" fill="#ffffff"/>
    <circle cx="2555" cy="1485" r="24" fill="#29150c"/>
    <circle cx="2548" cy="1477" r="8" fill="#ffffff"/>
    <ellipse cx="2315" cy="1545" rx="34" ry="18" fill="#fb7185" opacity="0.7"/>
    <ellipse cx="2605" cy="1545" rx="34" ry="18" fill="#fb7185" opacity="0.7"/>
    <!-- Cute Orange Duck Bill -->
    <ellipse cx="2460" cy="1565" rx="68" ry="38" fill="#f97316" stroke="#7c2d12" stroke-width="9"/>
    <path d="M 2418 1568 Q 2460 1595 2502 1568" fill="none" stroke="#7c2d12" stroke-width="7" stroke-linecap="round"/>
    <!-- Festive Pink Party Scarf -->
    <path d="M 2275 1675 Q 2460 1765 2645 1675 L 2655 1745 Q 2460 1835 2265 1745 Z" fill="url(#s35_pink)" stroke="#831843" stroke-width="10" stroke-linejoin="round"/>
    <!-- Mini Crown -->
    <path d="M 2395 1335 L 2385 1245 L 2435 1285 L 2460 1225 L 2485 1285 L 2535 1245 L 2525 1335 Z" fill="url(#s35_pink)" stroke="#831843" stroke-width="9" stroke-linejoin="round"/>
  </g>
`;
  return wrapSvg(defs, body);
}

const ASSETS = [
  { id: 'S31', file: 'S31_cute_kawaii_cat_wearing_party_hat_champagne_hero_vector.svg', build: buildS31 },
  { id: 'S32', file: 'S32_funny_chubby_penguin_popping_confetti_cannon_hero_vector.svg', build: buildS32 },
  { id: 'S33', file: 'S33_cute_kawaii_new_year_mascot_faces_stickers_set_vector.svg', build: buildS33 },
  { id: 'S34', file: 'S34_cute_shiba_dog_riding_firework_rocket_hero_vector.svg', build: buildS34 },
  { id: 'S35', file: 'S35_cute_kawaii_party_animals_celebration_set_vector.svg', build: buildS35 },
];

const filterIds = process.argv.slice(2).map((s) => s.toUpperCase());
const targets = filterIds.length ? ASSETS.filter((a) => filterIds.includes(a.id)) : ASSETS;

async function main() {
  for (const item of targets) {
    const svg = item.build();
    if (/<text\b|<tspan\b|<image\b|<filter\b|<script\b|<foreignObject\b|<style\b/i.test(svg)) {
      throw new Error(`Compliance failure in ${item.file}: forbidden tag detected!`);
    }
    const outPath = path.join(OUT_DIR, item.file);
    fs.writeFileSync(outPath, svg, 'utf8');
    const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
    console.log(`Generated ${item.file} (${kb} KB)`);
  }

  if (!CHROME_PATH) {
    console.log('Chrome/Edge not found; skipping PNG previews.');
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
