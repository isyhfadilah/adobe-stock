import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_31');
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
// LOCKED MASTER STYLE BIBLE — "MODERN ROMANCE" GEOMETRIC FLAT COLLECTION
// (100% Isolated Pure Editable Assets — 0 Patterns — 0 Text Tags!)
// ============================================================================
const C = {
  plum: '#2B1429',      // Primary structural dark anchor
  plumMid: '#4A2146',   // Secondary deep tone
  crimson: '#D6334E',   // Hero romantic accent
  blush: '#F28CA2',     // Soft dusty rose
  coral: '#E56B4E',     // Warm editorial terracotta-coral
  cream: '#FAF3E8',     // Clean gallery cream neutral
  creamDark: '#EDE0CE', // Soft warm sand
  sage: '#2D7A62',      // Fresh botanical contrast
  sageLight: '#5BA38A', // Secondary botanical highlight
  gold: '#F4B942',      // Celebratory spark accent
};

function flatHeart(cx, cy, s, fillLeft, fillRight = null, rotDeg = 0) {
  const r = fillRight || fillLeft;
  return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rotDeg}) scale(${(s / 100).toFixed(3)})">
    <path d="M 0 -22 C 0 -62, -52 -78, -76 -42 C -98 -8, -72 42, 0 88 Z" fill="${fillLeft}"/>
    <path d="M 0 -22 C 0 -62, 52 -78, 76 -42 C 98 -8, 72 42, 0 88 Z" fill="${r}"/>
  </g>`;
}

function flatStar(cx, cy, r, fill) {
  const ir = r * 0.25;
  return `<path d="M ${cx} ${cy - r} Q ${cx} ${cy - ir} ${cx + r} ${cy} Q ${cx} ${cy + ir} ${cx} ${cy + r} Q ${cx} ${cy + ir} ${cx - r} ${cy} Q ${cx} ${cy - ir} ${cx} ${cy - r} Z" fill="${fill}"/>`;
}

function flatRose(cx, cy, r, cOuter = C.crimson, cMid = C.blush, cCore = C.gold) {
  return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)})">
    <circle cx="0" cy="0" r="${r}" fill="${cOuter}"/>
    <path d="M ${(-r * 0.85).toFixed(1)} 0 A ${(r * 0.85).toFixed(1)} ${(r * 0.85).toFixed(1)} 0 0 1 ${(r * 0.85).toFixed(1)} 0 Z" fill="${cMid}"/>
    <circle cx="0" cy="${(r * 0.12).toFixed(1)}" r="${(r * 0.56).toFixed(1)}" fill="${cOuter}"/>
    <path d="M 0 ${(-r * 0.42).toFixed(1)} A ${(r * 0.42).toFixed(1)} ${(r * 0.42).toFixed(1)} 0 1 0 0 ${(r * 0.42).toFixed(1)} Z" fill="${cMid}"/>
    <circle cx="0" cy="0" r="${(r * 0.24).toFixed(1)}" fill="${cCore}"/>
  </g>`;
}

