const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const verify = require('./verify');
const {server, rooms, BASE} = require('./server');
const home = fs.readFileSync('TFI-Banisa-free.html','utf8');
const inline = home.split('<!-- FILM_INDEX -->')[1].split('<script>')[1].split('</script>')[0];
const local = vm.runInNewContext(inline + '\nverifyMovie');
assert.equal(JSON.stringify(local.records),JSON.stringify(verify.records));
for (const check of [verify,local]) {
  assert.equal(check('R.R.R.', 'Jr NTR', 'Ram Charan').film,'RRR');
  assert.ok(check('Bahubali 2', 'Prabhas','S S Rajamouli'));
  assert.ok(check('pushpa', 'Rashmika Mandanna','Allu Arjun'));
  assert.equal(check('RRR','Prabhas','Ram Charan'),null);
  assert.equal(check('Unknown movie','Jr NTR','Ram Charan'),null);
  assert.equal(check('RRR','Custom name','Ram Charan'),null);
}
for (const [title,url,names] of verify.records) {
  assert.ok(url.startsWith('https://en.wikipedia.org/wiki/'));
  assert.ok(names.length>=2 && names.every(n=>BASE.includes(n)),title);
}
async function run(){
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const base = 'http://127.0.0.1:'+server.address().port;
  const post = async (endpoint,body,token) => {
    const res=await fetch(base+'/api/'+endpoint,{method:'POST',headers:{Authorization:'Bearer '+token},body:JSON.stringify(body)});
    assert.ok(res.ok); return res.json();
  };
  const {code,token}=await post('create',{name:'Host'});
  await post('join',{code,name:'Guest'});
  await post('action',{code,action:'start'},token);
  const room=rooms.get(code);
  room.face='Jr NTR';
  room.players[0].hand=['Ram Charan'];
  const result=await post('action',{code,action:'play',film:'RRR',index:0},token);
  assert.ok(result.verified);
  assert.equal(room.winner,'Host');
  assert.ok(!room.pending);
  const img=await fetch(base+'/photos/Chiranjeevi.jpg');
  assert.ok(img.ok && img.headers.get('content-type')==='image/jpeg');
  console.log('Movie verification and portrait tests passed');
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
