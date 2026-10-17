import { expect, test } from './fixtures';
import { eorzeaClock, fishingWindows, forecastTarget, weatherAt, WEATHER_PERIOD, windowFish } from '../../lib/fishing-windows';
import { contactEmail, inquiryDraft } from '../../lib/inquiry';
import { activeTour, profileTrails, trailPath, tourStopHref } from '../../lib/profile-trails';

// Fixed vectors independently obtained from the upstream WeatherService and selected data.
const firstWindows: Record<number, [string, string]> = {
  52009: ['2026-10-20T03:16:40.000Z', '2026-10-20T03:31:15.000Z'],
  49794: ['2026-11-01T20:56:40.000Z', '2026-11-01T21:02:30.000Z'],
  52007: ['2026-10-23T08:13:45.000Z', '2026-10-23T08:16:40.000Z'],
  52008: ['2026-10-17T13:17:55.000Z', '2026-10-17T13:23:45.000Z'],
};
test('Weather and ET calculations agree with upstream vectors and enforce both sides of each boundary', () => {
  expect([0, 1400000, 1792108800000, 1793548800000].map(forecastTarget)).toEqual([56, 12, 44, 42]);
  expect(eorzeaClock(0)).toBe('00:00'); expect(eorzeaClock(175000)).toBe('01:00'); expect(eorzeaClock(4200000)).toBe('00:00');
  for (const fish of windowFish.filter(fish => firstWindows[fish.id])) {
    const windows = fishingWindows(fish, Date.parse('2026-10-16T00:00:00Z'));
    expect(windows).toHaveLength(3);
    expect([new Date(windows[0].start).toISOString(), new Date(windows[0].end).toISOString()]).toEqual(firstWindows[fish.id]);
    for (const window of windows) {
      const period = Math.floor(window.start / WEATHER_PERIOD) * WEATHER_PERIOD;
      expect(fish.previous).toContain(weatherAt(fish, period - WEATHER_PERIOD)); expect(fish.weather).toContain(weatherAt(fish, period));
      expect(fishingWindows(fish, window.start + 1000)[0]).toEqual(window);
      expect(fishingWindows(fish, window.end)[0].start).toBeGreaterThanOrEqual(window.end);
    }
    expect(fishingWindows(fish, NaN)).toEqual([]); expect(fishingWindows(fish, -1)).toEqual([]);
  }
});

test('Email recipient stays out of visible page copy and preview while native and explicit copy actions retain delivery details', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (value: string) => { (window as typeof window & { copied?: string }).copied = value; } } }));
  for (const locale of ['', '/zh']) {
    await page.goto(locale + '/contact');
    expect(await page.locator('body').innerText()).not.toContain(contactEmail);
    expect(await page.locator('.inquiry-preview textarea').inputValue()).not.toContain(contactEmail);
    await expect(page.locator('.inquiry-address')).toHaveAttribute('href', 'mailto:' + contactEmail);
    await page.locator('.inquiry-actions button').click();
    expect(await page.evaluate(() => (window as typeof window & { copied?: string }).copied)).toContain('To: ' + contactEmail);
  }
  const draft = inquiryDraft({ name: 'Visitor', email: 'visitor@example.org', topic: 'feedback', message: 'A useful message.' }, 'en');
  expect(draft.text).not.toContain(contactEmail); expect(draft.copyText).toContain(contactEmail);
});

test('Each personal tour selects its three stops and every route and anchor resolves in both languages', async ({ page }) => {
  for (const locale of ['en', 'zh'] as const) {
    await page.goto(locale === 'zh' ? '/zh/about#personal-tours' : '/about#personal-tours');
    for (const [i, trail] of profileTrails.entries()) {
      await page.locator('.tour-select button').nth(i).click();
      await expect(page.locator('#tour-' + trail.id)).toBeVisible();
      await expect(page.locator('.tour-panel:visible')).toHaveCount(1);
    }
    for (const trail of profileTrails) for (const stop of trail.stops) {
      const href = trailPath(stop.path, locale); await page.goto(href);
      if (href.includes('#')) await expect(page.locator('[id="' + href.split('#')[1] + '"]')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveCount(1);
    }
  }
});

test('The fish watch computes locally, changes zones, searches, saves and expires a window', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-10-20T03:16:41Z') });
  let external = 0; page.on('request', request => { if (/ffmomola|fflogs|carbuncleplushy/.test(request.url())) external++; });
  await page.goto('/gaming/fish-watch');
  await expect(page.locator('.fish-clock strong')).not.toHaveText('--:--');
  await page.getByLabel('Find a fish or spot').fill('Skyfrond');
  const row = page.locator('[data-fish-id="52009"]'); await expect(row).toHaveAttribute('data-open', 'true');
  await page.getByLabel('Time zone', { exact: true }).selectOption('UTC'); await expect(row.locator('.fish-row-countdown time')).toContainText('03:16:40');
  await page.getByLabel('Time zone', { exact: true }).selectOption('Asia/Shanghai'); await expect(row.locator('.fish-row-countdown time')).toContainText('11:16:40');
  await row.locator('.fish-star').click(); await expect(row.locator('.fish-star')).toHaveAttribute('aria-pressed', 'true');
  await page.clock.fastForward(15 * 60000); await expect(row).not.toHaveAttribute('data-open');
  await page.getByRole('button', { name: 'Your watchlist · 1', exact: true }).click(); await expect(page.locator('.fish-watch-row')).toHaveCount(1);
  await page.reload(); await page.getByRole('button', { name: 'Your watchlist · 1', exact: true }).click(); await expect(page.locator('.fish-watch-row h3')).toHaveText('Skyfrond');
  await page.getByRole('button', { name: "Ronaldo's targets · 4", exact: true }).click(); await expect(page.locator('.fish-watch-row')).toHaveCount(4);
  await page.getByLabel('Find a fish or spot').fill('水没翠玉'); const xehab = page.locator('[data-fish-id="52008"]');
  await xehab.locator('summary').click(); await expect(xehab.locator('.fish-row-expanded')).toContainText('Driftwood Catfish ×6');
  await expect(xehab.getByRole('link', { name: 'Yugao guide' })).toHaveAttribute('href', /spot\/302\/fish\/52008$/); expect(external).toBe(0);
});

