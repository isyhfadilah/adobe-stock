import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import ffmpegPath from 'ffmpeg-static';

const WIDTH = 3840;
const HEIGHT = 2160;
const FPS = 30;
const DURATION_SEC = 10;
const TOTAL_FRAMES = FPS * DURATION_SEC;

const OUT_DIR = path.resolve('02_production/batch_03');
fs.mkdirSync(OUT_DIR, { recursive: true });

const CHROME_PATH = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

if (!CHROME_PATH) throw new Error('Chrome or Edge executable not found.');

const VERT_SHADER = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

// V07: Midnight Royal Blue & Gold Islamic Geometric Mandala + Starlight Bokeh (Canvas 2D 4K)
function getRoyalBlueMandalaHtml() {
  return `<!DOCTYPE html>
<html>
<head>
<style>
  html, body { margin: 0; padding: 0; overflow: hidden; background: #03091f; }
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

const stars = [];
for (let i = 0; i < 110; i++) {
  const s1 = Math.sin(i * 127.1 + 3.1) * 43758.5453;
  const s2 = Math.sin(i * 269.5 + 1.7) * 28461.1234;
  const s3 = Math.sin(i * 419.2 + 5.3) * 19283.7654;
  stars.push({
    x: s1 - Math.floor(s1),
    y: s2 - Math.floor(s2),
    r: 2.5 + (s3 - Math.floor(s3)) * 10,
    speed: 1 + (i % 2),
    phase: (i * 0.91) % TAU,
    sway: 15 + (i % 4) * 10
  });
}

function drawPolygonStar(cx, cy, points, rOuter, rInner, rot, stroke, lw) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.beginPath();
  for (let i = 0; i <= points * 2; i++) {
    const r = (i % 2 === 0) ? rOuter : rInner;
    const ang = (i * Math.PI) / points;
    const x = Math.cos(ang) * r;
    const y = Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawMandala(cx, cy, baseR, rot, alpha) {
  ctx.save();
  ctx.translate(cx, cy);

  // Soft warm gold glow behind mandala
  const aura = ctx.createRadialGradient(0, 0, baseR * 0.08, 0, 0, baseR * 1.15);
  aura.addColorStop(0.0, 'rgba(245, 200, 95, ' + (alpha * 0.24).toFixed(3) + ')');
  aura.addColorStop(0.55, 'rgba(210, 155, 55, ' + (alpha * 0.08).toFixed(3) + ')');
  aura.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, baseR * 1.15, 0, TAU);
  ctx.fill();

  const g1 = 'rgba(250, 218, 128, ' + (alpha * 0.65).toFixed(3) + ')';
  const g2 = 'rgba(225, 178, 78, '  + (alpha * 0.42).toFixed(3) + ')';
  const g3 = 'rgba(255, 236, 170, ' + (alpha * 0.30).toFixed(3) + ')';

  // Outer ornate concentric rings
  ctx.strokeStyle = g2;
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(0, 0, baseR, 0, TAU); ctx.stroke();
  ctx.lineWidth = 2.0;
  ctx.beginPath(); ctx.arc(0, 0, baseR * 0.94, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, baseR * 0.68, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, baseR * 0.42, 0, TAU); ctx.stroke();

  // Counter-rotating 12-point Islamic rosettes
  drawPolygonStar(0, 0, 12, baseR * 0.94, baseR * 0.72, rot, g1, 3.2);
  drawPolygonStar(0, 0, 12, baseR * 0.94, baseR * 0.72, rot + Math.PI / 12, g2, 2.4);
  drawPolygonStar(0, 0, 12, baseR * 0.68, baseR * 0.44, -rot * 1.5, g1, 2.8);
  drawPolygonStar(0, 0, 12, baseR * 0.42, baseR * 0.22, rot * 2.0, g3, 2.5);

  // Delicate radial petal arcs (12-fold symmetry)
  ctx.save();
  ctx.rotate(rot);
  ctx.strokeStyle = g3;
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 12; i++) {
    ctx.rotate(TAU / 12);
    ctx.beginPath();
    ctx.arc(baseR * 0.56, 0, baseR * 0.22, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

window.renderFrame = function(t) {
  const a = t * TAU;

  // 1. Deep sapphire / midnight royal blue broadcast gradient
  const bg = ctx.createRadialGradient(
    W * (0.5 + 0.04 * Math.sin(a)), H * (0.48 + 0.03 * Math.cos(a)), 100,
    W * 0.5, H * 0.5, W * 0.72
  );
  bg.addColorStop(0.0, '#102d6e');
  bg.addColorStop(0.48, '#071842');
  bg.addColorStop(1.0, '#02081c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Two symmetrical majestic golden mandalas framing left & right edges (huge clean center copy space!)
  // Use TAU / 12 rotation per loop -> exact 12-fold symmetry -> 100% seamless loop!
  const symRot = t * (TAU / 12);
  drawMandala(W * 0.06, H * 0.50, 860, symRot, 0.85);
  drawMandala(W * 0.94, H * 0.50, 860, -symRot, 0.85);

  // Subtle ambient center mandala watermark for depth
  drawMandala(W * 0.50, H * 0.50, 620, symRot * 0.5, 0.14);

  // 3. Thin luxury gold top & bottom broadcast frame bars
  const gradLine = ctx.createLinearGradient(0, 0, W, 0);
  gradLine.addColorStop(0.0, 'rgba(245, 200, 95, 0.05)');
  gradLine.addColorStop(0.25, 'rgba(250, 218, 128, 0.55)');
  gradLine.addColorStop(0.5, 'rgba(255, 240, 185, 0.75)');
  gradLine.addColorStop(0.75, 'rgba(250, 218, 128, 0.55)');
  gradLine.addColorStop(1.0, 'rgba(245, 200, 95, 0.05)');
  ctx.strokeStyle = gradLine;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W * 0.14, 110); ctx.lineTo(W * 0.86, 110);
  ctx.moveTo(W * 0.14, H - 110); ctx.lineTo(W * 0.86, H - 110);
  ctx.stroke();

  // 4. Shimmering rising golden starlight bokeh
  for (const s of stars) {
    const sx = ((s.x * W + Math.sin(a + s.phase) * s.sway) % W + W) % W;
    const sy = (((s.y - t * 0.16 * s.speed) % 1) + 1) % 1 * H;
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(a * 2.0 + s.phase));
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, s.r * 2.6);
    g.addColorStop(0.0, 'rgba(255, 244, 195, ' + (0.70 * tw).toFixed(3) + ')');
    g.addColorStop(0.4, 'rgba(235, 185, 75, ' + (0.28 * tw).toFixed(3) + ')');
    g.addColorStop(1.0, 'rgba(235, 185, 75, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, s.r * 2.6, 0, TAU);
    ctx.fill();
  }
};
</script>
</body>
</html>`;
}

