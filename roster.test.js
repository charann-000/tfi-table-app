const assert=require('node:assert/strict'), fs=require('node:fs');
const data=require('./tfi-characters.json'),people=data.characters;
const {BASE,server}=require('./server');
assert.equal(data.character_count,people.length);
assert.equal(new Set(BASE.map(n=>n.toLowerCase())).size,BASE.length);
assert.equal(new Set(people.map(p=>p.id)).size,BASE.length);
assert.equal(people.filter(p=>p.source_card).length,73);
assert.ok(people.slice(0,73).every(p=>p.source_card));
assert.equal(new Set(people.flatMap(p=>p.years)).size,26);
assert.equal(BASE.length,123);
assert.ok(people.every(p=>p.years.every(y=>y>2000 && y<=2026)));
for(const role of ['actor','actress','comedian','director','music director']){
 assert.equal(people.filter(p=>!p.source_card && p.category===role).length,10);
}
for(const p of people){
 assert.ok(p.image_url.startsWith('https://')||p.image_url.startsWith('data:image/svg+xml,'));
 assert.ok(p.films.length,p.name);
 if(p.local_image)assert.ok(fs.existsSync(p.local_image));
}
const home=fs.readFileSync('TFI-Banisa-free.html','utf8');
assert.deepEqual(JSON.parse(home.match(/const base = (.*);/)[1]),BASE);
for(const f of ['TFI-Banisa-free.html','online.html']){
 const html=fs.readFileSync(f,'utf8');
 const photos=JSON.parse(html.match(/const portraits = (.*);/)[1]);
 assert.equal(Object.keys(photos).length,people.filter(p=>p.image_type==='portrait').length);
 for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
}
async function test(){
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 for(const pool of ['all','core','photos']){
  const r=await fetch('http://127.0.0.1:'+server.address().port+'/api/create',{method:'POST',body:JSON.stringify({pool,name:'Test'})});
  const {code}=await r.json();
  const deck=require('./server').rooms.get(code).deck;
  assert.equal(deck.length,pool==='all'?BASE.length:pool==='core'?73:people.filter(p=>p.image_type==='portrait').length);
 }
 console.log('Roster and card pools passed');
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
