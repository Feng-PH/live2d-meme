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

 const outline='M0 0 H1024 V514 L876 481 Q842 507 774 481 Q716 445 691 458 Q746 528 810 514 L776 553 Q737 533 715 505 L674 483 L643 577 Q592 618 531 660 Q519 665 509 658 Q441 621 418 603 L367 550 L345 516 Q318 566 218 583 Q258 546 267 503 L201 536 L140 563 L79 560 L0 533 Z'
const hands='M232 1167 Q243 1145 248 1105 L259 1086 L279 1034 Q280 1002 330 995 Q358 993 396 1008 L396 1016 L622 1016 Q616 1005 675 993 L703 998 Q740 1007 739 1047 L753 1081 L767 1103 L781 1168 Q784 1224 728 1234 Q696 1230 678 1192 L626 1189 L622 1177 H393 L392 1189 L339 1197 Q298 1250 263 1224 Q235 1210 232 1167Z'
const foreL='M70 1304 Q109 1254 165 1265 L171 1244 L198 1223 L201 1199 L231 1153 L251 1143 L273 1205 L323 1227 Q317 1253 297 1274 L272 1319 Q245 1400 174 1433 L150 1459 L74 1421 L31 1340Z'
const foreR='M943 1305 Q912 1255 851 1264 L842 1244 L821 1224 L817 1192 L791 1152 L768 1141 L744 1207 L696 1225 Q702 1251 724 1270 L746 1326 Q766 1402 852 1445 L883 1458 L942 1417 L986 1324Z'
const leftCurls='M0 394 L159 438 L344 401 L373 530 L396 557 L431 610 L418 727 L285 755 Q142 716 106 888 L107 960 L107 1042 L95 1068 L85 1162 L60 1229 H0Z'
const rightCurls='M1024 398 L836 403 L695 414 L657 529 L607 607 L623 712 L754 754 Q917 723 924 938 L922 1040 L929 1110 L936 1192 L966 1245 L1024 1263Z'
const lockL='M392 590 Q478 707 383 772 L326 789 Q233 845 302 928 Q271 910 260 887 L258 852 Q193 861 199 951 L182 931 Q164 844 246 786 L250 758 L312 740 Q422 715 313 639Z'
const lockR='M650 563 Q601 654 658 745 L713 774 Q848 896 674 947 Q811 949 806 825 Q853 895 798 917 Q879 893 783 757 Q691 686 727 593 Z'
function bodyLayers(){
 for(let [name,path] of Object.entries({hands,foreL,foreR,lockL,lockR,leftCurls,rightCurls})){
  rig[name]=layer(1024,1536,()=>{
   if(name.startsWith('lock')){
    let mask=layer(1024,1536,()=>{c.filter='blur(7px)';D(path,'white')})
    c.drawImage(main,0,0);c.globalCompositeOperation='destination-in';c.drawImage(mask,0,0)
   }else clip(path,()=>c.drawImage(main,0,0))
  })
 }
 rig.body=layer(1024,1536,()=>{
  clip('M100 919 Q92 743 215 757 L291 760 L406 717 L432 623 L448 600 H586 L603 637 L628 704 L765 760 Q929 727 927 939 L912 1034 L926 1055 L941 1242 L1024 1329 V1536 H0 L0 1319 L80 1251 L98 1050 L108 1030 Z',()=>{
   c.drawImage(main,0,0)
   D('M441 657 L436 580 H603 L596 659 Q580 668 550 675 Q526 680 522 692 L514 692 Q507 681 480 675 Q449 668 441 657Z',grad(0,601,0,695,'#802630','#c46d64','#ffbd97'))
   // Reconstruct the small areas of fabric revealed by the phone tilting.
   D('M244 1105 L285 1012 L330 990 L406 1004 L432 1014 L487 1014 L542 1014 L601 1013 L683 988 L737 1001 L762 1088 L784 1153 L767 1196 L691 1208 L615 1189 L405 1191 L345 1205 L259 1208Z',grad(510,988,510,1201,'#322931','#1a1922','#191720','#26222b'))
   D('M503 1013 L529 1014 L524 1220 H504Z','#100e1c')
   D('M513 1015 L516 1212','#8c6986',5)
   for(let y=1033;y<1214;y+=6)box(509,y,11,2,'#393040')
   D('M306 1158 L350 1157 L331 1217 L313 1230 L269 1220 L245 1192Z','#1a101f')
   D('M706 1160 L763 1172 L763 1208 L730 1232 L700 1221 L678 1194Z','#1e1224')
  })
 })
}
function forearm(left,x,y,ang){
 let ex=left?135:888,ey=1353,wx=left?261:757,wy=1206
 let a=wx-512,b=wy-1097,dx=512+x+cos(ang)*a-sin(ang)*b-ex,dy=1097+y+sin(ang)*a+cos(ang)*b-ey
 let rot=atan2(dy,dx)-atan2(wy-ey,wx-ex),sc=hypot(dx,dy)/hypot(wy-ey,wx-ex)
 let phi=atan2(wy-ey,wx-ex)
 group(ex,ey,rot+phi,sc,()=>{c.rotate(-phi);c.translate(-ex,-ey);c.drawImage(left?rig.foreL:rig.foreR,0,0)},1)
}
function puppet(j,b,u){
 let st=j===3,bb=b*tau,a=sin(bb),pp=cos(bb),d=exp(-u*4),nod=sin(u*8)*d,wob=sin(6.65*bb),wig=sin(bb*4.13)
 let x=sin(bb*.254)*10+nod*8,y=5*pp+10*sin(bb/4+.15)-20*nod+[0,7,15,13][j]
 let ang=sin(bb*.25)*.026+sin(bb*1.5)*.006+nod*.137
 if(st){x+=wob*4.3;y+=wig*5;ang+=sin(bb*.45)*.023}
 if(j==2){x+=wob*2.3;y+=wig*2.3}
 if(frameID>=526&&frameID<=638)ang-=.046
 D('M166 477 Q185 293 506 290 Q847 329 847 531 L846 783 H176Z',grad(143,531,807,596,'#6d241c','#411818','#351012','#672112'))
 for(let side of [-1,1]){
  let sway=-ang*.45+sin(bb*.25-.64)*.015+side*(.009*sin(bb-.41)+nod*.032+(st?.008*wig:0))
  group(514+side*192+x*.42,470+y*.35,sway,1,()=>{
    c.translate(-514-side*192,-470)
    if(side<0){
      D("M239 673 Q78 773 115 879 Q156 710 276 762Z","#641f15")
      D("M109 853 Q94 917 136 991 L150 855Z","#792918")
    }else{
      D("M805 667 Q952 769 910 880 Q864 733 766 765Z","#652118")
      D("M905 846 Q943 947 880 1008 L888 853Z","#8c2f20")
    }
    c.drawImage(side<0?rig.leftCurls:rig.rightCurls,0,0)
  })
 }
 c.drawImage(rig.body,0,0)
 for(let side of [-1,1]){
  let delta=sin(bb-.82)*.006+sin(bb*.25-.82)*.013+side*nod*.027
  around(514+side*155,610,delta,1,()=>c.drawImage(side<0?rig.lockL:rig.lockR,0,0))
 }
 group(520+x,666+y,ang,1,()=>{
  c.translate(-520,-666)
  let blink=blinkNow
  c.drawImage(blink?(j==0?rig.closed:rig.closed1):heads[j],0,0)

  if(j==0&&!blink){let k=unit(1-abs(u-1.17)/.55);if(k>0){sparkle(600,457,27*k,'#fffdda',u);sparkle(630,438,k*13)}}
  if(j==1)fade(smooth((u-.52)*2),()=>drop(650,485+u*13,10+smooth(u-.6)*5,-.1))
  if(j==2||j==3)anger(579,333,(44+9*pp+nod*21)*(j==2?1:1.28))
 })
 let px=sin(bb*.51)*8+(st?wig*4:0),py=-2-12*cos(bb+.33)-15*nod+4*sin(2*bb)+(st?7*wob-8:0)
 let pa=.038*sin(bb*.5-1)+.016*sin(bb*2)+nod*.17+(st?.029*wig:0)
 forearm(true,px,py,pa);forearm(false,px,py,pa)
 group(512+px,1097+py,pa,1,()=>{
  c.translate(-512,-1097);c.drawImage(rig.hands,0,0)
  box(240,806,560,441,rad(518,1036,203,st?'#ff394643':'#7ceaff34','#fff0'))
  for(let k=0;k<2;k++){let p=(b*2+k*.5)%1
   if(p<.56)fade(1-p/.56,()=>group(k?703:323,982,k?.65:-.65,.7+p*.68,()=>{D('M-16 -14 L-25 -44 M5 -16 L13 -52','#241c33',11);D('M-16 -14 L-25 -44 M5 -16 L13 -52','#ffe6be',6)}))}
 })
}

