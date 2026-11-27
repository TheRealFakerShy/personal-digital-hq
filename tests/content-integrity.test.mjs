import test from 'node:test';
import assert from 'node:assert/strict';
import {readdir,readFile,stat} from 'node:fs/promises';
import path from 'node:path';

const recipeKeys = new Map([
  ['/formula-1/apex-circuit', 'challenge'],
  ['/formula-1/season-run-in', 'runin'],
  ['/formula-1/stint-studio', 'stint'],
  ['/gaming/clockwork-trails', 'trail'],
  ['/life/edition-atelier', 'edition'],
  ['/life/light-studio', 'light'],
  ['/life/mix-room', 'mix'],
  ['/life/orbit-studio', 'orbit'],
  ['/life/pulse-loom', 'pulse'],
  ['/life/sound-room', 'sound'],
  ['/work/bayes-lens', 'bayes'],
  ['/work/project-loom', 'loom'],
]);

// Shareable recipes are interpreted by their destination rather than by native anchor scrolling.
function isRecipeFragment(pathname, id) {
  const route = pathname.replace(/^\/zh(?=\/)/, '');
  if (route === '/explore/flow-relay') return /^relay=v1:(orders|pit-lane|raid|transfer):[1-4]:[0-3]:(-1|[0-2]):[01]$/.test(id);
  const key = recipeKeys.get(route);
  if (!key || !id.startsWith(key + '=')) return false;
  try {
    return JSON.parse(id.slice(key.length + 1))?.v === 1;
  } catch {
    return false;
  }
}

async function htmlFiles(dir){const items=await readdir(dir,{withFileTypes:true});return (await Promise.all(items.map(item=>item.isDirectory()?htmlFiles(path.join(dir,item.name)):item.name.endsWith('.html')?[path.join(dir,item.name)]:[]))).flat();}
test('All exported page links resolve to a file and all native section links resolve to an actual heading or section',async()=>{
  const files=await htmlFiles('out'),documents=new Map(await Promise.all(files.map(async file=>[file,await readFile(file,'utf8')]))),errors=[];
  const custom=/^concept=(constraints|evidence|uncertainty|trade-offs|iteration|boundaries)$/;
  for(const [file,html] of documents){
    const route=file==='out/index.html'?'/':'/'+file.slice(4,-5);
    for(const match of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)){
      const href=match[1].replaceAll('&amp;','&');if(!href||/^(https?:|mailto:|tel:|data:|blob:)/.test(href))continue;
      const url=new URL(href,'https://local.test'+route);let pathname=decodeURIComponent(url.pathname).replace(/\/$/,'')||'/';
      const target=pathname==='/'?'out/index.html':'out'+pathname+(path.extname(pathname)?'':'.html');
      let exists=documents.has(target);if(!exists){try{exists=(await stat(target)).isFile();}catch{}}
      if(!exists){errors.push(`${file}: ${href} → missing ${target}`);continue;}
      if(!url.hash||!documents.has(target))continue;
      const id=decodeURIComponent(url.hash.slice(1));if(custom.test(id)||isRecipeFragment(pathname,id))continue;
      if(pathname.endsWith("/formula-1/the-cost-of-a-stop")&&/^lab=v[12]&/.test(id))continue;
      const ids=new Set([...documents.get(target).matchAll(/\bid="([^"]+)"/g)].map(item=>item[1]));
      const exhibit=/^piece=([a-z-]+)(?:&with=([a-z-]+)&view=(single|compare))?(?:&detail=([a-z-]+))?$/.exec(id);
      if((pathname==="/exhibition"||pathname==="/zh/exhibition")&&exhibit&&ids.has("piece-"+exhibit[1])&&(!exhibit[2]||(exhibit[1]!==exhibit[2]&&ids.has("piece-"+exhibit[2])))&&(!exhibit[4]||(exhibit[3]==="single"&&ids.has("detail-"+exhibit[1]+"-"+exhibit[4]))))continue;
      if(!ids.has(id))errors.push(`${file}: ${href} → missing #${id}`);
    }
  }
  assert.deepEqual([...new Set(errors)],[]);
});
test('The tower record keeps option 3A separate from the best group result in both languages',async()=>{
  for(const prefix of ['', '/zh']){const html=await readFile(`out${prefix}/life/notes/one-centimetre-short.html`,'utf8');assert.match(html,/3A/);assert.match(html,/21/);assert.match(html,/22/);assert.doesNotMatch(html,/22 cm target|a 22 cm target|chose a target of 22|目标 22 厘米|选了 22 厘米/);}
});
test('Creative gallery assets, AI-assistance context and reciprocal localized routes are exported',async()=>{
  for(const prefix of ['', '/zh']){const html=await readFile(`out${prefix}/gaming/art-notebook.html`,'utf8');assert.equal((html.match(/<h1/g)||[]).length,1);assert.equal((html.match(/class="art-plate art-plate--/g)||[]).length,3);assert.match(html,/AI/);assert.match(html,/Square Enix/);assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${prefix}/gaming/art-notebook"`));}
  for(const name of ['astral-lecturer','moonlit-catfish','manaward-scene']){const buffer=await readFile(`public/art/${name}.webp`);assert.equal(buffer.subarray(0,4).toString(),'RIFF');assert.ok(buffer.length<400000);}
});
