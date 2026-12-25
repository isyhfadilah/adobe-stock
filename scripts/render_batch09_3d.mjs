import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import ffmpegPath from 'ffmpeg-static';

const FPS = 30;
const DURATION_SEC = 10;
const TOTAL_FRAMES = FPS * DURATION_SEC;

const OUT_DIR = path.resolve('02_production/batch_09');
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

// =========================================================================
// V31: Vertical 9:16 Holi & Spring Volumetric 3D Color Powder Plumes Loop (WebGL2 4K)
// =========================================================================
const FRAG_HOLI_POWDER = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;
uniform float u_t;
uniform vec2 u_res;

const float TAU = 6.28318530718;
const float PHI1 = 0.61803398875;
const float PHI2 = 0.32471795724;
const float PHI3 = 0.75487766625;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.5);
  return fract(p.x * p.y);
}

// Smooth 3D gradient-like value noise for volumetric billowing powder clouds
float hash31(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}

float noise3D(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);

  float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

  float nx00 = mix(n000, n100, f.x);
  float nx10 = mix(n010, n110, f.x);
  float nx01 = mix(n001, n101, f.x);
  float nx11 = mix(n011, n111, f.x);
  float nxy0 = mix(nx00, nx10, f.y);
  float nxy1 = mix(nx01, nx11, f.y);
  return mix(nxy0, nxy1, f.z);
}

float fbm(vec3 p) {
  float v = 0.0;
  float amp = 0.52;
  for (int i = 0; i < 5; i++) {
    v += amp * noise3D(p);
    p = p * 2.03 + vec3(13.7, -7.3, 5.1);
    amp *= 0.50;
  }
  return v;
}

// Volumetric domain-warped powder plume with 3D backlit ridge shading
vec2 powderCloud(vec2 p, vec2 center, vec2 radii, float a, float seedOffset) {
  vec2 d = (p - center) / radii;
  float dist = length(d);
  float mask = smoothstep(1.32, 0.14, dist);
  if (mask <= 0.001) return vec2(0.0);

  // Periodic circular 3D motion -> 100% seamless loop!
  vec3 loopDrift = vec3(cos(a) * 0.42, sin(a) * 0.42, sin(a + seedOffset) * 0.35);
  vec3 q = vec3(p * 2.55, seedOffset) + loopDrift;

  // Domain warp for organic turbulent powder wisps
  vec3 warp = vec3(
    fbm(q + vec3(1.7, 9.2, 3.1)),
    fbm(q + vec3(8.3, 2.8, 6.4)),
    fbm(q + vec3(4.1, 5.7, 1.9))
  );
  vec3 warpedPos = q + (warp - 0.5) * 1.45;

  float dens = fbm(warpedPos);
  // Directional light derivative for crisp 3D illuminated powder folds
  float densLit = fbm(warpedPos + vec3(0.09, 0.11, 0.05));
  float ridge = clamp((dens - densLit) * 3.8 + 0.52, 0.0, 1.35);

  float cloud = smoothstep(0.28, 0.80, dens) * mask;
  return vec2(cloud, ridge);
}

