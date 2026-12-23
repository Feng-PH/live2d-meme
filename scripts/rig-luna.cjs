'use strict';
// Pixel masks target the matching 1024 x 1536 portrait.
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const {sin,cos,PI,exp,floor,abs,max,min,sqrt,atan2,hypot}=Math,tau=2*PI
const unit=x=>min(1,max(x,0)),smooth=x=>unit(x)**2*(3-2*unit(x))
module.exports=function build(ctx,main,faces) {
 let c=ctx,rig={},heads=[],frameID=0,blinkNow=false;
 const pth=str=>new Path2D(str),box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},clip=(p,fn)=>{c.save();c.clip(typeof p=='string'?pth(p):p);fn();c.restore()},D=(path,col,width=0)=>{const p=typeof path=='string'?pth(path):path;if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke(p)}else{c.fillStyle=col;c.fill(p)}}
function ell(x,y,a,b,col,w=0){let p=new Path2D();p.ellipse(x,y,a,b,0,0,tau);D(p,col,w)}
function group(x,y,angle,sc,fn,sy=sc){c.save();c.translate(x,y);c.rotate(angle);c.scale(sc,sy);fn();c.restore()}
function fade(a,fn){if(a<=.001)return;c.save();c.globalAlpha*=unit(a);fn();c.restore()}
function around(x,y,ang,sc,fn){group(x,y,ang,sc,()=>{c.translate(-x,-y);fn()})}
function layer(w,h,fn){let old=c,can=createCanvas(w,h);c=can.getContext('2d');c.lineJoin='round';c.lineCap='round';fn();c=old;return can}
function styleGrad(g,colors){colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
const grad=(x,y,a,b,...colors)=>styleGrad(c.createLinearGradient(x,y,a,b),colors),rad=(x,y,r,...colors)=>styleGrad(c.createRadialGradient(x,y,0,x,y,r),colors)

 const facepath='M326 459 Q361 516 426 499 Q541 458 605 469 Q648 472 701 492 L725 486 L724 554 Q697 638 656 668 L620 709 L525 741 L449 704 L402 674 L340 609 Z'
const headpath='M227 257 L254 204 L344 104 L369 70 L443 0 L580 0 L610 108 L748 191 L803 245 L857 338 L785 419 L817 519 L765 654 Q748 712 679 728 Q664 814 609 847 Q651 801 653 740 L616 753 L606 730 L673 703 L667 627 L639 662 Q596 701 542 728 Q532 735 516 727 Q437 681 394 638 L401 697 L402 746 L438 775 L403 755 L417 847 L388 785 L375 743 L350 701 L336 644 L323 635 Q283 640 268 622 L262 598 Q220 586 231 480 Q232 443 259 426 L257 394 Q217 368 208 336 Q208 317 232 286Z'
const earL='M202 270 L251 254 Q314 196 367 180 Q407 165 421 122 L407 71 L310 0 L187 0 Z'
const earR='M610 122 Q629 170 684 193 L779 247 L810 215 L823 0 L673 0 Z'
const EL='M186 272 L246 256 Q314 195 367 178 Q407 164 425 117 L360 44 L278 0 L200 0 Z'
const ER='M608 118 Q627 168 685 191 L780 245 L811 214 L823 0 L670 0 Z'
const hands='M244 1196 L257 1133 Q251 1112 274 1094 L296 1045 Q305 1013 364 1023 L400 1035 L403 1046 L629 1046 L633 1033 L674 1020 Q730 1021 735 1053 L756 1095 Q779 1104 773 1146 L787 1187 Q794 1255 736 1260 L707 1229 L688 1215 L634 1205 L630 1198 L401 1198 L396 1206 L348 1216 L313 1249 Q248 1267 244 1196Z'
const foreL='M18 1345 Q34 1287 95 1261 Q135 1252 152 1256 L175 1224 L192 1224 L222 1197 Q225 1170 250 1160 L265 1226 L309 1252 Q304 1268 278 1276 L263 1295 Q301 1337 238 1394 L199 1437 L119 1479 L60 1456Z'
const foreR='M1010 1343 Q974 1262 881 1254 L863 1231 L841 1226 L810 1195 Q803 1166 778 1162 L757 1230 L716 1250 Q738 1274 764 1295 Q732 1334 790 1390 L834 1438 L924 1480 L988 1459Z'
const tail='M0 600 L55 349 L243 220 L245 250 Q171 338 258 394 L259 423 Q224 463 232 550 Q242 594 260 598 L268 621 L326 636 L331 656 L290 663 Q265 668 261 738 L224 779 L228 813 L190 829 L144 908 L134 1016 L106 1080 L106 1116 L72 1166 L47 1222 L12 1278 L0 1282Z'
function headSprite(j,blink=false){
 return layer(1024,868,()=>{
  clip(headpath,()=>{c.drawImage(main,0,0)
   if(j||blink)clip(facepath,()=>{
    let a=j-1
    if(j>0)c.drawImage(faces,(a%3)*512+3,floor(a/3)*512+4,506,502,305,395,430,j==3?399:403)
    if(blink)clip('M354 511 L410 514 L482 536 L532 540 L597 517 L689 499 L696 565 L663 571 L622 575 L578 575 L542 560 L493 565 L424 578 L360 561 Z',()=>c.drawImage(faces,515,4,506,502,305,395,430,403))
   })
   if(j>0)D('M410 656 Q452 696 519 727 Q528 732 537 728','#45182a',2.5)
   c.globalCompositeOperation='destination-out';D(EL,'black');D(ER,'black')
  })
 })
}
function buildRig(){
 for(let [name,p] of Object.entries({tail,earL,earR,hands,foreL,foreR}))rig[name]=layer(1024,1536,()=>clip(p,()=>c.drawImage(main,0,0)))
 rig.body=layer(1024,1536,()=>{
  clip('M200 761 L260 738 L273 659 L382 647 L451 670 L465 661 L470 595 L584 594 L595 680 L703 665 L734 672 L835 666 L829 808 L1024 1015 L1024 1536 L0 1536 L0 1294 L52 1225 L67 1176 L114 1104 L99 1068 L118 954 L117 825 Z',()=>{
   c.drawImage(main,0,0)
   D('M302 667 Q320 644 383 639 L465 644 L462 705 Q400 709 425 761 L438 794 Q364 762 302 667Z',grad(317,692,423,745,'#1a1523','#0e0c18','#302335'))
   D('M591 649 L710 638 L754 684 L615 790 L600 751 L619 719 L594 702Z',grad(606,660,684,680,'#35273c','#110e1d','#1f1927'))
   D('M459 735 L457 620 L596 620 L596 735 Q527 767 459 735Z',grad(0,645,0,753,'#421c32','#864750','#edab9d'))
   D('M326 645 L414 645 L415 658 L353 661 L321 663Z','#a687b0')
   D('M303 667 Q362 745 482 820 L498 837 Q388 789 303 667Z','#231c2c')
   D('M362 771 L382 776 L411 816 L441 848 L411 839Z','#3e3049')
   D('M689 663 L759 678 L700 721 L668 738Z','#191321')
   D('M679 653 L759 591 L721 671 L691 664Z','#0000')
   D('M690 677 L735 682 L685 754 L635 808 L619 806 L666 746Z','#241929')
   // Under the handset, cloth and centre zipper
   D('M249 1103 L298 1009 L382 1009 L441 1037 L611 1034 L659 1008 L705 1008 L766 1093 L792 1198 L761 1269 L702 1237 L653 1220 L356 1220 L321 1255 L253 1253 L227 1207Z',grad(390,990,395,1237,'#624b6b','#271d34','#171321'))
   D('M526 1032 L537 1032 L533 1224 L520 1224Z','#a38492')
   for(let j=1036;j<1225;j+=5)box(526-(j-1036)/35,j,10,2,'#211622')
   D('M254 1058 L295 996 L267 1084 L257 1134Z','#201627')
  })
 })
 for(let j=0;j<=6;j++)heads.push(headSprite(j));rig.closed=headSprite(0,true);rig.closed1=headSprite(1,true)
}

function sparkle(x,y,r,col='#fff8cd',rot=0){
 group(x,y,rot,r/100,()=>D('M0 -112 Q12 -12 84 0 Q11 8 0 112 Q-13 11 -84 0 Q-12 -15 0 -112Z',col))
}
function anger(x,y,r){
 group(x,y,.26,r/60,()=>{
  for(let i=0;i<4;i++){let p='M9 44 Q9 11 46 9';D(p,'#fff2eb',19);D(p,'#e82036',11);c.rotate(PI/2)}
 })
}
function drop(x,y,r,ang=0){
 group(x,y,ang,r/20,()=>{let p='M1 -28 Q34 6 11 20 Q-8 31 -15 12 Q-21 0 1 -28Z';D(p,'#562d54',6);D(p,'#6adfff');ell(6,9,4,7,'white')})
}
function forearm(left,x,y,ang){
 let ex=left?123:910,ey=1357, wx=left?258:772,wy=1217
 let a=wx-516,b=wy-1137,dx=516+x+cos(ang)*a-sin(ang)*b-ex,dy=1137+y+sin(ang)*a+cos(ang)*b-ey
 let rot=atan2(dy,dx)-atan2(wy-ey,wx-ex),sc=hypot(dx,dy)/hypot(wy-ey,wx-ex)
 let phi=atan2(wy-ey,wx-ex)
 group(ex,ey,rot+phi,sc,()=>{c.rotate(-phi);c.translate(-ex,-ey);c.drawImage(left?rig.foreL:rig.foreR,0,0)},1)
}
function puppet(j,b,u){
 let st=j==3, tense=j==2,bb=b*tau,a=sin(bb),pp=cos(bb),d=exp(-max(u,0)*4),nod=sin(u*8)*d, wob=sin(6.65*bb),wig=sin(bb*4.13)
 let x=sin(bb*.254)*11+nod*6,y=6*pp+13*sin(bb/4+.15)-23*nod+([0,8,20,20,18,3,6][j]||0)
 let ang=sin(bb*.25)*.023+sin(bb*1.5)*.007+nod*.12
 if(st){x+=wob*5;y+=wig*5;ang+=sin(bb*.45)*.024}
 if(tense){x+=wob*2.3;y+=wig*2.3}
 if(j==4){ang-=.06;y+=6}
 if(j==5)ang+=.055
 // Ponytail lags head 
 group(393+x,222+y,.025*sin(bb*.25-.6)-ang*.54-.02*pp,1.02,()=>{c.translate(-393,-222);D('M132 518 Q147 330 284 198 L390 205 L445 801 L149 885 Q203 693 162 489Z',grad(128,374,380,399,'#c6abd0','#ad91bb','#664673'));c.drawImage(rig.tail,0,0)
 D('M151 407 Q168 341 232 249 L258 274 L263 427 L273 627 L320 644 L272 644 L229 556 L228 414 L214 330 L201 349Z',grad(202,323,273,374,'#d7bce4','#bf9dc7','#806583'))})
 c.drawImage(rig.body,0,0)
 group(524+x,693+y,ang,1,()=>{
   c.translate(-524,-693)
   const ear=(left,n)=>{let xx=left?341:696,yy=174,sig=left?1:-1
   around(xx,yy,sig*(sin(bb-.76+n)*.035+nod*(left?.27:.25)+sin(bb*2.3+n)*.045*exp(-3*(b%1))-(frameID>=525?.09:0)+(st?.06*wig:0)),1.05,()=>c.drawImage(left?rig.earL:rig.earR,0,0))}
   D('M245 274 L269 230 L331 188 L409 117 L450 117 L580 101 Q613 108 653 134 L702 181 L765 235 L769 266 L526 324Z',grad(383,141,371,240,'#181222','#2f2936','#0b0713'));ear(true,0);ear(false,.56)
   let blink=blinkNow
   c.drawImage(blink?(j==0?rig.closed:rig.closed1):heads[j],0,0)
   if(j==0){
    let k=unit(1-abs(u-1)/.54)
    if(k>0&&!blink){sparkle(615,544,35*k,'#fffdeb',u);sparkle(650,523,k*13)}
   }
   if(j==1&&frameID<520){fade(smooth((u-.52)*2),()=>drop(677,544+u*13,11+smooth(u-.6)*5,-.14))}
   if(j==2||j==3)anger(678,378,(39+10*pp+nod*22)*(j==2?1:1.3))
   
   if(j==4)for(let z=0;z<4;z++)D('M'+(365+z*11)+' 501 l3 '+(60-z*10+6*a),'#422660b0',4)
   if(j==5){sparkle(425,552,12+6*a);sparkle(634,562,10-6*a);drop(675,578+u*9,11,0)}
   if(j==6)for(let i=0;i<10;i++){let z=(u*1.12+i*.198)%1,l=i%2?1:-1;fade(sin(PI*z),()=>drop(527+l*(127+(235+65*sin(i*4))*z),569+270*z*z-(95+110*cos(i*2))*z,9+8*z,-l*(1.5+.9*z)))}
 })
 let px=sin(bb*.51)*10+(st?wig*6:0),py=-5-14*cos(bb+.33)-18*nod+5*sin(2*bb)+(j==4?16:0)+(st?9*wob-16:0)
 let pa=.045*sin(bb*.5-1)+.017*sin(bb*2)+nod*.23+(st?.038*wig:0)
 forearm(true,px,py,pa);forearm(false,px,py,pa)
 group(516+px,1137+py,pa,1,()=>{
  c.translate(-516,-1137);c.drawImage(rig.hands,0,0)
  if(j==0||st||j==5){
   let color=st?'#ff244045':'#c0a5f536'
   box(240,844,570,300,rad(526,1091,251,color,'#0000'))
  }
  // Small action accents at fingertips
  for(let k=0;k<2;k++){let p=(b*2+k*.5)%1
   if(p<.56)fade(1-p/.56,()=>group(k?718:324,1009,k?.65:-.65,.75+p*.7,()=>{D('M-16 -14 L-25 -44 M5 -16 L13 -52','#241c33',11);D('M-16 -14 L-25 -44 M5 -16 L13 -52','#ffe6be',6)}))}
 })
}

 buildRig();
 return function pose(state,poster) {
   const name=poster?'smirk':state.face;
   const index=({smirk:0,focus:1,smile:2,rage:3,blink:state.count>=2?1:0})[name];
   if(index===undefined) throw Error('Unknown portrait face: '+name);
   frameID=poster?120:Math.round(state.time*60);
   blinkNow=name==='blink';
   puppet(index,poster?5.24:state.beat,poster?1.17:state.age*2.2);
 };
};
