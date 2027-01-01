import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer-core';

const ROOT = process.cwd();
const OUT = 'C:\\Users\\Lenovo\\.gemini\\antigravity-cli\\brain\\136824e2-636a-421e-85f3-0d373d5c6087\\scratch';
const VEC_DIR = path.join(ROOT, '02_production', 'vectors');

const files = [];
for (let b = 25; b <= 35; b++) {
  const dir = path.join(VEC_DIR, `vector_batch_${b}`);
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.svg')).sort()) {
    const id = f.split('_')[0];
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    files.push({ id, b, f, uri: 'data:image/svg+xml;base64,' + Buffer.from(raw, 'utf8').toString('base64') });
  }
}

const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: 'new', pipe: true, args: ['--no-sandbox']
});
const page = await browser.newPage();
await page.setViewport({ width: 2400, height: 1800, deviceScaleFactor: 1 });

const chunkSize = 14;
for (let i = 0; i < files.length; i += chunkSize) {
  const chunk = files.slice(i, i + chunkSize);
  const idx = Math.floor(i / chunkSize) + 1;
  const html = `<!DOCTYPE html><html><head><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { width: 2400px; height: 1800px; background: #F0EAE0; padding: 20px; font-family: Arial, sans-serif; }
    .grid { width: 100%; height: 100%; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(4, 1fr); gap: 14px; }
    .c { background: #fff; border: 1px solid #d5cab8; position: relative; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .c img { width: 96%; height: 96%; object-fit: contain; }
    .lbl { position: absolute; top: 6px; left: 8px; font-size: 16px; font-weight: 700; color: #2B1429; background: rgba(255,255,255,0.88); padding: 2px 6px; }
  </style></head><body><div class="grid">${chunk.map(x => `<div class="c"><img src="${x.uri}"/><span class="lbl">${x.id}</span></div>`).join('')}</div></body></html>`;
  await page.setContent(html, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(OUT, `qc_sheet_${idx}.png`) });
  console.log(`Rendered qc_sheet_${idx}.png (${chunk[0].id}-${chunk[chunk.length-1].id})`);
}
await browser.close();
