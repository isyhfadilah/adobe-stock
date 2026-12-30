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

  // Unified Modern Geometric Flat Vector Poster CSS:
  // Built in the EXACT same visual language as S121-S175 (S135 Bauhaus tiles, S170 gold-lined arches,
  // 4-point sparkles, botanical leaves, flat matte palette — zero drop shadows, zero web-UI chrome).
  const baseCss = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Century Gothic', 'Bahnschrift', Arial, sans-serif;
      overflow: hidden;
      position: relative;
      -webkit-font-smoothing: antialiased;
    }
    .sans { font-family: 'Bahnschrift', 'Century Gothic', Arial, sans-serif; }
  `;

  // Signature Modern Romance Geometric Flat Crest (Crescent + Heart + Botanical Leaves + 4-pt Sparkles)
  const crestSvg = (w = 120) => `
    <svg width="${w}" height="${Math.round(w * 0.42)}" viewBox="0 0 140 58" xmlns="http://www.w3.org/2000/svg" style="display:block;">
      <!-- Botanical Sage Leaves -->
      <path d="M52,40 C36,40 24,30 22,18 C36,18 48,26 52,40 Z" fill="${C.sage}"/>
      <path d="M88,40 C104,40 116,30 118,18 C104,18 92,26 88,40 Z" fill="${C.sage}"/>
      <path d="M46,44 C34,48 24,44 18,36 C30,34 40,36 46,44 Z" fill="${C.sageLight}"/>
      <path d="M94,44 C106,48 116,44 122,36 C110,34 100,36 94,44 Z" fill="${C.sageLight}"/>
      <!-- Geometric Heart Emblem -->
      <path d="M70,48 C70,48 50,35 50,22 C50,14 56,9 62,9 C66,9 69,11 70,15 C71,11 74,9 78,9 C84,9 90,14 90,22 C90,35 70,48 70,48 Z" fill="${C.crimson}"/>
      <path d="M70,15 C71,11 74,9 78,9 C84,9 90,14 90,22 C90,35 70,48 70,48 L70,15 Z" fill="${C.blush}"/>
      <!-- Gold 4-pt Sparkles -->
      <path d="M12,14 L14,19 L19,21 L14,23 L12,28 L10,23 L5,21 L10,19 Z" fill="${C.gold}"/>
      <path d="M128,14 L130,19 L135,21 L130,23 L128,28 L126,23 L121,21 L126,19 Z" fill="${C.gold}"/>
      <circle cx="70" cy="4" r="3" fill="${C.gold}"/>
    </svg>`;

  // Gold Diamond Divider (─── ◆ ───)
  const diamondRule = (width = 220, color = C.gold) => `
    <svg width="${width}" height="12" viewBox="0 0 ${width} 12" xmlns="http://www.w3.org/2000/svg" style="display:block;">
      <line x1="0" y1="6" x2="${width / 2 - 12}" y2="6" stroke="${color}" stroke-width="1.5"/>
      <polygon points="${width / 2},1 ${width / 2 + 5},6 ${width / 2},11 ${width / 2 - 5},6" fill="${color}"/>
      <line x1="${width / 2 + 12}" y1="6" x2="${width}" y2="6" stroke="${color}" stroke-width="1.5"/>
    </svg>`;

  // 00: Square Thumbnail 1200x1200 — Unified Geometric Flat Poster with Arch Niches
  const thumbItems = [
    { id: 'S121', tileBg: C.crimson, archBg: C.cream },
    { id: 'S127', tileBg: C.gold, archBg: C.cream },
    { id: 'S136', tileBg: C.sage, archBg: C.cream },
    { id: 'S161', tileBg: C.coral, archBg: '#FCE2E8' },
    { id: 'S166', tileBg: C.blush, archBg: C.cream },
    { id: 'S171', tileBg: C.plumMid, archBg: C.creamDark },
  ];
  await snap('00_thumbnail_square_1200x1200.png', 1200, 1200, `<!DOCTYPE html><html><head><style>${baseCss}
    body { width: 1200px; height: 1200px; background: ${C.plum}; padding: 26px; display: flex; }
    .outer { flex: 1; border: 2px solid ${C.gold}; display: flex; flex-direction: column; position: relative; background: ${C.plum}; }
    .top { padding: 34px 40px 26px 40px; display: flex; flex-direction: column; align-items: center; text-align: center; }
    .title { font-size: 74px; font-weight: 700; letter-spacing: 0.08em; color: ${C.cream}; line-height: 1.0; margin-top: 10px; }
    .title span { color: ${C.gold}; }
    .sub { font-size: 15px; font-weight: 700; letter-spacing: 0.24em; text-transform: uppercase; color: ${C.blush}; margin-top: 12px; }
    .grid { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(2, 1fr); border-top: 2px solid ${C.gold}; border-bottom: 2px solid ${C.gold}; }
    .niche-tile { display: flex; align-items: flex-end; justify-content: center; padding: 20px 20px 0 20px; position: relative; overflow: hidden; }
    .arch { width: 100%; height: 100%; border-radius: 170px 170px 0 0; display: flex; align-items: center; justify-content: center; padding: 14px; }
    .arch img { width: 92%; height: 92%; object-fit: contain; display: block; }
    .spark { position: absolute; top: 14px; right: 16px; width: 12px; height: 12px; }
    .foot { height: 64px; display: flex; align-items: center; justify-content: center; gap: 22px; font-size: 14px; font-weight: 700; letter-spacing: 0.22em; text-transform: uppercase; color: ${C.cream}; }
    .dia { color: ${C.gold}; font-size: 10px; }
  </style></head><body>
    <div class="outer">
      <div class="top">
        ${crestSvg(124)}
        <div class="title">MODERN <span>ROMANCE</span></div>
        <div style="margin-top:12px;">${diamondRule(260, C.gold)}</div>
        <div class="sub">55 GEOMETRIC FLAT VECTOR FILES · 120+ ELEMENTS</div>
      </div>
      <div class="grid">
        ${thumbItems.map((it) => `
          <div class="niche-tile" style="background:${it.tileBg};">
            <svg class="spark" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg"><path d="M8,0 L10,6 L16,8 L10,10 L8,16 L6,10 L0,8 L6,6 Z" fill="${C.cream}"/></svg>
            <div class="arch" style="background:${it.archBg};">
              <img src="${getSvgDataUri(it.id)}"/>
            </div>
          </div>`).join('')}
      </div>
      <div class="foot">
        <span>SVG EDITABLE</span><span class="dia">◆</span>
        <span>EPS 8.64MP</span><span class="dia">◆</span>
        <span>PNG 3000PX</span><span class="dia">◆</span>
        <span>COMMERCIAL LICENSE</span>
      </div>
    </div>
  </body></html>`);

  // 01: Main Gumroad Cover Hero 1280x720 — S135-Style Bauhaus Mosaic Poster
  const coverTiles = [
    { id: 'S121', tileBg: C.crimson, archBg: C.cream },
    { id: 'S127', tileBg: C.gold, archBg: C.cream },
    { id: 'S136', tileBg: C.sage, archBg: C.cream },
    { id: 'S161', tileBg: C.coral, archBg: '#FCE2E8' },
    { id: 'S166', tileBg: C.blush, archBg: C.cream },
    { id: 'S143', tileBg: C.plumMid, archBg: C.creamDark },
  ];
  await snap('01_cover_hero_1280x720.png', 1280, 720, `<!DOCTYPE html><html><head><style>${baseCss}
    body { width: 1280px; height: 720px; background: ${C.plum}; display: flex; }
    .left { width: 496px; height: 100%; background: ${C.plum}; padding: 34px; display: flex; }
    .left-frame { flex: 1; border: 2px solid ${C.gold}; padding: 42px 36px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; text-align: center; position: relative; }
    .kicker { font-size: 12px; font-weight: 700; letter-spacing: 0.24em; text-transform: uppercase; color: ${C.blush}; margin-top: 12px; }
    .h1 { font-size: 62px; font-weight: 700; line-height: 1.02; letter-spacing: 0.05em; color: ${C.cream}; margin-top: 14px; }
    .h1 span { color: ${C.gold}; }
    .desc { font-size: 16px; line-height: 1.55; color: ${C.creamDark}; max-width: 320px; }
    .specs { width: 100%; border-top: 1.5px solid ${C.plumMid}; padding-top: 20px; display: flex; flex-direction: column; gap: 8px; }
    .specs .big { font-size: 15px; font-weight: 700; letter-spacing: 0.18em; color: ${C.gold}; text-transform: uppercase; }
    .specs .small { font-size: 12px; font-weight: 700; letter-spacing: 0.2em; color: ${C.cream}; text-transform: uppercase; opacity: 0.9; }
    .right { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(2, 1fr); }
    .tile { display: flex; align-items: flex-end; justify-content: center; padding: 18px 16px 0 16px; position: relative; overflow: hidden; }
    .arch { width: 100%; height: 100%; border-radius: 130px 130px 0 0; display: flex; align-items: center; justify-content: center; padding: 12px; }
    .arch img { width: 92%; height: 92%; object-fit: contain; display: block; }
    .spark { position: absolute; top: 12px; right: 12px; width: 11px; height: 11px; }
  </style></head><body>
    <div class="left">
      <div class="left-frame">
        <div style="display:flex;flex-direction:column;align-items:center;">
          ${crestSvg(128)}
          <div class="kicker">VALENTINE &amp; WEDDING COLLECTION</div>
          <div class="h1">MODERN<br/><span>ROMANCE</span></div>
        </div>
        ${diamondRule(200, C.gold)}
        <div class="desc sans">55 cohesive geometric flat vector scenes, modular icon packs &amp; social templates.</div>
        <div class="specs">
          <div class="big">55 FILES ◆ 120+ ELEMENTS</div>
          <div class="small">SVG · EPS · PNG 3000PX</div>
        </div>
      </div>
    </div>
    <div class="right">
      ${coverTiles.map((it) => `
        <div class="tile" style="background:${it.tileBg};">
          <svg class="spark" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg"><path d="M8,0 L10,6 L16,8 L10,10 L8,16 L6,10 L0,8 L6,6 Z" fill="${C.cream}"/></svg>
          <div class="arch" style="background:${it.archBg};">
            <img src="${getSvgDataUri(it.id)}"/>
          </div>
        </div>`).join('')}
    </div>
  </body></html>`);

  // 02: Editorial Heroes — Warm Cream Geometric Arch Gallery
  const p2Items = [
    { id: 'S121', archBg: '#FFFFFF' },
    { id: 'S123', archBg: '#FCE2E8' },
    { id: 'S128', archBg: '#FFFFFF' },
    { id: 'S131', archBg: '#F4E5D2' },
    { id: 'S132', archBg: '#F4E5D2' },
    { id: 'S141', archBg: '#FFFFFF' },
    { id: 'S143', archBg: '#FCE2E8' },
    { id: 'S156', archBg: '#FFFFFF' },
  ];
  await snap('02_preview_editorial_heroes_1280x720.png', 1280, 720, `<!DOCTYPE html><html><head><style>${baseCss}
    body { width: 1280px; height: 720px; background: ${C.plum}; padding: 16px; display: flex; }
    .canvas { flex: 1; background: ${C.cream}; border: 2px solid ${C.gold}; padding: 28px 36px 26px 36px; display: flex; flex-direction: column; }
    .hdr { display: flex; flex-direction: column; align-items: center; text-align: center; margin-bottom: 22px; }
    .hdr h2 { font-size: 32px; font-weight: 700; letter-spacing: 0.1em; color: ${C.plum}; text-transform: uppercase; }
    .hdr h2 span { color: ${C.crimson}; }
    .hdr p { font-size: 12px; font-weight: 700; letter-spacing: 0.22em; color: ${C.plumMid}; margin-top: 8px; text-transform: uppercase; }
    .grid { flex: 1; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(2, 1fr); gap: 18px 22px; }
    .arch-card { border-radius: 130px 130px 0 0; border: 1.5px solid #E2D2BC; display: flex; align-items: center; justify-content: center; padding: 14px; overflow: hidden; }
    .arch-card img { width: 92%; height: 92%; object-fit: contain; display: block; }
  </style></head><body>
    <div class="canvas">
      <div class="hdr">
        <h2>EDITORIAL <span>ILLUSTRATIONS</span></h2>
        <div style="margin-top:8px;">${diamondRule(180, C.crimson)}</div>
        <p>26 HERO SCENES · ROMANCE · PATISSERIE · PARIS TRAVEL · SELF-CARE SPA</p>
      </div>
      <div class="grid">
        ${p2Items.map((it) => `<div class="arch-card" style="background:${it.archBg};"><img src="${getSvgDataUri(it.id)}"/></div>`).join('')}
      </div>
    </div>
  </body></html>`);

  // 03: Couples, Pets & Wedding — Deep Plum Night-Edition Arch Gallery
  const p3Items = [
    { id: 'S136', archBg: C.cream },
    { id: 'S138', archBg: '#FCE2E8' },
    { id: 'S146', archBg: C.cream },
    { id: 'S152', archBg: '#F4E5D2' },
    { id: 'S161', archBg: '#F4E5D2' },
    { id: 'S162', archBg: C.cream },
    { id: 'S166', archBg: '#FCE2E8' },
    { id: 'S168', archBg: C.cream },
  ];
  await snap('03_preview_couples_pets_wedding_1280x720.png', 1280, 720, `<!DOCTYPE html><html><head><style>${baseCss}
    body { width: 1280px; height: 720px; background: ${C.plum}; padding: 16px; display: flex; }
    .canvas { flex: 1; background: ${C.plum}; border: 2px solid ${C.gold}; padding: 28px 36px 26px 36px; display: flex; flex-direction: column; }
    .hdr { display: flex; flex-direction: column; align-items: center; text-align: center; margin-bottom: 22px; }
    .hdr h2 { font-size: 32px; font-weight: 700; letter-spacing: 0.1em; color: ${C.cream}; text-transform: uppercase; }
    .hdr h2 span { color: ${C.gold}; }
    .hdr p { font-size: 12px; font-weight: 700; letter-spacing: 0.22em; color: ${C.blush}; margin-top: 8px; text-transform: uppercase; }
    .grid { flex: 1; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(2, 1fr); gap: 18px 22px; }
    .arch-card { border-radius: 130px 130px 0 0; border: 1.5px solid ${C.gold}; display: flex; align-items: center; justify-content: center; padding: 14px; overflow: hidden; }
    .arch-card img { width: 92%; height: 92%; object-fit: contain; display: block; }
  </style></head><body>
    <div class="canvas">
      <div class="hdr">
        <h2>COUPLES, PETS &amp; <span>WEDDING</span></h2>
        <div style="margin-top:8px;">${diamondRule(180, C.gold)}</div>
        <p>EVERGREEN SCENES · INVITATIONS · GREETING CARDS · BRANDING</p>
      </div>
      <div class="grid">
        ${p3Items.map((it) => `<div class="arch-card" style="background:${it.archBg};"><img src="${getSvgDataUri(it.id)}"/></div>`).join('')}
      </div>
    </div>
  </body></html>`);

  // 04: Modular Icon Packs & Ready Templates — Sage-Framed Geometric Flat Poster
  const p4Ids = ['S129', 'S139', 'S164', 'S170', 'S175', 'S135'];
  await snap('04_preview_packs_templates_banners_1280x720.png', 1280, 720, `<!DOCTYPE html><html><head><style>${baseCss}
    body { width: 1280px; height: 720px; background: ${C.sage}; padding: 16px; display: flex; }
    .canvas { flex: 1; background: ${C.cream}; border: 2px solid ${C.gold}; padding: 28px 36px 26px 36px; display: flex; flex-direction: column; }
    .hdr { display: flex; flex-direction: column; align-items: center; text-align: center; margin-bottom: 20px; }
    .hdr h2 { font-size: 32px; font-weight: 700; letter-spacing: 0.1em; color: ${C.plum}; text-transform: uppercase; }
    .hdr h2 span { color: ${C.sage}; }
    .hdr p { font-size: 12px; font-weight: 700; letter-spacing: 0.2em; color: ${C.plumMid}; margin-top: 8px; text-transform: uppercase; }
    .grid { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(2, 1fr); gap: 18px 20px; }
    .frame-card { background: #FFFFFF; border: 1.5px solid #DFCEB8; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 10px; }
    .frame-card.bleed { padding: 0; border-color: ${C.plum}; }
    .frame-card img { width: 94%; height: 94%; object-fit: contain; display: block; }
    .frame-card.bleed img { width: 100%; height: 100%; object-fit: cover; }
  </style></head><body>
    <div class="canvas">
      <div class="hdr">
        <h2>ICON PACKS &amp; <span>TEMPLATES</span></h2>
        <div style="margin-top:8px;">${diamondRule(180, C.sage)}</div>
        <p>12 MODULAR 6-IN-1 PACKS (72 ICONS) · 9:16 STORIES · 1:1 CAROUSELS · 16:9 BANNERS</p>
      </div>
      <div class="grid">
        ${p4Ids.map((id) => `<div class="frame-card ${id === 'S135' ? 'bleed' : ''}"><img src="${getSvgDataUri(id)}"/></div>`).join('')}
      </div>
    </div>
  </body></html>`);

  // 05: Full 55-Asset Archival Geometric Flat Contact Sheet (1920x1280)
  await snap('05_preview_full_catalog_55_assets.png', 1920, 1280, `<!DOCTYPE html><html><head><style>${baseCss}
    body { width: 1920px; height: 1280px; background: ${C.plum}; padding: 20px; display: flex; }
    .canvas { flex: 1; background: ${C.cream}; border: 2px solid ${C.gold}; padding: 30px 40px 28px 40px; display: flex; flex-direction: column; }
    .hdr { display: flex; flex-direction: column; align-items: center; text-align: center; margin-bottom: 18px; }
    .hdr h2 { font-size: 36px; font-weight: 700; letter-spacing: 0.1em; color: ${C.plum}; text-transform: uppercase; }
    .hdr h2 span { color: ${C.crimson}; }
    .hdr p { font-size: 13px; font-weight: 700; letter-spacing: 0.22em; color: ${C.plumMid}; margin-top: 8px; text-transform: uppercase; }
    .grid { flex: 1; display: grid; grid-template-columns: repeat(11, 1fr); grid-template-rows: repeat(5, 1fr); gap: 14px; }
    .scell { display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .scell img { width: 96%; height: 96%; object-fit: contain; display: block; }
    .scell.bleed img { width: 92%; height: 92%; object-fit: cover; }
  </style></head><body>
    <div class="canvas">
      <div class="hdr">
        <h2>COMPLETE COLLECTION — <span>ALL 55 FILES</span></h2>
        <div style="margin-top:8px;">${diamondRule(220, C.crimson)}</div>
        <p>120+ EDITABLE ELEMENTS · SVG · EPS 8.64MP · PNG 3000PX · COMMERCIAL LICENSE</p>
      </div>
      <div class="grid">
        ${ASSETS.map((a) => `<div class="scell ${a.isFullBleed ? 'bleed' : ''}"><img src="${getSvgDataUri(a.id)}"/></div>`).join('')}
      </div>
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
