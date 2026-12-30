import puppeteer from 'puppeteer-core';
import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('./',import.meta.url));
const ink='#482d29', brown='#875039', dark='#321f20', cream='#f9e2c1', fold='#dfad82', light='#fff3d9', blue='#6781a2', shadow='#d1c3b7', skin='#f7b982', shade='#db805a', blush='#ed895e', white='#fff5df';
const g=(id,s)=>'<g id="'+id+'">'+s+'</g>';
const p=(d,f=ink,s='none',w=0,a=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"'+(a===1?'':' opacity="'+a+'"')+'/>';
const o=(d,c,w=3.7)=>p(d,c,ink,w);
const l=(d,w=2,c=ink,a=1)=>p(d,'none',c,w,a);
const dot=(x,y,r,c)=>p('M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0',c);
const stitch=(d)=>l(d,1.5,brown,.72);
const main=g('Cozy-Sketchbook',
g('Shirt',o('M241 606Q284 466 370 405L527 380L685 414Q742 407 778 520L793 626Q559 718 241 606Z',white,2.7)+
l('M246 608L315 454M278 626L342 433M307 641L359 428M338 656L379 412M365 661L401 401M395 670L423 416M430 671L445 409M461 675L473 421M490 678L499 416M519 682L524 410M547 681L553 400M577 680L580 409M607 683L607 411M638 675L632 410M668 668L654 406M701 664L681 401M731 656L701 408M766 646L723 412M798 630L745 430',8,blue)+
p('M364 435Q442 483 519 528Q564 559 611 490L640 450L685 630Q563 662 520 590Q453 474 364 435',ink,'none',0,.16)+l('M339 452Q412 389 464 629M407 489L392 529M419 542L437 609M520 501L544 653',1.6))+
g('Hijab',o('M261 518Q287 411 389 364Q414 359 419 320C339 157 507 64 589 109Q676 150 680 301L673 408Q621 484 542 512Q497 505 441 452C365 384 321 458 261 518Z',cream,2.6)+
p('M419 320Q446 369 543 397Q460 377 387 388Q461 354 419 320M295 476Q358 372 467 448Q522 495 576 465Q626 435 663 385Q628 456 542 510C425 433 386 361 295 476M445 157Q395 258 499 362Q367 248 445 157',fold)+
p('M452 241Q518 75 619 148L658 213Z',dark)+l('M420 321Q442 371 556 394Q603 402 655 356M431 179Q382 280 512 366M285 464Q350 361 475 410Q591 456 654 377M361 414Q425 401 497 463Q551 503 622 439',1.9,brown)+stitch('M445 188Q412 250 484 328M405 386Q484 378 530 405M313 436Q383 378 471 421M491 129Q559 91 610 132'))+
g('Face',o('M459 249C468 181 563 133 610 156Q650 177 660 247C676 304 642 347 599 357C550 361 475 315 459 249Z','#eaa071',2.7)+
p('M461 248Q471 203 533 171Q461 227 500 280Q539 335 618 348Q581 376 505 313Z',shade)+
p('M488 255Q515 225 567 223L639 203Q653 212 655 247Q612 236 557 265Q519 287 488 255','#eb7b52','none',0,.8)+
g('Brows',p('M495 209Q512 179 545 180Q555 181 552 190Q520 188 495 209M586 170Q602 145 628 173Q605 161 586 174',dark))+
g('Side-glance',p('M505 229Q527 197 560 217Q532 230 505 229M587 204Q606 173 630 190Q608 202 587 204',white)+
p('M519 215Q510 225 523 227Q542 226 535 209ZM598 190Q593 201 605 200Q620 195 612 185Z',dark)+
p('M493 225L504 226Q531 193 560 218Q531 205 511 230L497 233L503 229ZM585 205Q598 181 616 183Q630 188 636 180L631 189Q607 181 585 205',dark)+
l('M504 223l-6 -4M509 220l-5 -6M625 186l5 -6M510 230Q534 228 556 218M594 203L628 191',1.3)+dot(526,215,1.8,white)+dot(604,190,1.6,white))+
g('Nose',p('M572 205Q597 228 592 239L569 246L558 242L581 236',shade)+l('M578 213Q604 236 582 240M555 239Q554 249 566 245Q572 242 575 245',1.7,brown))+
g('Smile',p('M534 284Q552 283 571 269L582 269Q589 262 597 265L615 260Q593 298 534 284','#b64c38')+p('M530 279Q536 290 578 274Q606 269 614 257L617 265L612 264Q603 272 577 277Q526 296 530 279',dark)+stitch('M564 296Q587 297 598 285'))+dot(503,270,1.7,dark)+l('M510 253l4 -7M518 253l4 -8M526 251l4 -8M626 223l4 -8M632 222l4 -8',1.7,'#be5335'))+
g('Hand',o('M594 360Q629 323 620 296Q613 273 631 257L648 238Q661 230 667 246Q687 253 687 273Q701 306 673 346L681 371L630 400Z',skin,2.5)+p('M623 303Q642 324 616 364L599 359Q626 325 623 303M678 273Q693 296 660 341L675 364L671 343Q696 305 678 273',shade)+l('M630 282Q631 261 660 244M642 282Q653 254 672 253M657 284Q660 270 680 264',1.7,brown))+
g('Sleeve',o('M586 416L602 355Q641 368 683 340L707 414Q767 459 805 606Q781 659 683 652Q651 497 586 416Z',white,2.7)+
l('M598 354L614 431M616 350L637 440M638 345L662 447M660 337L685 433M680 334L704 421M620 448Q675 513 699 664M645 435Q707 522 720 664M667 430Q726 517 744 661M688 419Q756 517 769 651M708 418Q780 521 792 634M733 419L814 604',8,blue)+l('M586 416Q642 451 707 414M669 449L694 483M688 442L715 477',2)+dot(676,395,8,ink)+dot(676,395,6,cream)+dot(676,395,2,ink)));
const files=[['Aisyah-Cozy',main,[205,63,640,640]]];
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu','--no-first-run']});
try{
const page=await browser.newPage();
for(const [name,art,[x,y,w,h]] of files){
const make=(body)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[x,y,w,h].join(' ')+'" width="'+w*2+'" height="'+h*2+'" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
await page.setContent('<body style="margin:0">'+make(art)+'</body>');
const svg=await page.evaluate(()=>{
const root=document.querySelector('svg');
const NS='http://www.w3.org/2000/svg';
for (const group of root.querySelectorAll('g')) {
 const stripe=group.querySelector(':scope > path[stroke="#6781a2"]');
 if (!stripe) continue;
 const edge=group.firstElementChild;
 const rim=edge.cloneNode();
 rim.setAttribute('fill','none');
 const clip=document.createElementNS(NS,'clipPath');
 const cid='cut-'+root.firstElementChild.id+'-'+group.id;
 clip.id=cid;
 const base=edge.cloneNode();
 base.setAttribute('stroke','none');
 clip.append(base);
 const defs=document.createElementNS(NS,'defs');defs.append(clip);group.prepend(defs);
 stripe.setAttribute('clip-path','url(#'+cid+')');
 const advance=group.id==='Blouse'?20:group.id==='Upper-sleeve'?9:5;
 const seg=document.createElementNS(NS,'path');
 let runs='';
 for(const part of stripe.getAttribute('d').split('M').slice(1)){
   seg.setAttribute('d','M'+part);const len=seg.getTotalLength();
   const first=seg.getPointAtLength(0),next=seg.getPointAtLength(3),end=seg.getPointAtLength(len),prev=seg.getPointAtLength(len-3);
   const ext=(a,b)=>Math.round(a+advance*(a-b)/3);
   runs+='M'+ext(first.x,next.x)+' '+ext(first.y,next.y)+'L'+part+'L'+ext(end.x,prev.x)+' '+ext(end.y,prev.y);
 }
 stripe.setAttribute('d',runs);
 group.append(rim);
}
let seed=49;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
const hatch=[[],[]],outlines=[];
for(const path of [...root.querySelectorAll('g > path')]){
 const {x,y,width:w,height:h}=path.getBBox();
 const draw=(x,y,u,v)=>'M'+Math.round(x)+' '+Math.round(y)+'l'+Math.round(u)+' '+Math.round(v);
 if(path.getAttribute('fill')!=='none'&&w*h>3800){
 for(let i=0;i<w*h/25;i++){
 const X=x+rand()*w,Y=y+rand()*h,dx=2+rand()*10,dy=-dx*(.6+rand()*.7);
 if(path.isPointInFill(new DOMPoint(X,Y))&&path.isPointInFill(new DOMPoint(X+dx,Y+dy)))hatch[i%2].push(draw(X,Y,dx,dy));
 }}
 if(+path.getAttribute('stroke-width')>=3&&path.getAttribute('stroke')==='#482d29'){
 if(path.parentNode.id!=="Face")continue;const len=path.getTotalLength();
 for(let t=0;t<len;t+=7+rand()*15){
 const a=path.getPointAtLength(t),b=path.getPointAtLength(t+5+rand()*20);
 outlines.push(draw(a.x+rand()*7-3.5,a.y+rand()*7-3.5,b.x-a.x,b.y-a.y));
 }}
}
root.insertAdjacentHTML('beforeend','<g id="Pencil-grain" fill="none"><path stroke="#6e3727" opacity=".075" stroke-width="1.3" d="'+hatch[0].join('')+'"/><path stroke="#fff8e1" opacity=".16" stroke-width="1.6" d="'+hatch[1].join('')+'"/><path stroke="#542b20" opacity=".44" stroke-width="1.45" d="'+outlines.join('')+'"/></g>');
return root.outerHTML;
});
await writeFile(dir+name+'.svg','<?xml version="1.0" encoding="UTF-8"?>\n'+svg);
const W=Math.round(w*900/h);
await page.setViewport({width:W,height:900});
await page.setContent('<body style="margin:0;background:#fff"><div style="width:'+W+'px;height:900px">'+svg.replace('<svg ','<svg style="width:100%;height:100%" ')+'</div></body>');
await page.screenshot({path:dir+name+'.png'});
if(!globalThis.views)globalThis.views=[];
globalThis.views.push(svg.replace('<svg ','<svg style="width:100%;height:100%" '));
console.log(name,svg.length);
}
}finally{await browser.close()}
