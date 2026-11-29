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

const OUT_DIR = path.resolve('02_production/batch_02');
fs.mkdirSync(OUT_DIR, { recursive: true });

const CHROME_PATH = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

if (!CHROME_PATH) {
  throw new Error('Chrome or Edge executable not found.');
}

// Scene 4: Ramadan & Eid Luxury Emerald Green & Gold Crescent, Lanterns & Geometric Glow (Canvas 2D 4K)
function getRamadanHtml() {
  return `<!DOCTYPE html>
<html>
<head>
<style>
  html, body { margin: 0; padding: 0; overflow: hidden; background: #041f1a; }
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

// Deterministic golden sparkles
const sparks = [];
for (let i = 0; i < 90; i++) {
  const r1 = Math.sin(i * 127.1 + 1.3) * 43758.5453;
  const r2 = Math.sin(i * 269.5 + 2.7) * 28461.1234;
  const r3 = Math.sin(i * 419.2 + 0.9) * 19283.7654;
  sparks.push({
    x: r1 - Math.floor(r1),
    y: r2 - Math.floor(r2),
    r: 3 + (r3 - Math.floor(r3)) * 11,
    speed: 1 + (i % 2),
    phase: (i * 1.13) % TAU,
    sway: 18 + (i % 5) * 10
  });
}

function drawEightPointStar(cx, cy, rOuter, rInner, rot, strokeStyle, lineWidth) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  // Two rotated squares forming classic 8-point Rub el Hizb Islamic star
  for (let k = 0; k < 2; k++) {
    ctx.save();
    ctx.rotate(k * Math.PI / 4);
    const s = rOuter * 0.7071;
    ctx.strokeRect(-s, -s, s * 2, s * 2);
    ctx.restore();
  }
  // Inner octagon ring
  ctx.beginPath();
  ctx.arc(0, 0, rInner, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function drawLantern(x, topY, cordLen, scale, swingAngle, glowPulse) {
  ctx.save();
  ctx.translate(x, topY);
  ctx.rotate(swingAngle);

  // Hanging gold cord
  const cordGrad = ctx.createLinearGradient(0, 0, 0, cordLen);
  cordGrad.addColorStop(0, 'rgba(218, 175, 85, 0.35)');
  cordGrad.addColorStop(1, '#f4d37e');
  ctx.strokeStyle = cordGrad;
  ctx.lineWidth = 4 * scale;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, cordLen);
  ctx.stroke();

  ctx.translate(0, cordLen);
  ctx.scale(scale, scale);

  // Warm radial lantern aura
  const aura = ctx.createRadialGradient(0, 120, 10, 0, 120, 260);
  aura.addColorStop(0.0, 'rgba(255, 224, 130, ' + (0.48 * glowPulse).toFixed(3) + ')');
  aura.addColorStop(0.4, 'rgba(245, 180, 65, ' + (0.18 * glowPulse).toFixed(3) + ')');
  aura.addColorStop(1.0, 'rgba(245, 180, 65, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 120, 260, 0, TAU);
  ctx.fill();

  const goldGrad = ctx.createLinearGradient(-55, 0, 55, 220);
  goldGrad.addColorStop(0, '#fae29c');
  goldGrad.addColorStop(0.45, '#d8a13c');
  goldGrad.addColorStop(1, '#8c5e14');

  // Top ring & dome cap
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 10, 10, 0, TAU);
  ctx.stroke();

  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.moveTo(0, 20);
  ctx.quadraticCurveTo(38, 36, 48, 66);
  ctx.lineTo(-48, 66);
  ctx.quadraticCurveTo(-38, 36, 0, 20);
  ctx.closePath();
  ctx.fill();

  // Lantern glowing glass body
  const bodyGlow = ctx.createRadialGradient(0, 125, 8, 0, 125, 70);
  bodyGlow.addColorStop(0, '#fff9de');
  bodyGlow.addColorStop(0.55, '#ffd46b');
  bodyGlow.addColorStop(1, '#c77d19');
  ctx.fillStyle = bodyGlow;
  ctx.beginPath();
  ctx.moveTo(-44, 68);
  ctx.lineTo(44, 68);
  ctx.lineTo(36, 186);
  ctx.lineTo(-36, 186);
  ctx.closePath();
  ctx.fill();

  // Ornate gold frame ribs
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-16, 68); ctx.lineTo(-13, 186);
  ctx.moveTo(16, 68);  ctx.lineTo(13, 186);
  ctx.stroke();

  // Arched window filigree inside lantern
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-13, 118);
  ctx.quadraticCurveTo(0, 88, 13, 118);
  ctx.stroke();

  // Bottom base & tassel
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.moveTo(-42, 186);
  ctx.lineTo(42, 186);
  ctx.lineTo(22, 208);
  ctx.lineTo(-22, 208);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, 208);
  ctx.lineTo(0, 245);
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 248, 6, 0, TAU);
  ctx.fill();

  ctx.restore();
}

function drawCrescent(cx, cy, R, rot) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  // Soft golden moon halo
  const halo = ctx.createRadialGradient(0, 0, R * 0.4, 0, 0, R * 2.4);
  halo.addColorStop(0, 'rgba(255, 228, 145, 0.28)');
  halo.addColorStop(0.5, 'rgba(218, 165, 65, 0.08)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, R * 2.4, 0, TAU);
  ctx.fill();

  // Draw crescent using offscreen composite or path arcs
  const moonGrad = ctx.createLinearGradient(-R, -R, R, R);
  moonGrad.addColorStop(0, '#fff5cc');
  moonGrad.addColorStop(0.45, '#f0c45c');
  moonGrad.addColorStop(1, '#a9741c');

  ctx.fillStyle = moonGrad;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0.25 * Math.PI, 1.75 * Math.PI, false);
  ctx.quadraticCurveTo(-R * 0.25, 0, Math.cos(0.25 * Math.PI) * R, Math.sin(0.25 * Math.PI) * R);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

window.renderFrame = function(t) {
  const a = t * TAU;

  // 1. Deep luxury emerald-teal radial backdrop
  const bg = ctx.createRadialGradient(
    W * (0.5 + 0.04 * Math.cos(a)), H * 0.48, 120,
    W * 0.5, H * 0.5, W * 0.72
  );
  bg.addColorStop(0.0, '#0c4f43');
  bg.addColorStop(0.5, '#06312a');
  bg.addColorStop(1.0, '#021512');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Subtle rotating Islamic geometric mandalas in background corners (very refined opacity)
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const r = 420 + i * 190;
    const rot = (i % 2 === 0 ? 1 : -1) * a * 0.25;
    drawEightPointStar(W * 0.12, H * 0.85, r, r * 0.52, rot, 'rgba(235, 195, 105, 0.075)', 2.5);
    drawEightPointStar(W * 0.88, H * 0.18, r * 0.85, r * 0.45, -rot, 'rgba(235, 195, 105, 0.07)', 2.5);
  }
  ctx.restore();

  // 3. Delicate gold ornamental corner frame border (leaves huge clean center copy space!)
  const pad = 95;
  ctx.strokeStyle = 'rgba(235, 195, 105, 0.28)';
  ctx.lineWidth = 3;
  ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);
  ctx.strokeStyle = 'rgba(235, 195, 105, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad + 18, pad + 18, W - (pad + 18) * 2, H - (pad + 18) * 2);

  // 4. Hanging golden lanterns on left & right (leaving center completely clean for text!)
  const p1 = 0.85 + 0.15 * Math.sin(a * 2.0);
  const p2 = 0.85 + 0.15 * Math.sin(a * 2.0 + 1.8);
  const p3 = 0.85 + 0.15 * Math.sin(a * 2.0 + 3.4);

  drawLantern(W * 0.13, 0, 260, 1.35, 0.032 * Math.sin(a), p1);
  drawLantern(W * 0.22, 0, 150, 0.92, 0.042 * Math.sin(a + 1.4), p2);
  drawLantern(W * 0.86, 0, 220, 1.25, 0.035 * Math.sin(a + 2.5), p3);

  // 5. Luminous golden crescent moon on upper-right side
  drawCrescent(W * 0.76, H * 0.24 + 14 * Math.sin(a), 115, -0.35 + 0.04 * Math.sin(a));

  // 6. Floating golden bokeh dust rising seamlessly
  for (const s of sparks) {
    const sx = ((s.x * W + Math.sin(a + s.phase) * s.sway) % W + W) % W;
    const sy = (((s.y - t * 0.18 * s.speed) % 1) + 1) % 1 * H;
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(a * 2.0 + s.phase));
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, s.r * 2.4);
    g.addColorStop(0, 'rgba(255, 238, 175, ' + (0.65 * tw).toFixed(3) + ')');
    g.addColorStop(0.45, 'rgba(235, 185, 75, ' + (0.25 * tw).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(235, 185, 75, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, s.r * 2.4, 0, TAU);
    ctx.fill();
  }
};
</script>
</body>
</html>`;
}