void main() {
  vec2 uv = v_uv;
  // Aspect-normalized coordinates centered at (0,0), y in [-0.5, 0.5], x in [-0.28125, 0.28125]
  vec2 aspect = vec2(u_res.x / u_res.y, 1.0);
  vec2 p = (uv - 0.5) * aspect;
  float a = u_t * TAU;

  // 1. Deep warm charcoal-indigo studio backdrop with clean dark center copy space
  float centerDist = length(p * vec2(1.15, 0.95));
  vec3 col = mix(vec3(0.055, 0.032, 0.095), vec3(0.016, 0.010, 0.032), smoothstep(0.0, 0.72, centerDist));

  // Subtle center copy-space protection factor (keeps center ~38% serene & readable for Reels titles)
  float centerClear = smoothstep(0.06, 0.34, length(p * vec2(1.25, 0.88)));

  // 2. Four lush, billowing Holi 3D volumetric powder plumes framing the vertical canvas
  // Plume A (Lower-Left): Vibrant Holi Magenta / Fuchsia
  vec2 cMag = vec2(-0.22 + 0.035 * sin(a), -0.34 + 0.04 * cos(a));
  vec2 plMag = powderCloud(p, cMag, vec2(0.38, 0.34), a, 1.2);
  vec3 colMag = mix(vec3(0.75, 0.04, 0.42), vec3(1.00, 0.22, 0.64), plMag.y);
  col += colMag * plMag.x * (0.62 + 0.45 * centerClear) * 1.15;

  // Plume B (Lower-Right): Radiant Saffron Turmeric Gold & Coral
  vec2 cSaf = vec2(0.23 + 0.03 * cos(a + 1.1), -0.31 + 0.04 * sin(a));
  vec2 plSaf = powderCloud(p, cSaf, vec2(0.36, 0.35), a, 4.7);
  vec3 colSaf = mix(vec3(0.95, 0.30, 0.08), vec3(1.00, 0.78, 0.12), plSaf.y);
  col += colSaf * plSaf.x * (0.60 + 0.45 * centerClear) * 1.12;

  // Plume C (Upper-Left): Electric Peacock Turquoise / Cyan
  vec2 cTur = vec2(-0.23 + 0.035 * cos(a + 2.2), 0.34 + 0.035 * sin(a));
  vec2 plTur = powderCloud(p, cTur, vec2(0.37, 0.32), a, 8.3);
  vec3 colTur = mix(vec3(0.02, 0.48, 0.68), vec3(0.14, 0.94, 1.00), plTur.y);
  col += colTur * plTur.x * (0.58 + 0.48 * centerClear) * 1.05;

  // Plume D (Upper-Right): Warm Marigold Coral / Tangerine
  vec2 cCor = vec2(0.22 + 0.03 * sin(a + 0.7), 0.33 + 0.035 * cos(a + 1.5));
  vec2 plCor = powderCloud(p, cCor, vec2(0.35, 0.31), a, 11.9);
  vec3 colCor = mix(vec3(0.88, 0.18, 0.28), vec3(1.00, 0.48, 0.22), plCor.y);
  col += colCor * plCor.x * (0.58 + 0.48 * centerClear) * 1.08;

  // Subtle chromatic rim mist connecting side edges (vertical framing)
  float sideMist = smoothstep(0.16, 0.32, abs(p.x)) * (0.5 + 0.5 * sin(p.y * 5.0 + a));
  col += vec3(0.45, 0.12, 0.48) * sideMist * 0.10;

  // 3. Fine 3D Suspended Gulal Powder Grains (Golden-ratio quasirandom -> ZERO clustering!)
  for (int i = 0; i < 95; i++) {
    float fi = float(i + 1);
    float rx = fract(fi * PHI1 + 0.13);
    float ry = fract(fi * PHI2 + 0.27);
    float depth = fract(fi * PHI3 + 0.41);

    // Integer rise speed ensures exact seamless vertical wrap at u_t = 0 and 1
    float riseSpeed = floor(1.0 + depth * 2.0);
    float sway = 0.038 * sin(a + fi * 1.7) * (0.5 + depth);
    vec2 posUV = vec2(
      fract(rx + sway),
      fract(ry + u_t * 0.28 * riseSpeed)
    );
    vec2 dp = (uv - posUV) * aspect;

    // Tiny crisp specks in back, slightly softer larger motes in front
    float r = 0.0014 + 0.0046 * pow(depth, 1.8);
    float blur = mix(0.22, 0.72, depth);
    float speck = smoothstep(r, r * (1.0 - blur), length(dp));

    // Vibrant 4-color Holi palette assignment
    vec3 pCol;
    int m = i % 4;
    if (m == 0) pCol = vec3(1.00, 0.20, 0.62);      // Magenta
    else if (m == 1) pCol = vec3(1.00, 0.80, 0.14); // Saffron gold
    else if (m == 2) pCol = vec3(0.10, 0.92, 1.00); // Electric turquoise
    else pCol = vec3(1.00, 0.45, 0.24);             // Coral orange

    float tw = 0.55 + 0.45 * sin(a * 2.0 + fi * 2.4);
    float edgeWeight = mix(0.42, 1.0, centerClear);
    col += pCol * speck * (0.38 + 0.58 * depth) * tw * edgeWeight;
  }

  // 4. Out-of-Focus Foreground Optical Bokeh Orbs (Depth-of-Field lens polish)
  for (int i = 0; i < 24; i++) {
    float fi = float(i + 1);
    float rx = fract(fi * PHI2 + 0.51);
    float ry = fract(fi * PHI1 + 0.19);
    float depth = fract(fi * PHI3 + 0.73);

    // Bias bokeh slightly toward outer vertical edges so center copy stays crisp
    float xBiased = (rx < 0.5) ? rx * 0.68 : 0.66 + (rx - 0.5) * 0.68;
    vec2 posUV = vec2(
      fract(xBiased + 0.028 * cos(a + fi * 1.3)),
      fract(ry + u_t * 0.14 * floor(1.0 + depth) + 0.02 * sin(a + fi))
    );
    vec2 dp = (uv - posUV) * aspect;
    float r = 0.018 + 0.044 * pow(depth, 1.5);
    float len = length(dp);
    float disc = smoothstep(r, r * 0.62, len);
    float rim  = smoothstep(r * 0.22, 0.0, abs(len - r * 0.82)) * 0.42;

    vec3 bCol;
    int m = i % 4;
    if (m == 0) bCol = vec3(1.00, 0.18, 0.58);
    else if (m == 1) bCol = vec3(1.00, 0.76, 0.12);
    else if (m == 2) bCol = vec3(0.08, 0.88, 1.00);
    else bCol = vec3(1.00, 0.42, 0.22);

    float tw = 0.55 + 0.45 * sin(a + fi * 1.9);
    col += bCol * (disc + rim) * (0.09 + 0.14 * (1.0 - depth * 0.4)) * tw;
  }

  // 5. Cinematic ACES-like tone rolloff + anti-banding per-pixel dithering
  col = col / (1.0 + col * 0.40);
  // Subtle filmic vignette
  col *= smoothstep(1.05, 0.35, length(p * vec2(1.05, 0.85)));
  float dither = (hash21(gl_FragCoord.xy + fract(u_t * 100.0)) - 0.5) / 255.0;
  outColor = vec4(clamp(col + dither, 0.0, 1.0), 1.0);
}`;

function getWebGLHtml(fragSrc, width, height) {
  return `<!DOCTYPE html>
