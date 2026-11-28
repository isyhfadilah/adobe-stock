import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import ffmpegPath from 'ffmpeg-static';

const WIDTH = 3840;
const HEIGHT = 2160;
const FPS = 30;
const DURATION_SEC = 10;
const TOTAL_FRAMES = FPS * DURATION_SEC; // 300 frames -> exact 10.00s

const OUT_DIR = path.resolve('02_production/batch_01');
fs.mkdirSync(OUT_DIR, { recursive: true });

const CHROME_PATH = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

if (!CHROME_PATH) {
  throw new Error('Chrome or Edge executable not found.');
}

// Common GLSL vertex shader
const VERT_SHADER = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

// Scene 1: Luxury Golden Champagne Liquid Silk Waves (Seamless Loop)
const FRAG_GOLD_SILK = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;
uniform float u_t; // 0.0 to 1.0 seamless loop
uniform vec2 u_res;

const float TAU = 6.28318530718;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// 3D periodic value noise for seamless time looping
float hash3(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float noise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
        mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
        mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}

float fbmLoop(vec2 p, float t) {
  float a = t * TAU;
  // Map circular time path in 2 extra dimensions -> 100% seamless loop
  vec2 tc = vec2(cos(a), sin(a)) * 0.55;
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 5; i++) {
    v += amp * noise3(vec3(p + tc * (1.0 + float(i) * 0.25), float(i) * 2.13 + sin(a) * 0.35));
    p = rot * p * 1.85;
    amp *= 0.5;
  }
  return v;
}

float silkHeight(vec2 uv, float t) {
  float a = t * TAU;
  vec2 p = uv * vec2(2.6, 1.8);
  // Domain warping for luxurious flowing silk folds
  float q1 = fbmLoop(p + vec2(0.0, 0.2 * sin(a)), t);
  float q2 = fbmLoop(p + vec2(2.4, 1.3) + 1.4 * q1, t);
  float wave = sin(p.x * 2.2 + p.y * 1.4 + q2 * 5.2 + a) * 0.5 + 0.5;
  float folds = fbmLoop(p * 1.2 + vec2(q1, q2) * 1.6, t);
  return mix(folds, wave, 0.45);
}

