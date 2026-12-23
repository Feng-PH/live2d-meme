'use strict';
const path=require('node:path'),fs=require('node:fs');
const library=require('../assets/cast.json');
const {directory}=require('./core.cjs');
const {render}=require('./render.cjs');

function select(name) {
  const key=String(name).trim().toLowerCase();
  const id=Object.keys(library).find(id=>id===key || library[id].aliases.includes(key));
  if(!id)throw Error('请选择 小麦、露娜 或 疾风。自定义角色使用 render.cjs。');
  return id;
}

function create(name,dir){
  const id=select(name), profile=library[id];
  const art=process.env.LIVE2D_MEME_ART || path.join(__dirname,'..','local-art');
  const folder=path.resolve(dir);
  const rel=(owner,file)=>path.relative(folder,path.resolve(art,owner,file)).replaceAll('\\','/');
  const shared=file=>rel('shared',file);
  const job={character:id,portrait:rel(id,'main.png'),sheet:rel(id,'faces.png'),chibi:rel(id,'chibi.png'),
    accent:profile.accent,middle:profile.middle,paper:profile.paper,titleY:954};
  for(const [key,file] of [['map','map.png'],['sticker','stamp.png']])
    if(fs.existsSync(path.resolve(folder,shared(file))))job[key]=shared(file);
  if(fs.existsSync(path.resolve(folder,shared('music.m4a'))))job.audio={src:shared('music.m4a'),copy:true};
  directory(dir);
  const file=path.join(folder,'project.json');
  fs.writeFileSync(file,JSON.stringify(job,null,2)+'\n');
  console.log(profile.name+' · '+profile.design+' · '+profile.phone);
  console.log(file);
  return file;
}
if(require.main===module){
  const [name,dir,flag]=process.argv.slice(2);
  if(!dir || (flag && !['--init','--preview'].includes(flag))){
    console.error('node scripts/cast.cjs 小麦|露娜|疾风 empty-folder [--init|--preview]');
    process.exitCode=2;
  }else{
    const file=create(name,dir);
    if(flag!=='--init')render(file,path.join(dir,'out'),flag==='--preview').catch(e=>{console.error(e.message);process.exitCode=1;});
  }
}
module.exports={select,create};
