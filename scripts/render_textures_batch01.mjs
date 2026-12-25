import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

// 5400x3600 = 19.44 MP (standard 3:2 DSLR ratio, razor sharp, well above Adobe Stock 4 MP minimum)
const WIDTH = 5400;
const HEIGHT = 3600;

const OUT_DIR = path.resolve('02_production/photo_batch_01');
fs.mkdirSync(OUT_DIR, { recursive: true });

const CHROME_PATH = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

if (!CHROME_PATH) throw new Error('Chrome or Edge executable not found.');

const VERT = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const NOISE_LIB = `
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 6; i++) {
    v += a * noise(p);
    p = m * p * 2.02 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

float scratches(vec2 p) {
  float s = 0.0;
  for (int i = 0; i < 4; i++) {
    float ang = float(i) * 0.78 + 0.25;
    mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
    vec2 q = rot * p;
    float line = noise(vec2(q.x * 14.0, q.y * 260.0));
    s += smoothstep(0.78, 0.96, line) * 0.25;
  }
  return s;
}
`;

// =========================================================================
// P01: Industrial Diamond Tread Plate Steel Texture (ATM @microstock.indonesia)
// =========================================================================
const FRAG_P01_DIAMOND_PLATE = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;
uniform vec2 u_res;
${NOISE_LIB}

float diamondHeight(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p) - 0.5;
  float parity = mod(cell.x + cell.y, 2.0);
  float ang = (parity < 0.5) ? 0.785398 : -0.785398; // +45 / -45 deg alternating lugs
  mat2 r = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  vec2 q = r * f;

  // Classic crisp stamped steel almond-diamond tread lug
  vec2 s = vec2(q.x / 0.37, q.y / 0.112);
  float d = length(s);
  // Sharp stamped outer shoulder (narrow bevel -> razor-sharp at 100% zoom!)
  float outerBevel = smoothstep(1.0, 0.84, d);
  // Crisp tapered ridge along the center spine of the diamond lug
  float spine = clamp(1.0 - abs(s.y) * 0.92, 0.0, 1.0) * smoothstep(1.0, 0.25, abs(s.x));
  return clamp(outerBevel * (0.58 + 0.42 * spine), 0.0, 1.0);
}

