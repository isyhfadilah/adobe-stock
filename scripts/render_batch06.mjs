import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import ffmpegPath from 'ffmpeg-static';

const WIDTH = 3840;
const HEIGHT = 2160;
const FPS = 30;
const TOTAL_FRAMES = 300; // 10.00s

const OUT_DIR = path.resolve('02_production/batch_06');
const JSON_DIR = path.join(OUT_DIR, 'lottie_json');
fs.mkdirSync(OUT_DIR, { recursive: true });

const LOTTIE_JS_PATH = path.resolve('node_modules/lottie-web/build/player/lottie.min.js');
if (!fs.existsSync(LOTTIE_JS_PATH)) throw new Error('lottie-web not found');
const LOTTIE_JS = fs.readFileSync(LOTTIE_JS_PATH, 'utf8');

const CHROME_PATH = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));
if (!CHROME_PATH) throw new Error('Chrome or Edge executable not found.');

const SCENES = [
  { id: 'V18', jsonFile: 'V18_christmas_snowflakes_gold_ornaments.json', mp4File: 'V18_christmas_snowflakes_gold_ornaments_lottie_4k.mp4', prevFrame: 120 },
  { id: 'V19', jsonFile: 'V19_new_year_fireworks_gold_confetti.json',   mp4File: 'V19_new_year_fireworks_gold_confetti_lottie_4k.mp4',   prevFrame: 80 },
  { id: 'V20', jsonFile: 'V20_ramadan_burgundy_gold_lanterns.json',      mp4File: 'V20_ramadan_burgundy_gold_lanterns_lottie_4k.mp4',      prevFrame: 120 },
  { id: 'V21', jsonFile: 'V21_eid_sage_green_ivory_geometric.json',      mp4File: 'V21_eid_sage_green_ivory_geometric_lottie_4k.mp4',      prevFrame: 120 },
  { id: 'V22', jsonFile: 'V22_lunar_new_year_vector_lanterns.json',      mp4File: 'V22_lunar_new_year_vector_lanterns_lottie_4k.mp4',      prevFrame: 120 },
];

function buildLottieHtml(animationDataStr) {
  return `<!DOCTYPE html>
<html>
<head>
<style>
  html, body { margin: 0; padding: 0; overflow: hidden; background: #000; width: 1920px; height: 1080px; }
  #lottie { width: 1920px; height: 1080px; }
  #lottie svg { width: 1920px !important; height: 1080px !important; display: block; }
</style>
</head>
<body>
<div id="lottie"></div>
<script>${LOTTIE_JS}</script>
<script>
const animData = ${animationDataStr};
window.anim = lottie.loadAnimation({
  container: document.getElementById('lottie'),
  renderer: 'svg',
  loop: true,
  autoplay: false,
  animationData: animData
});
window.renderFrame = function(frameIdx) {
  window.anim.goToAndStop(frameIdx, true);
};
</script>
</body>
</html>`;
}

async function renderScene(browser, scene) {
  const jsonPath = path.join(JSON_DIR, scene.jsonFile);
  const outPath = path.join(OUT_DIR, scene.mp4File);
  const previewPath = path.join(OUT_DIR, `preview_${scene.id}.png`);
  const animDataStr = fs.readFileSync(jsonPath, 'utf8');

  console.log(`\n=== Rendering Lottie ${scene.mp4File} (${WIDTH}x${HEIGHT} @ ${FPS}fps, 10s) ===`);

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 2 });
  await page.setContent(buildLottieHtml(animDataStr), { waitUntil: 'load' });

  const ff = spawn(ffmpegPath, [
    '-y',
    '-f', 'image2pipe',
    '-c:v', 'mjpeg',
    '-framerate', String(FPS),
    '-i', '-',
    '-an',
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '16',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    outPath,
  ], { stdio: ['pipe', 'ignore', 'pipe'] });

  let ffErr = '';
  ff.stderr.on('data', (d) => { ffErr += d.toString(); });
  ff.stdin.on('error', (err) => { console.error('FFmpeg stdin error:', err.message); process.exit(1); });

  const startTime = Date.now();
  for (let f = 0; f < TOTAL_FRAMES; f++) {
    await page.evaluate((idx) => window.renderFrame(idx), f);
    const buf = await page.screenshot({ type: 'jpeg', quality: 98 });

    if (f === scene.prevFrame) {
      const prevBuf = await page.screenshot({ type: 'png' });
      fs.writeFileSync(previewPath, prevBuf);
    }

    if (!ff.stdin.write(buf)) {
      await new Promise((resolve) => ff.stdin.once('drain', resolve));
    }

    if ((f + 1) % 60 === 0 || f === TOTAL_FRAMES - 1) {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      console.log(`  [${scene.id}] Frame ${f + 1}/${TOTAL_FRAMES} (${elapsed}s)`);
    }
  }

  ff.stdin.end();
  const exitCode = await new Promise((resolve) => ff.on('close', resolve));
  await page.close();

  if (exitCode !== 0) {
    throw new Error(`FFmpeg failed for ${scene.mp4File} (code ${exitCode}):\n${ffErr.slice(-800)}`);
  }

  const stat = fs.statSync(outPath);
  console.log(`  DONE: ${outPath} (${(stat.size / (1024 * 1024)).toFixed(2)} MB)`);
}

async function main() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    pipe: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1920,1080'],
  });

  try {
    for (const scene of SCENES) {
      await renderScene(browser, scene);
    }
  } finally {
    await browser.close();
  }
  console.log('\nAll 5 Batch 06 Seasonal Lottie 4K videos rendered successfully!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
