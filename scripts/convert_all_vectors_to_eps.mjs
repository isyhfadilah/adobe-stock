import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const startBatch = process.argv[2] ? Number(process.argv[2]) : null;
const endBatch = process.argv[3] ? Number(process.argv[3]) : startBatch;
const rangeTag = startBatch !== null ? `_b${String(startBatch).padStart(2, '0')}_${String(endBatch).padStart(2, '0')}` : '';

const INKSCAPE = 'C:\\Program Files\\Inkscape\\bin\\inkscape.com';
const PROD_DIR = path.resolve('02_production/vectors');
const TMP_SVG_DIR = path.resolve(`02_production/exports/eps_shutterstock_vecteezy/tmp_flat_svg${rangeTag}`);
const OUT_EPS_DIR = path.resolve(`02_production/exports/eps_shutterstock_vecteezy/vectors_eps${rangeTag}`);

fs.mkdirSync(TMP_SVG_DIR, { recursive: true });
fs.mkdirSync(OUT_EPS_DIR, { recursive: true });

function hexToRgb(hex) {
  let h = hex.replace('#', '').trim();
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (h.length !== 6) return null;
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function rgbToHex(r, g, b) {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  );
}

function blendHex(fgHex, bgHex, alpha) {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  if (!fg || !bg) return fgHex;
  return rgbToHex(
    fg[0] * alpha + bg[0] * (1 - alpha),
    fg[1] * alpha + bg[1] * (1 - alpha),
    fg[2] * alpha + bg[2] * (1 - alpha)
  );
}

function hasFullCanvasBackground(svg) {
  return /<rect[^>]*width="3000"[^>]*height="2000"/i.test(svg) ||
         /<rect[^>]*height="2000"[^>]*width="3000"/i.test(svg) ||
         /<rect[^>]*width="100%"[^>]*height="100%"/i.test(svg);
}

function detectBgHex(svg) {
  const bgGroup = svg.match(/<g[^>]*id="background"[\s\S]*?<\/g>/i);
  if (bgGroup) {
    const solid = bgGroup[0].match(/fill="(#[0-9a-fA-F]{3,6})"/);
    if (solid) return solid[1];
    const gradId = bgGroup[0].match(/fill="url\(#([^)]+)\)"/);
    if (gradId) {
      const gradRegex = new RegExp(
        `<(?:linear|radial)Gradient[^>]*id="${gradId[1]}"[\\s\\S]*?<\\/(?:linear|radial)Gradient>`,
        'i'
      );
      const gm = svg.match(gradRegex);
      if (gm) {
        const stops = [...gm[0].matchAll(/stop-color="(#[0-9a-fA-F]{3,6})"/g)];
        if (stops.length > 0) return stops[Math.floor(stops.length / 2)][1];
      }
    }
  }
  const fullRect = svg.match(/<rect[^>]*width="3000"[^>]*height="2000"[^>]*>/i);
  if (fullRect) {
    const solid = fullRect[0].match(/fill="(#[0-9a-fA-F]{3,6})"/);
    if (solid) return solid[1];
  }
  return '#ffffff';
}

