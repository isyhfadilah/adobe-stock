import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_33');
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

// ============================================================================
// S161: TWO CUDDLING CATS WITH HEART-SHAPED TAILS HERO (POD / GREETING CARD)
// ============================================================================
function buildS161() {
  const body = `
  <g id="valentine_geometric_flat_cuddling_cats_heart_tails_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1765" rx="815" ry="52" fill="${C.creamDark}"/>

    <!-- Two Curved Tails Rising Behind Cats to Form a Heart Arch -->
    <g id="heart_forming_cat_tails">
      <path d="M 1035 1615 C 795 1515, 725 1085, 965 785 C 1135 575, 1385 645, 1500 845" fill="none" stroke="${C.plum}" stroke-width="56" stroke-linecap="round"/>
      <path d="M 1965 1615 C 2205 1515, 2275 1085, 2035 785 C 1865 575, 1615 645, 1500 845" fill="none" stroke="${C.coral}" stroke-width="56" stroke-linecap="round"/>
    </g>

    <!-- LEFT CAT (Deep Plum Cat with Gold Collar & Closed Happy Eyes) -->
    <g id="cuddling_cat_left" transform="translate(1255, 1415)">
      <!-- Seated Body Arch -->
      <path d="M -215 335 C -225 45, -155 -135, 0 -135 C 155 -135, 225 45, 215 335 Z" fill="${C.plum}"/>
      <!-- Soft Cream Belly Patch -->
      <path d="M -95 335 C -95 165, 95 165, 95 335 Z" fill="${C.plumMid}"/>
      <!-- Front Paws -->
      <ellipse cx="-68" cy="322" rx="48" ry="28" fill="${C.cream}"/>
      <ellipse cx="68" cy="322" rx="48" ry="28" fill="${C.cream}"/>
      <!-- Pointed Cat Ears -->
      <polygon points="-135,-245 -115,-395 -18,-315" fill="${C.plum}"/>
      <polygon points="-115,-265 -105,-355 -42,-305" fill="${C.blush}"/>
      <polygon points="135,-245 115,-395 18,-315" fill="${C.plum}"/>
      <polygon points="115,-265 105,-355 42,-305" fill="${C.blush}"/>
      <!-- Round Cat Head -->
      <circle cx="0" cy="-215" r="148" fill="${C.plum}"/>
      <!-- Gold Collar & Bell -->
      <rect x="-105" y="-92" width="210" height="28" rx="14" fill="${C.gold}"/>
      <circle cx="0" cy="-64" r="24" fill="${C.gold}"/>
      <!-- Happy Closed Eyes, Nose & Whiskers -->
      <path d="M -78 -225 Q -52 -255 -26 -225" fill="none" stroke="${C.cream}" stroke-width="12" stroke-linecap="round"/>
      <path d="M 26 -225 Q 52 -255 78 -225" fill="none" stroke="${C.cream}" stroke-width="12" stroke-linecap="round"/>
      <polygon points="-16,-195 16,-195 0,-178" fill="${C.blush}"/>
      <line x1="-165" y1="-195" x2="-105" y2="-185" stroke="${C.cream}" stroke-width="8" stroke-linecap="round"/>
      <line x1="-165" y1="-165" x2="-105" y2="-170" stroke="${C.cream}" stroke-width="8" stroke-linecap="round"/>
    </g>

    <!-- RIGHT CAT (Warm Coral/Cream Cat with Crimson Bow Collar) -->
    <g id="cuddling_cat_right" transform="translate(1745, 1415)">
      <!-- Seated Body Arch -->
      <path d="M -215 335 C -225 45, -155 -135, 0 -135 C 155 -135, 225 45, 215 335 Z" fill="${C.coral}"/>
      <!-- Cream Belly Patch -->
      <path d="M -105 335 C -105 145, 105 145, 105 335 Z" fill="${C.cream}"/>
      <!-- Front Paws -->
      <ellipse cx="-68" cy="322" rx="48" ry="28" fill="${C.creamDark}"/>
      <ellipse cx="68" cy="322" rx="48" ry="28" fill="${C.creamDark}"/>
      <!-- Pointed Cat Ears -->
      <polygon points="-135,-245 -115,-395 -18,-315" fill="${C.coral}"/>
      <polygon points="-115,-265 -105,-355 -42,-305" fill="${C.blush}"/>
      <polygon points="135,-245 115,-395 18,-315" fill="${C.coral}"/>
      <polygon points="115,-265 105,-355 42,-305" fill="${C.blush}"/>
      <!-- Round Cat Head -->
      <circle cx="0" cy="-215" r="148" fill="${C.coral}"/>
      <!-- Forehead Stripes -->
      <rect x="-12" y="-352" width="24" height="58" rx="12" fill="${C.crimson}"/>
      <rect x="-48" y="-342" width="18" height="44" rx="9" fill="${C.crimson}"/>
      <rect x="30" y="-342" width="18" height="44" rx="9" fill="${C.crimson}"/>
      <!-- Crimson Bow Collar -->
      <rect x="-105" y="-92" width="210" height="28" rx="14" fill="${C.crimson}"/>
      <polygon points="0,-78 -52,-105 -52,-50" fill="${C.blush}"/>
      <polygon points="0,-78 52,-105 52,-50" fill="${C.blush}"/>
      <circle cx="0" cy="-78" r="18" fill="${C.gold}"/>
      <!-- Happy Closed Eyes, Nose & Whiskers -->
      <path d="M -78 -225 Q -52 -255 -26 -225" fill="none" stroke="${C.plum}" stroke-width="12" stroke-linecap="round"/>
      <path d="M 26 -225 Q 52 -255 78 -225" fill="none" stroke="${C.plum}" stroke-width="12" stroke-linecap="round"/>
      <polygon points="-16,-195 16,-195 0,-178" fill="${C.plum}"/>
      <line x1="165" y1="-195" x2="105" y2="-185" stroke="${C.plum}" stroke-width="8" stroke-linecap="round"/>
      <line x1="165" y1="-165" x2="105" y2="-170" stroke="${C.plum}" stroke-width="8" stroke-linecap="round"/>
    </g>

    <!-- Glowing Floating Split Heart & Sparkles Above Cats -->
    ${flatHeart(1500, 915, 138, C.crimson, C.blush)}
    ${flatStar(1500, 445, 56, C.gold)}
    ${flatStar(1145, 545, 44, C.gold)}
    ${flatStar(1855, 545, 44, C.gold)}
    <circle cx="765" cy="945" r="18" fill="${C.blush}"/>
    <circle cx="2235" cy="945" r="18" fill="${C.crimson}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S162: CUTE PUPPY HOLDING LOVE LETTER & ROSE HERO (GREETING CARD / PET SHOP)
// ============================================================================
function buildS162() {
  const body = `
  <g id="valentine_geometric_flat_cute_puppy_love_letter_rose_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1775" rx="760" ry="52" fill="${C.creamDark}"/>

    <!-- Flanking Botanical Leaves & Bauhaus Rose -->
    ${flatLeaf(935, 1615, 295, 72, -48, C.sage, C.sageLight)}
    ${flatLeaf(2065, 1615, 295, 72, 48, C.sage, C.sageLight)}
    ${flatRose(965, 1665, 92, C.crimson, C.blush, C.gold)}

    <!-- STYLIZED GEOMETRIC FLAT PUPPY -->
    <g id="valentine_puppy" transform="translate(1500, 1325)">
      <!-- Wagging Tail (Right) -->
      <path d="M 225 225 C 345 165, 395 45, 335 -35" fill="none" stroke="${C.coral}" stroke-width="58" stroke-linecap="round"/>

      <!-- Seated Body Arch (Coral / Cream Belly) -->
      <path d="M -275 415 C -285 45, -185 -115, 0 -115 C 185 -115, 285 45, 275 415 Z" fill="${C.coral}"/>
      <path d="M -145 415 C -145 145, 145 145, 145 415 Z" fill="${C.cream}"/>
      <!-- Hind Legs & Paws -->
      <ellipse cx="-245" cy="385" rx="95" ry="56" fill="${C.creamDark}"/>
      <ellipse cx="245" cy="385" rx="95" ry="56" fill="${C.creamDark}"/>

      <!-- Floppy Plum Puppy Ears (Left & Right) -->
      <path d="M -185 -415 C -335 -405, -365 -145, -245 -95 C -165 -65, -135 -185, -155 -355 Z" fill="${C.plum}"/>
      <path d="M 185 -415 C 335 -405, 365 -145, 245 -95 C 165 -65, 135 -185, 155 -355 Z" fill="${C.plum}"/>

      <!-- Puppy Head (Warm Coral + Cream Snout Patch) -->
      <rect x="-215" y="-515" width="430" height="385" rx="185" fill="${C.coral}"/>
      <!-- Cute Eye Patch (PlumMid) -->
      <circle cx="-95" cy="-355" r="78" fill="${C.plumMid}"/>
      <!-- Cream Muzzle Snout -->
      <ellipse cx="0" cy="-235" rx="118" ry="86" fill="${C.cream}"/>
      <!-- Shiny Plum Nose & Happy Smile -->
      <ellipse cx="0" cy="-272" rx="44" ry="30" fill="${C.plum}"/>
      <path d="M -42 -215 Q 0 -175 42 -215" fill="none" stroke="${C.plum}" stroke-width="12" stroke-linecap="round"/>
      <!-- Bright Eyes & Blush -->
      <circle cx="-95" cy="-355" r="22" fill="${C.cream}"/>
      <circle cx="-95" cy="-355" r="11" fill="${C.plum}"/>
      <circle cx="95" cy="-355" r="22" fill="${C.plum}"/>
      <circle cx="102" cy="-362" r="7" fill="${C.cream}"/>
      <circle cx="-135" cy="-285" r="24" fill="${C.blush}" opacity="0.65"/>
      <circle cx="135" cy="-285" r="24" fill="${C.blush}" opacity="0.65"/>

      <!-- Crimson Bowtie Collar -->
      <rect x="-155" y="-135" width="310" height="38" rx="19" fill="${C.crimson}"/>
      <polygon points="0,-115 -78,-155 -78,-75" fill="${C.gold}"/>
      <polygon points="0,-115 78,-155 78,-75" fill="${C.gold}"/>
      <circle cx="0" cy="-115" r="24" fill="${C.plum}"/>

      <!-- Sealed Love Letter Held in Front Paws -->
      <g id="puppy_love_letter" transform="translate(0, 175) rotate(-5)">
        <rect x="-225" y="-135" width="450" height="270" rx="22" fill="${C.cream}"/>
        <rect x="-225" y="-135" width="450" height="270" rx="22" fill="none" stroke="${C.creamDark}" stroke-width="12"/>
        <polygon points="-225,-135 225,-135 0,25" fill="${C.blush}"/>
        <circle cx="0" cy="18" r="52" fill="${C.gold}"/>
        ${flatHeart(0, 22, 36, C.crimson, C.plum)}
      </g>
      <!-- Front Paws Gripping Sides of Envelope -->
      <ellipse cx="-215" cy="185" rx="56" ry="38" fill="${C.creamDark}"/>
      <ellipse cx="215" cy="165" rx="56" ry="38" fill="${C.creamDark}"/>
    </g>

    <!-- Floating Hearts & Sparkles -->
    ${flatHeart(1500, 465, 108, C.crimson, C.blush)}
    ${flatHeart(1125, 625, 62, C.gold, C.coral, -16)}
    ${flatHeart(1875, 625, 62, C.blush, C.crimson, 16)}
    ${flatStar(1500, 265, 52, C.gold)}
    ${flatStar(965, 865, 44, C.gold)}
    ${flatStar(2035, 865, 44, C.gold)}
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S163: COZY MID-CENTURY ARMCHAIR, HEART PILLOW & SLEEPING CAT HERO
// ============================================================================
function buildS163() {
  const body = `
  <g id="valentine_geometric_flat_cozy_armchair_sleeping_cat_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1775" rx="955" ry="52" fill="${C.creamDark}"/>

    <!-- LEFT POTTED MID-CENTURY FICUS PLANT -->
    <g id="cozy_potted_plant" transform="translate(835, 1465)">
      <rect x="-12" y="-345" width="24" height="365" fill="${C.plum}"/>
      ${flatLeaf(-10, -245, 225, 64, -46, C.sage, C.sageLight)}
      ${flatLeaf(10, -275, 225, 64, 46, C.sageLight, C.sage)}
      ${flatLeaf(0, -335, 245, 68, 0, C.sage, C.sageLight)}
      ${flatLeaf(-10, -145, 175, 50, -68, C.sageLight, C.sage)}
      <!-- Ceramic Planter Pot -->
      <polygon points="-115,15 115,15 88,285 -88,285" fill="${C.blush}"/>
      <rect x="-128" y="-5" width="256" height="38" rx="19" fill="${C.gold}"/>
      ${flatHeart(0, 148, 48, C.cream, C.crimson)}
    </g>

    <!-- RIGHT BRASS FLOOR READING LAMP -->
    <g id="brass_floor_lamp" transform="translate(2145, 1145)">
      <!-- Warm Lamp Glow Cone -->
      <polygon points="-105,-345 105,-345 245,245 -245,245" fill="${C.gold}" opacity="0.16"/>
      <!-- Slender Brass Pole & Weighted Base -->
      <rect x="-12" y="-345" width="24" height="945" fill="${C.gold}"/>
      <path d="M -135 615 C -125 565, 125 565, 135 615 Z" fill="${C.plum}"/>
      <!-- Geometric Lamp Shade (Plum + Gold Trim) -->
      <polygon points="-105,-515 105,-515 165,-335 -165,-335" fill="${C.plum}"/>
      <rect x="-165" y="-355" width="330" height="22" rx="11" fill="${C.gold}"/>
    </g>

    <!-- CENTER HERO: MID-CENTURY VELVET ARMCHAIR -->
    <g id="mid_century_armchair" transform="translate(1500, 1295)">
      <!-- Tapered Wooden Legs -->
      <polygon points="-335,285 -275,285 -315,465 -365,465" fill="${C.plum}"/>
      <polygon points="335,285 275,285 315,465 365,465" fill="${C.plum}"/>
      <!-- Tall Curved Wingback Backrest (Split Crimson / Coral) -->
      <path d="M -385 115 L -345 -415 C -345 -485, -245 -525, 0 -525 C 245 -525, 345 -485, 345 -415 L 385 115 Z" fill="${C.crimson}"/>
      <path d="M 0 -525 C 245 -525, 345 -485, 345 -415 L 385 115 L 0 115 Z" fill="${C.coral}"/>
      <!-- Tufted Gold Upholstery Buttons -->
      <circle cx="-155" cy="-265" r="18" fill="${C.gold}"/>
      <circle cx="155" cy="-265" r="18" fill="${C.gold}"/>
      <circle cx="0" cy="-355" r="18" fill="${C.gold}"/>

      <!-- Cozy Cream Heart Throw Pillow Leaning Left -->
      <g transform="translate(-145, -25) rotate(-14)">
        ${flatHeart(0, 0, 195, C.cream, C.creamDark)}
        ${flatHeart(0, 4, 92, C.blush, C.crimson)}
      </g>

      <!-- Curled-Up Sleeping Plum Cat on Cushion (Right-Center) -->
      <g id="sleeping_cat_on_chair" transform="translate(125, 78)">
        <!-- Curled Sleeping Body -->
        <ellipse cx="0" cy="0" rx="148" ry="86" fill="${C.plum}"/>
        <!-- Curled Tail -->
        <path d="M 115 28 C 175 28, 185 -35, 135 -48" fill="none" stroke="${C.plumMid}" stroke-width="26" stroke-linecap="round"/>
        <!-- Sleeping Head Tucked Left -->
        <circle cx="-82" cy="-28" r="64" fill="${C.plum}"/>
        <polygon points="-132,-68 -118,-122 -72,-82" fill="${C.plum}"/>
        <polygon points="-32,-68 -46,-122 -92,-82" fill="${C.plum}"/>
        <!-- Peaceful Closed Eye & Gold Collar -->
        <path d="M -112 -22 Q -92 -6 -72 -22" fill="none" stroke="${C.cream}" stroke-width="8" stroke-linecap="round"/>
        <circle cx="-118" cy="18" r="14" fill="${C.gold}"/>
      </g>

      <!-- Plush Seat Cushion & Rolled Armrests -->
      <rect x="-395" y="135" width="790" height="175" rx="44" fill="${C.blush}"/>
      <rect x="-465" y="-55" width="135" height="365" rx="64" fill="${C.crimson}"/>
      <rect x="330" y="-55" width="135" height="365" rx="64" fill="${C.coral}"/>
      <!-- Gold Base Trim -->
      <rect x="-395" y="285" width="790" height="32" rx="16" fill="${C.gold}"/>
    </g>

    <!-- Floating Cozy Hearts & Sparkles -->
    ${flatHeart(1500, 465, 96, C.crimson, C.blush)}
    ${flatStar(1145, 545, 46, C.gold)}
    ${flatStar(1855, 545, 46, C.gold)}
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S164: SET OF 6 CUTE ROMANTIC PETS & ANIMALS (3x2 MEDALLION STICKER PACK)
// ============================================================================
function buildS164() {
  const body = `
  <g id="valentine_geometric_flat_cute_romantic_pets_pack_set">
    <!-- ITEM 1 (Top-Left: 560, 540): Pair of Swans Forming a Heart -->
    <g id="pet_01_swans_heart" transform="translate(560, 555)">
      <circle cx="0" cy="-15" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Water Ripple -->
      <rect x="-185" y="135" width="370" height="32" rx="16" fill="${C.sage}"/>
      <!-- Left Swan Neck & Body -->
      <path d="M -165 135 C -165 35, -85 15, -35 55 L -35 135 Z" fill="${C.creamDark}"/>
      <path d="M -105 55 C -125 -85, -55 -165, -4 -85" fill="none" stroke="${C.creamDark}" stroke-width="34" stroke-linecap="round"/>
      <!-- Right Swan Neck & Body -->
      <path d="M 165 135 C 165 35, 85 15, 35 55 L 35 135 Z" fill="${C.blush}"/>
      <path d="M 105 55 C 125 -85, 55 -165, 4 -85" fill="none" stroke="${C.blush}" stroke-width="34" stroke-linecap="round"/>
      <!-- Kissing Gold Beaks & Center Heart -->
      <polygon points="-16,-85 0,-72 16,-85 0,-96" fill="${C.gold}"/>
      ${flatHeart(0, 12, 68, C.crimson, C.coral)}
    </g>

    <!-- ITEM 2 (Top-Center: 1500, 540): Two Cuddling Bunnies -->
    <g id="pet_02_cuddling_bunnies" transform="translate(1500, 560)">
      <circle cx="0" cy="-20" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Left Bunny (Blush) -->
      <ellipse cx="-102" cy="-108" rx="22" ry="78" transform="rotate(-12 -102 -108)" fill="${C.blush}"/>
      <ellipse cx="-52" cy="-108" rx="22" ry="78" transform="rotate(8 -52 -108)" fill="${C.blush}"/>
      <circle cx="-78" cy="18" r="76" fill="${C.blush}"/>
      <path d="M -148 165 C -148 65, -8 65, -8 165 Z" fill="${C.blush}"/>
      <circle cx="-58" cy="8" r="9" fill="${C.plum}"/>
      <!-- Right Bunny (CreamDark) -->
      <ellipse cx="52" cy="-108" rx="22" ry="78" transform="rotate(-8 52 -108)" fill="${C.creamDark}"/>
      <ellipse cx="102" cy="-108" rx="22" ry="78" transform="rotate(12 102 -108)" fill="${C.creamDark}"/>
      <circle cx="78" cy="18" r="76" fill="${C.creamDark}"/>
      <path d="M 8 165 C 8 65, 148 65, 148 165 Z" fill="${C.creamDark}"/>
      <circle cx="58" cy="8" r="9" fill="${C.plum}"/>
      ${flatHeart(0, -148, 56, C.crimson, C.coral)}
    </g>

    <!-- ITEM 3 (Top-Right: 2440, 540): Teddy Bear Hugging Heart -->
    <g id="pet_03_teddy_bear_heart" transform="translate(2440, 555)">
      <circle cx="0" cy="-15" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Bear Ears -->
      <circle cx="-92" cy="-138" r="46" fill="${C.coral}"/>
      <circle cx="-92" cy="-138" r="24" fill="${C.blush}"/>
      <circle cx="92" cy="-138" r="46" fill="${C.coral}"/>
      <circle cx="92" cy="-138" r="24" fill="${C.blush}"/>
      <!-- Bear Body & Head -->
      <path d="M -128 185 C -128 15, 128 15, 128 185 Z" fill="${C.coral}"/>
      <circle cx="0" cy="-68" r="98" fill="${C.coral}"/>
      <ellipse cx="0" cy="-42" rx="46" ry="34" fill="${C.cream}"/>
      <ellipse cx="0" cy="-54" rx="18" ry="12" fill="${C.plum}"/>
      <circle cx="-42" cy="-84" r="10" fill="${C.plum}"/>
      <circle cx="42" cy="-84" r="10" fill="${C.plum}"/>
      <!-- Big Heart Hugged by Paws -->
      ${flatHeart(0, 95, 92, C.crimson, C.gold)}
      <circle cx="-92" cy="95" r="32" fill="${C.gold}"/>
      <circle cx="92" cy="95" r="32" fill="${C.gold}"/>
    </g>

    <!-- ITEM 4 (Bottom-Left: 560, 1460): Cute Dachshund in Valentine Sweater -->
    <g id="pet_04_dachshund_ribbon" transform="translate(560, 1475)">
      <circle cx="0" cy="-15" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Legs -->
      <rect x="-125" y="75" width="32" height="72" rx="16" fill="${C.plum}"/>
      <rect x="85" y="75" width="32" height="72" rx="16" fill="${C.plum}"/>
      <!-- Tail -->
      <path d="M -155 15 C -205 -25, -215 -65, -185 -85" fill="none" stroke="${C.plum}" stroke-width="22" stroke-linecap="round"/>
      <!-- Long Body & Crimson Sweater -->
      <rect x="-165" y="-12" width="295" height="106" rx="52" fill="${C.plum}"/>
      <rect x="-105" y="-12" width="165" height="106" rx="18" fill="${C.crimson}"/>
      ${flatHeart(-22, 42, 42, C.gold, C.cream)}
      <!-- Head & Floppy Ear -->
      <circle cx="122" cy="-42" r="68" fill="${C.plum}"/>
      <ellipse cx="172" cy="-28" rx="44" ry="30" fill="${C.plum}"/>
      <ellipse cx="98" cy="-8" rx="28" ry="56" fill="${C.plumMid}"/>
      <circle cx="145" cy="-54" r="9" fill="${C.cream}"/>
      <circle cx="208" cy="-34" r="14" fill="${C.gold}"/>
    </g>

    <!-- ITEM 5 (Bottom-Center: 1500, 1460): Kitten Peeking Out of Gift Box -->
    <g id="pet_05_cat_in_gift_box" transform="translate(1500, 1475)">
      <circle cx="0" cy="-15" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Peeking Coral Kitten Head & Ears -->
      <polygon points="-92,-88 -78,-185 -14,-132" fill="${C.coral}"/>
      <polygon points="92,-88 78,-185 14,-132" fill="${C.coral}"/>
      <circle cx="0" cy="-68" r="98" fill="${C.coral}"/>
      <circle cx="-38" cy="-78" r="10" fill="${C.plum}"/>
      <circle cx="38" cy="-78" r="10" fill="${C.plum}"/>
      <polygon points="-12,-58 12,-58 0,-46" fill="${C.plum}"/>
      <!-- Front Gift Box -->
      <rect x="-148" y="-15" width="296" height="195" rx="20" fill="${C.plum}"/>
      <rect x="-26" y="-15" width="52" height="195" fill="${C.gold}"/>
      <rect x="-165" y="-32" width="330" height="44" rx="14" fill="${C.crimson}"/>
      <rect x="-26" y="-32" width="52" height="44" fill="${C.gold}"/>
      <!-- Tiny Paws Resting on Box Rim -->
      <ellipse cx="-68" cy="-28" rx="26" ry="18" fill="${C.cream}"/>
      <ellipse cx="68" cy="-28" rx="26" ry="18" fill="${C.cream}"/>
      ${flatHeart(155, -135, 42, C.crimson, C.blush, 14)}
    </g>

    <!-- ITEM 6 (Bottom-Right: 2440, 1460): Stylized Geometric Fox with Rose -->
    <g id="pet_06_fox_holding_flower" transform="translate(2440, 1475)">
      <circle cx="0" cy="-15" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Fluffy Curled Tail -->
      <path d="M 55 155 C 185 155, 205 25, 135 -12 C 95 25, 85 95, 55 155 Z" fill="${C.coral}"/>
      <path d="M 135 -12 C 165 8, 178 42, 165 72 L 118 45 Z" fill="${C.cream}"/>
      <!-- Seated Body -->
      <path d="M -115 165 C -115 15, 95 15, 95 165 Z" fill="${C.coral}"/>
      <path d="M -55 165 C -55 75, 35 75, 35 165 Z" fill="${C.cream}"/>
      <!-- Pointed Fox Ears & Triangular Face -->
      <polygon points="-98,-85 -85,-185 -22,-115" fill="${C.plum}"/>
      <polygon points="78,-85 65,-185 2,-115" fill="${C.plum}"/>
      <polygon points="-108,-95 88,-95 -10,35" fill="${C.coral}"/>
      <polygon points="-108,-95 -10,35 -68,-8" fill="${C.cream}"/>
      <polygon points="88,-95 -10,35 48,-8" fill="${C.cream}"/>
      <circle cx="-10" cy="28" r="16" fill="${C.plum}"/>
      <circle cx="-42" cy="-58" r="9" fill="${C.plum}"/>
      <circle cx="22" cy="-58" r="9" fill="${C.plum}"/>
      <!-- Mini Rose Tucked Left -->
      ${flatRose(-135, 85, 44, C.crimson, C.blush, C.gold)}
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S165: COZY ARCHED WINDOW & HEART PLANT COPY-SPACE FRAME HERO (QUOTES / CARDS)
// ============================================================================
function buildS165() {
  const body = `
  <g id="valentine_geometric_flat_cozy_window_heart_plant_frame_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1785" rx="895" ry="48" fill="${C.creamDark}"/>

    <!-- ARCHED COZY WINDOW COPY-SPACE FRAME (55%+ CLEAN OPEN CENTER!) -->
    <g id="cozy_arched_window">
      <!-- Outer Plum Window Arch Frame -->
      <path d="M 815 1665 L 815 865 C 815 445, 1125 225, 1500 225 C 1875 225, 2185 445, 2185 865 L 2185 1665 Z" fill="${C.plum}"/>
      <!-- Gold Inner Molding -->
      <path d="M 865 1625 L 865 875 C 865 485, 1155 275, 1500 275 C 1845 275, 2135 485, 2135 875 L 2135 1625 Z" fill="${C.gold}"/>
      <!-- Large Clean Warm Cream Copy-Space Window Interior -->
      <path d="M 895 1605 L 895 885 C 895 515, 1175 305, 1500 305 C 1825 305, 2105 515, 2105 885 L 2105 1605 Z" fill="${C.cream}"/>

      <!-- Soft Tied-Back Geometric Curtains Framing Left & Right Edges -->
      <path d="M 895 885 C 895 625, 1025 425, 1185 345 C 1115 625, 1045 865, 965 1125 L 1065 1605 L 895 1605 Z" fill="${C.blush}"/>
      <path d="M 2105 885 C 2105 625, 1975 425, 1815 345 C 1885 625, 1955 865, 2035 1125 L 1935 1605 L 2105 1605 Z" fill="${C.blush}"/>
      <!-- Gold Curtain Tiebacks -->
      <rect x="895" y="1105" width="96" height="28" rx="14" fill="${C.gold}"/>
      <rect x="2009" y="1105" width="96" height="28" rx="14" fill="${C.gold}"/>

      <!-- Wide Architectural Windowsill Shelf -->
      <rect x="735" y="1605" width="1530" height="72" rx="24" fill="${C.plum}"/>
      <rect x="735" y="1605" width="1530" height="24" rx="12" fill="${C.gold}"/>
    </g>

    <!-- WINDOWSILL COZY OBJECTS (Bottom-Left Heart Plant + Bottom-Right Mug) -->
    <!-- Potted Heart-Leaf Botanical Plant (Left Sill) -->
    <g id="sill_heart_plant" transform="translate(1055, 1505)">
      <rect x="-6" y="-145" width="12" height="145" fill="${C.sage}"/>
      <line x1="0" y1="-45" x2="-65" y2="-115" stroke="${C.sage}" stroke-width="10"/>
      <line x1="0" y1="-65" x2="65" y2="-125" stroke="${C.sage}" stroke-width="10"/>
      ${flatHeart(0, -165, 68, C.sage, C.sageLight)}
      ${flatHeart(-78, -125, 52, C.sageLight, C.sage, -22)}
      ${flatHeart(78, -135, 52, C.sage, C.sageLight, 22)}
      <polygon points="-78,-15 78,-15 58,100 -58,100" fill="${C.coral}"/>
      <rect x="-86" y="-28" width="172" height="24" rx="12" fill="${C.gold}"/>
    </g>

    <!-- Steaming Warm Ceramic Mug (Right Sill) -->
    <g id="sill_cozy_mug" transform="translate(1925, 1525)">
      <path d="M 58 -45 C 105 -45, 105 35, 58 35" fill="none" stroke="${C.gold}" stroke-width="20" stroke-linecap="round"/>
      <rect x="-65" y="-65" width="130" height="145" rx="22" fill="${C.crimson}"/>
      ${flatHeart(0, 12, 46, C.cream, C.gold)}
    </g>

    <!-- Top Crown Split Heart & Floating Sparkles -->
    <circle cx="1500" cy="235" r="82" fill="${C.gold}"/>
    <circle cx="1500" cy="235" r="64" fill="${C.plum}"/>
    ${flatHeart(1500, 240, 48, C.crimson, C.blush)}
    ${flatStar(745, 565, 48, C.gold)}
    ${flatStar(2255, 565, 48, C.gold)}
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// ASSET MANIFEST & GATE 1 AUTOMATED AUDIT + PUPPETEER VISUAL QC RENDERER
// ============================================================================
const ASSETS = [
  { id: 'S161', file: 'S161_valentine_geometric_flat_cuddling_cats_heart_tails_hero_vector.svg', build: buildS161 },
  { id: 'S162', file: 'S162_valentine_geometric_flat_cute_puppy_love_letter_rose_hero_vector.svg', build: buildS162 },
  { id: 'S163', file: 'S163_valentine_geometric_flat_cozy_armchair_sleeping_cat_hero_vector.svg', build: buildS163 },
  { id: 'S164', file: 'S164_valentine_geometric_flat_cute_romantic_pets_pack_set_vector.svg', build: buildS164 },
  { id: 'S165', file: 'S165_valentine_geometric_flat_cozy_window_heart_plant_frame_hero_vector.svg', build: buildS165 },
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
