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

function pngDataUri(asset) {
  const p = path.join(STAGING_DIR, '03_PNG_Transparent_3000px', asset.cat, `${asset.base}.png`);
  return `data:image/png;base64,${fs.readFileSync(p).toString('base64')}`;
}

async function renderSlides(browser) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });

  const byBase = Object.fromEntries(ASSETS.map((a) => [a.base, a]));

  const commonCss = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 1280px; height: 720px; overflow: hidden;
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
      background: radial-gradient(circle at 20% 20%, #0d3b2e 0%, #07221b 55%, #041511 100%);
      color: #f8f3e6;
      position: relative;
    }
    .gold-border {
      position: absolute; inset: 18px;
      border: 1.5px solid rgba(229, 179, 66, 0.42);
      border-radius: 16px;
      pointer-events: none;
    }
    .pill {
      display: inline-block;
      padding: 6px 14px;
      border-radius: 999px;
      background: rgba(229, 179, 66, 0.14);
      border: 1px solid rgba(229, 179, 66, 0.45);
      color: #f5d576;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 1.6px;
      text-transform: uppercase;
    }
    .serif { font-family: Georgia, 'Times New Roman', serif; }
  `;

  // SLIDE 1: Hero Cover (1280x720)
  const coverHtml = `<!DOCTYPE html><html><head><style>${commonCss}
    .wrap { display: flex; height: 100%; padding: 48px 56px; gap: 36px; align-items: center; }
    .left { width: 47%; z-index: 2; }
    h1 { font-size: 52px; line-height: 1.08; margin: 18px 0 16px; color: #fff8e7; font-weight: 700; }
    h1 span { color: #f5d576; }
    .sub { font-size: 17px; line-height: 1.55; color: #c7dcd3; margin-bottom: 26px; }
    .badges { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 26px; }
    .badge {
      background: rgba(255,255,255,0.06);
      border: 1px solid rgba(245,213,118,0.28);
      padding: 9px 14px; border-radius: 10px;
      font-size: 13px; font-weight: 600; color: #f8f3e6;
    }
    .badge strong { color: #f5d576; }
    .footer-note { font-size: 13px; color: #9ab9ad; letter-spacing: 0.4px; }
    .right { width: 53%; height: 100%; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 16px; z-index: 2; }
    .card {
      background: linear-gradient(145deg, rgba(255,250,240,0.97), rgba(246,238,220,0.95));
      border-radius: 16px;
      padding: 12px;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 16px 36px rgba(0,0,0,0.38);
      border: 1.5px solid rgba(229,179,66,0.5);
      position: relative;
      overflow: hidden;
    }
    .card.dark {
      background: linear-gradient(145deg, #0b2d23, #071e17);
    }
    .card img { max-width: 100%; max-height: 100%; object-fit: contain; }
  </style></head><body>
    <div class="gold-border"></div>
    <div class="wrap">
      <div class="left">
        <div class="pill">100% Non-AI • Pure Editable Vectors</div>
        <h1 class="serif">Ramadan, Eid &amp; <span>Lebaran</span> Mega Vector Kit</h1>
        <p class="sub">30 master artboards &amp; 90+ individual vector elements — lanterns, mosques, ketupat, hampers, festive feasts, frames &amp; seamless patterns.</p>
        <div class="badges">
          <div class="badge"><strong>30</strong> Master Sheets</div>
          <div class="badge"><strong>90</strong> Total Files</div>
          <div class="badge"><strong>SVG + EPS + PNG</strong></div>
          <div class="badge"><strong>3000px</strong> Transparent</div>
        </div>
        <div class="footer-note">Ready for Adobe Illustrator, Canva, Figma, Affinity, CorelDRAW &amp; Print (300 DPI)</div>
      </div>
      <div class="right">
        <div class="card"><img src="${pngDataUri(byBase['S21_ornate_moroccan_gold_fanoos_lantern_hero_vector'])}" /></div>
        <div class="card"><img src="${pngDataUri(byBase['S22_grand_islamic_mosque_architectural_hero_vector'])}" /></div>
        <div class="card"><img src="${pngDataUri(byBase['S42_luxury_eid_gift_hamper_box_hero_vector'])}" /></div>
        <div class="card"><img src="${pngDataUri(byBase['S51_ketupat_opor_ayam_lebaran_feast_hero_vector'])}" /></div>
      </div>
    </div>
  </body></html>`;

  await page.setContent(coverHtml, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(LISTING_DIR, '01_cover_hero_1280x720.png') });
  console.log('Rendered slide 1: 01_cover_hero_1280x720.png');

  // Helper for showcase slides (6-up grid)
  async function renderShowcase(filename, pillText, title, subtitle, bases) {
    const cards = bases.map((b) => {
      const a = byBase[b];
      return `<div class="item">
        <div class="img-box"><img src="${pngDataUri(a)}" /></div>
        <div class="cap">${a.label}</div>
      </div>`;
    }).join('');

    const html = `<!DOCTYPE html><html><head><style>${commonCss}
      .wrap { padding: 38px 48px; height: 100%; display: flex; flex-direction: column; }
      .hdr { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 22px; }
      h2 { font-size: 32px; color: #fff8e7; margin-top: 8px; }
      .sub { font-size: 14px; color: #b5cfc4; max-width: 420px; text-align: right; }
      .grid { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(2, 1fr); gap: 16px; }
      .item {
        background: #faf6ed; border-radius: 14px; padding: 12px 12px 8px;
        display: flex; flex-direction: column; align-items: center;
        border: 1.5px solid rgba(229,179,66,0.45);
        box-shadow: 0 10px 24px rgba(0,0,0,0.3);
      }
      .img-box { flex: 1; width: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; }
      .img-box img { max-width: 100%; max-height: 190px; object-fit: contain; }
      .cap { font-size: 12px; font-weight: 700; color: #153c2f; margin-top: 6px; letter-spacing: 0.3px; }
    </style></head><body>
      <div class="gold-border"></div>
      <div class="wrap">
        <div class="hdr">
          <div>
            <div class="pill">${pillText}</div>
            <h2 class="serif">${title}</h2>
          </div>
          <div class="sub">${subtitle}</div>
        </div>
        <div class="grid">${cards}</div>
      </div>
    </body></html>`;

    await page.setContent(html, { waitUntil: 'load' });
    await page.screenshot({ path: path.join(LISTING_DIR, filename) });
    console.log(`Rendered slide: ${filename}`);
  }

  // SLIDE 2: Ramadan & Islamic Iconic Heroes
  await renderShowcase(
    '02_preview_ramadan_heroes_1280x720.png',
    'Part 1 • Iconic Hero Illustrations',
    'Ramadan & Eid Architectural Heroes',
    'Crisp, infinitely scalable SVG + EPS + 3000px transparent PNGs for posters, greeting cards & packaging.',
    [
      'S21_ornate_moroccan_gold_fanoos_lantern_hero_vector',
      'S22_grand_islamic_mosque_architectural_hero_vector',
      'S24_ornate_arabic_dallah_coffee_pot_hero_vector',
      'S25_luxury_golden_crescent_moon_arabesque_hero_vector',
      'S15_ramadan_crescent_moon_ornate_mandala_emblem_vector',
      'S49_islamic_mashrabiya_window_arch_copy_space_hero_vector',
    ]
  );

  // SLIDE 3: Multi-Element Clipart & Ornament Sets
  await renderShowcase(
    '03_preview_element_sets_1280x720.png',
    'Part 2 • Multi-Element Clipart Sets',
    '70+ Mix-and-Match Ornaments & Badges',
    '12 organized clipart sheets packed with lanterns, domes, crescents, dividers, frames & festive stickers.',
    [
      'S16_ramadan_fanoos_lanterns_isolated_set_vector',
      'S18_islamic_mosque_domes_arches_isolated_set_vector',
      'S19_ramadan_crescent_moons_stars_ornaments_set_vector',
      'S20_islamic_ornamental_frames_badges_isolated_set_vector',
      'S47_eid_ornamental_corner_dividers_ribbons_set_vector',
      'S48_cute_kawaii_lebaran_mascot_stickers_set_vector',
    ]
  );

  // SLIDE 4: Authentic Lebaran Feast, Hampers & Culture
  await renderShowcase(
    '04_preview_lebaran_feast_culture_1280x720.png',
    'Part 3 • Authentic Lebaran & Festive Culture',
    'Hampers, Ketupat, Feast Dishes & Patterns',
    'Unique Southeast Asian & Eid festive artwork — hampers, opor ayam, rendang, mudik, bedug & zellige tiles.',
    [
      'S42_luxury_eid_gift_hamper_box_hero_vector',
      'S43_traditional_wooden_bedug_drum_hero_vector',
      'S46_mudik_lebaran_travel_car_luggage_hero_vector',
      'S51_ketupat_opor_ayam_lebaran_feast_hero_vector',
      'S52_beef_rendang_banana_leaf_platter_hero_vector',
      'S45_eid_zellige_moroccan_tile_seamless_pattern_vector',
    ]
  );

  // SLIDE 5: Full 30-Sheet Visual Catalog Index
  const allThumbs = ASSETS.map((a, idx) => `
    <div class="thumb">
      <img src="${pngDataUri(a)}" />
      <div class="num">${String(idx + 1).padStart(2, '0')}</div>
    </div>
  `).join('');

  const catalogHtml = `<!DOCTYPE html><html><head><style>${commonCss}
    .wrap { padding: 30px 42px; height: 100%; display: flex; flex-direction: column; }
    .hdr { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    h2 { font-size: 28px; color: #fff8e7; }
    .grid { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); grid-template-rows: repeat(5, minmax(0, 1fr)); gap: 10px; }
    .thumb {
      background: #faf6ed; border-radius: 8px; padding: 6px;
      display: flex; align-items: center; justify-content: center;
      position: relative; border: 1px solid rgba(229,179,66,0.45);
      overflow: hidden; min-height: 0; min-width: 0;
    }
    .thumb img { max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; display: block; }
    .num {
      position: absolute; top: 4px; left: 5px;
      font-size: 10px; font-weight: 800; color: #07221b;
      background: rgba(245,213,118,0.85); padding: 1px 5px; border-radius: 4px;
    }
  </style></head><body>
    <div class="gold-border"></div>
    <div class="wrap">
      <div class="hdr">
        <h2 class="serif">Complete 30-Artboard Visual Index (90 Files Included)</h2>
        <div class="pill">SVG • EPS • 3000px PNG</div>
      </div>
      <div class="grid">${allThumbs}</div>
    </div>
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
