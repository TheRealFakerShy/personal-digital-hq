import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('A static deployment reports a minimal build identity without environment or repository details',async()=>{
  const info=JSON.parse(await readFile('out/build-info.json','utf8'));
  assert.deepEqual(Object.keys(info).sort(),['builtAt','revision','schemaVersion','version']);
  assert.equal(info.schemaVersion,1);assert.ok(Number.isFinite(Date.parse(info.builtAt)));assert.ok(info.revision===null||/^[a-f0-9]{7,40}$/.test(info.revision));
  for(const [path,marker] of [['life/play','layer-game-console'],['gaming/art-notebook','art-collection'],['explore','content-library']])assert.ok((await readFile(`out/${path}.html`,'utf8')).includes(marker));
});
