import fs from 'node:fs'
import chrome from 'puppeteer-core'
import ff from 'ffmpeg-static'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
const root='05_bundles/ramadan_eid_lebaran_mega_kit/',dir=root+'staging/01_SVG_Editable/',out=root+'video-B-revisi/'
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
c.save();c.translate(520,0)
const dark=i===1||i===3,ink=dark?cream:green,accent=dark?gold:red
c.fillStyle=dark?green:cream;c.fillRect(-520,0,1080,1920)
function label(str,x,y,w,ang=0,col=accent){
c.save();c.translate(x,y);c.rotate(ang);box(0,0,w,83,13,col);type(str,14,39,dark?green:cream,'600');c.restore()}
function pop(n,x,y,w,start,angle=0){
let u=Math.max(0,Math.min(1,(t-start)/.48))
if(!u)return
const scale=1+2.4*(u-1)**3+1.4*(u-1)**2
c.save();c.shadowColor='#23180328';c.shadowBlur=22;c.shadowOffsetY=14
pic(n,x,y+3*Math.sin(t*4+start),w*scale,angle+(1-u)*.18);c.restore()}
type('AISYAH DESIGNS',210,29,ink,'600',6)
const lines=[['POV: nemu aset','Ramadan yang ada…'],['…sama mobil','mudiknya juga'],['sekalian intip','meja Lebaran'],['kalau dipakai','buat desain?'],['Ramadan & Eid','Collection']]
type(lines[i][0],363,88,ink,'600',-2)
c.save()
if(i===1){
c.translate(305,448)
const grad=c.createRadialGradient(-16,-23,3,0,0,48);grad.addColorStop(0,'#fff29d');grad.addColorStop(.78,'#ffcb42');grad.addColorStop(1,'#f59820')
c.fillStyle=grad;c.beginPath();c.arc(0,0,45,0,7);c.fill()
c.strokeStyle='#532815';c.lineWidth=5;c.lineCap='round'
for(const k of [-1,1]){
c.save();c.scale(k,1)
c.beginPath();c.moveTo(10,-23);c.quadraticCurveTo(16,-16,29,-18);c.stroke()
box(21,13,12,49,6,'#52caff');box(19,12,3,43,2,'#b4f3ff')
c.beginPath();c.moveTo(10,-6);c.quadraticCurveTo(21,-15,31,-6);c.stroke();c.restore()}
c.fillStyle='#612522';c.beginPath();c.ellipse(0,18,11,16,0,0,7);c.fill()
box(0,27,16,8,4,'#ff8176');c.translate(-365,-448)}
type(lines[i][1],479,86,accent,'italic',-3)
c.restore();if(i===0){
pic(51,0,895,1210+55*ease(t/1.4),-.055+.03*Math.sin(t*3))
if(t>.48)label('opor ayam!',0,1270,352,0)
if(t>1.5)type('ketupatnya ikut dong',1400,52,green,'italic')
}
if(i===1){
const x=-890*(1-ease(t/.94))+t*31-30
for(let j=0;j<9;j++)box(630-((j*163+t*390)%1467),1168,97,6,3,gold)
pic(46,x,875+5*Math.sin(t*10),1100)
if(t>.84)label('koper aman?',0,1290,328,0)
if(t>1.35)type('tinggal berangkat wkwk',1425,50,cream,'italic')
}
if(i===2){
for(const [j,n] of [52,51,44].entries()){
const y=697+j*302
c.save();c.globalAlpha=ease((t-j*.2)/.34)
box(0,y,836,278,30,'#fffdf5')
c.save();c.translate(166,0);type(['Rendang','Opor ayam','Kue & kurma'][j],y+17,53,green,'italic',-1);c.restore()
pop(n,-206,y,j===2?362:472,j*.2,0);c.restore()
}
}
if(i===3){
for(let j=0;j<2;j++){
const u=ease((t-j*.42)/.74)
c.save();c.scale(.94,.94);c.translate(0,65);c.translate((j?225:-225)*u,950+j*62+1150*(1-u));c.rotate((j?1:-1)*(.047+.008*Math.sin(3*t)));c.shadowColor='#001e19aa';c.shadowBlur=28;c.shadowOffsetY=20
box(0,0,444,616,j?[220,220,0,0]:6,j?'#ffda8a':cream);c.shadowColor='transparent'
if(!j){type('SALAM DARI RUMAH',-224,19,green,'600',3);pic(46,0,-68,450);type('Selamat',135,56,green);type('Idulfitri',194,56,green);type('Mohon maaf lahir dan batin',255,23,green,'italic')}
else{type('MENU SPESIAL',-169,20,green,'600',3);type('Lebaran',-93,69,green,'italic');pic(51,0,58,436);type('Ketupat & Opor',236,40,green)}
c.restore()}
type('Contoh desain · Kit berisi ilustrasi saja',1470,38,cream,'600')
}
if(i===4){
for(const [j,n] of [23,46,43,21,51,42].entries()){const x=(j%3-1)*288,y=698+Math.floor(j/3)*241;box(x,y,271,221,24,'#fffdf6');pop(n,x,y,315,.08*j)}
type('85+ elemen ilustrasi',1160,66,green,'600',-1)
type('SVG  ·  EPS  ·  PNG transparan',1240,42,green,'600')
label('cek koleksinya di Gumroad',0,1371,640,0)
type('aisyahdesigns.gumroad.com',1486,42,green,'600')}
c.restore()}
window.frame=f=>{const t=f/30,i=Math.floor(t/3),s=t%3;scene(i,s)
if(s>2.73){const u=(s-2.73)/.27;c.save();c.translate(0,1920*(1-u*u));scene((i+1)%5,0);c.restore()}
return canvas.toDataURL('image/jpeg',.97).split(',')[1]}
},src)
const file=out+'Ramadan-Eid-POV.mp4'
const proc=spawn(ff,['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',file],{stdio:['pipe','inherit','inherit']})
const done=once(proc,'exit')
for(let f=0;f<450;f++){const buf=Buffer.from(await p.evaluate(n=>window.frame(n),f),'base64');if(!proc.stdin.write(buf))await once(proc.stdin,'drain')}
proc.stdin.end();if((await done)[0])throw Error('encode')
execFileSync(ff,['-y','-i',file,'-vf','select=eq(mod(n\\,90)\\,60),scale=216:384,tile=5x1','-frames:v','1','-q:v','2',out+'preview.jpg'],{stdio:'inherit'})
}finally{await b.close()}


