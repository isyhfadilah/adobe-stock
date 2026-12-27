import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const OUT_DIR = path.resolve('02_production/freepik_export/test_10');
fs.mkdirSync(OUT_DIR, { recursive: true });

// 10 diverse, highest-craft, zero-similar-content hero vectors for Freepik's 10-asset onboarding test
const SELECTED = [
  { base: 'S01_stainless_sliding_barrel_bolt_latch_vector', epsDir: 'vectors_eps', svgDir: 'tmp_flat_svg' },
  { base: 'S12_islamic_seamless_geometric_star_pattern_vector', epsDir: 'vectors_eps', svgDir: 'tmp_flat_svg' },
  { base: 'S27_midnight_countdown_ornate_pocket_clock_hero_vector', epsDir: 'vectors_eps', svgDir: 'tmp_flat_svg' },
  { base: 'S37_spring_wildflower_honeybee_seamless_pattern_vector', epsDir: 'vectors_eps', svgDir: 'tmp_flat_svg' },
  { base: 'S40_easter_woven_basket_floral_eggs_hero_vector', epsDir: 'vectors_eps', svgDir: 'tmp_flat_svg' },
  { base: 'S46_mudik_lebaran_travel_car_luggage_hero_vector', epsDir: 'vectors_eps', svgDir: 'tmp_flat_svg' },
  { base: 'S59_parisian_arch_pressed_flower_frame_hero_vector', epsDir: 'vectors_eps', svgDir: 'tmp_flat_svg' },
  { base: 'S66_ceramic_vase_mimosa_eucalyptus_hero_vector', epsDir: 'vectors_eps', svgDir: 'tmp_flat_svg' },
  { base: 'S75_carved_mahogany_brass_celtic_harp_hero_vector', epsDir: 'vectors_eps', svgDir: 'tmp_flat_svg' },
  { base: 'S76_winter_eucalyptus_pine_champagne_wreath_hero_vector', epsDir: 'vectors_eps_b16_20', svgDir: 'tmp_flat_svg_b16_20' },
];

const CHROME_PATH = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

if (!CHROME_PATH) throw new Error('Chrome or Edge not found');

const browser = await puppeteer.launch({
  executablePath: CHROME_PATH,
  headless: true,
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});

const page = await browser.newPage();
// Freepik requires shortest side >= 2000px -> 3000x2000 (6 MP, 3:2)
await page.setViewport({ width: 3000, height: 2000, deviceScaleFactor: 1 });

for (const item of SELECTED) {
  const srcEps = path.resolve('02_production/shutterstock_export', item.epsDir, `${item.base}.eps`);
  const srcSvg = path.resolve('02_production/shutterstock_export', item.svgDir, `${item.base}.svg`);
  const dstEps = path.join(OUT_DIR, `${item.base}.eps`);
  const dstJpg = path.join(OUT_DIR, `${item.base}.jpg`);

  fs.copyFileSync(srcEps, dstEps);

  const svgMarkup = fs.readFileSync(srcSvg, 'utf8');
  const html = `<!doctype html>
<html>
<head><style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 3000px; height: 2000px; overflow: hidden; background: #ffffff; }
  svg { width: 3000px !important; height: 2000px !important; display: block; }
</style></head>
<body>${svgMarkup}</body>
</html>`;

  await page.setContent(html, { waitUntil: 'load' });
  await page.screenshot({ path: dstJpg, type: 'jpeg', quality: 95 });
  const jpgKB = (fs.statSync(dstJpg).size / 1024).toFixed(1);
  const epsKB = (fs.statSync(dstEps).size / 1024).toFixed(1);
  console.log(`Ready: ${item.base} (.eps ${epsKB} KB + .jpg ${jpgKB} KB)`);
}

await browser.close();

// Build Freepik CSV for these 10 assets (Filename, Title, Keywords)
function parseCsvLine(line) {
  const fields = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else cur += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ',') { fields.push(cur); cur = ''; }
      else cur += ch;
    }
  }
  fields.push(cur);
  return fields;
}

function csvEscape(val) {
  const s = String(val ?? '');
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

const metaMap = new Map();
for (const f of fs.readdirSync(path.resolve('03_metadata_csv')).filter((x) => /^vector_batch_\d+\.csv$/.test(x))) {
  const lines = fs.readFileSync(path.resolve('03_metadata_csv', f), 'utf8').trim().split(/\r?\n/);
  for (const l of lines.slice(1)) {
    const [fn, title, kw] = parseCsvLine(l);
    metaMap.set(fn.replace(/\.svg$/i, ''), { title, kw });
  }
}

const csvRows = ['Filename,Title,Keywords'];
for (const item of SELECTED) {
  const m = metaMap.get(item.base);
  const cleanKw = (m.kw || '')
    .split(',')
    .map((k) => k.trim().toLowerCase().replace(/-/g, ' '))
    .filter((k) => k && k !== 'svg')
    .slice(0, 35)
    .join(', ');
  csvRows.push([csvEscape(`${item.base}.eps`), csvEscape(m.title.trim()), csvEscape(cleanKw)].join(','));
}

const outCsv = path.resolve('03_metadata_csv/freepik_test_10.csv');
fs.writeFileSync(outCsv, csvRows.join('\n') + '\n', 'utf8');
console.log(`Generated ${outCsv} with ${SELECTED.length} entries.`);
