import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const ROOT = process.cwd();
const VEC_ROOT = path.join(ROOT, '02_production', 'vectors');
const EPS_DIR = path.join(ROOT, '02_production', 'exports', 'eps_shutterstock_vecteezy', 'vectors_eps_b25_35');
const BUNDLE_ROOT = path.join(ROOT, '05_bundles', 'modern_romance_valentine_mega_bundle');
const STAGING_DIR = path.join(BUNDLE_ROOT, 'staging');
const LISTING_DIR = path.join(BUNDLE_ROOT, 'gumroad_listing');
const ZIP_PATH = path.join(BUNDLE_ROOT, 'Modern_Romance_Geometric_Flat_Vector_Mega_Bundle_v1.zip');

const CHROME_PATH = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

if (!CHROME_PATH) throw new Error('Chrome or Edge executable not found.');

const C = {
  plum: '#2B1429',
  plumMid: '#4A2146',
  crimson: '#D6334E',
  blush: '#F28CA2',
  coral: '#E56B4E',
  cream: '#FAF3E8',
  creamDark: '#EDE0CE',
  sage: '#2D7A62',
  sageLight: '#5BA38A',
  gold: '#F4B942',
};

// Categorize all 55 Master Assets (Batch 25-35, S121-S175) cleanly for Gumroad buyers
const CAT_MAP = {
  // 02_Couples_And_Cute_Pets (7)
  S136: '02_Couples_And_Cute_Pets',
  S137: '02_Couples_And_Cute_Pets',
  S138: '02_Couples_And_Cute_Pets',
  S140: '02_Couples_And_Cute_Pets',
  S161: '02_Couples_And_Cute_Pets',
  S162: '02_Couples_And_Cute_Pets',
  S163: '02_Couples_And_Cute_Pets',
  // 03_Modular_6in1_Icon_Packs (12 packs = 72 elements)
  S125: '03_Modular_6in1_Icon_Packs',
  S129: '03_Modular_6in1_Icon_Packs',
  S134: '03_Modular_6in1_Icon_Packs',
  S139: '03_Modular_6in1_Icon_Packs',
  S144: '03_Modular_6in1_Icon_Packs',
  S149: '03_Modular_6in1_Icon_Packs',
  S154: '03_Modular_6in1_Icon_Packs',
  S159: '03_Modular_6in1_Icon_Packs',
  S164: '03_Modular_6in1_Icon_Packs',
  S169: '03_Modular_6in1_Icon_Packs',
  S172: '03_Modular_6in1_Icon_Packs',
  S174: '03_Modular_6in1_Icon_Packs',
  // 04_Copy_Space_Frames_Banners_Templates (10)
  S122: '04_Copy_Space_Frames_Banners_Templates',
  S133: '04_Copy_Space_Frames_Banners_Templates',
  S135: '04_Copy_Space_Frames_Banners_Templates',
  S160: '04_Copy_Space_Frames_Banners_Templates',
  S165: '04_Copy_Space_Frames_Banners_Templates',
  S167: '04_Copy_Space_Frames_Banners_Templates',
  S170: '04_Copy_Space_Frames_Banners_Templates',
  S171: '04_Copy_Space_Frames_Banners_Templates',
  S173: '04_Copy_Space_Frames_Banners_Templates',
  S175: '04_Copy_Space_Frames_Banners_Templates',
};
// Remaining 26 files -> 01_Editorial_Hero_Illustrations

const ASSETS = [];
for (let b = 25; b <= 35; b++) {
  const bDir = path.join(VEC_ROOT, `vector_batch_${b}`);
  const files = fs.readdirSync(bDir).filter((f) => f.endsWith('.svg')).sort();
  for (const f of files) {
    const id = f.slice(0, 4);
    const base = path.basename(f, '.svg');
    const cat = CAT_MAP[id] || '01_Editorial_Hero_Illustrations';
    const isFullBleed = ['S122', 'S135', 'S173'].includes(id);
    ASSETS.push({
      id,
      batch: `vector_batch_${b}`,
      cat,
      base,
      svgSrc: path.join(bDir, f),
      epsSrc: path.join(EPS_DIR, `${base}.eps`),
      isFullBleed,
    });
  }
}

if (ASSETS.length !== 55) {
  throw new Error(`Expected 55 SVG assets in Batch 25-35, found ${ASSETS.length}`);
}

const FORMATS = ['01_SVG_Editable', '02_EPS_Vector', '03_PNG_Transparent_3000px'];
const CATEGORIES = [
  '01_Editorial_Hero_Illustrations',
  '02_Couples_And_Cute_Pets',
  '03_Modular_6in1_Icon_Packs',
  '04_Copy_Space_Frames_Banners_Templates',
];

