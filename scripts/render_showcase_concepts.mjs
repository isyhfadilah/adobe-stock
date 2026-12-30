import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer-core';

const ROOT = process.cwd();
const STAGING_DIR = path.join(ROOT, '05_bundles', 'modern_romance_valentine_mega_bundle', 'staging');
const OUT_DIR = path.join(ROOT, '05_bundles', 'modern_romance_valentine_mega_bundle', 'gumroad_listing', 'concepts');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const C = {
  plum: '#2B1429',
  plumMid: '#4A2146',
  crimson: '#D6334E',
  blush: '#F28CA2',
  coral: '#E56B4E',
  cream: '#FAF3E8',
  creamDark: '#EDE0CE',
  sage: '#2D7A62',
  gold: '#F4B942',
};

function findSvg(id) {
  const dirs = fs.readdirSync(STAGING_DIR).filter((d) => fs.statSync(path.join(STAGING_DIR, d)).isDirectory());
  for (const d of dirs) {
    const svgDir = path.join(STAGING_DIR, d, 'SVG');
    if (!fs.existsSync(svgDir)) continue;
    const files = fs.readdirSync(svgDir);
    const match = files.find((f) => f.startsWith(`${id}_`) && f.endsWith('.svg'));
    if (match) {
      const raw = fs.readFileSync(path.join(svgDir, match), 'utf8');
      return `data:image/svg+xml;base64,${Buffer.from(raw, 'utf8').toString('base64')}`;
    }
  }
  throw new Error(`SVG not found for ${id}`);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    pipe: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();

  async function snap(name, html) {
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: 'load' });
    await page.screenshot({ path: path.join(OUT_DIR, name), type: 'png' });
    console.log(`[CONCEPT] Rendered ${name}`);
  }

  const base = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { width: 1280px; height: 720px; overflow: hidden; -webkit-font-smoothing: antialiased; font-family: 'Bahnschrift', 'Century Gothic', Arial, sans-serif; }
  `;

  // =========================================================================
  // CONCEPT A: Quiet Luxury Editorial Magazine Cover (Kinfolk / Monocle)
  // =========================================================================
  await snap('concept_A_editorial_magazine.png', `<!DOCTYPE html><html><head><style>${base}
    body { background: ${C.cream}; display: flex; flex-direction: column; justify-content: space-between; padding: 48px 64px 44px 64px; }
    .top { display: flex; justify-content: space-between; align-items: center; font-size: 13px; letter-spacing: 0.22em; text-transform: uppercase; color: ${C.plumMid}; padding-bottom: 18px; border-bottom: 1px solid ${C.plum}; }
    .masthead { text-align: center; padding: 26px 0 8px 0; }
    .masthead h1 { font-family: 'Century Gothic', sans-serif; font-size: 98px; font-weight: 700; letter-spacing: 0.08em; line-height: 0.96; color: ${C.plum}; text-transform: uppercase; }
    .masthead p { font-size: 16px; letter-spacing: 0.16em; text-transform: uppercase; color: ${C.crimson}; margin-top: 12px; font-weight: 700; }
    .shelf { flex: 1; display: flex; align-items: flex-end; justify-content: space-between; padding: 0 18px 18px 18px; border-bottom: 2px solid ${C.plum}; gap: 20px; }
    .shelf img { height: 290px; width: auto; object-fit: contain; display: block; }
    .shelf img.hero { height: 340px; }
    .foot { display: flex; justify-content: space-between; align-items: center; padding-top: 16px; font-size: 13px; letter-spacing: 0.18em; text-transform: uppercase; color: ${C.plum}; font-weight: 700; }
  </style></head><body>
    <div class="top">
      <span>VOL. 01 — VECTOR COLLECTION</span>
      <span>GEOMETRIC FLAT ILLUSTRATIONS</span>
      <span>SVG · EPS · PNG</span>
    </div>
    <div class="masthead">
      <h1>Modern Romance</h1>
      <p>55 Editable Scenes, Icon Packs &amp; Social Templates</p>
    </div>
    <div class="shelf">
      <img src="${findSvg('S123')}" alt="bouquet"/>
      <img src="${findSvg('S127')}" alt="macarons"/>
      <img class="hero" src="${findSvg('S136')}" alt="couple"/>
      <img src="${findSvg('S161')}" alt="cats"/>
      <img src="${findSvg('S166')}" alt="cake"/>
    </div>
    <div class="foot">
      <span>120+ INDIVIDUAL ELEMENTS</span>
      <span>FIGMA · ILLUSTRATOR · CANVA · PRINT</span>
      <span>COMMERCIAL LICENSE</span>
    </div>
  </body></html>`);

  // =========================================================================
  // CONCEPT B: Bold Bauhaus Color-Block Grid (Hey Studio / Studio Mut)
  // =========================================================================
  await snap('concept_B_bauhaus_colorblock.png', `<!DOCTYPE html><html><head><style>${base}
    body { display: grid; grid-template-columns: 1.35fr 1fr 1fr; grid-template-rows: 1fr 1fr; background: ${C.plum}; }
    .blk { display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; }
    .blk img { width: 82%; height: 82%; object-fit: contain; display: block; }
    .title-blk { background: ${C.crimson}; color: ${C.cream}; flex-direction: column; align-items: flex-start; justify-content: space-between; padding: 44px 48px; }
    .title-blk .tag { font-size: 13px; letter-spacing: 0.2em; text-transform: uppercase; font-weight: 700; color: ${C.cream}; opacity: 0.9; }
    .title-blk h1 { font-family: 'Century Gothic', sans-serif; font-size: 72px; font-weight: 700; line-height: 0.96; letter-spacing: -0.02em; }
    .title-blk .sub { font-size: 16px; letter-spacing: 0.08em; text-transform: uppercase; color: ${C.cream}; }
    .spec-blk { background: ${C.plum}; color: ${C.cream}; flex-direction: column; align-items: flex-start; justify-content: space-between; padding: 44px 48px; }
    .spec-blk .big { font-family: 'Century Gothic', sans-serif; font-size: 92px; font-weight: 700; line-height: 0.9; color: ${C.gold}; }
    .spec-blk .lbl { font-size: 18px; letter-spacing: 0.14em; text-transform: uppercase; color: ${C.cream}; margin-top: 8px; }
    .spec-blk .fmts { font-size: 13px; letter-spacing: 0.18em; text-transform: uppercase; color: ${C.blush}; font-weight: 700; }
  </style></head><body>
    <div class="blk title-blk">
      <div class="tag">VALENTINE &amp; WEDDING BUNDLE</div>
      <h1>Modern<br/>Romance</h1>
      <div class="sub">Geometric Flat Vector Kit</div>
    </div>
    <div class="blk" style="background:${C.cream};">
      <img src="${findSvg('S136')}" style="width:90%;height:90%;"/>
    </div>
    <div class="blk" style="background:${C.gold};">
      <img src="${findSvg('S127')}" style="width:86%;height:86%;"/>
    </div>
    <div class="blk spec-blk">
      <div>
        <div class="big">55</div>
        <div class="lbl">Master Vector Files</div>
      </div>
      <div class="fmts">120+ ELEMENTS · SVG · EPS · PNG 3000PX</div>
    </div>
    <div class="blk" style="background:#FCE2E8;">
      <img src="${findSvg('S161')}" style="width:84%;height:84%;"/>
    </div>
    <div class="blk" style="background:${C.creamDark};">
      <img src="${findSvg('S166')}" style="width:86%;height:86%;"/>
    </div>
  </body></html>`);

  // =========================================================================
  // CONCEPT C: Real-World Flat-Lay Print & Digital Mockup Showcase
  // =========================================================================
  await snap('concept_C_flatlay_mockup.png', `<!DOCTYPE html><html><head><style>${base}
    body { background: #E9DACA; position: relative; display: flex; }
    .left { width: 430px; padding: 60px 48px; display: flex; flex-direction: column; justify-content: space-between; z-index: 5; }
    .kicker { font-size: 12px; font-weight: 700; letter-spacing: 0.22em; text-transform: uppercase; color: ${C.crimson}; }
    .h1 { font-family: 'Century Gothic', sans-serif; font-size: 62px; font-weight: 700; line-height: 1.0; color: ${C.plum}; margin-top: 16px; letter-spacing: -0.02em; }
    .desc { font-size: 17px; line-height: 1.55; color: ${C.plumMid}; margin-top: 20px; }
    .specs { display: flex; flex-direction: column; gap: 10px; border-top: 1.5px solid ${C.plum}; padding-top: 20px; font-size: 13px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: ${C.plum}; }
    .stage { flex: 1; position: relative; }
    /* Flat-lay paper cards with crisp architectural 1px edge + subtle realistic paper lift */
    .card-print { position: absolute; background: ${C.cream}; border: 1px solid rgba(43,20,41,0.12); box-shadow: 0 22px 44px rgba(43,20,41,0.14); display: flex; flex-direction: column; align-items: center; justify-content: space-between; overflow: hidden; }
    .card-print.dark { background: ${C.plum}; color: ${C.cream}; }
    .card-label { font-family: 'Century Gothic', sans-serif; letter-spacing: 0.14em; text-transform: uppercase; font-weight: 700; }
  </style></head><body>
    <div class="left">
      <div>
        <div class="kicker">55 VECTOR FILES · 120+ ELEMENTS</div>
        <div class="h1">Modern<br/>Romance</div>
        <div class="desc">Ready-to-use geometric flat illustrations for greeting cards, wedding stationery, packaging &amp; social campaigns.</div>
      </div>
      <div class="specs">
        <span>SVG · EPS · PNG 3000PX</span>
        <span>FIGMA · ILLUSTRATOR · CANVA</span>
        <span>COMMERCIAL LICENSE</span>
      </div>
    </div>
    <div class="stage">
      <!-- 1. Vertical Greeting Card Mockup -->
      <div class="card-print" style="width:270px; height:380px; left:24px; top:56px; padding:26px 20px 28px 20px;">
        <span class="card-label" style="font-size:10px; color:${C.crimson};">WITH LOVE</span>
        <img src="${findSvg('S121')}" style="width:220px; height:220px; object-fit:contain;"/>
        <div style="text-align:center;">
          <div style="font-family:Georgia,serif; font-style:italic; font-size:20px; color:${C.plum};">Be My Valentine</div>
          <div style="font-size:9px; letter-spacing:0.2em; color:${C.plumMid}; margin-top:4px;">FEBRUARY 14</div>
        </div>
      </div>
      <!-- 2. Horizontal Web Hero / Postcard Mockup -->
      <div class="card-print dark" style="width:450px; height:270px; right:42px; top:48px;">
        <img src="${findSvg('S135')}" style="width:100%; height:100%; object-fit:cover;"/>
      </div>
      <!-- 3. Square Instagram / Invitation Card Mockup -->
      <div class="card-print" style="width:280px; height:280px; left:235px; bottom:44px; padding:18px; background:#FFFFFF;">
        <img src="${findSvg('S166')}" style="width:205px; height:205px; object-fit:contain;"/>
        <div class="card-label" style="font-size:11px; color:${C.plum};">SAVE THE DATE · JUNE 24</div>
      </div>
      <!-- 4. Sticker / Packaging Tag Mockup -->
      <div class="card-print" style="width:220px; height:280px; right:52px; bottom:54px; padding:18px; background:#FCE2E8;">
        <img src="${findSvg('S127')}" style="width:185px; height:185px; object-fit:contain;"/>
        <div class="card-label" style="font-size:10px; color:${C.plum};">PATISSERIE BOX</div>
      </div>
    </div>
  </body></html>`);

  // =========================================================================
  // CONCEPT D: Edge-to-Edge Upright Asset Wall + Clean Solid Center Plate
  // =========================================================================
  const wallIds = [
    'S121', 'S123', 'S126', 'S127', 'S128',
    'S131', 'S132', 'S136', 'S141', 'S143',
    'S152', 'S156', 'S161', 'S166', 'S168',
  ];
  await snap('concept_D_asset_wall_plate.png', `<!DOCTYPE html><html><head><style>${base}
    body { background: ${C.cream}; position: relative; display: flex; align-items: center; justify-content: center; }
    .wall { position: absolute; inset: 16px 24px; display: grid; grid-template-columns: repeat(5, 1fr); grid-template-rows: repeat(3, 1fr); gap: 14px; }
    .wcell { display: flex; align-items: center; justify-content: center; }
    .wcell img { width: 92%; height: 92%; object-fit: contain; }
    .plate { position: relative; z-index: 10; background: ${C.plum}; color: ${C.cream}; padding: 42px 68px; text-align: center; border: 6px solid ${C.cream}; }
    .plate .kicker { font-size: 12px; font-weight: 700; letter-spacing: 0.26em; text-transform: uppercase; color: ${C.gold}; margin-bottom: 10px; }
    .plate h1 { font-family: 'Century Gothic', sans-serif; font-size: 62px; font-weight: 700; letter-spacing: 0.03em; line-height: 1.02; color: ${C.cream}; }
    .plate .sub { font-size: 14px; letter-spacing: 0.18em; text-transform: uppercase; color: ${C.blush}; margin-top: 14px; font-weight: 700; }
  </style></head><body>
    <div class="wall">
      ${wallIds.map((id) => `<div class="wcell"><img src="${findSvg(id)}"/></div>`).join('')}
    </div>
    <div class="plate">
      <div class="kicker">GEOMETRIC FLAT VECTOR BUNDLE</div>
      <h1>Modern Romance</h1>
      <div class="sub">55 FILES · 120+ ELEMENTS · SVG · EPS · PNG</div>
    </div>
  </body></html>`);

  await browser.close();
  console.log('=== ALL 4 CONCEPTS RENDERED ===');
}

main().catch((e) => { console.error(e); process.exit(1); });
