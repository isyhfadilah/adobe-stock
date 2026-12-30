import fs from 'node:fs';import puppeteer from 'puppeteer-core';import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const kit='../../05_bundles/ramadan_eid_lebaran_mega_kit/';
const files=kit+'staging/01_SVG_Editable/01_Hero_Illustrations/';
const car=fs.readFileSync(files+fs.readdirSync(files).find(x=>x.startsWith('S46')),'utf8').split(/<svg[^>]*>/)[1].split('</svg>')[0];
const cover=fs.readFileSync(kit+'gumroad_listing/00_thumbnail_square_1200x1200.png').toString('base64');
const T='#103c3c',R='#cf3b1c',B='#f9e8cb',O='#c87c27',S='#efad7b';
const path=(d,c)=>'<path fill="'+c+'" d="'+d+'"/>',rect=(c,x,y,w,h)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c);
const svg=s=>'<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">'+s+'</svg>';
const text='../../05_identity/Fonts/bodoni-moda-900-italic.ttf';
const tools='../04_source/brand-tools/node_modules/';const {default:ot}=await import(new URL(tools+'opentype.js/dist/opentype.module.js',import.meta.url));const {default:wo}=await import(new URL(tools+'wawoff2/index.js',import.meta.url));const bin=await wo.decompress(fs.readFileSync(text));const font=ot.parse(Uint8Array.from(bin).buffer);
const labelBin=await wo.decompress(fs.readFileSync('../../05_identity/Fonts/dm-sans-700-normal.ttf'));const labelFont=ot.parse(Uint8Array.from(labelBin).buffer);
function txt(f,str,x,y,w,h,c){let p=f.getPath(str,0,0,120),b=p.getBoundingBox(),k=Math.min(w/(b.x2-b.x1),h/(b.y2-b.y1));return '<path fill="'+c+'" transform="translate('+x+' '+(y+(h-(b.y2-b.y1)*k)/2)+') scale('+k+') translate('+(-b.x1)+' '+(-b.y1)+')" d="'+p.toPathData(2)+'"/>'}
const label=(s,x,y,w,h,c=T)=>txt(labelFont,s,x,y,w,h,c);
const title=(s,x,y,w,h,c=T)=>txt(font,s,x,y,w,h,c);
const field=rect(B,0,0,1080,1350);
const topline=label('AISYAH   /   DESIGN NOTES',56,46,480,27,T)+label('01 — MUDIK',800,46,220,27,T);
const footer=label('RAMADAN  &  EID  COLLECTION',56,1288,630,27,T);
const slides=[
field+topline+title('Pulang',52,130,900,280,R)+title('bareng.',182,354,836,240,T)+'<g transform="translate(-65 560) scale(1.12)">'+car+'</g>'+rect(T,0,1189,1080,161)+label('A LITTLE STORY BEHIND THE VECTOR',64,1241,750,29,B),
rect(T,0,0,1080,1350)+label('DESIGN NOTE    /    01',58,52,500,30,B)+title('An ordinary',56,180,955,210,B)+title('way home.',86,384,900,212,S)+label('LEBARAN  ·  HOME  ·  JOURNEY',60,1240,700,30,B),
field+topline+title('A small',56,122,880,220,T)+title('symbol.',124,310,875,225,R)+'<g transform="translate(95 549) scale(.84)">'+car+'</g>'+label('LUGGAGE ON THE ROOF',59,1129,560,30,T)+label('READY FOR THE LONG RIDE',59,1177,630,30,T),
rect('#d9e3d2',0,0,1080,1350)+label('DESIGN NOTE    /    02',58,52,500,30,T)+'<path d="M0 713Q265 551 493 668T1080 603V1350H0Z" fill="#397778"/><path d="M0 801Q267 670 506 788T1080 719V1350H0Z" fill="'+T+'"/>'+title('A little',70,106,930,205,R)+title('road trip.',155,307,880,223,B)+'<g transform="translate(163 615) scale(.8)">'+car+'</g>'+label('SOMEWHERE BETWEEN HERE AND HOME',62,1219,870,29,B),
'<rect width="1080" height="1350" fill="#cf3b1c"/><rect x="71" y="89" width="938" height="1172" fill="#f9e8cb" transform="rotate(-2 540 675)"/><image href="data:image/png;base64,'+cover+'" x="114" y="217" width="850" height="850"/>'+label('THE FULL SET LIVES IN THE SHOP',135,1112,800,35,T)+label('RAMADAN · EID · LEBARAN',137,1171,770,32,T)+label('LINK IN BIO',137,1222,350,29,R)
];
const pg=await(await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})).newPage();
const browser=pg.browser();
for(let i=0;i<slides.length;i++){const s=svg(slides[i]);fs.writeFileSync(String(i+1).padStart(2,'0')+'.svg',s);await pg.setViewport({width:720,height:900,deviceScaleFactor:1});await pg.setContent('<body style="margin:0">'+s+'</body>');await pg.screenshot({path:String(i+1).padStart(2,'0')+'.png'})}
await browser.close();

