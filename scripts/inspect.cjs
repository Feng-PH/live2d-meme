'use strict';
// Decode a window on the output time grid; label frame numbers before laying it out.
const {ffmpeg,check}=require('./core.cjs');
const {spawnSync}=require('node:child_process');
const fs=require('node:fs'), path=require('node:path');
function inspect(file,out,first=0,stride=30,count=30,fps=60){
  check(file && out,'node scripts/inspect.cjs clip.mp4 grid.png [first=0] [stride=30] [count=30] [fps=60]');
  check([first,stride,count,fps].every(Number.isInteger) && first>=0 && stride>0 && count>0 && count<=80 && fps>0 && fps<=120,'Use integer values; count 1..80, fps 1..120');
  const {createCanvas}=require('@napi-rs/canvas');
  const w=240,h=300,step=w*h*4;
  const filter='fps='+fps+',trim=start_frame='+first+':end_frame='+(first+stride*(count-1)+1)+
    ",select='not(mod(n,"+stride+"))',scale="+w+':'+h+':force_original_aspect_ratio=decrease,pad='+w+':'+h+':(ow-iw)/2:(oh-ih)/2';
  const run=spawnSync(ffmpeg(),['-v','error','-i',path.resolve(file),'-vf',filter,'-vsync','0','-an','-pix_fmt','rgba','-f','rawvideo','pipe:1'],
    {maxBuffer:step*(count+1),windowsHide:true});
  check(run.status===0 && run.stdout?.length>=step,String(run.error||run.stderr||'')+' No frames in range');
  const n=run.stdout.length/step,cols=Math.min(5,n),sheet=createCanvas(cols*w,Math.ceil(n/cols)*(h+27)),c=sheet.getContext('2d');
  c.fillStyle='#191426';c.fillRect(0,0,sheet.width,sheet.height);c.fillStyle='#fff';c.font='bold 16px sans-serif';
  for(let i=0;i<n;i++){
    const im=c.createImageData(w,h),x=(i%cols)*w,y=Math.floor(i/cols)*(h+27),f=first+i*stride;
    im.data.set(run.stdout.subarray(i*step,(i+1)*step));c.putImageData(im,x,y);
    c.fillText('#'+f+'   '+(f/fps).toFixed(3)+' s',x+8,y+h+19);
  }
  fs.writeFileSync(out,sheet.toBuffer('image/png'),{flag:'wx'});
}
if(require.main===module){
  const [clip,out,...args]=process.argv.slice(2);
  try{inspect(clip,out,...args.map(Number));}catch(e){console.error(e.message);process.exitCode=1;}
}
module.exports={inspect};
