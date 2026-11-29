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

const OUT_DIR = path.resolve('02_production/batch_02');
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

// V06: Clean White & Silver Minimalist Corporate Abstract Waves (100% Seamless Loop, Studio 3D-lit Shader)
const FRAG_WHITE_CORPORATE = `#version 300 es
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
  vec2 tc = vec2(cos(a), sin(a)) * 0.45;
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += amp * noise3(vec3(p + tc * (1.0 + float(i) * 0.2), float(i) * 1.9 + sin(a) * 0.28));
    p = rot * p * 1.75;
    amp *= 0.5;
  }
  return v;
}

float waveHeight(vec2 uv, float t) {
  float a = t * TAU;
  vec2 p = uv * vec2(2.2, 1.45);
  // Smooth architectural corporate wave ridges
  float n1 = fbmLoop(p * 0.9, t);
  float w1 = sin(p.x * 2.6 + p.y * 1.8 + n1 * 2.4 + a) * 0.5 + 0.5;
  float w2 = cos(p.x * 1.7 - p.y * 2.3 + n1 * 1.8 - a) * 0.5 + 0.5;
  float w3 = sin((p.x + p.y) * 3.8 + a) * 0.5 + 0.5;
  return w1 * 0.50 + w2 * 0.35 + w3 * 0.15;
}

void main() {
  vec2 uv = v_uv;
  vec2 aspect = vec2(u_res.x / u_res.y, 1.0);
  float a = u_t * TAU;

  float eps = 0.0035;
  float h  = waveHeight(uv, u_t);
  float hx = waveHeight(uv + vec2(eps, 0.0), u_t);
  float hy = waveHeight(uv + vec2(0.0, eps), u_t);
  vec3 normal = normalize(vec3((h - hx) * 14.0, (h - hy) * 14.0, 1.0));

  // Crisp studio softbox lighting for architectural white/silver corporate aesthetic
  vec3 lightDir1 = normalize(vec3(0.35 + 0.12 * cos(a), 0.65 + 0.10 * sin(a), 0.78));
  vec3 lightDir2 = normalize(vec3(-0.55, -0.25, 0.65));
  vec3 viewDir = vec3(0.0, 0.0, 1.0);

  float diff1 = max(dot(normal, lightDir1), 0.0);
  float diff2 = max(dot(normal, lightDir2), 0.0);
  vec3 half1 = normalize(lightDir1 + viewDir);
  float spec = pow(max(dot(normal, half1), 0.0), 22.0);

  // Ultra-clean white, pearl, cool silver-gray palette (high corporate readability)
  vec3 colShadow = vec3(0.845, 0.865, 0.895); // cool soft silver shadow
  vec3 colMid    = vec3(0.935, 0.945, 0.960); // clean architectural gray-white
  vec3 colPearl  = vec3(0.985, 0.988, 0.994); // crisp pearl white
  vec3 colPure   = vec3(1.000, 1.000, 1.000);

  vec3 col = mix(colShadow, colMid, smoothstep(0.20, 0.68, diff1 * 0.7 + h * 0.35));
  col = mix(col, colPearl, smoothstep(0.55, 0.92, diff1 * 0.8 + diff2 * 0.25));
  col = mix(col, colPure, clamp(spec * 0.65, 0.0, 1.0));

  // Subtle crisp silver-white geometric contour lines riding the waves (modern corporate polish)
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float yCurve = 0.18 + fi * 0.16
                 + 0.065 * sin(uv.x * 3.4 + a + fi * 0.85)
                 + 0.028 * cos(uv.x * 6.2 - a + fi * 1.4);
    float d = abs(uv.y - yCurve);
    float line = smoothstep(0.0045, 0.0, d);
    float glow = smoothstep(0.025, 0.0, d);
    col = mix(col, vec3(0.76, 0.80, 0.86), glow * 0.14);
    col = mix(col, colPure, line * 0.75);
  }

  // Very gentle bright corner lift so edges stay airy and clean
  vec2 c = (uv - 0.5) * aspect;
  col *= clamp(1.0 - 0.045 * dot(c, c), 0.94, 1.0);

  // Dithering for zero 8-bit banding on subtle white/silver gradients
  float dither = (hash(gl_FragCoord.xy + fract(u_t * 100.0)) - 0.5) / 255.0;
  col = clamp(col + dither, 0.0, 1.0);
  outColor = vec4(col, 1.0);
}`;

function getWebGLHtml(fragShader) {
  return `<!DOCTYPE html>
<html>
<head>
<style>
  html, body { margin: 0; padding: 0; overflow: hidden; background: #fff; }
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

async function main() {
  const filename = 'V06_clean_white_silver_corporate_waves_4k.mp4';
  const outPath = path.join(OUT_DIR, filename);
  const previewPath = path.join(OUT_DIR, 'preview_V06.png');

  console.log(`=== Rendering ${filename} (${WIDTH}x${HEIGHT} @ ${FPS}fps, ${DURATION_SEC}s) ===`);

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
    const page = await browser.newPage();
    await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
    await page.setContent(getWebGLHtml(FRAG_WHITE_CORPORATE), { waitUntil: 'load' });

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
    ff.stdin.on('error', (err) => { console.error('FFmpeg stdin error:', err.message); });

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
        console.log(`  [V06] Frame ${f + 1}/${TOTAL_FRAMES} (${elapsed}s)`);
      }
    }

    ff.stdin.end();
    const exitCode = await new Promise((resolve) => ff.on('close', resolve));
    await page.close();

    if (exitCode !== 0) {
      throw new Error(`FFmpeg failed (code ${exitCode}):\n${ffErr.slice(-800)}`);
    }

    const stat = fs.statSync(outPath);
    console.log(`  DONE: ${outPath} (${(stat.size / (1024 * 1024)).toFixed(2)} MB)`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
