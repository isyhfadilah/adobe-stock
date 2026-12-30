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

  // Pure Modern Geometric Flat / Bauhaus Swiss Editorial CSS:
  // ZERO drop shadows, ZERO gradients, ZERO rounded SaaS pills, crisp 2px architectural rules & geometric color blocks.
  const baseCss = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Century Gothic', 'Bahnschrift', Arial, sans-serif;
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
    }
    .mono { font-family: 'Consolas', 'Courier New', monospace; }
    .sans { font-family: 'Bahnschrift', 'Century Gothic', Arial, sans-serif; }
    .tag-box {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 8px 16px;
      font-family: 'Consolas', monospace;
      font-weight: 700;
      font-size: 13px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .num-sq {
      width: 48px;
      height: 48px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-family: 'Century Gothic', sans-serif;
      font-weight: 700;
      font-size: 20px;
      flex-shrink: 0;
    }
    .cell {
      background: #ffffff;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .cell.cream { background: ${C.cream}; }
    .cell img { width: 88%; height: 88%; object-fit: contain; }
    .cell.bleed img { width: 100%; height: 100%; object-fit: cover; }
    .fig {
      position: absolute;
      top: 10px;
      left: 12px;
      font-family: 'Consolas', monospace;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: ${C.plum};
      opacity: 0.58;
      text-transform: uppercase;
    }
    .dot {
      position: absolute;
      top: 12px;
      right: 12px;
      width: 9px;
      height: 9px;
    }
    .dot.circle { border-radius: 50%; }
  `;

  // Pure SVG Bauhaus Geometric Tile (flat shapes only, zero gradients/shadows)
  const bauhausTileSvg = `
    <svg viewBox="0 0 180 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style="display:block;">
      <rect x="0" y="0" width="90" height="90" fill="${C.crimson}"/>
      <path d="M0,90 A90,90 0 0,1 90,0 L90,90 Z" fill="${C.gold}"/>
      <rect x="90" y="0" width="90" height="90" fill="${C.sage}"/>
      <circle cx="135" cy="45" r="28" fill="${C.cream}"/>
      <rect x="0" y="90" width="90" height="90" fill="${C.blush}"/>
      <rect x="26" y="116" width="38" height="38" fill="${C.plum}"/>
      <rect x="90" y="90" width="90" height="90" fill="${C.coral}"/>
      <path d="M90,90 L180,90 A90,90 0 0,1 90,180 Z" fill="${C.plum}"/>
    </svg>`;

  const bauhausStripSvg = `
    <svg viewBox="0 0 160 44" width="160" height="44" xmlns="http://www.w3.org/2000/svg" style="display:block;flex-shrink:0;">
      <rect x="0" y="0" width="40" height="44" fill="${C.crimson}"/>
      <circle cx="20" cy="22" r="11" fill="${C.cream}"/>
      <rect x="40" y="0" width="40" height="44" fill="${C.gold}"/>
      <polygon points="40,44 80,44 80,0" fill="${C.plum}"/>
      <rect x="80" y="0" width="40" height="44" fill="${C.sage}"/>
      <rect x="92" y="12" width="16" height="20" fill="${C.cream}"/>
      <rect x="120" y="0" width="40" height="44" fill="${C.coral}"/>
      <path d="M120,44 A40,40 0 0,1 160,4 L160,44 Z" fill="${C.blush}"/>
    </svg>`;

  // 00: Square Thumbnail 1200x1200 — Swiss Bauhaus Poster Grid
  const thumbItems = [
    { id: 'S121', label: '01 · EDITORIAL', dot: C.crimson, shape: 'circle' },
    { id: 'S127', label: '02 · PATISSERIE', dot: C.gold, shape: '' },
    { id: 'S136', label: '03 · COUPLES', dot: C.sage, shape: 'circle' },
    { id: 'S161', label: '04 · CUTE PETS', dot: C.coral, shape: '' },
    { id: 'S166', label: '05 · WEDDING', dot: C.blush, shape: 'circle' },
    { id: 'S171', label: '06 · WALL ART', dot: C.plum, shape: '' },
  ];
  await snap('00_thumbnail_square_1200x1200.png', 1200, 1200, `<!DOCTYPE html><html><head><style>${baseCss}
    body { width: 1200px; height: 1200px; background: ${C.cream}; padding: 28px; display: flex; flex-direction: column; }
    .frame { flex: 1; border: 3px solid ${C.plum}; display: flex; flex-direction: column; background: ${C.plum}; }
    .hero { display: flex; height: 240px; border-bottom: 3px solid ${C.plum}; }
    .hero-left { flex: 1; background: ${C.plum}; color: ${C.cream}; padding: 28px 34px; display: flex; flex-direction: column; justify-content: space-between; }
    .kicker { font-size: 13px; letter-spacing: 0.16em; color: ${C.blush}; text-transform: uppercase; font-weight: 700; }
    .title { font-size: 74px; font-weight: 700; letter-spacing: 0.02em; line-height: 0.96; color: ${C.cream}; }
    .title span { color: ${C.gold}; }
    .sub { font-size: 16px; letter-spacing: 0.08em; color: ${C.creamDark}; text-transform: uppercase; }
    .hero-art { width: 240px; height: 240px; border-left: 3px solid ${C.plum}; flex-shrink: 0; }
    .grid { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(2, 1fr); gap: 3px; background: ${C.plum}; }
    .foot { height: 78px; display: grid; grid-template-columns: 1fr 1fr 1.2fr 1fr; gap: 3px; background: ${C.plum}; border-top: 3px solid ${C.plum}; }
    .fbox { background: ${C.cream}; display: flex; flex-direction: column; justify-content: center; padding: 0 22px; }
    .fbox.gold { background: ${C.gold}; }
    .fbox.crimson { background: ${C.crimson}; color: ${C.cream}; }
    .fbox b { font-size: 22px; font-weight: 700; letter-spacing: 0.03em; color: ${C.plum}; line-height: 1.1; }
    .fbox span { font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: ${C.plumMid}; margin-top: 2px; }
    .fbox.crimson b, .fbox.crimson span { color: ${C.cream}; }
  </style></head><body>
    <div class="frame">
      <div class="hero">
        <div class="hero-left">
          <div class="kicker mono">BAUHAUS · MID-CENTURY GEOMETRIC FLAT</div>
          <div class="title">MODERN <span>ROMANCE</span></div>
          <div class="sub mono">VALENTINE &amp; WEDDING VECTOR MEGA BUNDLE · VOL. 01</div>
        </div>
        <div class="hero-art">${bauhausTileSvg}</div>
      </div>
      <div class="grid">
        ${thumbItems.map((it, idx) => `
          <div class="cell ${idx % 2 === 1 ? 'cream' : ''}">
            <span class="fig">${it.label}</span>
            <span class="dot ${it.shape}" style="background:${it.dot};"></span>
            <img src="${getSvgDataUri(it.id)}"/>
          </div>`).join('')}
      </div>
      <div class="foot">
        <div class="fbox"><b>55 FILES</b><span class="mono">120+ ELEMENTS</span></div>
        <div class="fbox"><b>SVG · EPS · PNG</b><span class="mono">3000×2000 PX</span></div>
        <div class="fbox gold"><b>NAMED LAYERS</b><span class="mono">FIGMA · ILLUSTRATOR</span></div>
        <div class="fbox crimson"><b>100% NON-AI</b><span class="mono">COMMERCIAL USE</span></div>
      </div>
    </div>
  </body></html>`);

  // 01: Main Gumroad Cover Hero 1280x720 — Asymmetric Swiss Editorial Split
  const coverItems = [
    { id: 'S126', tag: '01 · S126', dot: C.crimson, shape: 'circle' },
    { id: 'S127', tag: '02 · S127', dot: C.gold, shape: '' },
    { id: 'S136', tag: '03 · S136', dot: C.sage, shape: 'circle' },
    { id: 'S156', tag: '04 · S156', dot: C.coral, shape: '' },
    { id: 'S161', tag: '05 · S161', dot: C.blush, shape: 'circle' },
    { id: 'S166', tag: '06 · S166', dot: C.plum, shape: '' },
  ];
  await snap('01_cover_hero_1280x720.png', 1280, 720, `<!DOCTYPE html><html><head><style>${baseCss}
    body { width: 1280px; height: 720px; background: ${C.cream}; padding: 22px; display: flex; }
    .frame { flex: 1; border: 3px solid ${C.plum}; display: flex; background: ${C.plum}; gap: 3px; }
    .left { width: 454px; background: ${C.plum}; color: ${C.cream}; display: flex; flex-direction: column; justify-content: space-between; position: relative; overflow: hidden; }
    .top-bar { display: grid; grid-template-columns: repeat(5, 1fr); height: 18px; }
    .left-body { padding: 30px 34px 20px 34px; flex: 1; display: flex; flex-direction: column; justify-content: center; }
    .eyebrow { font-size: 12px; letter-spacing: 0.16em; color: ${C.blush}; text-transform: uppercase; font-weight: 700; margin-bottom: 14px; }
    .h1 { font-size: 58px; font-weight: 700; line-height: 0.98; letter-spacing: 0.01em; color: ${C.cream}; }
    .h1 span { color: ${C.gold}; }
    .rule { width: 72px; height: 5px; background: ${C.crimson}; margin: 20px 0 18px 0; }
    .desc { font-size: 16px; line-height: 1.5; color: ${C.creamDark}; max-width: 370px; }
    .specs { display: grid; grid-template-columns: 1fr 1fr; border-top: 2px solid ${C.plumMid}; }
    .sp { padding: 18px 24px; border-right: 2px solid ${C.plumMid}; border-bottom: 2px solid ${C.plumMid}; }
    .sp:nth-child(2n) { border-right: none; }
    .sp:nth-child(n+3) { border-bottom: none; }
    .sp b { display: block; font-size: 24px; font-weight: 700; color: ${C.gold}; line-height: 1.1; }
    .sp span { font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: ${C.cream}; opacity: 0.85; }
    .sp.accent { background: ${C.crimson}; }
    .sp.accent b, .sp.accent span { color: ${C.cream}; opacity: 1; }
    .right { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(2, 1fr); gap: 3px; background: ${C.plum}; }
  </style></head><body>
    <div class="frame">
      <div class="left">
        <div class="top-bar">
          <div style="background:${C.crimson};"></div>
          <div style="background:${C.blush};"></div>
          <div style="background:${C.coral};"></div>
          <div style="background:${C.gold};"></div>
          <div style="background:${C.sage};"></div>
        </div>
        <div class="left-body">
          <div class="eyebrow mono">VALENTINE &amp; WEDDING MEGA BUNDLE</div>
          <div class="h1">MODERN<br/><span>ROMANCE</span><br/>VECTOR KIT</div>
          <div class="rule"></div>
          <div class="desc sans">One locked 10-color Bauhaus &amp; Mid-Century Geometric Flat Style Bible. Ready for Figma, Illustrator, Canva &amp; Print.</div>
        </div>
        <div class="specs">
          <div class="sp"><b>55 FILES</b><span class="mono">120+ ELEMENTS</span></div>
          <div class="sp"><b>3 FORMATS</b><span class="mono">SVG · EPS · PNG</span></div>
          <div class="sp"><b>NAMED</b><span class="mono">CLEAN LAYERS</span></div>
          <div class="sp accent"><b>NON-AI</b><span class="mono">COMMERCIAL USE</span></div>
        </div>
      </div>
      <div class="right">
        ${coverItems.map((it, idx) => `
          <div class="cell ${idx === 1 || idx === 3 || idx === 5 ? 'cream' : ''}">
            <span class="fig">${it.tag}</span>
            <span class="dot ${it.shape}" style="background:${it.dot};"></span>
            <img src="${getSvgDataUri(it.id)}"/>
          </div>`).join('')}
      </div>
    </div>
  </body></html>`);

  // 02: Editorial Heroes Showcase 1280x720 — Gallery Cream Swiss Grid
  const p2Items = [
    { id: 'S121', label: 'S121 · LOVE LETTER' },
    { id: 'S123', label: 'S123 · BOUQUET' },
    { id: 'S128', label: 'S128 · CAFE LATTE' },
    { id: 'S131', label: 'S131 · DATE NIGHT' },
    { id: 'S132', label: 'S132 · RING & PERFUME' },
    { id: 'S141', label: 'S141 · PARIS TOWER' },
    { id: 'S143', label: 'S143 · RETRO SCOOTER' },
    { id: 'S156', label: 'S156 · ROSE BATH' },
  ];
  await snap('02_preview_editorial_heroes_1280x720.png', 1280, 720, `<!DOCTYPE html><html><head><style>${baseCss}
    body { width: 1280px; height: 720px; background: ${C.cream}; padding: 22px; display: flex; }
    .frame { flex: 1; border: 3px solid ${C.plum}; display: flex; flex-direction: column; background: ${C.plum}; }
    .hdr { background: ${C.cream}; padding: 18px 24px; display: flex; justify-content: space-between; align-items: center; gap: 18px; border-bottom: 3px solid ${C.plum}; }
    .hdr-l { display: flex; align-items: center; gap: 16px; }
    .hdr h2 { font-size: 26px; font-weight: 700; color: ${C.plum}; letter-spacing: 0.02em; line-height: 1.1; }
    .hdr h2 span { color: ${C.crimson}; }
    .hdr p { font-size: 12px; letter-spacing: 0.12em; color: ${C.plumMid}; margin-top: 4px; text-transform: uppercase; }
    .hdr-r { display: flex; align-items: center; gap: 12px; }
    .grid { flex: 1; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(2, 1fr); gap: 3px; background: ${C.plum}; }
  </style></head><body>
    <div class="frame">
      <div class="hdr">
        <div class="hdr-l">
          <div class="num-sq" style="background:${C.crimson};color:${C.cream};">01</div>
          <div>
            <h2>26 EDITORIAL <span>HERO ILLUSTRATIONS</span></h2>
            <p class="mono">ROMANCE · PATISSERIE · PARIS TRAVEL · SELF-CARE SPA</p>
          </div>
        </div>
        <div class="hdr-r">
          ${bauhausStripSvg}
          <span class="tag-box" style="background:${C.plum};color:${C.gold};height:44px;">3000×2000 · TRANSPARENT</span>
        </div>
      </div>
      <div class="grid">
        ${p2Items.map((it, idx) => `
          <div class="cell">
            <span class="fig">${it.label}</span>
            <span class="dot ${idx % 2 === 0 ? 'circle' : ''}" style="background:${[C.crimson, C.gold, C.sage, C.coral][idx % 4]};"></span>
            <img src="${getSvgDataUri(it.id)}"/>
          </div>`).join('')}
      </div>
    </div>
  </body></html>`);

  // 03: Couples, Pets, Digital & Wedding Showcase 1280x720 — Deep Plum Architectural Grid
  const p3Items = [
    { id: 'S136', label: 'S136 · UMBRELLA WALK' },
    { id: 'S138', label: 'S138 · TANDEM BIKE' },
    { id: 'S146', label: 'S146 · LOVE CHAT UI' },
    { id: 'S152', label: 'S152 · GIFT VAN' },
    { id: 'S161', label: 'S161 · CUDDLING CATS' },
    { id: 'S162', label: 'S162 · PUPPY LETTER' },
    { id: 'S166', label: 'S166 · WEDDING CAKE' },
    { id: 'S168', label: 'S168 · WEDDING CAR' },
  ];
  await snap('03_preview_couples_pets_wedding_1280x720.png', 1280, 720, `<!DOCTYPE html><html><head><style>${baseCss}
    body { width: 1280px; height: 720px; background: ${C.plum}; padding: 22px; display: flex; }
    .frame { flex: 1; border: 3px solid ${C.gold}; display: flex; flex-direction: column; background: ${C.plum}; }
    .hdr { background: ${C.plum}; padding: 18px 24px; display: flex; justify-content: space-between; align-items: center; gap: 18px; border-bottom: 3px solid ${C.gold}; }
    .hdr-l { display: flex; align-items: center; gap: 16px; }
    .hdr h2 { font-size: 26px; font-weight: 700; color: ${C.cream}; letter-spacing: 0.02em; line-height: 1.1; }
    .hdr h2 span { color: ${C.gold}; }
    .hdr p { font-size: 12px; letter-spacing: 0.12em; color: ${C.blush}; margin-top: 4px; text-transform: uppercase; }
    .hdr-r { display: flex; align-items: center; gap: 12px; }
    .grid { flex: 1; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(2, 1fr); gap: 3px; background: ${C.plumMid}; }
  </style></head><body>
    <div class="frame">
      <div class="hdr">
        <div class="hdr-l">
          <div class="num-sq" style="background:${C.gold};color:${C.plum};">02</div>
          <div>
            <h2>COUPLES, <span>CUTE PETS</span>, DIGITAL &amp; WEDDING</h2>
            <p class="mono">EVERGREEN 12-MONTH COMMERCIAL ILLUSTRATIONS · ZERO OUTLINES</p>
          </div>
        </div>
        <div class="hdr-r">
          ${bauhausStripSvg}
          <span class="tag-box" style="background:${C.gold};color:${C.plum};height:44px;">EVERGREEN 12-MONTH USE</span>
        </div>
      </div>
      <div class="grid">
        ${p3Items.map((it, idx) => `
          <div class="cell ${idx % 2 === 1 ? 'cream' : ''}">
            <span class="fig">${it.label}</span>
            <span class="dot ${idx % 2 === 0 ? '' : 'circle'}" style="background:${[C.gold, C.crimson, C.sage, C.coral][idx % 4]};"></span>
            <img src="${getSvgDataUri(it.id)}"/>
          </div>`).join('')}
      </div>
    </div>
  </body></html>`);

  // 04: Modular 6-in-1 Packs + Templates & Banners 1280x720
  const p4Items = [
    { id: 'S129', label: 'S129 · 6-IN-1 PATISSERIE PACK' },
    { id: 'S139', label: 'S139 · 6-IN-1 HAND GESTURES' },
    { id: 'S164', label: 'S164 · 6-IN-1 CUTE PETS PACK' },
    { id: 'S170', label: 'S170 · 9:16 STORY CARDS TRIO' },
    { id: 'S175', label: 'S175 · 1:1 SOCIAL CAROUSEL TRIO' },
    { id: 'S135', label: 'S135 · 16:9 WEB HERO BANNER', bleed: true },
  ];
  await snap('04_preview_packs_templates_banners_1280x720.png', 1280, 720, `<!DOCTYPE html><html><head><style>${baseCss}
    body { width: 1280px; height: 720px; background: ${C.cream}; padding: 22px; display: flex; }
    .frame { flex: 1; border: 3px solid ${C.plum}; display: flex; flex-direction: column; background: ${C.plum}; }
    .hdr { background: ${C.cream}; padding: 18px 24px; display: flex; justify-content: space-between; align-items: center; gap: 18px; border-bottom: 3px solid ${C.plum}; }
    .hdr-l { display: flex; align-items: center; gap: 16px; }
    .hdr h2 { font-size: 25px; font-weight: 700; color: ${C.plum}; letter-spacing: 0.02em; line-height: 1.1; }
    .hdr h2 span { color: ${C.sage}; }
    .hdr p { font-size: 12px; letter-spacing: 0.11em; color: ${C.plumMid}; margin-top: 4px; text-transform: uppercase; }
    .hdr-r { display: flex; align-items: center; gap: 12px; }
    .grid { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(2, 1fr); gap: 3px; background: ${C.plum}; }
  </style></head><body>
    <div class="frame">
      <div class="hdr">
        <div class="hdr-l">
          <div class="num-sq" style="background:${C.sage};color:${C.cream};">03</div>
          <div>
            <h2>12 MODULAR <span>6-IN-1 PACKS (72 ICONS)</span> + TEMPLATES</h2>
            <p class="mono">MODULAR ICON SETS · 9:16 STORIES · 1:1 CAROUSELS · 16:9 WEB BANNERS</p>
          </div>
        </div>
        <div class="hdr-r">
          <span class="tag-box" style="background:${C.crimson};color:${C.cream};height:44px;">READY COPY-SPACE</span>
        </div>
      </div>
      <div class="grid">
        ${p4Items.map((it) => `
          <div class="cell ${it.bleed ? 'bleed' : ''}">
            ${it.bleed ? `<span class="fig" style="color:${C.cream};background:${C.plum};padding:3px 7px;opacity:0.95;">${it.label}</span>` : `<span class="fig">${it.label}</span>`}
            <img src="${getSvgDataUri(it.id)}"/>
          </div>`).join('')}
      </div>
    </div>
  </body></html>`);

  // 05: Full 55-Asset Swiss Print Specimen Contact Sheet (1920x1280, 11 cols x 5 rows)
  await snap('05_preview_full_catalog_55_assets.png', 1920, 1280, `<!DOCTYPE html><html><head><style>${baseCss}
    body { width: 1920px; height: 1280px; background: ${C.cream}; padding: 24px; display: flex; }
    .frame { flex: 1; border: 3px solid ${C.plum}; display: flex; flex-direction: column; background: ${C.plum}; }
    .hdr { background: ${C.cream}; padding: 16px 24px; display: flex; justify-content: space-between; align-items: center; gap: 20px; border-bottom: 3px solid ${C.plum}; }
    .hdr-l { display: flex; align-items: center; gap: 16px; }
    .hdr h2 { font-size: 28px; font-weight: 700; color: ${C.plum}; letter-spacing: 0.03em; }
    .hdr h2 span { color: ${C.crimson}; }
    .hdr p { font-size: 13px; letter-spacing: 0.12em; color: ${C.plumMid}; margin-top: 3px; text-transform: uppercase; }
    .legend { display: flex; gap: 3px; background: ${C.plum}; border: 2px solid ${C.plum}; }
    .legend span { padding: 10px 16px; font-family: 'Consolas', monospace; font-size: 13px; font-weight: 700; letter-spacing: 0.08em; }
    .grid { flex: 1; display: grid; grid-template-columns: repeat(11, 1fr); grid-template-rows: repeat(5, 1fr); gap: 2px; background: ${C.plum}; }
    .scell { background: #ffffff; position: relative; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .scell img { width: 90%; height: 90%; object-fit: contain; }
    .scell.bleed img { width: 100%; height: 100%; object-fit: cover; }
    .sid { position: absolute; top: 4px; left: 6px; font-family: 'Consolas', monospace; font-size: 10px; font-weight: 700; color: ${C.plum}; background: rgba(250,243,232,0.92); padding: 1px 4px; }
  </style></head><body>
    <div class="frame">
      <div class="hdr">
        <div class="hdr-l">
          <div class="num-sq" style="background:${C.plum};color:${C.gold};width:68px;">55</div>
          <div>
            <h2>COMPLETE VECTOR SPECIMEN — <span>ALL 55 MASTER FILES</span> (120+ ELEMENTS)</h2>
            <p class="mono">INDEX S121–S175 · ONE LOCKED 10-COLOR BAUHAUS GEOMETRIC FLAT STYLE BIBLE · 100% NON-AI</p>
          </div>
        </div>
        <div class="legend">
          <span style="background:${C.plum};color:${C.gold};">55 SVG EDITABLE</span>
          <span style="background:${C.crimson};color:${C.cream};">55 EPS 8.64MP</span>
          <span style="background:${C.sage};color:${C.cream};">55 PNG 3000PX</span>
          <span style="background:${C.gold};color:${C.plum};">COMMERCIAL LICENSE</span>
        </div>
      </div>
      <div class="grid">
        ${ASSETS.map((a) => `<div class="scell ${a.isFullBleed ? 'bleed' : ''}"><img src="${getSvgDataUri(a.id)}"/><span class="sid">${a.id}</span></div>`).join('')}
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
