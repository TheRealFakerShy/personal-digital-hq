import { test, expect } from '@playwright/test';
import { beginStartRound, cancelStartRound, frameGapLimit, holdLimit, lightStep, pressStartRound, responseLimit, startBrief, startSignals, startStats, startWait, tickStartRound, type StartResult, type StartRound } from '../../lib/start-sequence';
import { readingItem } from '../../lib/reading-catalogue';
import { discussionPath } from '../../lib/community';
import { navigationEntries } from '../../lib/quick-navigation';

function cue(signal: 'go' | 'hold' = 'go'): StartRound {
 let state = beginStartRound(1000, 1800, signal);
 for (let now = 1100; now <= 4300; now += 100) state = tickStartRound(state, now);
 return state;
}
function before(state: StartRound, offset: number): StartRound {
 if (state.phase !== 'go' && state.phase !== 'hold') throw Error('Missing cue');
 const origin = state.cueAt;
 for (let step = 500; step < offset; step += 500) state = tickStartRound(state, origin + step);
 return state;
}
test('@logic start modes retain five trials and transparent GO/HOLD composition across random sequences', () => {
 for (let seed = 0; seed < 1000; seed++) {
  let value = seed; const random = () => { value = (Math.imul(value, 1664525) + 1013904223) >>> 0; return value / 2 ** 32; };
  expect(startSignals('start', random)).toEqual(['go', 'go', 'go', 'go', 'go']);
  const signals = startSignals('decision', random); expect(signals.filter(s => s === 'go')).toHaveLength(3); expect(signals.filter(s => s === 'hold')).toHaveLength(2);
  expect(startWait(random)).toBeGreaterThanOrEqual(1800); expect(startWait(random)).toBeLessThanOrEqual(4800);
 }
 expect(startWait(() => 0)).toBe(1800); expect(startWait(() => 1 - Number.EPSILON)).toBe(4800);
 for (const invalid of [-1, 1, NaN, Infinity]) { expect(() => startSignals('decision', () => invalid)).toThrow(); expect(() => startWait(() => invalid)).toThrow(); }
 for (const params of [[-1, 1800, 'go'], [0, 1799, 'go'], [0, 4801, 'go'], [0, 1800.1, 'go'], [0, 1800, 'unknown']] as const) expect(() => beginStartRound(params[0], params[1], params[2] as 'go')).toThrow();
});
test('@logic lights stage in order and an unrevealed deadline can never produce a valid response', () => {
 let state = beginStartRound(1000, 1800, 'go');
 for (let light = 1; light <= 5; light++) { state = tickStartRound(state, 1000 + light * lightStep); expect(state).toMatchObject({phase: 'staging', lit: light}); }
 for (let now = 2800; now < 4300; now += 300) state = tickStartRound(state, now);
 // Last observed frame is before the scheduled cue. A click must not reveal it.
 expect(pressStartRound(state, 4310)).toMatchObject({phase: 'finished', result: {outcome: 'false-start', milliseconds: null}});
 const visible = cue(); expect(visible).toMatchObject({phase: 'go', cueAt: 4300});
 const result = pressStartRound(visible, 4517.25); expect(result).toMatchObject({phase: 'finished', result: {outcome: 'hit', milliseconds: 217.25}}); expect(pressStartRound(result, 4520)).toEqual(result);
});
test('@logic response limits and HOLD decisions distinguish success, mistakes and omissions at their boundaries', () => {
 for (const [offset, outcome] of [[responseLimit - 1, 'hit'], [responseLimit, 'missed']] as const) expect(pressStartRound(before(cue(), offset), 4300 + offset)).toMatchObject({phase: 'finished', result: {outcome}});
 for (const [offset, outcome] of [[holdLimit - 1, 'wrong-signal'], [holdLimit, 'held']] as const) expect(pressStartRound(before(cue('hold'), offset), 4300 + offset)).toMatchObject({phase: 'finished', result: {outcome, milliseconds: null}});
 expect(tickStartRound(before(cue('hold'), holdLimit), 4300 + holdLimit)).toMatchObject({phase: 'finished', result: {outcome: 'held'}});
 expect(tickStartRound(before(cue(), responseLimit), 4300 + responseLimit)).toMatchObject({phase: 'finished', result: {outcome: 'missed'}});
});
test('@logic interrupted, backwards or stalled clocks discard a round without fabricating a timing result', () => {
 for (const state of [beginStartRound(1000, 1800, 'go'), cue(), cue('hold')]) {
  expect(cancelStartRound(state)).toEqual({phase: 'cancelled', reason: 'interrupted'});
  const time = state.phase === 'staging' || state.phase === 'go' || state.phase === 'hold' ? state.lastTick : 0;
  for (const now of [NaN, time - 1, time + frameGapLimit + 1]) { expect(tickStartRound(state, now).phase).toBe('cancelled'); expect(pressStartRound(state, now).phase).toBe('cancelled'); }
 }
 const idle: StartRound = {phase: 'idle'}; expect(cancelStartRound(idle)).toBe(idle); expect(pressStartRound(idle, 0)).toBe(idle);
});
test('@logic timing statistics use only valid GO responses while accuracy retains correct holds', () => {
 const results: StartResult[] = [220,300,140,180].map(milliseconds => ({signal: 'go', outcome: 'hit', milliseconds}));
 results.push({signal: 'hold', outcome: 'held', milliseconds: null}, {signal: 'go', outcome: 'false-start', milliseconds: null}, {signal: 'hold', outcome: 'wrong-signal', milliseconds: null}, {signal: 'go', outcome: 'missed', milliseconds: null});
 expect(startStats(results)).toEqual({total: 8, correct: 5, falseStarts: 1, hits: 4, median: 200, fastest: 140, slowest: 300});
 expect(startStats(results.slice(0,3)).median).toBe(220); expect(startStats([])).toEqual({total: 0, correct: 0, falseStarts: 0, hits: 0, median: null, fastest: null, slowest: null});
 for (const locale of ['en','zh'] as const) { const text = startBrief('decision', results.slice(0,5), locale); expect(text).toContain('200 ms'); expect(text).toContain('/life/start-sequence'); expect(text).not.toContain('NaN'); }
});
test('@logic Start Sequence is discoverable through both editions of reading, discussion and quick navigation', () => {
 expect(readingItem('start-sequence')?.path).toBe('/life/start-sequence');
 for (const locale of ['en','zh'] as const) { const prefix = locale === 'zh' ? '/zh' : ''; expect(discussionPath(prefix + '/life/start-sequence')).toBe('/life/start-sequence'); expect(navigationEntries(locale).find(item => item.id === 'start-sequence')?.href).toBe(prefix + '/life/start-sequence'); }
});

