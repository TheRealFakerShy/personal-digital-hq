import {readFile} from 'node:fs/promises';
import {test,expect} from './fixtures';
import {cities,commonTimes,forecastCsv,forecastUrl,metrics,parseForecast,valueAt} from '../../lib/city-observatory';
import {citySnapshot} from '../../lib/city-observatory-feed';
import snapshot from '../../lib/city-forecast-snapshot.json';

async function chooseCity(page:import('@playwright/test').Page,slot:number,id:string){const picker=page.locator('.city-picker').nth(slot),name=cities.find(c=>c.id===id)![page.url().includes('/zh/')?'zh':'en'];await picker.getByRole('combobox').focus();await picker.getByRole('option',{name:new RegExp(`^${name}`)}).click();}
const fixtureNow=new Date('2026-10-16T22:00:00Z');
test('Six city snapshots have validated UTC axes, source units and separate provenance',()=>{
  expect(cities).toHaveLength(6);
  for(const city of cities)for(const provider of ['weather','air'] as const){const f=citySnapshot[city.id][provider];expect(f.time).toHaveLength(24);expect(f.source).toBe('saved');expect(f.latitude).toBeCloseTo(city.latitude,0);expect(f.longitude).toBeCloseTo(city.longitude,0);const url=new URL(forecastUrl(city,provider));expect(url.searchParams.get('forecast_hours')).toBe('24');expect(url.searchParams.get('timeformat')).toBe('unixtime');expect(url.searchParams.has('apikey')).toBe(false);}
  const weather=structuredClone(snapshot.singapore.weather.data);weather.hourly.temperature_2m[0]=null as unknown as number;const valid=parseForecast(weather,'weather',snapshot.singapore.weather.fetchedAt,'saved');expect(valueAt(valid,'temperature_2m',valid.time[0])).toBeNull();
  const invalid=structuredClone(weather);invalid.hourly.temperature_2m[1]=NaN;expect(()=>parseForecast(invalid,'weather',snapshot.singapore.weather.fetchedAt,'saved')).toThrow();invalid.hourly.temperature_2m[1]=25;invalid.hourly_units.temperature_2m='F';expect(()=>parseForecast(invalid,'weather',snapshot.singapore.weather.fetchedAt,'saved')).toThrow();
  const broken=structuredClone(weather);broken.hourly.time[1]=broken.hourly.time[0];expect(()=>parseForecast(broken,'weather',snapshot.singapore.weather.fetchedAt,'saved')).toThrow();
});

test('UTC alignment and CSV preserve missing data, local dates, units, sources and timestamps',()=>{
  const [a,b]=cities,data=structuredClone(citySnapshot),metric=metrics[0],first=data[a.id].weather.time[0];data[a.id].weather.values.temperature_2m![0]=null;
  const csv=forecastCsv(a,b,data,metric);expect(csv.split('\r\n')).toHaveLength(25);expect(csv).toContain('temperature_2m (°C)');expect(csv).toContain('CC BY 4.0');expect(csv).toContain(data[a.id].weather.fetchedAt);expect(csv).toContain('"",');expect(valueAt(data[a.id].weather,'temperature_2m',first-3600)).toBeNull();expect(commonTimes(data[a.id].weather,{...data[b.id].weather,time:data[b.id].weather.time.map(t=>t+86400)})).toEqual([]);
});

async function mockFeeds(page:import('@playwright/test').Page,mode:'ok'|'partial'|'limit'='ok'){
  const calls:string[]=[];
  await page.route(/https:\/\/(api|air-quality-api)\.open-meteo\.com\/v1\//,async route=>{
    const url=new URL(route.request().url());if(!url.searchParams.has('hourly'))return route.fallback();calls.push(url.href);
    if(mode==='limit')return route.fulfill({status:429,json:{error:true}});
    const city=cities.find(c=>String(c.latitude)===url.searchParams.get('latitude'))!,provider=url.hostname.startsWith('air-')?'air':'weather';
    if(mode==='partial'&&city.id==='singapore'&&provider==='air')return route.fulfill({json:{hourly:{time:[]}}});
    return route.fulfill({json:snapshot[city.id][provider].data});
  });return calls;
}

for(const prefix of ['', '/zh'])test(`City selection, keyboard timeline, pollutant metrics and local DST offsets work ${prefix||'en'}`,async({page})=>{
  await page.clock.setFixedTime(fixtureNow);const calls=await mockFeeds(page);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(`${prefix}/life/city-observatory`);const cityA=page.locator('.city-picker').nth(0).getByRole('combobox');await expect(cityA).toBeEnabled();await chooseCity(page,0,'ithaca');await chooseCity(page,1,'singapore');await expect(page.locator('.city-moment')).toContainText('12');await expect(page.locator('.city-card').first()).toContainText('UTC−04:00');await page.locator('.city-controls > label select').selectOption('precipitation_probability');await expect(page.locator('.city-chart svg text',{hasText:/^100$/})).toHaveCount(1);await page.locator('.city-controls > label select').selectOption('pm2_5');await expect(page.locator('.city-chart figcaption')).toContainText('μg/m³');const range=page.locator('.city-hour-controls input');await range.focus();await page.keyboard.press('ArrowRight');await expect(range).toHaveValue('1');await page.locator('.city-table summary').focus();await page.keyboard.press('Enter');await expect(page.locator('.city-table tbody tr')).toHaveCount(24);expect(calls).toHaveLength(0);expect(errors).toEqual([]);
});

