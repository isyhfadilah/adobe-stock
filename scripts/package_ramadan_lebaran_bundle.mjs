import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import puppeteer from 'puppeteer-core';

const ROOT = process.cwd();
const PROD_DIR = path.join(ROOT, '02_production');
const EPS_ROOT = path.join(PROD_DIR, 'shutterstock_export');
const BUNDLE_ROOT = path.join(ROOT, '05_bundles', 'ramadan_eid_lebaran_mega_kit');
const STAGING_DIR = path.join(BUNDLE_ROOT, 'staging');
const LISTING_DIR = path.join(BUNDLE_ROOT, 'gumroad_listing');
const ZIP_PATH = path.join(BUNDLE_ROOT, 'Ramadan_Eid_Lebaran_Mega_Vector_Kit_v1.zip');

const CHROME_PATH = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

if (!CHROME_PATH) {
  throw new Error('Chrome or Edge executable not found.');
}

const ASSETS = [
  // 01_Hero_Illustrations (12)
  { batch: 'vector_batch_03', cat: '01_Hero_Illustrations', base: 'S15_ramadan_crescent_moon_ornate_mandala_emblem_vector', label: 'Crescent Mandala Emblem' },
  { batch: 'vector_batch_05', cat: '01_Hero_Illustrations', base: 'S21_ornate_moroccan_gold_fanoos_lantern_hero_vector', label: 'Moroccan Gold Fanoos' },
  { batch: 'vector_batch_05', cat: '01_Hero_Illustrations', base: 'S22_grand_islamic_mosque_architectural_hero_vector', label: 'Grand Islamic Mosque' },
  { batch: 'vector_batch_05', cat: '01_Hero_Illustrations', base: 'S23_woven_ketupat_festive_ribbon_hero_vector', label: 'Woven Ketupat Ribbon' },
  { batch: 'vector_batch_05', cat: '01_Hero_Illustrations', base: 'S24_ornate_arabic_dallah_coffee_pot_hero_vector', label: 'Arabic Dallah Coffee Pot' },
  { batch: 'vector_batch_05', cat: '01_Hero_Illustrations', base: 'S25_luxury_golden_crescent_moon_arabesque_hero_vector', label: 'Golden Arabesque Crescent' },
  { batch: 'vector_batch_09', cat: '01_Hero_Illustrations', base: 'S42_luxury_eid_gift_hamper_box_hero_vector', label: 'Luxury Eid Gift Hamper' },
  { batch: 'vector_batch_09', cat: '01_Hero_Illustrations', base: 'S43_traditional_wooden_bedug_drum_hero_vector', label: 'Traditional Bedug Drum' },
  { batch: 'vector_batch_10', cat: '01_Hero_Illustrations', base: 'S46_mudik_lebaran_travel_car_luggage_hero_vector', label: 'Mudik Travel Car' },
  { batch: 'vector_batch_11', cat: '01_Hero_Illustrations', base: 'S51_ketupat_opor_ayam_lebaran_feast_hero_vector', label: 'Ketupat & Opor Ayam' },
  { batch: 'vector_batch_11', cat: '01_Hero_Illustrations', base: 'S52_beef_rendang_banana_leaf_platter_hero_vector', label: 'Beef Rendang Platter' },
  { batch: 'vector_batch_11', cat: '01_Hero_Illustrations', base: 'S55_lebaran_dining_table_feast_flatlay_hero_vector', label: 'Lebaran Feast Flatlay' },

  // 02_Element_Sets_Clipart (12)
  { batch: 'vector_batch_04', cat: '02_Element_Sets_Clipart', base: 'S16_ramadan_fanoos_lanterns_isolated_set_vector', label: 'Fanoos Lanterns Set' },
  { batch: 'vector_batch_04', cat: '02_Element_Sets_Clipart', base: 'S17_eid_ketupat_lebaran_festive_elements_set_vector', label: 'Ketupat Festive Set' },
  { batch: 'vector_batch_04', cat: '02_Element_Sets_Clipart', base: 'S18_islamic_mosque_domes_arches_isolated_set_vector', label: 'Mosque Domes & Arches' },
  { batch: 'vector_batch_04', cat: '02_Element_Sets_Clipart', base: 'S19_ramadan_crescent_moons_stars_ornaments_set_vector', label: 'Crescent & Stars Set' },
  { batch: 'vector_batch_04', cat: '02_Element_Sets_Clipart', base: 'S20_islamic_ornamental_frames_badges_isolated_set_vector', label: 'Ornamental Badges Set' },
  { batch: 'vector_batch_09', cat: '02_Element_Sets_Clipart', base: 'S41_lebaran_hampers_cookies_thr_elements_set_vector', label: 'Hampers & THR Set' },
  { batch: 'vector_batch_09', cat: '02_Element_Sets_Clipart', base: 'S44_eid_cookies_nastar_dates_feast_set_vector', label: 'Nastar & Dates Set' },
  { batch: 'vector_batch_10', cat: '02_Element_Sets_Clipart', base: 'S47_eid_ornamental_corner_dividers_ribbons_set_vector', label: 'Corners & Dividers Set' },
  { batch: 'vector_batch_10', cat: '02_Element_Sets_Clipart', base: 'S48_cute_kawaii_lebaran_mascot_stickers_set_vector', label: 'Kawaii Lebaran Stickers' },
  { batch: 'vector_batch_10', cat: '02_Element_Sets_Clipart', base: 'S50_eid_modest_fashion_prayer_essentials_set_vector', label: 'Prayer & Modest Fashion' },
  { batch: 'vector_batch_11', cat: '02_Element_Sets_Clipart', base: 'S53_lebaran_savory_feast_dishes_set_vector', label: 'Savory Feast Dishes' },
  { batch: 'vector_batch_11', cat: '02_Element_Sets_Clipart', base: 'S54_eid_festive_drinks_es_buah_sirup_set_vector', label: 'Festive Drinks Set' },

  // 03_Frames_Banners_Patterns (6)
  { batch: 'vector_batch_03', cat: '03_Frames_Banners_Patterns', base: 'S11_ramadan_hanging_gold_lanterns_arch_banner_vector', label: 'Hanging Lanterns Banner' },
  { batch: 'vector_batch_03', cat: '03_Frames_Banners_Patterns', base: 'S12_islamic_seamless_geometric_star_pattern_vector', label: 'Geometric Star Pattern' },
  { batch: 'vector_batch_03', cat: '03_Frames_Banners_Patterns', base: 'S13_eid_mubarak_ivory_gold_mosque_silhouette_frame_vector', label: 'Ivory Gold Mosque Frame' },
  { batch: 'vector_batch_03', cat: '03_Frames_Banners_Patterns', base: 'S14_ramadan_ketupat_crescent_festive_garland_vector', label: 'Ketupat Festive Garland' },
  { batch: 'vector_batch_09', cat: '03_Frames_Banners_Patterns', base: 'S45_eid_zellige_moroccan_tile_seamless_pattern_vector', label: 'Moroccan Zellige Pattern' },
  { batch: 'vector_batch_10', cat: '03_Frames_Banners_Patterns', base: 'S49_islamic_mashrabiya_window_arch_copy_space_hero_vector', label: 'Mashrabiya Window Arch' },
];

