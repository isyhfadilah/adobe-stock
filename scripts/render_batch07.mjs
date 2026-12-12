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

const OUT_DIR = path.resolve('02_production/batch_07');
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
// V23: 3D Cyber Neon Light Tunnel Camera Fly-Through (WebGL2 4K Seamless Loop)
// =========================================================================
const FRAG_CYBER_TUNNEL = `#version 300 es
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
  vec2 p = (uv - 0.5) * vec2(u_res.x / u_res.y, 1.0);
  float a = u_t * TAU;

  // Dynamic smooth camera sway looking down the curved 3D tunnel
  vec2 camOffset = vec2(0.08 * sin(a), 0.06 * cos(a));
  vec2 q = p + camOffset;

  float r = length(q) + 0.0005;
  float ang = atan(q.y, q.x);

  // Depth coordinate flying continuously forward (integer speed = 100% seamless loop!)
  float z = 1.65 / r;
  float zFly = z - u_t * 10.0;

  // Slight organic 3D tunnel twist along depth
  float twist = ang + 0.12 * sin(z * 0.5 + a) + 0.25 * sin(a);

  // Palette: deep obsidian space -> electric sapphire -> neon cyan -> vivid magenta-violet
  vec3 colBg      = vec3(0.015, 0.012, 0.045);
  vec3 colCyan    = vec3(0.05, 0.88, 1.00);
  vec3 colMagenta = vec3(0.95, 0.16, 0.85);
  vec3 colViolet  = vec3(0.45, 0.22, 1.00);
  vec3 colWhite   = vec3(0.96, 0.99, 1.00);

  vec3 col = colBg;

  // 1. Glowing 3D neon tunnel rings rushing toward camera
  float ringPhase = fract(zFly * 0.5);
  float ringCore = smoothstep(0.055, 0.0, abs(ringPhase - 0.5));
  float ringGlow = exp(-10.0 * abs(ringPhase - 0.5));
  float colorMix = 0.5 + 0.5 * sin(zFly * 0.6283185 + a);
  vec3 ringCol = mix(colCyan, colMagenta, colorMix);

  // Depth attenuation (fade far center into bright vanishing horizon glow)
  float fog = exp(-0.14 * z);
  col += ringCol * ringGlow * 0.65 * fog;
  col += mix(ringCol, colWhite, 0.65) * ringCore * 1.15 * fog;

  // 2. Futuristic longitudinal cyber grid rails along tunnel walls
  float rails = abs(fract((twist / TAU) * 16.0) - 0.5);
  float railLine = smoothstep(0.032, 0.0, rails);
  float railGlow = exp(-16.0 * rails);
  vec3 railCol = mix(colViolet, colCyan, 0.5 + 0.5 * cos(twist * 2.0 + a));
  col += railCol * (railLine * 0.55 + railGlow * 0.25) * fog * smoothstep(0.05, 0.45, r);

  // 3. Secondary subtle geometric tech segments on tunnel wall
  float segZ = fract(zFly * 1.5);
  float segA = fract((twist / TAU) * 32.0);
  float cellId = hash(vec2(floor(zFly * 1.5), floor((twist / TAU) * 32.0)));
  float pulsePanel = smoothstep(0.76, 0.98, cellId) * smoothstep(0.45, 0.15, abs(segZ - 0.5)) * smoothstep(0.42, 0.15, abs(segA - 0.5));
  col += mix(colCyan, colMagenta, fract(cellId * 13.7)) * pulsePanel * 0.55 * fog;

  // 4. High-speed warp starlight streaks flying past the lens
  for (int i = 0; i < 36; i++) {
    float fi = float(i);
    float sAng = fract(sin(fi * 91.7) * 43758.5453) * TAU;
    float sRadBase = 0.12 + 0.45 * fract(sin(fi * 47.3) * 28461.1234);
    float sZ = fract(fract(sin(fi * 17.1) * 19283.7) - u_t * floor(1.0 + fract(fi * 0.37) * 2.0));
    // Perspective projection of streak
    float projR = sRadBase / (0.12 + sZ * 1.8);
    vec2 sp = vec2(cos(sAng), sin(sAng)) * projR;
    // Radial motion blur streak toward center
    vec2 dir = normalize(sp + 0.0001);
    vec2 rel = q - sp;
    float along = dot(rel, dir);
    float perp  = length(rel - dir * clamp(along, -0.09 * (1.0 - sZ), 0.02));
    float streak = smoothstep(0.006, 0.0, perp) * smoothstep(0.0, 0.25, sZ) * smoothstep(1.0, 0.1, sZ);
    vec3 sCol = (mod(fi, 2.0) < 0.5) ? colCyan : colMagenta;
    col += mix(sCol, colWhite, 0.55) * streak * 0.9;
  }

  // 5. Bright luminous vanishing-point core glow at tunnel horizon
  float horizon = exp(-4.8 * r);
  col += mix(colViolet, colCyan, 0.5 + 0.5 * sin(a)) * horizon * 1.15;
  col += colWhite * exp(-14.0 * r) * 0.85;

  // Cinematic tone mapping (ACES-like soft rolloff so highlights glow richly without clipping harshly)
  col = col / (1.0 + col * 0.45);
  col = pow(clamp(col, 0.0, 1.0), vec3(0.95));

  // Dithering for crisp 8-bit H.264 output
  float dither = (hash(gl_FragCoord.xy + fract(u_t * 100.0)) - 0.5) / 255.0;
  outColor = vec4(clamp(col + dither, 0.0, 1.0), 1.0);
}`;

