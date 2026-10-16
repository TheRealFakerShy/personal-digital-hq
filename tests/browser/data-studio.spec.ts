import { expect, test } from './fixtures';
import { decodeWatchlist, ET_HOUR, etHourLabel, fishingWindows, ownerFishing, royalFish, windowBasis, windowFish, type WindowRule } from '../../lib/fishing-windows';
import { lapTime, raceAnalysis, sampleAt, telemetryCsv } from '../../lib/race-analysis';

test('Legendary catalogue covers six per expansion, exact owner targets, translated names and prerequisite counts', () => {
  expect(royalFish).toHaveLength(36); expect(windowFish).toHaveLength(38);
  for (const expansion of [2,3,4,5,6,7]) expect(royalFish.filter(fish => fish.expansion === expansion)).toHaveLength(6);
  expect(new Set(windowFish.map(fish => fish.id)).size).toBe(38); expect(ownerFishing.remaining).toEqual([52008,52000,52007,49794]);
  for (const fish of windowFish) { expect(fish.zh).toMatch(/\p{Script=Han}/u); expect(fish.spotZh).not.toBe(''); expect(fish.zoneZh).not.toBe(''); expect(fish.catchPath.length).toBeGreaterThan(0); }
  const xehab = windowFish.find(fish => fish.id === 52008)!; expect(xehab.prerequisites).toEqual(expect.arrayContaining([expect.objectContaining({ id:43697,zh:'浮木鲶鱼',count:6 })]));
  const namitaro = windowFish.find(fish => fish.id === 8775)!; expect(windowBasis(namitaro).prerequisite?.zh).toBe('大泷太郎');
  expect(decodeWatchlist('[52008,52008,0,"52009",52009]')).toEqual([52008,52009]); expect(decodeWatchlist('{}')).toEqual([]); expect(decodeWatchlist('invalid')).toEqual([]);
  expect(etHourLabel(5.5)).toBe('05:30'); expect(etHourLabel(24)).toBe('24:00');
});

test('Forecast preserves opening times across weather periods, midnight and half-hour ET intervals', () => {
  const base: WindowRule = { previous:[],weather:[],rates:[[1,100]],startHour:6,endHour:10 };
  const day = ET_HOUR * 24 * 100;
  expect(fishingWindows(base, day + ET_HOUR * 9)[0]).toEqual({ start:day + ET_HOUR * 6,end:day + ET_HOUR * 10 });
  expect(fishingWindows({ ...base,startHour:22,endHour:2 },day + ET_HOUR)[0]).toEqual({ start:day - ET_HOUR * 2,end:day + ET_HOUR * 2 });
  expect(fishingWindows({ ...base,startHour:5.5,endHour:6.5 },day)[0]).toEqual({ start:day + ET_HOUR * 5.5,end:day + ET_HOUR * 6.5 });
  expect(fishingWindows(base,day + ET_HOUR * 10)[0].start).toBe(day + ET_HOUR * 30);
});

test('Race snapshot joins unique identities, complete sectors and monotonic observed samples', () => {
  expect(raceAnalysis.session).toBe(11388); expect(raceAnalysis.drivers).toHaveLength(23); expect(raceAnalysis.teams).toHaveLength(11); expect(raceAnalysis.results).toHaveLength(22);
  expect(new Set(raceAnalysis.drivers.map(driver => driver.number)).size).toBe(23);
  expect(raceAnalysis.drivers.find(driver => driver.number === 22)?.code).toBe('TSU');
  expect(raceAnalysis.laps.map(lap => [lap.code,lap.lap,lap.duration])).toEqual([['VER',44,96.201],['LEC',41,95.202]]);
  for (const lap of raceAnalysis.laps) {
    expect(lap.sectors.reduce((a,b) => a+b,0)).toBeCloseTo(lap.duration,3);
    expect(lap.samples.every((sample,i) => sample.length === 5 && sample.every(Number.isFinite) && sample[0] >= 0 && sample[0] <= lap.duration && (!i || sample[0] > lap.samples[i-1][0]))).toBe(true);
    expect(sampleAt(lap,lap.samples[7][0])).toEqual(lap.samples[7]); expect(sampleAt(lap,-1)).toBeNull(); expect(sampleAt(lap,lap.duration + 1)).toBeNull();
  }
  expect(lapTime(96.201)).toBe('1:36.201'); expect(telemetryCsv().trim().split('\r\n')).toHaveLength(731);
});

for (const prefix of ['', '/zh']) test(`Race studio reveals results, switches tables and inspects observed telemetry ${prefix || 'en'}`, async ({ page }) => {
  let requests = 0; page.on('request', request => { if (request.url().includes('api.openf1.org')) requests++; });
  await page.goto(prefix + '/formula-1#race-data-studio');
  const studio = page.locator('.race-data-studio'); await expect(studio.locator('.race-data-table table')).not.toBeVisible(); await studio.locator(':scope > details > summary').click();
  await expect(studio.locator('.race-data-table tbody tr')).toHaveCount(23);
  await studio.locator('.race-data-tabs').first().getByRole('button').nth(1).click(); await expect(studio.locator('.race-data-table tbody tr')).toHaveCount(11);
  await studio.locator('.race-data-tabs').first().getByRole('button').nth(2).click(); await expect(studio.locator('.race-data-table tbody tr')).toHaveCount(22);
  const slider = studio.locator('input[type="range"]'); await slider.focus(); await slider.press('ArrowRight'); await expect(studio.locator('.telemetry-scrub output')).toHaveText('31.0 s');
  await studio.locator('.race-data-tabs').last().getByRole('button').nth(3).click(); await expect(studio.locator('.telemetry-readout strong').first()).toContainText(prefix ? '挡' : 'gear');
  await studio.locator('svg').click({ position:{x:200,y:80} }); await expect(studio.locator('.telemetry-scrub output')).not.toHaveText('31.0 s');
  const download = page.waitForEvent('download'); await studio.locator('.race-data-source button').click(); expect((await download).suggestedFilename()).toBe('singapore-2026-lap-telemetry.csv'); expect(requests).toBe(0);
});

for (const prefix of ['', '/zh']) for (const theme of ['light','dark']) test(`New instruments reflow at small widths, text zoom and reduced motion ${prefix || 'en'} ${theme}`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion:'reduce' }); await page.addInitScript(value => localStorage.setItem('ronaldo-theme',value),theme);
  for (const width of [360,390,768,1440]) {
    await page.setViewportSize({width,height:1000});
    for (const path of ['/gaming/fish-watch','/formula-1#race-data-studio']) {
      await page.goto(prefix + path);
      if (path.includes('formula')) await page.locator('.race-data-reveal > summary').click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
      await expect(page.locator('[data-scene-enhanced]')).toHaveCount(0);
    }
  }
  await page.setViewportSize({width:720,height:1000}); await page.addStyleTag({content:'html{font-size:200%}'}); expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});
