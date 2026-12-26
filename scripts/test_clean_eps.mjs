import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const INKSCAPE = 'C:\\Program Files\\Inkscape\\bin\\inkscape.com';
const TEST_DIR = path.resolve('02_production/shutterstock_export/test_eps');
fs.mkdirSync(TEST_DIR, { recursive: true });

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

// Extract approximate background hex color from SVG (default #ffffff for transparent isolated vectors)
function detectBgHex(svg) {
  // Look for background rect solid color or first radial/linear gradient stop
  const bgGroup = svg.match(/<g[^>]*id="background"[\s\S]*?<\/g>/i);
  if (bgGroup) {
    const solid = bgGroup[0].match(/fill="(#[0-9a-fA-F]{3,6})"/);
    if (solid) return solid[1];
    const gradId = bgGroup[0].match(/fill="url\(#([^)]+)\)"/);
    if (gradId) {
      const gradRegex = new RegExp(`<(?:linear|radial)Gradient[^>]*id="${gradId[1]}"[\\s\\S]*?<\\/(?:linear|radial)Gradient>`, 'i');
      const gm = svg.match(gradRegex);
      if (gm) {
        const stops = [...gm[0].matchAll(/stop-color="(#[0-9a-fA-F]{3,6})"/g)];
        if (stops.length > 0) return stops[Math.floor(stops.length / 2)][1];
      }
    }
  }
  return '#ffffff';
}

// Flatten all SVG opacity attributes so PostScript/EPS exports 100% pure vector with ZERO bitmaps
function flattenSvgForEps(svg) {
  const bgHex = detectBgHex(svg);
  let out = svg;

  // 1. Remove any <filter> definitions and filter="..." references
  out = out.replace(/<filter[\s\S]*?<\/filter>/gi, '');
  out = out.replace(/\sfilter="[^"]*"/gi, '');

  // 2. Flatten stop-opacity on gradient stops by blending with bgHex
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

  // 3. Process self-closing shape elements with opacity / fill-opacity / stroke-opacity
  out = out.replace(/<(rect|circle|ellipse|line|polyline|polygon|path)\b([^>]*?)\/>/gi, (match, tag, attrs) => {
    const opM = attrs.match(/\bopacity="([^"]+)"/i);
    const fopM = attrs.match(/\bfill-opacity="([^"]+)"/i);
    const sopM = attrs.match(/\bstroke-opacity="([^"]+)"/i);
    if (!opM && !fopM && !sopM) return match;

    const baseOp = opM ? parseFloat(opM[1]) : 1;
    const fillOp = (fopM ? parseFloat(fopM[1]) : 1) * baseOp;
    const strokeOp = (sopM ? parseFloat(sopM[1]) : 1) * baseOp;

    // Ultra-faint translucent overlays (< 0.14) are drop-shadow rings or subtle highlights that
    // look harsh if made opaque; remove them cleanly to keep crisp vector aesthetics!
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

  // 4. Strip any remaining opacity on <g> or <text> tags (so Cairo never triggers raster group compositing)
  out = out.replace(/\s*\b(?:opacity|fill-opacity|stroke-opacity)="[^"]*"/gi, '');

  return out;
}

const samples = [
  '02_production/vector_batch_01/S01_stainless_sliding_barrel_bolt_latch_vector.svg',
  '02_production/vector_batch_14/S66_ceramic_vase_mimosa_eucalyptus_hero_vector.svg',
];

for (const rel of samples) {
  const name = path.basename(rel, '.svg');
  const rawSvg = fs.readFileSync(path.resolve(rel), 'utf8');
  const flatSvg = flattenSvgForEps(rawSvg);
  const flatSvgPath = path.join(TEST_DIR, `${name}_flat.svg`);
  const epsPath = path.join(TEST_DIR, `${name}.eps`);
  const pngPath = path.join(TEST_DIR, `${name}_eps_preview.png`);

  fs.writeFileSync(flatSvgPath, flatSvg, 'utf8');

  execFileSync(
    INKSCAPE,
    [
      flatSvgPath,
      '--export-type=eps',
      '--export-ps-level=3',
      '--export-text-to-path',
      '--export-ignore-filters',
      `--export-filename=${epsPath}`,
    ],
    { stdio: 'pipe' }
  );

  const epsContent = fs.readFileSync(epsPath, 'latin1');
  const sizeKB = (fs.statSync(epsPath).size / 1024).toFixed(1);
  const hasBitmap = /CairoImageData|ASCII85Decode|FlateDecode|DCTDecode|\bcolorimage\b|\bimagemask\b/.test(epsContent);
  const bbox = (epsContent.match(/^%%BoundingBox:.*$/m) || ['none'])[0];

  // Also render the flat SVG preview to PNG for visual QC
  execFileSync(
    INKSCAPE,
    [
      flatSvgPath,
      '--export-type=png',
      '--export-width=1200',
      `--export-filename=${pngPath}`,
    ],
    { stdio: 'pipe' }
  );

  console.log(`${name}.eps -> ${sizeKB} KB | HasBitmap: ${hasBitmap} | ${bbox}`);
}