void main() {
  vec2 uv = v_uv;
  vec2 aspect = vec2(u_res.x / u_res.y, 1.0);
  vec2 p = (uv - 0.5) * aspect;

  // Compute height and analytical-like normal via finite differences
  float eps = 0.003;
  float h  = silkHeight(uv, u_t);
  float hx = silkHeight(uv + vec2(eps, 0.0), u_t);
  float hy = silkHeight(uv + vec2(0.0, eps), u_t);
  vec3 normal = normalize(vec3((h - hx) * 18.0, (h - hy) * 18.0, 1.0));

  // Studio 3-point luxury lighting
  float a = u_t * TAU;
  vec3 lightDir1 = normalize(vec3(0.45 + 0.15 * cos(a), 0.55 + 0.12 * sin(a), 0.72));
  vec3 lightDir2 = normalize(vec3(-0.6, -0.35, 0.55));
  vec3 viewDir = vec3(0.0, 0.0, 1.0);

  float diff1 = max(dot(normal, lightDir1), 0.0);
  float diff2 = max(dot(normal, lightDir2), 0.0);
  vec3 half1 = normalize(lightDir1 + viewDir);
  float spec1 = pow(max(dot(normal, half1), 0.0), 28.0);
  float specBroad = pow(max(dot(normal, half1), 0.0), 6.0);

  // Luxury palette: deep obsidian bronze -> rich burnished gold -> luminous champagne
  vec3 colDeep   = vec3(0.055, 0.032, 0.015);
  vec3 colBronze = vec3(0.36, 0.21, 0.07);
  vec3 colGold   = vec3(0.84, 0.62, 0.26);
  vec3 colChamp  = vec3(1.00, 0.93, 0.74);

  vec3 col = mix(colDeep, colBronze, smoothstep(0.15, 0.55, h));
  col = mix(col, colGold, smoothstep(0.42, 0.85, diff1 * 0.75 + h * 0.35));
  col += colGold * diff2 * 0.18;
  col += colGold * specBroad * 0.32;
  col += colChamp * spec1 * 0.85;

  // Subtle floating golden dust bokeh particles (looping seamlessly)
  for (int i = 0; i < 24; i++) {
    float fi = float(i);
    float rx = fract(sin(fi * 91.7) * 43758.5453);
    float ry = fract(sin(fi * 47.3) * 28461.1234);
    float speed = floor(1.0 + fract(fi * 0.37) * 2.0); // integer speed -> exact loop
    vec2 pos = vec2(
      fract(rx + 0.04 * sin(a + fi * 1.7)),
      fract(ry + u_t * 0.25 * speed)
    );
    vec2 d = (uv - pos) * aspect;
    float r = 0.004 + 0.012 * fract(fi * 0.61);
    float glow = smoothstep(r, r * 0.1, length(d));
    float twinkle = 0.55 + 0.45 * sin(a * 2.0 + fi * 3.1);
    col += colChamp * glow * twinkle * 0.22;
  }

  // Gentle studio vignette
  float vig = 1.0 - 0.38 * dot(p * 0.75, p * 0.75);
  col *= clamp(vig, 0.55, 1.0);

  // Subtle dithering to prevent 8-bit H.264 color banding
  float dither = (hash(gl_FragCoord.xy + fract(u_t * 100.0)) - 0.5) / 255.0;
  col = clamp(col + dither, 0.0, 1.0);
  outColor = vec4(col, 1.0);
}`;

// Scene 2: Soft Pastel Aurora Mesh Gradient & Frosted Glass Ribbons (Seamless Loop)
const FRAG_PASTEL_GLASS = `#version 300 es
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

  // 5 smooth orbiting pastel mesh control points (100% seamless)
  vec2 c1 = vec2(0.22 + 0.16 * cos(a),       0.72 + 0.14 * sin(a));
  vec2 c2 = vec2(0.78 + 0.15 * sin(a),       0.68 + 0.16 * cos(a));
  vec2 c3 = vec2(0.50 + 0.22 * cos(a + 2.1), 0.28 + 0.15 * sin(a + 2.1));
  vec2 c4 = vec2(0.18 + 0.14 * sin(a + 1.0), 0.22 + 0.12 * cos(a + 1.0));
  vec2 c5 = vec2(0.84 + 0.12 * cos(a + 4.0), 0.25 + 0.15 * sin(a + 4.0));

  float w1 = exp(-2.4 * dot((uv - c1) * aspect, (uv - c1) * aspect));
  float w2 = exp(-2.2 * dot((uv - c2) * aspect, (uv - c2) * aspect));
  float w3 = exp(-2.1 * dot((uv - c3) * aspect, (uv - c3) * aspect));
  float w4 = exp(-2.6 * dot((uv - c4) * aspect, (uv - c4) * aspect));
  float w5 = exp(-2.5 * dot((uv - c5) * aspect, (uv - c5) * aspect));
  float wBase = 0.45;

  vec3 colBase  = vec3(0.975, 0.968, 0.985); // pearl white
  vec3 colPeach = vec3(0.995, 0.855, 0.805); // soft blush peach
  vec3 colLilac = vec3(0.875, 0.825, 0.985); // lavender mist
  vec3 colSky   = vec3(0.790, 0.915, 0.985); // airy sky cyan
  vec3 colMint  = vec3(0.850, 0.965, 0.945); // soft aqua
  vec3 colRose  = vec3(0.985, 0.840, 0.905); // pastel rose

  vec3 col = (colBase * wBase + colPeach * w1 + colSky * w2 + colLilac * w3 + colRose * w4 + colMint * w5)
           / (wBase + w1 + w2 + w3 + w4 + w5);

  // Elegant translucent frosted glass light ribbons sweeping across
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float phase = a + fi * 1.57;
    float curve = 0.22 + fi * 0.18
                + 0.09 * sin(uv.x * 3.8 + phase)
                + 0.04 * cos(uv.x * 6.5 - phase);
    float dist = abs(uv.y - curve);
    float ribbon = smoothstep(0.085, 0.0, dist);
    float edgeHighlight = smoothstep(0.014, 0.0, abs(dist - 0.028));
    // Soft translucent glass lift
    col = mix(col, vec3(1.0, 0.995, 1.0), ribbon * 0.16);
    col += vec3(1.0, 0.99, 1.0) * edgeHighlight * 0.22;
  }

  // Subtle vertical fluted glass refraction shimmer
  float flutes = sin(uv.x * 54.0 + sin(a) * 1.5) * 0.5 + 0.5;
  col += (flutes - 0.5) * 0.018;

  // Clean dithering to prevent any 8-bit banding
  float dither = (hash(gl_FragCoord.xy + fract(u_t * 100.0)) - 0.5) / 255.0;
  col = clamp(col + dither, 0.0, 1.0);
  outColor = vec4(col, 1.0);
}`;

// Scene 3: Corporate Deep Blue Futuristic Wave & Glowing Tech Network (Canvas 2D + crisp 4K vector geometry)
function getTechNetworkHtml() {
  return `<!DOCTYPE html>
