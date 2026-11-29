import {test,expect,mockEnvironment} from './fixtures';
import {cityQueryVariants,matchCities,parseCityResults} from '../../lib/city-search';
import {cities,forecastCsv,metrics} from '../../lib/city-observatory';
import {citySnapshot} from '../../lib/city-observatory-feed';
import {daylightAt} from '../../lib/daylight';
import {deviceLocale,languageMode,localisedPath} from '../../lib/language-preference';
import {readingCatalogue,canonicalReadingId} from '../../lib/reading-catalogue';
import {decodeReadingList} from '../../lib/reading-list';
import {fieldReadingTrails} from '../../lib/field-reading-trails';
import {scheduledCountdown} from '../../lib/race-session-clock';
import snapshot from '../../lib/city-forecast-snapshot.json';
const london={id:2643743,name:'倫敦',latitude:51.50853,longitude:-.12574,timezone:'Europe/London',feature_code:'PPLC',country:'英国',admin1:'英格兰',country_code:'GB',population:8961989};
const ontario={...london,id:6058560,name:'伦敦',latitude:42.98339,longitude:-81.23304,timezone:'America/Toronto',country:'加拿大',admin1:'安大略',country_code:'CA',population:422324};
const tokyo={id:1850147,name:'東京',latitude:35.6895,longitude:139.69171,timezone:'Asia/Tokyo',feature_code:'PPLC',country:'日本',admin1:'東京都',country_code:'JP',population:13960000};

test('Global city parsing validates coordinates, time zones and city types, and query variants cover simplified and traditional names',async()=>{
 expect((await cityQueryVariants('伦敦')).queries).toEqual(['伦敦','倫敦']);expect((await cityQueryVariants('东京')).queries).toEqual(['东京','東京']);expect((await cityQueryVariants('Paris')).queries).toEqual(['Paris']);expect(matchCities('北京').map(c=>c.id)).toEqual(['beijing']);expect(matchCities('Itha').map(c=>c.id)).toEqual(['ithaca']);expect(parseCityResults({results:[london,london,ontario]})).toHaveLength(2);for(const change of [{latitude:91},{longitude:Infinity},{timezone:'Unknown/Zone'},{id:-1},{feature_code:'ADM1'}])expect(parseCityResults({results:[{...london,...change}]})).toEqual([]);expect(()=>parseCityResults({results:'no'})).toThrow();
 const polar=daylightAt(new Date('2026-12-21T12:00:00Z'),{latitude:78.22,longitude:15.65,timeZone:'Arctic/Longyearbyen'});expect(polar.isDay).toBe(false);expect(polar.sunrise===null||Number.isFinite(polar.sunrise)).toBe(true);
 const data=structuredClone(citySnapshot);data.singapore.weather.values.temperature_2m![0]=-5;const csv=forecastCsv({...cities[0],en:'=HYPERLINK("x")'},cities[1],data,metrics[0]);expect(csv).toContain("'=HYPERLINK");expect(csv).toContain('"-5"');
});

test('Expanded reading IDs preserve old saves, accept directory aliases and connect every new trail to an item',()=>{
 expect(readingCatalogue.some(item=>item.id==='urban-systems')).toBe(true);expect(new Set(readingCatalogue.map(i=>i.id)).size).toBe(readingCatalogue.length);expect(decodeReadingList('["work","kopi","gaming","unknown",null,9,"project-zhonghuan"]')).toEqual(['work','gaming','project-zhonghuan']);expect(canonicalReadingId('__proto__')).toBe('__proto__');for(const trail of fieldReadingTrails)for(const stop of trail.stops)expect(readingCatalogue.some(i=>i.id===canonicalReadingId(stop.id))).toBe(true);expect(deviceLocale('zh-Hant-HK')).toBe('zh');expect(deviceLocale('fr-FR')).toBe('en');expect(languageMode('invalid')).toBe('auto');expect(localisedPath('/zh/life/city-observatory','en')).toBe('/life/city-observatory');expect(localisedPath('//outside.example','zh')).toBe('/zh');
 const sessions=[{name:'Race',start:'2026-10-25T20:00:00Z'}];expect(scheduledCountdown(sessions,Date.parse('2026-10-24T18:59:01Z'))).toMatchObject({days:1,hours:1,remainingMinutes:1});expect(scheduledCountdown(sessions,Date.parse(sessions[0].start)).next).toBeNull();
});

