import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
test('Inquiry, race and workflow content export with complete static fallbacks and real discovery links',async()=>{
  for(const prefix of ['', '/zh']){
    const contact=await readFile('out'+prefix+'/contact.html','utf8');assert.match(contact,/id="inquiry-desk"/);assert.match(contact,/mailto:ronaldoli3721@gmail\.com/);assert.doesNotMatch(contact,/tel:|formspree\.io\/f\//);assert.match(contact,/name="message"/);assert.match(contact,/type="email"/);
    const race=await readFile('out'+prefix+'/formula-1.html','utf8');assert.match(race,/id="race-weekend"/);assert.match(race,/OpenF1/);assert.match(race,/date[Tt]ime="2026-10-25T20:00:00\+00:00"/);assert.match(race,/<details class="race-results"><summary>/);assert.doesNotMatch(race,/<iframe/);
    const work=await readFile('out'+prefix+'/work.html','utf8');assert.match(work,/id="workflow-notebook"/);assert.match(work,/id="learning-network"/);assert.match(work,/fictional|虚构示例/);assert.equal((work.match(/class="workflow-acceptance"/g)||[]).length,1);
    const home=await readFile(`out/${prefix?'zh':'index'}.html`,'utf8');for(const path of ['/contact#inquiry-desk','/work#workflow-notebook','/formula-1#race-weekend'])assert.ok(home.includes(`href="${prefix}${path}"`));
    if(prefix){const gaming=await readFile('out/zh/gaming/windows-and-chance.html','utf8');assert.match(gaming,/https:\/\/ff\.web\.sdo\.com\//);assert.ok(gaming.includes('https://ff14.huijiwiki.com/wiki/捕鱼人'));}
    for(const html of [work,race,contact]){const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);}
  }
});