function findFileRecursive(dir, filename) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const found = findFileRecursive(full, filename);
      if (found) return found;
    } else if (entry.name === filename) {
      return full;
    }
  }
  return null;
}

function ensureDirs() {
  fs.mkdirSync(STAGING_DIR, { recursive: true });
  fs.mkdirSync(LISTING_DIR, { recursive: true });
  const formats = ['01_SVG_Editable', '02_EPS_Vector', '03_PNG_Transparent_3000px'];
  const cats = ['01_Hero_Illustrations', '02_Element_Sets_Clipart', '03_Frames_Banners_Patterns'];
  for (const f of formats) {
    for (const c of cats) {
      fs.mkdirSync(path.join(STAGING_DIR, f, c), { recursive: true });
    }
  }
}

async function renderPngs(browser) {
  const page = await browser.newPage();
  await page.setViewport({ width: 3000, height: 2000, deviceScaleFactor: 1 });

  let count = 0;
  for (const asset of ASSETS) {
    const svgSrc = path.join(PROD_DIR, asset.batch, `${asset.base}.svg`);
    const epsSrc = findFileRecursive(EPS_ROOT, `${asset.base}.eps`);
    if (!fs.existsSync(svgSrc)) throw new Error(`Missing SVG: ${svgSrc}`);
    if (!epsSrc) throw new Error(`Missing EPS: ${asset.base}.eps`);

    const svgDest = path.join(STAGING_DIR, '01_SVG_Editable', asset.cat, `${asset.base}.svg`);
    const epsDest = path.join(STAGING_DIR, '02_EPS_Vector', asset.cat, `${asset.base}.eps`);
    const pngDest = path.join(STAGING_DIR, '03_PNG_Transparent_3000px', asset.cat, `${asset.base}.png`);

    fs.copyFileSync(svgSrc, svgDest);
    fs.copyFileSync(epsSrc, epsDest);

    const svgText = fs.readFileSync(svgSrc, 'utf8');
    await page.setContent(
      `<!DOCTYPE html><html><head><style>
        html, body { margin: 0; padding: 0; width: 3000px; height: 2000px; background: transparent; overflow: hidden; }
        svg { display: block; width: 3000px; height: 2000px; }
      </style></head><body>${svgText}</body></html>`,
      { waitUntil: 'load' }
    );
    await page.screenshot({ path: pngDest, omitBackground: true });
    count++;
    console.log(`[${count}/${ASSETS.length}] Exported SVG + EPS + PNG: ${asset.base}`);
  }
  await page.close();
}