void main() {
  vec2 aspect = vec2(u_res.x / u_res.y, 1.0);
  vec2 uv = v_uv * aspect;
  vec2 p = uv * 11.5;

  // High-precision normal map (tight eps for crisp machined edge at 5400x3600)
  float eps = 0.0025;
  float hC = diamondHeight(p);
  float hX = diamondHeight(p + vec2(eps, 0.0));
  float hY = diamondHeight(p + vec2(0.0, eps));

  // Authentic rolled-steel micro-grain & subtle metallic pitting (no artificial grid scratches!)
  float macroPatina = fbm(uv * 8.5);
  float midGrain = fbm(uv * 68.0);
  float fineSteel = noise(uv * 420.0) * 0.55 + noise(uv * 950.0) * 0.45;
  float rolledBrush = noise(vec2(uv.x * 24.0, uv.y * 620.0));

  float mEps = 0.0005;
  float fX = noise((uv + vec2(mEps, 0.0)) * 420.0);
  float fY = noise((uv + vec2(0.0, mEps)) * 420.0);

  vec3 N = normalize(vec3(
    (hC - hX) * 4.2 + (fineSteel - fX) * 0.18,
    (hC - hY) * 4.2 + (fineSteel - fY) * 0.18 + (rolledBrush - 0.5) * 0.08,
    1.0
  ));

  // Crisp studio overhead directional + cool secondary fill light
  vec3 V = normalize(vec3(0.0, 0.0, 1.0));
  vec3 L1 = normalize(vec3(-0.52, 0.64, 0.84));
  vec3 L2 = normalize(vec3(0.62, -0.44, 0.62));

  float diff1 = max(dot(N, L1), 0.0);
  float diff2 = max(dot(N, L2), 0.0);
  vec3 H1 = normalize(L1 + V);
  vec3 H2 = normalize(L2 + V);

  // Sharp metallic specular on stamped lugs, realistic satin steel base
  float rough = mix(0.36, 0.12, hC) + macroPatina * 0.10;
  float spec1 = pow(max(dot(N, H1), 0.0), mix(24.0, 96.0, 1.0 - rough));
  float spec2 = pow(max(dot(N, H2), 0.0), 32.0);

  // Tight crisp contact AO right at the stamped lug base seam
  float seamAO = 1.0 - smoothstep(0.01, 0.14, hC) * (1.0 - smoothstep(0.14, 0.42, hC)) * 0.46;

  // Authentic cool rolled-steel albedo
  vec3 baseSteel = mix(vec3(0.34, 0.37, 0.40), vec3(0.58, 0.61, 0.65), macroPatina * 0.50 + midGrain * 0.30 + rolledBrush * 0.20);
  baseSteel = mix(baseSteel, vec3(0.78, 0.81, 0.85), hC * 0.42);
  baseSteel *= (0.94 + 0.12 * fineSteel);

  // Natural overhead studio light falloff across the steel plate
  float studioGrad = 0.74 + 0.34 * smoothstep(1.25, 0.1, length(v_uv - vec2(0.35, 0.68)));

  vec3 col = baseSteel * (0.26 + 0.64 * diff1 + 0.22 * diff2) * seamAO * studioGrad;
  col += vec3(0.96, 0.98, 1.0) * spec1 * (0.58 + 0.52 * hC);
  col += vec3(0.68, 0.76, 0.86) * spec2 * 0.24;

  col = col / (1.0 + col * 0.20);
  float dither = (hash21(gl_FragCoord.xy) - 0.5) / 255.0;
  outColor = vec4(clamp(col + dither, 0.0, 1.0), 1.0);
}`;

// =========================================================================
// P02: Dark Gunmetal Carbon Fiber 2x2 Twill Weave Texture
// =========================================================================
const FRAG_P02_CARBON_FIBER = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;
uniform vec2 u_res;
${NOISE_LIB}

void main() {
  vec2 aspect = vec2(u_res.x / u_res.y, 1.0);
  vec2 uv = v_uv * aspect;
  // Crisp carbon weave scale
  vec2 p = uv * 38.0;

  vec2 cell = floor(p);
  vec2 f = fract(p);

  // 2x2 diagonal twill weave pattern
  float diag = mod(cell.x + cell.y, 4.0);
  bool isHoriz = (diag < 2.0);

  // Fiber bundle curvature + fine micro-strands along weave direction
  float archX = sin(f.x * 3.14159265);
  float archY = sin(f.y * 3.14159265);
  float strand, arch, bevel;
  vec3 N;

  if (isHoriz) {
    strand = 0.5 + 0.5 * sin(f.y * 6.28318 * 7.0);
    arch = archX;
    bevel = smoothstep(0.0, 0.14, f.y) * smoothstep(1.0, 0.86, f.y);
    N = normalize(vec3(cos(f.x * 3.14159) * 0.65, (f.y - 0.5) * 0.35 + (strand - 0.5) * 0.15, 1.0));
  } else {
    strand = 0.5 + 0.5 * sin(f.x * 6.28318 * 7.0);
    arch = archY;
    bevel = smoothstep(0.0, 0.14, f.x) * smoothstep(1.0, 0.86, f.x);
    N = normalize(vec3((f.x - 0.5) * 0.35 + (strand - 0.5) * 0.15, cos(f.y * 3.14159) * 0.65, 1.0));
  }

  vec3 L = normalize(vec3(-0.45, 0.60, 0.82));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);

  float diff = max(dot(N, L), 0.0);
  // Anisotropic sheen difference between horizontal & vertical carbon bundles
  float anisoSpec = pow(max(dot(N, H), 0.0), isHoriz ? 44.0 : 24.0);
  float clearCoat = pow(max(dot(vec3(0.0, 0.0, 1.0), H), 0.0), 12.0) * 0.08;

  // Deep automotive gunmetal-graphite base
  vec3 baseCol = isHoriz ? vec3(0.075, 0.082, 0.095) : vec3(0.048, 0.052, 0.062);
  baseCol *= (0.78 + 0.28 * arch) * (0.45 + 0.55 * bevel);
  baseCol += vec3(0.025) * strand * arch;

  // Dramatic studio diagonal spotlight across carbon surface
  float spot = 0.65 + 0.45 * exp(-2.2 * length(v_uv - vec2(0.32, 0.66)));
  vec3 col = baseCol * (0.35 + 0.95 * diff) * spot;
  col += vec3(0.55, 0.60, 0.68) * anisoSpec * (isHoriz ? 0.42 : 0.24) * bevel * spot;
  col += vec3(0.35, 0.40, 0.48) * clearCoat;

  col = col / (1.0 + col * 0.25);
  float dither = (hash21(gl_FragCoord.xy) - 0.5) / 255.0;
  outColor = vec4(clamp(col + dither, 0.0, 1.0), 1.0);
}`;

