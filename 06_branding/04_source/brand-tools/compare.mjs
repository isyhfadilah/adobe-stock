import fs from 'node:fs';import ot from 'opentype.js';import wo from 'wawoff2';import puppeteer from 'puppeteer-core';import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const out='../../06_type-study/';fs.mkdirSync(out,{recursive:true});
async function font(n,k){const a=await wo.decompress(fs.readFileSync('node_modules/@fontsource/'+n+'/files/'+n+'-latin-'+k+'.woff2'));return ot.parse(Uint8Array.from(a).buffer)}
const label=await font('dm-sans','700-normal'),teal='#103C3C',paper='#FFF0D6';
function text(f,str,x,y,width,height,c){const p=f.getPath(str,0,0,120),b=p.getBoundingBox(),s=Math.min(width/(b.x2-b.x1),height/(b.y2-b.y1));return '<path fill="'+c+'" transform="translate('+x+' '+(y+(height-(b.y2-b.y1)*s)/2)+') scale('+s+') translate('+(-b.x1)+' '+(-b.y1)+')" d="'+p.toPathData(2)+'"/>'}
const serif=await font('fraunces','900-italic'),sans=await font('archivo-black','400-normal');
const read=n=>fs.readFileSync('../../'+n+'.svg','utf8').split(/<svg[^>]*>/)[1].split('</svg>')[0];
const art=read('02_svg/Retro-Aisyah'),leaf=read('05_identity/SVG/Palm'),flower=read('05_identity/SVG/Hibiscus'),grain=read('05_identity/SVG/Print-grain');
let parts='';
const at=(s,x,y,z)=>'<g transform="translate('+x+' '+y+') scale('+z+')">'+s+'</g>';
for(const [i,n,a,b] of [[0,'Serif',serif,serif],[1,'Sans Serif',sans,sans],[2,'Hybrid',sans,serif]]){
const c='<rect width="1080" height="1350" fill="#FFE5C6"/>'+text(label,'INDEPENDENT DESIGNER',54,51,531,30,teal)+'<path stroke="'+teal+'" stroke-width="4" d="M550 68H884"/>'+text(label,'VOL. 01',915,51,119,30,teal)+text(a,'AISYAH',44,127,992,251,'#CE3616')+text(b,'Designs',54,379,805,242,teal)+at(read('05_identity/SVG/Flare'),880,407,.36)+at(leaf,4,733,1.04)+at(flower,725,660,.86)+at(art,-92,435,1.17)+'<rect y="1330" width="1080" height="20" fill="#CE3616"/>'+grain;
fs.writeFileSync(out+n.replace(' ','')+'.svg','<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">'+c+'</svg>');
parts+=at(c,24+466*i,22,.41)+text(label,'ABC'[i]+'   /   '+n.toUpperCase(),24+466*i,604,425,24,paper)+text(label,['Fraunces Black Italic','Archivo Black','Archivo Black + Fraunces'][i],24+466*i,650,428,19,'#FFC49C')}
const sheet='<svg xmlns="http://www.w3.org/2000/svg" width="1423" height="700"><rect width="1423" height="700" fill="'+teal+'"/>'+parts+'</svg>';
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{const p=await browser.newPage();await p.setViewport({width:1423,height:700});await p.setContent('<body style="margin:0">'+sheet+'</body>');await p.screenshot({path:out+'Compare.png'})}finally{await browser.close()}