<html>
<head>
<style>
  html, body { margin: 0; padding: 0; overflow: hidden; background: #000; }
  canvas { display: block; width: ${width}px; height: ${height}px; }
</style>
</head>
<body>
<canvas id="c" width="${width}" height="${height}"></canvas>
<script>
const canvas = document.getElementById('c');
const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
if (!gl) throw new Error('WebGL2 not available');

function compile(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error('Shader compile error: ' + gl.getShaderInfoLog(s));
  }
  return s;
}

const prog = gl.createProgram();
gl.attachShader(prog, compile(gl.VERTEX_SHADER, ${JSON.stringify(VERT_SHADER)}));
gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, ${JSON.stringify(fragSrc)}));
gl.linkProgram(prog);
if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
  throw new Error('Program link error: ' + gl.getProgramInfoLog(prog));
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
gl.viewport(0, 0, ${width}, ${height});
gl.uniform2f(uRes, ${width}, ${height});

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
    id: 'V31',
    filename: 'V31_holi_spring_color_powder_burst_vertical_4k.mp4',
    width: 2160,
    height: 3840,
    html: getWebGLHtml(FRAG_HOLI_POWDER, 2160, 3840),
  },
];

const targetIds = process.argv.slice(2).map((s) => s.toUpperCase());
const activeScenes = targetIds.length > 0
  ? SCENES.filter((s) => targetIds.includes(s.id))
  : SCENES;

if (activeScenes.length === 0) {
  throw new Error(`No matching scenes found for args: ${targetIds.join(', ')}`);
}

async function renderScene(browser, scene) {
  const outPath = path.join(OUT_DIR, scene.filename);
  const previewPath = path.join(OUT_DIR, `preview_${scene.id}.png`);
  console.log(`\n=== Rendering ${scene.filename} (${scene.width}x${scene.height} @ ${FPS}fps, ${DURATION_SEC}s) ===`);

  const page = await browser.newPage();
  await page.setViewport({ width: scene.width, height: scene.height, deviceScaleFactor: 1 });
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
  const first = activeScenes[0];
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    pipe: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      `--window-size=${first.width},${first.height}`,
    ],
  });

  try {
    for (const scene of activeScenes) {
      await renderScene(browser, scene);
    }
  } finally {
    await browser.close();
  }
  console.log('\nBatch 09 Cinematic 3D 4K render complete!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