// =========================================================================
// P03: Perforated Brushed Aluminum Sheet Metal Texture
// =========================================================================
const FRAG_P03_PERFORATED_ALUMINUM = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;
uniform vec2 u_res;
${NOISE_LIB}

void main() {
  vec2 aspect = vec2(u_res.x / u_res.y, 1.0);
  vec2 uv = v_uv * aspect;

  // Hexagonal perforated hole grid
  vec2 scale = vec2(22.0, 22.0);
  vec2 p = uv * scale;
  vec2 r = vec2(1.0, 1.7320508);
  vec2 h = r * 0.5;
  vec2 a = mod(p, r) - h;
  vec2 b = mod(p - h, r) - h;
  vec2 gv = (dot(a, a) < dot(b, b)) ? a : b;

  float dist = length(gv);
  float holeR = 0.295;

  // Crisp machined bevel ring around every circular perforation
  float isMetal = smoothstep(holeR - 0.012, holeR + 0.012, dist);
  float bevelMask = smoothstep(holeR + 0.065, holeR + 0.005, dist) * isMetal;
  vec2 bevelDir = normalize(gv + vec2(1e-5));

  // Fine horizontal brushed aluminum grain
  float brush = noise(vec2(uv.x * 16.0, uv.y * 780.0)) * 0.65
              + noise(vec2(uv.x * 42.0, uv.y * 1400.0)) * 0.35;
  float macro = fbm(uv * 5.0);

  vec3 N = normalize(vec3(
    -bevelDir.x * bevelMask * 0.85,
    -bevelDir.y * bevelMask * 0.85 + (brush - 0.5) * 0.14,
    1.0
  ));

  vec3 L = normalize(vec3(-0.5, 0.65, 0.85));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);

  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 36.0);

  // Clean architectural brushed aluminum silver
  vec3 alum = mix(vec3(0.62, 0.65, 0.68), vec3(0.84, 0.86, 0.89), brush * 0.7 + macro * 0.3);
  float sheen = 0.80 + 0.25 * sin((v_uv.x * 1.4 - v_uv.y * 0.6) * 3.14159);
  vec3 metalCol = alum * (0.38 + 0.65 * diff) * sheen + vec3(0.95, 0.97, 1.0) * spec * 0.45;

  // Deep dark recessed cavity inside each perforation with subtle bottom rim bounce
  float cavityGrad = smoothstep(holeR, 0.0, dist);
  vec3 holeCol = mix(vec3(0.06, 0.07, 0.08), vec3(0.018, 0.022, 0.028), cavityGrad);
  // Subtle inner metallic thickness rim on bottom-right edge of hole
  float innerRim = smoothstep(holeR - 0.06, holeR, dist) * max(dot(bevelDir, vec2(0.55, -0.65)), 0.0);
  holeCol += vec3(0.32, 0.35, 0.38) * innerRim;

  vec3 col = mix(holeCol, metalCol, isMetal);
  col = col / (1.0 + col * 0.18);
  float dither = (hash21(gl_FragCoord.xy) - 0.5) / 255.0;
  outColor = vec4(clamp(col + dither, 0.0, 1.0), 1.0);
}`;

// =========================================================================
// P04: Corrugated Galvanized Steel Metal Sheet Texture
// =========================================================================
const FRAG_P04_CORRUGATED_STEEL = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;
uniform vec2 u_res;
${NOISE_LIB}

// Voronoi crystal spangle pattern characteristic of galvanized zinc steel
float spangle(vec2 p) {
  vec2 n = floor(p);
  vec2 f = fract(p);
  float md = 8.0;
  float id = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = vec2(hash21(n + g), hash21(n + g + vec2(19.3, 47.1)));
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < md) {
        md = d;
        id = hash21(n + g + vec2(71.7, 13.4));
      }
    }
  }
  return id;
}

void main() {
  vec2 aspect = vec2(u_res.x / u_res.y, 1.0);
  vec2 uv = v_uv * aspect;

  // Crisp vertical industrial corrugated ribs (trapezoidal-sinusoidal blend)
  float freq = 14.0;
  float phase = uv.x * freq * 6.2831853;
  float wave = sin(phase);
  // Slope derivative for realistic cylindrical shadow & highlight on ribs
  float dWave = cos(phase);

  // Galvanized zinc crystal spangles + fine micro weathering
  float zinc1 = spangle(uv * 34.0);
  float zinc2 = spangle(uv * 68.0);
  float wear = fbm(uv * 11.0);
  float vertGrain = noise(vec2(uv.x * 120.0, uv.y * 14.0));

  vec3 N = normalize(vec3(
    dWave * 1.15 + (zinc1 - 0.5) * 0.12,
    (wear - 0.5) * 0.14 + (zinc2 - 0.5) * 0.08,
    1.0
  ));

  vec3 L1 = normalize(vec3(-0.72, 0.35, 0.65));
  vec3 L2 = normalize(vec3(0.65, -0.20, 0.55));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H1 = normalize(L1 + V);

  float diff1 = max(dot(N, L1), 0.0);
  float diff2 = max(dot(N, L2), 0.0);
  float spec = pow(max(dot(N, H1), 0.0), mix(24.0, 62.0, zinc1));

  // Deep valley ambient occlusion inside corrugated troughs
  float ao = 0.62 + 0.38 * (0.5 + 0.5 * wave);

  // Cool industrial galvanized zinc-steel palette
  vec3 zincCol = mix(vec3(0.42, 0.45, 0.49), vec3(0.68, 0.72, 0.76), zinc1 * 0.45 + wear * 0.35 + vertGrain * 0.2);
  vec3 col = zincCol * (0.24 + 0.68 * diff1 + 0.24 * diff2) * ao;
  col += vec3(0.92, 0.96, 1.0) * spec * (0.35 + 0.35 * zinc2) * ao;

  // Subtle top-down natural studio gradient
  col *= 0.85 + 0.22 * (1.0 - v_uv.y * 0.5);

  col = col / (1.0 + col * 0.22);
  float dither = (hash21(gl_FragCoord.xy) - 0.5) / 255.0;
  outColor = vec4(clamp(col + dither, 0.0, 1.0), 1.0);
}`;

