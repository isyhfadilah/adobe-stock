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

const OUT_DIR = path.resolve('02_production/batch_08');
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
// V26: Cinematic 3D Christmas Snowfall, Optical Golden/Ruby Bokeh & Frost Rays (WebGL2 4K)
// =========================================================================
const FRAG_CHRISTMAS_BOKEH = `#version 300 es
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

  // 1. Rich cinematic deep pine-emerald night gradient with warm holiday vignette
  vec2 c = (uv - vec2(0.5, 0.52)) * aspect;
  vec3 col = mix(vec3(0.035, 0.145, 0.095), vec3(0.008, 0.038, 0.025), smoothstep(0.0, 0.95, length(c)));

  // 2. Soft volumetric winter frost light beams from upper right
  vec2 src = vec2(0.75 + 0.05 * sin(a), 1.15);
  vec2 dSrc = (uv - src) * aspect;
  float ang = atan(dSrc.y, dSrc.x);
  float rays = pow(0.5 + 0.5 * sin(ang * 9.0 + a) * cos(ang * 5.0 - a), 2.0);
  col += vec3(0.85, 0.72, 0.35) * rays * exp(-1.55 * length(dSrc)) * 0.32;

  // 3. Multi-depth out-of-focus Christmas tree lights (warm gold, amber, ruby red optical bokeh)
  for (int i = 0; i < 38; i++) {
    float fi = float(i);
    float rx = fract(sin(fi * 91.7 + 1.3) * 43758.5453);
    float ry = fract(sin(fi * 47.3 + 2.7) * 28461.1234);
    float depth = fract(sin(fi * 73.1) * 19283.7654);
    vec2 pos = vec2(
      fract(rx + 0.03 * sin(a + fi * 1.4)),
      fract(ry + 0.02 * cos(a + fi * 1.9))
    );
    vec2 d = (uv - pos) * aspect;
    float r = 0.014 + 0.068 * pow(depth, 1.8);
    float len = length(d);
    // Realistic optical bokeh disc + soft bright rim
    float disc = smoothstep(r, r * 0.65, len);
    float rim  = smoothstep(r * 0.25, 0.0, abs(len - r * 0.80)) * 0.45;
    float tw   = 0.45 + 0.55 * sin(a * 2.0 + fi * 2.3);

    vec3 bCol;
    float pick = fract(fi * 0.37);
    if (pick < 0.58) bCol = vec3(1.00, 0.80, 0.32);      // warm gold
    else if (pick < 0.82) bCol = vec3(0.95, 0.22, 0.24); // ruby Christmas red
    else bCol = vec3(1.00, 0.96, 0.82);                  // champagne white

    float alpha = (0.10 + 0.22 * (1.0 - depth * 0.5)) * tw;
    col += bCol * (disc + rim) * alpha;
  }

  // 4. Multi-layer 3D falling snow particles with depth-of-field blur (100% seamless loop!)
  for (int i = 0; i < 75; i++) {
    float fi = float(i);
    float rx = fract(sin(fi * 131.9 + 0.5) * 43758.5453);
    float ry = fract(sin(fi * 67.1 + 4.1) * 28461.1234);
    float depth = fract(sin(fi * 29.3) * 15923.4123);
    float fallSpeed = floor(1.0 + depth * 2.0); // integer -> exact seamless vertical wrap!
    vec2 pos = vec2(
      fract(rx + 0.045 * sin(a + fi * 1.1) + u_t * 0.08 * floor(1.0 + depth)),
      fract(ry - u_t * 0.35 * fallSpeed)
    );
    vec2 d = (uv - pos) * aspect;
    float r = 0.0022 + 0.0095 * pow(depth, 1.6);
    float blur = mix(0.25, 0.85, depth);
    float flake = smoothstep(r, r * (1.0 - blur), length(d));
    float alpha = (0.35 + 0.55 * (1.0 - depth * 0.4));
    col += vec3(0.95, 0.98, 1.0) * flake * alpha;
  }

  // 5. Subtle warm golden shimmer ribbon across bottom edge
  float botGlow = exp(-6.5 * uv.y) * (0.65 + 0.35 * sin(uv.x * 5.0 + a));
  col += vec3(0.85, 0.62, 0.22) * botGlow * 0.22;

  // ACES tone rolloff + dithering
  col = col / (1.0 + col * 0.38);
  float dither = (hash(gl_FragCoord.xy + fract(u_t * 100.0)) - 0.5) / 255.0;
  outColor = vec4(clamp(col + dither, 0.0, 1.0), 1.0);
}`;