function flattenSvgForShutterstockEps(svg) {
  const bgHex = detectBgHex(svg);
  let out = svg;

  // 1. Scale root SVG to 4800x3200 px (3600x2400 pt at 72 DPI = 8.64 MP, guaranteed within Shutterstock 4-25 MP)
  out = out.replace(/<svg\b([^>]*)>/i, (match, attrs) => {
    let a = attrs;
    if (/\bwidth="[^"]*"/i.test(a)) {
      a = a.replace(/\bwidth="[^"]*"/i, 'width="4800"');
    } else {
      a += ' width="4800"';
    }
    if (/\bheight="[^"]*"/i.test(a)) {
      a = a.replace(/\bheight="[^"]*"/i, 'height="3200"');
    } else {
      a += ' height="3200"';
    }
    if (!/\bviewBox="[^"]*"/i.test(a)) {
      a += ' viewBox="0 0 3000 2000"';
    }
    return `<svg${a}>`;
  });

  // 2. For isolated transparent vectors without a full-canvas background rect, insert a clean 1-click-deletable white bg
  if (!hasFullCanvasBackground(out)) {
    const bgRect = '\n  <rect id="eps_white_bg" x="0" y="0" width="3000" height="2000" fill="#ffffff"/>\n';
    if (/<\/defs>/i.test(out)) {
      out = out.replace(/<\/defs>/i, `</defs>${bgRect}`);
    } else {
      out = out.replace(/(<svg\b[^>]*>)/i, `$1${bgRect}`);
    }
  }

  // 3. Remove any <filter> definitions and filter="..." references (zero raster filters)
  out = out.replace(/<filter[\s\S]*?<\/filter>/gi, '');
  out = out.replace(/\sfilter="[^"]*"/gi, '');

  // 4. Flatten stop-opacity on gradient stops
  out = out.replace(/<stop\b([^>]*?)\/?>/gi, (match, attrs) => {
    const opMatch = attrs.match(/\bstop-opacity="([^"]+)"/i);
    if (!opMatch) return match;
    const alpha = parseFloat(opMatch[1]);
    let newAttrs = attrs.replace(/\s*\bstop-opacity="[^"]*"/gi, '');
    if (alpha < 1) {
      const colMatch = newAttrs.match(/\bstop-color="(#[0-9a-fA-F]{3,6})"/i);
      if (colMatch) {
        const blended = blendHex(colMatch[1], bgHex, alpha);
        newAttrs = newAttrs.replace(/\bstop-color="#[0-9a-fA-F]{3,6}"/i, `stop-color="${blended}"`);
      }
    }
    return match.endsWith('/>') ? `<stop${newAttrs}/>` : `<stop${newAttrs}>`;
  });

  // 5. Flatten opacity / fill-opacity / stroke-opacity on shape elements
  out = out.replace(/<(rect|circle|ellipse|line|polyline|polygon|path)\b([^>]*?)\/>/gi, (match, tag, attrs) => {
    const opM = attrs.match(/\bopacity="([^"]+)"/i);
    const fopM = attrs.match(/\bfill-opacity="([^"]+)"/i);
    const sopM = attrs.match(/\bstroke-opacity="([^"]+)"/i);
    if (!opM && !fopM && !sopM) return match;

    const baseOp = opM ? parseFloat(opM[1]) : 1;
    const fillOp = (fopM ? parseFloat(fopM[1]) : 1) * baseOp;
    const strokeOp = (sopM ? parseFloat(sopM[1]) : 1) * baseOp;

    if (Math.max(fillOp, strokeOp) < 0.14) {
      return '';
    }

    let newAttrs = attrs
      .replace(/\s*\bopacity="[^"]*"/gi, '')
      .replace(/\s*\bfill-opacity="[^"]*"/gi, '')
      .replace(/\s*\bstroke-opacity="[^"]*"/gi, '');

    if (fillOp < 0.99) {
      const fillM = newAttrs.match(/\bfill="(#[0-9a-fA-F]{3,6})"/i);
      if (fillM) {
        const blended = blendHex(fillM[1], bgHex, fillOp);
        newAttrs = newAttrs.replace(/\bfill="#[0-9a-fA-F]{3,6}"/i, `fill="${blended}"`);
      }
    }
    if (strokeOp < 0.99) {
      const strokeM = newAttrs.match(/\bstroke="(#[0-9a-fA-F]{3,6})"/i);
      if (strokeM) {
        const blended = blendHex(strokeM[1], bgHex, strokeOp);
        newAttrs = newAttrs.replace(/\bstroke="#[0-9a-fA-F]{3,6}"/i, `stroke="${blended}"`);
      }
    }
    return `<${tag}${newAttrs}/>`;
  });

  // 6. Strip any remaining opacity on container/text tags (prevents Cairo raster group compositing)
  out = out.replace(/\s*\b(?:opacity|fill-opacity|stroke-opacity)="[^"]*"/gi, '');

  return out;
}

