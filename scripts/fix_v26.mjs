import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import ffmpegPath from 'ffmpeg-static';

const WIDTH = 3840;
const HEIGHT = 2160;
const FPS = 30;
const TOTAL_FRAMES = 300;
const OUT_DIR = path.resolve('02_production/batch_08');

const CHROME_PATH = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

// Pure Canvas 2D Cinematic 3D Christmas Snowfall + Rich Optical Gold & Ruby Bokeh (Zero GLSL hash glitches!)
const HTML_V26 = `<!DOCTYPE html>
<html>
<head>
<style>
  html, body { margin: 0; padding: 0; overflow: hidden; background: #04140e; }
  canvas { display: block; width: ${WIDTH}px; height: ${HEIGHT}px; }
</style>
</head>
<body>
<canvas id="c" width="${WIDTH}" height="${HEIGHT}"></canvas>
<script>
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = ${WIDTH};
const H = ${HEIGHT};
const TAU = Math.PI * 2;

// Golden-ratio quasirandom sequence -> 100% evenly distributed, zero clustering!
const PHI1 = 0.61803398875;
const PHI2 = 0.32471795724;

const bokeh = [];
for (let i = 0; i < 48; i++) {
  const x = ((i + 1) * PHI1) % 1;
  const y = ((i + 1) * PHI2 + 0.13) % 1;
  const depth = (i * 0.371) % 1;
  const pick = (i * 0.293) % 1;
  bokeh.push({
    x, y, depth,
    r: 32 + Math.pow(depth, 1.7) * 145,
    phase: (i * 1.17) % TAU,
    kind: pick < 0.56 ? 'gold' : (pick < 0.80 ? 'ruby' : 'champ')
  });
}

const snow = [];
for (let i = 0; i < 140; i++) {
  const x = ((i + 7) * 0.7548776662) % 1;
  const y = ((i + 7) * 0.5698402909) % 1;
  const depth = (i * 0.417) % 1;
  snow.push({
    x, y, depth,
    r: 3.5 + Math.pow(depth, 1.8) * 16,
    speed: 1 + Math.floor(depth * 2.5), // integer speed -> 100% seamless loop!
    phase: (i * 0.93) % TAU,
    sway: 24 + depth * 55
  });
}

window.renderFrame = function(t) {
  const a = t * TAU;

  // 1. Rich deep pine-emerald Christmas night backdrop
  const bg = ctx.createRadialGradient(W * 0.52, H * 0.48, 120, W * 0.5, H * 0.5, W * 0.78);
  bg.addColorStop(0.0, '#0d3b29');
  bg.addColorStop(0.5, '#062016');
  bg.addColorStop(1.0, '#020c08');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // 2. Soft warm golden holiday atmosphere glow at bottom & top-right
  const botG = ctx.createRadialGradient(W * 0.5, H * 1.05, 80, W * 0.5, H * 1.05, W * 0.65);
  botG.addColorStop(0.0, 'rgba(245, 185, 65, 0.24)');
  botG.addColorStop(0.5, 'rgba(180, 110, 25, 0.08)');
  botG.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = botG;
  ctx.fillRect(0, 0, W, H);

  const topG = ctx.createRadialGradient(W * 0.82, H * 0.06, 40, W * 0.82, H * 0.06, W * 0.48);
  topG.addColorStop(0.0, 'rgba(255, 224, 130, 0.20)');
  topG.addColorStop(0.6, 'rgba(220, 150, 45, 0.06)');
  topG.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = topG;
  ctx.fillRect(0, 0, W, H);

  // 3. Multi-depth optical Christmas lights bokeh (gold, ruby red, champagne)
  for (const b of bokeh) {
    const bx = ((b.x + 0.025 * Math.sin(a + b.phase)) % 1 + 1) % 1 * W;
    const by = ((b.y + 0.018 * Math.cos(a + b.phase)) % 1 + 1) % 1 * H;
    const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(a * 2.0 + b.phase));
    const baseAlpha = (0.14 + 0.20 * (1 - b.depth * 0.45)) * tw;

    const g = ctx.createRadialGradient(bx, by, b.r * 0.1, bx, by, b.r);
    if (b.kind === 'gold') {
      g.addColorStop(0.0, 'rgba(255, 225, 120, ' + (baseAlpha * 0.85).toFixed(3) + ')');
      g.addColorStop(0.72, 'rgba(245, 180, 50, ' + (baseAlpha * 0.95).toFixed(3) + ')');
      g.addColorStop(0.88, 'rgba(255, 238, 175, ' + (baseAlpha * 1.15).toFixed(3) + ')');
      g.addColorStop(1.0, 'rgba(245, 180, 50, 0)');
    } else if (b.kind === 'ruby') {
      g.addColorStop(0.0, 'rgba(255, 110, 120, ' + (baseAlpha * 0.75).toFixed(3) + ')');
      g.addColorStop(0.75, 'rgba(225, 45, 65, ' + (baseAlpha * 0.95).toFixed(3) + ')');
      g.addColorStop(0.88, 'rgba(255, 165, 175, ' + (baseAlpha * 1.05).toFixed(3) + ')');
      g.addColorStop(1.0, 'rgba(225, 45, 65, 0)');
    } else {
      g.addColorStop(0.0, 'rgba(255, 250, 230, ' + (baseAlpha * 0.75).toFixed(3) + ')');
      g.addColorStop(0.80, 'rgba(255, 240, 200, ' + (baseAlpha * 0.85).toFixed(3) + ')');
      g.addColorStop(1.0, 'rgba(255, 240, 200, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, b.r, 0, TAU);
    ctx.fill();
  }

  // 4. Clean multi-depth 3D falling snow particles (100% seamless wrap!)
  for (const s of snow) {
    const sx = ((s.x * W + Math.sin(a + s.phase) * s.sway) % W + W) % W;
    const sy = (((s.y + t * 0.333333 * s.speed) % 1) + 1) % 1 * H;
    const alpha = 0.35 + 0.55 * (1 - s.depth * 0.35);
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, s.r);
    g.addColorStop(0.0, 'rgba(255, 255, 255, ' + alpha.toFixed(3) + ')');
    g.addColorStop(0.45, 'rgba(225, 242, 255, ' + (alpha * 0.55).toFixed(3) + ')');
    g.addColorStop(1.0, 'rgba(225, 242, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, TAU);
    ctx.fill();
  }

  ctx.restore();
};
</script>
</body>
</html>`;

