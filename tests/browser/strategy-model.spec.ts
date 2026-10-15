import { test, expect } from './fixtures';
import { decodeStrategy, encodeStrategy, strategyCsv, strategyPresets, strategySeries } from '../../lib/strategy-model';

test('A constant 1 s advantage recovers a 20 s stop in 20 laps, but a 2 s initial deficit needs 22', () => {
  const rows = strategySeries({gap:2,pit:20,pace:1,trend:0,laps:22,traffic:0});
  expect(rows[20].gap).toBe(2);
  expect(rows.find(row=>row.gap<=0)?.lap).toBe(22);
  expect(rows.at(-1)?.stay).toBe(2);
});

test('Traffic can remove a catch window, and a fading advantage can reverse the recovery', () => {
  expect(strategySeries(strategyPresets.surge).find(row=>row.gap<=0)?.lap).toBe(21);
  expect(strategySeries(strategyPresets.traffic).some(row=>row.gap<=0)).toBe(false);
  const rows = strategySeries({gap:0,pit:10,pace:1,trend:-.08,laps:40,traffic:0});
  expect(rows[30].gap).toBeGreaterThan(rows[15].gap);
});

test('Shared scenarios round-trip and reject malformed, off-step, and extreme values', () => {
  expect(decodeStrategy(encodeStrategy(strategyPresets.converge))).toEqual(strategyPresets.converge);
  for (const hash of ['#strategy-desk','#lab=v1',encodeStrategy(strategyPresets.surge).replace('laps=22','laps=999'),encodeStrategy(strategyPresets.surge).replace('gap=2','gap=NaN'),encodeStrategy(strategyPresets.surge).replace('trend=0.04','trend=0.045'),encodeStrategy(strategyPresets.surge).replace('pit=20','pit=')]) expect(decodeStrategy(hash)).toBeNull();
});

test('CSV carries assumptions and elapsed-lap zero, without disguising projections as telemetry', () => {
  const csv=strategyCsv(strategyPresets.surge);
  expect(csv).toContain('not race telemetry');
  expect(csv).toContain('pit_loss_s=20');
  expect(csv).toContain('0,22.000,2.000,0.000');
  expect(csv).toContain('22,-2.640,2.000,24.640');
});
