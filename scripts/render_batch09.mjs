import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import ffmpegPath from 'ffmpeg-static';

const FPS = 30;
const TOTAL_FRAMES = 300; // 10.00s

const OUT_DIR = path.resolve('02_production/batch_09');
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
  {
    id: 'V30',
    jsonFile: 'V30_esg_green_energy_dashboard_vertical.json',
    mp4File: 'V30_esg_green_energy_dashboard_lottie_vertical_4k.mp4',
    vpWidth: 1080,
    vpHeight: 1920,
    prevFrame: 150,
  },
  {
    id: 'V32',
    jsonFile: 'V32_mindfulness_breathing_zen_vertical.json',
    mp4File: 'V32_mindfulness_breathing_zen_lottie_vertical_4k.mp4',
    vpWidth: 1080,
    vpHeight: 1920,
    prevFrame: 140,
  },
  {
    id: 'V33',
    jsonFile: 'V33_cybersecurity_shield_radar.json',
    mp4File: 'V33_cybersecurity_shield_radar_lottie_4k.mp4',
    vpWidth: 1920,
    vpHeight: 1080,
    prevFrame: 130,
  },
  {
    id: 'V34',
    jsonFile: 'V34_minimalist_10sec_countdown_timer.json',
    mp4File: 'V34_minimalist_10sec_countdown_timer_lottie_4k.mp4',
    vpWidth: 1920,
    vpHeight: 1080,
    prevFrame: 165,
  },
];

const targetIds = process.argv.slice(2).map((s) => s.toUpperCase());
const activeScenes = targetIds.length > 0
  ? SCENES.filter((s) => targetIds.includes(s.id))
  : SCENES;

if (activeScenes.length === 0) {
  throw new Error(`No matching scenes found for args: ${targetIds.join(', ')}`);
}

function buildLottieHtml(animationDataStr, w, h) {
  return `<!DOCTYPE html>
<html>
<head>
<style>
  html, body { margin: 0; padding: 0; overflow: hidden; background: #000; width: ${w}px; height: ${h}px; }
  #lottie { width: ${w}px; height: ${h}px; }
  #lottie svg { width: ${w}px !important; height: ${h}px !important; display: block; }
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
  const outW = scene.vpWidth * 2;
  const outH = scene.vpHeight * 2;

  console.log(`\n=== Rendering Lottie ${scene.mp4File} (${outW}x${outH} @ ${FPS}fps, 10s) ===`);

  const page = await browser.newPage();
  await page.setViewport({ width: scene.vpWidth, height: scene.vpHeight, deviceScaleFactor: 2 });
  await page.setContent(buildLottieHtml(animDataStr, scene.vpWidth, scene.vpHeight), { waitUntil: 'load' });

  const ff = spawn(ffmpegPath, [
    '-y',
    '-f', 'image2pipe',
    '-c:v', 'mjpeg',
    '-framerate', String(FPS),
    '-i', '-',
    '-an',
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-b:v', '35M',
    '-minrate', '35M',
    '-maxrate', '35M',
    '-bufsize', '35M',
    '-x264-params', 'nal-hrd=cbr:force-cfr=1',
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
  const first = activeScenes[0];
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    pipe: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', `--window-size=${first.vpWidth},${first.vpHeight}`],
  });

  try {
    for (const scene of activeScenes) {
      await renderScene(browser, scene);
    }
  } finally {
    await browser.close();
  }
  console.log('\nBatch 09 Lottie 4K render complete!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