function ensureDirs() {
  fs.rmSync(STAGING_DIR, { recursive: true, force: true });
  fs.mkdirSync(STAGING_DIR, { recursive: true });
  fs.mkdirSync(LISTING_DIR, { recursive: true });
  for (const fmt of FORMATS) {
    for (const cat of CATEGORIES) {
      fs.mkdirSync(path.join(STAGING_DIR, fmt, cat), { recursive: true });
    }
  }
}

function copyVectors() {
  for (const a of ASSETS) {
    if (!fs.existsSync(a.svgSrc)) throw new Error(`Missing SVG: ${a.svgSrc}`);
    if (!fs.existsSync(a.epsSrc)) throw new Error(`Missing EPS: ${a.epsSrc}`);
    fs.copyFileSync(a.svgSrc, path.join(STAGING_DIR, '01_SVG_Editable', a.cat, `${a.base}.svg`));
    fs.copyFileSync(a.epsSrc, path.join(STAGING_DIR, '02_EPS_Vector', a.cat, `${a.base}.eps`));
  }
  console.log(`[STAGE] Copied 55 SVG + 55 EPS into ${STAGING_DIR}`);
}

async function renderTransparentPngs(browser) {
  const page = await browser.newPage();
  await page.setViewport({ width: 3000, height: 2000, deviceScaleFactor: 1 });

  for (let i = 0; i < ASSETS.length; i++) {
    const a = ASSETS[i];
    const svgRaw = fs.readFileSync(a.svgSrc, 'utf8');
    const outPng = path.join(STAGING_DIR, '03_PNG_Transparent_3000px', a.cat, `${a.base}.png`);
    await page.setContent(`<!DOCTYPE html>
<html><head><style>
  html, body { margin: 0; padding: 0; width: 3000px; height: 2000px; background: transparent; overflow: hidden; }
  svg { width: 3000px; height: 2000px; display: block; }
</style></head><body>${svgRaw}</body></html>`);
    await page.screenshot({ path: outPng, type: 'png', omitBackground: !a.isFullBleed });
    if ((i + 1) % 11 === 0 || i === ASSETS.length - 1) {
      console.log(`[PNG] Rendered ${i + 1}/${ASSETS.length} transparent 3000x2000 PNGs`);
    }
  }
  await page.close();
}