// Scene 5: Lunar New Year Imperial Crimson Red & Gold Silk Waves & Festive Sparks (WebGL2 4K)
const VERT_SHADER = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG_LUNAR_NEW_YEAR = `#version 300 es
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

// Traditional stylized auspicious golden waves along lower third + flowing crimson silk backdrop
void main() {
  vec2 uv = v_uv;
  vec2 aspect = vec2(u_res.x / u_res.y, 1.0);
  vec2 p = (uv - 0.5) * aspect;
  float a = u_t * TAU;

  // 1. Rich imperial crimson silk gradient with gentle animated sheen
  float silk = sin(uv.x * 4.5 + uv.y * 2.2 + sin(a) * 0.8) * 0.5 + 0.5;
  float silk2 = cos(uv.x * 2.8 - uv.y * 3.6 + cos(a) * 0.7) * 0.5 + 0.5;
  float sheen = mix(silk, silk2, 0.5);

  vec3 colDarkRed  = vec3(0.28, 0.015, 0.025);
  vec3 colCrimson  = vec3(0.64, 0.045, 0.065);
  vec3 colBrightRed = vec3(0.82, 0.095, 0.085);
  vec3 colGold     = vec3(0.96, 0.78, 0.32);
  vec3 colGoldHi   = vec3(1.00, 0.94, 0.70);

  float rad = length(p * vec2(0.85, 1.15));
  vec3 col = mix(colBrightRed, colCrimson, smoothstep(0.0, 0.55, rad));
  col = mix(col, colDarkRed, smoothstep(0.45, 1.05, rad));
  col += vec3(0.14, 0.02, 0.01) * sheen * (1.0 - smoothstep(0.2, 0.95, rad));

  // 2. Subtle traditional Seigaiha (concentric golden wave arcs) texture in lower backdrop
  vec2 gp = uv * vec2(18.0, 10.125);
  gp.x += u_t * 1.0; // exact integer shift -> seamless loop!
  float rowIdx = floor(gp.y);
  if (mod(rowIdx, 2.0) > 0.5) gp.x += 0.5;
  vec2 cell = fract(gp) - vec2(0.5, 0.0);
  float dArc = length(cell);
  float rings = smoothstep(0.045, 0.0, abs(fract(dArc * 3.0) - 0.5));
  float maskBottom = smoothstep(0.48, 0.04, uv.y);
  col = mix(col, colGold, rings * maskBottom * 0.16);

  // 3. Layered flowing golden silk ribbons along the bottom & upper corners (clean center copy space!)
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float yWave = 0.10 + fi * 0.055
                + 0.038 * sin(uv.x * 5.0 + a + fi * 1.1)
                + 0.018 * cos(uv.x * 9.0 - a + fi * 2.0);
    float dist = abs(uv.y - yWave);
    float core = smoothstep(0.010, 0.0, dist);
    float glow = smoothstep(0.055, 0.0, dist);
    col += colGold * glow * 0.24;
    col = mix(col, colGoldHi, core * 0.85);
  }

  // Upper subtle golden ribbon accent
  float topWave = 0.91 + 0.025 * sin(uv.x * 4.0 - a) + 0.012 * cos(uv.x * 7.0 + a);
  float topDist = abs(uv.y - topWave);
  col += colGold * smoothstep(0.04, 0.0, topDist) * 0.18;
  col = mix(col, colGoldHi, smoothstep(0.006, 0.0, topDist) * 0.65);

  // 4. Floating festive golden bokeh & ember sparks rising seamlessly
  for (int i = 0; i < 36; i++) {
    float fi = float(i);
    float rx = fract(sin(fi * 91.7) * 43758.5453);
    float ry = fract(sin(fi * 47.3) * 28461.1234);
    float spd = floor(1.0 + fract(fi * 0.41) * 2.0);
    vec2 pos = vec2(
      fract(rx + 0.035 * sin(a + fi * 1.9)),
      fract(ry + u_t * 0.22 * spd)
    );
    vec2 d = (uv - pos) * aspect;
    float r = 0.003 + 0.014 * fract(fi * 0.73);
    float glow = smoothstep(r, r * 0.12, length(d));
    float tw = 0.45 + 0.55 * sin(a * 2.0 + fi * 2.7);
    col += mix(colGold, colGoldHi, 0.5) * glow * tw * 0.42;
  }

  // Dithering for clean 8-bit H.264 output
  float dither = (hash(gl_FragCoord.xy + fract(u_t * 100.0)) - 0.5) / 255.0;
  col = clamp(col + dither, 0.0, 1.0);
  outColor = vec4(col, 1.0);
}`;