// =========================================================================
// V27: Cinematic 3D Rotating Golden Particle Christmas Tree Spiral (Canvas 3D Engine 4K)
// =========================================================================
function getChristmasTree3DHtml() {
  return `<!DOCTYPE html>
<html>
<head>
<style>
  html, body { margin: 0; padding: 0; overflow: hidden; background: #02081c; }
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

// Position 3D spiral tree on left-center -> clean midnight copy space on right for greetings!
const TREE_X = W * 0.32;
const TREE_BASE_Y = H * 0.86;
const TREE_TOP_Y  = H * 0.16;
const TREE_H = TREE_BASE_Y - TREE_TOP_Y;
const MAX_R  = H * 0.26;

// Pre-generate 900 glowing 3D conical spiral particles (Trapcode Particular style!)
const treePts = [];
for (let i = 0; i < 900; i++) {
  const u = i / 900; // 0 = bottom, 1 = top apex
  const strand = i % 3;
  const turns = 7.5;
  const baseAngle = u * turns * TAU + strand * (TAU / 3);
  const jitterR = (Math.sin(i * 73.1) * 0.5) * 32 * (1 - u * 0.7);
  const jitterY = (Math.cos(i * 41.7) * 0.5) * 26;
  const radius = (1.0 - u) * MAX_R + jitterR;
  treePts.push({
    u,
    angle: baseAngle,
    radius: Math.max(0, radius),
    yOff: jitterY,
    size: 2.5 + ((i * 19) % 10) * 0.75 * (1 - u * 0.35),
    phase: (i * 0.87) % TAU,
    isAccent: (i % 14 === 0),
    isRuby: (i % 29 === 0)
  });
}

// Floating snow & golden ambient bokeh in deep midnight space
const ambient = [];
for (let i = 0; i < 120; i++) {
  const r1 = Math.sin(i * 127.1 + 2.1) * 43758.5453;
  const r2 = Math.sin(i * 269.5 + 0.9) * 28461.1234;
  const r3 = Math.sin(i * 419.2 + 3.4) * 19283.7654;
  ambient.push({
    x: r1 - Math.floor(r1),
    y: r2 - Math.floor(r2),
    r: 2 + (r3 - Math.floor(r3)) * 16,
    speed: 1 + (i % 2),
    phase: (i * 1.13) % TAU,
    gold: i % 3 !== 0
  });
}

window.renderFrame = function(t) {
  const a = t * TAU;

  // 1. Deep cinematic midnight-sapphire winter night backdrop
  const bg = ctx.createRadialGradient(TREE_X, H * 0.52, 80, W * 0.45, H * 0.5, W * 0.82);
  bg.addColorStop(0.0, '#122959');
  bg.addColorStop(0.45, '#071433');
  bg.addColorStop(1.0, '#020614');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Warm reflective golden floor glow underneath the Christmas tree
  const floorGlow = ctx.createRadialGradient(TREE_X, TREE_BASE_Y + 20, 20, TREE_X, TREE_BASE_Y + 20, MAX_R * 1.6);
  floorGlow.addColorStop(0.0, 'rgba(255, 210, 100, 0.28)');
  floorGlow.addColorStop(0.5, 'rgba(218, 155, 45, 0.08)');
  floorGlow.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = floorGlow;
  ctx.beginPath();
  ctx.ellipse(TREE_X, TREE_BASE_Y + 20, MAX_R * 1.6, MAX_R * 0.32, 0, 0, TAU);
  ctx.fill();

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // 2. Glowing continuous golden ribbon trails spiraling up the 3D tree
  for (let s = 0; s < 2; s++) {
    ctx.beginPath();
    for (let k = 0; k <= 260; k++) {
      const u = k / 260;
      const ang = u * 6.5 * TAU + a + s * Math.PI;
      const rad = (1.0 - u) * MAX_R;
      const x3d = Math.cos(ang) * rad;
      const z3d = Math.sin(ang) * rad;
      const persp = 2400 / (2400 - z3d);
      const px = TREE_X + x3d * persp;
      const py = (TREE_BASE_Y - u * TREE_H) + (z3d * 0.14) * persp;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = s === 0 ? 'rgba(255, 215, 110, 0.26)' : 'rgba(255, 240, 180, 0.16)';
    ctx.lineWidth = s === 0 ? 7 : 4;
    ctx.stroke();
  }

  // 3. 900 3D Rotating Golden Particle Lights forming the Christmas tree
  for (const pt of treePts) {
    const ang = pt.angle + a; // exact 360 deg rotation -> 100% seamless loop!
    const x3d = Math.cos(ang) * pt.radius;
    const z3d = Math.sin(ang) * pt.radius;
    const persp = 2400 / (2400 - z3d);
    const px = TREE_X + x3d * persp;
    const py = (TREE_BASE_Y - pt.u * TREE_H + pt.yOff) + (z3d * 0.14) * persp;

    const depthAlpha = 0.35 + 0.65 * ((z3d / (MAX_R + 1) + 1) * 0.5);
    const tw = 0.55 + 0.45 * Math.sin(a * 3.0 + pt.phase);
    const rad = pt.size * persp * (pt.isAccent ? 2.4 : 1.5);

    const g = ctx.createRadialGradient(px, py, 0, px, py, rad * 2.8);
    if (pt.isRuby) {
      g.addColorStop(0.0, 'rgba(255, 220, 225, ' + (0.95 * depthAlpha * tw).toFixed(3) + ')');
      g.addColorStop(0.35, 'rgba(244, 63, 94, ' + (0.65 * depthAlpha * tw).toFixed(3) + ')');
      g.addColorStop(1.0, 'rgba(244, 63, 94, 0)');
    } else {
      g.addColorStop(0.0, 'rgba(255, 252, 232, ' + (0.95 * depthAlpha * tw).toFixed(3) + ')');
      g.addColorStop(0.35, 'rgba(250, 200, 80, ' + (0.58 * depthAlpha * tw).toFixed(3) + ')');
      g.addColorStop(1.0, 'rgba(230, 155, 30, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, rad * 2.8, 0, TAU);
    ctx.fill();
  }

  // 4. Brilliant Volumetric Glowing Star Flare at Tree Apex!
  const starPulse = 0.88 + 0.12 * Math.sin(a * 2.0);
  const starG = ctx.createRadialGradient(TREE_X, TREE_TOP_Y, 0, TREE_X, TREE_TOP_Y, 210 * starPulse);
  starG.addColorStop(0.0, 'rgba(255, 255, 245, 1.0)');
  starG.addColorStop(0.18, 'rgba(255, 232, 145, 0.85)');
  starG.addColorStop(0.5, 'rgba(245, 180, 55, 0.28)');
  starG.addColorStop(1.0, 'rgba(245, 180, 55, 0)');
  ctx.fillStyle = starG;
  ctx.beginPath();
  ctx.arc(TREE_X, TREE_TOP_Y, 210 * starPulse, 0, TAU);
  ctx.fill();

  // Anamorphic cross flare rays at apex star
  const flareLen = 280 * starPulse;
  const hFlare = ctx.createLinearGradient(TREE_X - flareLen, TREE_TOP_Y, TREE_X + flareLen, TREE_TOP_Y);
  hFlare.addColorStop(0, 'rgba(255, 235, 160, 0)');
  hFlare.addColorStop(0.5, 'rgba(255, 252, 230, 0.92)');
  hFlare.addColorStop(1, 'rgba(255, 235, 160, 0)');
  ctx.fillStyle = hFlare;
  ctx.fillRect(TREE_X - flareLen, TREE_TOP_Y - 5, flareLen * 2, 10);

  const vFlare = ctx.createLinearGradient(TREE_X, TREE_TOP_Y - flareLen * 0.75, TREE_X, TREE_TOP_Y + flareLen * 0.75);
  vFlare.addColorStop(0, 'rgba(255, 235, 160, 0)');
  vFlare.addColorStop(0.5, 'rgba(255, 252, 230, 0.85)');
  vFlare.addColorStop(1, 'rgba(255, 235, 160, 0)');
  ctx.fillStyle = vFlare;
  ctx.fillRect(TREE_X - 4, TREE_TOP_Y - flareLen * 0.75, 8, flareLen * 1.5);

  // 5. Drifting snow & golden stardust across full frame
  for (const b of ambient) {
    const bx = ((b.x * W + Math.sin(a + b.phase) * 35) % W + W) % W;
    const by = (((b.y + t * 0.22 * b.speed) % 1) + 1) % 1 * H;
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(a * 2.0 + b.phase));
    const g = ctx.createRadialGradient(bx, by, 0, bx, by, b.r * 2.2);
    if (b.gold) {
      g.addColorStop(0, 'rgba(255, 230, 145, ' + (0.48 * tw).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(245, 180, 55, 0)');
    } else {
      g.addColorStop(0, 'rgba(215, 238, 255, ' + (0.42 * tw).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(180, 220, 255, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, b.r * 2.2, 0, TAU);
    ctx.fill();
  }

  ctx.restore();
};
</script>
</body>
</html>`;
}

