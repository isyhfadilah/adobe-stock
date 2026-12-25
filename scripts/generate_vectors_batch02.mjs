import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_02');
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

function softEllipseShadow(cx, cy, rx, ry, layers = 6, color = '#0f172a', maxOp = 0.085) {
  let out = '';
  for (let i = layers; i >= 1; i--) {
    const s = 1 + i * 0.08;
    const op = (maxOp * (1 - (i - 1) / (layers + 1))).toFixed(3);
    out += `    <ellipse cx="${cx}" cy="${cy}" rx="${(rx * s).toFixed(1)}" ry="${(ry * s).toFixed(1)}" fill="${color}" opacity="${op}"/>\n`;
  }
  return out;
}

// ============================================================================
// S06: Gray PVC T-Joint Pipe Fitting (Closest Upgraded Cousin)
// ============================================================================
function buildS06() {
  const defs = `
    <radialGradient id="s06_bg" cx="50%" cy="46%" r="65%">
      <stop offset="0%" stop-color="#f3f6f9"/>
      <stop offset="65%" stop-color="#e1e7ee"/>
      <stop offset="100%" stop-color="#cbd4de"/>
    </radialGradient>
    <linearGradient id="s06_pvc_h" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#5d6670"/>
      <stop offset="18%" stop-color="#9ca6b0"/>
      <stop offset="36%" stop-color="#cfd6dd"/>
      <stop offset="56%" stop-color="#8b95a0"/>
      <stop offset="82%" stop-color="#69737e"/>
      <stop offset="100%" stop-color="#4c545e"/>
    </linearGradient>
    <linearGradient id="s06_pvc_v" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#636d77"/>
      <stop offset="20%" stop-color="#aeb7c0"/>
      <stop offset="38%" stop-color="#d5dce3"/>
      <stop offset="62%" stop-color="#87919c"/>
      <stop offset="86%" stop-color="#636d78"/>
      <stop offset="100%" stop-color="#485059"/>
    </linearGradient>
    <linearGradient id="s06_bore" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#1e242b"/>
      <stop offset="55%" stop-color="#37404a"/>
      <stop offset="100%" stop-color="#57616c"/>
    </linearGradient>
    <linearGradient id="s06_rim_top" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#7c8691"/>
      <stop offset="40%" stop-color="#dde3e9"/>
      <stop offset="100%" stop-color="#636d77"/>
    </linearGradient>`;

  const body = `
  <g id="studio_bg">
    <rect width="${W}" height="${H}" fill="url(#s06_bg)"/>
    <line x1="0" y1="1580" x2="${W}" y2="1580" stroke="#94a3b8" stroke-width="2" opacity="0.28"/>
  </g>

  <!-- DIRECTIONAL AQUA FLOW CHEVRONS (Pure Geometry, Zero Text) -->
  <g id="flow_indicators" fill="none" stroke="#0ea5e9" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity="0.72">
    <!-- Top Inflow -->
    <polyline points="1595,215 1660,280 1725,215"/>
    <polyline points="1595,270 1660,335 1725,270" opacity="0.45"/>
    <!-- Left Branch Outflow -->
    <polyline points="785,935 720,1000 785,1065"/>
    <polyline points="840,935 775,1000 840,1065" opacity="0.45"/>
    <!-- Bottom Outflow -->
    <polyline points="1595,1680 1660,1745 1725,1680"/>
    <polyline points="1595,1735 1660,1800 1725,1735" opacity="0.45"/>
  </g>

  <!-- GROUND CONTACT SHADOW -->
  <g id="ground_shadow">
${softEllipseShadow(1590, 1575, 420, 68, 7, '#1e293b', 0.08)}
  </g>

  <!-- PVC T-JOINT PIPE FITTING -->
  <g id="pvc_tee_fitting">
    <!-- Vertical Main Barrel -->
    <rect x="1420" y="540" width="480" height="920" fill="url(#s06_pvc_h)" stroke="#47505a" stroke-width="4"/>

    <!-- Bottom Socket Hub Collar -->
    <path d="M 1388 1345 L 1932 1345 L 1932 1535 A 272 52 0 0 1 1388 1535 Z" fill="url(#s06_pvc_h)" stroke="#47505a" stroke-width="4"/>
    <!-- Bottom Hub Bevel Step -->
    <polygon points="1420,1315 1900,1315 1932,1345 1388,1345" fill="url(#s06_pvc_h)" stroke="#47505a" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M 1392 1345 Q 1660 1372 1928 1345" fill="none" stroke="#e2e8f0" stroke-width="4" opacity="0.65"/>

    <!-- Top Socket Hub Collar -->
    <rect x="1388" y="425" width="544" height="195" fill="url(#s06_pvc_h)" stroke="#47505a" stroke-width="4"/>
    <!-- Top Chamfered Shoulder into Main Barrel -->
    <polygon points="1388,620 1932,620 1900,652 1420,652" fill="#5b646e" stroke="#47505a" stroke-width="3"/>
    <!-- Top Elliptical Rim & Inner Bore -->
    <ellipse cx="1660" cy="425" rx="272" ry="56" fill="url(#s06_rim_top)" stroke="#47505a" stroke-width="4"/>
    <ellipse cx="1660" cy="425" rx="224" ry="40" fill="url(#s06_bore)" stroke="#333b44" stroke-width="3"/>
    <path d="M 1455 438 A 210 34 0 0 1 1865 438" fill="none" stroke="#181d22" stroke-width="5" opacity="0.75"/>

    <!-- Horizontal Left Branch Barrel -->
    <rect x="1080" y="760" width="460" height="480" fill="url(#s06_pvc_v)" stroke="#47505a" stroke-width="4"/>
    <!-- Molded Saddle Fillet Curve where Branch meets Main Barrel -->
    <path d="M 1490 740 Q 1555 1000 1490 1260" fill="none" stroke="#d5dce3" stroke-width="6" opacity="0.45"/>
    <path d="M 1502 745 Q 1567 1000 1502 1255" fill="none" stroke="#47505a" stroke-width="3.5" opacity="0.5"/>

    <!-- Left Branch Socket Hub Collar -->
    <rect x="945" y="728" width="195" height="544" fill="url(#s06_pvc_v)" stroke="#47505a" stroke-width="4"/>
    <!-- Shoulder Step -->
    <polygon points="1140,728 1172,760 1172,1240 1140,1272" fill="#5e6771" stroke="#47505a" stroke-width="3"/>
    <!-- Left Open Elliptical Face & Dark Bore -->
    <ellipse cx="945" cy="1000" rx="68" ry="272" fill="url(#s06_rim_top)" stroke="#47505a" stroke-width="4"/>
    <ellipse cx="945" cy="1000" rx="46" ry="222" fill="url(#s06_bore)" stroke="#333b44" stroke-width="3.5"/>
    <!-- Inner Socket Stop Ledge -->
    <path d="M 962 810 A 42 195 0 0 1 962 1190" fill="none" stroke="#646f7a" stroke-width="5" opacity="0.55"/>

    <!-- Subtle Molded Center Rib Specular Highlights -->
    <rect x="1558" y="665" width="38" height="635" rx="19" fill="#ffffff" opacity="0.22"/>
    <rect x="1185" y="882" width="290" height="36" rx="18" fill="#ffffff" opacity="0.24"/>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S07: Copper 90-Degree Pipe Elbow & Brass Ball Valve with Red Handle
// ============================================================================
function buildS07() {
  const defs = `
    <radialGradient id="s07_bg" cx="50%" cy="46%" r="65%">
      <stop offset="0%" stop-color="#faf6ee"/>
      <stop offset="65%" stop-color="#efe8da"/>
      <stop offset="100%" stop-color="#dfd5c3"/>
    </radialGradient>
    <linearGradient id="s07_copper_v" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#7c3e1d"/>
      <stop offset="22%" stop-color="#e39262"/>
      <stop offset="40%" stop-color="#ffd0b0"/>
      <stop offset="65%" stop-color="#b96436"/>
      <stop offset="88%" stop-color="#87431f"/>
      <stop offset="100%" stop-color="#5c2b12"/>
    </linearGradient>
    <linearGradient id="s07_copper_h" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#7c3e1d"/>
      <stop offset="24%" stop-color="#e39262"/>
      <stop offset="42%" stop-color="#ffd0b0"/>
      <stop offset="68%" stop-color="#b96436"/>
      <stop offset="100%" stop-color="#5c2b12"/>
    </linearGradient>
    <linearGradient id="s07_brass_v" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#7c5612"/>
      <stop offset="20%" stop-color="#f2d27a"/>
      <stop offset="38%" stop-color="#fff0bc"/>
      <stop offset="66%" stop-color="#c99835"/>
      <stop offset="90%" stop-color="#8c6318"/>
      <stop offset="100%" stop-color="#5e400b"/>
    </linearGradient>
    <linearGradient id="s07_red_handle" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#991b1b"/>
      <stop offset="26%" stop-color="#ef4444"/>
      <stop offset="45%" stop-color="#fca5a5"/>
      <stop offset="65%" stop-color="#dc2626"/>
      <stop offset="100%" stop-color="#7f1d1d"/>
    </linearGradient>
    <linearGradient id="s07_steel" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#475569"/>
      <stop offset="35%" stop-color="#e2e8f0"/>
      <stop offset="70%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#334155"/>
    </linearGradient>`;

  const body = `
  <g id="warm_studio_bg">
    <rect width="${W}" height="${H}" fill="url(#s07_bg)"/>
  </g>

  <!-- SOFT CONTACT SHADOWS -->
  <g id="shadows" opacity="0.14">
    <rect x="280" y="965" width="1660" height="190" rx="28" fill="#423322"/>
    <path d="M 1920 1055 A 360 360 0 0 1 2280 1415 L 2280 1720" fill="none" stroke="#423322" stroke-width="195" stroke-linecap="butt"/>
  </g>

  <!-- COPPER PIPE ASSEMBLY -->
  <g id="copper_pipes">
    <!-- Left Horizontal Copper Pipe -->
    <rect x="260" y="935" width="540" height="190" fill="url(#s07_copper_v)" stroke="#5c2b12" stroke-width="4"/>
    <!-- Left Open Pipe End Rim -->
    <ellipse cx="260" cy="1030" rx="26" ry="95" fill="#7c3e1d" stroke="#5c2b12" stroke-width="4"/>
    <ellipse cx="260" cy="1030" rx="14" ry="72" fill="#2d1508"/>

    <!-- Middle Copper Pipe Segment -->
    <rect x="1500" y="935" width="420" height="190" fill="url(#s07_copper_v)" stroke="#5c2b12" stroke-width="4"/>

    <!-- 90-Degree Swept Copper Elbow Bend -->
    <path d="M 1915 1030 A 350 350 0 0 1 2265 1380" fill="none" stroke="#5c2b12" stroke-width="202"/>
    <path d="M 1915 1030 A 350 350 0 0 1 2265 1380" fill="none" stroke="url(#s07_copper_v)" stroke-width="194"/>
    <!-- Specular Curved Highlight on Elbow -->
    <path d="M 1920 990 A 390 390 0 0 1 2305 1375" fill="none" stroke="#ffd8bc" stroke-width="26" opacity="0.55" stroke-linecap="round"/>

    <!-- Elbow Entry & Exit Flared Solder Collars -->
    <rect x="1875" y="916" width="68" height="228" rx="14" fill="url(#s07_copper_v)" stroke="#5c2b12" stroke-width="4"/>
    <rect x="2151" y="1352" width="228" height="68" rx="14" fill="url(#s07_copper_h)" stroke="#5c2b12" stroke-width="4"/>

    <!-- Vertical Downward Copper Pipe Tail -->
    <rect x="2170" y="1420" width="190" height="310" fill="url(#s07_copper_h)" stroke="#5c2b12" stroke-width="4"/>
    <ellipse cx="2265" cy="1730" rx="95" ry="26" fill="#7c3e1d" stroke="#5c2b12" stroke-width="4"/>
    <ellipse cx="2265" cy="1730" rx="72" ry="14" fill="#2d1508"/>
  </g>

  <!-- SATIN BRASS BALL VALVE -->
  <g id="brass_ball_valve">
    <!-- Left Hex Compression Nut -->
    <rect x="780" y="880" width="145" height="300" rx="18" fill="url(#s07_brass_v)" stroke="#5e400b" stroke-width="4"/>
    <line x1="784" y1="955" x2="921" y2="955" stroke="#5e400b" stroke-width="3.5" opacity="0.65"/>
    <line x1="784" y1="1105" x2="921" y2="1105" stroke="#5e400b" stroke-width="3.5" opacity="0.65"/>

    <!-- Right Hex Compression Nut -->
    <rect x="1375" y="880" width="145" height="300" rx="18" fill="url(#s07_brass_v)" stroke="#5e400b" stroke-width="4"/>
    <line x1="1379" y1="955" x2="1516" y2="955" stroke="#5e400b" stroke-width="3.5" opacity="0.65"/>
    <line x1="1379" y1="1105" x2="1516" y2="1105" stroke="#5e400b" stroke-width="3.5" opacity="0.65"/>

    <!-- Central Forged Brass Valve Body -->
    <rect x="925" y="852" width="450" height="356" rx="46" fill="url(#s07_brass_v)" stroke="#5e400b" stroke-width="4.5"/>
    <!-- Machined Body Center Seam -->
    <line x1="1250" y1="855" x2="1250" y2="1205" stroke="#5e400b" stroke-width="4" opacity="0.55"/>
    <line x1="1256" y1="855" x2="1256" y2="1205" stroke="#fff3c7" stroke-width="3" opacity="0.65"/>

    <!-- Top Valve Stem Tower & Packing Nut -->
    <rect x="1070" y="690" width="160" height="170" rx="12" fill="url(#s07_brass_v)" stroke="#5e400b" stroke-width="4"/>
    <rect x="1048" y="640" width="204" height="62" rx="10" fill="url(#s07_brass_v)" stroke="#5e400b" stroke-width="4"/>
    <line x1="1100" y1="644" x2="1100" y2="698" stroke="#5e400b" stroke-width="3" opacity="0.6"/>
    <line x1="1200" y1="644" x2="1200" y2="698" stroke="#5e400b" stroke-width="3" opacity="0.6"/>

    <!-- Steel Valve Stem & Lock Nut -->
    <rect x="1115" y="555" width="70" height="85" fill="url(#s07_steel)" stroke="#334155" stroke-width="3.5"/>
    <rect x="1095" y="510" width="110" height="48" rx="8" fill="url(#s07_steel)" stroke="#334155" stroke-width="3.5"/>

    <!-- Steel Lever Bracket Arm -->
    <path d="M 1085 572 L 1365 572 L 1435 524 L 1435 588 L 1355 630 L 1085 630 Z" fill="url(#s07_steel)" stroke="#334155" stroke-width="4" stroke-linejoin="round"/>

    <!-- Crimson-Red Vinyl-Coated Lever Handle -->
    <rect x="1390" y="485" width="690" height="106" rx="53" fill="url(#s07_red_handle)" stroke="#7f1d1d" stroke-width="4.5"/>
    <!-- Specular Vinyl Highlight -->
    <rect x="1425" y="508" width="620" height="18" rx="9" fill="#ffffff" opacity="0.38"/>
    <!-- Pivot Bolt Cap -->
    <circle cx="1150" cy="600" r="22" fill="#e2e8f0" stroke="#334155" stroke-width="3.5"/>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S08: Industrial Flanged Steel Gate Valve (Deep Navy CAD Blueprint)
// ============================================================================
function buildS08() {
  const defs = `
    <linearGradient id="s08_bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#091526"/>
      <stop offset="55%" stop-color="#102540"/>
      <stop offset="100%" stop-color="#07111f"/>
    </linearGradient>
    <linearGradient id="s08_steel_v" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#334e68"/>
      <stop offset="22%" stop-color="#829ab1"/>
      <stop offset="42%" stop-color="#bcccdc"/>
      <stop offset="72%" stop-color="#486581"/>
      <stop offset="100%" stop-color="#243b53"/>
    </linearGradient>
    <linearGradient id="s08_steel_h" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#243b53"/>
      <stop offset="28%" stop-color="#9fb3c8"/>
      <stop offset="52%" stop-color="#d9e2ec"/>
      <stop offset="78%" stop-color="#486581"/>
      <stop offset="100%" stop-color="#1c2f42"/>
    </linearGradient>
    <linearGradient id="s08_yellow" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#a16207"/>
      <stop offset="25%" stop-color="#facc15"/>
      <stop offset="48%" stop-color="#fef08a"/>
      <stop offset="78%" stop-color="#ca8a04"/>
      <stop offset="100%" stop-color="#713f12"/>
    </linearGradient>`;

  let grid = '';
  for (let x = 0; x <= W; x += 60) {
    const major = x % 300 === 0;
    grid += `    <line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#38bdf8" stroke-width="${major ? 1.8 : 0.7}" opacity="${major ? 0.16 : 0.06}"/>\n`;
  }
  for (let y = 0; y <= H; y += 60) {
    const major = y % 300 === 0;
    grid += `    <line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#38bdf8" stroke-width="${major ? 1.8 : 0.7}" opacity="${major ? 0.16 : 0.06}"/>\n`;
  }

  // Flange bolts helper
  function flangeBolts(xFlange, side) {
    const ys = [1015, 1140, 1460, 1585];
    let out = '';
    for (const y of ys) {
      const bx = side === 'left' ? xFlange - 46 : xFlange + 68;
      out += `
      <rect x="${bx}" y="${y - 18}" width="46" height="36" rx="5" fill="url(#s08_steel_v)" stroke="#102a43" stroke-width="2.5"/>
      <rect x="${side === 'left' ? xFlange + 68 : xFlange - 46}" y="${y - 14}" width="32" height="28" rx="4" fill="url(#s08_steel_v)" stroke="#102a43" stroke-width="2.5"/>`;
    }
    return out;
  }

  // Threaded stem grooves
  let stemThreads = '';
  for (let y = 415; y <= 635; y += 16) {
    stemThreads += `      <line x1="1464" y1="${y}" x2="1536" y2="${y + 6}" stroke="#102a43" stroke-width="3.5" opacity="0.65"/>\n`;
  }

  const body = `
  <g id="blueprint_bg">
    <rect width="${W}" height="${H}" fill="url(#s08_bg)"/>
${grid}
    <rect x="80" y="80" width="2840" height="1840" fill="none" stroke="#38bdf8" stroke-width="2.5" opacity="0.35"/>
    <rect x="96" y="96" width="2808" height="1808" fill="none" stroke="#38bdf8" stroke-width="1" opacity="0.2"/>
  </g>

  <!-- CAD AXES & DIMENSION LINES (Pure Geometry) -->
  <g id="cad_guides" stroke="#38bdf8" stroke-width="2" opacity="0.45">
    <line x1="1500" y1="160" x2="1500" y2="1840" stroke-dasharray="18 10"/>
    <line x1="420" y1="1300" x2="2580" y2="1300" stroke-dasharray="18 10"/>
    <!-- Total Height Dimension Bar on Left -->
    <line x1="560" y1="310" x2="560" y2="1655"/>
    <line x1="540" y1="310" x2="1040" y2="310"/>
    <line x1="540" y1="1655" x2="860" y2="1655"/>
    <polygon points="560,310 550,338 570,338" fill="#38bdf8"/>
    <polygon points="560,1655 550,1627 570,1627" fill="#38bdf8"/>
    <!-- Width Dimension Bar on Bottom -->
    <line x1="880" y1="1760" x2="2120" y2="1760"/>
    <line x1="880" y1="1665" x2="880" y2="1780"/>
    <line x1="2120" y1="1665" x2="2120" y2="1780"/>
    <polygon points="880,1760 908,1750 908,1770" fill="#38bdf8"/>
    <polygon points="2120,1760 2092,1750 2092,1770" fill="#38bdf8"/>
  </g>

  <!-- INDUSTRIAL FLANGED GATE VALVE -->
  <g id="gate_valve">
    <!-- Left & Right Pipe Necks -->
    <rect x="945" y="1090" width="1110" height="420" fill="url(#s08_steel_v)" stroke="#102a43" stroke-width="4"/>

    <!-- Central Cast-Steel Spherical/Cylindrical Valve Body -->
    <rect x="1165" y="980" width="670" height="640" rx="95" fill="url(#s08_steel_v)" stroke="#9fb3c8" stroke-width="4"/>
    <!-- Structural Cast Ribs -->
    <rect x="1215" y="1145" width="570" height="36" rx="18" fill="#243b53" stroke="#9fb3c8" stroke-width="2"/>
    <rect x="1215" y="1419" width="570" height="36" rx="18" fill="#243b53" stroke="#9fb3c8" stroke-width="2"/>
    <!-- Center Gate Chamber Emblem Ring -->
    <circle cx="1500" cy="1300" r="115" fill="url(#s08_steel_h)" stroke="#d9e2ec" stroke-width="4"/>
    <circle cx="1500" cy="1300" r="72" fill="#1c2f42" stroke="#38bdf8" stroke-width="2.5" opacity="0.7"/>

    <!-- Left Heavy Pipe Flange -->
    <rect x="880" y="945" width="76" height="710" rx="12" fill="url(#s08_steel_v)" stroke="#d9e2ec" stroke-width="4"/>
    ${flangeBolts(880, 'left')}

    <!-- Right Heavy Pipe Flange -->
    <rect x="2044" y="945" width="76" height="710" rx="12" fill="url(#s08_steel_v)" stroke="#d9e2ec" stroke-width="4"/>
    ${flangeBolts(2044, 'right')}

    <!-- Upper Bolted Bonnet Flange -->
    <rect x="1210" y="910" width="580" height="76" rx="12" fill="url(#s08_steel_h)" stroke="#d9e2ec" stroke-width="4"/>
    <!-- Bonnet Flange Bolts -->
    <rect x="1245" y="882" width="44" height="28" rx="4" fill="url(#s08_steel_h)" stroke="#102a43" stroke-width="2.5"/>
    <rect x="1360" y="882" width="44" height="28" rx="4" fill="url(#s08_steel_h)" stroke="#102a43" stroke-width="2.5"/>
    <rect x="1596" y="882" width="44" height="28" rx="4" fill="url(#s08_steel_h)" stroke="#102a43" stroke-width="2.5"/>
    <rect x="1711" y="882" width="44" height="28" rx="4" fill="url(#s08_steel_h)" stroke="#102a43" stroke-width="2.5"/>

    <!-- Tapered Yoke / Bonnet Neck -->
    <polygon points="1310,910 1690,910 1615,690 1385,690" fill="url(#s08_steel_h)" stroke="#d9e2ec" stroke-width="4" stroke-linejoin="round"/>
    <!-- Packing Gland Collar -->
    <rect x="1365" y="635" width="270" height="58" rx="10" fill="url(#s08_steel_h)" stroke="#d9e2ec" stroke-width="3.5"/>

    <!-- Rising Threaded Spindle / Stem -->
    <rect x="1464" y="385" width="72" height="250" fill="url(#s08_steel_h)" stroke="#102a43" stroke-width="3.5"/>
    <g id="stem_threads">
${stemThreads}
    </g>

    <!-- SAFETY-YELLOW INDUSTRIAL HANDWHEEL (Top Side Profile) -->
    <!-- Spokes & Hub -->
    <rect x="1080" y="365" width="840" height="36" rx="18" fill="url(#s08_yellow)" stroke="#713f12" stroke-width="3.5"/>
    <rect x="1430" y="325" width="140" height="92" rx="18" fill="url(#s08_yellow)" stroke="#713f12" stroke-width="4"/>
    <!-- Heavy Outer Rim -->
    <rect x="1040" y="310" width="920" height="72" rx="36" fill="url(#s08_yellow)" stroke="#fef08a" stroke-width="4"/>
    <rect x="1075" y="328" width="850" height="16" rx="8" fill="#ffffff" opacity="0.4"/>
    <!-- Top Stem Cap Nut -->
    <rect x="1456" y="275" width="88" height="38" rx="8" fill="url(#s08_steel_h)" stroke="#d9e2ec" stroke-width="3"/>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S09: Under-Sink P-Trap Plumbing Drainage Cutaway Diagram
// ============================================================================
function buildS09() {
  const defs = `
    <linearGradient id="s09_bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f2f7f8"/>
      <stop offset="60%" stop-color="#e3eef1"/>
      <stop offset="100%" stop-color="#d2e2e7"/>
    </linearGradient>
    <linearGradient id="s09_abs_h" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#cbd5e1"/>
      <stop offset="25%" stop-color="#ffffff"/>
      <stop offset="62%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#94a3b8"/>
    </linearGradient>
    <linearGradient id="s09_abs_v" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#cbd5e1"/>
      <stop offset="26%" stop-color="#ffffff"/>
      <stop offset="66%" stop-color="#e2e8f0"/>
      <stop offset="100%" stop-color="#94a3b8"/>
    </linearGradient>
    <linearGradient id="s09_chrome" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#64748b"/>
      <stop offset="28%" stop-color="#e2e8f0"/>
      <stop offset="50%" stop-color="#ffffff"/>
      <stop offset="78%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#475569"/>
    </linearGradient>
    <linearGradient id="s09_water" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.82"/>
      <stop offset="50%" stop-color="#0284c7" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="#0369a1" stop-opacity="0.94"/>
    </linearGradient>`;

  let grid = '';
  for (let x = 0; x <= W; x += 80) {
    grid += `    <line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#0284c7" stroke-width="1" opacity="0.06"/>\n`;
  }
  for (let y = 0; y <= H; y += 80) {
    grid += `    <line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#0284c7" stroke-width="1" opacity="0.06"/>\n`;
  }

  // Ribbed chrome slip-nut helper (horizontal)
  function slipNutH(cx, cy, w = 232, h = 68) {
    let ribs = '';
    for (let x = cx - w / 2 + 24; x <= cx + w / 2 - 24; x += 28) {
      ribs += `      <line x1="${x}" y1="${cy - h / 2 + 6}" x2="${x}" y2="${cy + h / 2 - 6}" stroke="#475569" stroke-width="4" opacity="0.45"/>\n`;
    }
    return `
      <g>
        <rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="12" fill="url(#s09_chrome)" stroke="#334155" stroke-width="3.5"/>
${ribs}
      </g>`;
  }

  // Ribbed chrome slip-nut helper (vertical)
  function slipNutV(cx, cy, w = 68, h = 232) {
    let ribs = '';
    for (let y = cy - h / 2 + 24; y <= cy + h / 2 - 24; y += 28) {
      ribs += `      <line x1="${cx - w / 2 + 6}" y1="${y}" x2="${cx + w / 2 - 6}" y2="${y}" stroke="#475569" stroke-width="4" opacity="0.45"/>\n`;
    }
    return `
      <g>
        <rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="12" fill="url(#s09_chrome)" stroke="#334155" stroke-width="3.5"/>
${ribs}
      </g>`;
  }

  const body = `
  <g id="drafting_bg">
    <rect width="${W}" height="${H}" fill="url(#s09_bg)"/>
${grid}
    <!-- Architectural Wall Cross-Section on Right -->
    <rect x="2420" y="0" width="580" height="${H}" fill="#cbd5e1" opacity="0.55"/>
    <line x1="2420" y1="0" x2="2420" y2="${H}" stroke="#64748b" stroke-width="5"/>
    <!-- Sink Basin Countertop Edge on Top Left -->
    <path d="M 480 260 Q 980 390 1480 260 L 1480 210 L 480 210 Z" fill="#ffffff" stroke="#64748b" stroke-width="4"/>
  </g>

  <!-- P-TRAP DRAINAGE SYSTEM -->
  <g id="p_trap_assembly">
    <!-- Sink Drain Strainer Cup -->
    <polygon points="820,310 1140,310 1070,455 890,455" fill="url(#s09_chrome)" stroke="#334155" stroke-width="4"/>

    <!-- Vertical Tailpiece Pipe -->
    <rect x="900" y="455" width="160" height="745" fill="url(#s09_abs_h)" stroke="#475569" stroke-width="4"/>

    <!-- Curved U-Bend P-Trap Outer Shell -->
    <path d="M 980 1200 A 295 295 0 0 0 1570 1200 L 1570 1110 A 210 210 0 0 1 1780 900 L 2430 900" fill="none" stroke="#475569" stroke-width="172" stroke-linecap="butt"/>
    <path d="M 980 1200 A 295 295 0 0 0 1570 1200 L 1570 1110 A 210 210 0 0 1 1780 900 L 2430 900" fill="none" stroke="#f8fafc" stroke-width="160" stroke-linecap="butt"/>

    <!-- Inner Cutaway Pipe Cavity -->
    <path d="M 980 650 L 980 1200 A 295 295 0 0 0 1570 1200 L 1570 1110 A 210 210 0 0 1 1780 900 L 2380 900" fill="none" stroke="#cbd5e1" stroke-width="112" stroke-linecap="round"/>

    <!-- WATER SEAL INSIDE U-BEND (Clean Weir Level at y=1095 inside vertical pipe walls) -->
    <path d="M 980 1095 L 980 1200 A 295 295 0 0 0 1570 1200 L 1570 1095" fill="none" stroke="url(#s09_water)" stroke-width="108" stroke-linecap="butt"/>
    <!-- Water Surface Meniscus Lines -->
    <ellipse cx="980" cy="1095" rx="54" ry="11" fill="#7dd3fc" stroke="#0284c7" stroke-width="3"/>
    <ellipse cx="1570" cy="1095" rx="54" ry="11" fill="#7dd3fc" stroke="#0284c7" stroke-width="3"/>

    <!-- Crisp Directional Flow Arrows Inside Cutaway -->
    <g fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity="0.9">
      <!-- Down tailpiece -->
      <line x1="980" y1="730" x2="980" y2="850" stroke="#0284c7"/>
      <polyline points="955,825 980,855 1005,825" stroke="#0284c7"/>
      <!-- Through U-bend water seal -->
      <path d="M 1185 1472 A 295 295 0 0 0 1365 1472"/>
      <polyline points="1340,1455 1372,1470 1352,1498"/>
      <!-- Out wall waste arm -->
      <line x1="1940" y1="900" x2="2120" y2="900" stroke="#0284c7"/>
      <polyline points="2092,875 2124,900 2092,925" stroke="#0284c7"/>
    </g>

    <!-- Bottom Cleanout Plug Cap on U-Bend -->
    <rect x="1225" y="1560" width="100" height="46" rx="10" fill="url(#s09_chrome)" stroke="#334155" stroke-width="3.5"/>

    <!-- Chrome Slip-Joint Compression Nuts -->
    ${slipNutH(980, 480, 210, 56)}
    ${slipNutH(980, 1140, 218, 62)}
    ${slipNutH(1570, 1140, 218, 62)}
    ${slipNutV(1820, 900, 62, 218)}

    <!-- Chrome Wall Escutcheon Flange -->
    <rect x="2378" y="765" width="46" height="270" rx="14" fill="url(#s09_chrome)" stroke="#334155" stroke-width="4"/>
  </g>
`;
  return wrapSvg(defs, body);
}

