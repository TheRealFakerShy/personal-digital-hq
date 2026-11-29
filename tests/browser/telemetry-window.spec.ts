import { expect, test } from './fixtures';
import { analyseTelemetryWindow, defaultTelemetryWindow, telemetryWindowCsv, telemetryWindowRange } from '../../lib/telemetry-window';
import { raceAnalysis } from '../../lib/race-analysis';
import snapshots from '../../lib/race-lab-snapshots.json';
import { normaliseLap } from '../../lib/race-explorer';

const fixture = { ...raceAnalysis.laps[0], duration: 6, sectors: [1, 2, 3], samples: [[0, 100, 100, 0, 3], [1, 200, 0, 100, 4], [3, 300, 50, 0, 5], [4, 400, 100, 100, 6], [6, 100, 0, 0, 3]] };
test('@logic telemetry intervals weight time rather than sample counts and clip each sector independently', () => {
  const result = analyseTelemetryWindow(fixture, defaultTelemetryWindow)!;
  expect(result.covered).toBe(6); expect(result.uncovered).toBe(0); expect(result.meanSpeed).toBeCloseTo(1600 / 6, 10); expect(result.meanThrottle).toBeCloseTo(350 / 6, 10);
  expect(result.fullThrottle).toBe(3); expect(result.braking).toBe(4); expect(result.coasting).toBe(0);
  expect(result.brakes).toEqual([{ start: 1, end: 3, sampleTime: 1 }, { start: 4, end: 6, sampleTime: 4 }]);
  const clipped = analyseTelemetryWindow(fixture, { sector: 2, from: 25, to: 75 })!;
  expect(clipped).toMatchObject({ start: 1.5, end: 2.5, duration: 1, covered: 1, meanSpeed: 200, meanThrottle: 0, braking: 1 });
  expect(clipped.slices[0].sampleTime).toBe(1); // source observation precedes the clipped start; no invented sample
  const half = analyseTelemetryWindow(fixture, { sector: 3, from: 0, to: 50 })!;
  expect(half).toMatchObject({ start: 3, end: 4.5, covered: 1.5, braking: .5, fullThrottle: .5 }); expect(half.meanSpeed).toBeCloseTo(1000 / 3, 10);
  expect(telemetryWindowRange({ ...fixture, duration: 7, sectors: [1, 2, 4] }, { sector: 2, from: 0, to: 50 })).toEqual({ start: 1, end: 2 });
  for (const window of [{ sector: 4, from: 0, to: 100 }, { sector: 0, from: -1, to: 100 }, { sector: 0, from: 2.5, to: 100 }, { sector: 0, from: 50, to: 50 }, { sector: 0, from: 0, to: Infinity }]) expect(() => telemetryWindowRange(fixture, window as Parameters<typeof telemetryWindowRange>[1])).toThrow();
});

test('@logic missing coverage excludes long gaps, invalid signals and unobserved tails without inventing zero values', () => {
  const lap = { ...fixture, samples: [[.2, 100, 0, 0, 3], [.5, 200, 100, 100, 4], [3, 300, 50, 0, 5], [4, 400, 100, 100, 6], [5, 100, 0, 0, 3]] };
  const result = analyseTelemetryWindow(lap, defaultTelemetryWindow)!;
  expect(result.covered).toBeCloseTo(2.3); expect(result.uncovered).toBeCloseTo(3.7); expect(result.coasting).toBeCloseTo(.3);
  expect(result.missing).toEqual([{ start: 0, end: .2 }, { start: .5, end: 3 }, { start: 5, end: 6 }]);
  expect(result.meanSpeed).toBeCloseTo(730 / 2.3, 10); expect(result.braking).toBe(1);
  const invalid = analyseTelemetryWindow({ ...lap, samples: lap.samples.map(row => row[0] === 3 ? [3, 300, 150, 0, 5] : row) }, defaultTelemetryWindow)!;
  expect(invalid.covered).toBeCloseTo(1.3); expect(invalid.missing).toContainEqual({ start: .5, end: 4 });
  const empty = analyseTelemetryWindow({ ...fixture, samples: [] }, defaultTelemetryWindow)!;
  expect(empty).toMatchObject({ covered: 0, uncovered: 6, meanSpeed: null, meanThrottle: null, brakes: [] }); expect(empty.missing).toEqual([{ start: 0, end: 6 }]);
  expect(analyseTelemetryWindow({ ...fixture, samples: [...fixture.samples].reverse() }, defaultTelemetryWindow)).toBeNull();
  expect(analyseTelemetryWindow({ ...fixture, samples: [fixture.samples[0], ...fixture.samples] }, defaultTelemetryWindow)).toBeNull();
  expect(analyseTelemetryWindow({ ...fixture, sectors: [1, 1, 1] }, defaultTelemetryWindow)).toBeNull();
  const boundary = analyseTelemetryWindow({ ...fixture, samples: [[0, 100, 0, 0, 1], [2, 200, 0, 0, 1], [4.000001, 300, 0, 0, 1]] }, defaultTelemetryWindow)!;
  expect(boundary.covered).toBe(2); expect(boundary.coasting).toBe(2); expect(boundary.meanSpeed).toBe(100);
});