// =========================================================================
// V28: Cinematic 3D Ramadan Golden Particle Wave, Volumetric Beams & Glowing Crescent (Canvas 3D 4K)
// =========================================================================
function getRamadan3DWaveHtml() {
  return `<!DOCTYPE html>
<html>
<head>
<style>
  html, body { margin: 0; padding: 0; overflow: hidden; background: #021411; }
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

const embers = [];
for (let i = 0; i < 110; i++) {
  const s1 = Math.sin(i * 127.1 + 1.5) * 43758.5453;
  const s2 = Math.sin(i * 269.5 + 2.9) * 28461.1234;
  const s3 = Math.sin(i * 419.2 + 0.4) * 19283.7654;
  embers.push({
    x: s1 - Math.floor(s1),
    y: s2 - Math.floor(s2),
    r: 3 + (s3 - Math.floor(s3)) * 18,
    speed: 1 + (i % 2),
    phase: (i * 1.19) % TAU
  });
}

function drawGlowingCrescent(cx, cy, R, a) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.32 + 0.03 * Math.sin(a));

  // Volumetric celestial halo behind crescent
  const halo = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R * 2.8);
  halo.addColorStop(0.0, 'rgba(255, 232, 150, 0.36)');
  halo.addColorStop(0.45, 'rgba(225, 168, 55, 0.14)');
  halo.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, R * 2.8, 0, TAU);
  ctx.fill();

  // Draw sleek slender luxury Islamic crescent using exact two-circle offscreen mask
  const off = document.createElement('canvas');
  const sz = Math.ceil(R * 2.6);
  off.width = sz; off.height = sz;
  const oc = off.getContext('2d');
  const m = sz / 2;

  const grad = oc.createLinearGradient(m - R, m - R, m + R, m + R);
  grad.addColorStop(0.0, '#fffbe6');
  grad.addColorStop(0.45, '#f6cf6b');
  grad.addColorStop(1.0, '#b57b1c');

  oc.fillStyle = grad;
  oc.beginPath();
  oc.arc(m, m, R, 0, TAU);
  oc.fill();

  oc.globalCompositeOperation = 'destination-out';
  oc.beginPath();
  oc.arc(m + R * 0.34, m - R * 0.12, R * 0.84, 0, TAU);
  oc.fill();

  ctx.drawImage(off, -m, -m);

  // Subtle glowing star tucked delicately inside crescent curve
  const sx = R * 0.42;
  const sy = -R * 0.08;
  const sp = 0.8 + 0.2 * Math.sin(a * 2.0);
  const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 48 * sp);
  sg.addColorStop(0.0, 'rgba(255, 253, 240, 0.98)');
  sg.addColorStop(0.35, 'rgba(255, 222, 120, 0.55)');
  sg.addColorStop(1.0, 'rgba(255, 222, 120, 0)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(sx, sy, 48 * sp, 0, TAU);
  ctx.fill();

  ctx.restore();
}

window.renderFrame = function(t) {
  const a = t * TAU;

  // 1. Deep broadcast emerald-teal night backdrop
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 120, W * 0.5, H * 0.5, W * 0.75);
  bg.addColorStop(0.0, '#0c4f44');
  bg.addColorStop(0.48, '#052b26');
  bg.addColorStop(1.0, '#01110f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // 2. Volumetric golden spiritual light beams streaming from top-left
  for (let i = 0; i < 6; i++) {
    const ang = 0.32 + i * 0.14 + 0.025 * Math.sin(a + i * 1.1);
    const beamW = 260 + (i % 3) * 140;
    ctx.save();
    ctx.translate(W * 0.18, -120);
    ctx.rotate(ang);
    const rg = ctx.createLinearGradient(0, 0, 0, H * 1.6);
    rg.addColorStop(0.0, 'rgba(255, 224, 130, 0.13)');
    rg.addColorStop(0.5, 'rgba(235, 180, 65, 0.05)');
    rg.addColorStop(1.0, 'rgba(235, 180, 65, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(-beamW / 2, 0, beamW, H * 1.6);
    ctx.restore();
  }

  // 3. Sweeping 3D Perspective Golden Particle Dune Wave along bottom third!
  const cols = 58;
  const rows = 18;
  const pts = [];
  for (let r = 0; r < rows; r++) {
    const rz = r / (rows - 1);
    const persp = 0.45 + rz * 1.15;
    const baseY = H * (0.64 + rz * 0.36);
    const rowArr = [];
    for (let c = 0; c < cols; c++) {
      const cx = (c / (cols - 1) - 0.5) * 2.0;
      const x = W * 0.5 + cx * W * 0.62 * persp;
      const w1 = Math.sin(cx * 3.8 + rz * 4.5 - a) * 85 * persp;
      const w2 = Math.cos(cx * 2.2 - rz * 3.0 + a) * 45 * persp;
      rowArr.push({ x, y: baseY + w1 + w2, rz, persp });
    }
    pts.push(rowArr);
  }

  // Luminous golden silk contour wave lines
  for (let r = 0; r < rows; r++) {
    const rz = r / (rows - 1);
    ctx.strokeStyle = 'rgba(245, 200, 95, ' + (0.05 + rz * 0.22).toFixed(3) + ')';
    ctx.lineWidth = 1.4 + rz * 1.8;
    ctx.beginPath();
    for (let c = 0; c < cols; c++) {
      const p = pts[r][c];
      if (c === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }

  // Glowing golden light nodes riding the 3D dune wave
  for (let r = 0; r < rows; r++) {
    const rz = r / (rows - 1);
    for (let c = 0; c < cols; c++) {
      const p = pts[r][c];
      const pulse = 0.5 + 0.5 * Math.sin(a * 2.0 + c * 0.55 + r * 0.8);
      const rad = (2.0 + rz * 5.0) * (0.8 + 0.35 * pulse);
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad * 3.2);
      g.addColorStop(0.0, 'rgba(255, 248, 210, ' + (0.45 + 0.45 * rz * pulse).toFixed(3) + ')');
      g.addColorStop(0.4, 'rgba(240, 185, 65, ' + (0.30 * rz).toFixed(3) + ')');
      g.addColorStop(1.0, 'rgba(240, 185, 65, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad * 3.2, 0, TAU);
      ctx.fill();
    }
  }

  // 4. Rising warm golden dust embers & soft optical bokeh
  for (const e of embers) {
    const ex = ((e.x * W + Math.sin(a + e.phase) * 36) % W + W) % W;
    const ey = (((e.y - t * 0.18 * e.speed) % 1) + 1) % 1 * H;
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(a * 2.0 + e.phase));
    const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, e.r * 2.2);
    g.addColorStop(0.0, 'rgba(255, 242, 185, ' + (0.52 * tw).toFixed(3) + ')');
    g.addColorStop(0.45, 'rgba(235, 178, 60, ' + (0.20 * tw).toFixed(3) + ')');
    g.addColorStop(1.0, 'rgba(235, 178, 60, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ex, ey, e.r * 2.2, 0, TAU);
    ctx.fill();
  }

  ctx.restore();

  // 5. Sleek Luxury Glowing Golden Crescent in upper-right (huge clean center copy space!)
  drawGlowingCrescent(W * 0.80, H * 0.25 + 16 * Math.sin(a), 145, a);
};
</script>
</body>
</html>`;
}

