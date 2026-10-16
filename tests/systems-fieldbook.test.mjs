import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('The system case exports both languages, source links and an independent reconstruction without claiming a completed school',async()=>{
  for(const prefix of ['', '/zh']){const html=await readFile(`out${prefix}/work/sustainable-education.html`,'utf8');assert.equal((html.match(/<h1/g)||[]).length,1);for(const value of ['systems-map','change-rehearsal','2022','2023','34','SYSEN 5190','https://www.cusd.cornell.edu/'])assert.ok(html.includes(value));assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${prefix}/work/sustainable-education"`));assert.match(html,/hypothetical|假设/);assert.match(html,/reconstructed in 2026|2026 年复盘/);assert.doesNotMatch(html,/school was built|建成了学校|学校已经建成|approved by Cornell/);}
});
test('Seven project notes are present in the static Work pages, with qualified estimates and generated-data context',async()=>{
  for(const prefix of ['', '/zh']){const html=await readFile(`out${prefix}/work.html`,'utf8');assert.equal((html.match(/class="fieldbook-card"/g)||[]).length,7);assert.match(html,/randomised datasets|随机数据/);assert.match(html,/estimated setup\/training savings|预估收益/);assert.match(html,/Citi Bike/);assert.match(html,/SYSEN 5930/);assert.match(html,/Cherry Street/);}
});