// Gather SVGs across requested vector_batch_XX folders
const batchDirs = fs
  .readdirSync(PROD_DIR)
  .filter((d) => {
    const m = d.match(/^vector_batch_(\d+)$/i);
    if (!m) return false;
    if (startBatch === null) return true;
    const n = Number(m[1]);
    return n >= startBatch && n <= endBatch;
  })
  .sort();

const jobs = [];
for (const dir of batchDirs) {
  const fullDir = path.join(PROD_DIR, dir);
  const files = fs.readdirSync(fullDir).filter((f) => f.toLowerCase().endsWith('.svg')).sort();
  for (const file of files) {
    const srcSvg = path.join(fullDir, file);
    const base = path.basename(file, '.svg');
    const flatSvg = path.join(TMP_SVG_DIR, `${base}.svg`);
    const outEps = path.join(OUT_EPS_DIR, `${base}.eps`);

    const raw = fs.readFileSync(srcSvg, 'utf8');
    fs.writeFileSync(flatSvg, flattenSvgForShutterstockEps(raw), 'utf8');
    jobs.push({ base, flatSvg, outEps });
  }
}

console.log(`Prepared ${jobs.length} flattened SVGs. Running Inkscape shell batch export...`);

// Build Inkscape --shell script (single Inkscape startup for all 70 files!)
const shellCommands = jobs
  .map((j) => {
    const inP = j.flatSvg.replace(/\\/g, '/');
    const outP = j.outEps.replace(/\\/g, '/');
    return `file-open:${inP}; export-type:eps; export-ps-level:3; export-text-to-path; export-ignore-filters; export-filename:${outP}; export-do; file-close`;
  })
  .join('\n') + '\nquit\n';

const res = spawnSync(INKSCAPE, ['--shell'], {
  input: shellCommands,
  encoding: 'utf8',
  maxBuffer: 50 * 1024 * 1024,
});

if (res.error) {
  console.error('Inkscape error:', res.error);
  process.exit(1);
}

// Verify all 70 EPS files for Shutterstock compliance
let passed = 0;
let issues = [];

for (const j of jobs) {
  if (!fs.existsSync(j.outEps)) {
    issues.push(`${j.base}.eps -> MISSING`);
    continue;
  }
  const sizeBytes = fs.statSync(j.outEps).size;
  const sizeKB = (sizeBytes / 1024).toFixed(1);
  const content = fs.readFileSync(j.outEps, 'latin1');

  // Check bitmap usage AFTER %%EndProlog (ignore prolog helper definitions)
  const bodyIdx = content.indexOf('%%EndProlog');
  const body = bodyIdx >= 0 ? content.slice(bodyIdx) : content;
  const hasBitmapInBody = /\bcairo_image\b|\bcairo_imagemask\b|\bcolorimage\b|\/DataSource\b/.test(body);

  // Parse %%BoundingBox: x1 y1 x2 y2
  const bbMatch = content.match(/^%%BoundingBox:\s*(-?\d+)\s+(-?\d+)\s+(-?\d+)\s+(-?\d+)/m);
  let mp = 0;
  let bbStr = 'none';
  if (bbMatch) {
    const w = Number(bbMatch[3]) - Number(bbMatch[1]);
    const h = Number(bbMatch[4]) - Number(bbMatch[2]);
    mp = (w * h) / 1_000_000;
    bbStr = `${w}x${h}pt (${mp.toFixed(2)}MP)`;
  }

  if (hasBitmapInBody || mp < 4.0 || mp > 25.0 || sizeBytes < 2000) {
    issues.push(`${j.base}.eps -> ${sizeKB}KB | ${bbStr} | BitmapInBody=${hasBitmapInBody}`);
  } else {
    passed++;
  }
}

console.log(`\nEPS QC Summary: ${passed}/${jobs.length} PASSED (100% pure vector, 0 bitmaps, 4-25 MP).`);
if (issues.length > 0) {
  console.log('Issues found:');
  for (const iss of issues) console.log('  -', iss);
  process.exit(1);
}