function expression(ix,blink){
 let row=ix==0?-1:ix-1
 let head=layer(1024,732,()=>{
   clip(outline,()=>c.drawImage(main,0,0))
   c.globalCompositeOperation='source-atop'
   // Place the face cels within the same copper hair and jawline.
   const full='M338 427 Q420 347 519 343 Q630 342 696 423 L670 486 Q647 561 603 600 L556 631 L518 647 L464 619 Q394 577 363 495Z'
   const eyelids='M331 428 Q377 407 476 440 L518 457 L565 433 L686 415 L679 490 L554 485 L487 485 L376 495Z'
   function paint(num,path){
    let e=faces.width/2
    let face=layer(1024,732,()=>{
      c.drawImage(faces,num%2*e+3,floor(num/2)*e+3,e-6,e-6,284,259,462,450)
      c.globalCompositeOperation='destination-in'
      let mask=layer(1024,732,()=>{c.filter='blur(5px)';D(path,'white')})
      c.drawImage(mask,0,0)
    });c.drawImage(face,0,0)
   }
   if(row>=0)paint(row,full)
   if(blink)paint(3,eyelids)

  })
 return head
}
function buildRig(){
 bodyLayers()
 for(let j=0;j<4;j++)heads.push(expression(j))
 rig.closed=expression(0,true);rig.closed1=expression(1,true)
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
