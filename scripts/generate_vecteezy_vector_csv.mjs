import fs from 'node:fs';
import path from 'node:path';

const startBatch = process.argv[2] ? Number(process.argv[2]) : null;
const endBatch = process.argv[3] ? Number(process.argv[3]) : startBatch;
const rangeTag = startBatch !== null ? `_b${String(startBatch).padStart(2, '0')}_${String(endBatch).padStart(2, '0')}` : '_all';

const CSV_DIR = path.resolve('03_metadata_csv/adobe_stock/vectors');
const OUT_CSV = path.resolve('03_metadata_csv/vecteezy', `vecteezy_vectors${rangeTag}.csv`);

function parseCsvLine(line) {
  const fields = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        fields.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
  }
  fields.push(cur);
  return fields;
}

function csvEscape(val) {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

const batchFiles = fs
  .readdirSync(CSV_DIR)
  .filter((f) => {
    const m = f.match(/^vector_batch_(\d+)\.csv$/i);
    if (!m) return false;
    if (startBatch === null) return true;
    const n = Number(m[1]);
    return n >= startBatch && n <= endBatch;
  })
  .sort();

// Official Vecteezy CSV columns: Filename (without extension), Title, Description, Keywords
const outRows = ['Filename,Title,Description,Keywords'];
let total = 0;

for (const file of batchFiles) {
  const raw = fs.readFileSync(path.join(CSV_DIR, file), 'utf8').trim();
  const lines = raw.split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const [filename, title, keywords] = parseCsvLine(line);
    // Vecteezy requires Filename WITHOUT extension
    const baseName = filename.replace(/\.(svg|eps)$/i, '');

    const kwList = [];
    const seen = new Set();
    for (const k of (keywords || '').split(',')) {
      const clean = k.trim().toLowerCase().replace(/-/g, ' ');
      if (!clean || clean === 'svg' || seen.has(clean)) continue;
      seen.add(clean);
      kwList.push(clean);
      if (kwList.length >= 49) break;
    }

    const cleanTitle = (title || '').trim();
    const description = `${cleanTitle}. Clean scalable editable vector illustration ready for print and digital design.`;

    outRows.push(
      [
        csvEscape(baseName),
        csvEscape(cleanTitle),
        csvEscape(description),
        csvEscape(kwList.join(', ')),
      ].join(',')
    );
    total++;
  }
}

fs.writeFileSync(OUT_CSV, outRows.join('\n') + '\n', 'utf8');
console.log(`Generated ${OUT_CSV} with ${total} vector entries.`);
