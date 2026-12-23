'use strict';
const fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {createCanvas}=require('@napi-rs/canvas');
const {read,check,directory,verify,ffmpeg}=require('./core.cjs');
const {prepare}=require('./stage.cjs');

async function render(file,dest,preview=false){
  const plan=read(file),root=path.dirname(path.resolve(file));
  const frame=await prepare(plan,root);
  const bin=ffmpeg(),out=directory(dest),at=name=>path.join(out,name);
  const save=(name,image)=>fs.writeFileSync(at(name),image.toBuffer('image/png'));
  save('cover.png',frame(plan.cover,true));
  save('ending.png',frame(plan.frames-1));
  const samples=[...new Set([0,plan.enter,...plan.faces.map(x=>x[0]),...plan.marks,plan.end-1,plan.end,plan.frames-1])].sort((a,b)=>a-b);
  const sheet=createCanvas(4*256,Math.ceil(samples.length/4)*320),c=sheet.getContext('2d');
  for(const [i,f] of samples.entries()){
    const x=i%4*256,y=Math.floor(i/4)*320;
    c.drawImage(frame(f),x,y,256,320);
    c.fillStyle='#171022c9';c.fillRect(x,y+294,68,26);c.font='bold 16px sans-serif';c.fillStyle='white';c.fillText('#'+f,x+5,y+312);
  }
  save('check.png',sheet);
  if(preview)return;
  const {frames,fps,width,height,audio}=plan;
  const args=['-hide_banner','-loglevel','error','-n','-f','rawvideo','-pix_fmt','rgba','-s',width+'x'+height,'-r',String(fps),'-i','pipe:0'];
  if(audio){
    const media=path.resolve(root,audio.src);
    check(fs.statSync(media).isFile(),'Invalid audio source');
    if(audio.offset)args.push('-ss',String(audio.offset));
    args.push('-i',media,'-map','0:v:0','-map','1:a:0');
    if(audio.copy)args.push('-c:a','copy');
    else args.push('-af','apad','-c:a','aac','-b:a','192k');
  }else args.push('-an');
  args.push('-map_metadata','-1','-map_chapters','-1','-t',(frames/fps).toFixed(7),
    '-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709','-c:v','libx264','-preset','veryfast','-crf','17',
    '-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart',at('rendering.mp4'));
  const proc=spawn(bin,args,{stdio:['pipe','ignore','inherit'],windowsHide:true});
  let streamError;proc.stdin.on('error',e=>{streamError=e;});
  const done=once(proc,'close');done.catch(()=>{});
  try{
    for(let f=0;f<frames;f++){
      const buf=Buffer.from(frame(f).data());
      if(streamError)throw streamError;
      if(!proc.stdin.write(buf))await once(proc.stdin,'drain');
    }
    proc.stdin.end();
    const [status]=await done;
    check(status===0,'FFmpeg exited '+status);
    verify(bin,at('rendering.mp4'),frames);
    fs.renameSync(at('rendering.mp4'),at('meme.mp4'));
    console.log('Verified '+frames+' frames: '+at('meme.mp4'));
  }catch(err){proc.kill();throw err;}
}
if(require.main===module){
  const [file,dir,opt]=process.argv.slice(2);
  if(!file || !dir || (opt && opt!=='--preview')){
    console.error('node scripts/render.cjs project.json empty-folder [--preview]');process.exitCode=2;
  }else render(file,dir,opt==='--preview').catch(e=>{console.error(e.message);process.exitCode=1;});
}
module.exports={render};
