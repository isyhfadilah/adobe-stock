import fs from 'node:fs';
import ot from 'opentype.js';
import wo from 'wawoff2';
import puppeteer from 'puppeteer-core';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const out='../../05_identity/';
for(let f of ['Fonts','SVG','Instagram'])fs.mkdirSync(out+f,{recursive:true});
async function font(n,k){
 let root='node_modules/@fontsource/'+n+'/',a=await wo.decompress(fs.readFileSync(root+'files/'+n+'-latin-'+k+'.woff2'));
 fs.copyFileSync(root+'LICENSE',out+'Fonts/'+n+'-OFL.txt');
 fs.writeFileSync(out+'Fonts/'+n+'-'+k+'.ttf',a);
 return ot.parse(Uint8Array.from(a).buffer)
}
const serif=await font('bodoni-moda','900-italic'),sans=await font('dm-sans','700-normal');
const T='#103C3C',R='#CE3616',B='#FFE5C6',P='#FFC49C',M='#CE7612',W='#FFF0D6';
const path=(d,c)=>'<path fill="'+c+'" d="'+d+'"/>',rect=(x,y,w,h,c)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c);
function txt(str,x,y,width,height,c=T,f=serif,space=0){
let a=f.getPath(str,0,0,120,{letterSpacing:space}),q=a.getBoundingBox(),sx=width/(q.x2-q.x1),sy=height/(q.y2-q.y1);
return '<g transform="translate('+x+' '+y+') scale('+sx+' '+sy+') translate('+(-q.x1)+' '+(-q.y1)+')">'+path(a.toPathData(2),c)+'</g>'}
const tag=(v,x,y,w,h,c)=>txt(v,x,y,w,h,c,sans,.105);
const group=(n,v)=>'<g id="'+n+'">'+v+'</g>';
const at=(s,x,y,k)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+s+'</g>';
const svg=(s,w,h)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+s+'</svg>';
const save=(n,s,w,h)=>{let a=svg(s,w,h);fs.writeFileSync(out+n+'.svg',a);return a};
const inside=f=>fs.readFileSync(f,'utf8').split(/<svg[^>]*>/)[1].split('</svg>')[0];
let hero=inside('../../02_svg/Retro-Aisyah.svg'),car=inside('../../../05_bundles/ramadan_eid_lebaran_mega_kit/staging/01_SVG_Editable/01_Hero_Illustrations/S46_mudik_lebaran_travel_car_luggage_hero_vector.svg');
const disk=(x,y,a,c)=>path('M'+(x-a)+' '+y+'a'+a+' '+a+' 0 1 0 '+2*a+' 0a'+a+' '+a+' 0 1 0 '+(-2*a)+' 0',c);
const radial=(d,n,c)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+360*i/n+' 200 200)">'+path(d,c)+'</g>').join('');
const flower=radial('M200 193C178 148 96 110 120 48C144 -13 253 12 261 64Q265 104 200 193',5,R)+disk(200,200,30,M)+disk(200,200,11,B);
const star=radial('M180 154L200 4L220 154Z',16,M)+disk(200,200,52,M);
const spark=path('M200 0Q215 187 400 200Q214 211 200 400Q186 215 0 200Q181 185 200 0',R);
const sun=disk(200,200,184,R)+[115,140,170,205,245,285].map((y,i)=>{let a=Math.sqrt(184**2-(y-200)**2)-2;return rect(200-a,y,2*a,3+i*1.3,B)}).join('');
const leaf=path('M12 383Q65 18 381 15Q229 44 151 146Q272 52 396 111L212 149L371 179L129 207L83 268Q201 200 319 256L70 302L25 389Z',T);
const waves=[0,1,2].map(i=>at(path('M8 124Q98 32 202 115T392 97L392 141Q303 239 198 156T8 167Z',T),0,75*i,1)).join('');
const elements={Hibiscus:flower,Sunrise:sun,Flare:spark,Palm:leaf,Burst:star,Waves:waves};
for(const [n,s] of Object.entries(elements))save('SVG/'+n,s,400,400);
let seed=66,rand=()=>((seed=seed*16807%2147483647)/2147483647);
function grain(w,h,num){return group('Ink-grain',[W,T].map((c,i)=>{let d='';for(let j=0;j<num;j++)d+='M'+Math.floor(rand()*(w-3))+' '+Math.floor(rand()*(h-3))+'l'+(rand()>.5?1:2)+' 2';return '<path stroke="'+c+'" opacity="'+(i?.09:.29)+'" stroke-width="1.6" d="'+d+'"/>'}).join(''))}
save('SVG/Print-grain',grain(1080,1350,18000),1080,1350);
const lock=txt('Aisyah',14,10,705,284,R)+tag('D E S I G N S',296,300,411,29,T);
const alt=txt('Aisyah Designs',10,12,980,170,T);
const mono=disk(200,200,194,T)+txt('A',51,80,261,237,B)+at(spark,273,61,.2);
save('SVG/Wordmark',lock,740,340);save('SVG/Horizontal',alt,1000,200);save('SVG/Monogram',mono,400,400);
const top=(v,c)=>tag('AISYAH DESIGNS',60,60,303,23,c)+rect(393,71,333,3,c)+tag(v,764,60,253,23,c);
const cover=(name,s)=>save('Instagram/'+name,s+grain(1080,1350,8500),1080,1350);
const posts=[
cover('01-Intro',rect(0,0,1080,1350,B)+top('STUDIO   /   01',T)+txt('Hi, I’m',60,146,619,202,T)+txt('Aisyah',57,359,955,349,R)+at(spark,814,122,.37)+at(leaf,35,694,1)+at(flower,684,765,.95)+at(hero,-66,440,1.075)+rect(0,1258,1080,92,T)+tag('INDEPENDENT DESIGNER',235,1290,610,27,B)),
cover('02-Diary',rect(0,0,1080,1350,T)+top('DIARY   /   02',B)+at(star,825,116,.46)+txt('Di balik',53,287,846,225,B)+txt('layar',47,543,968,419,P)+rect(63,1033,950,4,B)+tag('DARI SKETSA KE VEKTOR',65,1090,785,41,B)+tag('CATATAN PROSES DESAIN',66,1235,443,23,B)+at(spark,886,1170,.3)),
cover('03-Bundle',rect(0,0,1080,1350,R)+top('SHOP   /   03',B)+txt('Ramadan',52,150,971,214,B)+txt('& Eid',189,381,703,221,B)+rect(50,670,980,534,B)+at(car,65,581,.317)+tag('ILLUSTRATION COLLECTION',63,1257,620,25,B)+tag('GUMROAD',820,1257,196,25,B))];
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
const pg=await browser.newPage();await pg.setViewport({width:1080,height:1350});
for(let i=0;i<3;i++){await pg.setContent('<body style="margin:0">'+posts[i]+'</body>');await pg.screenshot({path:out+'Instagram/0'+(i+1)+'.png'})}
const grid=posts.map(s=>'<div>'+s+'</div>').join('');
const style='<style>*{box-sizing:border-box}body{margin:0;color:'+T+';background:'+W+';font:23px/1.4 Arial}section{width:1440px;height:1000px;padding:64px;break-after:page}section:last-child{break-after:auto}svg{width:100%;height:auto;display:block}.row{display:flex;gap:24px}.row>div{flex:1;min-width:0}header{letter-spacing:4px;font:bold 20px Arial;border-bottom:3px solid;padding-bottom:17px;margin-bottom:35px}h2{font-size:30px;margin:24px 0 7px}p{margin:0 0 15px}.box{padding:18px;background:'+B+';text-align:center}.box svg{margin:auto;max-height:160px}small{font-size:19px}</style>';
const page=(n,s)=>'<section><header>AISYAH DESIGNS &nbsp; / &nbsp; BOLD RETRO EDITORIAL &nbsp; &nbsp; &nbsp; '+n+'</header>'+s+'</section>';
const colors=[['Teal',T],['Vermilion',R],['Cream',B],['Peach',P],['Ochre',M],['Paper',W]];
const html=style+page('01 &nbsp; IDENTITAS','<div class="row"><div>'+svg(lock,740,340)+'<h2>Wordmark utama</h2><p>Pakai di sampul dan halaman pembuka. Sisakan ruang kosong setinggi huruf D di sekelilingnya.</p></div><div>'+svg(alt,1000,200)+'<div class="row"><div>'+svg(mono,400,400)+'</div><div style="flex:2"><h2>Versi ringkas</h2>Gunakan versi mendatar untuk header dan monogram untuk avatar.</div></div></div></div><h2>Palet utama dan aksen</h2><div class="row">'+colors.map(([n,c])=>'<div><div style="height:90px;border:1px solid #103c3c33;background:'+c+'"></div><b>'+n+'</b><br>'+c+'</div>').join('')+'</div><h2>Bodoni Moda Black Italic &nbsp; + &nbsp; DM Sans Bold</h2><p>Gunakan serif miring untuk judul besar, maksimal dua baris. Pakai DM Sans untuk label dan keterangan. Utamakan teal di atas cream untuk teks kecil. Peach, ochre dan paper menjadi aksen.</p>')+
page('02 &nbsp; BAHASA VISUAL','<div class="row">'+Object.entries(elements).map(([n,s])=>'<div class="box">'+svg(s,400,400)+'<small>'+n+'</small></div>').join('')+'</div><div class="row"><div>'+svg(hero,1050,910)+'</div><div style="flex:1.4"><h2>Karakter</h2><p>Pertahankan siluet hijab, garis baju lebar, alis tegas dan bayangan teal. Ubah pose mengikuti cerita. Wajah bebas dari acuan foto pribadi.</p><h2>Tekstur cetak</h2><p>Letakkan Print-grain sekali di atas komposisi. Mulai dari opacity 60%. Matikan grup Ink-grain kalau tekstur sudah ada di template.</p><h2>Foto personal</h2><p>Pilih foto dengan satu fokus kuat. Pertahankan warna kulit, hangatkan area terang dan turunkan saturasi hijau sedikit. Sisakan ruang untuk judul. Cukup tambahkan satu ornamen, jauh dari wajah.</p></div></div>')+
page('03 &nbsp; INSTAGRAM','<div class="row">'+grid+'</div><div class="row"><div><h2>01 &nbsp; Perkenalan</h2>Tampilkan karakter di sampul. Lanjutkan dengan karya pilihan dan cerita singkat tentangmu.</div><div><h2>02 &nbsp; Catatan studio</h2>Pakai judul besar untuk membuka cerita. Tunjukkan sketsa dan detail path di slide berikutnya.</div><div><h2>03 &nbsp; Produk</h2>Beri ruang untuk warna asli produk. Tampilkan isi bundel dan contoh pemakaian sebelum ajakan ke Gumroad.</div></div>');
await pg.setViewport({width:1440,height:1000});await pg.setContent(html);await pg.pdf({path:out+'Brand-Identity.pdf',width:'1440px',height:'1000px',printBackground:true});
console.log(await pg.evaluate(()=>Array.from(document.querySelectorAll('section'),s=>s.lastChild.getBoundingClientRect().bottom-s.getBoundingClientRect().top)));
await pg.screenshot({path:out+'Identity.png'});await pg.setViewport({width:1320,height:560});await pg.setContent(style+'<div class="row" style="padding:20px">'+grid+'</div>');await pg.screenshot({path:out+'Preview.png'});
}finally{await browser.close()}

