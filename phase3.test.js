const assert=require('node:assert/strict'), {server}=require('./server');
const sockets=[]; let base;
function event(ws,type){ return new Promise((resolve,reject)=>{ const t=setTimeout(()=>reject(new Error('Timeout waiting for '+type)),3000); ws.addEventListener(type,e=>{clearTimeout(t);resolve(e);},{once:true}); }); }
async function post(path,body,token){ const r=await fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)}); const j=await r.json(); assert.ok(r.ok,JSON.stringify(j)); return j; }
async function state(a){ const r=await fetch(base+'/api/state?code='+a.code,{headers:{Authorization:'Bearer '+a.token}}); assert.ok(r.ok); return r.json(); }
async function connect(a){ const ws=new WebSocket(base.replace('http','ws')+'/ws'); sockets.push(ws); await event(ws,'open'); const ready=event(ws,'message'); ws.send(JSON.stringify({type:'subscribe',code:a.code,token:a.token})); assert.equal(JSON.parse((await ready).data).type,'ready'); return ws; }
(async()=>{ await new Promise(r=>server.listen(0,'127.0.0.1',r)); base='http://127.0.0.1:'+server.address().port;
const a=await post('/api/create',{name:'Host'}); const wa=await connect(a); let changed=event(wa,'message');
const b=await post('/api/join',{code:a.code,name:'Guest'}); assert.equal(JSON.parse((await changed).data).type,'changed'); const wb=await connect(b);
const c=await post('/api/create',{name:'Other'}); const wc=await connect(c); let leaked=false; wc.addEventListener('message',()=>{leaked=true;});
let ma=event(wa,'message'), mb=event(wb,'message'); await post('/api/action',{code:a.code,action:'start'},a.token); assert.equal(JSON.parse((await ma).data).type,'changed'); assert.equal(JSON.parse((await mb).data).type,'changed');
await new Promise(r=>setTimeout(r,150)); assert.equal(leaked,false); let sa=await state(a), sb=await state(b); assert.equal(sa.hand.length,5); assert.equal(sb.hand.length,5); assert.notDeepEqual(sa.hand,sb.hand);
ma=event(wa,'message'); mb=event(wb,'message'); await post('/api/action',{code:a.code,action:'play',index:0,film:'Test Film'},a.token); await ma; await mb; sb=await state(b); assert(sb.pending); assert.equal(sb.turn,0); ma=event(wa,'message'); mb=event(wb,'message'); await post('/api/action',{code:a.code,action:'accept'},b.token); await ma; await mb; sb=await state(b); assert.equal(sb.turn,1); assert.equal(sb.pending,null);
ma=event(wa,'message'); mb=event(wb,'message'); await post('/api/action',{code:b.code,action:'draw'},b.token); await ma; await mb; assert.equal((await state(a)).turn,0);
const bad=new WebSocket(base.replace('http','ws')+'/ws'); await event(bad,'open'); const closed=event(bad,'close'); bad.send(JSON.stringify({type:'subscribe',code:a.code,token:'wrong'})); assert.equal((await closed).code,1008);
const gone=event(wa,'close'); wa.close(); await gone; const wa2=await connect(a); ma=event(wa2,'message'); await post('/api/action',{code:a.code,action:'draw'},a.token); assert.equal(JSON.parse((await ma).data).type,'changed');
await Promise.all(sockets.filter(w=>w.readyState===1).map(w=>{const done=event(w,'close'); w.close(); return done;})); await new Promise(r=>server.close(r)); console.log('Phase 3 WebSocket suite passed');
})().catch(e=>{ console.error(e); sockets.forEach(w=>w.close()); server.close(); process.exitCode=1; });
