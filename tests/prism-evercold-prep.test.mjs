import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {gunzipSync} from 'node:zlib';
import {Catalog} from '../public/prism/core.js';
import {getPrepCandidates, prepJobs, prepLevels, prepSlots} from '../public/prism/evercold-prep-data.js';

const directory = new URL('../public/prism/data/', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('manifest.json', directory), 'utf8'));
const load = file => JSON.parse(gunzipSync(readFileSync(new URL(file, directory))));
const common = load(manifest.common.file);

for (const [job, profile] of Object.entries(prepJobs)) {
  test(`${profile.en} prep exposes only level-appropriate shared gear`, () => {
    const items = load(manifest.chunks[profile.family].file);
    const catalog = new Catalog({...common, items});
    for (const level of prepLevels) {
      const candidates = getPrepCandidates(catalog, job, level);
      assert.deepEqual(Object.keys(candidates), Object.keys(prepSlots));
      for (const [slot, rows] of Object.entries(candidates)) {
        assert.ok(rows.length, `No ${slot} candidates at level ${level}`);
        for (const row of rows) {
          const item = catalog.items.get(row.id);
          assert.ok(row.equipLevel >= 90 && row.equipLevel <= level);
          assert.ok(profile.shared.every(code => item.jobs.includes(code)));
          assert.ok(Object.values(item.wear_restrictions).every(Boolean));
          assert.ok(!item.special_bonus_code);
        }
      }
      assert.deepEqual(candidates.ring1, candidates.ring2);
    }
    assert.throws(() => getPrepCandidates(catalog, job, 89), /Invalid prep milestone/);
    assert.throws(() => getPrepCandidates(catalog, job, 101), /Invalid prep milestone/);
    assert.throws(() => getPrepCandidates(catalog, profile.reference, 90), /Invalid prep milestone/);
  });
}
