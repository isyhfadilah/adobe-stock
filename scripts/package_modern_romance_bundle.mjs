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

function svgRaw(id) {
  const a = ASSETS.find((x) => x.id === id);
  if (!a) throw new Error(`Asset ${id} not found`);
  let txt = fs.readFileSync(a.svgSrc, 'utf8').replace(/<\?xml[^>]*\?>/g, '').trim();
  const prefix = id.toLowerCase() + '_';
  txt = txt
    .replace(/\bid="([^"]+)"/g, `id="${prefix}$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${prefix}$1)`)
    .replace(/href="#([^"]+)"/g, `href="#${prefix}$1"`);
  return txt;
}

const TIGHT_CROP_SCRIPT = `
  <script>
    window.addEventListener('load', () => {
      document.querySelectorAll('.vec-slot[data-crop="tight"] svg').forEach((svg) => {
        try {
          const bbox = svg.getBBox();
          if (bbox && bbox.width > 10 && bbox.height > 10) {
            const padX = bbox.width * 0.05;
            const padY = bbox.height * 0.05;
            svg.setAttribute('viewBox', [
              bbox.x - padX,
              bbox.y - padY,
              bbox.width + padX * 2,
              bbox.height + padY * 2
            ].join(' '));
            svg.removeAttribute('width');
            svg.removeAttribute('height');
            svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
          }
        } catch (e) {}
      });
      document.querySelectorAll('.vec-slot[data-crop="full"] svg').forEach((svg) => {
        svg.removeAttribute('width');
        svg.removeAttribute('height');
        svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      });
    });
  </script>
