import {test,expect} from './fixtures';
import {strategyPresets,strategySeries,strategyBreakEven,strategySensitivity} from '../../lib/strategy-model';

test('Break-even pace exactly recovers the selected final deficit, including traffic and wear trend',()=>{
  for(const inputs of Object.values(strategyPresets)) {
    const pace=strategyBreakEven(inputs);
    expect(strategySeries({...inputs,pace}).at(-1)!.gap).toBeCloseTo(0,8);
  }
  expect(strategyBreakEven({gap:2,pit:20,pace:0,trend:0,laps:22,traffic:0})).toBe(1);
});

test('Sensitivity cells preserve all other assumptions and more pit loss always increases the final gap',()=>{
  const p={...strategyPresets.surge,laps:10,traffic:.3};const map=strategySensitivity(p);
  expect(map).toHaveLength(42);
  const a=map.find(x=>x.pit===10&&x.pace===1)!;
  const b=map.find(x=>x.pit===35&&x.pace===1)!;
  expect(b.gap-a.gap).toBeCloseTo(25);
  expect(a.gap).toBeCloseTo(strategySeries({...p,pit:10,pace:1}).at(-1)!.gap);
  expect(map.find(x=>x.pit===10&&x.pace===2)!.gap-a.gap).toBeCloseTo(-10);
});