// ============================================================================
// S10: Brass Pipe Manifold & Analog Pressure Gauge (Dark Technical Studio)
// ============================================================================
function buildS10() {
  const defs = `
    <radialGradient id="s10_bg" cx="50%" cy="44%" r="65%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="60%" stop-color="#111827"/>
      <stop offset="100%" stop-color="#070b14"/>
    </radialGradient>
    <linearGradient id="s10_brass_v" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#7c5612"/>
      <stop offset="22%" stop-color="#f2d27a"/>
      <stop offset="40%" stop-color="#fff0bc"/>
      <stop offset="68%" stop-color="#c99835"/>
      <stop offset="100%" stop-color="#5e400b"/>
    </linearGradient>
    <linearGradient id="s10_brass_h" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#7c5612"/>
      <stop offset="24%" stop-color="#f2d27a"/>
      <stop offset="44%" stop-color="#fff0bc"/>
      <stop offset="72%" stop-color="#c99835"/>
      <stop offset="100%" stop-color="#5e400b"/>
    </linearGradient>
    <linearGradient id="s10_chrome" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="35%" stop-color="#94a3b8"/>
      <stop offset="70%" stop-color="#475569"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </linearGradient>
    <radialGradient id="s10_dial" cx="50%" cy="46%" r="55%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="82%" stop-color="#e2e8f0"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </radialGradient>`;

  // Radial gauge tick marks (225 deg to -45 deg = 270 deg sweep, pure geometry)
  let ticks = '';
  const cx = 1500;
  const cy = 585;
  const totalTicks = 24;
  for (let i = 0; i <= totalTicks; i++) {
    const deg = 135 + (i / totalTicks) * 270;
    const rad = (deg * Math.PI) / 180;
    const major = i % 4 === 0;
    const rOut = 218;
    const rIn = major ? 180 : 198;
    const x1 = (cx + Math.cos(rad) * rIn).toFixed(1);
    const y1 = (cy + Math.sin(rad) * rIn).toFixed(1);
    const x2 = (cx + Math.cos(rad) * rOut).toFixed(1);
    const y2 = (cy + Math.sin(rad) * rOut).toFixed(1);
    ticks += `      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1e293b" stroke-width="${major ? 7 : 3.5}" stroke-linecap="round"/>\n`;
  }

  // 3 Manifold Outlet Ports with color-coded T-Handles
  const ports = [
    { x: 1030, color: '#0ea5e9', dark: '#0369a1' },
    { x: 1500, color: '#10b981', dark: '#047857' },
    { x: 1970, color: '#f59e0b', dark: '#b45309' },
  ];
  let portSvg = '';
  for (const p of ports) {
    portSvg += `
    <g id="port_${p.x}">
      <!-- Vertical Brass Outlet Branch -->
      <rect x="${p.x - 52}" y="1280" width="104" height="290" fill="url(#s10_brass_h)" stroke="#5e400b" stroke-width="3.5"/>
      <!-- Upper Hex Coupling Nut -->
      <rect x="${p.x - 78}" y="1272" width="156" height="62" rx="10" fill="url(#s10_brass_h)" stroke="#5e400b" stroke-width="3.5"/>
      <!-- Lower Compression Collar -->
      <rect x="${p.x - 72}" y="1520" width="144" height="58" rx="10" fill="url(#s10_brass_h)" stroke="#5e400b" stroke-width="3.5"/>
      <!-- Mini Shutoff Valve Body & Color-Coded Butterfly T-Handle -->
      <circle cx="${p.x}" cy="1425" r="46" fill="url(#s10_brass_v)" stroke="#5e400b" stroke-width="3.5"/>
      <rect x="${p.x - 105}" y="1403" width="210" height="44" rx="22" fill="${p.color}" stroke="${p.dark}" stroke-width="4"/>
      <rect x="${p.x - 86}" y="1412" width="172" height="10" rx="5" fill="#ffffff" opacity="0.35"/>
      <circle cx="${p.x}" cy="1425" r="14" fill="#e2e8f0" stroke="#334155" stroke-width="3"/>
    </g>`;
  }

  const body = `
  <g id="dark_studio_bg">
    <rect width="${W}" height="${H}" fill="url(#s10_bg)"/>
    <!-- Subtle technical horizontal horizon accent -->
    <line x1="200" y1="1185" x2="2800" y2="1185" stroke="#38bdf8" stroke-width="1.5" opacity="0.14"/>
  </g>

  <!-- BRASS HYDRONIC MANIFOLD BAR -->
  <g id="brass_manifold">
    <!-- Shadow -->
    <rect x="640" y="1105" width="1740" height="200" rx="28" fill="#02050a" opacity="0.45"/>

    <!-- Left Inlet Pipe & Union Nut -->
    <rect x="460" y="1115" width="220" height="140" fill="url(#s10_brass_v)" stroke="#5e400b" stroke-width="3.5"/>
    <rect x="625" y="1065" width="118" height="240" rx="14" fill="url(#s10_brass_v)" stroke="#5e400b" stroke-width="4"/>
    <line x1="629" y1="1125" x2="739" y2="1125" stroke="#5e400b" stroke-width="3" opacity="0.6"/>
    <line x1="629" y1="1245" x2="739" y2="1245" stroke="#5e400b" stroke-width="3" opacity="0.6"/>

    <!-- Main Machined Brass Manifold Header -->
    <rect x="743" y="1085" width="1514" height="200" rx="22" fill="url(#s10_brass_v)" stroke="#5e400b" stroke-width="4.5"/>
    <rect x="775" y="1125" width="1450" height="24" rx="12" fill="#ffffff" opacity="0.32"/>

    <!-- Right End-Cap Hex Plug -->
    <rect x="2257" y="1065" width="110" height="240" rx="14" fill="url(#s10_brass_v)" stroke="#5e400b" stroke-width="4"/>
    <rect x="2367" y="1125" width="52" height="120" rx="10" fill="url(#s10_brass_v)" stroke="#5e400b" stroke-width="3.5"/>

    <!-- 3 Downward Outlet Ports -->
${portSvg}
  </g>

  <!-- ANALOG PRESSURE GAUGE (CENTER TOP) -->
  <g id="pressure_gauge">
    <!-- Brass Gauge Stem & Hex Nut -->
    <rect x="1462" y="875" width="76" height="210" fill="url(#s10_brass_h)" stroke="#5e400b" stroke-width="3.5"/>
    <rect x="1434" y="1020" width="132" height="65" rx="10" fill="url(#s10_brass_h)" stroke="#5e400b" stroke-width="3.5"/>
    <rect x="1442" y="885" width="116" height="52" rx="8" fill="url(#s10_brass_h)" stroke="#5e400b" stroke-width="3.5"/>

    <!-- Gauge Shadow -->
    <circle cx="1518" cy="605" r="308" fill="#02050a" opacity="0.5"/>
    <!-- Polished Chrome Outer Bezel -->
    <circle cx="1500" cy="585" r="305" fill="url(#s10_chrome)" stroke="#f1f5f9" stroke-width="4"/>
    <circle cx="1500" cy="585" r="268" fill="#1e293b"/>
    <!-- White Instrument Dial Face -->
    <circle cx="1500" cy="585" r="254" fill="url(#s10_dial)"/>

    <!-- Color-Coded Pressure Zone Arcs (Green Safe -> Amber Caution -> Red High) -->
    <!-- Safe Green (135° to 285°) -->
    <path d="M 1358.6 726.4 A 200 200 0 0 1 1551.8 391.8" fill="none" stroke="#10b981" stroke-width="26"/>
    <!-- Caution Amber (285° to 355°) -->
    <path d="M 1551.8 391.8 A 200 200 0 0 1 1699.2 567.6" fill="none" stroke="#f59e0b" stroke-width="26"/>
    <!-- High Red (355° to 405°) -->
    <path d="M 1699.2 567.6 A 200 200 0 0 1 1641.4 726.4" fill="none" stroke="#ef4444" stroke-width="26"/>

    <!-- Radial Geometric Tick Marks -->
    <g id="gauge_ticks">
${ticks}
    </g>

    <!-- Crimson Pointer Needle (pointing to ~62% optimal pressure) -->
    <g transform="rotate(32 1500 585)">
      <polygon points="1488,635 1512,635 1504,388 1496,388" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/>
      <circle cx="1500" cy="585" r="28" fill="#1e293b" stroke="#94a3b8" stroke-width="5"/>
      <circle cx="1500" cy="585" r="10" fill="#e2e8f0"/>
    </g>

    <!-- Subtle Glass Lens Glare Arc -->
    <path d="M 1310 470 A 225 225 0 0 1 1660 440 Q 1500 510 1310 470 Z" fill="#ffffff" opacity="0.28"/>
  </g>
`;
  return wrapSvg(defs, body);
}

const ASSETS = [
  { id: 'S06', file: 'S06_pvc_tee_pipe_fitting_plumbing_vector.svg', build: buildS06 },
  { id: 'S07', file: 'S07_copper_pipe_elbow_ball_valve_vector.svg', build: buildS07 },
  { id: 'S08', file: 'S08_industrial_flanged_gate_valve_blueprint_vector.svg', build: buildS08 },
  { id: 'S09', file: 'S09_under_sink_p_trap_drainage_diagram_vector.svg', build: buildS09 },
  { id: 'S10', file: 'S10_water_pressure_gauge_manifold_vector.svg', build: buildS10 },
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
