import fs from 'node:fs'
import chrome from 'puppeteer-core'
import ff from 'ffmpeg-static'
import {execFileSync as run} from 'node:child_process'
const root='05_bundles/ramadan_eid_lebaran_mega_kit/',dir=root+'staging/01_SVG_Editable/',out=root+'pinterest/'
fs.mkdirSync(out,{recursive:true})
const names=['01-ramadan-eid-vectors','02-indonesian-lebaran','03-mosque-lanterns','04-eid-cards','05-hamper-packaging','06-ramadan-showcase']
const src={}
for(const f of fs.readdirSync(dir,{recursive:true}).filter(x=>x.endsWith('.svg')))src[+f.match(/S(\d+)_/)[1]]='data:image/svg+xml;base64,'+fs.readFileSync(dir+f).toString('base64')
const b=await chrome.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu']})
try{
const p=await b.newPage()
await p.evaluate(async src=>{
const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=1500
const c=canvas.getContext('2d',{alpha:false}),art={}
await Promise.all(Object.entries(src).map(async ([n,s])=>{const im=new Image();im.src=s;await im.decode();art[n]=im}))
const ivory='#fff4dc',pine='#073e35',rust='#ae4124',honey='#ffcd73',white='#fffaf0'
function type(t,y,size,col,style='',space=0,max=884){c.fillStyle=col;c.font=style+' '+size+'px '+(style==='600'?'"Segoe UI"':'Georgia');c.letterSpacing=space+'px';c.textAlign='center';c.fillText(t,0,y,max)}
function pic(n,x,y,w,a=0){c.save();c.translate(x,y);c.rotate(a);c.drawImage(art[n],-w/2,-w/3,w,w*2/3);c.restore()}
function box(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);c.fill()}
function shadow(){c.shadowColor='#1d130a59';c.shadowOffsetY=22;c.shadowBlur=35}
function reset(){c.shadowColor='transparent';c.shadowOffsetY=c.shadowBlur=0}
function star(x,y,r,col){c.save();c.translate(x,y);c.fillStyle=col;c.beginPath();for(let j=0;j<8;j++){let a=j*Math.PI/4,l=j%2?r*.28:r;c.lineTo(Math.cos(a)*l,Math.sin(a)*l)}c.closePath();c.fill();c.restore()}
window.pin=i=>{
c.save();c.translate(500,0)
const dark=i===2||i===3,ink=dark?ivory:pine,accent=dark?honey:rust
box(0,750,1000,1500,0,[ivory,'#fae7cf',pine,'#123f38','#f2dfbc'][i])
type('AISYAH DESIGNS',85,26,ink,'600',6)
for(const x of [-318,318])box(x,75,224,2,0,ink)
const titles=[['Ramadan & Eid','Vector Kit'],['Lebaran','in Indonesia'],['Ramadan','Nights'],['Eid Mubarak','Card Ideas'],['Eid Hamper','Packaging']]
type(titles[i][0],252,112,ink,'',-5)
type(titles[i][1],375,120,accent,'italic',-5)
if(i===0){
type('85+ elements across 30 artboards',464,37,ink,'600')
;[21,22,25,23,46,43,42,51,24].forEach((n,j)=>{let x=(j%3-1)*294,y=640+Math.floor(j/3)*256;box(x,y,276,238,22,white);pic(n,x,y,319)})
}
if(i===1){
pic(46,0,731,1220)
for(const x of [-405,-309,-213,-117,-21,75,171,267,363])box(x+21,1020,57,5,1,'#b48053')
;[23,51,43].forEach((n,j)=>{let x=(j-1)*293;pic(n,x,1170,347);c.save();c.translate(x,0);type(['Ketupat','Opor ayam','Bedug'][j],1320,34,pine,'italic');c.restore()})
}
if(i===2){
for(const x of [-350,350]){box(x,285,2,345,0,honey);pic(21,x,619,576)}
for(const [x,y,s] of [[-196,575,16],[173,515,9],[221,699,17],[-216,745,9],[150,621,8],[-132,477,7]])star(x,y,s,honey)
pic(25,0,588,390)
pic(22,0,1021,944)
}
if(i===3){
for(let j=0;j<2;j++){
c.save();c.translate(j?189:-189,j?925:790);c.rotate(j?.093:-.104);shadow();box(0,0,473,693,j?[232,232,4,4]:4,j?'#f7cd80':white);reset()
if(!j){c.strokeStyle='#b38135';c.lineWidth=2;c.strokeRect(-218,-328,436,656);type('Eid Mubarak',-190,66,pine,'italic',-3,395);pic(22,-12,26,424);type('PEACE & JOY',260,22,pine,'600',5)}
else{star(0,-268,18,rust);type('Selamat',-140,68,pine,'',-3);type('Idulfitri',-64,76,rust,'italic',-3);pic(46,0,92,513);type('Mohon maaf lahir dan batin',274,27,pine,'italic')}
c.restore()}}
if(i===4){
c.save();c.translate(-20,855);c.rotate(-.105);shadow();box(0,12,702,736,12,'#1c3025');reset()
box(0,0,702,726,10,pine)
c.save();c.beginPath();c.rect(-351,-363,702,726);c.clip();c.globalAlpha=.25;pic(12,0,0,1120);c.restore()
for(const x of [-324,324])box(x,0,2,673,0,honey)
for(const y of [-336,336])box(0,y,649,2,0,honey)
const ribbon=c.createLinearGradient(-194,0,-110,0);ribbon.addColorStop(0,'#b37330');ribbon.addColorStop(.5,'#ffdf92');ribbon.addColorStop(1,'#c7964b')
box(-152,0,82,726,0,ribbon)
box(0,151,702,79,0,'#e6b969')
c.translate(159,-77);c.rotate(.29);shadow();box(0,0,386,554,[188,188,8,8],white);reset()
box(0,-233,24,24,12,pine);c.strokeStyle='#98612b';c.lineWidth=5;c.beginPath();c.moveTo(0,-233);c.bezierCurveTo(-40,-370,-362,-201,-241,302);c.stroke();box(-241,302,19,19,9,rust)
pic(23,0,-52,438);type('Eid Mubarak',142,58,pine,'italic',-3,338);type('WITH LOVE',211,19,rust,'600',4)
c.restore()}
box(0,1367,860,2,0,ink)
type(['SVG   ·   EPS   ·   Transparent PNG','Indonesian Eid clipart   /   SVG, EPS & PNG','Mosque & lantern illustrations','Illustrations only   ·   Card layouts not included','Digital illustrations   ·   Mockup not included'][i],1435,32,ink,'600')
c.restore();return canvas.toDataURL().split(',')[1]}
},src)
for(let i=0;i<5;i++)fs.writeFileSync(out+names[i]+'.png',Buffer.from(await p.evaluate(i=>window.pin(i),i),'base64'))
}finally{await b.close()}
const mp4=out+names[5]+'.mp4'
if(!fs.existsSync(mp4))run(ff,['-v','error','-i',root+'video-A/Ramadan-Eid-Threads.mp4','-vf','crop=1080:1620:0:82,scale=1000:1500:flags=lanczos,setsar=1','-c:v','libx264','-crf','15','-preset','fast','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',mp4])
run(ff,['-v','error','-y','-ss','1.8','-i',mp4,'-frames:v','1','-update','1',out+'video-cover.jpg'])
run(ff,['-v','error','-y',...names.slice(0,5).map(n=>out+n+'.png').concat(out+'video-cover.jpg').flatMap(x=>['-i',x]),'-filter_complex',names.map((_,j)=>'['+j+':v]scale=312:468,format=yuv420p[v'+j+']').join(';')+';[v0][v1][v2][v3][v4][v5]xstack=inputs=6:layout=0_0|320_0|640_0|0_476|320_476|640_476:fill=white','-frames:v','1','-update','1','-q:v','2',out+'preview.jpg'])