test('A personal tour continues through client navigation, same-page stops, history, refresh and language changes', async ({ page }) => {
  const trail = profileTrails[2];
  await page.goto(tourStopHref(trail, 0, 'en')); await expect(page.locator('.tour-continuity span')).toContainText('01/03');
  await page.locator('.tour-next').click(); await expect(page.locator('.tour-continuity span')).toContainText('02/03');
  await page.locator('.tour-next').click(); await expect(page.locator('.tour-continuity span')).toContainText('03/03');
  await page.reload(); await expect(page.locator('.tour-continuity span')).toContainText('03/03');
  await page.locator('.tour-continuity a[lang="zh-CN"]').click(); await expect(page.locator('.tour-continuity span')).toContainText('03/03'); await expect(page.locator('.tour-continuity strong')).toHaveText('我如何持续精进');
  await page.goto('/gaming?tour=mastery&stop=1#raid-journal'); await page.goto('/gaming/fish-watch?tour=mastery&stop=3'); await page.goBack(); await expect(page.locator('.tour-continuity span')).toContainText('01/03');
  for (const query of ['tour=unknown&stop=1','tour=mastery&stop=-1','tour=mastery&stop=1.5','tour=mastery&stop=4']) expect(activeTour(query,'/gaming','en')).toBeNull();
  expect(activeTour('tour=mastery&stop=1','/work','en')).toBeNull();
  await page.goto('/gaming'); await expect(page.locator('.tour-continuity')).toHaveCount(0);
});

test('Tours, case study, logs link and fish guide remain available without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false }); const page = await context.newPage();
  await page.goto('http://127.0.0.1:4173/zh/about#personal-tours'); await expect(page.locator('.tour-panel:visible')).toHaveCount(3);
  await page.goto('http://127.0.0.1:4173/zh/gaming'); await expect(page.locator('.raid-journal a[href="https://cn.fflogs.com/character/id/21150331"]')).toBeVisible(); await expect(page.locator('.fish-timeline')).toContainText('启用 JavaScript'); await page.locator('noscript summary').click(); await expect(page.locator('noscript li')).toHaveCount(36);
  await page.goto('http://127.0.0.1:4173/zh/work/requirements-to-rules'); await expect(page.locator('.requirements-chain li')).toHaveCount(4); await expect(page.locator('.requirements-demo a')).toHaveAttribute('href', '/zh/work#workflow-notebook'); await context.close();
});

for (const locale of ['', '/zh']) for (const theme of ['light', 'dark']) test(`Personal expansion fits ${locale || 'en'} ${theme}, desktop text is readable and zoom reflows`, async ({ page }) => {
  // This sweep measures layout; motion behaviour has dedicated interaction coverage.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message)); await page.addInitScript(t => localStorage.setItem('ronaldo-theme', t), theme);
  for (const width of [360, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const path of ['/about#personal-tours', '/gaming#fishing-windows', '/work/requirements-to-rules']) {
      await page.goto(locale + path); expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
      if (path.includes('about')) for (let i = 0; i < 3; i++) { await page.locator('.tour-select button').nth(i).click(); expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true); }
    }
  }
  await page.goto(locale + '/contact');
  expect(await page.locator('.inquiry-note').first().evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(14);
  await page.setViewportSize({ width: 720, height: 900 }); await page.addStyleTag({ content: 'html { font-size: 200%; }' });
  expect(await page.locator('.profile-related').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true); expect(errors).toEqual([]);
});