function flatLeaf(x, y, len, wid, rotDeg, fillLeft = C.sage, fillRight = C.sageLight) {
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg})">
    <path d="M 0 0 C ${(-wid).toFixed(1)} ${(-len * 0.3).toFixed(1)}, ${(-wid * 0.9).toFixed(1)} ${(-len * 0.78).toFixed(1)}, 0 ${(-len).toFixed(1)} Z" fill="${fillLeft}"/>
    <path d="M 0 0 C ${(wid).toFixed(1)} ${(-len * 0.3).toFixed(1)}, ${(wid * 0.9).toFixed(1)} ${(-len * 0.78).toFixed(1)}, 0 ${(-len).toFixed(1)} Z" fill="${fillRight}"/>
  </g>`;
}

function scallopedSeal(cx, cy, outerR, innerR, lobes, fill) {
  const pts = [];
  const total = lobes * 2;
  for (let i = 0; i < total; i++) {
    const a = (i * Math.PI * 2) / total - Math.PI / 2;
    const rad = i % 2 === 0 ? outerR : innerR;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
}

// ============================================================================
// S151: LUXURY BOUTIQUE SHOPPING BAGS OVERFLOWING WITH ROSES & HEARTS HERO
// ============================================================================
function buildS151() {
  const body = `
  <g id="valentine_geometric_flat_boutique_shopping_bags_roses_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1775" rx="860" ry="52" fill="${C.creamDark}"/>

    <!-- BACK TALL PLUM BOUTIQUE BAG (Center-Left) -->
    <g id="bag_back_plum" transform="translate(1245, 1175)">
      <!-- Gold Arch Handles -->
      <path d="M -135 -445 L -135 -585 A 135 135 0 0 1 135 -585 L 135 -445" fill="none" stroke="${C.gold}" stroke-width="28" stroke-linecap="round"/>
      <!-- Peeking Tissue Paper & Botanical Roses -->
      <polygon points="-245,-445 -115,-645 45,-445" fill="${C.blush}"/>
      <polygon points="-45,-445 145,-615 245,-445" fill="${C.cream}"/>
      ${flatLeaf(-165, -455, 215, 52, -32, C.sage, C.sageLight)}
      ${flatRose(-65, -525, 76, C.crimson, C.blush, C.gold)}
      <!-- Main Bag Body -->
      <rect x="-325" y="-445" width="650" height="985" rx="28" fill="${C.plum}"/>
      <rect x="0" y="-445" width="325" height="985" rx="28" fill="${C.plumMid}"/>
      <!-- Gold Top Cuff & Eyelets -->
      <rect x="-325" y="-445" width="650" height="44" rx="14" fill="${C.gold}"/>
      <circle cx="-135" cy="-375" r="18" fill="${C.gold}"/>
      <circle cx="135" cy="-375" r="18" fill="${C.gold}"/>
      <!-- Editorial Cream Emblem -->
      <circle cx="0" cy="-35" r="155" fill="${C.cream}"/>
      ${flatHeart(0, -25, 96, C.crimson, C.coral)}
    </g>

    <!-- RIGHT WIDE CRIMSON/CORAL SHOPPING BAG -->
    <g id="bag_right_crimson" transform="translate(1785, 1345)">
      <!-- Cream Tissue & Roses Overflowing -->
      <polygon points="-265,-345 -95,-545 85,-345" fill="${C.cream}"/>
      <polygon points="-45,-345 145,-525 275,-345" fill="${C.gold}"/>
      ${flatLeaf(165, -355, 225, 56, 36, C.sage, C.sageLight)}
      ${flatLeaf(45, -365, 195, 48, 12, C.sageLight, C.sage)}
      ${flatRose(115, -425, 84, C.coral, C.blush, C.gold)}
      ${flatRose(-45, -395, 68, C.crimson, C.blush, C.gold)}
      <!-- Arch Handles -->
      <path d="M -125 -345 L -125 -475 A 125 125 0 0 1 125 -475 L 125 -345" fill="none" stroke="${C.plum}" stroke-width="26" stroke-linecap="round"/>
      <!-- Bag Body (Split Crimson / Coral) -->
      <rect x="-345" y="-345" width="690" height="725" rx="28" fill="${C.crimson}"/>
      <path d="M 0 -345 L 317 -345 Q 345 -345 345 -317 L 345 352 Q 345 380 317 380 L 0 380 Z" fill="${C.coral}"/>
      <!-- Vertical Gold Ribbon & Geometric Bow -->
      <rect x="-36" y="-345" width="72" height="725" fill="${C.gold}"/>
      <path d="M 0 -125 C -88 -215, -185 -145, -145 -78 C -108 -32, -38 -78, 0 -115 Z" fill="${C.cream}"/>
      <path d="M 0 -125 C 88 -215, 185 -145, 145 -78 C 108 -32, 38 -78, 0 -115 Z" fill="${C.blush}"/>
      <circle cx="0" cy="-118" r="34" fill="${C.plum}"/>
    </g>

    <!-- FRONT-LEFT SMALL BLUSH GIFT BAG -->
    <g id="bag_front_blush" transform="translate(1035, 1515)">
      <path d="M -82 -215 L -82 -305 A 82 82 0 0 1 82 -305 L 82 -215" fill="none" stroke="${C.gold}" stroke-width="22" stroke-linecap="round"/>
      <rect x="-215" y="-215" width="430" height="445" rx="24" fill="${C.blush}"/>
      <rect x="-215" y="-215" width="430" height="32" rx="12" fill="${C.cream}"/>
      ${flatHeart(0, 18, 92, C.plum, C.crimson)}
    </g>

    <!-- Floating Hearts & Sparkles -->
    ${flatHeart(1535, 425, 86, C.crimson, C.blush, -10)}
    ${flatHeart(2165, 685, 66, C.coral, C.gold, 14)}
    ${flatStar(915, 585, 52, C.gold)}
    ${flatStar(2085, 465, 48, C.gold)}
    ${flatStar(745, 1145, 40, C.gold)}
    <circle cx="1745" cy="345" r="18" fill="${C.blush}"/>
    <circle cx="2245" cy="1125" r="16" fill="${C.crimson}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S152: VINTAGE VALENTINE DELIVERY VAN WITH GIANT HEART & GIFTS HERO