async function main() {
  const outPath = path.join(OUT_DIR, 'V26_cinematic_3d_christmas_snowfall_bokeh_4k.mp4');
  const previewPath = path.join(OUT_DIR, 'preview_V26.png');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    pipe: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', `--window-size=${WIDTH},${HEIGHT}`],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
    await page.setContent(HTML_V26, { waitUntil: 'load' });

    const ff = spawn(ffmpegPath, [
      '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
      '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
      outPath,
    ], { stdio: ['pipe', 'ignore', 'pipe'] });

    let ffErr = '';
    ff.stderr.on('data', (d) => { ffErr += d.toString(); });
    ff.stdin.on('error', (err) => { console.error('FFmpeg stdin error:', err.message); process.exit(1); });

    const startTime = Date.now();
    for (let f = 0; f < TOTAL_FRAMES; f++) {
      const t = f / TOTAL_FRAMES;
      await page.evaluate((tv) => window.renderFrame(tv), t);
      const buf = await page.screenshot({ type: 'jpeg', quality: 98 });
      if (f === 150) fs.writeFileSync(previewPath, await page.screenshot({ type: 'png' }));
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if ((f + 1) % 60 === 0 || f === TOTAL_FRAMES - 1) {
        console.log(`  [V26 fix] Frame ${f + 1}/${TOTAL_FRAMES} (${((Date.now() - startTime) / 1000).toFixed(1)}s)`);
      }
    }
    ff.stdin.end();
    const code = await new Promise((r) => ff.on('close', r));
    await page.close();
    if (code !== 0) throw new Error('FFmpeg failed: ' + ffErr.slice(-600));
    console.log(`DONE V26: ${(fs.statSync(outPath).size / (1024 * 1024)).toFixed(2)} MB`);
  } finally {
    await browser.close();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