<html>
<head>
<style>
  html, body { margin: 0; padding: 0; overflow: hidden; background: #040b1a; }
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

// Pre-generate deterministic floating bokeh nodes
const bokeh = [];
for (let i = 0; i < 42; i++) {
  const s1 = Math.sin(i * 127.1) * 43758.5453;
  const s2 = Math.sin(i * 269.5) * 28461.1234;
  const s3 = Math.sin(i * 419.2) * 19283.7654;
  bokeh.push({
    x: (s1 - Math.floor(s1)),
    y: (s2 - Math.floor(s2)),
    r: 10 + (s3 - Math.floor(s3)) * 55,
    phase: (i * 1.37) % TAU,
    speed: 1 + (i % 2)
  });
}

window.renderFrame = function(t) {
  const a = t * TAU;

  // 1. Deep corporate midnight navy radial gradient
  const bg = ctx.createRadialGradient(
    W * (0.52 + 0.06 * Math.cos(a)), H * (0.42 + 0.05 * Math.sin(a)), 100,
    W * 0.5, H * 0.5, W * 0.72
  );
  bg.addColorStop(0.0, '#0c2754');
  bg.addColorStop(0.45, '#071736');
  bg.addColorStop(1.0, '#030816');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Subtle atmospheric cyan glow horizon
  const glow = ctx.createRadialGradient(
    W * (0.35 + 0.1 * Math.sin(a)), H * 0.58, 20,
    W * 0.5, H * 0.58, W * 0.55
  );
  glow.addColorStop(0.0, 'rgba(0, 210, 255, 0.20)');
  glow.addColorStop(0.5, 'rgba(20, 110, 255, 0.08)');
  glow.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 3. Flowing 3D perspective particle & wireframe wave grid (100% seamless loop)
  const cols = 46;
  const rows = 20;
  const pts = [];

  for (let r = 0; r < rows; r++) {
    const rowPts = [];
    const rz = r / (rows - 1); // 0 = far, 1 = near
    const persp = 0.38 + rz * 1.15;
    const baseY = H * (0.34 + rz * 0.56);

    for (let c = 0; c < cols; c++) {
      const cx = (c / (cols - 1) - 0.5) * 2.0; // -1 to 1
      const x = W * 0.5 + cx * W * 0.62 * persp;
      const wave1 = Math.sin(cx * 4.2 + rz * 5.0 - a) * 95 * persp;
      const wave2 = Math.cos(cx * 2.6 - rz * 3.5 + a) * 55 * persp;
      const y = baseY + wave1 + wave2;
      rowPts.push({ x, y, rz, persp });
    }
    pts.push(rowPts);
  }

  // Draw crisp anti-aliased connecting wave lines
  ctx.lineCap = 'round';
  for (let r = 0; r < rows; r++) {
    const rz = r / (rows - 1);
    const alpha = 0.06 + rz * 0.28;
    ctx.strokeStyle = 'rgba(56, 208, 255, ' + alpha.toFixed(3) + ')';
    ctx.lineWidth = 1.2 + rz * 1.6;
    ctx.beginPath();
    for (let c = 0; c < cols; c++) {
      const p = pts[r][c];
      if (c === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }

  // Draw subtle cross-lines (every 2nd column) for clean tech mesh look
  for (let c = 0; c < cols; c += 2) {
    ctx.strokeStyle = 'rgba(80, 180, 255, 0.09)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let r = 0; r < rows; r++) {
      const p = pts[r][c];
      if (r === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }

  // Draw luminous data nodes at intersections
  for (let r = 0; r < rows; r++) {
    const rz = r / (rows - 1);
    for (let c = 0; c < cols; c++) {
      const p = pts[r][c];
      const pulse = 0.55 + 0.45 * Math.sin(a * 2.0 + c * 0.6 + r * 0.9);
      const rad = (2.2 + rz * 4.5) * (0.85 + 0.3 * pulse);
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad * 3.2);
      g.addColorStop(0.0, 'rgba(210, 248, 255, ' + (0.45 + 0.45 * rz * pulse).toFixed(3) + ')');
      g.addColorStop(0.35, 'rgba(0, 195, 255, ' + (0.28 * rz).toFixed(3) + ')');
      g.addColorStop(1.0, 'rgba(0, 140, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad * 3.2, 0, TAU);
      ctx.fill();
    }
  }

  // 4. Soft ambient floating bokeh lights in upper copy-space region
  for (const b of bokeh) {
    const bx = ((b.x + 0.03 * Math.sin(a + b.phase)) % 1 + 1) % 1 * W;
    const by = ((b.y - t * 0.12 * b.speed) % 1 + 1) % 1 * H;
    const twinkle = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(a + b.phase));
    const bg2 = ctx.createRadialGradient(bx, by, 0, bx, by, b.r);
    bg2.addColorStop(0, 'rgba(130, 230, 255, ' + (0.14 * twinkle).toFixed(3) + ')');
    bg2.addColorStop(1, 'rgba(0, 160, 255, 0)');
    ctx.fillStyle = bg2;
    ctx.beginPath();
    ctx.arc(bx, by, b.r, 0, TAU);
    ctx.fill();
  }
};
</script>
</body>
</html>`;
}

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
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(s));
  }
  return s;
}

const prog = gl.createProgram();
gl.attachShader(prog, compile(gl.VERTEX_SHADER, ${JSON.stringify(VERT_SHADER)}));
gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, ${JSON.stringify(fragShader)}));
gl.linkProgram(prog);
if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
  throw new Error(gl.getProgramInfoLog(prog));
}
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
    id: 'V01',
    filename: 'V01_luxury_gold_silk_waves_4k.mp4',
    html: getWebGLHtml(FRAG_GOLD_SILK),
  },
  {
    id: 'V02',
    filename: 'V02_pastel_aurora_glass_gradient_4k.mp4',
    html: getWebGLHtml(FRAG_PASTEL_GLASS),
  },
  {
    id: 'V03',
    filename: 'V03_corporate_blue_digital_network_4k.mp4',
    html: getTechNetworkHtml(),
  },
];

async function renderScene(browser, scene) {
  const outPath = path.join(OUT_DIR, scene.filename);
  const previewPath = path.join(OUT_DIR, `preview_${scene.id}.png`);
  console.log(`\n=== Rendering ${scene.filename} (${WIDTH}x${HEIGHT} @ ${FPS}fps, ${DURATION_SEC}s) ===`);

  const page = await browser.newPage();
  await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
  await page.setContent(scene.html, { waitUntil: 'load' });

  const ffArgs = [
    '-y',
    '-f', 'image2pipe',
    '-c:v', 'mjpeg',
    '-framerate', String(FPS),
    '-i', '-',
    '-an', // Strip all audio (crucial for Adobe Stock!)
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '16',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    outPath,
  ];

  const ff = spawn(ffmpegPath, ffArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
  let ffErr = '';
  ff.stderr.on('data', (d) => { ffErr += d.toString(); });
  ff.stdin.on('error', (err) => { console.error('FFmpeg stdin error:', err.message); });

  const startTime = Date.now();
  for (let f = 0; f < TOTAL_FRAMES; f++) {
    const t = f / TOTAL_FRAMES;
    await page.evaluate((timeVal) => window.renderFrame(timeVal), t);
    // High-quality JPEG (q=98) piped to FFmpeg is crisp at 4K and 4x faster than PNG encoding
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
  console.log('\nAll 3 4K videos rendered successfully!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
