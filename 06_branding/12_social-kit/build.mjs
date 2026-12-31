import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const root = process.cwd();
const out = path.join(root, '06_branding', '12_social-kit', 'ready-to-post');
const source = path.join(root, '06_branding', '11_photo-source');
const listing = path.join(root, '05_bundles', 'ramadan_eid_lebaran_mega_kit', 'gumroad_listing');
fs.mkdirSync(out, { recursive: true });
const data = (p) => `data:${p.toLowerCase().endsWith('.png') ? 'image/png' : p.toLowerCase().endsWith('.jpg') || p.toLowerCase().endsWith('.jpeg') ? 'image/jpeg' : 'image/svg+xml'};base64,${fs.readFileSync(p).toString('base64')}`;
const image = (p, style = '') => `<img src="${data(p)}" style="${style}"/>`;
const common = `*{box-sizing:border-box}html,body{margin:0;width:1080px;height:1350px}body{font-family:Arial,'DM Sans',sans-serif;color:#073b37;background:#f7e8ce}.page{position:relative;width:1080px;height:1350px;overflow:hidden}.eyebrow{font-size:23px;font-weight:700;letter-spacing:5px;text-transform:uppercase}.serif{font-family:Georgia,'Times New Roman',serif}.footer{position:absolute;left:64px;right:64px;bottom:52px;display:flex;justify-content:space-between;align-items:center;font-size:19px;letter-spacing:3px;text-transform:uppercase;font-weight:700}.rule{height:2px;background:#073b37;flex:1;margin:0 20px}.tag{display:inline-block;background:#073b37;color:#f7e8ce;padding:15px 22px;font-size:20px;letter-spacing:2px;text-transform:uppercase;font-weight:700}`;

const photo60 = path.join(source, 'Aisyah-22.21.60.jpeg');
const photo51 = path.join(source, 'Aisyah-22.21.51.jpeg');
const previewElements = path.join(listing, '03_preview_element_sets_1280x720.png');
const previewUse = path.join(listing, '04_preview_lebaran_feast_culture_1280x720.png');
const previewCatalog = path.join(listing, '05_preview_full_catalog_30_assets_1280x720.png');