// V08: Warm Cream Pearl & Champagne Gold Minimalist Islamic Arch Glow (Canvas 2D 4K)
function getCreamArchHtml() {
  return `<!DOCTYPE html>
<html>
<head>
<style>
  html, body { margin: 0; padding: 0; overflow: hidden; background: #fbf7f0; }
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

const motes = [];
for (let i = 0; i < 75; i++) {
  const s1 = Math.sin(i * 91.3 + 2.2) * 43758.5453;
  const s2 = Math.sin(i * 173.7 + 4.1) * 28461.1234;
  const s3 = Math.sin(i * 317.9 + 1.5) * 19283.7654;
  motes.push({
    x: s1 - Math.floor(s1),
    y: s2 - Math.floor(s2),
    r: 3 + (s3 - Math.floor(s3)) * 12,
    speed: 1 + (i % 2),
    phase: (i * 1.23) % TAU
  });
}

function traceIslamicArch(cx, bottomY, halfW, straightH, archH) {
  const topY = bottomY - straightH - archH;
  const springY = bottomY - straightH;
  ctx.beginPath();
  ctx.moveTo(cx - halfW, bottomY);
  ctx.lineTo(cx - halfW, springY);
  // Pointed ogee / Islamic arch left curve
  ctx.bezierCurveTo(
    cx - halfW, springY - archH * 0.55,
    cx - halfW * 0.38, topY + archH * 0.20,
    cx, topY
  );
  // Pointed ogee / Islamic arch right curve
  ctx.bezierCurveTo(
    cx + halfW * 0.38, topY + archH * 0.20,
    cx + halfW, springY - archH * 0.55,
    cx + halfW, springY
  );
  ctx.lineTo(cx + halfW, bottomY);
}

window.renderFrame = function(t) {
  const a = t * TAU;

  // 1. Editorial luxury cream / pearl ivory animated silk gradient
  const bg = ctx.createRadialGradient(
    W * (0.5 + 0.08 * Math.cos(a)), H * (0.45 + 0.06 * Math.sin(a)), 150,
    W * 0.5, H * 0.5, W * 0.72
  );
  bg.addColorStop(0.0, '#fffdf9');
  bg.addColorStop(0.55, '#f7efe2');
  bg.addColorStop(1.0, '#eadbc6');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Soft luminous champagne light waves drifting subtly in background
  for (let i = 0; i < 3; i++) {
    const fi = i;
    const gx = W * (0.25 + fi * 0.25 + 0.08 * Math.sin(a + fi * 2.1));
    const gy = H * (0.35 + 0.15 * Math.cos(a + fi * 1.7));
    const g = ctx.createRadialGradient(gx, gy, 50, gx, gy, W * 0.42);
    g.addColorStop(0, 'rgba(255, 245, 220, 0.55)');
    g.addColorStop(0.6, 'rgba(232, 200, 145, 0.14)');
    g.addColorStop(1, 'rgba(232, 200, 145, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // 3. Subtle geometric tile diamond grid in far background (ultra-refined low opacity)
  ctx.strokeStyle = 'rgba(188, 148, 82, 0.065)';
  ctx.lineWidth = 2;
  const step = 180;
  const shiftX = (t * step) % step;
  ctx.beginPath();
  for (let x = -H; x < W + H; x += step) {
    ctx.moveTo(x + shiftX, 0); ctx.lineTo(x + shiftX + H, H);
    ctx.moveTo(x - shiftX + H, 0); ctx.lineTo(x - shiftX, H);
  }
  ctx.stroke();

  // 4. Shimmering metallic champagne-gold gradient (moves seamlessly across the arches!)
  const sheenOffset = Math.sin(a) * W * 0.35;
  const goldGrad = ctx.createLinearGradient(W * 0.15 + sheenOffset, 0, W * 0.85 + sheenOffset, H);
  goldGrad.addColorStop(0.0, '#b98939');
  goldGrad.addColorStop(0.28, '#e8c474');
  goldGrad.addColorStop(0.50, '#fff4cf');
  goldGrad.addColorStop(0.72, '#d8ab52');
  goldGrad.addColorStop(1.0, '#a67628');

  // Side subtle architectural arches (left & right depth)
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 4;
  traceIslamicArch(W * 0.14, H + 40, 440, 1080, 620); ctx.stroke();
  traceIslamicArch(W * 0.86, H + 40, 440, 1080, 620); ctx.stroke();
  ctx.restore();

  // Main centered luxury double Islamic arch frame (leaves huge clean bright copy space inside!)
  // Soft inner ivory glow inside arch
  ctx.save();
  traceIslamicArch(W * 0.5, H + 20, 920, 1180, 760);
  const innerGlow = ctx.createRadialGradient(W * 0.5, H * 0.52, 100, W * 0.5, H * 0.52, 1050);
  innerGlow.addColorStop(0, 'rgba(255, 254, 250, 0.72)');
  innerGlow.addColorStop(1, 'rgba(255, 250, 240, 0.08)');
  ctx.fillStyle = innerGlow;
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 7;
  traceIslamicArch(W * 0.5, H + 20, 920, 1180, 760);
  ctx.stroke();

  ctx.lineWidth = 3;
  traceIslamicArch(W * 0.5, H + 20, 882, 1165, 725);
  ctx.stroke();

  // Small shimmering 4-point star accent at arch apex
  const apexY = (H + 20) - 1180 - 760;
  const starPulse = 0.75 + 0.25 * Math.sin(a * 2.0);
  ctx.save();
  ctx.translate(W * 0.5, apexY);
  const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, 75 * starPulse);
  sg.addColorStop(0, 'rgba(255, 248, 220, 0.95)');
  sg.addColorStop(0.35, 'rgba(232, 190, 100, 0.45)');
  sg.addColorStop(1, 'rgba(232, 190, 100, 0)');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(0, 0, 75 * starPulse, 0, TAU); ctx.fill();
  ctx.restore();

  // 5. Delicate floating champagne gold dust motes
  for (const m of motes) {
    const mx = ((m.x * W + Math.sin(a + m.phase) * 28) % W + W) % W;
    const my = (((m.y - t * 0.14 * m.speed) % 1) + 1) % 1 * H;
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(a * 2.0 + m.phase));
    const mg = ctx.createRadialGradient(mx, my, 0, mx, my, m.r * 2.4);
    mg.addColorStop(0, 'rgba(218, 172, 82, ' + (0.55 * tw).toFixed(3) + ')');
    mg.addColorStop(0.5, 'rgba(235, 200, 120, ' + (0.22 * tw).toFixed(3) + ')');
    mg.addColorStop(1, 'rgba(235, 200, 120, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(mx, my, m.r * 2.4, 0, TAU); ctx.fill();
  }
};
</script>
</body>
</html>`;
}

