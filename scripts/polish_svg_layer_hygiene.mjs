import fs from 'node:fs';
import path from 'node:path';

const VEC_ROOT = path.resolve('02_production/vectors');

function classifyUnnamedGroup(innerSnippet) {
  // Detect exact helper signatures so Figma/Illustrator shows crystal-clear semantic names!
  if (/M 0 -22 C 0 -62, -52 -78/.test(innerSnippet)) return 'heart';
  if (/C -38 -25, -42 -95, 0 -132/.test(innerSnippet)) return 'tulip';
  if (/C -58 -86, -82 -36, -66 26/.test(innerSnippet)) return 'strawberry';
  if (/<!-- Bottom Shell -->/.test(innerSnippet) || /<!-- Top Dome Shell -->/.test(innerSnippet)) return 'macaron';
  if (/ellipse cx="-26" cy="48" rx="34"/.test(innerSnippet)) return 'music_note';
  if (/A [0-9.]+ [0-9.]+ 0 0 1 [0-9.]+ 0 Z/.test(innerSnippet) && /A [0-9.]+ [0-9.]+ 0 1 0 0/.test(innerSnippet)) return 'rose';
  if (/^[\s]*<path d="M 0 0 C -[0-9.]+ -[0-9.]+, -[0-9.]+ -[0-9.]+, 0 -[0-9.]+ Z"/.test(innerSnippet)) return 'leaf';
  if (/stroke-dasharray/.test(innerSnippet)) return 'ticket';
  if (/circle cx="0" cy="0" r="[0-9.]+" fill="none"/.test(innerSnippet)) return 'wheel';
  return 'element_group';
}

let totalFiles = 0;
let totalNamedAdded = 0;
let totalRenamed = 0;
let remainingUnnamed = 0;
let duplicateIdCount = 0;

for (let b = 25; b <= 35; b++) {
  const dir = path.join(VEC_ROOT, `vector_batch_${b}`);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.svg')).sort();

  for (const file of files) {
    totalFiles++;
    const fullPath = path.join(dir, file);
    let svg = fs.readFileSync(fullPath, 'utf8');

    // 1. Clean up internal batch suffix IDs
    if (svg.includes('id="floating_accents_s126"')) {
      svg = svg.replace('id="floating_accents_s126"', 'id="floating_accents"');
      totalRenamed++;
    }
    if (svg.includes('id="cake_stand_s130"')) {
      svg = svg.replace('id="cake_stand_s130"', 'id="cake_stand"');
      totalRenamed++;
    }

    // 2. Collect existing IDs to guarantee 100% uniqueness
    const usedIds = new Set();
    for (const m of svg.matchAll(/\bid="([^"]+)"/g)) {
      usedIds.add(m[1]);
    }
    const counters = {};
    const nextId = (prefix) => {
      counters[prefix] = (counters[prefix] || 0) + 1;
      let candidate = `${prefix}_${String(counters[prefix]).padStart(2, '0')}`;
      while (usedIds.has(candidate)) {
        counters[prefix]++;
        candidate = `${prefix}_${String(counters[prefix]).padStart(2, '0')}`;
      }
      usedIds.add(candidate);
      return candidate;
    };

    // 3. Name every unnamed <g ...> tag semantically using its immediate inner content
    let out = '';
    let pos = 0;
    const gRegex = /<g(\s[^>]*?)?>/g;
    let match;
    while ((match = gRegex.exec(svg)) !== null) {
      const attrs = match[1] || '';
      if (/\bid="/.test(attrs)) {
        continue; // Already named!
      }
      const start = match.index;
      const end = start + match[0].length;
      const snippet = svg.slice(end, end + 420);
      const prefix = classifyUnnamedGroup(snippet);
      const id = nextId(prefix);

      out += svg.slice(pos, start);
      out += `<g id="${id}"${attrs}>`;
      pos = end;
      totalNamedAdded++;
    }
    out += svg.slice(pos);

    // 4. Verify 0 unnamed <g> and 0 duplicate IDs
    const unnamed = [...out.matchAll(/<g(?:\s[^>]*?)?>/g)].filter((m) => !/\bid="/.test(m[0]));
    remainingUnnamed += unnamed.length;

    const idCheck = new Set();
    for (const m of out.matchAll(/\bid="([^"]+)"/g)) {
      if (idCheck.has(m[1])) duplicateIdCount++;
      idCheck.add(m[1]);
    }

    fs.writeFileSync(fullPath, out, 'utf8');
  }
}

console.log(`Polished ${totalFiles}/55 SVGs:`);
console.log(`  - Added semantic IDs to ${totalNamedAdded} previously unnamed <g> groups`);
console.log(`  - Cleaned ${totalRenamed} internal batch-code IDs`);
console.log(`  - Remaining unnamed <g> groups across all 55 SVGs: ${remainingUnnamed}`);
console.log(`  - Duplicate IDs across all 55 SVGs: ${duplicateIdCount}`);
