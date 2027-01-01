import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1440, deviceScaleFactor: 1 });
const out = '06_branding/12_social-kit/simulation-posts';
const exports = [
  ['Kawah', '03-kawah-illustration'],
  ['Mudik', '04-mudik-illustration'],
  ['Cafe', '06-cafe-illustration'],
  ['Jaket', '08-jaket-illustration'],
  ['Perahu', '10-perahu-illustration'],
  ['Sarapan', '12-sarapan-illustration'],
];

for (const [name, filename] of exports) {
  const svg = fs.readFileSync(`06_branding/09_pairs/${name}.svg`);
  await page.setContent(`<img style="width:1080px;height:1440px;display:block" src="data:image/svg+xml;base64,${svg.toString('base64')}">`);
  await page.waitForFunction(() => document.querySelector('img')?.naturalWidth > 0);
  await page.screenshot({ path: path.join(out, `${filename}.png`) });
}

await browser.close();