test('@logic bundled laps partition into covered and missing time across all sectors and preserve inputs', () => {
  const laps = [...raceAnalysis.laps, ...snapshots.flatMap(race => race.laps.map(normaliseLap))], before = JSON.stringify(laps);
  for (const lap of laps) for (const sector of [0, 1, 2, 3] as const) for (const [from, to] of [[0, 100], [0, 50], [50, 100], [17, 83], [99, 100]]) {
    const result = analyseTelemetryWindow(lap, { sector, from, to })!;
    expect(result).not.toBeNull(); expect(result.covered + result.uncovered).toBeCloseTo(result.duration, 8);
    expect(result.covered).toBeGreaterThanOrEqual(0); expect(result.covered).toBeLessThanOrEqual(result.duration + 1e-8);
    expect(result.missing.reduce((sum, row) => sum + row.end - row.start, 0)).toBeCloseTo(result.uncovered, 8);
    expect([...result.slices, ...result.missing].sort((a, b) => a.start - b.start).every((row, index, all) => row.start >= result.start && row.end <= result.end && row.end > row.start && (!index || Math.abs(row.start - all[index - 1].end) < 1e-8))).toBe(true);
    expect(result.brakes.reduce((sum, row) => sum + row.end - row.start, 0)).toBeCloseTo(result.braking, 8);
    for (const row of result.slices) expect(lap.samples.some(sample => sample[0] === row.sampleTime && sample[1] === row.speed && sample[2] === row.throttle && sample[3] === row.brake)).toBe(true);
  }
  expect(JSON.stringify(laps)).toBe(before);
  const complete = analyseTelemetryWindow(fixture, defaultTelemetryWindow)!;
  const halves = [[0, 50], [50, 100]].map(([from, to]) => analyseTelemetryWindow(fixture, { sector: 0, from, to })!);
  expect(halves.reduce((sum, row) => sum + row.meanSpeed! * row.covered, 0)).toBeCloseTo(complete.meanSpeed! * complete.covered, 10);
});

test('@logic interval CSV preserves identities, units, summary denominators and the complete evidence partition', () => {
  const rows = telemetryWindowCsv([fixture], defaultTelemetryWindow).trim().split('\r\n');
  expect(rows[0]).toContain('gap <=2s'); expect(rows[1]).toContain('"lap_start_utc"');
  const parse = (row: string) => [...row.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(match => match[1].replaceAll('""', '"'));
  expect(rows.slice(1).map(parse).every(row => row.length === 22)).toBe(true);
  expect(parse(rows[2]).slice(0, 8)).toEqual(['summary', fixture.code, String(fixture.number), String(fixture.lap), fixture.start, '0', '0', '100']);
  const summary = parse(rows[2]); expect(+summary[11]).toBe(6); expect(+summary[12]).toBe(0);
  expect(rows.filter(row => row.startsWith('"left_hold"'))).toHaveLength(4); expect(rows.filter(row => row.startsWith('"uncovered"'))).toHaveLength(0);
  expect(telemetryWindowCsv([{ ...fixture, code: '=formula' }], defaultTelemetryWindow)).toContain('"\'=formula"');
});

for (const prefix of ['', '/zh']) test(`Interval edits preserve applied results, seek source samples and export evidence ${prefix || 'en'}`, async ({ page }) => {
  await page.goto(`${prefix}/formula-1/telemetry`); const desk = page.locator('.telemetry-window'); await desk.locator(':scope > summary').click();
  await expect(desk.locator('.telemetry-window-cards article')).toHaveCount(2);
  await desk.getByLabel(prefix ? '起点（用时 %）' : 'Start (% of time)', { exact: true }).fill('100'); await expect(desk.locator('button[type=submit]')).toBeDisabled();
  await expect(desk.locator('.telemetry-window-applied')).toContainText('0—100%');
  await desk.getByLabel(prefix ? '分析范围' : 'Scope', { exact: true }).selectOption('2'); await desk.getByRole('button', { name: prefix ? '前半段' : 'First half', exact: true }).click();
  await expect(desk.locator('.telemetry-window-applied')).toContainText('S2 · 0—50%');
  await desk.locator('.telemetry-window-events > summary').click(); await desk.locator('.telemetry-window-events button').first().click();
  await expect(page.locator('#lap-replay-title')).toBeFocused(); await expect(page.locator('.lap-replay')).toHaveAttribute('data-playing', 'false');
  const downloaded = page.waitForEvent('download'); await desk.locator('.telemetry-window-export').click(); expect((await downloaded).suggestedFilename()).toBe('lap-interval-audit.csv');
  await page.locator('.explorer-saved button').last().click(); await expect(desk.locator('.telemetry-window-applied')).toContainText('0—100%');
});

test('sector results stay within the viewport at 320px and remain keyboard reachable in both languages', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 840 });
  for (const prefix of ['', '/zh']) {
    await page.goto(prefix + '/formula-1/telemetry');
    await page.evaluate(() => { document.documentElement.style.fontSize = '125%'; });
    const table = page.getByRole('region', { name: prefix ? '分段用时对照' : 'Sector time comparison' });
    await table.focus();
    await expect(table).toBeFocused();
    await expect(table.getByRole('columnheader', { name: 'A−B' })).toBeAttached();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});
