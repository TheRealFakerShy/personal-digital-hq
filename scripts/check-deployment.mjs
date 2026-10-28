const origin=new URL(process.argv[2]||'https://www.ronaldoli.com');
if(!['http:','https:'].includes(origin.protocol)||origin.username||origin.password)throw Error('Provide an HTTP(S) site origin without credentials.');
const checks=[['/zh/gaming/gear-lab','prism/index.html'],['/prism/index.html','transfer-dialog'],['/prism/data/manifest.json','common-'],['/work/sustainable-education','systems-map'],['/work','project-fieldbook'],['/life','field-notes-title'],['/life/play','layer-game-console'],['/life/notes/one-centimetre-short','life-note--tower'],['/gaming/art-notebook','art-collection'],['/explore','content-library']];
let failed=false;
try {
  const url=new URL('/build-info.json',origin);url.searchParams.set('check',String(Date.now()));
  const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error(`HTTP ${response.status}`);
  const info=await response.json();
  if(info.schemaVersion!==1||typeof info.builtAt!=='string'||!Number.isFinite(Date.parse(info.builtAt))||!(info.revision===null||/^[a-f0-9]{7,40}$/.test(info.revision)))throw Error('Unrecognised build metadata.');
  console.log(`Build: ${info.revision??'revision unavailable'} · ${info.builtAt}`);
} catch(error){failed=true;console.error(`Build metadata unavailable: ${error.message}. Check the latest deployment version in the hosting console.`);}
let next=0;
await Promise.all(Array.from({length:2},async()=>{while(next<checks.length){const [path,marker]=checks[next++];try{
  const response=await fetch(new URL(path,origin),{cache:'no-store',signal:AbortSignal.timeout(15000)}),html=await response.text();
  const ok=response.ok&&html.includes(marker);if(!ok)failed=true;
  console.log(`${ok?'OK':'FAIL'} ${path} · HTTP ${response.status}${response.ok&&!html.includes(marker)?' · expected content missing':''}`);
}catch(error){failed=true;console.error(`FAIL ${path} · ${error.message}`);}}}));
const modules=['app.js','core.js','worker.js','workbench.js','transfer.js','materia-ids.js','vendor/share.js','vendor/base62.js','gear-model.js','relic-rules.js','relic-editor.js','presentation.js','potency-preview.js'];
next=0;await Promise.all(Array.from({length:2},async()=>{while(next<modules.length){const path='/prism/'+modules[next++];try{const response=await fetch(new URL(path,origin),{cache:'no-store',signal:AbortSignal.timeout(15000)});const type=response.headers.get('content-type')||'';const ok=response.ok&&/(?:java|ecma)script/i.test(type);await response.arrayBuffer();if(!ok)failed=true;console.log(`${ok?'OK':'FAIL'} module ${path} · HTTP ${response.status} · ${type}`);}catch(error){failed=true;console.error(`FAIL module ${path} · ${error.message}`);}}}));
if(failed)process.exitCode=1;