for (const locale of ['en','zh'] as const) test(`Start Sequence records a false start, a valid response and an interruption ${locale}`, async ({page}) => {
 await page.goto((locale === 'zh' ? '/zh' : '') + '/life/start-sequence');
 const pad = page.locator('.start-response'), arena = page.locator('.start-arena');
 await page.getByRole('button', {name: locale === 'zh' ? '开始第一回合' : 'Start first round', exact: true}).click(); await expect.poll(() => arena.evaluate(el => el.scrollTop)).toBe(0); await pad.press('Space'); await expect(arena).toHaveAttribute('data-phase','finished'); await expect(page.locator('.start-table-wrap tbody tr')).toHaveCount(1);
 await pad.press('Space'); await expect(page.locator('.start-table-wrap tbody tr')).toHaveCount(1);
 await page.getByRole('button', {name: locale === 'zh' ? '开始下一回合' : 'Start next round', exact: true}).click(); await expect(arena).toHaveAttribute('data-phase','go',{timeout:9000}); await pad.press('Space'); await expect(page.locator('.start-table-wrap tbody tr')).toHaveCount(2); await expect(page.locator('.start-table-wrap tbody')).toContainText('ms');
 await page.getByRole('button', {name: locale === 'zh' ? '开始下一回合' : 'Start next round', exact: true}).click(); await pad.press('Escape'); await expect(arena).toHaveAttribute('data-phase','cancelled'); await expect(page.locator('.start-table-wrap tbody tr')).toHaveCount(2);
});
