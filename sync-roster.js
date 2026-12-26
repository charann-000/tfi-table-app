const fs=require('node:fs');
const roster=require('./tfi-characters.json').characters;
const json=v=>JSON.stringify(v).replace(/</g,'\\u003c');
const photos={},meta={};
for(const p of roster){
 meta[p.name]={roles:p.roles,aliases:p.aliases,photo:p.image_type==='portrait'};
 if(meta[p.name].photo)photos[p.name]={local:p.local_image,src:p.image_url,file:p.image_source,artist:p.portrait_credit,license:p.license,licenseUrl:p.license_url};
}
for(const file of ['TFI-Banisa-free.html','online.html']){
 let s=fs.readFileSync(file,'utf8');
 if(file!=='online.html'){
   const start=s.indexOf('const base = '),end=s.indexOf('let extras =',start);
   if(start<0 || end<start)throw Error('Missing roster');
   s=s.slice(0,start)+'const base = '+json(roster.map(p=>p.name))+';\nconst cardMeta = '+json(meta)+';\n'+s.slice(end);
   s=s.replace(/Explore all [0-9]+ cards/,'Explore all '+roster.length+' cards');
 }
 s=s.replace(/const portraits = .*?;\r?\n/,()=> 'const portraits = '+json(photos)+';\n');
 fs.writeFileSync(file,s);
}
require('./sync-films');
