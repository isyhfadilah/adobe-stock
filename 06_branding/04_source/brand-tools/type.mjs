import fs from 'node:fs';import ot from 'opentype.js';import wo from 'wawoff2';import puppeteer from 'puppeteer-core';import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const out='../../06_type-study/';fs.mkdirSync(out,{recursive:true});
async function font(n,k){const a=await wo.decompress(fs.readFileSync('node_modules/@fontsource/'+n+'/files/'+n+'-latin-'+k+'.woff2'));return ot.parse(Uint8Array.from(a).buffer)}
const label=await font('dm-sans','700-normal'),teal='#103C3C',paper='#FFF0D6';
function text(f,str,x,y,width,height,c){const p=f.getPath(str,0,0,120),b=p.getBoundingBox(),s=Math.min(width/(b.x2-b.x1),height/(b.y2-b.y1));return '<path fill="'+c+'" transform="translate('+x+' '+(y+(height-(b.y2-b.y1)*s)/2)+') scale('+s+') translate('+(-b.x1)+' '+(-b.y1)+')" d="'+p.toPathData(2)+'"/>'}
let a='<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1040"><rect width="1440" height="1040" fill="'+paper+'"/><rect x="782" width="658" height="1040" fill="'+teal+'"/>'+text(label,'AISYAH DESIGNS    /    WORDMARK',50,33,635,21,teal)+text(label,'JUDUL KONTEN    /    INSTAGRAM',830,33,560,21,paper);
let i=0;
for(const [n,k,title] of [['bodoni-moda','900-italic','Bodoni Moda Black Italic'],['fraunces','900-italic','Fraunces Black Italic'],['dm-serif-display','400-italic','DM Serif Display Italic'],['shrikhand','400-normal','Shrikhand Regular']]){
const f=await font(n,k),y=84+i*235;
a+='<path d="M48 '+y+'h681M830 '+y+'h556" stroke="#CA8257" stroke-width="2"/>'+text(label,'0'+(++i)+'    /    '+title,50,y+25,632,24,teal)+text(f,'Aisyah Designs',48,y+65,681,135,'#CE3616')+text(f,'Di balik layar',828,y+65,560,135,paper)}
a+='</svg>';fs.writeFileSync(out+'Type-study.svg',a);
const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{const p=await b.newPage();await p.setViewport({width:1440,height:1040});await p.setContent('<body style="margin:0">'+a+'</body>');await p.screenshot({path:out+'Type-study.png'})}finally{await b.close()}