const slides = [
  { name: '01-intro-01.png', html: `<div class="page" style="background:#e9d5b6">${image(photo60,'position:absolute;width:100%;height:100%;object-fit:cover;object-position:center 38%')}<div style="position:absolute;inset:0;background:linear-gradient(0deg,rgba(4,43,40,.94) 0%,rgba(4,43,40,.65) 38%,transparent 72%)"></div><div style="position:absolute;left:65px;top:62px;color:#fff5df" class="eyebrow">Aisyah / independent designer</div><div style="position:absolute;left:64px;right:70px;bottom:164px;color:#fff5df"><div style="font-size:102px;font-weight:800;line-height:.95;letter-spacing:-4px">Hi, aku<br/>Aisyah.</div><div style="margin-top:28px;font-size:32px;line-height:1.35;max-width:760px">Aku mau lebih sering berbagi hal yang kubuat, dan potongan hidup di antaranya.</div></div><div class="footer" style="color:#fff5df"><span>studio notes</span><span class="rule" style="background:#fff5df"></span><span>01 / 03</span></div></div>` },
  { name: '01-intro-02.png', html: `<div class="page" style="background:#f7e8ce;padding:68px"><div class="eyebrow">A little bit about what I do</div><div style="position:absolute;left:64px;right:70px;top:230px;font-size:104px;line-height:.98;font-weight:800;letter-spacing:-5px">I design<br/><span style="color:#c84128">interfaces.</span><br/>I draw<br/>everyday<br/>things.</div><div style="position:absolute;left:70px;bottom:170px;font-size:31px;line-height:1.45;max-width:790px">Karya, eksperimen visual, dan cerita kecil yang bikin semuanya terasa personal.</div><div class="footer"><span>work + life</span><span class="rule"></span><span>02 / 03</span></div></div>` },
  { name: '01-intro-03.png', html: `<div class="page" style="background:#0c4943;color:#f7e8ce;padding:68px"><div class="eyebrow">What you'll find here</div><div style="position:absolute;left:64px;right:80px;top:215px;font-size:90px;line-height:1.02;font-weight:800;letter-spacing:-3px">Design notes.<br/><span style="color:#f0a174">Little drawings.</span><br/>Places I go.</div><div style="position:absolute;left:68px;right:80px;bottom:245px;font-size:34px;line-height:1.35">Karya baru, proses desain, dan hal-hal kecil yang ingin kusimpan di sini.</div><div class="footer"><span>Aisyah</span><span class="rule" style="background:#f7e8ce"></span><span>03 / 03</span></div></div>` },
  { name: '02-detail-01.png', html: `<div class="page" style="background:#f7e8ce;padding:64px"><div class="eyebrow">From the Ramadan & Eid collection</div><div style="position:absolute;left:64px;right:64px;top:142px;font-size:76px;line-height:1.02;font-weight:800;letter-spacing:-3px">30 artboards,<br/><span style="color:#c84128">one collection.</span></div><div style="position:absolute;left:64px;right:64px;top:390px;height:610px;overflow:hidden;background:#f4ddba;border:2px solid #0c4943">${image(previewCatalog,'width:100%;height:100%;object-fit:contain;object-position:center')}</div><div style="position:absolute;left:64px;right:64px;top:1038px;font-size:30px;line-height:1.35">A mix of hero illustrations, small elements, frames, and patterns.</div><div class="footer"><span>illustration notes</span><span class="rule"></span><span>01 / 02</span></div></div>` },
  { name: '02-detail-02.png', html: `<div class="page" style="background:#0c4943;color:#f7e8ce;padding:64px"><div class="eyebrow">A closer look / 02</div><div style="position:absolute;left:64px;right:64px;top:155px;font-size:82px;line-height:1.02;font-weight:800;letter-spacing:-3px">From loose elements<br/><span style="color:#f0a174">to useful layouts.</span></div><div style="position:absolute;left:64px;right:64px;top:415px;height:560px;overflow:hidden;background:#f7e8ce;border:2px solid #f7e8ce">${image(previewElements,'width:100%;height:100%;object-fit:contain;object-position:center')}</div><div style="position:absolute;left:64px;right:64px;top:1012px;font-size:30px;line-height:1.4">The same visual family can move from a small icon to a card, a pattern, or a festive menu.</div><div class="footer"><span>ramadan & eid</span><span class="rule" style="background:#f7e8ce"></span><span>02 / 02</span></div></div>` },
  { name: '03-personal.png', html: `<div class="page" style="background:#d9c5a7">${image(photo51,'position:absolute;width:100%;height:100%;object-fit:cover;object-position:center 33%')}<div style="position:absolute;inset:0;background:linear-gradient(0deg,rgba(5,39,36,.94),rgba(5,39,36,.1) 68%)"></div><div style="position:absolute;left:64px;top:60px;color:#fff5df" class="eyebrow">A little life in between</div><div style="position:absolute;left:64px;right:64px;bottom:190px;color:#fff5df;font-size:78px;line-height:1.05;font-weight:800;letter-spacing:-3px">The person<br/>behind the work.</div><div style="position:absolute;left:68px;right:70px;bottom:110px;color:#fff5df;font-size:26px">Design is part of my life. It isn't the whole story.</div><div class="footer" style="color:#fff5df"><span>personal notes</span><span class="rule" style="background:#fff5df"></span><span>01 / 01</span></div></div>` },
];

const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1350, deviceScaleFactor: 1 });
  for (const slide of slides) {
    await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${common}</style></head><body>${slide.html}</body></html>`, { waitUntil: 'load' });
    await page.screenshot({ path: path.join(out, slide.name), type: 'png' });
  }
} finally { await browser.close(); }
console.log(`Rendered ${slides.length} Instagram assets to ${out}`);