test('Updates are explicit, cached, exportable and restore the original saved dataset',async({page})=>{
  await page.clock.setFixedTime(fixtureNow);const calls=await mockFeeds(page);await page.goto('/zh/life/city-observatory');const update=page.getByRole('button',{name:'更新所选城市',exact:true});await expect(update).toBeEnabled();expect(calls).toHaveLength(0);await update.click();await expect(page.locator('.city-feedback')).toContainText('4/4');expect(calls).toHaveLength(4);await expect(page.locator('.city-provenance').first()).toContainText('本次访问中读取');await update.click();await expect(page.locator('.city-feedback')).toContainText('4 组使用');expect(calls).toHaveLength(4);
  const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'导出对照表 CSV'}).click();const download=await downloadPromise;expect(download.suggestedFilename()).toBe('cities-singapore-beijing-temperature_2m.csv');expect(await readFile((await download.path())!,'utf8')).toContain('Open-Meteo / CC BY 4.0');await page.getByRole('button',{name:'恢复保存的预报'}).click();await expect(page.locator('.city-provenance').first()).toContainText('保存的预报');
});

test('Malformed air data retains its saved forecast while other providers can update',async({page})=>{
  await page.clock.setFixedTime(fixtureNow);const calls=await mockFeeds(page,'partial');await page.goto('/zh/life/city-observatory');await page.getByRole('button',{name:'更新所选城市',exact:true}).click();await expect(page.locator('.city-feedback')).toContainText('3/4');await expect(page.locator('.city-feedback')).toContainText('新加坡 · 空气');await page.locator('.city-controls > label select').selectOption('pm2_5');await expect(page.locator('.city-provenance').first()).toContainText('保存的预报');await expect(page.locator('.city-provenance').last()).toContainText('本次访问中读取');expect(calls).toHaveLength(4);
});

test('Provider throttling stops immediate repeated requests and leaves readable saved data',async({page})=>{
  await page.clock.setFixedTime(fixtureNow);const calls=await mockFeeds(page,'limit');await page.goto('/zh/life/city-observatory');const update=page.getByRole('button',{name:'更新所选城市',exact:true});await update.click();await expect(page.locator('.city-feedback')).toContainText('请求过于频繁');const before=calls.length;await update.click();await expect(page.locator('.city-feedback')).toContainText('0/4');expect(calls).toHaveLength(before);await expect(page.locator('.city-provenance').first()).toContainText('保存的预报');
});

test('Changing cities aborts an unfinished refresh and ignores its old responses',async({page})=>{
  await page.clock.setFixedTime(fixtureNow);let release!:()=>void;const gate=new Promise<void>(r=>{release=r;});let started=0;await page.route(/https:\/\/(api|air-quality-api)\.open-meteo\.com\/v1\//,async route=>{if(!new URL(route.request().url()).searchParams.has('hourly'))return route.fallback();started++;await gate;try{await route.fulfill({json:snapshot.singapore.weather.data});}catch{}});await page.goto('/zh/life/city-observatory');await page.getByRole('button',{name:'更新所选城市',exact:true}).click();await expect.poll(()=>started).toBe(4);await chooseCity(page,0,'ithaca');release();await expect(page.locator('.city-card').first()).toContainText('伊萨卡');await expect(page.locator('.city-feedback')).toHaveText('');await expect(page.getByRole('button',{name:'更新所选城市',exact:true})).toBeEnabled();await expect(page.locator('.city-provenance').first()).toContainText('保存的预报');
});

test('Expired snapshots are labelled, and both cities remain distinct when swapping selections',async({page})=>{
  await page.clock.setFixedTime(new Date('2027-01-01T00:00:00Z'));await page.goto('/zh/life/city-observatory');await expect(page.locator('.city-provenance').first()).toContainText('时段已结束');await chooseCity(page,0,'beijing');await expect(page.locator('.city-picker').nth(1).getByRole('combobox')).toHaveValue('新加坡');
});

test('A narrow screen keeps chart labels readable and lets keyboard users scroll the graph',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('/zh/life/city-observatory');const graph=page.getByRole('region',{name:'可横向滚动的预报曲线',exact:true});await graph.focus();await page.keyboard.press('ArrowRight');await expect.poll(()=>graph.evaluate(e=>e.scrollLeft)).toBeGreaterThan(0);const actualSize=await graph.locator('svg text').first().evaluate(e=>parseFloat(getComputedStyle(e).fontSize)*(e as SVGTextElement).getScreenCTM()!.a);expect(actualSize).toBeGreaterThanOrEqual(14);expect(await graph.evaluate(e=>e.scrollWidth>e.clientWidth)).toBe(true);
});

test('No-script visitors can read saved forecasts, sources and the native hourly table',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto('http://127.0.0.1:4173/zh/life/city-observatory');await expect(page.locator('.city-card')).toHaveCount(2);await expect(page.locator('.city-controls select').first()).toBeDisabled();await page.locator('.city-table summary').focus();await page.keyboard.press('Enter');await expect(page.locator('.city-table tbody tr')).toHaveCount(24);await expect(page.locator('.city-method')).toContainText('CAMS');await context.close();
});

for(const width of [390,768,1440])test(`Observatory fits ${width}px in both languages and themes at 125% type`,async({page})=>{
  await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));for(const prefix of ['', '/zh'])for(const theme of ['light','dark']){await page.addInitScript(theme=>localStorage.setItem('ronaldo-theme',theme),theme);await page.goto(`${prefix}/life/city-observatory`);await page.evaluate(()=>{document.documentElement.style.fontSize='125%';});await expect(page.getByRole('heading',{level:1})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.locator('.city-table summary').focus();await page.keyboard.press('Enter');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);expect(await page.locator('.city-orbit b').evaluate(e=>getComputedStyle(e).animationName)).toBe('none');}expect(errors).toEqual([]);
});
