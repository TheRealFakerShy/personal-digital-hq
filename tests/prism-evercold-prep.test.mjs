import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {gunzipSync} from 'node:zlib';
import {Catalog} from '../public/prism/core.js';
import {potencyPreview} from '../public/prism/potency-preview.js';
import {toAsvel, toXivgear} from '../public/prism/transfer.js';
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

for (const profile of Object.values(prepJobs)) {
  test(`${profile.en} preview builds and simulates through the normal catalog`, () => {
    const items = load(manifest.chunks[profile.family].file);
    const catalog = new Catalog({...common, items});
    const scenario = catalog.scenario({job:profile.job, character_level:95, effective_level:95});
    const body = catalog.query(scenario, 'body')[0];
    const entries = {body:{id:body.id, materias:[]}};
    const preview = catalog.preview(scenario, entries);
    assert.deepEqual(catalog.positions(scenario), Object.keys(prepSlots));
    assert.equal(preview.reference_weapon.id, profile.weapons[0]);
    assert.equal(preview.reference_weapon.stats.PDMG, 131);
    assert.equal(preview.items.body.entry.id, body.id);
    assert.equal(catalog.query(scenario, 'mainhand').length, 0);
    assert.throws(() => catalog.preview(scenario, {mainhand:{id:profile.weapons[0]}}));
    assert.throws(() => catalog.scenario({...scenario, character_level:89, effective_level:89}));
    assert.throws(() => catalog.scenario({...scenario, effective_level:89}));
    assert.throws(() => catalog.scenario({...scenario, character_level:101}));
    const low = potencyPreview(catalog, scenario, preview, {potency:100});
    const high = potencyPreview(catalog, scenario, preview, {potency:300});
    assert.ok(low.damage.expected > 0 && high.damage.expected > low.damage.expected);
    const level100 = catalog.preview({...scenario, character_level:100, effective_level:100}, {});
    assert.equal(level100.reference_weapon.id, profile.weapons[1]);
    assert.equal(level100.reference_weapon.stats.PDMG, 157);
    const sync = catalog.preview({...scenario, item_level_sync:635}, entries);
    assert.equal(sync.reference_weapon.sync_target, 635);
    assert.ok(sync.reference_weapon.stats.PDMG < preview.reference_weapon.stats.PDMG);
    const payload = catalog.payload(scenario, entries, null, [], {analysis:{potency:300, actionId:1}});
    assert.deepEqual(catalog.parse(payload), payload);
    assert.deepEqual(payload.prism.analysis, {potency:300, medicineId:null, quality:'HQ'});
    assert.throws(() => toAsvel(catalog, payload), /前瞻职业/);
    assert.throws(() => toXivgear(catalog, payload), /前瞻职业/);
    const existing = catalog.preview({...scenario, job:profile.reference}, {});
    assert.equal(existing.reference_weapon, undefined);
    assert.equal(existing.stats.PDMG, 0);
    assert.equal(potencyPreview(catalog, existing.scenario, existing).damage, null);
  });
}