// V09: Abstract Golden Light Rays (Volumetric God Rays) & Warm Bokeh Dust (WebGL2 4K — Dual-Use Ramadan + Evergreen)
const FRAG_GOLDEN_RAYS = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;
uniform float u_t;
uniform vec2 u_res;

const float TAU = 6.28318530718;

float hash(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.5);
  return fract(p.x * p.y);
}

void main() {
  vec2 uv = v_uv;
  vec2 aspect = vec2(u_res.x / u_res.y, 1.0);
  float a = u_t * TAU;

  // 1. Deep warm espresso-amber cinema backdrop
  vec3 colDark  = vec3(0.055, 0.030, 0.014);
  vec3 colAmber = vec3(0.32, 0.18, 0.055);
  vec3 colGold  = vec3(0.95, 0.74, 0.30);
  vec3 colGlow  = vec3(1.00, 0.94, 0.74);

  // Light source anchored softly near top-center-left
  vec2 src = vec2(0.36 + 0.05 * sin(a), 1.12);
  vec2 dSrc = (uv - src) * aspect;
  float dist = length(dSrc);
  float ang = atan(dSrc.y, dSrc.x);

  vec3 col = mix(colAmber, colDark, smoothstep(0.15, 1.25, dist));

  // 2. Smooth volumetric golden god rays sweeping gently (100% seamless via periodic trig)
  float ray1 = sin(ang * 11.0 + a) * 0.5 + 0.5;
  float ray2 = sin(ang * 19.0 - a + 1.4) * 0.5 + 0.5;
  float ray3 = cos(ang * 7.0 + a * 2.0) * 0.5 + 0.5;
  float rays = pow(ray1 * 0.5 + ray2 * 0.35 + ray3 * 0.15, 2.2);

  float falloff = exp(-1.15 * dist);
  float rayIntensity = rays * falloff * 0.85;
  col += mix(colGold, colGlow, 0.45) * rayIntensity;

  // Warm atmospheric light leak bloom from top-left
  float bloom = exp(-2.2 * dist);
  col += colGlow * bloom * 0.48;

  // Subtle warm secondary golden mist at bottom-right for balanced depth
  float mist = exp(-2.8 * length((uv - vec2(0.78, 0.15 + 0.04 * cos(a))) * aspect));
  col += colGold * mist * 0.16;

  // 3. Multi-depth cinema golden bokeh circles drifting upward seamlessly
  for (int i = 0; i < 42; i++) {
    float fi = float(i);
    float rx = fract(sin(fi * 91.7 + 1.1) * 43758.5453);
    float ry = fract(sin(fi * 47.3 + 2.3) * 28461.1234);
    float depth = fract(sin(fi * 73.1) * 19283.7654); // 0 = far/small, 1 = near/large bokeh
    float spd = floor(1.0 + depth * 2.0); // integer speed -> seamless loop
    vec2 pos = vec2(
      fract(rx + 0.045 * sin(a + fi * 1.7)),
      fract(ry + u_t * 0.18 * spd)
    );
    vec2 d = (uv - pos) * aspect;
    float r = 0.005 + 0.042 * pow(depth, 2.0);
    float len = length(d);
    // Realistic soft-ring optical bokeh
    float disc = smoothstep(r, r * 0.55, len);
    float ring = smoothstep(r * 0.22, 0.0, abs(len - r * 0.78)) * 0.35;
    float tw = 0.45 + 0.55 * sin(a * 2.0 + fi * 2.9);
    float alpha = (0.14 + 0.32 * (1.0 - depth * 0.55)) * tw;
    col += mix(colGold, colGlow, 0.55) * (disc + ring) * alpha;
  }

  // Gentle cinema vignette
  vec2 c = (uv - 0.5) * aspect;
  col *= clamp(1.0 - 0.26 * dot(c, c), 0.65, 1.0);

  // Dithering for smooth 8-bit H.264 gradients
  float dither = (hash(gl_FragCoord.xy + fract(u_t * 100.0)) - 0.5) / 255.0;
  col = clamp(col + dither, 0.0, 1.0);
  outColor = vec4(col, 1.0);
}`;

function getWebGLHtml(fragShader) {
  return `<!DOCTYPE html>
