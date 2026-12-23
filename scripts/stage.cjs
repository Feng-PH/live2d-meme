'use strict';
const fs=require('node:fs'), path=require('node:path');
const {createCanvas,loadImage,Path2D,GlobalFonts}=require('@napi-rs/canvas');
const {check,clamp,smooth,state}=require('./core.cjs');
const {sin,cos,exp,PI}=Math, TAU=2*PI;
const positions=[[158,275,-16,266],[924,297,14,268],[150,524,-12,242],[917,946,16,280],
  [165,1024,13,282],[940,488,-12,242],[523,923,-6,360]];
const ring=[[238,424,-21,304],[813,400,18,316],[146,712,-43,260],[850,1030,-18,296],
  [230,1034,19,310],[928,687,39,265],[545,1130,1,310]];
function spots(p,end){
  if(end?p.ring:p.positions) return end?p.ring:p.positions;
  if(p.marks.length===7) return end?ring:positions;
  return p.marks.map((_,i)=>{
    const angle=TAU*i/p.marks.length-PI/2;
    return end?[540+393*cos(angle),738+386*sin(angle),12*sin(i*9),Math.min(260,1840/p.marks.length)]
      :[i%2?934:146,238+Math.floor(i/2)*920/Math.max(1,Math.ceil(p.marks.length/2)-1),i%2?14:-14,240];
  });
}
function font(p,root) {
  if(p.font){
    const name='MemeUser';
    check(GlobalFonts.registerFromPath(path.resolve(root,p.font),name),'Font failed to load');
    return name;
  }
  const chosen=['Microsoft YaHei','PingFang SC','Noto Sans CJK SC','Noto Sans SC','Source Han Sans SC','WenQuanYi Zen Hei'].find(x=>GlobalFonts.has(x));
  if(!chosen && /[\u3400-\u9fff]/.test([p.title,p.counter,p.caption,p.stamp].join('')))
    throw Error('Install a Chinese font or set font in project.json (local TTF/OTF).');
  return chosen || 'sans-serif';
}
async function prepare(p,root) {
  const family=font(p,root), cache=new Map(), layers=[];
  const canvas=createCanvas(p.width,p.height), c=canvas.getContext('2d');
  async function image(file) {
    if(!file)return null;
    if(!cache.has(file)){
      const full=path.resolve(root,file);
      check(fs.statSync(full).isFile(),'Not a local image: '+full);
      cache.set(file,await loadImage(fs.readFileSync(full)));
    }
    return cache.get(file);
  }
  const bg=await image(p.map), sticker=await image(p.sticker), chibi=await image(p.chibi);
  let preset=null,profile;
  if(p.character){
    profile=require('../assets/cast.json')[p.character];
    const portrait=await image(p.portrait), sheet=await image(p.sheet);
    const make={xiaomai:require('./rig-xiaomai.cjs'),luna:require('./rig-luna.cjs'),jifeng:require('./rig-jifeng.cjs')}[p.character];
    preset=make(c,portrait,sheet);
  }
  for(const layer of p.layers){
    const variants=new Map();
    for(const name of new Set([layer.src,...Object.values(layer.states||{})].filter(Boolean))){
      const img=await image(name);
      const [x,y,w,h]=layer.crop || [0,0,img.width,img.height];
      check(x>=0 && y>=0 && x+w<=img.width && y+h<=img.height,'crop exceeds '+name);
      const part=createCanvas(w,h), d=part.getContext('2d');
      if(layer.mask)d.clip(new Path2D(layer.mask));
      d.drawImage(img,x,y,w,h,0,0,w,h);variants.set(name,part);
    }
    layers.push({...layer,variants});
  }
  const from=spots(p,false), to=spots(p,true);
  function group(x,y,r,s,draw){
    c.save(); c.translate(x,y); c.rotate(r); c.scale(s,s); draw(); c.restore();
  }
  function alpha(a,draw){if(a<=0)return;c.save();c.globalAlpha*=clamp(a);draw();c.restore();}
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function word(text,x,y,size,col,border=0,edge='#241934',limit=998){
    c.textAlign='center'; c.textBaseline='middle';c.font='bold '+size+'px "'+family+'"';
    if(border){c.strokeStyle=edge;c.lineWidth=border;c.strokeText(text,x,y,limit);}
    c.fillStyle=col;c.fillText(text,x,y,limit);
  }
  function popText(text,y,size,fg,limit){
    word(text,4,y+9,size,fg,20,'#2b192f',limit);
    word(text,0,y,size,fg,12,'#2b192f',limit);
  }
  function star(x,y,size,angle){
    group(x,y,angle,size,()=>{c.fillStyle='#fffad5';c.fill(new Path2D('M0 -1 Q.1 -.1 .84 0 Q.1 .1 0 1 Q-.1 .1 -.84 0 Q-.1 -.1 0 -1Z'));});
  }
  function background(s){
    const g=c.createLinearGradient(0,0,0,1350);
    g.addColorStop(0,p.accent);g.addColorStop(.55,p.middle);g.addColorStop(1,p.paper);box(0,0,1080,1350,g);
    alpha(s.heat,()=>{
      const hot=c.createRadialGradient(540,680,180,540,680,960);
      hot.addColorStop(0,'#ff6e51');hot.addColorStop(.5,'#d32239');hot.addColorStop(1,'#4c0925');
      box(0,0,1080,1350,hot);
    });
    if(bg)alpha(p.mapOpacity,()=>{
      const k=Math.max(1080/bg.width,1350/bg.height);
      c.drawImage(bg,540-bg.width*k/2,675-bg.height*k/2,bg.width*k,bg.height*k);
    });
    group(540,680,.19*s.time,1+.014*cos(s.beat*TAU),()=>{
      c.strokeStyle='#fffafa60';c.lineWidth=6;c.beginPath();c.arc(0,0,462,0,TAU);c.stroke();
      for(let i=0;i<72;i++){box(-2,-488,4,i%6?12:56,'#ffffff80');c.rotate(TAU/72);}
    });
    alpha(.7*smooth((s.heat-.38)/.58),()=>group(540,683,0,1,()=>{
      for(let i=0;i<87;i++){
        c.rotate(.072+.005*sin(i*93)); c.fillStyle=i%3?'#54052390':'#fff0d98f';
        c.beginPath();c.moveTo(0,500+132*cos(i*8+Math.floor(s.beat*4)));
        c.lineTo(-8,960);c.lineTo(12,960);c.fill();
      }
    }));
    for(let i=0;i<42;i++)alpha(.45+.24*sin(i+s.beat),()=>star(i*307%1080,(i*137-s.time*26%1350+1350)%1350,5+i%9,.1*s.time));
  }
  function actor(s,neutral=false) {
    if(preset){
      const [cx,cy]=profile.at;
      const z=neutral?(s.phase==='intro'?.88:1.01):.927+.041*s.heat+.016*Math.sin(s.beat*TAU);
      group(540,neutral?(s.phase==='intro'?753:665):719,0,z,()=>{
        c.translate(-cx,-cy);
        if(s.phase==='intro')preset({...s,face:'smirk',age:1.0},true);
        else preset(s,neutral);
      });
      return;
    }
    const b=s.beat*TAU, angry=s.heat>.76, nod=neutral?0:sin(20*s.age)*exp(-9*s.age);
    const sway=neutral?0:sin(b/4)*11,shake=angry?sin(6.1*b)*4:0;
    for(const l of layers){
      const img=l.variants.get(l.states?.[s.face] || l.src);
      const [x,y,w,h]=l.at || [0,0,1080,1350];
      const [px,py]=l.pivot || [540,810];
      let dx=0,dy=0,r=0;
      if(!neutral){
        switch(l.motion){
          case 'still': break;
          case 'hair': dx=sway*.8; dy=8*sin(b/4-.45)-9*nod; r=.034*sin(b/4-.6)+.012*cos(b+.4)+.038*nod;break;
          case 'head': case 'face':
            dx=sway+shake;dy=9*sin(b/4)+6*cos(b)-23*nod+shake;r=.028*sin(b/4)+.12*nod+.003*shake;break;
          case 'hands':dx=8*sin(.51*b)+shake;dy=-12*cos(b+.33)-14*nod+4*sin(2*b)+shake;r=.039*sin(.5*b-1)+.018*sin(2*b)+.17*nod;break;
          case 'prop':r=.055*sin(b/4-.4)+.03*nod;break;
          default: dy=4*sin(b/4);
        }
      }
      group(px+dx,py+dy,r,1,()=>c.drawImage(img,x-px,y-py,w,h));
    }
  }
  function stamps(f,s){
    for(let i=0;i<s.count;i++){
      const dt=(f-p.marks[i])/p.fps;
      let [x,y,r,w]=from[i];
      if(s.phase==='end'){
        const t=Math.max(0,(f-p.end)/p.fps-.011*(i%3));
        const k=1-exp(-21*t)*cos(15*t);
        [x,y,r,w]=from[i].map((v,j)=>v+(to[i][j]-v)*k);
      }else{
        x+=(540-x)*.15*exp(-29*dt);r+=13*cos(i*3)*exp(-21*dt);
        w*=1+.38*exp(-14*dt)*cos(23*dt);
      }
      group(x,y,r*PI/180,w/280,()=>{
        if(sticker){const h=280*sticker.height/sticker.width;c.drawImage(sticker,-140,-h/2,280,h);}
        else{
          word(p.stamp,1,5,64,'#d5313c',19,'#421e32',266);
          word(p.stamp,0,0,64,'#d5313c',12,'#fff9ed',266);
        }
      });
    }
  }
  function frame(f,poster=false){
    const s=state(p,f), b=s.beat*TAU;
    c.save(); c.scale(p.width/1080,p.height/1350); c.lineJoin='round';c.lineCap='round';
    background(s);
    if(poster){
      actor(s,true);
      group(540,p.titleY??915,-.04,1,()=>popText(p.title,0,113,'#fff6d4',970));
    }else if(s.phase==='intro'){
      const k=f/p.enter;
      group(540,708+492*(1-smooth(k*1.37)),0,.76+.21*k,()=>{c.translate(-540,-684);actor(s,true);});
      alpha(.63*(1-smooth((k-.78)/.22)),()=>box(0,0,1080,1350,'#291638'));
      alpha(1-smooth((k-.85)/.15),()=>group(540,650,-.035,1-.15*k+.02*cos(b),()=>popText(p.title,0,121,'#fff5db',990)));
    }else if(s.phase==='play'){
      word('TIME  '+s.clock,540,78,103,s.heat>.55?'white':'#241835',5,'#ffffff4d',870);
      group(540,691,.007*sin(b/4),1+.012*cos(b)+.041*exp(-17*s.since),()=>{
        c.translate(-540,-690);actor(s);
      });
      if(s.count)group(966,735,-.055,1+.19*exp(-17*s.since),()=>{
        word(p.counter+' '+s.count,0,0,77,'#201832',12,'#fff5ed',194);
      });
      stamps(f,s);
    }else{
      const t=(f-p.end)/p.fps, k=Math.min(656/chibi.width,446/chibi.height);
      group(540,710-52*exp(-9*t)*cos(24*t),.31+.2*exp(-9*t)*cos(20*t),k*(1+.085*sin(24*t)*exp(-8*t)),()=>{
        c.drawImage(chibi,-chibi.width/2,-chibi.height/2);
      });
      stamps(f,s);
      group(540,190,-.028,1,()=>popText(p.caption,0,122,'#fff8e1',910));
    }
    for(let y=0;y<1350;y+=5)box(0,y,1080,1,'#2912380b');
    c.restore();return canvas;
  }
  return frame;
}
module.exports={prepare};