function svgRaw(asset) {
  const p = path.join(STAGING_DIR, '01_SVG_Editable', asset.cat, `${asset.base}.svg`);
  let txt = fs.readFileSync(p, 'utf8').replace(/<\?xml[^>]*\?>/g, '').trim();
  // Prefix all IDs inside each inline SVG so multiple inline SVGs never collide on gradient IDs
  const prefix = asset.base.slice(0, 4).toLowerCase() + '_';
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
            const padX = bbox.width * 0.06;
            const padY = bbox.height * 0.06;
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

async function renderSlides(browser) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });

  const byBase = Object.fromEntries(ASSETS.map((a) => [a.base, a]));
  const FULL_BG_BASES = new Set([
    'S11_ramadan_hanging_gold_lanterns_arch_banner_vector',
    'S12_islamic_seamless_geometric_star_pattern_vector',
    'S13_eid_mubarak_ivory_gold_mosque_silhouette_frame_vector',
    'S14_ramadan_ketupat_crescent_festive_garland_vector',
    'S15_ramadan_crescent_moon_ornate_mandala_emblem_vector',
    'S45_eid_zellige_moroccan_tile_seamless_pattern_vector',
  ]);

  const slot = (base, extraClass = '') => {
    const mode = FULL_BG_BASES.has(base) ? 'full' : 'tight';
    return `<div class="vec-slot ${extraClass}" data-crop="${mode}">${svgRaw(byBase[base])}</div>`;
  };

  const PAPER_GRAIN_OVERLAY = `
    <svg class="grain-svg" xmlns="http://www.w3.org/2000/svg" width="1280" height="720">
      <filter id="paperGrain">
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="4" stitchTiles="stitch"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>
      <rect width="1280" height="720" filter="url(#paperGrain)" opacity="0.065"/>
    </svg>
  `;

  const baseCss = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 1280px; height: 720px; overflow: hidden;
      background: #EDE6D8;
      color: #14251F;
      font-family: 'Bahnschrift', 'Gill Sans MT', sans-serif;
      -webkit-font-smoothing: antialiased;
      position: relative;
    }
    .grain-svg {
      position: fixed; inset: 0; width: 1280px; height: 720px;
      pointer-events: none; z-index: 999; mix-blend-mode: multiply;
    }
    .serif { font-family: 'Bodoni MT', 'Baskerville Old Face', 'Garamond', Georgia, serif; font-weight: 400; }
    .serif-bold { font-family: 'Bodoni MT Black', 'Bodoni MT', 'Baskerville Old Face', Georgia, serif; font-weight: 700; }
    .cond { font-family: 'Bahnschrift Condensed', 'Bahnschrift', sans-serif; text-transform: uppercase; letter-spacing: 0.16em; }
    .vec-slot { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: visible; }
    .vec-slot svg { width: 100%; height: 100%; display: block; overflow: visible; }
    .shadow-soft { filter: drop-shadow(0 18px 26px rgba(18, 36, 29, 0.16)); }
    .shadow-deep { filter: drop-shadow(0 24px 36px rgba(10, 22, 18, 0.32)); }
  `;

  // =========================================================================
  // SLIDE 1: Editorial Poster / Bold Collage Cover
  // =========================================================================
  const coverHtml = `<!DOCTYPE html><html><head><style>${baseCss}
    .canvas { width: 1280px; height: 720px; position: relative; overflow: hidden; background: #EDE6D8; }
    /* Organic arch backdrop bleeding off right edge */
    .arch-bg {
      position: absolute; right: -40px; top: 44px;
      width: 635px; height: 740px;
      background: #132821;
      border-radius: 320px 320px 0 0;
      z-index: 1;
    }
    /* Subtle zellige pattern strip tucked behind bottom-left */
    .pattern-strip {
      position: absolute; left: 0; bottom: 0; width: 64px; height: 720px;
      opacity: 0.18; z-index: 1; overflow: hidden;
    }
    .top-bar {
      position: absolute; top: 34px; left: 96px;
      display: flex; align-items: center; gap: 28px;
      z-index: 20;
    }
    .top-bar span { font-size: 11px; letter-spacing: 0.22em; color: #5C5549; }
    .top-bar .dot { width: 4px; height: 4px; border-radius: 50%; background: #B45332; }

    /* Giant expressive editorial typography */
    .title-block {
      position: absolute; top: 96px; left: 92px; z-index: 10;
    }
    .t-line1 {
      font-size: 116px; line-height: 0.86; letter-spacing: -0.03em;
      color: #132821;
    }
    .t-line2 {
      font-size: 110px; line-height: 0.88; letter-spacing: -0.025em;
      color: #B45332; font-style: italic;
      margin-left: 18px;
    }
    .t-line3 {
      font-size: 108px; line-height: 0.88; letter-spacing: -0.03em;
      color: #132821; margin-top: 2px;
    }
    .sub-copy {
      position: absolute; left: 96px; top: 438px; width: 410px; z-index: 10;
      font-size: 15px; line-height: 1.6; color: #4A443B; font-weight: 300;
    }

    /* Editorial print colophon (no boxes, no pills) */
    .colophon {
      position: absolute; left: 96px; bottom: 42px; z-index: 10;
      display: flex; align-items: baseline; gap: 36px;
    }
    .c-num { font-size: 32px; color: #132821; line-height: 1; }
    .c-lbl { font-size: 10px; letter-spacing: 0.2em; color: #787062; margin-top: 4px; text-transform: uppercase; }

    /* Bold overlapping collage elements */
    .el-lantern {
      position: absolute; top: -22px; right: 54px; width: 220px; height: 390px;
      z-index: 15; transform: rotate(2.5deg);
    }
    .el-mosque {
      position: absolute; right: 120px; top: 185px; width: 470px; height: 310px;
      z-index: 8;
    }
    .el-hamper {
      position: absolute; right: 340px; bottom: -18px; width: 285px; height: 265px;
      z-index: 16; transform: rotate(-5.5deg);
    }
    .el-ketupat {
      position: absolute; left: 505px; top: 245px; width: 155px; height: 195px;
      z-index: 14; transform: rotate(11deg);
    }
    .el-opor {
      position: absolute; right: 24px; bottom: 20px; width: 295px; height: 230px;
      z-index: 17; transform: rotate(4deg);
    }
    /* Hand-drawn-style circular stamp */
    .stamp {
      position: absolute; left: 455px; bottom: 38px; z-index: 18;
      width: 96px; height: 96px; border-radius: 50%;
      border: 1.5px solid #B45332;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      transform: rotate(-12deg);
      color: #B45332; background: rgba(237, 230, 216, 0.85);
    }
    .stamp-big { font-size: 18px; line-height: 1; font-weight: 700; letter-spacing: 0.06em; }
    .stamp-sm { font-size: 8.5px; letter-spacing: 0.16em; margin-top: 3px; text-transform: uppercase; }
  </style></head><body>
    <div class="canvas">
      <div class="pattern-strip">${slot('S45_eid_zellige_moroccan_tile_seamless_pattern_vector')}</div>
      <div class="arch-bg"></div>

      <div class="top-bar">
        <span class="cond">Vol. 01 — Editable Vector Kit</span>
        <span class="dot"></span>
        <span class="cond">Commercial License</span>
      </div>

      <div class="title-block">
        <div class="t-line1 serif">Ramadan,</div>
        <div class="t-line2 serif">Eid &amp;</div>
        <div class="t-line3 serif">Lebaran</div>
      </div>

      <p class="sub-copy">
        30 layered artboards &amp; 85+ scalable illustrations for greeting cards, hamper boxes, festive menus, and seasonal brand campaigns.
      </p>

      <div class="colophon">
        <div>
          <div class="c-num serif">30</div>
          <div class="c-lbl">Artboards</div>
        </div>
        <div>
          <div class="c-num serif">85+</div>
          <div class="c-lbl">Elements</div>
        </div>
        <div>
          <div class="c-num serif">3000px</div>
          <div class="c-lbl">SVG · EPS · PNG</div>
        </div>
      </div>

      <div class="stamp">
        <div class="stamp-big cond">SVG·EPS</div>
        <div class="stamp-sm cond">+ 300 DPI PNG</div>
      </div>

      <div class="el-mosque shadow-deep">${slot('S22_grand_islamic_mosque_architectural_hero_vector')}</div>
      <div class="el-lantern shadow-deep">${slot('S21_ornate_moroccan_gold_fanoos_lantern_hero_vector')}</div>
      <div class="el-ketupat shadow-soft">${slot('S23_woven_ketupat_festive_ribbon_hero_vector')}</div>
      <div class="el-hamper shadow-deep">${slot('S42_luxury_eid_gift_hamper_box_hero_vector')}</div>
      <div class="el-opor shadow-deep">${slot('S51_ketupat_opor_ayam_lebaran_feast_hero_vector')}</div>
    </div>
    ${PAPER_GRAIN_OVERLAY}
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;

  await page.setContent(coverHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '01_cover_hero_1280x720.png') });
  console.log('Rendered slide 1 (Bold Collage Cover): 01_cover_hero_1280x720.png');

  // =========================================================================
  // SLIDE 2: Terracotta & Cream Editorial Spread — Culture & Feast Collage
  // =========================================================================
  const feastHtml = `<!DOCTYPE html><html><head><style>${baseCss}
    .canvas { width: 1280px; height: 720px; position: relative; overflow: hidden; background: #F2EBE0; }
    .left-band {
      position: absolute; left: 0; top: 0; width: 455px; height: 720px;
      background: #A94B2E; z-index: 1;
    }
    .watermark {
      position: absolute; left: 370px; top: -25px; z-index: 2;
      font-size: 240px; line-height: 0.85; letter-spacing: -0.04em;
      color: rgba(19, 40, 33, 0.055); pointer-events: none; white-space: nowrap;
    }
    .v-label {
      position: absolute; right: 26px; top: 40px; bottom: 40px; z-index: 20;
      writing-mode: vertical-rl; transform: rotate(180deg);
      display: flex; justify-content: space-between;
      font-size: 10.5px; letter-spacing: 0.24em; color: #756B5E;
    }
    .copy-block {
      position: absolute; left: 52px; top: 52px; width: 350px; z-index: 15; color: #F5EFE4;
    }
    .copy-kicker { font-size: 10.5px; letter-spacing: 0.24em; opacity: 0.78; margin-bottom: 14px; }
    .copy-title { font-size: 58px; line-height: 0.94; letter-spacing: -0.02em; margin-bottom: 18px; }
    .copy-title em { font-style: italic; color: #F4D58D; }
    .copy-p { font-size: 14px; line-height: 1.6; opacity: 0.88; font-weight: 300; }

    /* Freeform collage — NO grid boxes! */
    .el-flatlay {
      position: absolute; left: -65px; bottom: -55px; width: 410px; height: 410px;
      z-index: 10; transform: rotate(-8deg);
    }
    .el-bedug {
      position: absolute; left: 365px; top: 48px; width: 355px; height: 315px;
      z-index: 12; transform: rotate(-3deg);
    }
    .el-dallah {
      position: absolute; right: 110px; top: 36px; width: 285px; height: 305px;
      z-index: 11; transform: rotate(4deg);
    }
    .el-mudik {
      position: absolute; left: 375px; bottom: 38px; width: 390px; height: 265px;
      z-index: 14; transform: rotate(2.5deg);
    }
    .el-rendang {
      position: absolute; right: 75px; bottom: 32px; width: 355px; height: 280px;
      z-index: 13; transform: rotate(-4deg);
    }
    .el-kawaii {
      position: absolute; left: 715px; top: 270px; width: 220px; height: 165px;
      z-index: 16; transform: rotate(-6deg);
    }
  </style></head><body>
    <div class="canvas">
      <div class="left-band"></div>
      <div class="watermark serif">LEBARAN</div>

      <div class="copy-block">
        <div class="copy-kicker cond">02 / Culture &amp; Festive Heritage</div>
        <h2 class="copy-title serif">Beyond<br/><em>Generic</em><br/>Clipart.</h2>
        <p class="copy-p">From Moroccan dallah pots to authentic Southeast Asian traditions—bedug drums, mudik road trips, ketupat, rendang, and festive dining tables.</p>
      </div>

      <div class="v-label cond">
        <span>Hero Illustrations · Clean Vector Paths</span>
        <span>Ramadan &amp; Lebaran Kit</span>
      </div>

      <div class="el-flatlay shadow-deep">${slot('S55_lebaran_dining_table_feast_flatlay_hero_vector')}</div>
      <div class="el-bedug shadow-soft">${slot('S43_traditional_wooden_bedug_drum_hero_vector')}</div>
      <div class="el-dallah shadow-soft">${slot('S24_ornate_arabic_dallah_coffee_pot_hero_vector')}</div>
      <div class="el-mudik shadow-soft">${slot('S46_mudik_lebaran_travel_car_luggage_hero_vector')}</div>
      <div class="el-rendang shadow-soft">${slot('S52_beef_rendang_banana_leaf_platter_hero_vector')}</div>
      <div class="el-kawaii shadow-soft">${slot('S48_cute_kawaii_lebaran_mascot_stickers_set_vector')}</div>
    </div>
    ${PAPER_GRAIN_OVERLAY}
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;

  await page.setContent(feastHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '02_preview_ramadan_heroes_1280x720.png') });
  console.log('Rendered slide 2 (Culture Collage): 02_preview_ramadan_heroes_1280x720.png');

  // =========================================================================
  // SLIDE 3: Tactile Print Spread (Overlapping Cards & Tags at Natural Angles)
  // =========================================================================
  const printSpreadHtml = `<!DOCTYPE html><html><head><style>${baseCss}
    .canvas { width: 1280px; height: 720px; position: relative; overflow: hidden; background: #E7DFD0; }
    /* Diagonal sunlit shadow cast across studio table */
    .sun-beam {
      position: absolute; inset: 0; z-index: 1; pointer-events: none;
      background: linear-gradient(125deg, rgba(255,252,244,0.45) 0%, rgba(255,252,244,0) 48%, rgba(20,38,32,0.08) 100%);
    }
    .top-note {
      position: absolute; top: 38px; left: 52px; z-index: 20;
    }
    .top-note h2 { font-size: 46px; line-height: 0.96; color: #132821; }
    .top-note h2 em { font-style: italic; color: #A94B2E; }
    .top-note .k { font-size: 10.5px; letter-spacing: 0.22em; color: #6E665A; margin-bottom: 10px; }

    /* Seamless pattern print swatch peeking under bottom-left */
    .swatch-sheet {
      position: absolute; left: 46px; bottom: -40px; width: 340px; height: 340px;
      transform: rotate(-7deg); z-index: 4;
      box-shadow: 0 24px 48px rgba(18, 36, 29, 0.18);
      border: 10px solid #FAF6EE; overflow: hidden;
    }

    /* 5x7 Eid Greeting Card */
    .card-eid {
      position: absolute; left: 325px; top: 155px; width: 340px; height: 475px;
      background: #FCF9F2; transform: rotate(-3.5deg); z-index: 10;
      box-shadow: 0 28px 54px rgba(18, 36, 29, 0.22), 0 4px 12px rgba(18,36,29,0.08);
      padding: 28px; display: flex; flex-direction: column; align-items: center; justify-content: space-between;
    }
    .card-eid::after {
      content: ''; position: absolute; inset: 14px; border: 1px solid rgba(158, 120, 56, 0.35);
    }
    .card-art { width: 235px; height: 245px; margin-top: 10px; }

    /* Deep Forest Boutique Hamper Hang-Tag overlapping the card */
    .hang-tag {
      position: absolute; left: 625px; top: 82px; width: 242px; height: 465px;
      background: #122821; transform: rotate(5.5deg); z-index: 14;
      box-shadow: 0 32px 60px rgba(10, 22, 18, 0.32);
      padding: 24px 24px 32px;
      display: flex; flex-direction: column; align-items: center; justify-content: space-between;
    }
    .hole {
      width: 16px; height: 16px; border-radius: 50%;
      background: #E7DFD0; border: 2px solid #C8A252;
    }
    .tag-art { width: 165px; height: 245px; }

    /* Square Menu / Social Card overlapping on right */
    .menu-card {
      position: absolute; right: 42px; bottom: 52px; width: 375px; height: 375px;
      background: #FAF6EE; transform: rotate(-2.5deg); z-index: 12;
      box-shadow: 0 26px 52px rgba(18, 36, 29, 0.2);
      overflow: hidden; display: flex; align-items: center; justify-content: center;
    }
    .menu-bg { position: absolute; inset: 0; opacity: 0.26; }
    .menu-inner {
      position: relative; z-index: 2; width: 306px; height: 306px;
      background: #FCF9F2; border: 1px solid #CBB78E;
      padding: 22px; display: flex; flex-direction: column; align-items: center; justify-content: space-between;
    }
    .menu-art { width: 205px; height: 160px; }

    .right-caption {
      position: absolute; right: 52px; top: 44px; width: 310px; text-align: right; z-index: 20;
    }
    .right-caption p { font-size: 13.5px; line-height: 1.55; color: #534C42; font-weight: 300; }
  </style></head><body>
    <div class="canvas">
      <div class="sun-beam"></div>

      <div class="top-note">
        <div class="k cond">03 / Print &amp; Packaging In Use</div>
        <h2 class="serif">Ready for <em>Real</em><br/>Client Work</h2>
      </div>

      <div class="right-caption">
        <p>Drop directly into greeting cards, hamper hang-tags, wrapping paper, and social menus—every path scales cleanly for print.</p>
      </div>

      <div class="swatch-sheet">${slot('S12_islamic_seamless_geometric_star_pattern_vector')}</div>

      <div class="card-eid">
        <div class="cond" style="font-size:9px; color:#8C6D32;">1448 H · Season of Peace</div>
        <div class="card-art">${slot('S25_luxury_golden_crescent_moon_arabesque_hero_vector')}</div>
        <div style="text-align:center;">
          <div class="serif" style="font-size:34px; color:#132821;">Eid Mubarak</div>
          <div class="cond" style="font-size:9px; color:#8C6D32; margin-top:4px;">Wishing You Joy &amp; Warmth</div>
        </div>
      </div>

      <div class="hang-tag">
        <div class="hole"></div>
        <div class="tag-art">${slot('S21_ornate_moroccan_gold_fanoos_lantern_hero_vector')}</div>
        <div style="text-align:center;">
          <div class="serif" style="font-size:24px; color:#F5EFE4; line-height:1.1;">Artisanal<br/>Eid Hampers</div>
          <div class="cond" style="font-size:8.5px; color:#D6B46C; margin-top:6px;">Hand-Packed With Care</div>
        </div>
      </div>

      <div class="menu-card">
        <div class="menu-bg">${slot('S45_eid_zellige_moroccan_tile_seamless_pattern_vector')}</div>
        <div class="menu-inner">
          <div class="cond" style="font-size:9px; color:#A94B2E;">Lebaran Table</div>
          <div class="menu-art">${slot('S51_ketupat_opor_ayam_lebaran_feast_hero_vector')}</div>
          <div class="serif" style="font-size:25px; color:#132821;">Festive Family Feast</div>
        </div>
      </div>
    </div>
    ${PAPER_GRAIN_OVERLAY}
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;

  await page.setContent(printSpreadHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '03_preview_element_sets_1280x720.png') });
  console.log('Rendered slide 3 (Tactile Print Spread): 03_preview_element_sets_1280x720.png');

  // =========================================================================
  // SLIDE 4: Deep Forest Poster — Freeform Ornaments, Frames & Sets Collage
  // =========================================================================
  const setsPosterHtml = `<!DOCTYPE html><html><head><style>${baseCss}
    .canvas { width: 1280px; height: 720px; position: relative; overflow: hidden; background: #12261F; color: #F2EBE0; }
    .big-num {
      position: absolute; left: 48px; top: 24px; z-index: 3;
      font-size: 190px; line-height: 0.85; letter-spacing: -0.04em;
      color: rgba(242, 235, 224, 0.09);
    }
    .hdr-block {
      position: absolute; left: 56px; top: 56px; z-index: 15; width: 420px;
    }
    .hdr-k { font-size: 10.5px; letter-spacing: 0.24em; color: #D8B66E; margin-bottom: 12px; }
    .hdr-t { font-size: 56px; line-height: 0.94; color: #F6F0E4; margin-bottom: 14px; }
    .hdr-t em { font-style: italic; color: #E2C078; }
    .hdr-p { font-size: 14px; line-height: 1.6; color: rgba(242, 235, 224, 0.78); font-weight: 300; }

    /* Floating warm parchment specimen cards (asymmetric, rotated, organic) */
    .paper-a {
      position: absolute; left: 56px; bottom: 42px; width: 385px; height: 270px;
      background: #F6F0E4; padding: 20px; transform: rotate(-2.5deg); z-index: 10;
      box-shadow: 0 24px 48px rgba(0,0,0,0.38);
    }
    .paper-b {
      position: absolute; left: 465px; top: 44px; width: 390px; height: 280px;
      background: #F6F0E4; padding: 20px; transform: rotate(2deg); z-index: 11;
      box-shadow: 0 24px 48px rgba(0,0,0,0.38);
    }
    .paper-c {
      position: absolute; right: 44px; top: 68px; width: 355px; height: 255px;
      background: #EFE7D6; padding: 18px; transform: rotate(-3deg); z-index: 9;
      box-shadow: 0 24px 48px rgba(0,0,0,0.38);
    }
    .paper-d {
      position: absolute; left: 472px; bottom: 38px; width: 385px; height: 275px;
      background: #EFE7D6; padding: 18px; transform: rotate(-1.5deg); z-index: 12;
      box-shadow: 0 24px 48px rgba(0,0,0,0.38);
    }
    .paper-e {
      position: absolute; right: 42px; bottom: 42px; width: 355px; height: 265px;
      background: #F6F0E4; padding: 18px; transform: rotate(2.8deg); z-index: 13;
      box-shadow: 0 24px 48px rgba(0,0,0,0.38);
    }
    .mini-cap {
      position: absolute; bottom: 8px; right: 12px;
      font-size: 9px; letter-spacing: 0.16em; color: #7C7365;
    }
  </style></head><body>
    <div class="canvas">
      <div class="big-num serif">85+</div>

      <div class="hdr-block">
        <div class="hdr-k cond">04 / Modular Clipart Sets</div>
        <h2 class="hdr-t serif">Mix, Match <em>&amp;</em><br/>Build Fast</h2>
        <p class="hdr-p">12 multi-element sheets packed with lanterns, domes, crescents, dividers, ribbons, badges, cookies, drinks, and kawaii stickers.</p>
      </div>

      <div class="paper-a">
        ${slot('S47_eid_ornamental_corner_dividers_ribbons_set_vector')}
        <div class="mini-cap cond">Corners &amp; Dividers</div>
      </div>
      <div class="paper-b">
        ${slot('S16_ramadan_fanoos_lanterns_isolated_set_vector')}
        <div class="mini-cap cond">6 Fanoos Lanterns</div>
      </div>
      <div class="paper-c">
        ${slot('S18_islamic_mosque_domes_arches_isolated_set_vector')}
        <div class="mini-cap cond">Domes &amp; Arches</div>
      </div>
      <div class="paper-d">
        ${slot('S19_ramadan_crescent_moons_stars_ornaments_set_vector')}
        <div class="mini-cap cond">Crescents &amp; Stars</div>
      </div>
      <div class="paper-e">
        ${slot('S20_islamic_ornamental_frames_badges_isolated_set_vector')}
        <div class="mini-cap cond">Frames &amp; Badges</div>
      </div>
    </div>
    ${PAPER_GRAIN_OVERLAY}
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;

  await page.setContent(setsPosterHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '04_preview_lebaran_feast_culture_1280x720.png') });
  console.log('Rendered slide 4 (Freeform Sets Poster): 04_preview_lebaran_feast_culture_1280x720.png');

  // =========================================================================
  // SLIDE 5: Borderless Print Archive Index Sheet (All 30 Artboards, No Boxes)
  // =========================================================================
  const allThumbs = ASSETS.map((a, idx) => `
    <div class="item">
      <div class="art">${slot(a.base)}</div>
      <div class="num cond">${String(idx + 1).padStart(2, '0')}</div>
    </div>
  `).join('');

  const catalogHtml = `<!DOCTYPE html><html><head><style>${baseCss}
    .canvas {
      width: 1280px; height: 720px; padding: 34px 48px 30px;
      display: flex; flex-direction: column; background: #EDE6D8;
    }
    .grid {
      flex: 1; min-height: 0;
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      grid-template-rows: repeat(5, minmax(0, 1fr));
      column-gap: 22px; row-gap: 14px;
    }
    .item {
      position: relative; display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      min-height: 0; min-width: 0;
    }
    .art { flex: 1; width: 100%; min-height: 0; padding: 2px 4px; overflow: hidden; }
    .art .vec-slot, .art .vec-slot svg { overflow: hidden; }
    .num { font-size: 9px; color: #8C6D32; margin-top: 5px; letter-spacing: 0.14em; }
    .ftr {
      margin-top: 16px; padding-top: 12px; border-top: 1px solid rgba(20, 38, 32, 0.22);
      display: flex; justify-content: space-between; align-items: baseline;
    }
    .ftr-title { font-size: 26px; color: #132821; }
    .ftr-title em { font-style: italic; color: #A94B2E; }
    .ftr-meta { font-size: 10.5px; letter-spacing: 0.2em; color: #6B6458; }
  </style></head><body>
    <div class="canvas">
      <div class="grid">${allThumbs}</div>
      <div class="ftr">
        <div class="ftr-title serif">Complete Archive — <em>30 Master Artboards</em></div>
        <div class="ftr-meta cond">05 / 30 SVG · 30 EPS · 30 Transparent PNG (90 Files Total)</div>
      </div>
    </div>
    ${PAPER_GRAIN_OVERLAY}
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;

  await page.setContent(catalogHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '05_preview_full_catalog_30_assets_1280x720.png') });
  console.log('Rendered slide 5 (Borderless Archive Index): 05_preview_full_catalog_30_assets_1280x720.png');

  await page.close();
}

async function renderThumbnail(browser) {
  const page = await browser.newPage();
  await page.setViewport({ width: 600, height: 600, deviceScaleFactor: 2 });

  const byBase = Object.fromEntries(ASSETS.map((a) => [a.base, a]));
  const slot = (base) => `<div class="vec-slot" data-crop="tight">${svgRaw(byBase[base])}</div>`;

  const thumbHtml = `<!DOCTYPE html><html><head><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 600px; height: 600px; overflow: hidden;
      background: #EDE6D8; color: #132821;
      font-family: 'Bahnschrift', 'Gill Sans MT', sans-serif;
      -webkit-font-smoothing: antialiased;
      position: relative;
    }
    .grain-svg {
      position: fixed; inset: 0; width: 600px; height: 600px;
      pointer-events: none; z-index: 999; mix-blend-mode: multiply;
    }
    .serif { font-family: 'Bodoni MT', 'Baskerville Old Face', 'Garamond', Georgia, serif; font-weight: 400; }
    .cond { font-family: 'Bahnschrift Condensed', 'Bahnschrift', sans-serif; text-transform: uppercase; letter-spacing: 0.18em; }
    .vec-slot { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: visible; }
    .vec-slot svg { width: 100%; height: 100%; display: block; overflow: visible; }
    .sh-deep { filter: drop-shadow(0 16px 24px rgba(10, 22, 18, 0.34)); }
    .sh-soft { filter: drop-shadow(0 12px 18px rgba(18, 36, 29, 0.18)); }

    /* Deep emerald arch rising from bottom */
    .arch {
      position: absolute; left: 32px; right: 32px; bottom: -20px; height: 395px;
      background: #132821; border-radius: 270px 270px 0 0; z-index: 1;
    }
    /* Subtle zellige accent bar on top edge */
    .top-meta {
      position: absolute; top: 24px; left: 36px; right: 36px; z-index: 20;
      display: flex; justify-content: space-between; align-items: center;
      font-size: 10px; color: #6B6356;
    }
    .title-wrap {
      position: absolute; top: 52px; left: 0; right: 0; text-align: center; z-index: 15;
    }
    .t1 { font-size: 62px; line-height: 0.9; letter-spacing: -0.025em; color: #132821; }
    .t2 { font-size: 56px; line-height: 0.94; letter-spacing: -0.02em; color: #B45332; font-style: italic; }

    /* Focal overlapping collage */
    .el-mosque {
      position: absolute; left: 72px; top: 215px; width: 355px; height: 235px; z-index: 8;
    }
    .el-lantern {
      position: absolute; right: 42px; top: 132px; width: 148px; height: 255px;
      z-index: 16; transform: rotate(3.5deg);
    }
    .el-hamper {
      position: absolute; left: 48px; bottom: 48px; width: 205px; height: 185px;
      z-index: 17; transform: rotate(-5deg);
    }
    .el-opor {
      position: absolute; right: 44px; bottom: 50px; width: 225px; height: 170px;
      z-index: 18; transform: rotate(3.5deg);
    }
    .el-ketupat {
      position: absolute; left: 42px; top: 158px; width: 104px; height: 130px;
      z-index: 14; transform: rotate(-12deg);
    }
    .bottom-bar {
      position: absolute; left: 0; right: 0; bottom: 16px; z-index: 25;
      text-align: center; font-size: 10.5px; letter-spacing: 0.22em;
      color: rgba(242, 235, 224, 0.85);
    }
  </style></head><body>
    <div class="arch"></div>

    <div class="top-meta cond">
      <span>Editable Vector Kit</span>
      <span>30 Artboards · 85+ Elements</span>
    </div>

    <div class="title-wrap">
      <div class="t1 serif">Ramadan,</div>
      <div class="t2 serif">Eid &amp; Lebaran</div>
    </div>

    <div class="el-mosque sh-deep">${slot('S22_grand_islamic_mosque_architectural_hero_vector')}</div>
    <div class="el-ketupat sh-soft">${slot('S23_woven_ketupat_festive_ribbon_hero_vector')}</div>
    <div class="el-lantern sh-deep">${slot('S21_ornate_moroccan_gold_fanoos_lantern_hero_vector')}</div>
    <div class="el-hamper sh-deep">${slot('S42_luxury_eid_gift_hamper_box_hero_vector')}</div>
    <div class="el-opor sh-deep">${slot('S51_ketupat_opor_ayam_lebaran_feast_hero_vector')}</div>

    <div class="bottom-bar cond">SVG · EPS · 3000PX TRANSPARENT PNG</div>

    <svg class="grain-svg" xmlns="http://www.w3.org/2000/svg" width="600" height="600">
      <filter id="paperGrain">
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="4" stitchTiles="stitch"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>
      <rect width="600" height="600" filter="url(#paperGrain)" opacity="0.065"/>
    </svg>
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;

  await page.setContent(thumbHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '00_thumbnail_square_1200x1200.png') });
  console.log('Rendered 1:1 thumbnail: 00_thumbnail_square_1200x1200.png');
  await page.close();
}

function writeDocs() {
  const readme = `RAMADAN, EID & LEBARAN VECTOR KIT (v1.0)
30 Master Artboards | 85+ Elements | SVG, EPS & 3000px PNG
================================================================================

Thanks for picking up this kit! Everything is organized by format and category
so you can drop assets straight into your layout without digging through folders.

FOLDER OVERVIEW
--------------------------------------------------------------------------------
01_SVG_Editable/             30 scalable SVG files (Illustrator, Figma, Canva,
                             Affinity Designer, Inkscape)
02_EPS_Vector/               30 clean EPS vector files (Illustrator, CorelDRAW,
                             print & packaging workflows)
03_PNG_Transparent_3000px/   30 high-res 3000x2000px (300 DPI) transparent PNGs
                             (Canva, Photoshop, PowerPoint, Procreate)

Inside each format folder:
  - 01_Hero_Illustrations/      12 centerpiece illustrations
  - 02_Element_Sets_Clipart/    12 multi-element sets (lanterns, ketupat, domes,
                                crescents, badges, hampers, cookies, dividers,
                                kawaii stickers, prayer essentials, dishes, drinks)
  - 03_Frames_Banners_Patterns/ 6 arches, banners, garlands & seamless tiles

QUICK TIPS
--------------------------------------------------------------------------------
- Want to recolor or ungroup individual items? Open the .SVG or .EPS file in
  Illustrator, Affinity, Figma, or CorelDRAW.
- Working in Canva or Photoshop? Drop in the 3000px transparent .PNG files, or
  upload the .SVG files directly to Canva to edit colors on the fly.
- Seamless tiles (S12 & S45) repeat cleanly in both directions for wrapping
  paper, hamper boxes, and social backgrounds.

Questions or file issues? Reply directly to your purchase receipt email.
`;

  const license = `================================================================================
COMMERCIAL & PERSONAL LICENSE AGREEMENT
Ramadan, Eid & Lebaran Mega Vector Kit (v1.0)
================================================================================

GRANT OF LICENSE
Upon purchase, you are granted a non-exclusive, worldwide, perpetual license to
use the vector and raster assets in this bundle for both PERSONAL and COMMERCIAL
end products, subject to the terms below.

YOU ARE ALLOWED TO:
  [+] Use assets in unlimited personal projects and client design projects.
  [+] Create physical & digital end products for sale (greeting cards, Eid
      hampers packaging, gift tags, social media templates, stickers, mugs,
      apparel, posters, invitations, menus, web & app UI).
  [+] Modify, recolor, resize, crop, and combine elements with other designs.
  [+] Use in commercial marketing, ads, YouTube videos, and brand campaigns.

YOU ARE NOT ALLOWED TO:
  [-] Resell, redistribute, share, or sublicense the original source files
      (SVG, EPS, or PNG) as standalone clipart, stock assets, or part of
      another vector/clipart bundle.
  [-] Upload these files to stock marketplaces (Adobe Stock, Shutterstock,
      Freepik, Vecteezy, Creative Fabrica, etc.) or freebie sites.
  [-] Claim authorship or copyright ownership of the original artwork.
  [-] Use the assets to train AI/ML image generation models.

All copyrights remain the property of the creator.
`;

  const gumroadCopy = `# Gumroad Product Listing Copy

## Product Title
**Ramadan, Eid & Lebaran Vector Kit — 30 Artboards (SVG, EPS, PNG)**

## Short Summary (Gumroad Card / Subtitle)
85+ editable vector elements across 30 artboards. Built for Eid cards, hamper packaging, festive menus, and social campaigns. SVG, EPS & 3000px transparent PNG included.

## Pricing Tiers
- **Standard Commercial License:** **$15** *(Launch price: $12)*
- **Extended / Studio License (up to 5 seats + POD):** **$29**

---

## Product Description (Copy-Paste Ready)

If you are putting together Eid hamper packaging, Ramadan campaign visuals, greeting cards, or festive menus this season, this kit gives you a full matching set of clean vectors ready to drop straight into your files.

Every illustration shares the same emerald, gold, and warm ivory palette, so you can mix a lantern, a frame, and a pattern on the same layout without spending hours fixing mismatched styles.

### What you get (30 artboards · 90 files total)
- **12 Hero Illustrations:** Moroccan fanoos lantern, grand mosque, woven ketupat with ribbon, Arabic dallah coffee pot, golden crescent, mandala emblem, luxury Eid hamper box, traditional bedug drum, mudik travel car, ketupat & opor ayam bowl, beef rendang platter, and Lebaran dining flatlay.
- **12 Clipart & Ornament Sets (70+ individual pieces):** Fanoos lanterns, ketupat & festive motifs, mosque domes & arches, crescents & stars, ornamental frames & badges, hampers & THR envelopes, Eid cookies & dates, corner dividers & ribbons, kawaii Lebaran stickers, prayer essentials, savory feast dishes, and festive drinks.
- **6 Frames, Banners & Seamless Patterns:** Hanging lanterns arch banner, geometric star tile (seamless), ivory & gold mosque frame, ketupat garland, Moroccan zellige tile (seamless), and mashrabiya window arch with clean copy space.

### File formats included
- **30 SVG files** — clean, editable paths for Illustrator, Figma, Canva, Affinity Designer, and Inkscape.
- **30 EPS files** — ready for print shops, packaging die-lines, Illustrator, and CorelDRAW.
- **30 Transparent PNG files (3000×2000px, 300 DPI)** — drag-and-drop ready for Canva, Photoshop, PowerPoint, and Procreate.

### Licensing (plain English)
- **Yes:** Client projects, Eid hamper boxes & tags, greeting cards, social media posts, restaurant menus, stickers, invitations, and commercial campaigns.
- **No:** Reselling or redistributing the raw SVG/EPS/PNG files as stock assets or inside another clipart bundle.

---

## Tags
\`ramadan vector\`, \`eid mubarak\`, \`lebaran\`, \`eid packaging\`, \`islamic pattern\`, \`fanoos lantern\`, \`ketupat svg\`, \`vector kit\`, \`eid card\`, \`editable svg\`
`;

  fs.writeFileSync(path.join(STAGING_DIR, 'README.txt'), readme, 'utf8');
  fs.writeFileSync(path.join(STAGING_DIR, 'COMMERCIAL_LICENSE.txt'), license, 'utf8');
  fs.writeFileSync(path.join(LISTING_DIR, 'gumroad_product_copy.md'), gumroadCopy, 'utf8');
}

function createZip() {
  if (fs.existsSync(ZIP_PATH)) fs.unlinkSync(ZIP_PATH);
  execFileSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-Command',
      `Compress-Archive -Path '${STAGING_DIR}\\*' -DestinationPath '${ZIP_PATH}' -CompressionLevel Optimal`,
    ],
    { stdio: 'inherit' }
  );
  const sizeMb = (fs.statSync(ZIP_PATH).size / (1024 * 1024)).toFixed(2);
  console.log(`ZIP created: ${ZIP_PATH} (${sizeMb} MB)`);
}

async function main() {
  const slidesOnly = process.argv.includes('--slides-only');
  const thumbOnly = process.argv.includes('--thumb-only');
  ensureDirs();
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    if (thumbOnly) {
      await renderThumbnail(browser);
    } else {
      if (!slidesOnly) {
        await renderPngs(browser);
      }
      await renderSlides(browser);
      await renderThumbnail(browser);
    }
  } finally {
    await browser.close();
  }
  if (!thumbOnly) {
    writeDocs();
    createZip();
  }
  console.log('ALL DONE!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
