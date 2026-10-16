// Run with Node 22.18+ or Node 24 and --experimental-strip-types.
import {writeFile,rename} from 'node:fs/promises';
import {fetchRaceSnapshot,validRaceSnapshot} from '../lib/race-weekend.ts';
const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),15000);
try{
  const snapshot=await fetchRaceSnapshot(Date.now(),abort.signal,(url,options)=>fetch(url,{...options,headers:{...options.headers,'User-Agent':'RonaldoHQ/1.0'}}));
  if(!validRaceSnapshot(snapshot))throw new Error('Source data did not pass snapshot validation; existing file retained.');
  if(!process.argv.includes('--check')){
    const target=new URL('../lib/race-snapshot.json',import.meta.url),temporary=new URL('../lib/race-snapshot.json.tmp',import.meta.url);
    await writeFile(temporary,JSON.stringify(snapshot,null,2)+'\n');await rename(temporary,target);
  }
  console.log(JSON.stringify({checkedAt:snapshot.checkedAt,upcoming:snapshot.upcoming?.circuit,previous:snapshot.recent?.circuit,written:!process.argv.includes('--check')}));
}finally{clearTimeout(timer);}