// =========================================================================
// V24: 3D Rotating Digital Hologram Earth Globe & Global Data Arcs (Canvas 2D 3D Engine 4K)
// =========================================================================
function getDigitalGlobeHtml() {
  return `<!DOCTYPE html>
<html>
<head>
<style>
  html, body { margin: 0; padding: 0; overflow: hidden; background: #020817; }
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

// Globe positioned slightly left of center -> huge clean copy space on right for broadcast/corporate titles!
const CX = W * 0.40;
const CY = H * 0.50;
const R  = H * 0.37;

// Deterministic starfield with depth parallax
const stars = [];
for (let i = 0; i < 180; i++) {
  const s1 = Math.sin(i * 127.1 + 1.1) * 43758.5453;
  const s2 = Math.sin(i * 269.5 + 2.3) * 28461.1234;
  const s3 = Math.sin(i * 419.2 + 0.7) * 19283.7654;
  stars.push({
    x: s1 - Math.floor(s1),
    y: s2 - Math.floor(s2),
    r: 1.5 + (s3 - Math.floor(s3)) * 4.5,
    phase: (i * 1.13) % TAU,
    depth: 0.3 + (i % 5) * 0.2
  });
}

// Procedural continent mask (approximates realistic Earth landmass clusters on sphere!)
function isLand(lat, lon) {
  const n1 = Math.sin(lon * 2.1 + 0.4) * Math.cos(lat * 1.9 - 0.2);
  const n2 = Math.sin(lon * 4.3 - 1.2) * Math.sin(lat * 3.1 + 0.5) * 0.55;
  const n3 = Math.cos(lon * 7.1 + lat * 5.3) * 0.25;
  const polarPenalty = Math.abs(lat) > 1.22 ? -0.45 : 0.0;
  return (n1 + n2 + n3 + polarPenalty) > 0.14;
}

// Generate 1,400+ sphere grid points (brighter & denser on continents!)
const spherePts = [];
const latSteps = 34;
for (let i = 1; i < latSteps; i++) {
  const lat = -Math.PI / 2 + (i / latSteps) * Math.PI;
  const ringCount = Math.max(8, Math.round(Math.cos(lat) * 76));
  for (let j = 0; j < ringCount; j++) {
    const lon = (j / ringCount) * TAU;
    const land = isLand(lat, lon);
    spherePts.push({ lat, lon, land });
  }
}

// 12 Global Hub Cities & 14 Animated 3D Orbital Data Arcs connecting them
const hubs = [
  { lat:  0.70, lon: -1.30 }, // New York
  { lat:  0.90, lon:  0.00 }, // London
  { lat:  0.62, lon:  2.44 }, // Tokyo
  { lat:  0.02, lon:  1.81 }, // Singapore / Jakarta
  { lat:  0.44, lon:  0.96 }, // Dubai
  { lat: -0.59, lon:  2.64 }, // Sydney
  { lat: -0.41, lon: -0.81 }, // Sao Paulo
  { lat:  0.66, lon: -2.13 }, // San Francisco
  { lat:  0.84, lon:  0.23 }, // Frankfurt
  { lat:  0.39, lon:  1.99 }, // Hong Kong
  { lat:  0.33, lon:  1.27 }, // Mumbai
  { lat: -0.45, lon:  0.49 }, // Johannesburg
];

const arcs = [
  [0, 1], [1, 4], [4, 3], [3, 2], [2, 7], [7, 0],
  [1, 8], [8, 10], [10, 9], [9, 5], [0, 6], [6, 11], [11, 4], [2, 5]
];

function sphTo3D(lat, lon, rotY, tiltX) {
  const cl = Math.cos(lat);
  const x0 = cl * Math.sin(lon + rotY);
  const y0 = -Math.sin(lat);
  const z0 = cl * Math.cos(lon + rotY);
  // Apply axial tilt around X
  const ct = Math.cos(tiltX);
  const st = Math.sin(tiltX);
  const y1 = y0 * ct - z0 * st;
  const z1 = y0 * st + z0 * ct;
  return { x: x0, y: y1, z: z1 };
}

function project(v, scale = 1.0) {
  const persp = 3.2 / (3.2 - v.z * 0.75);
  return {
    x: CX + v.x * R * scale * persp,
    y: CY + v.y * R * scale * persp,
    z: v.z,
    persp
  };
}

window.renderFrame = function(t) {
  const a = t * TAU;
  const rotY = a; // exact 360-degree rotation -> 100% seamless loop!
  const tiltX = 0.24;

  // 1. Deep cinematic midnight space background
  const bg = ctx.createRadialGradient(CX, CY, R * 0.1, CX, CY, W * 0.85);
  bg.addColorStop(0.0, '#0a224a');
  bg.addColorStop(0.38, '#05122e');
  bg.addColorStop(1.0, '#010510');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Ambient parallax starfield
  for (const s of stars) {
    const sx = ((s.x * W + Math.sin(a) * 18 * s.depth) % W + W) % W;
    const sy = ((s.y * H + Math.cos(a) * 10 * s.depth) % H + H) % H;
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(a * 2.0 + s.phase));
    ctx.fillStyle = 'rgba(185, 232, 255, ' + (0.45 * tw).toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, TAU);
    ctx.fill();
  }

  // 3. Atmospheric Fresnel globe aura glow
  const aura = ctx.createRadialGradient(CX, CY, R * 0.72, CX, CY, R * 1.48);
  aura.addColorStop(0.0, 'rgba(14, 165, 233, 0.24)');
  aura.addColorStop(0.5, 'rgba(37, 99, 235, 0.14)');
  aura.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(CX, CY, R * 1.48, 0, TAU);
  ctx.fill();

  // Dark translucent holographic sphere core
  const core = ctx.createRadialGradient(CX - R * 0.25, CY - R * 0.25, R * 0.08, CX, CY, R);
  core.addColorStop(0.0, 'rgba(18, 65, 130, 0.52)');
  core.addColorStop(0.75, 'rgba(6, 25, 62, 0.78)');
  core.addColorStop(1.0, 'rgba(56, 189, 248, 0.42)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(CX, CY, R, 0, TAU);
  ctx.fill();

  // 4. Outer sleek orbital HUD telemetry rings (tilted ellipses)
  ctx.save();
  ctx.translate(CX, CY);
  ctx.rotate(-0.22);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, R * 1.24, R * 0.36, 0, 0, TAU);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(0, 0, R * 1.24, R * 0.36, 0, a, a + 1.4);
  ctx.stroke();
  ctx.restore();

  // 5. Subtle 3D wireframe latitude/longitude meridians
  ctx.lineWidth = 1.6;
  for (let m = 0; m < 12; m++) {
    const lon = (m / 12) * TAU;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.11)';
    ctx.beginPath();
    let started = false;
    for (let s = 0; s <= 40; s++) {
      const lat = -Math.PI / 2 + (s / 40) * Math.PI;
      const v = sphTo3D(lat, lon, rotY, tiltX);
      if (v.z > -0.1) {
        const p = project(v);
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
      } else {
        started = false;
      }
    }
    ctx.stroke();
  }

  // 6. Depth-sorted 3D holographic globe points (continents glow vivid cyan-white!)
  for (const pt of spherePts) {
    const v = sphTo3D(pt.lat, pt.lon, rotY, tiltX);
    const p = project(v);
    const front = (v.z + 1.0) * 0.5; // 0 = back, 1 = front
    if (pt.land) {
      const alpha = 0.08 + 0.88 * Math.pow(front, 1.8);
      const rad = (2.4 + 4.4 * front) * p.persp;
      ctx.fillStyle = 'rgba(103, 232, 249, ' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, TAU);
      ctx.fill();
    } else if (v.z > 0.0) {
      const alpha = 0.06 + 0.16 * front;
      ctx.fillStyle = 'rgba(59, 130, 246, ' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.2 * p.persp, 0, TAU);
      ctx.fill();
    }
  }

  // 7. Glowing 3D Orbital Data Arcs + Travelling Light Pulses between Global Hubs!
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  arcs.forEach(([iA, iB], idx) => {
    const hA = hubs[iA];
    const hB = hubs[iB];
    const vA = sphTo3D(hA.lat, hA.lon, rotY, tiltX);
    const vB = sphTo3D(hB.lat, hB.lon, rotY, tiltX);

    const steps = 28;
    const arcPts = [];
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      // Spherical interpolation + elevation lift
      const vx = vA.x * (1 - u) + vB.x * u;
      const vy = vA.y * (1 - u) + vB.y * u;
      const vz = vA.z * (1 - u) + vB.z * u;
      const len = Math.hypot(vx, vy, vz) || 1;
      const lift = 1.0 + 0.28 * Math.sin(u * Math.PI);
      const vNorm = { x: (vx / len) * lift, y: (vy / len) * lift, z: (vz / len) * lift };
      arcPts.push(project(vNorm));
    }

    // Only draw arcs mostly facing front
    const midZ = arcPts[14].z;
    if (midZ > -0.25) {
      const vis = Math.min(1, Math.max(0, (midZ + 0.25) / 0.8));
      const isGold = idx % 3 === 0;
      ctx.strokeStyle = isGold
        ? 'rgba(250, 204, 21, ' + (0.42 * vis).toFixed(3) + ')'
        : 'rgba(56, 189, 248, ' + (0.45 * vis).toFixed(3) + ')';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      arcPts.forEach((p, k) => { if (k === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
      ctx.stroke();

      // Travelling glowing data packet along the 3D arc (100% seamless loop!)
      const uPulse = (t * 2.0 + idx * 0.17) % 1.0;
      const pIdx = Math.min(steps, Math.floor(uPulse * steps));
      const pp = arcPts[pIdx];
      if (pp.z > -0.1) {
        const g = ctx.createRadialGradient(pp.x, pp.y, 0, pp.x, pp.y, 28);
        g.addColorStop(0.0, 'rgba(255, 255, 255, ' + (0.95 * vis).toFixed(3) + ')');
        g.addColorStop(0.35, isGold ? 'rgba(250, 204, 21, 0.7)' : 'rgba(34, 211, 238, 0.7)');
        g.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, 28, 0, TAU);
        ctx.fill();
      }
    }
  });

  // 8. Pulsing Hub City Beacons on front of globe
  hubs.forEach((h, idx) => {
    const v = sphTo3D(h.lat, h.lon, rotY, tiltX);
    if (v.z > 0.05) {
      const p = project(v);
      const pulse = 0.65 + 0.35 * Math.sin(a * 2.0 + idx * 1.3);
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 34 * pulse);
      g.addColorStop(0.0, 'rgba(255, 255, 255, 0.95)');
      g.addColorStop(0.3, 'rgba(56, 189, 248, 0.65)');
      g.addColorStop(1.0, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 34 * pulse, 0, TAU);
      ctx.fill();
    }
  });
  ctx.restore();
};
</script>
</body>
</html>`;
}