// =========================================================================
// V29: Cinematic 3D Eid Royal Indigo-Purple & Molten Gold Silk Nebula (WebGL2 4K)
// =========================================================================
const FRAG_EID_NEBULA = `#version 300 es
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
  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += amp * noise3(vec3(p + tc * (1.0 + float(i) * 0.25), float(i) * 2.1 + sin(a) * 0.3));
    p = rot * p * 1.85;
    amp *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = v_uv;
  vec2 aspect = vec2(u_res.x / u_res.y, 1.0);
  vec2 p = (uv - 0.5) * aspect;
  float a = u_t * TAU;

  // 1. Rich royal indigo-plum celestial nebula clouds (domain-warped FBM, 100% seamless loop)
  vec2 q = uv * vec2(2.4, 1.6);
  float n1 = fbmLoop(q, u_t);
  float n2 = fbmLoop(q + vec2(1.8, 1.1) + n1 * 1.5, u_t);

  vec3 colNight  = vec3(0.032, 0.014, 0.085);
  vec3 colRoyal  = vec3(0.18, 0.065, 0.34);
  vec3 colPlum   = vec3(0.36, 0.095, 0.32);
  vec3 colGold   = vec3(0.98, 0.78, 0.30);
  vec3 colChamp  = vec3(1.00, 0.95, 0.78);

  vec3 col = mix(colNight, colRoyal, smoothstep(0.22, 0.78, n1));
  col = mix(col, colPlum, smoothstep(0.38, 0.85, n2) * 0.55);

  // 2. Flowing molten gold volumetric light ribbons framing top & bottom (huge clean center copy space!)
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float yBase = (i < 3) ? (0.12 + fi * 0.065) : (0.82 + (fi - 3.0) * 0.065);
    float yCurve = yBase
                 + 0.045 * sin(uv.x * 4.0 + a + fi * 1.2)
                 + 0.022 * cos(uv.x * 7.5 - a + fi * 2.1);
    float d = abs(uv.y - yCurve);
    float core = smoothstep(0.006, 0.0, d);
    float glow = exp(-22.0 * d);
    col += colGold * glow * 0.34;
    col += colChamp * core * 0.85;
  }

  // 3. Subtle rotating 8-ray golden celestial star flare in upper-left corner
  vec2 sPos = vec2(0.16, 0.78);
  vec2 sd = (uv - sPos) * aspect;
  float sLen = length(sd);
  float sAng = atan(sd.y, sd.x) + a * 0.125; // 8-fold symmetry -> exact loop!
  float sRays = pow(max(0.0, cos(sAng * 4.0)), 14.0) * exp(-4.5 * sLen);
  float sCore = exp(-12.0 * sLen);
  col += mix(colGold, colChamp, 0.6) * (sRays * 0.85 + sCore * 0.75);

  // 4. Shimmering golden bokeh & starlight dust rising seamlessly
  for (int i = 0; i < 42; i++) {
    float fi = float(i);
    float rx = fract(sin(fi * 91.7) * 43758.5453);
    float ry = fract(sin(fi * 47.3) * 28461.1234);
    float depth = fract(sin(fi * 73.1) * 19283.7654);
    float spd = floor(1.0 + depth * 2.0);
    vec2 pos = vec2(
      fract(rx + 0.035 * sin(a + fi * 1.8)),
      fract(ry + u_t * 0.16 * spd)
    );
    vec2 d = (uv - pos) * aspect;
    float r = 0.003 + 0.026 * pow(depth, 2.0);
    float glow = smoothstep(r, r * 0.25, length(d));
    float tw = 0.45 + 0.55 * sin(a * 2.0 + fi * 2.7);
    col += mix(colGold, colChamp, 0.55) * glow * tw * (0.20 + 0.35 * (1.0 - depth * 0.5));
  }

  // ACES rolloff + vignette + dithering
  col *= clamp(1.0 - 0.22 * dot(p, p), 0.72, 1.0);
  col = col / (1.0 + col * 0.35);
  float dither = (hash(gl_FragCoord.xy + fract(u_t * 100.0)) - 0.5) / 255.0;
  outColor = vec4(clamp(col + dither, 0.0, 1.0), 1.0);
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
  { id: 'V26', filename: 'V26_cinematic_3d_christmas_snowfall_bokeh_4k.mp4',     html: getWebGLHtml(FRAG_CHRISTMAS_BOKEH) },
  { id: 'V27', filename: 'V27_cinematic_3d_christmas_gold_tree_particles_4k.mp4', html: getChristmasTree3DHtml() },
  { id: 'V28', filename: 'V28_cinematic_3d_ramadan_golden_particle_wave_4k.mp4',  html: getRamadan3DWaveHtml() },
  { id: 'V29', filename: 'V29_cinematic_3d_eid_royal_violet_gold_nebula_4k.mp4',  html: getWebGLHtml(FRAG_EID_NEBULA) },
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
  console.log('\nAll 4 Batch 08 Cinematic 3D Seasonal 4K videos rendered successfully!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