`;

async function renderShowcaseGraphics(browser) {
  const page = await browser.newPage();

  const FULL_BG_IDS = new Set(['S122', 'S135', 'S173']);
  const slot = (id, extraClass = '') => {
    const mode = FULL_BG_IDS.has(id) ? 'full' : 'tight';
    return `<div class="vec-slot ${extraClass}" data-crop="${mode}">${svgRaw(id)}</div>`;
  };

  const grainSvg = (w, h) => `
    <svg class="grain-svg" xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <filter id="paperGrain">
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="4" stitchTiles="stitch"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>
      <rect width="${w}" height="${h}" filter="url(#paperGrain)" opacity="0.06"/>
    </svg>
  `;

  const baseCss = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 1280px; height: 720px; overflow: hidden;
      background: #EDE6D8;
      color: #2B1429;
      font-family: 'Bahnschrift', 'Gill Sans MT', sans-serif;
      -webkit-font-smoothing: antialiased;
      position: relative;
    }
    .grain-svg {
      position: fixed; inset: 0; width: 1280px; height: 720px;
      pointer-events: none; z-index: 999; mix-blend-mode: multiply;
    }
    .serif { font-family: 'Bodoni MT', 'Baskerville Old Face', 'Garamond', Georgia, serif; font-weight: 400; }
    .cond { font-family: 'Bahnschrift Condensed', 'Bahnschrift', sans-serif; text-transform: uppercase; letter-spacing: 0.16em; }
    .vec-slot { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: visible; }
    .vec-slot svg { width: 100%; height: 100%; display: block; overflow: visible; }
    .shadow-soft { filter: drop-shadow(0 18px 26px rgba(43, 20, 41, 0.16)); }
    .shadow-deep { filter: drop-shadow(0 24px 36px rgba(25, 10, 24, 0.34)); }
  `;

  // =========================================================================
  // SLIDE 00: Square Thumbnail (600x600 @2x = 1200x1200) — Editorial Poster
  // =========================================================================
  await page.setViewport({ width: 600, height: 600, deviceScaleFactor: 2 });
  const thumbHtml = `<!DOCTYPE html><html><head><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 600px; height: 600px; overflow: hidden;
      background: #EDE6D8; color: #2B1429;
      font-family: 'Bahnschrift', 'Gill Sans MT', sans-serif;
      -webkit-font-smoothing: antialiased;
      position: relative;
    }
    .grain-svg { position: fixed; inset: 0; width: 600px; height: 600px; pointer-events: none; z-index: 999; mix-blend-mode: multiply; }
    .serif { font-family: 'Bodoni MT', 'Baskerville Old Face', 'Garamond', Georgia, serif; font-weight: 400; }
    .cond { font-family: 'Bahnschrift Condensed', 'Bahnschrift', sans-serif; text-transform: uppercase; letter-spacing: 0.18em; }
    .vec-slot { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: visible; }
    .vec-slot svg { width: 100%; height: 100%; display: block; overflow: visible; }
    .sh-deep { filter: drop-shadow(0 16px 24px rgba(25, 10, 24, 0.36)); }
    .sh-soft { filter: drop-shadow(0 12px 18px rgba(43, 20, 41, 0.18)); }

    .arch {
      position: absolute; left: 32px; right: 32px; bottom: -20px; height: 395px;
      background: #2B1429; border-radius: 270px 270px 0 0; z-index: 1;
    }
    .top-meta {
      position: absolute; top: 24px; left: 36px; right: 36px; z-index: 20;
      display: flex; justify-content: space-between; align-items: center;
      font-size: 10px; color: #6B5D68;
    }
    .title-wrap {
      position: absolute; top: 50px; left: 0; right: 0; text-align: center; z-index: 15;
    }
    .t1 { font-size: 64px; line-height: 0.9; letter-spacing: -0.025em; color: #2B1429; }
    .t2 { font-size: 58px; line-height: 0.94; letter-spacing: -0.02em; color: #B8324A; font-style: italic; }

    /* Free-floating tight-cropped vectors over arch — ZERO boxes */
    .el-couple { position: absolute; left: 170px; top: 205px; width: 260px; height: 245px; z-index: 10; }
    .el-bouquet { position: absolute; left: 38px; top: 155px; width: 145px; height: 185px; z-index: 15; transform: rotate(-10deg); }
    .el-macaron { position: absolute; right: 38px; top: 162px; width: 168px; height: 195px; z-index: 15; transform: rotate(4deg); }
    .el-scooter { position: absolute; left: 48px; bottom: 52px; width: 215px; height: 165px; z-index: 17; transform: rotate(-3deg); }
    .el-cake { position: absolute; right: 56px; bottom: 52px; width: 185px; height: 195px; z-index: 17; transform: rotate(3deg); }

    .bot-meta {
      position: absolute; bottom: 18px; left: 0; right: 0; text-align: center; z-index: 20;
      font-size: 9.5px; letter-spacing: 0.22em; color: rgba(250, 243, 232, 0.82);
    }
  </style></head><body>
    <div class="arch"></div>
    <div class="top-meta cond">
      <span>Editable Vector Kit</span>
      <span>55 Artboards · 120+ Elements</span>
    </div>
    <div class="title-wrap">
      <div class="t1 serif">Modern</div>
      <div class="t2 serif">Romance</div>
    </div>

    <div class="el-couple sh-deep">${slot('S136')}</div>
    <div class="el-bouquet sh-soft">${slot('S123')}</div>
    <div class="el-macaron sh-deep">${slot('S127')}</div>
    <div class="el-scooter sh-deep">${slot('S143')}</div>
    <div class="el-cake sh-deep">${slot('S166')}</div>

    <div class="bot-meta cond">SVG · EPS · 3000px Transparent PNG</div>
    ${grainSvg(600, 600)}
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;
  await page.setContent(thumbHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '00_thumbnail_square_1200x1200.png') });
  console.log('[SHOWCASE] Rendered 00_thumbnail_square_1200x1200.png (1200x1200)');

  // =========================================================================
  // SLIDE 01: Editorial Poster / Bold Collage Cover (1280x720 @2x)
  // =========================================================================
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  const coverHtml = `<!DOCTYPE html><html><head><style>${baseCss}
    .canvas { width: 1280px; height: 720px; position: relative; overflow: hidden; background: #EDE6D8; }
    .arch-bg {
      position: absolute; right: -40px; top: 44px;
      width: 635px; height: 740px;
      background: #2B1429;
      border-radius: 320px 320px 0 0;
      z-index: 1;
    }
    .pattern-strip {
      position: absolute; left: 0; top: 0; width: 64px; height: 720px;
      opacity: 0.22; z-index: 1; overflow: hidden;
    }
    .top-bar {
      position: absolute; top: 34px; left: 96px;
      display: flex; align-items: center; gap: 28px;
      z-index: 20;
    }
    .top-bar span { font-size: 11px; letter-spacing: 0.22em; color: #5C525A; }
    .top-bar .dot { width: 4px; height: 4px; border-radius: 50%; background: #B8324A; }

    .title-block { position: absolute; top: 96px; left: 92px; z-index: 10; }
    .t-line1 { font-size: 116px; line-height: 0.86; letter-spacing: -0.03em; color: #2B1429; }
    .t-line2 { font-size: 114px; line-height: 0.88; letter-spacing: -0.025em; color: #B8324A; font-style: italic; margin-left: 18px; }
    .t-line3 { font-size: 104px; line-height: 0.88; letter-spacing: -0.03em; color: #2B1429; margin-top: 2px; }

    .sub-copy {
      position: absolute; left: 96px; top: 438px; width: 410px; z-index: 10;
      font-size: 15px; line-height: 1.6; color: #4A3E48; font-weight: 300;
    }
    .colophon {
      position: absolute; left: 96px; bottom: 42px; z-index: 10;
      display: flex; align-items: baseline; gap: 36px;
    }
    .c-num { font-size: 32px; color: #2B1429; line-height: 1; }
    .c-lbl { font-size: 10px; letter-spacing: 0.2em; color: #786C75; margin-top: 4px; text-transform: uppercase; }

    .stamp {
      position: absolute; left: 455px; bottom: 38px; z-index: 18;
      width: 96px; height: 96px; border-radius: 50%;
      border: 1.5px solid #B8324A;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      transform: rotate(-12deg);
      color: #B8324A; background: rgba(237, 230, 216, 0.88);
    }
    .stamp-big { font-size: 18px; line-height: 1; font-weight: 700; letter-spacing: 0.06em; }
    .stamp-sm { font-size: 8.5px; letter-spacing: 0.16em; margin-top: 3px; text-transform: uppercase; }

    /* Free-floating overlapping collage — ZERO boxes */
    .el-couple { position: absolute; right: 175px; top: 145px; width: 340px; height: 320px; z-index: 10; }
    .el-macaron { position: absolute; top: 18px; right: 24px; width: 225px; height: 260px; z-index: 15; transform: rotate(4deg); }
    .el-bouquet { position: absolute; left: 500px; top: 185px; width: 175px; height: 225px; z-index: 14; transform: rotate(-10deg); }
    .el-scooter { position: absolute; right: 325px; bottom: 18px; width: 280px; height: 215px; z-index: 16; transform: rotate(-3.5deg); }
    .el-cake { position: absolute; right: 34px; bottom: 26px; width: 245px; height: 265px; z-index: 17; transform: rotate(3.5deg); }
  </style></head><body>
    <div class="canvas">
      <div class="pattern-strip">${slot('S122')}</div>
      <div class="arch-bg"></div>

      <div class="top-bar">
        <span class="cond">Vol. 01 — Editable Vector Kit</span>
        <span class="dot"></span>
        <span class="cond">Commercial License</span>
      </div>

      <div class="title-block">
        <div class="t-line1 serif">Modern</div>
        <div class="t-line2 serif">Romance</div>
        <div class="t-line3 serif">Vectors</div>
      </div>

      <p class="sub-copy">
        Geometric flat illustrations, modular icon packs, and social templates built for greeting cards, wedding stationery, packaging, and seasonal campaigns.
      </p>

      <div class="colophon">
        <div><div class="c-num serif">55</div><div class="c-lbl">Artboards</div></div>
        <div><div class="c-num serif">120+</div><div class="c-lbl">Elements</div></div>
        <div><div class="c-num serif">3000px</div><div class="c-lbl">300 DPI Print</div></div>
      </div>

      <div class="stamp">
        <div class="stamp-big cond">SVG·EPS</div>
        <div class="stamp-sm cond">+ PNG</div>
      </div>

      <div class="el-couple shadow-deep">${slot('S136')}</div>
      <div class="el-macaron shadow-deep">${slot('S127')}</div>
      <div class="el-bouquet shadow-soft">${slot('S123')}</div>
      <div class="el-scooter shadow-deep">${slot('S143')}</div>
      <div class="el-cake shadow-deep">${slot('S166')}</div>
    </div>
    ${grainSvg(1280, 720)}
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;
  await page.setContent(coverHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '01_cover_hero_1280x720.png') });
  console.log('[SHOWCASE] Rendered 01_cover_hero_1280x720.png');

  // =========================================================================
  // SLIDE 02: Crimson & Cream Editorial Spread — Freeform Hero Collage
  // =========================================================================
  const heroesHtml = `<!DOCTYPE html><html><head><style>${baseCss}
    .canvas { width: 1280px; height: 720px; position: relative; overflow: hidden; background: #F2EBE0; }
    .left-band {
      position: absolute; left: 0; top: 0; width: 445px; height: 720px;
      background: #B4344A; z-index: 1;
    }
    .watermark {
      position: absolute; left: 370px; top: -25px; z-index: 2;
      font-size: 225px; line-height: 0.85; letter-spacing: -0.04em;
      color: rgba(43, 20, 41, 0.055); pointer-events: none; white-space: nowrap;
    }
    .v-label {
      position: absolute; right: 24px; top: 40px; bottom: 40px; z-index: 20;
      writing-mode: vertical-rl; transform: rotate(180deg);
      display: flex; justify-content: space-between;
      font-size: 10.5px; letter-spacing: 0.24em; color: #756B6E;
    }
    .copy-block {
      position: absolute; left: 52px; top: 52px; width: 345px; z-index: 15; color: #FAF3E8;
    }
    .copy-kicker { font-size: 10.5px; letter-spacing: 0.24em; opacity: 0.82; margin-bottom: 14px; }
    .copy-title { font-size: 58px; line-height: 0.94; letter-spacing: -0.02em; margin-bottom: 18px; }
    .copy-title em { font-style: italic; color: #F4D58D; }
    .copy-p { font-size: 14px; line-height: 1.6; opacity: 0.9; font-weight: 300; }

    /* Freeform collage — ZERO grid boxes! */
    .el-letter { position: absolute; left: 48px; bottom: 32px; width: 270px; height: 290px; z-index: 10; transform: rotate(-4deg); }
    .el-latte { position: absolute; left: 380px; top: 58px; width: 310px; height: 265px; z-index: 12; transform: rotate(-2deg); }
    .el-paris { position: absolute; right: 115px; top: 38px; width: 290px; height: 295px; z-index: 11; transform: rotate(3deg); }
    .el-bath { position: absolute; left: 390px; bottom: 36px; width: 350px; height: 275px; z-index: 14; transform: rotate(2deg); }
    .el-cats { position: absolute; right: 95px; bottom: 34px; width: 300px; height: 265px; z-index: 13; transform: rotate(-3deg); }
    .el-choco { position: absolute; left: 725px; top: 250px; width: 195px; height: 175px; z-index: 16; transform: rotate(-7deg); }
  </style></head><body>
    <div class="canvas">
      <div class="left-band"></div>
      <div class="watermark serif">ROMANCE</div>

      <div class="copy-block">
        <div class="copy-kicker cond">02 / Editorial Hero Scenes</div>
        <h2 class="copy-title serif">Beyond<br/><em>Generic</em><br/>Clipart.</h2>
        <p class="copy-p">26 cohesive geometric flat scenes spanning artisanal patisserie, Paris getaways, candlelight dinners, cozy self-care spas, cute pets, and evergreen weddings.</p>
      </div>

      <div class="v-label cond">
        <span>Hero Illustrations · Clean Vector Paths</span>
        <span>Modern Romance Kit</span>
      </div>

      <div class="el-letter shadow-deep">${slot('S121')}</div>
      <div class="el-latte shadow-soft">${slot('S128')}</div>
      <div class="el-paris shadow-soft">${slot('S141')}</div>
      <div class="el-bath shadow-soft">${slot('S156')}</div>
      <div class="el-cats shadow-soft">${slot('S161')}</div>
      <div class="el-choco shadow-soft">${slot('S126')}</div>
    </div>
    ${grainSvg(1280, 720)}
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;
  await page.setContent(heroesHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '02_preview_editorial_heroes_1280x720.png') });
  console.log('[SHOWCASE] Rendered 02_preview_editorial_heroes_1280x720.png');

  // =========================================================================
  // SLIDE 03: Tactile Print & Packaging Spread (Overlapping Real Cards/Tags)
  // =========================================================================
  const printSpreadHtml = `<!DOCTYPE html><html><head><style>${baseCss}
    .canvas { width: 1280px; height: 720px; position: relative; overflow: hidden; background: #E7DFD0; }
    .sun-beam {
      position: absolute; inset: 0; z-index: 1; pointer-events: none;
      background: linear-gradient(125deg, rgba(255,252,244,0.45) 0%, rgba(255,252,244,0) 48%, rgba(43,20,41,0.08) 100%);
    }
    .top-note { position: absolute; top: 38px; left: 52px; z-index: 20; }
    .top-note h2 { font-size: 46px; line-height: 0.96; color: #2B1429; }
    .top-note h2 em { font-style: italic; color: #B8324A; }
    .top-note .k { font-size: 10.5px; letter-spacing: 0.22em; color: #6E646C; margin-bottom: 10px; }

    .right-caption { position: absolute; right: 52px; top: 44px; width: 315px; text-align: right; z-index: 20; }
    .right-caption p { font-size: 13.5px; line-height: 1.55; color: #534951; font-weight: 300; }

    .swatch-sheet {
      position: absolute; left: 44px; bottom: -36px; width: 350px; height: 270px;
      transform: rotate(-7deg); z-index: 4;
      box-shadow: 0 24px 48px rgba(43, 20, 41, 0.18);
      border: 10px solid #FAF6EE; overflow: hidden;
    }
    .card-val {
      position: absolute; left: 325px; top: 155px; width: 340px; height: 475px;
      background: #FCF9F2; transform: rotate(-3.5deg); z-index: 10;
      box-shadow: 0 28px 54px rgba(43, 20, 41, 0.22), 0 4px 12px rgba(43,20,41,0.08);
      padding: 28px; display: flex; flex-direction: column; align-items: center; justify-content: space-between;
    }
    .card-val::after {
      content: ''; position: absolute; inset: 14px; border: 1px solid rgba(184, 50, 74, 0.28);
    }
    .card-art { width: 225px; height: 245px; margin-top: 8px; }

    .hang-tag {
      position: absolute; left: 625px; top: 82px; width: 242px; height: 465px;
      background: #2B1429; transform: rotate(5.5deg); z-index: 14;
      box-shadow: 0 32px 60px rgba(25, 10, 24, 0.34);
      padding: 24px 24px 32px;
      display: flex; flex-direction: column; align-items: center; justify-content: space-between;
    }
    .hole {
      width: 16px; height: 16px; border-radius: 50%;
      background: #E7DFD0; border: 2px solid #F4B942;
    }
    .tag-art { width: 175px; height: 235px; }

    .menu-card {
      position: absolute; right: 42px; bottom: 52px; width: 375px; height: 375px;
      background: #FAF6EE; transform: rotate(-2.5deg); z-index: 12;
      box-shadow: 0 26px 52px rgba(43, 20, 41, 0.2);
      overflow: hidden; display: flex; align-items: center; justify-content: center;
      padding: 24px;
    }
    .menu-inner {
      position: relative; z-index: 2; width: 100%; height: 100%;
      background: #FCF9F2; border: 1px solid #D8C7B4;
      padding: 22px; display: flex; flex-direction: column; align-items: center; justify-content: space-between;
    }
    .menu-art { width: 195px; height: 195px; }
  </style></head><body>
    <div class="canvas">
      <div class="sun-beam"></div>

      <div class="top-note">
        <div class="k cond">03 / Print &amp; Packaging In Use</div>
        <h2 class="serif">Ready for <em>Real</em><br/>Client Work</h2>
      </div>

      <div class="right-caption">
        <p>Drop directly into greeting cards, boutique gift tags, wedding invitations, and social campaigns—every vector scales cleanly for print.</p>
      </div>

      <div class="swatch-sheet">${slot('S135')}</div>

      <div class="card-val">
        <div class="cond" style="font-size:9px; color:#B8324A;">February 14 · With Love</div>
        <div class="card-art">${slot('S121')}</div>
        <div style="text-align:center;">
          <div class="serif" style="font-size:33px; color:#2B1429;">Be My Valentine</div>
          <div class="cond" style="font-size:9px; color:#7E6A78; margin-top:4px;">Wishing You Warmth &amp; Joy</div>
        </div>
      </div>

      <div class="hang-tag">
        <div class="hole"></div>
        <div class="tag-art">${slot('S123')}</div>
        <div style="text-align:center;">
          <div class="serif" style="font-size:24px; color:#FAF3E8; line-height:1.1;">Artisanal<br/>Gift Box</div>
          <div class="cond" style="font-size:8.5px; color:#F4B942; margin-top:6px;">Hand-Packed With Care</div>
        </div>
      </div>

      <div class="menu-card">
        <div class="menu-inner">
          <div class="cond" style="font-size:9px; color:#B8324A;">June 24 · Paris</div>
          <div class="menu-art">${slot('S166')}</div>
          <div class="serif" style="font-size:26px; color:#2B1429;">Save the Date</div>
        </div>
      </div>
    </div>
    ${grainSvg(1280, 720)}
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;
  await page.setContent(printSpreadHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '03_preview_couples_pets_wedding_1280x720.png') });
  console.log('[SHOWCASE] Rendered 03_preview_couples_pets_wedding_1280x720.png');

  // =========================================================================
  // SLIDE 04: Deep Plum Poster — Modular Packs & Ready Templates Specimen Cards
  // =========================================================================
  const setsPosterHtml = `<!DOCTYPE html><html><head><style>${baseCss}
    .canvas { width: 1280px; height: 720px; position: relative; overflow: hidden; background: #241122; color: #FAF3E8; }
    .big-num {
      position: absolute; left: 44px; top: 22px; z-index: 3;
      font-size: 185px; line-height: 0.85; letter-spacing: -0.04em;
      color: rgba(250, 243, 232, 0.08);
    }
    .hdr-block { position: absolute; left: 56px; top: 56px; z-index: 15; width: 410px; }
    .hdr-k { font-size: 10.5px; letter-spacing: 0.24em; color: #F4B942; margin-bottom: 12px; }
    .hdr-t { font-size: 56px; line-height: 0.94; color: #FAF3E8; margin-bottom: 14px; }
    .hdr-t em { font-style: italic; color: #F28CA2; }
    .hdr-p { font-size: 14px; line-height: 1.6; color: rgba(250, 243, 232, 0.78); font-weight: 300; }

    .paper-a {
      position: absolute; left: 56px; bottom: 42px; width: 385px; height: 270px;
      background: #FAF3E8; padding: 20px; transform: rotate(-2.5deg); z-index: 10;
      box-shadow: 0 24px 48px rgba(0,0,0,0.42);
    }
    .paper-b {
      position: absolute; left: 465px; top: 44px; width: 390px; height: 280px;
      background: #FAF3E8; padding: 20px; transform: rotate(2deg); z-index: 11;
      box-shadow: 0 24px 48px rgba(0,0,0,0.42);
    }
    .paper-c {
      position: absolute; right: 44px; top: 68px; width: 355px; height: 255px;
      background: #EFE7D6; padding: 18px; transform: rotate(-3deg); z-index: 9;
      box-shadow: 0 24px 48px rgba(0,0,0,0.42);
    }
    .paper-d {
      position: absolute; left: 472px; bottom: 38px; width: 385px; height: 275px;
      background: #EFE7D6; padding: 18px; transform: rotate(-1.5deg); z-index: 12;
      box-shadow: 0 24px 48px rgba(0,0,0,0.42);
    }
    .paper-e {
      position: absolute; right: 42px; bottom: 42px; width: 355px; height: 265px;
      background: #FAF3E8; padding: 18px; transform: rotate(2.8deg); z-index: 13;
      box-shadow: 0 24px 48px rgba(0,0,0,0.42);
    }
    .mini-cap {
      position: absolute; bottom: 8px; right: 12px;
      font-size: 9px; letter-spacing: 0.16em; color: #7C6E76;
    }
  </style></head><body>
    <div class="canvas">
      <div class="big-num serif">120+</div>

      <div class="hdr-block">
        <div class="hdr-k cond">04 / Modular Packs &amp; Templates</div>
        <h2 class="hdr-t serif">Mix, Match <em>&amp;</em><br/>Build Fast</h2>
        <p class="hdr-p">12 modular 6-in-1 icon sheets (72 elements), plus ready copy-space 9:16 stories, 1:1 social carousels, frames, and 16:9 web hero banners.</p>
      </div>

      <div class="paper-a">
        ${slot('S170')}
        <div class="mini-cap cond">9:16 Story Cards</div>
      </div>
      <div class="paper-b">
        ${slot('S129')}
        <div class="mini-cap cond">6 Patisserie Icons</div>
      </div>
      <div class="paper-c">
        ${slot('S139')}
        <div class="mini-cap cond">6 Hand Gestures</div>
      </div>
      <div class="paper-d">
        ${slot('S175')}
        <div class="mini-cap cond">1:1 Social Carousels</div>
      </div>
      <div class="paper-e">
        ${slot('S164')}
        <div class="mini-cap cond">6 Cute Pet Icons</div>
      </div>
    </div>
    ${grainSvg(1280, 720)}
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;
  await page.setContent(setsPosterHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '04_preview_packs_templates_banners_1280x720.png') });
  console.log('[SHOWCASE] Rendered 04_preview_packs_templates_banners_1280x720.png');

  // =========================================================================
  // SLIDE 05: Borderless Print Archive Index Sheet (All 55 Artboards, Zero Boxes)
  // =========================================================================
  const allThumbs = ASSETS.map((a, idx) => `
    <div class="item">
      <div class="art">${slot(a.id)}</div>
      <div class="num cond">${String(idx + 1).padStart(2, '0')}</div>
    </div>
  `).join('');

  const catalogHtml = `<!DOCTYPE html><html><head><style>${baseCss}
    .canvas {
      width: 1280px; height: 720px; padding: 28px 44px 24px;
      display: flex; flex-direction: column; background: #EDE6D8;
    }
    .grid {
      flex: 1; min-height: 0;
      display: grid;
      grid-template-columns: repeat(11, minmax(0, 1fr));
      grid-template-rows: repeat(5, minmax(0, 1fr));
      column-gap: 14px; row-gap: 10px;
    }
    .item {
      position: relative; display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      min-height: 0; min-width: 0;
    }
    .art { flex: 1; width: 100%; min-height: 0; padding: 2px 3px; overflow: hidden; }
    .art .vec-slot, .art .vec-slot svg { overflow: hidden; }
    .num { font-size: 8px; color: #8C6470; margin-top: 3px; letter-spacing: 0.14em; }
    .ftr {
      margin-top: 14px; padding-top: 12px; border-top: 1px solid rgba(43, 20, 41, 0.22);
      display: flex; justify-content: space-between; align-items: baseline;
    }
    .ftr-title { font-size: 26px; color: #2B1429; }
    .ftr-title em { font-style: italic; color: #B8324A; }
    .ftr-meta { font-size: 10.5px; letter-spacing: 0.2em; color: #6B5E68; }
  </style></head><body>
    <div class="canvas">
      <div class="grid">${allThumbs}</div>
      <div class="ftr">
        <div class="ftr-title serif">Complete Archive — <em>55 Master Artboards</em></div>
        <div class="ftr-meta cond">05 / 55 SVG · 55 EPS · 55 Transparent PNG (165 Files Total)</div>
      </div>
    </div>
    ${grainSvg(1280, 720)}
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;
  await page.setContent(catalogHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '05_preview_full_catalog_55_assets.png') });
  console.log('[SHOWCASE] Rendered 05_preview_full_catalog_55_assets.png');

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