// =========================================================================
// V25: Cinematic Multi-Layer Glowing Soundwave / AI Voice Visualizer (WebGL2 4K)
// =========================================================================
const FRAG_AUDIO_AURORA = `#version 300 es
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

  // 1. Deep cinematic obsidian-indigo studio backdrop
  vec3 col = mix(vec3(0.025, 0.020, 0.075), vec3(0.008, 0.008, 0.024), length((uv - 0.5) * aspect));

  // Center-weighted voice/audio envelope (strongest in middle, tapers cleanly at edges)
  float env = pow(sin(uv.x * 3.14159265), 1.35);

  // 9 Layered luminous additive frequency ribbons (AI Voice / Audio Spectrum)
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float normI = fi / 8.0;

    // Rich harmonic multi-frequency wave modulation (100% seamless loop via integer multiples of a!)
    float freq1 = 3.0 + fi * 0.75;
    float freq2 = 7.0 + fi * 1.1;
    float speed1 = (mod(fi, 2.0) < 0.5 ? 1.0 : -1.0) * (1.0 + floor(mod(fi, 3.0)));
    float speed2 = (mod(fi, 2.0) < 0.5 ? -2.0 : 2.0);

    float amp = (0.14 + 0.05 * sin(a * 2.0 + fi * 0.9)) * env * (1.0 - abs(normI - 0.5) * 0.55);
    float wave = sin(uv.x * freq1 * 3.14159 + a * speed1 + fi * 0.8) * 0.62
               + cos(uv.x * freq2 * 3.14159 + a * speed2 - fi * 1.3) * 0.38;

    float yWave = 0.50 + wave * amp;
    float dist = abs(uv.y - yWave);

    // Vivid neon spectrum palette: electric cyan -> cobalt -> vivid violet -> hot magenta
    vec3 c1 = vec3(0.05, 0.92, 1.00);
    vec3 c2 = vec3(0.38, 0.45, 1.00);
    vec3 c3 = vec3(0.96, 0.20, 0.82);
    vec3 waveCol = mix(mix(c1, c2, clamp(uv.x * 1.3 - 0.1 + normI * 0.2, 0.0, 1.0)),
                       c3,
                       clamp(normI * 0.85 + 0.25 * sin(a + uv.x * 4.0), 0.0, 1.0));

    // Crisp luminous core + rich volumetric bloom
    float core = smoothstep(0.0045, 0.0, dist);
    float midGlow = exp(-36.0 * dist);
    float wideBloom = exp(-9.5 * dist);

    col += waveCol * wideBloom * 0.16;
    col += waveCol * midGlow * 0.48;
    col += mix(waveCol, vec3(1.0), 0.72) * core * 0.82;
  }

  // Subtle horizontal specular reflection glow along center axis
  float axisGlow = exp(-28.0 * abs(uv.y - 0.5)) * env;
  col += vec3(0.25, 0.75, 1.0) * axisGlow * 0.22;

  // 2. Reactive luminous micro-particles drifting off the soundwave crests
  for (int i = 0; i < 40; i++) {
    float fi = float(i);
    float rx = fract(sin(fi * 91.7) * 43758.5453);
    float ry = 0.25 + 0.50 * fract(sin(fi * 47.3) * 28461.1234);
    float spd = floor(1.0 + fract(fi * 0.31) * 2.0);
    vec2 pos = vec2(
      fract(rx + u_t * 0.12 * spd),
      ry + 0.06 * sin(a * 2.0 + fi * 1.9)
    );
    vec2 d = (uv - pos) * aspect;
    float r = 0.003 + 0.012 * fract(fi * 0.67);
    float glow = smoothstep(r, r * 0.1, length(d));
    float tw = 0.4 + 0.6 * sin(a * 2.0 + fi * 3.1);
    vec3 pCol = mix(vec3(0.1, 0.9, 1.0), vec3(0.95, 0.3, 0.85), fract(fi * 0.43));
    col += pCol * glow * tw * 0.55;
  }

  // Cinematic ACES-like rolloff for rich glowing neon without harsh clipping
  col = col / (1.0 + col * 0.42);
  col = pow(clamp(col, 0.0, 1.0), vec3(0.96));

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
  { id: 'V23', filename: 'V23_3d_cyber_neon_light_tunnel_4k.mp4',       html: getWebGLHtml(FRAG_CYBER_TUNNEL) },
  { id: 'V24', filename: 'V24_3d_digital_earth_globe_network_4k.mp4',    html: getDigitalGlobeHtml() },
  { id: 'V25', filename: 'V25_cinematic_glowing_soundwave_aurora_4k.mp4', html: getWebGLHtml(FRAG_AUDIO_AURORA) },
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
  console.log('\nAll 3 Batch 07 Cinematic 3D 4K videos rendered successfully!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