// =========================================================================
// P05: Luxury Brushed Copper-Bronze Hexagonal Embossed Metal Plate Texture
// =========================================================================
const FRAG_P05_COPPER_HEX = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;
uniform vec2 u_res;
${NOISE_LIB}

float hexDist(vec2 p) {
  p = abs(p);
  return max(dot(p, normalize(vec2(1.0, 1.7320508))), p.x);
}

float hexPlateHeight(vec2 p) {
  vec2 r = vec2(1.0, 1.7320508);
  vec2 h = r * 0.5;
  vec2 a = mod(p, r) - h;
  vec2 b = mod(p - h, r) - h;
  vec2 gv = (dot(a, a) < dot(b, b)) ? a : b;
  float d = hexDist(gv);
  // Raised chamfered hexagonal metallic tiles with crisp recessed grout channel
  return smoothstep(0.485, 0.405, d);
}

void main() {
  vec2 aspect = vec2(u_res.x / u_res.y, 1.0);
  vec2 uv = v_uv * aspect;
  vec2 p = uv * 11.0;

  float eps = 0.007;
  float hC = hexPlateHeight(p);
  float hX = hexPlateHeight(p + vec2(eps, 0.0));
  float hY = hexPlateHeight(p + vec2(0.0, eps));

  // Fine diagonal brushed bronze/copper micro-grain
  float brush = noise(vec2((uv.x + uv.y) * 22.0, (uv.x - uv.y) * 620.0));
  float patina = fbm(uv * 8.0);
  float scr = scratches(uv * 1.8);

  vec3 N = normalize(vec3(
    (hC - hX) * 3.0 + (brush - 0.5) * 0.14,
    (hC - hY) * 3.0 + (brush - 0.5) * 0.14,
    1.0
  ));

  vec3 L1 = normalize(vec3(-0.55, 0.65, 0.80));
  vec3 L2 = normalize(vec3(0.65, -0.50, 0.60));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H1 = normalize(L1 + V);
  vec3 H2 = normalize(L2 + V);

  float diff1 = max(dot(N, L1), 0.0);
  float diff2 = max(dot(N, L2), 0.0);
  float spec1 = pow(max(dot(N, H1), 0.0), 42.0);
  float spec2 = pow(max(dot(N, H2), 0.0), 22.0);

  // Rich warm brushed copper & architectural bronze metallic albedo
  vec3 copperDark = vec3(0.28, 0.14, 0.08);
  vec3 copperMid  = vec3(0.66, 0.37, 0.22);
  vec3 copperHi   = vec3(0.95, 0.68, 0.48);

  vec3 baseCol = mix(copperDark, copperMid, 0.35 + 0.65 * hC);
  baseCol = mix(baseCol, copperHi, brush * 0.28 + patina * 0.18);
  baseCol += vec3(0.18, 0.12, 0.08) * scr * hC;

  float ao = 0.42 + 0.58 * hC;
  float spot = 0.72 + 0.36 * exp(-1.8 * length(v_uv - vec2(0.38, 0.64)));

  vec3 col = baseCol * (0.28 + 0.68 * diff1 + 0.24 * diff2) * ao * spot;
  col += vec3(1.0, 0.80, 0.62) * spec1 * 0.68 * (0.3 + 0.7 * hC) * spot;
  col += vec3(0.85, 0.52, 0.34) * spec2 * 0.22;

  col = col / (1.0 + col * 0.24);
  float dither = (hash21(gl_FragCoord.xy) - 0.5) / 255.0;
  outColor = vec4(clamp(col + dither, 0.0, 1.0), 1.0);
}`;

function buildHtml(fragSrc) {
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
const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
if (!gl) throw new Error('WebGL2 not available');
function compile(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}
const prog = gl.createProgram();
gl.attachShader(prog, compile(gl.VERTEX_SHADER, ${JSON.stringify(VERT)}));
gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, ${JSON.stringify(fragSrc)}));
gl.linkProgram(prog);
if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
gl.useProgram(prog);
const buf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, buf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
const loc = gl.getAttribLocation(prog, 'a_pos');
gl.enableVertexAttribArray(loc);
gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
gl.viewport(0, 0, ${WIDTH}, ${HEIGHT});
gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), ${WIDTH}, ${HEIGHT});
gl.drawArrays(gl.TRIANGLES, 0, 6);
gl.finish();
window.READY = true;
</script>
</body>
</html>`;
}

