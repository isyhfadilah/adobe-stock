import fs from 'node:fs'
import puppeteer from 'puppeteer-core'
const base='05_bundles/ramadan_eid_lebaran_mega_kit/',dir=base+'staging/01_SVG_Editable/',out=base+'threads-ramadan-eid/'
fs.mkdirSync(out,{recursive:true})
const files=fs.readdirSync(dir,{recursive:true}).filter(x=>x.endsWith('.svg'))
const img=(n,w,extra='')=>'<img style="width:'+w+'px;'+extra+'" src="data:image/svg+xml;base64,'+fs.readFileSync(dir+files.find(f=>f.includes('S'+n+'_'))).toString('base64')+'">'
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true, args:['--disable-gpu','--no-first-run']})
try{
const page=await browser.newPage()
await page.setViewport({width:1080,height:1350})
const css=`<meta charset="UTF-8"><style>
*{box-sizing:border-box}body{margin:0;color:#073e35;font:34px 'Segoe UI';text-align:center}section{width:1080px;height:1350px;position:relative;overflow:hidden;background:#fff4db}header,footer{position:absolute;left:65px;right:65px;display:flex;align-items:center;justify-content:space-between;letter-spacing:4px;font:600 24px 'Segoe UI';letter-spacing:4px;z-index:2}header{top:54px;border-bottom:2px solid;padding-bottom:22px}footer{bottom:52px;border-top:2px solid;padding-top:24px}h1{font:normal 112px/.99 Georgia;letter-spacing:-6px;margin:0}i{color:#bc492b}img{display:block;margin:auto}p{margin:0;line-height:1.4}.abs{position:absolute;width:100%;left:0}.gold{color:#ffcf6b}.dark{background:#073e35;color:#fff4db}.card{background:#fff7e6;color:#073e35;position:absolute;box-shadow:0 22px 35px #001c1780;display:flex;flex-direction:column;align-items:center;justify-content:center}.card b{font:normal 53px/1 Georgia;letter-spacing:-2px}.card small{font:600 19px 'Segoe UI';letter-spacing:4px}.grid{position:absolute;left:68px;top:418px;display:grid;grid-template-columns:repeat(2,460px);gap:24px}.grid div{background:#fffaf0;border:1px solid #d5b985;border-radius:18px;padding:12px 0 20px;font:600 25px 'Segoe UI'}</style>`
const slides=[
`<h1 class="abs" style="top:175px;font-size:112px">Ramadan &amp; Eid<br><i>Collection</i></h1>
<div class="abs" style="top:396px">${img(46,1080)}</div>
<p class="abs" style="top:1090px">Illustrations inspired by Indonesian traditions,<br>from the journey home to the Eid feast.</p>`,
`<h1 class="abs" style="font-size:112px;top:224px">A little <i class="gold">preview</i></h1>
<div class="card" style="left:88px;top:452px;width:468px;height:640px;transform:rotate(-6deg);outline:2px solid #bb872b;outline-offset:-17px"><small>SALAM DARI RUMAH</small>${img(46,466,'margin:20px auto 4px')}<b>Selamat<br>Idulfitri</b><p style="font:italic 23px Georgia;margin-top:25px">Mohon maaf lahir dan batin</p></div>
<div class="card" style="left:554px;top:495px;width:444px;height:633px;transform:rotate(6deg);background:#ffda8a;border-radius:220px 220px 0 0"><small style="margin-top:38px">MENU SPESIAL</small><b style="font-style:italic;font-size:68px;margin-top:12px">Lebaran</b>${img(51,442,'margin:0 auto')}<b style="font-size:39px">Ketupat &amp; Opor</b><small style="margin-top:20px">AYAM KAMPUNG</small></div>
<p class="abs" style="top:1178px;font-size:26px">Illustrations only · Card and menu templates not included</p>`,
`<h1 class="abs" style="top:155px;font-size:89px">85+ Vector Elements</h1><p class="abs" style="top:295px">30 artboards for Ramadan &amp; Eid designs</p>
<div class="grid">${[[23,'Ketupat'],[43,'Bedug'],[44,'Kue & kurma'],[16,'Lentera']].map(([n,s])=>'<div>'+img(n,418)+s+'</div>').join('')}</div>
<p class="abs" style="top:1170px;font-weight:600">SVG · EPS · Transparent PNG</p>`]
for(const [i,s] of slides.entries()){
await page.setContent(css+'<section class="'+(i===1?'dark':'')+'"><header><span>AISYAH DESIGNS</span><span>0'+(i+1)+' / 03</span></header>'+s+'<footer><span>RAMADAN &amp; EID</span><span>' +['PREVIEW →','INSIDE THE KIT →','VIEW ON GUMROAD ↗'][i]+'</span></footer></section>')
await page.evaluate(()=>Promise.all([...document.images].map(im=>im.decode())))
await page.screenshot({path:out+['01-mudik','02-contoh','03-isi-kit'][i]+'.png'})
}
await page.setViewport({width:1080,height:450})
await page.setContent('<body style="margin:0;display:flex">'+fs.readdirSync(out).filter(f=>f.endsWith('.png')).map(f=>'<img width="360" src="data:image/png;base64,'+fs.readFileSync(out+f).toString('base64')+'">').join(''))
await page.screenshot({path:base+'preview-ramadan-eid.jpg',quality:90})
}finally{await browser.close()}