// Scene 6: Warm Morning Sunlight & Soft Swaying Palm/Botanical Shadows on Cream Plaster Wall (WebGL2 4K)
const FRAG_SUNLIGHT_SHADOWS = `#version 300 es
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

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    v += amp * noise(p);
    p *= 2.03;
    amp *= 0.5;
  }
  return v;
}

// Soft organic palm frond shadow silhouette (seamless gentle wind sway)
float palmShadow(vec2 p, vec2 origin, float angle, float len, float sway) {
  vec2 d = p - origin;
  float ca = cos(angle + sway);
  float sa = sin(angle + sway);
  vec2 q = vec2(d.x * ca + d.y * sa, -d.x * sa + d.y * ca);

  // Curved stem
  float tStem = clamp(q.x / len, 0.0, 1.0);
  float bend = 0.14 * tStem * tStem * len;
  q.y -= bend;

  // Main stem
  float stem = smoothstep(0.016, 0.002, abs(q.y)) * step(0.0, q.x) * step(q.x, len);

  // Leaflets radiating smoothly along the stem
  float leafFreq = 16.0;
  float idx = floor(tStem * leafFreq);
  float localX = fract(tStem * leafFreq) - 0.5;
  float side = sign(q.y);
  float leafAngle = side * (0.45 + 0.15 * tStem);
  float leafLen = (0.28 * sin(tStem * 3.14159) + 0.06) * len;

  // Smooth blurred leaflet shadow
  float distAlong = abs(q.y);
  float shiftedX = localX - distAlong * 0.95;
  float leafletWidth = 0.28 * (1.0 - smoothstep(0.0, leafLen, distAlong));
  float leaflet = smoothstep(leafletWidth + 0.18, leafletWidth * 0.2, abs(shiftedX))
                * smoothstep(leafLen + 0.06, leafLen * 0.45, distAlong)
                * smoothstep(0.03, 0.12, tStem)
                * smoothstep(1.02, 0.85, tStem);

  return clamp(max(stem * 0.65, leaflet * 0.88), 0.0, 1.0);
}

void main() {
  vec2 uv = v_uv;
  vec2 aspect = vec2(u_res.x / u_res.y, 1.0);
  vec2 p = uv * aspect;
  float a = u_t * TAU;

  // 1. Subtle architectural cream plaster wall micro-texture
  float plasterCoarse = fbm(p * 6.5);
  float plasterFine   = fbm(p * 32.0);
  float wallTex = plasterCoarse * 0.65 + plasterFine * 0.35;

  vec3 wallSunlit = vec3(0.965, 0.935, 0.888) + (wallTex - 0.5) * 0.032;
  vec3 wallShadow = vec3(0.765, 0.720, 0.665) + (wallTex - 0.5) * 0.025;

  // 2. Soft diagonal morning window light beam across the wall
  float beam = smoothstep(0.15, 0.85, uv.x * 0.65 + uv.y * 0.55 + 0.03 * sin(a));
  // Subtle window mullion bar shadow
  float winBar = smoothstep(0.09, 0.015, abs((uv.x * 0.85 - uv.y * 0.35) - 0.52));

  // 3. Soft swaying tropical palm leaf shadows from left/top-left (clean right copy space!)
  float sway1 = 0.045 * sin(a) + 0.015 * sin(a * 2.0);
  float sway2 = 0.055 * sin(a + 1.3) + 0.015 * cos(a * 2.0);
  float sway3 = 0.038 * sin(a + 2.6);

  float s1 = palmShadow(p, vec2(-0.08, 0.88), -0.42, 1.15, sway1);
  float s2 = palmShadow(p, vec2(-0.12, 0.42), -0.15, 0.95, sway2);
  float s3 = palmShadow(p, vec2(0.32, 1.12), -1.18, 0.92, sway3);

  float totalShadow = clamp(max(max(s1, s2 * 0.85), s3 * 0.75) + winBar * 0.22, 0.0, 1.0);
  // Soften shadow falloff for realistic diffused morning sunlight
  totalShadow = smoothstep(0.05, 0.92, totalShadow) * 0.72;

  vec3 col = mix(wallSunlit, wallShadow, totalShadow);
  // Add warm golden-hour sunlight bloom in sunlit zones
  col += vec3(0.045, 0.028, 0.008) * beam * (1.0 - totalShadow);

  // Subtle edge vignette
  vec2 c = (uv - 0.5) * aspect;
  col *= clamp(1.0 - 0.14 * dot(c, c), 0.84, 1.0);

  // Dithering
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
    id: 'V04',
    filename: 'V04_ramadan_emerald_gold_crescent_4k.mp4',
    html: getRamadanHtml(),
  },
  {
    id: 'V05',
    filename: 'V05_lunar_new_year_red_gold_waves_4k.mp4',
    html: getWebGLHtml(FRAG_LUNAR_NEW_YEAR),
  },
  {
    id: 'V06',
    filename: 'V06_warm_sunlight_botanical_shadows_4k.mp4',
    html: getWebGLHtml(FRAG_SUNLIGHT_SHADOWS),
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
    '-an',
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
  console.log('\nAll 3 Batch 02 4K videos rendered successfully!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