const ITEMS = [
  { id: 'P01', file: 'P01_diamond_tread_plate_steel_texture.jpg', frag: FRAG_P01_DIAMOND_PLATE },
  { id: 'P02', file: 'P02_dark_gunmetal_carbon_fiber_weave_texture.jpg', frag: FRAG_P02_CARBON_FIBER },
  { id: 'P03', file: 'P03_perforated_brushed_aluminum_sheet_texture.jpg', frag: FRAG_P03_PERFORATED_ALUMINUM },
  { id: 'P04', file: 'P04_corrugated_galvanized_metal_sheet_texture.jpg', frag: FRAG_P04_CORRUGATED_STEEL },
  { id: 'P05', file: 'P05_copper_bronze_hex_mesh_metal_texture.jpg', frag: FRAG_P05_COPPER_HEX },
];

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

  const targetIds = process.argv.slice(2).map((s) => s.toUpperCase());
  const activeItems = targetIds.length > 0 ? ITEMS.filter((i) => targetIds.includes(i.id)) : ITEMS;

  try {
    for (const item of activeItems) {
      const t0 = Date.now();
      const page = await browser.newPage();
      await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
      await page.setContent(buildHtml(item.frag), { waitUntil: 'load' });
      await page.waitForFunction(() => window.READY === true);
      const outPath = path.join(OUT_DIR, item.file);
      await page.screenshot({ path: outPath, type: 'jpeg', quality: 97 });
      await page.close();
      const mb = (fs.statSync(outPath).size / (1024 * 1024)).toFixed(2);
      console.log(`[${item.id}] Rendered ${item.file} (${WIDTH}x${HEIGHT} = 19.4MP, ${mb} MB) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    }
  } finally {
    await browser.close();
  }
  console.log('\nAll 5 Photo Batch 01 PBR Industrial Metal Textures rendered!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
