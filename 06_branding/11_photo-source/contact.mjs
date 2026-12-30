import fs from 'node:fs';
import puppeteer from 'puppeteer-core';\nimport {fileURLToPath} from 'node:url';\nprocess.chdir(fileURLToPath(new URL('.',import.meta.url)));
const files=['Aisyah-22.21.55.jpeg','Aisyah-22.21.54.jpeg','Aisyah-22.21.53.jpeg','Aisyah-22.21.51.jpeg','Aisyah-22.21.50.jpeg','Aisyah-22.21.61.jpeg','Aisyah-22.21.60.jpeg'];
const labels=['01 · Selfie hijab putih','02 · Selfie ekspresif','03 · Meja, keyboard, catatan','04 · Outfit merah + ransel','05 · Outfit navy + putih','06 · Sweater putih-hijau','07 · Hijab pink + burgundy'];
const cards=files.map((f,i)=>`<figure><img src="data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}"><figcaption>${labels[i]}</figcaption></figure>`).join('');
const html=`<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;background:#f8f1e7;color:#193d39;font:16px Arial;padding:30px}h1{font-size:25px;margin:0 0 20px}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}figure{margin:0;background:white;padding:9px}img{display:block;width:100%;height:390px;object-fit:cover}figcaption{padding:10px 3px;font-weight:bold;font-size:14px}footer{margin-top:20px;font-size:14px}</style><h1>Aisyah · Photo review</h1><div class="grid">${cards}</div><footer>Semua foto asli yang dikirim Aisyah. Contact sheet untuk memilih crop dan fungsi konten.</footer>`;
fs.writeFileSync('Contact-Sheet.html',html);
const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{const p=await b.newPage();await p.setViewport({width:1440,height:1120});await p.setContent(html);await p.screenshot({path:'Contact-Sheet.png',fullPage:true})}finally{await b.close()}