function writeDocs() {
  const readme = `================================================================================
  MODERN ROMANCE — GEOMETRIC FLAT VECTOR MEGA BUNDLE (v1.0)
  55 Master Files  |  120+ Individual Editable Elements  |  SVG + EPS + PNG
================================================================================

Thank you for purchasing the Modern Romance Geometric Flat Vector Mega Bundle!
Every single illustration in this collection was built from scratch in a unified
Bauhaus / Mid-Century Editorial Geometric Flat style using one locked 10-color
Style Bible — so you can mix and match any asset across Valentine's Day,
Wedding, Anniversary, Patisserie, Self-Care, and Brand campaigns seamlessly.

--------------------------------------------------------------------------------
WHAT'S INCLUDED (165 TOTAL FILES)
--------------------------------------------------------------------------------
1. 01_SVG_Editable/ (55 Pure Editable SVGs — 3000x2000px)
   - Best for: Figma, Adobe Illustrator, Affinity Designer, CorelDRAW, Canva.
   - 100% named semantic <g id="..."> layers (0 unnamed groups, 0 raster images,
     0 locked fonts, 0 patterns). Click any element to recolor or move instantly.

2. 02_EPS_Vector/ (55 Pure PostScript EPS Files — 8.64 MP / 3600x2400pt)
   - Best for: Adobe Illustrator (CS6+), CorelDRAW, Affinity, Print Houses.
   - 100% pure Bézier vector paths, 0 embedded bitmaps, print-ready at 300 DPI.

3. 03_PNG_Transparent_3000px/ (55 High-Res PNGs — 3000x2000px)
   - Best for: Canva, PowerPoint, Keynote, Procreate, Social Media drag-and-drop.
   - Transparent background on all isolated heroes, icons, frames & card trios.

--------------------------------------------------------------------------------
FOLDER CATEGORIES
--------------------------------------------------------------------------------
- 01_Editorial_Hero_Illustrations (26 Master Files)
  Botanical bouquets, love letters, patisserie cakes & macarons, candlelight
  dinner, perfume & diamond ring, Paris & Venice travel, digital love UI,
  boutique storefronts, skincare/spa, wedding cake & vintage cars.
- 02_Couples_And_Cute_Pets (7 Master Files)
  Modern romantic couples (umbrella, cafe, tandem bike, stargazing) & cute
  pet romance (cuddling cats, puppy with love letter, cozy armchair cat).
- 03_Modular_6in1_Icon_Packs (12 Master Files = 72 Individual Elements!)
  Romance icons, patisserie treats, date night keepsakes, hand gestures,
  honeymoon travel, digital love UI, retail/sale, self-care/beauty, cute pets,
  wedding stationery, Bauhaus abstract shapes, and editorial dividers/corners.
- 04_Copy_Space_Frames_Banners_Templates (10 Master Files)
  3 Web Hero Banners 16:9 (Cream, Dark Plum, Terracotta Coral), 4 Copy-Space
  Editorial Frames/Arches, 1 Bauhaus Wall Art Print, 1 Trio of Vertical 9:16
  Story Cards, and 1 Trio of Square 1:1 Social Carousel Cards.

--------------------------------------------------------------------------------
LOCKED MASTER COLOR PALETTE (COPY-PASTE HEX CODES FOR YOUR TYPOGRAPHY)
--------------------------------------------------------------------------------
  Deep Plum       : #2B1429   (Primary dark anchor & typography)
  Plum Mid        : #4A2146   (Secondary dark accent)
  Crimson         : #D6334E   (Hero romantic red)
  Dusty Blush     : #F28CA2   (Soft rose)
  Terracotta Coral: #E56B4E   (Warm editorial coral)
  Gallery Cream   : #FAF3E8   (Clean light neutral canvas)
  Warm Sand       : #EDE0CE   (Soft secondary neutral)
  Botanical Sage  : #2D7A62   (Deep leaf green)
  Sage Highlight  : #5BA38A   (Fresh leaf accent)
  Marigold Gold   : #F4B942   (Celebratory sparkle gold)

Enjoy creating!
`;

  const license = `================================================================================
  COMMERCIAL LICENSE AGREEMENT — MODERN ROMANCE VECTOR MEGA BUNDLE
================================================================================

By purchasing and downloading this bundle, you are granted a non-exclusive,
worldwide, perpetual Commercial License to use the included SVG, EPS, and PNG
assets under the following terms:

YOU MAY:
  [x] Use assets in unlimited personal and commercial projects (websites, apps,
      social media, email newsletters, advertisements, presentations, packaging).
  [x] Create physical end-products for sale (greeting cards, wedding invitations,
      mugs, tote bags, stickers, apparel, posters, menus) where the artwork is
      combined into a finished design or printed product.
  [x] Use assets for client design projects (agencies, freelancers, studios).
  [x] Modify, recolor, resize, crop, and combine any elements freely.

YOU MAY NOT:
  [ ] Resell, redistribute, share, or sublicense the raw SVG, EPS, or PNG files
      as-is or in another stock/clipart/vector bundle or marketplace.
  [ ] Upload these files to microstock platforms (Adobe Stock, Shutterstock,
      Vecteezy, Freepik, Creative Market, etc.) as your own stock assets.
  [ ] Claim copyright or register any unmodified asset as a trademark/logo.

All artwork is 100% original Non-AI pure vector illustration.
`;

  fs.writeFileSync(path.join(STAGING_DIR, 'README.txt'), readme, 'utf8');
  fs.writeFileSync(path.join(STAGING_DIR, 'COMMERCIAL_LICENSE.txt'), license, 'utf8');
  console.log('[DOCS] Wrote README.txt & COMMERCIAL_LICENSE.txt');
}

function getSvgDataUri(id) {
  const a = ASSETS.find((x) => x.id === id);
  if (!a) throw new Error(`Asset ${id} not found`);
  const raw = fs.readFileSync(a.svgSrc, 'utf8');
  return 'data:image/svg+xml;base64,' + Buffer.from(raw, 'utf8').toString('base64');
}

