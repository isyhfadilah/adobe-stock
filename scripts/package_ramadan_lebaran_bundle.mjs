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

  const baseCss = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 1280px; height: 720px; overflow: hidden;
      background: #F5F1E9;
      color: #161917;
      font-family: 'Bahnschrift', 'Gill Sans MT', sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .serif { font-family: 'Baskerville Old Face', 'Bodoni MT', 'Garamond', Georgia, serif; font-weight: 400; }
    .sans-caps {
      font-family: 'Bahnschrift', 'Gill Sans MT', sans-serif;
      font-size: 11px; font-weight: 400;
      letter-spacing: 0.2em; text-transform: uppercase;
      color: #6B655B;
    }
    .vec-slot { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .vec-slot svg { width: 100%; height: 100%; display: block; }
  `;

  // =========================================================================
  // SLIDE 1: Editorial Studio Cover (Swiss Asymmetric Grid — Clean & Luxury)
  // =========================================================================
  const coverHtml = `<!DOCTYPE html><html><head><style>${baseCss}
    .page { display: grid; grid-template-columns: 510px 770px; width: 1280px; height: 720px; overflow: hidden; }
    .left {
      height: 720px; overflow: hidden;
      padding: 44px 48px 40px 54px;
      display: flex; flex-direction: column; justify-content: space-between;
      border-right: 1px solid #DDD5C7;
      background: #F5F1E9;
    }
    .top-meta {
      display: flex; justify-content: space-between; align-items: center;
      padding-bottom: 16px; border-bottom: 1px solid #DDD5C7;
    }
    .hero-copy { margin: auto 0; padding: 12px 0; }
    .kicker {
      font-size: 11px; letter-spacing: 0.24em; text-transform: uppercase;
      color: #8C6D32; margin-bottom: 18px; font-weight: 600;
    }
    h1 {
      font-size: 62px; line-height: 0.98; letter-spacing: -0.02em;
      color: #142620; margin-bottom: 22px;
    }
    h1 em { font-style: italic; color: #8C6D32; }
    .lead {
      font-size: 15px; line-height: 1.65; color: #524E46;
      max-width: 390px; font-weight: 300;
    }
    .specs {
      display: grid; grid-template-columns: repeat(3, 1fr);
      border-top: 1px solid #DDD5C7; padding-top: 18px; gap: 14px;
    }
    .spec-val { font-size: 22px; color: #142620; margin-bottom: 3px; }
    .spec-lbl { font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase; color: #787166; }

    .right {
      height: 720px; overflow: hidden;
      display: grid;
      grid-template-columns: 385px 385px;
      grid-template-rows: 396px 324px;
      background: #EFE9DD;
    }
    .cell {
      position: relative; padding: 28px;
      display: flex; align-items: center; justify-content: center;
      overflow: hidden; min-height: 0; min-width: 0;
    }
    .c1 {
      grid-column: 1 / 3; grid-row: 1 / 2;
      background: #132822;
      padding: 34px 52px 42px;
      border-bottom: 1px solid #DDD5C7;
    }
    .c2 {
      grid-column: 1 / 2; grid-row: 2 / 3;
      background: #F9F6F0;
      border-right: 1px solid #DDD5C7;
      padding: 26px 46px 40px;
    }
    .c3 {
      grid-column: 2 / 3; grid-row: 2 / 3;
      background: #EFE9DD;
      padding: 26px 44px 40px;
    }
    .cell-tag {
      position: absolute; bottom: 13px; left: 20px;
      font-size: 9.5px; letter-spacing: 0.18em; text-transform: uppercase;
      color: #7D766A;
    }
    .c1 .cell-tag { color: rgba(245,241,233,0.55); }
    .c1-inner {
      width: 100%; height: 100%; min-height: 0;
      display: grid; grid-template-columns: 1.45fr 0.55fr; gap: 24px; align-items: center;
    }
  </style></head><body>
    <div class="page">
      <div class="left">
        <div class="top-meta">
          <span class="sans-caps">Vol. 01 — Editorial Archive</span>
          <span class="sans-caps">100% Non-AI</span>
        </div>
        <div class="hero-copy">
          <div class="kicker">Curated Editable Vector Kit</div>
          <h1 class="serif">Ramadan,<br/>Eid <em>&amp;</em> Lebaran</h1>
          <p class="lead">Hand-crafted geometric &amp; illustrated vector collection for greeting cards, boutique hampers packaging, festive menus, and brand campaigns.</p>
        </div>
        <div class="specs">
          <div>
            <div class="spec-val serif">30</div>
            <div class="spec-lbl">Master Sheets</div>
          </div>
          <div>
            <div class="spec-val serif">90+</div>
            <div class="spec-lbl">Vector Elements</div>
          </div>
          <div>
            <div class="spec-val serif">SVG·EPS</div>
            <div class="spec-lbl">+ 3000px PNG</div>
          </div>
        </div>
      </div>

      <div class="right">
        <div class="cell c1">
          <div class="c1-inner">
            ${slot('S22_grand_islamic_mosque_architectural_hero_vector')}
            ${slot('S21_ornate_moroccan_gold_fanoos_lantern_hero_vector')}
          </div>
          <div class="cell-tag">01 / Architectural Heroes &amp; Lanterns</div>
        </div>
        <div class="cell c2">
          ${slot('S42_luxury_eid_gift_hamper_box_hero_vector')}
          <div class="cell-tag">02 / Luxury Hampers &amp; Gifting</div>
        </div>
        <div class="cell c3">
          ${slot('S51_ketupat_opor_ayam_lebaran_feast_hero_vector')}
          <div class="cell-tag">03 / Authentic Lebaran Feast</div>
        </div>
      </div>
    </div>
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;

  await page.setContent(coverHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '01_cover_hero_1280x720.png') });
  console.log('Rendered slide 1: 01_cover_hero_1280x720.png');

  // =========================================================================
  // SLIDE 2: Real-World Design Applications (Greeting Card, Tag, Social Post)
  // =========================================================================
  const mockupHtml = `<!DOCTYPE html><html><head><style>${baseCss}
    .page { padding: 40px 54px 44px; display: flex; flex-direction: column; height: 720px; background: #EFEAE0; }
    .hdr {
      display: flex; justify-content: space-between; align-items: baseline;
      padding-bottom: 16px; border-bottom: 1px solid #D5CDC0; margin-bottom: 30px;
    }
    .hdr h2 { font-size: 32px; color: #142620; letter-spacing: -0.01em; }
    .hdr h2 em { font-style: italic; color: #8C6D32; }
    .stage {
      flex: 1; display: grid; grid-template-columns: 1.05fr 0.72fr 1.05fr;
      gap: 34px; align-items: center; min-height: 0;
    }
    .mock-wrap { display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: center; }
    .mock-lbl { margin-top: 14px; font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; color: #6E675C; }

    /* Mockup 1: 5x7 Editorial Eid Greeting Card */
    .card-5x7 {
      width: 318px; height: 446px; background: #FCF9F2;
      border: 1px solid #DFD7C8;
      box-shadow: 0 22px 44px rgba(20, 38, 32, 0.12);
      padding: 26px 26px 30px;
      display: flex; flex-direction: column; align-items: center; justify-content: space-between;
      position: relative;
    }
    .card-5x7::after {
      content: ''; position: absolute; inset: 12px;
      border: 1px solid rgba(140,109,50,0.32); pointer-events: none;
    }
    .card-art { width: 210px; height: 220px; margin-top: 14px; }
    .card-title { font-size: 30px; color: #142620; letter-spacing: 0.02em; text-align: center; }
    .card-sub { font-size: 9.5px; letter-spacing: 0.24em; text-transform: uppercase; color: #8C6D32; margin-top: 6px; text-align: center; }

    /* Mockup 2: Boutique Hamper Hang-Tag */
    .hang-tag {
      width: 218px; height: 410px; background: #132822;
      box-shadow: 0 22px 44px rgba(20, 38, 32, 0.22);
      padding: 22px 22px 28px;
      display: flex; flex-direction: column; align-items: center; justify-content: space-between;
      position: relative;
    }
    .tag-hole {
      width: 14px; height: 14px; border-radius: 50%;
      background: #EFEAE0; border: 2px solid #B5924C;
    }
    .tag-art { width: 145px; height: 210px; }
    .tag-title { font-size: 21px; color: #F5F1E9; text-align: center; line-height: 1.15; }
    .tag-sub { font-size: 8.5px; letter-spacing: 0.22em; text-transform: uppercase; color: #D4B472; text-align: center; margin-top: 6px; }

    /* Mockup 3: Square Social Media / Menu Post */
    .ig-post {
      width: 380px; height: 380px; background: #FAF7F0;
      border: 1px solid #DFD7C8;
      box-shadow: 0 22px 44px rgba(20, 38, 32, 0.12);
      position: relative; overflow: hidden;
      display: flex; align-items: center; justify-content: center;
    }
    .ig-bg { position: absolute; inset: 0; opacity: 0.22; }
    .ig-inner {
      position: relative; z-index: 2;
      width: 312px; height: 312px; background: #FCF9F2;
      border: 1px solid #C9B58C;
      padding: 22px; display: flex; flex-direction: column; align-items: center; justify-content: space-between;
    }
    .ig-art { width: 195px; height: 155px; }
    .ig-title { font-size: 24px; color: #142620; text-align: center; }
    .ig-kicker { font-size: 9px; letter-spacing: 0.24em; text-transform: uppercase; color: #8C6D32; }
  </style></head><body>
    <div class="page">
      <div class="hdr">
        <h2 class="serif">Designed for <em>Real-World</em> Applications</h2>
        <span class="sans-caps">02 / Print, Packaging &amp; Social Media</span>
      </div>
      <div class="stage">
        <div class="mock-wrap">
          <div class="card-5x7">
            <div class="sans-caps" style="font-size:9px; color:#8C6D32;">1448 H · Celebration</div>
            <div class="card-art">${slot('S25_luxury_golden_crescent_moon_arabesque_hero_vector')}</div>
            <div>
              <div class="card-title serif">Eid Mubarak</div>
              <div class="card-sub">Warm Wishes &amp; Peace</div>
            </div>
          </div>
          <div class="mock-lbl">5×7 Greeting Card</div>
        </div>

        <div class="mock-wrap">
          <div class="hang-tag">
            <div class="tag-hole"></div>
            <div class="tag-art">${slot('S21_ornate_moroccan_gold_fanoos_lantern_hero_vector')}</div>
            <div>
              <div class="tag-title serif">Artisanal<br/>Eid Hampers</div>
              <div class="tag-sub">Hand-Packed with Care</div>
            </div>
          </div>
          <div class="mock-lbl">Hamper Gift Tag</div>
        </div>

        <div class="mock-wrap">
          <div class="ig-post">
            <div class="ig-bg">${slot('S45_eid_zellige_moroccan_tile_seamless_pattern_vector')}</div>
            <div class="ig-inner">
              <div class="ig-kicker">Lebaran Special Menu</div>
              <div class="ig-art">${slot('S51_ketupat_opor_ayam_lebaran_feast_hero_vector')}</div>
              <div class="ig-title serif">Festive Family Feast</div>
            </div>
          </div>
          <div class="mock-lbl">Social Media &amp; Menu Layout</div>
        </div>
      </div>
    </div>
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;

  await page.setContent(mockupHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '02_preview_ramadan_heroes_1280x720.png') });
  console.log('Rendered slide 2 (In-Use Mockups): 02_preview_ramadan_heroes_1280x720.png');

  // Helper: Clean Museum-Plate Swiss Grid (zero rounded cards, zero drop-shadows)
  async function renderSpecimenPlate(filename, sectionLabel, titleHtml, items) {
    const cells = items.map((it, i) => `
      <div class="cell ${it.dark ? 'dark' : ''}">
        <div class="art">${slot(it.base)}</div>
        <div class="meta">
          <span class="idx">${String(i + 1).padStart(2, '0')}</span>
          <span class="name">${byBase[it.base].label}</span>
        </div>
      </div>
    `).join('');

    const html = `<!DOCTYPE html><html><head><style>${baseCss}
      .page { padding: 38px 54px 40px; height: 720px; display: flex; flex-direction: column; background: #F5F1E9; }
      .hdr {
        display: flex; justify-content: space-between; align-items: baseline;
        padding-bottom: 14px; border-bottom: 1px solid #142620; margin-bottom: 0;
      }
      .hdr h2 { font-size: 32px; color: #142620; }
      .hdr h2 em { font-style: italic; color: #8C6D32; }
      .grid {
        flex: 1; min-height: 0;
        display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
        grid-template-rows: repeat(2, minmax(0, 1fr));
        border-left: 1px solid #DDD5C7;
        border-bottom: 1px solid #DDD5C7;
      }
      .cell {
        border-right: 1px solid #DDD5C7;
        border-top: 1px solid #DDD5C7;
        padding: 20px 26px 14px;
        display: flex; flex-direction: column; justify-content: space-between;
        min-height: 0; min-width: 0;
        background: #F9F6F0;
      }
      .cell.dark { background: #132822; }
      .art { flex: 1; min-height: 0; width: 100%; padding: 6px 8px 10px; }
      .meta {
        display: flex; justify-content: space-between; align-items: center;
        padding-top: 8px; border-top: 1px solid rgba(120,113,102,0.2);
      }
      .idx { font-size: 10px; letter-spacing: 0.16em; color: #8C6D32; font-weight: 600; }
      .name { font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: #3D3B36; }
      .cell.dark .name { color: #E8E2D5; }
      .cell.dark .meta { border-top-color: rgba(245,241,233,0.16); }
    </style></head><body>
      <div class="page">
        <div class="hdr">
          <h2 class="serif">${titleHtml}</h2>
          <span class="sans-caps">${sectionLabel}</span>
        </div>
        <div class="grid">${cells}</div>
      </div>
      ${TIGHT_CROP_SCRIPT}
    </body></html>`;

    await page.setContent(html, { waitUntil: 'load' });
    await page.screenshot({ path: path.join(LISTING_DIR, filename) });
    console.log(`Rendered specimen plate: ${filename}`);
  }

  // SLIDE 3: Hero & Cultural Illustrations Plate
  await renderSpecimenPlate(
    '03_preview_element_sets_1280x720.png',
    '03 / Hero Illustrations · SVG + EPS + PNG',
    'Iconic Ramadan <em>&amp;</em> Lebaran Heroes',
    [
      { base: 'S24_ornate_arabic_dallah_coffee_pot_hero_vector' },
      { base: 'S23_woven_ketupat_festive_ribbon_hero_vector' },
      { base: 'S43_traditional_wooden_bedug_drum_hero_vector' },
      { base: 'S46_mudik_lebaran_travel_car_luggage_hero_vector' },
      { base: 'S52_beef_rendang_banana_leaf_platter_hero_vector' },
      { base: 'S49_islamic_mashrabiya_window_arch_copy_space_hero_vector' },
    ]
  );

  // SLIDE 4: Multi-Element Clipart & Seamless Patterns Plate
  await renderSpecimenPlate(
    '04_preview_lebaran_feast_culture_1280x720.png',
    '04 / Multi-Element Sets & Seamless Patterns',
    '70+ Mix-and-Match <em>Ornaments</em> &amp; Tiles',
    [
      { base: 'S16_ramadan_fanoos_lanterns_isolated_set_vector' },
      { base: 'S18_islamic_mosque_domes_arches_isolated_set_vector' },
      { base: 'S47_eid_ornamental_corner_dividers_ribbons_set_vector' },
      { base: 'S48_cute_kawaii_lebaran_mascot_stickers_set_vector' },
      { base: 'S12_islamic_seamless_geometric_star_pattern_vector' },
      { base: 'S45_eid_zellige_moroccan_tile_seamless_pattern_vector' },
    ]
  );

  // SLIDE 5: Complete 30-Artboard Architectural Index Sheet
  const allThumbs = ASSETS.map((a, idx) => `
    <div class="cell">
      <div class="num">${String(idx + 1).padStart(2, '0')}</div>
      <div class="art">${slot(a.base)}</div>
    </div>
  `).join('');

  const catalogHtml = `<!DOCTYPE html><html><head><style>${baseCss}
    .page { padding: 30px 44px 34px; height: 720px; display: flex; flex-direction: column; background: #F5F1E9; }
    .hdr {
      display: flex; justify-content: space-between; align-items: baseline;
      padding-bottom: 12px; border-bottom: 1px solid #142620; margin-bottom: 14px;
    }
    .hdr h2 { font-size: 27px; color: #142620; }
    .hdr h2 em { font-style: italic; color: #8C6D32; }
    .grid {
      flex: 1; min-height: 0;
      display: grid; grid-template-columns: repeat(6, minmax(0, 1fr));
      grid-template-rows: repeat(5, minmax(0, 1fr));
      border-top: 1px solid #DDD5C7; border-left: 1px solid #DDD5C7;
    }
    .cell {
      border-right: 1px solid #DDD5C7; border-bottom: 1px solid #DDD5C7;
      background: #FAF7F1;
      padding: 14px 12px 10px;
      position: relative;
      display: flex; align-items: center; justify-content: center;
      min-height: 0; min-width: 0; overflow: hidden;
    }
    .art { width: 100%; height: 100%; min-height: 0; min-width: 0; }
    .num {
      position: absolute; top: 5px; left: 7px; z-index: 3;
      font-size: 9px; letter-spacing: 0.1em; color: #8C6D32; font-weight: 600;
      background: rgba(250,247,241,0.85); padding: 0 3px;
    }
  </style></head><body>
    <div class="page">
      <div class="hdr">
        <h2 class="serif">Complete <em>30-Artboard</em> Index Sheet</h2>
        <span class="sans-caps">05 / 30 SVG · 30 EPS · 30 Transparent PNG (90 Files)</span>
      </div>
      <div class="grid">${allThumbs}</div>
    </div>
    ${TIGHT_CROP_SCRIPT}
  </body></html>`;

  await page.setContent(catalogHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '05_preview_full_catalog_30_assets_1280x720.png') });
  console.log('Rendered slide 5: 05_preview_full_catalog_30_assets_1280x720.png');

  await page.close();
}

function writeDocs() {
  const readme = `================================================================================
RAMADAN, EID & LEBARAN MEGA VECTOR KIT (v1.0)
30 Master Vector Artboards | 90+ Individual Elements | 90 Total Files
100% Non-AI Pure Editable Vectors
================================================================================

Thank you for purchasing the Ramadan, Eid & Lebaran Mega Vector Kit!

WHAT'S INCLUDED IN THIS ARCHIVE
--------------------------------------------------------------------------------
01_SVG_Editable/             - 30 pure scalable SVG files (Illustrator, Figma,
                               Canva, Inkscape, Affinity Designer)
02_EPS_Vector/               - 30 clean EPS vector files (Adobe Illustrator,
                               CorelDRAW, print & agency workflows)
03_PNG_Transparent_3000px/   - 30 high-resolution 3000x2000px (300 DPI)
                               transparent PNG files (Canva, Photoshop,
                               PowerPoint, CapCut, Procreate)

Each format folder is organized into 3 categories:
  - 01_Hero_Illustrations/      (12 standalone centerpiece artworks)
  - 02_Element_Sets_Clipart/    (12 multi-element sets: lanterns, ketupat,
                                 domes, crescents, badges, hampers, cookies,
                                 dividers, kawaii stickers, fashion, dishes, drinks)
  - 03_Frames_Banners_Patterns/ (6 arches, banners, garlands & seamless tiles)

HOW TO USE
--------------------------------------------------------------------------------
- Adobe Illustrator / CorelDRAW / Affinity: Open any .SVG or .EPS file to
  ungroup individual elements, recolor gradients, and scale infinitely.
- Canva / Figma / Web: Upload any .SVG (for editable vector colors) or
  3000px .PNG (for instant drag-and-drop transparent clipart).
- Seamless Patterns (S12 & S45): Tile horizontally and vertically for wrapping
  paper, packaging boxes, fabric prints, or social media backgrounds.

SUPPORT
--------------------------------------------------------------------------------
If you have any questions about files or licensing, reply directly to your
purchase receipt email and we will be happy to help!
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

  const gumroadCopy = `# Gumroad / Etsy / Creative Market Product Listing Copy

## Product Title
**Ramadan, Eid & Lebaran Mega Vector Kit — 30 Master Sheets (90+ Editable Elements | SVG, EPS, PNG)**

## Short Tagline / Subtitle
100% Non-AI, pure editable vectors for Eid greeting cards, luxury hampers packaging, social media & print. Includes SVG + EPS + 3000px Transparent PNG (90 files total).

## Recommended Pricing Tiers (Gumroad)
- **Personal / Standard Commercial License:** **$15** (Launch Promo: **$12**)
- **Extended / Agency License (Up to 5 seats / POD unlimited):** **$29**

---

## Product Description (Copy-Paste Ready)

Create cohesive, luxury Ramadan, Eid Mubarak, and Lebaran designs in minutes — without wrestling with messy AI-generated PNGs that can't be edited or scaled.

The **Ramadan, Eid & Lebaran Mega Vector Kit** is a curated collection of **30 master vector artboards** containing **90+ individual hand-crafted geometric & illustrated elements**, delivered in **3 ready-to-use formats (90 files total)**.

### What's Inside (30 Master Artboards = 90 Files)
- **12 Hero Illustrations:** Moroccan Gold Fanoos Lantern, Grand Islamic Mosque, Woven Ketupat Ribbon, Arabic Dallah Coffee Pot, Golden Arabesque Crescent, Crescent Mandala Emblem, Luxury Eid Gift Hamper Box, Traditional Wooden Bedug Drum, Mudik Travel Car, Ketupat & Opor Ayam Feast, Beef Rendang Platter, and Lebaran Dining Table Flatlay.
- **12 Multi-Element Clipart Sets (70+ isolated items):** Fanoos Lanterns, Ketupat & Festive Elements, Mosque Domes & Arches, Crescent Moons & Stars, Ornamental Frames & Badges, Hampers & THR Envelopes, Eid Cookies (Nastar & Dates), Ornamental Corners & Dividers, Cute Kawaii Lebaran Stickers, Modest Fashion & Prayer Essentials, Savory Feast Dishes, and Festive Drinks.
- **6 Frames, Banners & Seamless Patterns:** Hanging Gold Lanterns Arch Banner, Islamic Seamless Geometric Star Pattern, Ivory & Gold Mosque Frame, Ketupat Festive Garland, Moroccan Zellige Seamless Tile Pattern, and Mashrabiya Window Arch (with copy space).

### 3 Professional Formats Included
1. **30 Editable SVG Files** — Infinitely scalable, clean vector paths for Adobe Illustrator, Figma, Canva, Affinity Designer & Inkscape.
2. **30 Clean EPS Vector Files** — Print-shop and agency ready for Illustrator & CorelDRAW.
3. **30 High-Res Transparent PNGs (3000×2000px, 300 DPI)** — Instant drag-and-drop for Canva, Photoshop, PowerPoint, CapCut & Procreate.

### Why Designers Choose This Kit
- **100% Non-AI, Pure Editable Vector** — Recolor, ungroup, and scale to billboard size with zero pixelation.
- **Cohesive Emerald & Gold Art Direction** — Every asset matches seamlessly across social feeds, packaging, and print campaigns.
- **Global Eid + Authentic Lebaran Coverage** — Includes both classic Islamic luxury motifs AND rare cultural favorites (Ketupat, Hampers, Bedug, Nastar, Opor Ayam, Rendang, Mudik, Kawaii Mascots).

### Commercial License Included
Use for client work, Eid hamper packaging, greeting cards, social media campaigns, stickers, invitations, and commercial end products. *(Reselling or redistributing raw source files as clipart/stock is not permitted.)*

---

## Suggested SEO Tags (Gumroad / Etsy / Creative Market)
\`ramadan vector\`, \`eid mubarak clipart\`, \`lebaran vector bundle\`, \`islamic geometric pattern\`, \`fanoos lantern svg\`, \`ketupat vector\`, \`eid hamper packaging\`, \`ramadan kareem svg\`, \`editable vector bundle\`, \`eid greeting card design\`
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
  ensureDirs();
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    if (!slidesOnly) {
      await renderPngs(browser);
    }
    await renderSlides(browser);
  } finally {
    await browser.close();
  }
  if (!slidesOnly) {
    writeDocs();
    createZip();
  }
  console.log('ALL DONE!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