<html>
<head>
<style>
  html, body { margin: 0; padding: 0; overflow: hidden; background: #000; }
  canvas { display: block; width: ${WIDTH}px; height: ${HEIGHT}px; }
</style>
</head>
<body>
<canvas id="c" width="${WIDTH}" height="${HEIGHT}"></canvas>
<script>
const canvas = document.getElementById('c');
const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: true });
if (!gl) throw new Error('WebGL2 not available');

function compile(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}

const prog = gl.createProgram();
gl.attachShader(prog, compile(gl.VERTEX_SHADER, ${JSON.stringify(VERT_SHADER)}));
gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, ${JSON.stringify(fragShader)}));
gl.linkProgram(prog);
if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
gl.useProgram(prog);

const buf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, buf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
const loc = gl.getAttribLocation(prog, 'a_pos');
gl.enableVertexAttribArray(loc);
gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

const uT = gl.getUniformLocation(prog, 'u_t');
const uRes = gl.getUniformLocation(prog, 'u_res');
gl.viewport(0, 0, ${WIDTH}, ${HEIGHT});
gl.uniform2f(uRes, ${WIDTH}, ${HEIGHT});

window.renderFrame = function(t) {
  gl.uniform1f(uT, t);
  gl.drawArrays(gl.TRIANGLES, 0, 6);
  gl.finish();
};
</script>
</body>
</html>`;
}

const SCENES = [
  {
    id: 'V07',
    filename: 'V07_ramadan_royal_blue_gold_mandala_4k.mp4',
    html: getRoyalBlueMandalaHtml(),
  },
  {
    id: 'V08',
    filename: 'V08_eid_cream_pearl_gold_arch_4k.mp4',
    html: getCreamArchHtml(),
  },
  {
    id: 'V09',
    filename: 'V09_golden_light_rays_bokeh_loop_4k.mp4',
    html: getWebGLHtml(FRAG_GOLDEN_RAYS),
  },
];

async function renderScene(browser, scene) {
  const outPath = path.join(OUT_DIR, scene.filename);
  const previewPath = path.join(OUT_DIR, `preview_${scene.id}.png`);
  console.log(`\n=== Rendering ${scene.filename} (${WIDTH}x${HEIGHT} @ ${FPS}fps, ${DURATION_SEC}s) ===`);

  const page = await browser.newPage();
  await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
  await page.setContent(scene.html, { waitUntil: 'load' });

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
    const t = f / TOTAL_FRAMES;
    await page.evaluate((timeVal) => window.renderFrame(timeVal), t);
    const buf = await page.screenshot({ type: 'jpeg', quality: 98 });

    if (f === Math.floor(TOTAL_FRAMES / 2)) {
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
    throw new Error(`FFmpeg failed for ${scene.filename} (code ${exitCode}):\n${ffErr.slice(-800)}`);
  }

  const stat = fs.statSync(outPath);
  console.log(`  DONE: ${outPath} (${(stat.size / (1024 * 1024)).toFixed(2)} MB)`);
}

async function main() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    pipe: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      `--window-size=${WIDTH},${HEIGHT}`,
    ],
  });

  try {
    for (const scene of SCENES) {
      await renderScene(browser, scene);
    }
  } finally {
    await browser.close();
  }
  console.log('\nAll 3 Batch 03 4K videos rendered successfully!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
