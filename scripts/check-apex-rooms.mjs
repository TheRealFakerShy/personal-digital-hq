// Post-deployment smoke test. Creates an ephemeral room and always leaves it.
const base=new URL(process.argv[2]||'https://www.ronaldoli.com');
if(base.protocol!=='https:'&&!['localhost','127.0.0.1'].includes(base.hostname))throw Error('Use HTTPS for a hosted endpoint.');
const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',code=[...crypto.getRandomValues(new Uint8Array(8))].map(n=>chars[n%32]).join(''),tokens=[crypto.randomUUID(),crypto.randomUUID()].map(t=>t.replaceAll('-',''));
async function call(index,action,fields={}){const response=await fetch(new URL('/apex-room',base),{method:'POST',headers:{'Content-Type':'application/json','Makers-Conversation-Id':`apex2-${code}`},body:JSON.stringify({v:2,code,token:tokens[index],action,...fields}),signal:AbortSignal.timeout(10000)});if(!response.ok)throw Error(`${action}: HTTP ${response.status}`);return response.json();}
try{
  await call(0,'create',{name:'Smoke A',setup:{track:'marina',laps:3,difficulty:1,mode:'online',humans:2,name:'Smoke A',second:'Smoke B'}});
  const guest=await call(1,'join',{name:'Smoke B'});if(guest.players?.length!==2)throw Error('Two credentials did not share a room.');
  await call(0,'ready',{ready:true});await call(1,'ready',{ready:true});const start=await call(0,'start');if(start.race?.phase!=='countdown'||start.race.setup.humans!==2)throw Error('Shared start failed.');
  const other=await call(1,'sync',{sequence:1,input:{gas:true,brake:false,boost:false}});if(other.epoch!==start.epoch||other.race?.cars[1].name!=='Smoke B')throw Error('Session affinity/seat mismatch.');
  console.log('PASS: deployed room creation, two-device credentials, ready gating, shared start and authenticated input.');
}finally{await Promise.allSettled([0,1].map(i=>call(i,'leave')));}
