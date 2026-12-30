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
      background: #F3ECE1;
      color: #2B1429;
      font-family: 'Tw Cen MT', 'Gill Sans MT', sans-serif;
      -webkit-font-smoothing: antialiased;
      position: relative;
    }
    .grain-svg {
      position: fixed; inset: 0; width: 1280px; height: 720px;
      pointer-events: none; z-index: 999; mix-blend-mode: multiply;
    }
    .serif { font-family: 'Tw Cen MT', 'Gill Sans MT', sans-serif; font-weight: 700; }
    .sans { font-family: 'Tw Cen MT', 'Gill Sans MT', sans-serif; }
    .vec-slot { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: visible; }
    .vec-slot svg { width: 100%; height: 100%; display: block; overflow: visible; }
    .shadow-soft { filter: drop-shadow(0 16px 24px rgba(43, 20, 41, 0.14)); }
    .shadow-deep { filter: drop-shadow(0 22px 32px rgba(20, 8, 19, 0.32)); }
  `;

  // =========================================================================
  // SLIDE 00: Square Thumbnail (600x600 @2x = 1200x1200) — Horizontal Split Poster
  // =========================================================================
  await page.setViewport({ width: 600, height: 600, deviceScaleFactor: 2 });
  const thumbHtml = `<!DOCTYPE html><html><head><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 600px; height: 600px; overflow: hidden;
      background: #F3ECE1; color: #2B1429;
      font-family: 'Tw Cen MT', 'Gill Sans MT', sans-serif;
      -webkit-font-smoothing: antialiased;
      position: relative;
    }
    .grain-svg { position: fixed; inset: 0; width: 600px; height: 600px; pointer-events: none; z-index: 999; mix-blend-mode: multiply; }
    .serif { font-family: 'Tw Cen MT', 'Gill Sans MT', sans-serif; font-weight: 700; }
    .vec-slot { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: visible; }
    .vec-slot svg { width: 100%; height: 100%; display: block; overflow: visible; }
    .sh-soft { filter: drop-shadow(0 12px 18px rgba(43, 20, 41, 0.15)); }
    .sh-deep { filter: drop-shadow(0 16px 24px rgba(20, 8, 19, 0.34)); }

    /* Warm rose-sand lower horizon stage (natural ground-shadow integration!) + thin plum footer bar */
    .rose-band {
      position: absolute; left: 0; right: 0; bottom: 44px; height: 278px;
      background: #ECD7D3; z-index: 1;
    }
    .plum-foot {
      position: absolute; left: 0; right: 0; bottom: 0; height: 44px;
      background: #2B1429; z-index: 18;
      display: flex; justify-content: space-between; align-items: center; padding: 0 38px;
      font-size: 11px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(250, 243, 232, 0.88);
    }
    .hdr {
      position: absolute; top: 34px; left: 38px; z-index: 15;
    }
    .t1 { font-size: 64px; font-weight: 700; line-height: 0.92; letter-spacing: -0.03em; color: #2B1429; }
    .t2 { font-size: 64px; font-weight: 700; line-height: 0.92; letter-spacing: -0.03em; color: #C4314B; }
    .sub { font-size: 13px; font-weight: 700; color: #6B5B68; margin-top: 10px; letter-spacing: 0.04em; }

    /* Clean, balanced 5-hero cluster straddling ivory & rose-sand — zero awkward ground ovals */
    .el-bouquet { position: absolute; right: 162px; top: 20px; width: 155px; height: 195px; z-index: 8; transform: rotate(-6deg); }
    .el-macaron { position: absolute; right: 16px; top: 44px; width: 175px; height: 195px; z-index: 10; }
    .el-couple { position: absolute; left: 155px; top: 215px; width: 290px; height: 275px; z-index: 14; }
    .el-scooter { position: absolute; left: 16px; bottom: 66px; width: 210px; height: 160px; z-index: 16; }
    .el-cake { position: absolute; right: 18px; bottom: 64px; width: 200px; height: 210px; z-index: 16; }
  </style></head><body>
    <div class="rose-band"></div>
    <div class="hdr">
      <div class="t1 serif">Modern</div>
      <div class="t2 serif">Romance</div>
      <div class="sub">55 artboards · 120+ vector elements</div>
    </div>

    <div class="el-bouquet sh-soft">${slot('S123')}</div>
    <div class="el-macaron sh-soft">${slot('S127')}</div>
    <div class="el-couple sh-soft">${slot('S136')}</div>
    <div class="el-scooter sh-soft">${slot('S143')}</div>
    <div class="el-cake sh-soft">${slot('S166')}</div>

    <div class="plum-foot">
      <span>Valentine &amp; Wedding</span>
      <span>SVG · EPS · PNG</span>
    </div>
    ${grainSvg(600, 600)}
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;
  await page.setContent(thumbHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '00_thumbnail_square_1200x1200.png') });
  console.log('[SHOWCASE] Rendered 00_thumbnail_square_1200x1200.png (1200x1200)');

  // =========================================================================
  // SLIDE 01: Main Cover (1280x720 @2x) — Asymmetric Editorial Stage Poster
  // =========================================================================
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  const coverHtml = `<!DOCTYPE html><html><head><style>${baseCss}
    .canvas { width: 1280px; height: 720px; position: relative; overflow: hidden; background: #F5EFE6; }
    /* Light warm rose-sand right stage so all cream ground shadows blend 100% naturally — zero white pancakes, zero dead voids */
    .rose-stage {
      position: absolute; left: 468px; right: 0; top: 0; bottom: 0;
      background: #EEDAD6; z-index: 1;
    }
    .plum-edge {
      position: absolute; left: 462px; top: 0; width: 6px; height: 720px;
      background: #2B1429; z-index: 2;
    }

    .title-col {
      position: absolute; left: 54px; top: 58px; bottom: 54px; width: 375px;
      display: flex; flex-direction: column; justify-content: space-between; z-index: 15;
    }
    .kicker { font-size: 13px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: #C4314B; margin-bottom: 14px; }
    .h1 { font-size: 98px; font-weight: 700; line-height: 0.9; letter-spacing: -0.03em; color: #2B1429; }
    .h2 { font-size: 98px; font-weight: 700; line-height: 0.92; letter-spacing: -0.03em; color: #C4314B; margin-top: 2px; }
    .lead { font-size: 17px; line-height: 1.55; color: #564854; margin-top: 24px; max-width: 345px; }

    .specs {
      display: flex; gap: 26px; padding-top: 22px; border-top: 1.5px solid rgba(43, 20, 41, 0.18);
    }
    .sp-n { font-size: 32px; font-weight: 700; color: #2B1429; line-height: 1; }
    .sp-l { font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #7C6C78; margin-top: 5px; }

    /* Balanced, lush 3-over-3 editorial showcase on warm rose-sand — zero voids */
    .el-letter { position: absolute; left: 495px; top: 48px; width: 225px; height: 260px; z-index: 10; }
    .el-bouquet { position: absolute; left: 745px; top: 38px; width: 235px; height: 280px; z-index: 11; transform: rotate(-4deg); }
    .el-macaron { position: absolute; right: 34px; top: 44px; width: 265px; height: 275px; z-index: 12; }

    .el-scooter { position: absolute; left: 488px; bottom: 42px; width: 275px; height: 225px; z-index: 14; }
    .el-couple { position: absolute; left: 745px; bottom: 38px; width: 275px; height: 275px; z-index: 15; }
    .el-cake { position: absolute; right: 36px; bottom: 42px; width: 245px; height: 265px; z-index: 14; }
  </style></head><body>
    <div class="canvas">
      <div class="rose-stage"></div>
      <div class="plum-edge"></div>

      <div class="title-col">
        <div>
          <div class="kicker">Valentine &amp; Wedding Vector Set</div>
          <div class="h1 serif">Modern</div>
          <div class="h2 serif">Romance</div>
          <p class="lead">Flat vector scenes, icon packs, and social frames for greeting cards, cafés, invitations, and packaging.</p>
        </div>
        <div class="specs">
          <div><div class="sp-n serif">55</div><div class="sp-l">Artboards</div></div>
          <div><div class="sp-n serif">120+</div><div class="sp-l">Elements</div></div>
          <div><div class="sp-n serif">SVG·EPS</div><div class="sp-l">+ 3000px PNG</div></div>
        </div>
      </div>

      <div class="el-letter shadow-soft">${slot('S121')}</div>
      <div class="el-bouquet shadow-soft">${slot('S123')}</div>
      <div class="el-macaron shadow-soft">${slot('S127')}</div>
      <div class="el-scooter shadow-soft">${slot('S143')}</div>
      <div class="el-couple shadow-soft">${slot('S136')}</div>
      <div class="el-cake shadow-soft">${slot('S166')}</div>
    </div>
    ${grainSvg(1280, 720)}
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;
  await page.setContent(coverHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '01_cover_hero_1280x720.png') });
  console.log('[SHOWCASE] Rendered 01_cover_hero_1280x720.png');

  // =========================================================================
  // SLIDE 02: Open Storybook Spread — Soft Blush Horizon + Free-Floating Scenes
  // =========================================================================
  const heroesHtml = `<!DOCTYPE html><html><head><style>${baseCss}
    .canvas { width: 1280px; height: 720px; position: relative; overflow: hidden; background: #F5EFE6; }
    .top-band {
      position: absolute; left: 0; right: 0; top: 0; height: 245px;
      background: #EEDAD6; z-index: 1;
    }
    .hdr {
      position: absolute; top: 40px; left: 60px; right: 60px; z-index: 15;
      display: flex; justify-content: space-between; align-items: flex-end;
    }
    .hdr h2 { font-size: 54px; font-weight: 700; line-height: 0.96; color: #2B1429; letter-spacing: -0.025em; }
    .hdr h2 em { font-style: normal; font-weight: 700; color: #C4314B; }
    .hdr p { font-size: 16px; line-height: 1.5; color: #5E4A52; max-width: 390px; text-align: right; }

    /* 7 free-floating tight-cropped scenes crossing the blush/ivory horizon */
    .el-latte { position: absolute; left: 56px; top: 158px; width: 270px; height: 235px; z-index: 10; }
    .el-dinner { position: absolute; left: 365px; top: 145px; width: 270px; height: 255px; z-index: 11; }
    .el-paris { position: absolute; left: 675px; top: 138px; width: 255px; height: 265px; z-index: 10; }
    .el-perfume { position: absolute; right: 54px; top: 162px; width: 265px; height: 230px; z-index: 11; }

    .el-bath { position: absolute; left: 82px; bottom: 32px; width: 325px; height: 255px; z-index: 12; }
    .el-cats { position: absolute; left: 485px; bottom: 32px; width: 285px; height: 250px; z-index: 13; }
    .el-car { position: absolute; right: 72px; bottom: 34px; width: 335px; height: 245px; z-index: 12; }
  </style></head><body>
    <div class="canvas">
      <div class="top-band"></div>

      <div class="hdr">
        <h2 class="serif">Scenes <em>&amp;</em> Objects</h2>
        <p>26 standalone illustrations — Parisian cafés, bouquets, candlelight dinners, spa evenings, pets &amp; weddings.</p>
      </div>

      <div class="el-latte shadow-soft">${slot('S128')}</div>
      <div class="el-dinner shadow-soft">${slot('S131')}</div>
      <div class="el-paris shadow-soft">${slot('S141')}</div>
      <div class="el-perfume shadow-soft">${slot('S132')}</div>

      <div class="el-bath shadow-soft">${slot('S156')}</div>
      <div class="el-cats shadow-soft">${slot('S161')}</div>
      <div class="el-car shadow-soft">${slot('S168')}</div>
    </div>
    ${grainSvg(1280, 720)}
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;
  await page.setContent(heroesHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '02_preview_editorial_heroes_1280x720.png') });
  console.log('[SHOWCASE] Rendered 02_preview_editorial_heroes_1280x720.png');

  // =========================================================================
  // SLIDE 03: In Use — Framed Wall Print + Folded Café Card + Phone Story
  // =========================================================================
  const printSpreadHtml = `<!DOCTYPE html><html><head><style>${baseCss}
    .canvas { width: 1280px; height: 720px; position: relative; overflow: hidden; background: #EAE1D4; }
    .sun {
      position: absolute; inset: 0; z-index: 1; pointer-events: none;
      background: linear-gradient(115deg, rgba(255,253,248,0.48) 0%, rgba(255,253,248,0) 52%, rgba(43,20,41,0.07) 100%);
    }
    .left-note {
      position: absolute; left: 58px; top: 56px; bottom: 56px; width: 290px;
      display: flex; flex-direction: column; justify-content: space-between; z-index: 20;
    }
    .left-note h2 { font-size: 54px; font-weight: 700; line-height: 0.96; color: #2B1429; letter-spacing: -0.025em; }
    .left-note h2 em { font-style: normal; font-weight: 700; color: #C4314B; }
    .left-note p { font-size: 16px; line-height: 1.55; color: #5A4D57; margin-top: 18px; }
    .left-foot { font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #7E6F7A; }

    /* 1. Framed Bauhaus Wall Art Print — clean separation, zero overlap */
    .wall-frame {
      position: absolute; left: 348px; top: 64px; width: 260px; height: 346px;
      background: #2B1429; padding: 13px; z-index: 10;
      box-shadow: 0 24px 48px rgba(43, 20, 41, 0.2);
    }
    .wall-mat {
      width: 100%; height: 100%; background: #FAF5EC; padding: 18px;
      display: flex; align-items: center; justify-content: center;
    }

    /* 2. Square Café Menu Card — cleanly separated from wall frame */
    .menu-card {
      position: absolute; left: 626px; bottom: 54px; width: 298px; height: 298px;
      background: #FCF8F0; z-index: 14; padding: 24px;
      box-shadow: 0 24px 48px rgba(43, 20, 41, 0.18);
      display: flex; flex-direction: column; align-items: center; justify-content: space-between;
      border: 1px solid rgba(43, 20, 41, 0.08);
    }
    .menu-art { width: 195px; height: 180px; }

    /* 3. Realistic Minimal Smartphone Story Frame with subtle notch & status bar */
    .phone {
      position: absolute; right: 56px; top: 64px; width: 268px; height: 560px;
      background: #2B1429; border-radius: 36px; padding: 12px; z-index: 12;
      box-shadow: 0 30px 58px rgba(25, 10, 24, 0.28);
    }
    .phone-screen {
      width: 100%; height: 100%; background: #FAF3E8; border-radius: 26px; overflow: hidden;
      display: flex; flex-direction: column; align-items: center; justify-content: space-between;
      padding: 14px 20px 28px; position: relative;
    }
    .status-bar {
      width: 100%; display: flex; justify-content: space-between; align-items: center;
      font-size: 10px; font-weight: 700; color: #2B1429; padding: 0 4px;
    }
    .notch { width: 64px; height: 14px; background: #2B1429; border-radius: 99px; }
    .phone-art { width: 198px; height: 248px; }
  </style></head><body>
    <div class="canvas">
      <div class="sun"></div>

      <div class="left-note">
        <div>
          <h2 class="serif">In <em>print</em><br/>&amp; digital</h2>
          <p>Wall art prints, café menus, greeting cards, and vertical stories — clean paths ready for print or screen.</p>
        </div>
        <div class="left-foot">300 DPI print · Scalable SVG &amp; EPS</div>
      </div>

      <div class="wall-frame">
        <div class="wall-mat">${slot('S171')}</div>
      </div>

      <div class="menu-card">
        <div style="font-size:10px; font-weight:700; letter-spacing:0.18em; text-transform:uppercase; color:#C4314B;">Patisserie Menu</div>
        <div class="menu-art">${slot('S128')}</div>
        <div class="serif" style="font-size:24px; font-weight:700; color:#2B1429; letter-spacing:-0.01em;">Morning Espresso</div>
      </div>

      <div class="phone">
        <div class="phone-screen">
          <div class="status-bar">
            <span>9:41</span>
            <span class="notch"></span>
            <span>5G</span>
          </div>
          <div style="font-size:10px; font-weight:700; letter-spacing:0.2em; text-transform:uppercase; color:#8C5A68; margin-top:6px;">February 14</div>
          <div class="phone-art">${slot('S121')}</div>
          <div style="text-align:center;">
            <div class="serif" style="font-size:26px; font-weight:700; color:#2B1429; line-height:1.08;">Send a note<br/><span style="color:#C4314B; font-weight:700;">with love</span></div>
          </div>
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
  // SLIDE 04: Icons & Templates — Clean Two-Row Editorial Showcase on Plum
  // =========================================================================
  const setsPosterHtml = `<!DOCTYPE html><html><head><style>${baseCss}
    .canvas { width: 1280px; height: 720px; position: relative; overflow: hidden; background: #241122; color: #FAF3E8; padding: 42px 54px 44px; display: flex; flex-direction: column; }
    .hdr { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 28px; }
    .hdr h2 { font-size: 46px; font-weight: 700; line-height: 1; color: #FAF3E8; letter-spacing: -0.025em; }
    .hdr h2 em { font-style: normal; font-weight: 700; color: #F28CA2; }
    .hdr p { font-size: 15px; color: rgba(250, 243, 232, 0.72); }

    .rows { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: 1fr 1fr; gap: 22px; min-height: 0; }
    .sheet {
      background: #F6EFE4; padding: 18px 18px 28px; position: relative;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 20px 40px rgba(0,0,0,0.34);
    }
    .sheet.bleed { padding: 0; overflow: hidden; border: 1.5px solid rgba(250, 243, 232, 0.24); }
    .cap {
      position: absolute; bottom: 8px; left: 16px;
      font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: #7C6A75;
    }
    .cap.light { color: rgba(250, 243, 232, 0.72); z-index: 5; }
  </style></head><body>
    <div class="canvas">
      <div class="hdr">
        <h2 class="serif">Icons <em>&amp;</em> Frames</h2>
        <p>12 modular sets of 6 icons (72 elements) · 9:16 stories · 1:1 carousels · 16:9 banners</p>
      </div>
      <div class="rows">
        <div class="sheet">${slot('S129')}<span class="cap">Patisserie · 6 icons</span></div>
        <div class="sheet">${slot('S139')}<span class="cap">Gestures · 6 icons</span></div>
        <div class="sheet">${slot('S164')}<span class="cap">Pets · 6 icons</span></div>
        <div class="sheet">${slot('S170')}<span class="cap">9:16 Story frames</span></div>
        <div class="sheet">${slot('S175')}<span class="cap">1:1 Social carousels</span></div>
        <div class="sheet bleed">${slot('S135')}<span class="cap light">16:9 Web banner</span></div>
      </div>
    </div>
    ${grainSvg(1280, 720)}
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;
  await page.setContent(setsPosterHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '04_preview_packs_templates_banners_1280x720.png') });
  console.log('[SHOWCASE] Rendered 04_preview_packs_templates_banners_1280x720.png');

  // =========================================================================
  // SLIDE 05: Borderless Print Index (All 55 Artboards, Zero Boxes)
  // =========================================================================
  const allThumbs = ASSETS.map((a, idx) => `
    <div class="item">
      <div class="art">${slot(a.id)}</div>
      <div class="num">${String(idx + 1).padStart(2, '0')}</div>
    </div>
  `).join('');

  const catalogHtml = `<!DOCTYPE html><html><head><style>${baseCss}
    .canvas {
      width: 1280px; height: 720px; padding: 26px 46px 26px;
      display: flex; flex-direction: column; background: #EFE8DC;
    }
    .top {
      padding-bottom: 14px; margin-bottom: 14px; border-bottom: 1px solid rgba(43, 20, 41, 0.2);
      display: flex; justify-content: space-between; align-items: baseline;
    }
    .top-title { font-size: 28px; font-weight: 700; color: #2B1429; letter-spacing: -0.02em; }
    .top-title em { font-style: normal; font-weight: 700; color: #C4314B; }
    .top-meta { font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #6E5E6A; }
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
    .num { font-size: 9px; color: #8A6E7A; margin-top: 3px; letter-spacing: 0.08em; }
  </style></head><body>
    <div class="canvas">
      <div class="top">
        <div class="top-title serif">Index — <em>All 55 Artboards</em></div>
        <div class="top-meta">55 SVG · 55 EPS · 55 Transparent PNG (165 files)</div>
      </div>
      <div class="grid">${allThumbs}</div>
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