// ============================================================================
function buildS152() {
  const wheel = (cx, cy, r) => `
    <g transform="translate(${cx},${cy})">
      <circle cx="0" cy="0" r="${r}" fill="${C.plum}"/>
      <circle cx="0" cy="0" r="${(r * 0.64).toFixed(1)}" fill="${C.cream}"/>
      <circle cx="0" cy="0" r="${(r * 0.38).toFixed(1)}" fill="${C.gold}"/>
      <circle cx="0" cy="0" r="${(r * 0.16).toFixed(1)}" fill="${C.plum}"/>
    </g>`;

  const body = `
  <g id="valentine_geometric_flat_gift_delivery_van_heart_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1765" rx="945" ry="48" fill="${C.creamDark}"/>

    <!-- ROOF RACK CARGO: GIANT SPLIT HEART & GIFT BOXES -->
    <g id="van_roof_cargo" transform="translate(1365, 865)">
      <!-- Stacked Gifts on Left Roof -->
      <rect x="-365" y="-115" width="215" height="175" rx="18" fill="${C.blush}"/>
      <rect x="-275" y="-115" width="38" height="175" fill="${C.gold}"/>
      <rect x="-365" y="-42" width="215" height="32" fill="${C.gold}"/>
      <rect x="-325" y="-225" width="145" height="112" rx="14" fill="${C.plum}"/>
      <rect x="-268" y="-225" width="30" height="112" fill="${C.gold}"/>
      <!-- Giant Sculpted Valentine Heart Strapped to Roof -->
      ${flatHeart(85, -155, 295, C.crimson, C.coral, 8)}
      <!-- Botanical Sprig Tucked Behind Heart -->
      ${flatLeaf(265, -25, 195, 48, 42, C.sage, C.sageLight)}
      <!-- Roof Rack Rails & Struts -->
      <rect x="-415" y="55" width="765" height="24" rx="12" fill="${C.plum}"/>
      <rect x="-345" y="75" width="22" height="52" fill="${C.plum}"/>
      <rect x="245" y="75" width="22" height="52" fill="${C.plum}"/>
    </g>

    <!-- RETRO EUROPEAN DELIVERY VAN BODY -->
    <g id="retro_delivery_van">
      <!-- Upper Cabin Cream Shell -->
      <path d="M 795 1315 L 795 1045 C 795 965, 865 925, 965 925 L 1845 925 C 1995 925, 2115 1045, 2165 1285 L 2165 1315 Z" fill="${C.cream}"/>
      <!-- Front Windshield & Side Cabin Window -->
      <path d="M 1835 975 L 1945 975 C 2025 975, 2085 1065, 2115 1245 L 1835 1245 Z" fill="${C.plum}"/>
      <path d="M 1865 1005 L 1935 1005 L 1985 1215 L 1865 1215 Z" fill="${C.plumMid}"/>
      <rect x="1555" y="975" width="235" height="270" rx="22" fill="${C.plum}"/>
      <rect x="1585" y="1005" width="175" height="210" rx="14" fill="${C.blush}" opacity="0.35"/>

      <!-- Lower Van Chassis (Split Crimson Rear / Coral Front) -->
      <path d="M 755 1275 L 2225 1275 C 2255 1275, 2275 1315, 2275 1365 L 2275 1575 C 2275 1605, 2245 1625, 2215 1625 L 795 1625 C 765 1625, 755 1595, 755 1565 Z" fill="${C.crimson}"/>
      <path d="M 1555 1275 L 2225 1275 C 2255 1275, 2275 1315, 2275 1365 L 2275 1575 C 2275 1605, 2245 1625, 2215 1625 L 1555 1625 Z" fill="${C.coral}"/>
      <!-- Iconic Gold Waist Trim Stripe -->
      <rect x="755" y="1265" width="1495" height="36" rx="14" fill="${C.gold}"/>
      <!-- Side Panel Emblem Circle (Cleanly Centered on Upper Cream Cargo Wall!) -->
      <circle cx="1185" cy="1105" r="112" fill="${C.blush}"/>
      <circle cx="1185" cy="1105" r="92" fill="${C.cream}"/>
      ${flatHeart(1185, 1110, 62, C.crimson, C.coral)}

      <!-- Bumpers, Headlight & Taillight -->
      <rect x="715" y="1545" width="115" height="44" rx="22" fill="${C.gold}"/>
      <rect x="2195" y="1545" width="125" height="44" rx="22" fill="${C.gold}"/>
      <path d="M 2265 1355 C 2315 1355, 2315 1445, 2265 1445 Z" fill="${C.gold}"/>
      <rect x="745" y="1375" width="24" height="72" rx="12" fill="${C.blush}"/>

      <!-- Wheel Arches & Tires -->
      <circle cx="1095" cy="1595" r="185" fill="${C.cream}"/>
      <circle cx="1955" cy="1595" r="185" fill="${C.cream}"/>
      ${wheel(1095, 1595, 155)}
      ${wheel(1955, 1595, 155)}
    </g>

    <!-- Trailing Floating Hearts & Motion Sparkles -->
    ${flatHeart(615, 1085, 76, C.blush, C.crimson, -16)}
    ${flatHeart(495, 1265, 54, C.gold, C.coral, -22)}
    ${flatStar(1985, 565, 52, C.gold)}
    ${flatStar(745, 685, 46, C.gold)}
    <circle cx="2165" cy="765" r="18" fill="${C.blush}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S153: STACKED RIBBONED GIFT BOXES & GOLDEN GIFT VOUCHER HERO
// ============================================================================
function buildS153() {
  const body = `
  <g id="valentine_geometric_flat_stacked_gift_boxes_voucher_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1775" rx="885" ry="52" fill="${C.creamDark}"/>

    <!-- Flanking Botanical Leaves & Bauhaus Roses -->
    ${flatLeaf(865, 1615, 315, 76, -48, C.sage, C.sageLight)}
    ${flatLeaf(2115, 1615, 315, 76, 48, C.sage, C.sageLight)}
    ${flatRose(845, 1665, 88, C.crimson, C.blush, C.gold)}

    <!-- STACKED GIFT BOX TOWER (Left-Center) -->
    <g id="gift_box_tower" transform="translate(1315, 1265)">
      <!-- Bottom Large Plum Box -->
      <rect x="-395" y="135" width="790" height="345" rx="28" fill="${C.plum}"/>
      <path d="M 0 135 L 367 135 Q 395 135 395 163 L 395 452 Q 395 480 367 480 L 0 480 Z" fill="${C.plumMid}"/>
      <rect x="-48" y="135" width="96" height="345" fill="${C.gold}"/>
      <rect x="-415" y="85" width="830" height="68" rx="18" fill="${C.crimson}"/>
      <rect x="-48" y="85" width="96" height="68" fill="${C.gold}"/>

      <!-- Middle Blush/Coral Box -->
      <rect x="-295" y="-235" width="590" height="320" rx="26" fill="${C.blush}"/>
      <path d="M 0 -235 L 269 -235 Q 295 -235 295 -209 L 295 59 Q 295 85 269 85 L 0 85 Z" fill="${C.coral}"/>
      <rect x="-38" y="-235" width="76" height="320" fill="${C.cream}"/>
      <rect x="-315" y="-285" width="630" height="64" rx="16" fill="${C.plum}"/>
      <rect x="-38" y="-285" width="76" height="64" fill="${C.gold}"/>

      <!-- Top Tilted Crimson Cube Box & Sculpted Bow -->
      <g transform="translate(-25, -455) rotate(-7)">
        <rect x="-185" y="-125" width="370" height="295" rx="24" fill="${C.crimson}"/>
        <rect x="-32" y="-125" width="64" height="295" fill="${C.gold}"/>
        <rect x="-202" y="-165" width="404" height="58" rx="16" fill="${C.coral}"/>
        <rect x="-32" y="-165" width="64" height="58" fill="${C.gold}"/>
        <!-- Giant Geometric Satin Bow -->
        <path d="M 0 -165 C -95 -315, -245 -275, -195 -165 Z" fill="${C.gold}"/>
        <path d="M 0 -165 C 95 -315, 245 -275, 195 -165 Z" fill="${C.blush}"/>
        <circle cx="0" cy="-168" r="44" fill="${C.plum}"/>
        <circle cx="0" cy="-168" r="22" fill="${C.gold}"/>
      </g>
    </g>

    <!-- FOREGROUND LUXURY GOLDEN GIFT VOUCHER CARD (Right-Center) -->
    <g id="luxury_gift_voucher" transform="translate(1885, 1485) rotate(8)">
      <!-- Cream Envelope Shadow Backing -->
      <rect x="-295" y="-185" width="590" height="370" rx="34" fill="${C.plum}"/>
      <!-- Main Gold Voucher Card -->
      <rect x="-275" y="-165" width="550" height="330" rx="26" fill="${C.gold}"/>
      <rect x="-245" y="-135" width="490" height="270" rx="18" fill="${C.cream}"/>
      <!-- Ribbon Sash Across Voucher -->
      <rect x="-275" y="-26" width="550" height="52" fill="${C.crimson}"/>
      <!-- Center Heart Seal Medallion -->
      <circle cx="0" cy="0" r="82" fill="${C.plum}"/>
      <circle cx="0" cy="0" r="66" fill="${C.gold}"/>
      ${flatHeart(0, 5, 48, C.crimson, C.coral)}
    </g>

    <!-- Floating Sparkles & Hearts -->
    ${flatHeart(1885, 765, 92, C.crimson, C.blush, 14)}
    ${flatStar(1265, 345, 56, C.gold)}
    ${flatStar(835, 765, 44, C.gold)}
    ${flatStar(2245, 985, 46, C.gold)}
    <circle cx="1645" cy="545" r="18" fill="${C.blush}"/>
    <circle cx="2225" cy="645" r="16" fill="${C.crimson}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S154: SET OF 6 RETAIL & GIFTING PROMO ELEMENTS (3x2 MEDALLIONS, 0 TEXT!)
// ============================================================================
function buildS154() {
  const body = `
  <g id="valentine_geometric_flat_retail_gifting_promo_pack_set">
    <!-- ITEM 1 (Top-Left: 560, 540): Boutique Price / Gift Hang-Tag -->
    <g id="shop_01_price_gift_tag" transform="translate(560, 550)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <g transform="rotate(-14)">
        <path d="M -115 -165 L 0 -225 L 115 -165 L 115 175 Q 115 198 92 198 L -92 198 Q -115 198 -115 175 Z" fill="${C.crimson}"/>
        <path d="M 0 -225 L 115 -165 L 115 175 Q 115 198 92 198 L 0 198 Z" fill="${C.coral}"/>
        <circle cx="0" cy="-148" r="26" fill="${C.gold}"/>
        <circle cx="0" cy="-148" r="13" fill="${C.cream}"/>
        ${flatHeart(0, 22, 76, C.cream, C.gold)}
        <rect x="-65" y="132" width="130" height="16" rx="8" fill="${C.blush}"/>
      </g>
      ${flatStar(165, -135, 28, C.gold)}
    </g>

    <!-- ITEM 2 (Top-Center: 1500, 540): Shipping Parcel Box with Heart Tape -->
    <g id="shop_02_delivery_parcel_box" transform="translate(1500, 555)">
      <circle cx="0" cy="-15" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Parcel Box Cube (Gold / Coral Split) -->
      <rect x="-175" y="-95" width="350" height="275" rx="22" fill="${C.gold}"/>
      <path d="M 0 -95 L 153 -95 Q 175 -95 175 -73 L 175 158 Q 175 180 153 180 L 0 180 Z" fill="${C.coral}"/>
      <!-- Top Open Flaps -->
      <polygon points="-175,-95 -95,-165 0,-95" fill="${C.creamDark}"/>
      <polygon points="175,-95 95,-165 0,-95" fill="${C.blush}"/>
      <!-- Center Packing Tape & Heart Label -->
      <rect x="-32" y="-95" width="64" height="135" fill="${C.plum}"/>
      <circle cx="0" cy="48" r="56" fill="${C.cream}"/>
      ${flatHeart(0, 52, 38, C.crimson, C.coral)}
      ${flatHeart(0, -175, 48, C.crimson, C.blush)}
    </g>

    <!-- ITEM 3 (Top-Right: 2440, 540): Scalloped Discount % Medallion (Pure Shapes!) -->
    <g id="shop_03_percentage_heart_badge" transform="translate(2440, 550)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      ${scallopedSeal(0, -10, 205, 172, 12, C.plum)}
      <circle cx="0" cy="-10" r="152" fill="${C.gold}"/>
      <circle cx="0" cy="-10" r="132" fill="${C.crimson}"/>
      <!-- Pure Geometric Percentage Sign (0 text tags!) -->
      <line x1="-68" y1="68" x2="68" y2="-88" stroke="${C.cream}" stroke-width="26" stroke-linecap="round"/>
      <circle cx="-54" cy="-64" r="32" fill="none" stroke="${C.cream}" stroke-width="22"/>
      <circle cx="54" cy="44" r="32" fill="none" stroke="${C.cream}" stroke-width="22"/>
      ${flatHeart(0, -185, 44, C.crimson, C.gold)}
    </g>

    <!-- ITEM 4 (Bottom-Left: 560, 1460): Luxury Ribboned Gift Card -->
    <g id="shop_04_gift_credit_card" transform="translate(560, 1470)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <g transform="rotate(-6)">
        <rect x="-195" y="-125" width="390" height="250" rx="28" fill="${C.plum}"/>
        <path d="M 0 -125 L 167 -125 Q 195 -125 195 -97 L 195 97 Q 195 125 167 125 L 0 125 Z" fill="${C.plumMid}"/>
        <!-- Gold Ribbon Cross -->
        <rect x="-195" y="-22" width="390" height="44" fill="${C.gold}"/>
        <rect x="-85" y="-125" width="44" height="250" fill="${C.gold}"/>
        <!-- Heart Emblem Chip -->
        <circle cx="-63" cy="0" r="52" fill="${C.crimson}"/>
        ${flatHeart(-63, 4, 34, C.cream, C.blush)}
        <rect x="35" y="55" width="115" height="18" rx="9" fill="${C.blush}"/>
      </g>
      ${flatStar(175, -145, 28, C.gold)}
    </g>

    <!-- ITEM 5 (Bottom-Center: 1500, 1460): Boutique Shopping Basket with Hearts -->
    <g id="shop_05_shopping_basket_hearts" transform="translate(1500, 1475)">
      <circle cx="0" cy="-15" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Peeking Hearts & Rose Inside Basket -->
      ${flatHeart(-68, -75, 62, C.blush, C.crimson, -14)}
      ${flatHeart(68, -75, 58, C.gold, C.coral, 14)}
      ${flatRose(0, -95, 56, C.crimson, C.blush, C.gold)}
      <!-- Basket Handles -->
      <path d="M -125 -35 L -65 -145" stroke="${C.plum}" stroke-width="20" stroke-linecap="round"/>
      <path d="M 125 -35 L 65 -145" stroke="${C.plum}" stroke-width="20" stroke-linecap="round"/>
      <!-- Basket Body -->
      <polygon points="-185,-35 185,-35 148,165 -148,165" fill="${C.plum}"/>
      <rect x="-198" y="-48" width="396" height="36" rx="18" fill="${C.gold}"/>
      <!-- Vertical Cutout Slots -->
      <rect x="-95" y="25" width="24" height="98" rx="12" fill="${C.cream}"/>
      <rect x="-12" y="25" width="24" height="98" rx="12" fill="${C.cream}"/>
      <rect x="71" y="25" width="24" height="98" rx="12" fill="${C.cream}"/>
    </g>

    <!-- ITEM 6 (Bottom-Right: 2440, 1460): Promo Megaphone Broadcasting Hearts -->
    <g id="shop_06_megaphone_promo_hearts" transform="translate(2440, 1470)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <g transform="translate(-35, 10) rotate(-14)">
        <!-- Handle -->
        <rect x="-105" y="32" width="44" height="125" rx="18" fill="${C.plum}"/>
        <!-- Cone Horn -->
        <polygon points="-135,-48 95,-125 95,125 -135,48" fill="${C.crimson}"/>
        <polygon points="-135,0 95,0 95,125 -135,48" fill="${C.coral}"/>
        <rect x="-165" y="-54" width="52" height="108" rx="22" fill="${C.plum}"/>
        <rect x="85" y="-135" width="32" height="270" rx="16" fill="${C.gold}"/>
      </g>
      <!-- Broadcasted Hearts & Sparkles -->
      ${flatHeart(138, -78, 56, C.crimson, C.blush, 14)}
      ${flatHeart(168, 35, 42, C.gold, C.coral, 20)}
      ${flatStar(125, -158, 28, C.gold)}
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S155: PARISIAN BOUTIQUE FLOWER & GIFT SHOP STOREFRONT HERO
// ============================================================================
function buildS155() {
  const body = `
  <g id="valentine_geometric_flat_boutique_flower_shop_storefront_hero">
    <!-- Ground Shadow & Sidewalk Base -->
    <ellipse cx="1500" cy="1775" rx="955" ry="48" fill="${C.creamDark}"/>
    <rect x="645" y="1715" width="1710" height="36" rx="18" fill="${C.plum}"/>

    <!-- Main Boutique Building Facade -->
    <g id="boutique_building">
      <!-- Roof Parapet & Crown -->
      <rect x="835" y="425" width="1330" height="95" rx="22" fill="${C.plum}"/>
      <rect x="865" y="465" width="1270" height="26" rx="13" fill="${C.gold}"/>
      <!-- Round Rooftop Heart Signboard -->
      <circle cx="1500" cy="405" r="145" fill="${C.gold}"/>
      <circle cx="1500" cy="405" r="118" fill="${C.plum}"/>
      ${flatHeart(1500, 412, 88, C.crimson, C.blush)}

      <!-- Cream Facade Wall -->
      <rect x="875" y="520" width="1250" height="1195" fill="${C.cream}"/>
      <!-- Side Plum Architectural Pilasters -->
      <rect x="875" y="520" width="72" height="1195" fill="${C.plumMid}"/>
      <rect x="2053" y="520" width="72" height="1195" fill="${C.plumMid}"/>

      <!-- Striped Scalloped Boutique Awning (High-Contrast Stripes on Cream Wall!) -->
      <g id="boutique_awning">
        <polygon points="815,835 2185,835 2125,625 875,625" fill="${C.crimson}"/>
        <!-- Alternating CreamDark & Blush Awning Stripes -->
        <polygon points="1035,835 1235,835 1235,625 1065,625" fill="${C.creamDark}"/>
        <polygon points="1405,835 1595,835 1595,625 1405,625" fill="${C.blush}"/>
        <polygon points="1765,835 1965,835 1935,625 1765,625" fill="${C.creamDark}"/>
        <!-- Scalloped Fringe -->
        <circle cx="915" cy="835" r="95" fill="${C.crimson}"/>
        <circle cx="1135" cy="835" r="95" fill="${C.creamDark}"/>
        <circle cx="1315" cy="835" r="95" fill="${C.crimson}"/>
        <circle cx="1500" cy="835" r="95" fill="${C.blush}"/>
        <circle cx="1685" cy="835" r="95" fill="${C.crimson}"/>
        <circle cx="1865" cy="835" r="95" fill="${C.creamDark}"/>
        <circle cx="2085" cy="835" r="95" fill="${C.crimson}"/>
        <rect x="865" y="615" width="1270" height="22" rx="11" fill="${C.plum}"/>
        <rect x="815" y="815" width="1370" height="22" fill="${C.gold}"/>
      </g>

      <!-- Left Arched Display Window Showcasing Gift & Roses -->
      <g id="boutique_display_window" transform="translate(1245, 1345)">
        <path d="M -225 225 L -225 -95 A 225 225 0 0 1 225 -95 L 225 225 Z" fill="${C.plum}"/>
        <path d="M -195 195 L -195 -95 A 195 195 0 0 1 195 -95 L 195 195 Z" fill="${C.creamDark}"/>
        <!-- Display Gift Box & Rose Inside Window -->
        <rect x="-125" y="45" width="135" height="150" rx="14" fill="${C.crimson}"/>
        <rect x="-72" y="45" width="28" height="150" fill="${C.gold}"/>
        ${flatLeaf(85, 185, 175, 42, -24, C.sage, C.sageLight)}
        ${flatRose(65, 25, 62, C.coral, C.blush, C.gold)}
        <!-- Window Sill -->
        <rect x="-245" y="215" width="490" height="36" rx="18" fill="${C.gold}"/>
      </g>

      <!-- Right Arched Boutique Entrance Door with Heart Wreath -->
      <g id="boutique_entrance_door" transform="translate(1785, 1385)">
        <path d="M -165 330 L -165 -145 A 165 165 0 0 1 165 -145 L 165 330 Z" fill="${C.plum}"/>
        <path d="M -128 125 L -128 -135 A 128 128 0 0 1 128 -135 L 128 125 Z" fill="${C.blush}"/>
        ${flatHeart(0, -35, 76, C.crimson, C.cream)}
        <circle cx="-105" cy="185" r="20" fill="${C.gold}"/>
      </g>
    </g>

    <!-- Flanking Potted Geometric Topiary Trees -->
    <g id="topiary_left" transform="translate(725, 1525)">
      <polygon points="-72,45 72,45 52,190 -52,190" fill="${C.coral}"/>
      <rect x="-82" y="32" width="164" height="26" rx="13" fill="${C.gold}"/>
      <rect x="-12" y="-125" width="24" height="165" fill="${C.plum}"/>
      <circle cx="0" cy="-165" r="115" fill="${C.sage}"/>
      <path d="M 0 -280 A 115 115 0 0 1 0 -50 Z" fill="${C.sageLight}"/>
      ${flatRose(-28, -175, 32, C.crimson, C.blush, C.gold)}
      ${flatRose(36, -135, 28, C.coral, C.blush, C.gold)}
    </g>
    <g id="topiary_right" transform="translate(2275, 1525)">
      <polygon points="-72,45 72,45 52,190 -52,190" fill="${C.coral}"/>
      <rect x="-82" y="32" width="164" height="26" rx="13" fill="${C.gold}"/>
      <rect x="-12" y="-125" width="24" height="165" fill="${C.plum}"/>
      <circle cx="0" cy="-165" r="115" fill="${C.sage}"/>
      <path d="M 0 -280 A 115 115 0 0 1 0 -50 Z" fill="${C.sageLight}"/>
      ${flatRose(28, -175, 32, C.crimson, C.blush, C.gold)}
      ${flatRose(-36, -135, 28, C.coral, C.blush, C.gold)}
    </g>

    <!-- Floating Sparkles -->
    ${flatStar(1145, 315, 48, C.gold)}
    ${flatStar(1855, 315, 48, C.gold)}
    <circle cx="725" cy="865" r="18" fill="${C.blush}"/>
    <circle cx="2275" cy="865" r="18" fill="${C.crimson}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// ASSET MANIFEST & GATE 1 AUTOMATED AUDIT + PUPPETEER VISUAL QC RENDERER
// ============================================================================
const ASSETS = [
  { id: 'S151', file: 'S151_valentine_geometric_flat_boutique_shopping_bags_roses_hero_vector.svg', build: buildS151 },
  { id: 'S152', file: 'S152_valentine_geometric_flat_gift_delivery_van_heart_hero_vector.svg', build: buildS152 },
  { id: 'S153', file: 'S153_valentine_geometric_flat_stacked_gift_boxes_voucher_hero_vector.svg', build: buildS153 },
  { id: 'S154', file: 'S154_valentine_geometric_flat_retail_gifting_promo_pack_set_vector.svg', build: buildS154 },
  { id: 'S155', file: 'S155_valentine_geometric_flat_boutique_flower_shop_storefront_hero_vector.svg', build: buildS155 },
];

const FORBIDDEN = /<(image|filter|feGaussianBlur|feDropShadow|script|foreignObject|text|tspan|style|pattern)\b/i;

async function main() {
  const filterArgs = process.argv.slice(2).map((a) => a.toUpperCase());
  const targets = filterArgs.length ? ASSETS.filter((a) => filterArgs.includes(a.id)) : ASSETS;

  console.log(`Generating ${targets.length} pure editable SVGs in ${OUT_DIR}...`);
  for (const a of targets) {
    const svg = a.build();
    const outPath = path.join(OUT_DIR, a.file);
    fs.writeFileSync(outPath, svg, 'utf8');

    const bad = svg.match(FORBIDDEN);
    const kb = (Buffer.byteLength(svg, 'utf8') / 1024).toFixed(1);
    const mp = ((W * H) / 1e6).toFixed(2);
    if (bad) {
      throw new Error(`GATE 1 FAIL on ${a.id}: forbidden tag <${bad[1]}> found!`);
    }
    console.log(`[GATE 1 PASS] ${a.id} -> ${a.file} (${kb} KB | ${W}x${H} = ${mp} MP | 0 forbidden/pattern tags)`);
  }

  if (!CHROME_PATH) {
    console.warn('Chrome/Edge not found; skipping QC PNG render.');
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

    for (const a of targets) {
      const svgContent = fs.readFileSync(path.join(OUT_DIR, a.file), 'utf8');
      await page.setContent(`<!DOCTYPE html>
<html><head><style>
  html, body { margin: 0; padding: 0; width: 1500px; height: 1000px; background: #ffffff; overflow: hidden; }
  svg { width: 1500px; height: 1000px; display: block; }
</style></head><body>${svgContent}</body></html>`);
      const pngPath = path.join(OUT_DIR, `qc_preview_${a.id}.png`);
      await page.screenshot({ path: pngPath, type: 'png' });
      console.log(`[QC PREVIEW] ${a.id} -> ${pngPath}`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
