import fs from 'node:fs';
import path from 'node:path';

const startBatch = process.argv[2] ? Number(process.argv[2]) : null;
const endBatch = process.argv[3] ? Number(process.argv[3]) : startBatch;
const rangeTag = startBatch !== null ? `_b${String(startBatch).padStart(2, '0')}_${String(endBatch).padStart(2, '0')}` : '_all';

const CSV_DIR = path.resolve('03_metadata_csv/adobe_stock/vectors');
const OUT_CSV = path.resolve('03_metadata_csv/shutterstock', `shutterstock_vectors${rangeTag}.csv`);

// Official Adobe Stock Category ID -> Official Shutterstock Photo/Vector Categories (max 2, exact case)
const CATEGORY_MAP = {
  '1': 'Animals/Wildlife,Vectors',
  '2': 'Buildings/Landmarks,Vectors',
  '3': 'Business/Finance,Vectors',
  '4': 'Food and drink,Vectors',
  '5': 'Nature,Vectors',
  '6': 'Abstract,Vectors',
  '7': 'Food and drink,Vectors',
  '8': 'Objects,Vectors',
  '9': 'Arts,Vectors',
  '10': 'Arts,Vectors',
  '11': 'Abstract,Vectors',
  '12': 'Industrial,Vectors',
  '13': 'Nature,Vectors',
  '14': 'Miscellaneous,Vectors',
  '15': 'Holidays,Vectors',
  '16': 'Science,Vectors',
  '17': 'Miscellaneous,Vectors',
  '18': 'Sports/Recreation,Vectors',
  '19': 'Technology,Vectors',
  '20': 'Holidays,Vectors',
  '21': 'Transportation,Vectors',
};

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

const outRows = [
  'Filename,Description,Keywords,Categories,Illustration,Mature Content,Editorial',
];

let total = 0;
for (const file of batchFiles) {
  const raw = fs.readFileSync(path.join(CSV_DIR, file), 'utf8').trim();
  const lines = raw.split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const [filename, title, keywords, category] = parseCsvLine(line);
    const epsFilename = filename.replace(/\.svg$/i, '.eps');

    // Clean & deduplicate keywords (Shutterstock requires 7 to 50)
    const kwList = [];
    const seen = new Set();
    for (const k of (keywords || '').split(',')) {
      const clean = k.trim().toLowerCase().replace(/-/g, ' ');
      if (!clean || clean === 'svg' || seen.has(clean)) continue;
      seen.add(clean);
      kwList.push(clean);
      if (kwList.length >= 49) break;
    }

    // Refine category for pattern/background/medical/religion titles when appropriate
    let ssCategory = CATEGORY_MAP[String(category).trim()] || 'Objects,Vectors';
    const lowerTitle = (title || '').toLowerCase();
    if (lowerTitle.includes('pattern') || lowerTitle.includes('background') || lowerTitle.includes('texture')) {
      ssCategory = 'Backgrounds/Textures,Vectors';
    } else if (lowerTitle.includes('medical') || lowerTitle.includes('anatomy') || lowerTitle.includes('health')) {
      ssCategory = 'Healthcare/Medical,Vectors';
    } else if (lowerTitle.includes('ramadan') || lowerTitle.includes('eid') || lowerTitle.includes('islamic')) {
      ssCategory = 'Religion,Holidays';
    }

    // Ensure description <= 200 chars (Shutterstock limit is 200 chars)
    const description = (title || '').trim().slice(0, 200);

    outRows.push(
      [
        csvEscape(epsFilename),
        csvEscape(description),
        csvEscape(kwList.join(', ')),
        csvEscape(ssCategory),
        'yes',
        'no',
        'no',
      ].join(',')
    );
    total++;
  }
}

fs.writeFileSync(OUT_CSV, outRows.join('\n') + '\n', 'utf8');
console.log(`Generated ${OUT_CSV} with ${total} vector entries from ${batchFiles.length} batch CSVs.`);