async function geoMock(page:import('@playwright/test').Page){const queries:string[]=[];await page.route('https://geocoding-api.open-meteo.com/**',route=>{const name=new URL(route.request().url()).searchParams.get('name')!;queries.push(name);return route.fulfill({json:{results:name==='伦敦'?[ontario]:name==='倫敦'||name==='Lon'?[london,ontario]:name==='東京'?[tokyo]:[]}});});return queries;}

test('One city box supports dropdown, Chinese matching, country disambiguation, keyboard selection and manual forecast loading',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-10-16T22:00:00Z'));const queries=await geoMock(page);await page.goto('/zh/life/city-observatory');const picker=page.locator('.city-picker').first(),input=picker.getByRole('combobox');await expect(input).toBeEnabled();await input.focus();await expect(picker.getByRole('option')).toHaveCount(6);expect(queries).toEqual([]);await input.fill('伦敦');await expect(picker.getByRole('option')).toHaveCount(2);await expect(picker.getByRole('option').first()).toContainText('英国');await expect(picker.getByRole('option').last()).toContainText('加拿大');await input.press('Enter');await expect(input).toHaveValue('伦敦');await expect(page.locator('.city-card').first()).toContainText('Europe/London');await expect(page.locator('.city-provenance').first()).toContainText('尚未读取');await expect(page.getByRole('button',{name:'导出对照表 CSV'})).toBeDisabled();
 await page.route(/https:\/\/(api|air-quality-api)\.open-meteo\.com\/v1\//,route=>{const u=new URL(route.request().url());if(!u.searchParams.has('hourly'))return route.fallback();const provider=u.hostname.startsWith('air-')?'air':'weather',data=structuredClone(snapshot.singapore[provider].data);data.latitude=Number(u.searchParams.get('latitude'));data.longitude=Number(u.searchParams.get('longitude'));return route.fulfill({json:data});});await page.getByRole('button',{name:'更新所选城市',exact:true}).click();await expect(page.locator('.city-feedback')).toContainText('4/4');await expect(page.locator('.city-provenance').first()).toContainText('本次访问中读取');await expect(page.getByRole('button',{name:'导出对照表 CSV'})).toBeEnabled();
});

test('Chinese IME input does not search mid-composition; repeated queries use a visit cache',async({page})=>{
 const queries=await geoMock(page);await page.goto('/zh/life/city-observatory');const input=page.locator('.city-picker').first().getByRole('combobox');await input.focus();await input.dispatchEvent('compositionstart');await input.fill('东京');await page.waitForTimeout(650);expect(queries).toEqual([]);await input.dispatchEvent('compositionend');await expect(page.getByRole('option',{name:/^东京/})).toContainText('日本');expect(queries.sort()).toEqual(['东京','東京'].sort());await input.press('Escape');await input.focus();await input.fill('东京');await expect(page.getByRole('option',{name:/^东京/})).toBeVisible();await page.waitForTimeout(650);expect(queries).toHaveLength(2);
});

test('Geocoding failure and throttling retain familiar dropdown choices without sending repeated requests',async({page})=>{
 let calls=0;await page.route('https://geocoding-api.open-meteo.com/**',r=>{calls++;return r.fulfill({status:429,json:{error:true}});});await page.goto('/life/city-observatory');const picker=page.locator('.city-picker').first(),input=picker.getByRole('combobox');await input.fill('London');await expect(picker.getByRole('status')).toContainText('unavailable');await input.fill('Singapore');await expect(picker.getByRole('option',{name:/^Singapore/})).toBeVisible();await expect(picker.getByRole('status')).toContainText('unavailable');expect(calls).toBe(1);await input.press('Enter');await expect(input).toHaveValue('Singapore');
});

