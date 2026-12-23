'use strict';
// A small, self-contained drawing kit. Every PNG and note is generated locally.
const fs=require('node:fs'), path=require('node:path');
const {createCanvas,Path2D,GlobalFonts}=require('@napi-rs/canvas');
const {directory}=require('./core.cjs');
const {render}=require('./render.cjs');
function demo(folder){
  const out=directory(folder),at=file=>path.join(out,file);
  const art=createCanvas(1080,1350),c=art.getContext('2d');
  const ink='#211c40',blue='#344778',milk='#fff9ee',yellow='#ffb238',teal='#47dec9';
  c.lineJoin='round';c.lineCap='round';
  function shape(p,color,stroke=0,edge=ink){
    if(typeof p==='string')p=new Path2D(p);
    if(color){c.fillStyle=color;c.fill(p);}
    if(stroke){c.lineWidth=stroke;c.strokeStyle=edge;c.stroke(p);}
  }
  function oval(x,y,a,b,color,stroke=0){
    const p=new Path2D();p.ellipse(x,y,a,b,0,0,2*Math.PI);shape(p,color,stroke);
  }
  function rect(x,y,w,h,r,col,stroke=0){
    const p=new Path2D();p.roundRect(x,y,w,h,r);shape(p,col,stroke);
  }
  function draw(file,fn){
    c.save();c.clearRect(0,0,1080,1350);fn();c.restore();
    let output=art;
    if(file==='chibi'){
      output=createCanvas(1080,800);
      output.getContext('2d').drawImage(art,0,-224);
    }
    fs.writeFileSync(at(file+'.png'),output.toBuffer('image/png'));
  }
  function both(fn){for(const side of [-1,1]){c.save();c.translate(540,0);c.scale(side,1);fn();c.restore();}}
  function body(){
    oval(540,1170,320,438,blue,21);oval(540,1160,250,351,milk,17);
    rect(239,814,602,150,70,teal,20);
    shape('M385 926 L362 1137 L475 1130 L484 929Z',teal,16);
    both(()=>oval(313,1130,105,150,blue,18));
  }
  function head(){
    shape('M214 519 C213 114 864 94 870 522 C947 887 668 900 540 896 C324 904 120 850 214 519Z',blue,22);
    shape('M540 484 C359 327 238 521 261 692 C268 910 810 910 819 692 C844 520 716 330 540 484Z',milk);
    both(()=>{oval(190,699,53,26,'#ffb7ae');});
    shape('M158 590 C141 65 931 65 920 590',null,59);
    shape('M158 590 C141 65 931 65 920 590',null,29,teal);
    both(()=>{rect(299,468,106,227,52,teal,17);rect(345,493,63,174,31,yellow,13);});
    shape('M461 325 Q487 252 535 301 Q608 232 626 304 Q607 331 546 350Z',yellow,10);
  }
  function face(name){
    both(()=>{
      if(name==='blink'||name==='smile')shape('M60 606 Q126 538 192 606',null,20);
      else if(name==='rage'){
        oval(129,606,90,82,'#fff',15);oval(123,601,12,18,ink);
        shape('M33 563 L201 492',null,22);
      }else if(name==='focus'){
        shape('M58 602 L202 559',null,24);oval(127,609,27,28,ink);
      }else{
        oval(128,597,45,63,ink);oval(116,572,16,21,'#fff');oval(142,621,12,10,'#79dcff');
      }
    });
    if(name==='rage'){
      oval(540,737,95,83,yellow,14);oval(540,743,73,61,'#6d253e',10);oval(540,773,43,22,'#f99895');
    }else {
      shape('M440 694 Q541 599 640 694 L566 744 Q539 758 516 744Z',yellow,14);
      shape(name==='focus'?'M465 703 Q540 674 615 703':'M459 698 Q540 733 621 698',null,11);
    }
    if(name==='smile'||name==='rage'){
      both(()=>shape('M90 511 L202 463',null,18));
      c.save();c.translate(690,390);c.rotate(.32);
      for(let i=0;i<4;i++){shape('M8 50 Q11 7 50 8',null,13,'#ff6361');c.rotate(Math.PI/2);}c.restore();
    }
    if(name==='focus')shape('M763 580 Q803 653 765 652 Q727 652 763 580Z','#75d9ff',7);
  }
  function hands(){
    rect(278,1005,524,239,44,ink,17);rect(283,993,514,231,44,'#9874ed',16);
    rect(324,1018,133,61,32,ink);oval(361,1048,18,18,'#7176b9');oval(418,1048,14,14,milk);
    shape('M527 1166 L537 1122 L495 1122 L556 1050 L545 1095 L586 1095Z',milk);
    both(()=>{oval(305,1141,86,94,blue,17);oval(292,1118,50,54,'#506699');});
  }
  draw('body',body);draw('head',head);draw('hands',hands);
  const states={};
  for(const name of ['smirk','focus','smile','rage','blink']){
    states[name]=name+'.png';draw(name,()=>face(name));
  }
  draw('chibi',()=>{
    c.translate(540,624);c.rotate(-1.57);c.scale(.90,.90);c.translate(-540,-746);
    c.save();c.translate(540,812);c.scale(.64,.64);c.translate(-540,-812);body();hands();c.restore();
    both(()=>oval(104,1280,84,48,yellow,13));
    head();face('smirk');
    both(()=>{oval(127,655,40,19,'#75d7ff',5);oval(100,690,9,15,'#75d7ff');});
  });
  // Small synthesized ostinato plus one falling note at each failure.
  const plan=JSON.parse(JSON.stringify(require('../assets/timeline.json')));
  const rate=24000, samples=new Float32Array(Math.ceil(rate*plan.frames/plan.fps));
  function note(t,hz,d,v,bend=0){
    for(let i=0;i<d*rate;i++){
      const index=Math.round(t*rate)+i;
      if(index>=samples.length)break;
      const x=i/rate;
      samples[index]+=v*Math.sin(2*Math.PI*(hz*x+bend*x*x/2))*Math.min(1,x*150)*(1-x/d)**2;
    }
  }
  for(let i=0;i<62;i++){
    const t=i*30/plan.bpm;
    note(t,329.63*2**([0,7,4,12,9,4,2,7][i%8]/12),.21,.18);
    if(i%2===0)note(t,164.81,.22,.35,-456);
  }
  for(const f of plan.marks)note(f/plan.fps,650,.33,.37,-1435);
  note(plan.end/plan.fps,740,.4,.32,-1200);note(plan.end/plan.fps+.4,367,.39,.25,-540);
  const buf=Buffer.alloc(44+2*samples.length);buf.write('RIFF');buf.writeUInt32LE(buf.length-8,4);buf.write('WAVEfmt ',8);
  buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(1,22);buf.writeUInt32LE(rate,24);buf.writeUInt32LE(rate*2,28);
  buf.writeUInt16LE(2,32);buf.writeUInt16LE(16,34);buf.write('data',36);buf.writeUInt32LE(buf.length-44,40);
  samples.forEach((x,i)=>buf.writeInt16LE(Math.round(30000*Math.tanh(x)),44+2*i));
  fs.writeFileSync(at('beat.wav'),buf);
  Object.assign(plan,{width:480,height:600,titleY:941, audio:{src:'beat.wav'},chibi:'chibi.png',layers:[
    {src:'body.png'},{src:'head.png',motion:'head'},{states,motion:'face'},
    {src:'hands.png',motion:'hands',pivot:[540,1100]}
  ]});
  if(!['Microsoft YaHei','PingFang SC','Noto Sans CJK SC','Noto Sans SC','Source Han Sans SC','WenQuanYi Zen Hei'].some(n=>GlobalFonts.has(n)))
    Object.assign(plan,{title:'One more run!',counter:'L',stamp:'FAILED',caption:'Up again T-T'});
  fs.writeFileSync(at('project.json'),JSON.stringify(plan,null,2)+'\n');
  return at('project.json');
}
if(require.main===module){
  const dir=process.argv[2];
  if(!dir){console.error('node scripts/demo.cjs empty-folder [--init]');process.exitCode=2;}
  else {
    const project=demo(dir);
    if(process.argv[3]!=='--init')render(project,path.join(dir,'out')).catch(e=>{console.error(e.message);process.exitCode=1;});
  }
}
module.exports={demo};
