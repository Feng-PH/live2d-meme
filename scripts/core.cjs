'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');

function ffmpeg() {
  if (process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH;
  const local = spawnSync('ffmpeg', ['-hide_banner', '-encoders'], {encoding:'utf8', windowsHide:true});
  if (local.stdout?.includes('libx264 ')) return 'ffmpeg';
  try { return require('@ffmpeg-installer/ffmpeg').path; }
  catch { throw Error('Set FFMPEG_PATH to an FFmpeg executable with libx264.'); }
}

function check(ok, message) { if (!ok) throw Error(message); }
function directory(dir) {
  check(dir, 'An output directory is required.');
  fs.mkdirSync(dir, {recursive:true});
  check(!fs.readdirSync(dir).length, 'Use an empty output folder: ' + dir);
  return path.resolve(dir);
}
function series(values, lo, hi, name, time = x => x) {
  let last = lo - 1;
  check(Array.isArray(values), name + ' must be an array');
  for (const v of values) {
    const t = time(v);
    check(Number.isInteger(t) && t >= lo && t < hi && t > last, name + ' must increase within ['+lo+', '+hi+')');
    last = t;
  }
}
function tuple(v, n) { return Array.isArray(v) && v.length === n && v.every(Number.isFinite); }
function validate(p) {
  for (const k of ['width','height']) check(Number.isInteger(p[k]) && p[k] >= 128 && p[k] <= 4096 && !(p[k]%2), k+' must be even (128..4096)');
  check(p.width*5 === p.height*4, 'Use a 4:5 canvas, e.g. 1080x1350.');
  check(Number.isInteger(p.fps) && p.fps > 0 && p.fps <= 120 && Number.isFinite(p.bpm) && p.bpm>0, 'Invalid fps/bpm');
  check(Number.isInteger(p.frames) && p.frames>0, 'Invalid duration');
  series([p.enter,p.end],0,p.frames,'enter/end');
  series([p.cover],p.enter,p.end,'cover');
  series(p.marks,p.enter,p.end,'marks');
  series(p.faces,p.enter,p.end,'faces',x=>x[0]);
  series(p.heat,0,p.frames,'heat',x=>x[0]);
  check(p.faces[0]?.[0]===p.enter && p.faces.every(x=>typeof x[1]==='string' && x[1]), 'First face starts at enter. Give each cue a name.');
  check(p.heat.length && p.heat.every(x=>tuple(x,2) && x[1]>=0 && x[1]<=1), 'Heat values must be 0..1');
  check(Number.isFinite(p.clockStart) && Number.isFinite(p.clockRate), 'Invalid clock settings');
  check(Number.isFinite(p.mapOpacity) && p.mapOpacity>=0 && p.mapOpacity<=1, 'Invalid mapOpacity');
  if (p.character) {
    const cast=require('../assets/cast.json');
    check(Object.hasOwn(cast,p.character) && p.portrait && p.sheet,'Supply the selected portrait and expression sheet.');
    p.layers=[];
  }
  check(Array.isArray(p.layers) && (p.character || p.layers.length) && p.chibi, 'Supply a character or layers, plus a chibi PNG');
  for (const l of p.layers) {
    check(['body','hair','head','face','hands','prop','still'].includes(l.motion || 'body'), 'Unknown motion: '+l.motion);
    for (const k of ['at','crop','pivot']) if (l[k]) {
      check(tuple(l[k], k==='pivot'?2:4) && (k==='pivot' || (l[k][2]>0 && l[k][3]>0)), 'Invalid '+k);
    }
    if (l.states && !l.src) for(const [,key] of p.faces) check(l.states[key],'No image for '+key);
    check(l.src || l.states, 'Each layer needs src or states');
  }
  for (const k of ['positions','ring']) if(p[k]) {
    check(p[k].length===p.marks.length && p[k].every(x=>tuple(x,4) && x[3]>0), 'Need one [x,y,angle,width] per mark in '+k);
  }
  if (p.audio) {
    check(typeof p.audio.src==='string' && Number.isFinite(p.audio.offset??0) && (p.audio.offset??0)>=0,'Invalid audio');
    check(!p.audio.copy || !p.audio.offset,'Packet copy requires offset 0');
  }
  return p;
}
function read(file) {
  const raw = JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
  return validate({...require('../assets/timeline.json'), ...raw});
}
const clamp = x => Math.min(1, Math.max(0,x));
const smooth = x => clamp(x)**2*(3-2*clamp(x));
function tween(keys, f) {
  const i=keys.findLastIndex(([time])=>time<=f);
  if(i<0) return keys[0][1];
  if(i===keys.length-1) return keys[i][1];
  const [t,v]=keys[i], [u,w]=keys[i+1];
  return v+(w-v)*smooth((f-t)/(u-t));
}
function state(p,f) {
  const i=p.marks.findLastIndex(t=>f>=t);
  const face=p.faces.findLast(([t])=>t<=f) || p.faces[0];
  const minute=((p.clockStart+Math.floor((f-p.enter)*p.clockRate/p.fps))%1440+1440)%1440;
  return {face:face[1], count:i+1, time:f/p.fps, beat:f*p.bpm/(60*p.fps),
    since:(f-(p.marks[i]??p.enter))/p.fps, age:(f-face[0])/p.fps, heat:tween(p.heat,f),
    phase:f<p.enter?'intro':f<p.end?'play':'end',
    clock:[Math.floor(minute/60),minute%60].map(x=>String(x).padStart(2,'0')).join(':')};
}
function verify(bin,file,frames) {
  const r=spawnSync(bin,['-v','error','-xerror','-i',file,'-map','0:v:0','-map','0:a?','-progress','pipe:1','-nostats','-f','null','-'],{encoding:'utf8',windowsHide:true});
  const total=Number([...String(r.stdout).matchAll(/^frame=(\d+)/gm)].at(-1)?.[1]);
  check(r.status===0 && total===frames,'Decode check failed: '+total+' / '+frames+' '+(r.stderr||''));
}
module.exports={check,read,validate,state,tween,clamp,smooth,ffmpeg,directory,verify};