test('Partial Chinese lookup keeps successful candidates and identifies the incomplete search',async({page})=>{
 await page.route('https://geocoding-api.open-meteo.com/**',route=>new URL(route.request().url()).searchParams.get('name')==='倫敦'?route.fulfill({json:{results:[london]}}):route.fulfill({status:503,json:{error:true}}));await page.goto('/zh/life/city-observatory');const picker=page.locator('.city-picker').first();await picker.getByRole('combobox').fill('伦敦');await expect(picker.getByRole('option')).toContainText('英国');await expect(picker.getByRole('status')).toContainText('部分检索暂不可用');
});

test('A late geocoding response cannot overwrite the next keyword or selected city',async({page})=>{
 let started=false,release!:()=>void;const gate=new Promise<void>(r=>{release=r;});await page.route('https://geocoding-api.open-meteo.com/**',async route=>{const name=new URL(route.request().url()).searchParams.get('name');if(name==='Lon'){started=true;await gate;try{await route.fulfill({json:{results:[london]}});}catch{}}else await route.fulfill({json:{results:[tokyo]}});});await page.goto('/life/city-observatory');const picker=page.locator('.city-picker').first(),input=picker.getByRole('combobox');await input.fill('Lon');await expect.poll(()=>started).toBe(true);await input.fill('Tokyo');await expect(picker.getByRole('option')).toContainText('日本');release();await input.press('Enter');await expect(input).toHaveValue('東京');await expect(page.locator('.city-card').first()).toContainText('Asia/Tokyo');
});

test('A Chinese browser negotiates the first home visit, remembers English and can return to automatic language',async({browser})=>{
 const context=await browser.newContext({locale:'zh-CN'});await mockEnvironment(context);const page=await context.newPage();await page.goto('http://127.0.0.1:4173/');await expect(page).toHaveURL('http://127.0.0.1:4173/zh');await page.getByLabel('选择语言').click();await page.getByRole('link',{name:'English',exact:true}).click();await expect(page).toHaveURL('http://127.0.0.1:4173/');expect(await page.evaluate(()=>localStorage.getItem('ronaldo-language-v1'))).toBe('en');await page.reload();await expect(page).toHaveURL('http://127.0.0.1:4173/');await page.getByLabel('Choose language').click();await page.getByRole('button',{name:'Auto · Browser language'}).click();await expect(page).toHaveURL('http://127.0.0.1:4173/zh');await context.close();
});

test('Explicit deep language links stay intact and automatic selection preserves query and chapter',async({page})=>{
 await page.goto('/zh/life/notes/interfaces-worth-using?from=share#article-text');await expect(page).toHaveURL(/\/zh\/life\/notes\/interfaces-worth-using\?from=share#article-text$/);await page.getByLabel('选择语言').click();await page.getByRole('button',{name:'自动 · 跟随浏览器'}).click();await expect(page).toHaveURL(/\/life\/notes\/interfaces-worth-using\?from=share#article-text$/);
});

test('Denied language storage still allows an explicit English home choice',async({browser})=>{
 const context=await browser.newContext({locale:'zh-CN'});await mockEnvironment(context);await context.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('denied');}});});const page=await context.newPage();await page.goto('http://127.0.0.1:4173/zh');await page.getByLabel('选择语言').click();await page.getByRole('link',{name:'English',exact:true}).click();await expect(page).toHaveURL('http://127.0.0.1:4173/?lang=en');await expect(page.locator('html')).toHaveAttribute('lang','en');await context.close();
});