async function renderShowcaseGraphics(browser) {
  const page = await browser.newPage();

  async function snap(filename, width, height, html) {
    await page.setViewport({ width, height, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: 'load' });
    const outPath = path.join(LISTING_DIR, filename);
    await page.screenshot({ path: outPath, type: 'png' });
    console.log(`[SHOWCASE] Rendered ${filename} (${width}x${height})`);
  }

  // Full-Bleed Editorial Magazine Poster Collage CSS:
  // ZERO white boxes/tiles, ZERO grid cages, ZERO drop shadows, ZERO "Non-AI" badges.
  // Pure flat matte geometric color fields + organic varied-scale collage + sans/serif magazine typography.
  const baseCss = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Century Gothic', 'Bahnschrift', Arial, sans-serif;
      overflow: hidden;
      position: relative;
      -webkit-font-smoothing: antialiased;
    }
    .serif { font-family: Georgia, 'Times New Roman', serif; font-style: italic; }
    .sans { font-family: 'Bahnschrift', 'Century Gothic', Arial, sans-serif; }
    .art {
      position: absolute;
      object-fit: contain;
      display: block;
    }
  `;

  // 00: Square Thumbnail 1200x1200 — Full-Bleed Editorial Magazine Poster Collage
  await snap('00_thumbnail_square_1200x1200.png', 1200, 1200, `<!DOCTYPE html><html><head><style>${baseCss}
    body { width: 1200px; height: 1200px; background: ${C.cream}; }
    .bg-svg { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 0; }
    .masthead { position: relative; z-index: 5; text-align: center; padding-top: 52px; }
    .kicker { font-size: 15px; font-weight: 700; letter-spacing: 0.28em; text-transform: uppercase; color: ${C.crimson}; margin-bottom: 6px; }
    .t1 { font-size: 112px; font-weight: 700; letter-spacing: 0.04em; line-height: 0.92; color: ${C.plum}; }
    .t2 { font-size: 106px; font-weight: 700; line-height: 0.95; color: ${C.crimson}; margin-top: -6px; }
    .foot { position: absolute; bottom: 34px; left: 0; right: 0; z-index: 10; text-align: center; font-size: 14px; font-weight: 700; letter-spacing: 0.24em; text-transform: uppercase; color: ${C.cream}; }
  </style></head><body>
    <svg class="bg-svg" viewBox="0 0 1200 1200" xmlns="http://www.w3.org/2000/svg">
      <!-- Warm geometric flat backdrop shapes -->
      <circle cx="150" cy="480" r="240" fill="#F4E5D2"/>
      <circle cx="1060" cy="460" r="220" fill="#FCE2E8"/>
      <!-- Bold oversized editorial arch rising from bottom -->
      <path d="M90,1200 L90,740 A510,510 0 0,1 1110,740 L1110,1200 Z" fill="${C.plum}"/>
      <!-- Soft cream inner circle behind center couple + warm circles behind cats & cake for 100% contrast -->
      <circle cx="600" cy="760" r="245" fill="${C.cream}"/>
      <circle cx="215" cy="895" r="158" fill="#FCE2E8"/>
      <circle cx="985" cy="885" r="155" fill="#F4E5D2"/>
      <!-- Subtle flat geometric accents -->
      <circle cx="195" cy="185" r="22" fill="${C.gold}"/>
      <rect x="980" y="160" width="38" height="38" fill="${C.sage}"/>
      <circle cx="1030" cy="790" r="16" fill="${C.gold}"/>
      <circle cx="165" cy="820" r="14" fill="${C.blush}"/>
    </svg>

    <div class="masthead">
      <div class="kicker">Geometric Flat Vector Bundle</div>
      <div class="t1">MODERN</div>
      <div class="t2 serif">Romance</div>
    </div>

    <!-- Organic varied-scale collage directly on the poster -->
    <img class="art" src="${getSvgDataUri('S123')}" style="width:410px; left:-18px; top:320px; transform:rotate(-8deg); z-index:4;"/>
    <img class="art" src="${getSvgDataUri('S127')}" style="width:410px; right:-15px; top:315px; transform:rotate(6deg); z-index:4;"/>
    <img class="art" src="${getSvgDataUri('S136')}" style="width:520px; left:340px; top:525px; z-index:6;"/>
    <img class="art" src="${getSvgDataUri('S161')}" style="width:360px; left:30px; top:760px; transform:rotate(-5deg); z-index:7;"/>
    <img class="art" src="${getSvgDataUri('S166')}" style="width:360px; right:30px; top:750px; transform:rotate(5deg); z-index:7;"/>
    <img class="art" src="${getSvgDataUri('S126')}" style="width:270px; left:225px; top:370px; transform:rotate(-10deg); z-index:3;"/>
    <img class="art" src="${getSvgDataUri('S143')}" style="width:290px; right:205px; top:390px; transform:rotate(7deg); z-index:3;"/>

    <div class="foot">55 VECTOR FILES  ·  120+ ELEMENTS  ·  SVG  ·  EPS  ·  PNG</div>
  </body></html>`);

  // 01: Main Gumroad Cover Hero 1280x720 — Full-Bleed Editorial Spread Collage
  await snap('01_cover_hero_1280x720.png', 1280, 720, `<!DOCTYPE html><html><head><style>${baseCss}
    body { width: 1280px; height: 720px; background: ${C.cream}; }
    .bg-svg { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 0; }
    .left { position: relative; z-index: 8; width: 530px; height: 100%; padding: 66px 0 54px 64px; display: flex; flex-direction: column; justify-content: space-between; }
    .kicker { font-size: 13px; font-weight: 700; letter-spacing: 0.24em; text-transform: uppercase; color: ${C.crimson}; margin-bottom: 18px; }
    .h1 { font-size: 86px; font-weight: 700; line-height: 0.94; color: ${C.plum}; letter-spacing: -0.02em; }
    .h2 { font-size: 88px; font-weight: 700; line-height: 0.96; color: ${C.crimson}; margin-top: 2px; }
    .lead { font-size: 18px; line-height: 1.5; color: ${C.plumMid}; margin-top: 22px; max-width: 340px; }
    .meta-row { display: flex; align-items: center; gap: 16px; }
    .meta-txt { font-size: 12px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: ${C.plum}; white-space: nowrap; }
    .swatches { display: flex; gap: 6px; }
    .sw { width: 13px; height: 13px; }
  </style></head><body>
    <svg class="bg-svg" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
      <!-- Sweeping geometric flat color blocks on right half -->
      <path d="M620,0 L1280,0 L1280,720 L540,720 A460,460 0 0,1 620,0 Z" fill="${C.plum}"/>
      <!-- Large warm cream & blush organic circles so dark illustrations pop with zero boxes -->
      <circle cx="900" cy="365" r="240" fill="${C.cream}"/>
      <circle cx="1175" cy="155" r="165" fill="#FCE2E8"/>
      <circle cx="1165" cy="600" r="175" fill="#F4E5D2"/>
      <circle cx="650" cy="595" r="145" fill="#F4E5D2"/>
      <!-- Flat Bauhaus accents -->
      <circle cx="640" cy="120" r="24" fill="${C.gold}"/>
      <rect x="64" y="34" width="44" height="5" fill="${C.crimson}"/>
    </svg>

    <div class="left">
      <div>
        <div class="kicker">Valentine &amp; Wedding Collection</div>
        <div class="h1">Modern</div>
        <div class="h2 serif">Romance</div>
        <div class="lead sans">55 cohesive geometric flat vector illustrations, modular icon packs &amp; social templates.</div>
      </div>
      <div class="meta-row">
        <div class="meta-txt">55 FILES · 120+ ELEMENTS · SVG · EPS · PNG</div>
        <div class="swatches">
          ${[C.crimson, C.blush, C.coral, C.gold, C.sage].map((hex) => `<span class="sw" style="background:${hex};"></span>`).join('')}
        </div>
      </div>
    </div>

    <!-- Full-bleed overlapping magazine collage (zero rectangular boxes!) -->
    <img class="art" src="${getSvgDataUri('S136')}" style="width:480px; left:660px; top:120px; z-index:6;"/>
    <img class="art" src="${getSvgDataUri('S127')}" style="width:325px; right:10px; top:12px; transform:rotate(6deg); z-index:5;"/>
    <img class="art" src="${getSvgDataUri('S123')}" style="width:310px; left:545px; top:38px; transform:rotate(-10deg); z-index:4;"/>
    <img class="art" src="${getSvgDataUri('S161')}" style="width:325px; left:500px; bottom:-10px; transform:rotate(-4deg); z-index:7;"/>
    <img class="art" src="${getSvgDataUri('S166')}" style="width:335px; right:15px; bottom:-12px; transform:rotate(4deg); z-index:7;"/>
    <img class="art" src="${getSvgDataUri('S126')}" style="width:235px; left:810px; bottom:5px; transform:rotate(-7deg); z-index:8;"/>
  </body></html>`);

  // 02: Editorial Heroes Collage 1280x720 — Warm Cream & Blush Color-Block Spread
  await snap('02_preview_editorial_heroes_1280x720.png', 1280, 720, `<!DOCTYPE html><html><head><style>${baseCss}
    body { width: 1280px; height: 720px; background: ${C.cream}; }
    .bg-svg { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 0; }
    .hdr { position: relative; z-index: 10; padding: 38px 54px 0 54px; display: flex; justify-content: space-between; align-items: baseline; }
    .title { font-size: 46px; font-weight: 700; color: ${C.plum}; letter-spacing: -0.01em; }
    .title span { color: ${C.crimson}; }
    .sub { font-size: 14px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: ${C.plumMid}; }
  </style></head><body>
    <svg class="bg-svg" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
      <!-- Organic matte geometric color zones (zero boxes) -->
      <circle cx="210" cy="430" r="245" fill="#FCE2E8"/>
      <circle cx="640" cy="450" r="270" fill="#F2E4D1"/>
      <circle cx="1065" cy="415" r="240" fill="#FCE2E8"/>
      <rect x="0" y="698" width="1280" height="22" fill="${C.plum}"/>
    </svg>

    <div class="hdr">
      <div class="title">Editorial <span class="serif">Illustrations</span></div>
      <div class="sub">26 HERO SCENES · ROMANCE · PATISSERIE · TRAVEL · SPA</div>
    </div>

    <!-- 7 large illustrations arranged organically across the poster -->
    <img class="art" src="${getSvgDataUri('S121')}" style="width:335px; left:24px; top:112px; transform:rotate(-5deg); z-index:4;"/>
    <img class="art" src="${getSvgDataUri('S128')}" style="width:340px; left:310px; top:105px; transform:rotate(4deg); z-index:5;"/>
    <img class="art" src="${getSvgDataUri('S131')}" style="width:345px; left:615px; top:102px; transform:rotate(-3deg); z-index:4;"/>
    <img class="art" src="${getSvgDataUri('S141')}" style="width:340px; right:26px; top:110px; transform:rotate(5deg); z-index:5;"/>

    <img class="art" src="${getSvgDataUri('S132')}" style="width:375px; left:60px; bottom:24px; transform:rotate(3deg); z-index:6;"/>
    <img class="art" src="${getSvgDataUri('S143')}" style="width:410px; left:435px; bottom:18px; transform:rotate(-3deg); z-index:7;"/>
    <img class="art" src="${getSvgDataUri('S156')}" style="width:395px; right:55px; bottom:22px; transform:rotate(3deg); z-index:6;"/>
  </body></html>`);

  // 03: Couples, Pets & Wedding Collage 1280x720 — Deep Plum & Cream Sweeping Arch Spread
  await snap('03_preview_couples_pets_wedding_1280x720.png', 1280, 720, `<!DOCTYPE html><html><head><style>${baseCss}
    body { width: 1280px; height: 720px; background: ${C.plum}; }
    .bg-svg { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 0; }
    .hdr { position: relative; z-index: 10; padding: 38px 54px 0 54px; display: flex; justify-content: space-between; align-items: baseline; }
    .title { font-size: 46px; font-weight: 700; color: ${C.cream}; letter-spacing: -0.01em; }
    .title span { color: ${C.gold}; }
    .sub { font-size: 14px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: ${C.blush}; }
  </style></head><body>
    <svg class="bg-svg" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
      <!-- Sweeping warm cream geometric flat wave/arch across the lower poster -->
      <path d="M0,195 Q320,105 640,175 T1280,145 L1280,720 L0,720 Z" fill="${C.cream}"/>
      <circle cx="250" cy="480" r="210" fill="#F4E5D2"/>
      <circle cx="1010" cy="470" r="220" fill="#FCE2E8"/>
    </svg>

    <div class="hdr">
      <div class="title">Couples, Pets &amp; <span class="serif">Wedding</span></div>
      <div class="sub">EVERGREEN SCENES · INVITATIONS · CARDS · BRANDING</div>
    </div>

    <!-- 7 large illustrations floating organically across the cream wave -->
    <img class="art" src="${getSvgDataUri('S136')}" style="width:360px; left:30px; top:140px; transform:rotate(-4deg); z-index:5;"/>
    <img class="art" src="${getSvgDataUri('S138')}" style="width:375px; left:330px; top:145px; transform:rotate(3deg); z-index:4;"/>
    <img class="art" src="${getSvgDataUri('S146')}" style="width:335px; left:655px; top:130px; transform:rotate(-4deg); z-index:5;"/>
    <img class="art" src="${getSvgDataUri('S152')}" style="width:365px; right:20px; top:145px; transform:rotate(4deg); z-index:4;"/>

    <img class="art" src="${getSvgDataUri('S161')}" style="width:365px; left:70px; bottom:6px; transform:rotate(3deg); z-index:6;"/>
    <img class="art" src="${getSvgDataUri('S166')}" style="width:365px; left:460px; bottom:4px; transform:rotate(-2deg); z-index:7;"/>
    <img class="art" src="${getSvgDataUri('S168')}" style="width:390px; right:55px; bottom:8px; transform:rotate(3deg); z-index:6;"/>
  </body></html>`);

  // 04: Modular Packs & Ready Templates Spread 1280x720 — Warm Sand Editorial Collage
  await snap('04_preview_packs_templates_banners_1280x720.png', 1280, 720, `<!DOCTYPE html><html><head><style>${baseCss}
    body { width: 1280px; height: 720px; background: #F2E4D1; }
    .bg-svg { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 0; }
    .hdr { position: relative; z-index: 10; padding: 38px 54px 0 54px; display: flex; justify-content: space-between; align-items: baseline; gap: 20px; }
    .title { font-size: 42px; font-weight: 700; color: ${C.plum}; letter-spacing: -0.01em; white-space: nowrap; }
    .title span { color: ${C.sage}; }
    .sub { font-size: 13px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: ${C.plumMid}; white-space: nowrap; }
  </style></head><body>
    <svg class="bg-svg" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="22" height="720" fill="${C.coral}"/>
      <circle cx="980" cy="430" r="290" fill="${C.cream}"/>
      <circle cx="280" cy="450" r="230" fill="#FCE2E8"/>
    </svg>

    <div class="hdr">
      <div class="title">Icon Packs &amp; <span class="serif">Templates</span></div>
      <div class="sub">12 MODULAR PACKS (72 ICONS) · STORIES · CAROUSELS · BANNERS</div>
    </div>

    <!-- Dynamic magazine spread: stories, banner, carousels, icon packs (zero white boxes!) -->
    <img class="art" src="${getSvgDataUri('S170')}" style="width:415px; left:46px; top:142px; transform:rotate(-3deg); z-index:5;"/>
    <img class="art" src="${getSvgDataUri('S135')}" style="width:400px; left:470px; top:135px; transform:rotate(2deg); z-index:4;"/>
    <img class="art" src="${getSvgDataUri('S175')}" style="width:435px; left:445px; bottom:24px; transform:rotate(-2deg); z-index:6;"/>
    <img class="art" src="${getSvgDataUri('S129')}" style="width:375px; right:26px; top:118px; transform:rotate(3deg); z-index:5;"/>
    <img class="art" src="${getSvgDataUri('S164')}" style="width:375px; right:30px; bottom:18px; transform:rotate(-3deg); z-index:6;"/>
  </body></html>`);

  // 05: Full 55-Asset Borderless Sticker-Sheet Contact Sheet (1920x1280)
  await snap('05_preview_full_catalog_55_assets.png', 1920, 1280, `<!DOCTYPE html><html><head><style>${baseCss}
    body { width: 1920px; height: 1280px; background: ${C.cream}; padding: 42px 52px; display: flex; flex-direction: column; }
    .hdr { display: flex; justify-content: space-between; align-items: baseline; padding-bottom: 18px; margin-bottom: 16px; border-bottom: 2px solid ${C.plum}; }
    .title { font-size: 42px; font-weight: 700; color: ${C.plum}; letter-spacing: -0.01em; }
    .title span { color: ${C.crimson}; }
    .meta { font-size: 15px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: ${C.plumMid}; }
    .grid { flex: 1; display: grid; grid-template-columns: repeat(11, 1fr); grid-template-rows: repeat(5, 1fr); gap: 14px; }
    .scell { display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .scell img { width: 96%; height: 96%; object-fit: contain; }
    .scell.bleed img { width: 94%; height: 94%; object-fit: cover; }
  </style></head><body>
    <div class="hdr">
      <div class="title">Complete Collection — <span class="serif">All 55 Files</span></div>
      <div class="meta">120+ EDITABLE ELEMENTS · SVG · EPS · PNG 3000PX</div>
    </div>
    <div class="grid">
      ${ASSETS.map((a) => `<div class="scell ${a.isFullBleed ? 'bleed' : ''}"><img src="${getSvgDataUri(a.id)}"/></div>`).join('')}
    </div>
  </body></html>`);

  await page.close();
}

function writeProductCopy() {
  const md = `# Modern Romance — 55 Geometric Flat Valentine & Wedding Vector Mega Bundle (120+ Elements)

## Gumroad Listing Metadata
- **Product Name**: Modern Romance — Geometric Flat Vector Mega Bundle (55 Files / 120+ Elements)
- **Suggested Pricing**: **$19** *(Launch Promo: **$15** with code \`ROMANCE20\`)*
- **Short Summary / Tagline**:
  55 cohesive Bauhaus & Mid-Century Geometric Flat vector illustrations (120+ individual elements) in SVG, EPS & 3000px Transparent PNG. 100% Non-AI, Figma/Illustrator named layers, evergreen Valentine + Wedding + Self-Care themes.
- **Gumroad Tags**: \`valentine vectors\`, \`wedding clipart\`, \`geometric flat\`, \`bauhaus illustration\`, \`svg bundle\`, \`figma assets\`, \`romance icons\`, \`canva graphics\`, \`commercial license\`, \`non ai vector\`

---

## Sales Page Description (Copy-Paste Ready for Gumroad)

### Stop piecing together mismatched clipart. Build an entire Valentine's, Wedding, or Brand campaign in minutes.

**Modern Romance** is a studio-grade **Geometric Flat Vector Mega Bundle** built around **one locked 10-color Bauhaus & Mid-Century Editorial Style Bible**. Every single illustration, icon, couple, pet, and social template shares the exact same flat geometric craft — zero clashing styles, zero messy outlines, and **100% original Non-AI vector geometry**.

---

### What's Inside (165 Total Files — 55 Master Designs × 3 Formats)

- **26 Editorial Hero Illustrations**: Botanical rose & tulip bouquets, love letters, heart chocolate box, French macaron tower, latte art & croissant, candlelight wine dinner, velvet diamond ring box & perfume, Parisian iron tower, Venetian gondola, vintage retro scooter, smartphone love chat, laptop LDR video call, mixtape cassette, boutique shopping bags, vintage delivery van, clawfoot rose bubble bath, skincare & jade roller, gratitude journal, 3-tier wedding cake, vintage wedding car, and more.
- **7 Modern Couple & Cute Pet Scenes**: Couple under striped umbrella, Parisian cafe date, tandem bicycle ride, stargazing picnic, cuddling cats with heart tails, cute puppy with love letter, and cozy armchair sleeping cat.
- **12 Modular 6-in-1 Icon Packs (72 Individual Elements!)**: Romance icons, patisserie sweet treats, date-night keepsakes, romantic hand gestures, honeymoon travel, digital love UI, retail & sale badges, self-care & beauty, cute romantic pets, wedding stationery, Bauhaus abstract building blocks, and editorial page dividers/corners.
- **10 Copy-Space Frames, Banners & Social Templates**:
  - **3 Contrasting 16:9 Web Hero Banners** (Gallery Cream, Deep Plum Evening, Terracotta Coral)
  - **4 Copy-Space Editorial Frames & Arches** (Botanical Heart Wreath, Oval Vanity Mirror, Cozy Cottage Window, Floral Wedding Ceremony Arch)
  - **1 Bauhaus Sun & Moon Wall Art Print**
  - **Trio of Vertical 9:16 Story / Digital Invite Cards** + **Trio of Square 1:1 Social Carousel Cards**

---

### 3 Production-Ready Formats Included
1. **55 Pure Editable \`.SVG\` Files (\`3000×2000px\`)** — 100% semantic named \`<g id="...">\` layers (**0 unnamed groups**, **0 raster images**, **0 font locks**). Drag straight into **Figma, Adobe Illustrator, Affinity Designer, or Canva** and recolor in seconds.
2. **55 Pure PostScript \`.EPS\` Files (\`8.64 MP\`)** — 100% pure Bézier curves, **0 embedded bitmaps**, ready for **CorelDRAW, Illustrator CS6+, and 300 DPI print**.
3. **55 Transparent \`.PNG\` Files (\`3000×2000px\`)** — Crisp transparent backgrounds for instant drag-and-drop in **Canva, PowerPoint, Keynote, and social media**.

---

### Perfect For
- **Small Businesses & Local Brands** (Bakeries, Florists, Cafés, Skincare/Spa, Pet Shops, Boutiques)
- **Wedding Planners & Stationery Designers** (Evergreen 12-month use: Invitations, Save-the-Date, Menus, Bridal Showers)
- **Graphic Designers & Social Media Managers** (Cohesive Instagram Feeds, Stories, Email Headers, Web Banners)
- **Print-on-Demand Sellers** (Greeting cards, mugs, tote bags, stickers, wall art prints)

---

### License Included
Includes a full **Commercial License** (\`COMMERCIAL_LICENSE.txt\`) for unlimited personal, client, social media, web, packaging, and physical printed end-products. *(Reselling raw vector files as stock/clipart bundles is not permitted.)*
`;

  fs.writeFileSync(path.join(LISTING_DIR, 'gumroad_product_copy.md'), md, 'utf8');
  console.log('[COPY] Wrote gumroad_product_copy.md');
}

function createZip() {
  if (fs.existsSync(ZIP_PATH)) fs.unlinkSync(ZIP_PATH);
  execFileSync('powershell.exe', [
    '-NoProfile',
    '-Command',
    `Compress-Archive -Path '${STAGING_DIR}\\*' -DestinationPath '${ZIP_PATH}' -CompressionLevel Optimal -Force`,
  ]);
  const mb = (fs.statSync(ZIP_PATH).size / (1024 * 1024)).toFixed(2);
  console.log(`[ZIP] Created ${ZIP_PATH} (${mb} MB)`);
}

async function main() {
  const showcaseOnly = process.argv.includes('--showcase-only');
  console.log(`Packaging Modern Romance Mega Bundle (${ASSETS.length} master assets)${showcaseOnly ? ' [SHOWCASE ONLY]' : ''}...`);
  if (!showcaseOnly) {
    ensureDirs();
    copyVectors();
    writeDocs();
  }

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    pipe: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    if (!showcaseOnly) {
      await renderTransparentPngs(browser);
    }
    await renderShowcaseGraphics(browser);
  } finally {
    await browser.close();
  }

  if (!showcaseOnly) {
    writeProductCopy();
    createZip();
  }
  console.log('=== MODERN ROMANCE GUMROAD MEGA BUNDLE PACKAGING COMPLETE ===');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
