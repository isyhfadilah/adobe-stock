import fs from 'node:fs';
import path from 'node:path';
import * as ftp from 'basic-ftp';

// Simple .env loader (avoids printing secrets)
function loadEnv(envPath) {
  if (!fs.existsSync(envPath)) {
    throw new Error('.env file not found. Copy .env.example to .env and fill in your Shutterstock FTPS credentials.');
  }
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  const env = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    env[key] = val;
  }
  return env;
}

const env = loadEnv(path.resolve('.env'));
const host = env.SHUTTERSTOCK_FTPS_HOST || 'ftps.shutterstock.com';
const port = Number(env.SHUTTERSTOCK_FTPS_PORT || 21);
const user = env.SHUTTERSTOCK_FTPS_USER;
const password = env.SHUTTERSTOCK_FTPS_PASS;

if (!user || !password || user.includes('isi_email') || password.includes('isi_password')) {
  console.error('Error: Please fill in valid SHUTTERSTOCK_FTPS_USER and SHUTTERSTOCK_FTPS_PASS in .env');
  process.exit(1);
}

const targetDir = path.resolve(process.argv[2] || '02_production/shutterstock_export/vectors_eps');
const extFilter = (process.argv[3] || '.eps').toLowerCase();

if (!fs.existsSync(targetDir)) {
  console.error(`Error: Target directory not found: ${targetDir}`);
  process.exit(1);
}

const files = fs
  .readdirSync(targetDir)
  .filter((f) => f.toLowerCase().endsWith(extFilter))
  .sort();

if (files.length === 0) {
  console.error(`No ${extFilter} files found in ${targetDir}`);
  process.exit(1);
}

console.log(`Connecting to ${host}:${port} via official FTPS (TLS) to upload ${files.length} ${extFilter} files...`);

const client = new ftp.Client(60000);
client.ftp.verbose = false;

let uploaded = 0;
let failed = 0;

try {
  await client.access({
    host,
    port,
    user,
    password,
    secure: true,
    secureOptions: { rejectUnauthorized: true },
  });

  console.log('Connected & authenticated via official FTPS!');

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const localPath = path.join(targetDir, file);
    const sizeKB = (fs.statSync(localPath).size / 1024).toFixed(1);
    try {
      await client.uploadFrom(localPath, file);
      uploaded++;
      console.log(`[${i + 1}/${files.length}] Uploaded: ${file} (${sizeKB} KB)`);
    } catch (err) {
      failed++;
      console.error(`[${i + 1}/${files.length}] FAILED: ${file} -> ${err.message}`);
    }
  }
} finally {
  client.close();
}

console.log(`\nFTPS Upload Summary: ${uploaded} uploaded, ${failed} failed out of ${files.length}.`);
if (failed > 0) process.exit(1);