test('Field notes, project entries and whole trails save across routes while existing legacy saves remain', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('seeded-reading')) return;
    localStorage.setItem('ronaldo-reading-list-v1', '["work"]');
    localStorage.setItem('seeded-reading', 'yes');
  });
  await page.goto('/zh/life/notes/singapore-on-foot');
  await page.getByRole('button', { name: /^稍后阅读: 走着走着/ }).click();
  await page.goto('/zh/work#project-fieldbook');
  const entry = page.locator('#project-zhonghuan');
  await entry.locator('summary').focus();
  await page.keyboard.press('Enter');
  await entry.getByRole('button', { name: /^稍后阅读:/ }).click();
  await page.goto('/zh/explore#reading-list');
  const savedCount = page.getByLabel('已收藏数量');
  await expect(savedCount).toHaveText('03');
  await expect(page.locator('#reading-list')).toContainText('把运营问题');

  const trail = page.locator('#field-trail-participation');
  await trail.locator('summary').click();
  await trail.getByRole('button', { name: /收藏三站/ }).click();
  await expect(page.locator('.field-trail-feedback')).toContainText('新增收藏 2 项');
  await expect(savedCount).toHaveText('05');
  await page.getByRole('button', { name: `展开全部 ${readingCatalogue.length} 项内容` }).click();
  await expect(page.locator('#reading-list > ul > li')).toHaveCount(readingCatalogue.length);
  await page.reload();
  await expect(savedCount).toHaveText('05');
});

test('A project search reveals a filtered-out entry, including repeated jumps to the same fragment',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/zh/work#project-fieldbook');const field=page.locator('#project-fieldbook');for(let i=0;i<2;i++){await field.getByRole('button',{name:'工程与系统',exact:true}).click();await expect(field.locator('.fieldbook-card')).toHaveCount(2);await page.getByRole('link',{name:'快速导航',exact:true}).click();const dialog=page.getByRole('dialog',{name:'想从哪里开始？'});await dialog.getByRole('searchbox').fill('中寰');const result=dialog.getByRole('link',{name:/把运营问题，一路跟进到下一步/});await result.focus();await page.keyboard.press('Enter');await expect(field.locator('.fieldbook-card')).toHaveCount(7);await expect(page.locator('#project-zhonghuan')).toHaveAttribute('open','');await expect(page.locator('#project-zhonghuan summary')).toBeInViewport();}
});

test('Race-day clock follows the saved schedule without polling or claiming live session state',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-10-23T17:29:00Z'));const calls:string[]=[];page.on('request',r=>{if(r.url().includes('api.openf1.org'))calls.push(r.url());});await page.goto('/zh/formula-1');await expect(page.locator('.race-countdown')).toContainText('01');await expect(page.locator('.race-session-clock')).toContainText('快照赛程');await expect(page.locator('.race-session-clock').getByRole('link',{name:/官方实时计时/})).toHaveAttribute('href','https://www.formula1.com/en/subscribe-to-f1-tv');expect(calls).toEqual([]);
});

for(const width of [390,768,1440])test(`Worldwide selectors, collection and project notes fit ${width}px with enlarged text in both themes`,async({page})=>{
 await page.setViewportSize({width,height:1000});await page.emulateMedia({reducedMotion:'reduce'});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));for(const prefix of ['', '/zh'])for(const theme of ['light','dark']){await page.addInitScript(t=>{localStorage.setItem('ronaldo-theme',t);localStorage.setItem('ronaldo-auto-source','system');},theme);for(const path of ['/life/city-observatory','/explore','/work','/formula-1']){await page.goto(prefix+path);await page.evaluate(()=>document.documentElement.style.fontSize='125%');if(path.includes('city-observatory'))await page.locator('.city-picker').first().getByRole('combobox').focus();if(path==='/explore')await page.getByRole('button',{name:/^(Show all|展开全部)/}).click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}}expect(errors).toEqual([]);
});
