import fs from 'node:fs'
import chrome from 'puppeteer-core'
import ff from 'ffmpeg-static'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
const root='05_bundles/ramadan_eid_lebaran_mega_kit/',dir=root+'staging/01_SVG_Editable/',out=root+'video-A/'
fs.mkdirSync(out,{recursive:true})
const src={}
for(const f of fs.readdirSync(dir,{recursive:true}).filter(x=>x.endsWith('.svg'))){
const n=+f.match(/S(\d+)_/)[1]
src[n]='data:image/svg+xml;base64,'+fs.readFileSync(dir+f).toString('base64')}
const b=await chrome.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu']})
try{
const p=await b.newPage()
await p.evaluate(async src=>{
const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920
const c=canvas.getContext('2d',{alpha:false}),art={}
await Promise.all(Object.entries(src).map(async ([n,s])=>{const im=new Image();im.src=s;await im.decode();art[n]=im}))
const cream='#fff4db',green='#073e35',red='#b74425',gold='#ffcf6b'
const ease=x=>1-(1-Math.max(0,Math.min(1,x)))**4
function type(t,y,size,col,style='',space=0){c.fillStyle=col;c.font=style+' '+size+'px '+(style==='600'?'"Segoe UI"':'Georgia');c.letterSpacing=space+'px';c.textAlign='center';c.fillText(t,0,y,892)}
function pic(n,x,y,w,a=0){c.save();c.translate(x,y);c.rotate(a);c.drawImage(art[n],-w/2,-w/3,w,w*2/3);c.restore()}
function box(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);c.fill()}
function scene(i,t){
c.save();c.translate(540,0)
const dark=i%2,ink=dark?cream:green,accent=dark?gold:red
c.fillStyle=dark?green:cream;c.fillRect(-540,0,1080,1920)
type('AISYAH DESIGNS',222,29,ink,'600',7)
box(0,266,840,2,1,ink)
const titles=[['Ramadan & Eid','Collection'],['85+ vector','elements'],['30 curated','artboards'],['From art','to design'],['Ramadan & Eid','Vector Kit']]
c.save();c.translate(0,55*(1-ease(t/.62)))
type(titles[i][0],458,116,ink,'',-4)
type(titles[i][1],588,126,accent,'italic',-5);c.restore()
if(i===0){
const x=-720*(1-ease((t+.19)/1.65))+t*12-25
for(let j=0;j<8;j++)box(600-((j*166+t*280)%1328),1260,96,5,2,'#d0ab75')
pic(46,x,949+3*Math.sin(9*t),1240)
}
if(i===1||i===2){
const ids=i===1?[23,43,44,16]:[21,22,25,42,51,52,24,46,55],cols=i===1?2:3
ids.forEach((n,j)=>{const u=ease((t-.28-j*.115)/.72)
if(!u)return
c.save();c.translate(((j%cols)-(cols-1)/2)*(i===1?430:292),i===1?829+Math.floor(j/2)*346:762+Math.floor(j/3)*235);c.scale(u,u);box(0,0,i===1?408:274,i===1?320:217,22,i===1?cream:'#fffcf3');pic(n,0,0,i===1?406:290,.035*Math.sin(2*t+j));c.restore()})
}
if(i===3)for(let j=0;j<2;j++){
const u=ease((t-.18-j*.24)/.8)
c.save();c.translate((j?204:-204)*u,1004+j*57+670*(1-u));c.rotate((j?1:-1)*(.1+.018*Math.sin(2*t)));c.shadowColor='#001e19aa';c.shadowBlur=28;c.shadowOffsetY=20
box(0,0,444,616,j?[220,220,0,0]:6,j?'#ffda8a':cream);c.shadowColor='transparent'
if(!j){type('SALAM DARI RUMAH',-224,19,green,'600',3);pic(46,0,-68,450);type('Selamat',135,56,green);type('Idulfitri',194,56,green);type('Mohon maaf lahir dan batin',255,23,green,'italic')}
else{type('MENU SPESIAL',-169,20,green,'600',3);type('Lebaran',-93,69,green,'italic');pic(51,0,58,436);type('Ketupat & Opor',236,40,green)}
c.restore()}
if(i===4){
for(const [j,n] of [21,23,42].entries()){const u=ease((t-.12*j)/.7);pic(n,(j-1)*282,936+10*Math.sin(t*3+j),u*(j===1?610:420),(j-1)*.13)}
box(0,1282,710,120,60,green);type('Available on Gumroad',1297,44,cream,'600')}
box(0,1430,840,2,1,ink)
type(['Inspired by Indonesian traditions','Ketupat, bedug, cookies & lanterns','SVG   ·   EPS   ·   Transparent PNG','Design examples  ·  Illustrations only','aisyahdesigns.gumroad.com'][i],1510,37,ink,'600')
c.restore()}
window.frame=f=>{const t=f/30,i=Math.floor(t/3),s=t%3;scene(i,s)
if(s>2.55){c.save();c.beginPath();c.arc(540,1970,2170*(.5-.5*Math.cos(Math.PI*(s-2.55)/.45)),0,7);c.clip();scene((i+1)%5,0);c.restore()}
return canvas.toDataURL('image/jpeg',.97).split(',')[1]}
},src)
const file=out+'Ramadan-Eid-Showcase-SFX.mp4'
const proc=spawn(ff,['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-','-i',out+'audio/mix.m4a','-map','0:v','-map','1:a','-c:a','copy','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',file],{stdio:['pipe','inherit','inherit']})
const done=once(proc,'exit')
for(let f=0;f<450;f++){const buf=Buffer.from(await p.evaluate(n=>window.frame(n),f),'base64');if(!proc.stdin.write(buf))await once(proc.stdin,'drain')}
proc.stdin.end();if((await done)[0])throw Error('encode')
execFileSync(ff,['-y','-i',file,'-vf','select=eq(mod(n\\,90)\\,60),scale=216:384,tile=5x1','-frames:v','1','-q:v','2',out+'preview.jpg'],{stdio:'inherit'})
}finally{await b.close()}

