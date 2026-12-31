import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const root = process.cwd();
const out = path.join(root, '06_branding', '12_social-kit', 'ready-to-post');
const photos = path.join(root, '06_branding', '11_photo-source');
const bundle = path.join(root, '05_bundles', 'ramadan_eid_lebaran_mega_kit', 'staging', '03_PNG_Transparent_3000px', '02_Element_Sets_Clipart');
fs.mkdirSync(out, { recursive: true });
const data = (p) => `data:${p.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg'};base64,${fs.readFileSync(p).toString('base64')}`;
const img = (p, style) => `<img src="${data(p)}" style="${style}"/>`;
const page = (content, bg = '#f5ead7') => `<div style="width:1080px;height:1350px;position:relative;overflow:hidden;background:${bg}">${content}</div>`;
const slides = [
  {
    name: '01-intro-01.png',
    html: page(img(path.join(photos, 'Aisyah-22.21.53.jpeg'), 'position:absolute;width:100%;height:100%;object-fit:cover;object-position:center 45%'), '#d7d0c4')
  },
  {
    name: '01-intro-02.png',
    html: page(img(path.join(bundle, 'S53_lebaran_savory_feast_dishes_set_vector.png'), 'position:absolute;inset:75px 0;width:100%;height:calc(100% - 150px);object-fit:cover;object-position:center'), '#f4e9d7')
  },
  {
    name: '02-detail-01.png',
    html: page(img(path.join(bundle, 'S17_eid_ketupat_lebaran_festive_elements_set_vector.png'), 'position:absolute;inset:75px 0;width:100%;height:calc(100% - 150px);object-fit:cover;object-position:center'), '#f4e9d7')
  },
  {
    name: '02-detail-02.png',
    html: page(img(path.join(bundle, 'S41_lebaran_hampers_cookies_thr_elements_set_vector.png'), 'position:absolute;inset:75px 0;width:100%;height:calc(100% - 150px);object-fit:cover;object-position:center'), '#f4e9d7')
  },
  {
    name: '03-personal.png',
    html: page(img(path.join(photos, 'Aisyah-22.21.51.jpeg'), 'position:absolute;width:100%;height:100%;object-fit:cover;object-position:center 35%'), '#d7d0c4')
  },
];

const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
try {
  const p = await browser.newPage();
  await p.setViewport({ width: 1080, height: 1350, deviceScaleFactor: 1 });
  for (const slide of slides) {
    await p.setContent(`<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0">${slide.html}</body></html>`, { waitUntil: 'load' });
    await p.screenshot({ path: path.join(out, slide.name), type: 'png' });
  }
} finally { await browser.close(); }
