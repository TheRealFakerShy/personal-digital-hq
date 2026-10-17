import { test, expect } from './fixtures';
import { cities } from '../../lib/city-observatory';
import { cityComparisonLink, emptyCityForecast, readCityComparison } from '../../lib/city-comparison-link';
import { replayLapState, replayPosition } from '../../lib/lap-replay';
import bundled from '../../lib/race-lab-snapshots.json';
import { normaliseLap } from '../../lib/race-explorer';
const london={id:'geonames-2643743',en:'London',zh:'伦敦',latitude:51.50853,longitude:-.12574,timeZone:'Europe/London',country:'United Kingdom',region:'England'};
const local=(url:string)=>url.replace('https://www.ronaldoli.com','');
const payload=(value:unknown)=>'#compare='+encodeURIComponent(JSON.stringify(value));

test('Comparison links round-trip city identity, Chinese labels, coordinates, language and choices without forecast or navigation payloads',()=>{
 const state={pair:[cities[0],london] as [typeof cities[0],typeof london],metric:'pm2_5' as const,hour:17};
 const url=cityComparisonLink(state,'zh')!;expect(url).toContain('/zh/life/city-observatory#compare=');const restored=readCityComparison(new URL(url).hash)!;expect(restored).toEqual(state);
 const data=JSON.parse(decodeURIComponent(new URL(url).hash.split('=')[1]));expect(data.pair[0]).toEqual({id:'singapore'});expect(url).not.toContain('fetchedAt');
 const withExtra={...london,href:'https://example.com',context:{en:'untrusted',zh:'untrusted'}};expect(readCityComparison(payload({v:1,pair:[{id:'beijing'},withExtra],metric:'temperature_2m',hour:0}))?.pair[1]).toEqual(london);
 const unloaded=emptyCityForecast(london,Date.parse('2026-10-17T01:33:00Z'));expect(unloaded.air.source).toBe('unloaded');expect(unloaded.weather.values).toEqual({});expect(unloaded.air.time).toHaveLength(24);expect(unloaded.air.time[0]).toBe(Date.parse('2026-10-17T01:00:00Z')/1000);
});

test('Malformed and oversized shares cannot introduce invalid cities, time zones, forecast values or prototype IDs',()=>{
 const valid={v:1,pair:[{id:'singapore'},london],metric:'pm2_5',hour:4};
 for(const change of [{v:2},{pair:[london,london]},{metric:'unknown'},{hour:24},{hour:-1},{hour:1.5},{pair:[{id:'singapore'},{...london,latitude:91}]},{pair:[{id:'singapore'},{...london,longitude:Infinity}]},{pair:[{id:'singapore'},{...london,timeZone:'Bad/Zone'}]},{pair:[{id:'singapore'},{...london,id:'__proto__'}]},{pair:[{id:'singapore'},{...london,zh:'bad\nname'}]}])expect(readCityComparison(payload({...valid,...change}))).toBeNull();
 for(const hash of ['#compare=%E0%A4%A','#compare='+ 'x'.repeat(12001),'#something','',payload(null),payload({v:1,pair:{}})])expect(readCityComparison(hash)).toBeNull();
});

test('Replay uses elapsed seconds, supported rates, sector boundaries and nearest observed samples without filling gaps',()=>{
 expect(replayPosition(30,2000,4,90)).toBe(38);expect(replayPosition(88,2000,4,90)).toBe(90);expect(replayPosition(0,-20,1,90)).toBe(0);expect(replayPosition(30,2000,3,90)).toBe(0);expect(replayPosition(30,NaN,1,90)).toBe(0);
 const lap=normaliseLap(bundled[0].laps[0]);expect(replayLapState(lap,lap.sectors[0]).sector).toBe(2);expect(replayLapState(lap,lap.sectors[0]+lap.sectors[1]).sector).toBe(3);expect(replayLapState(lap,lap.duration)).toMatchObject({complete:true,progress:1,sample:null});
 expect(replayLapState(lap,lap.samples[10][0]).sample).toEqual(lap.samples[10]);const gap={...lap,samples:[[0,100,0,0,1],[10,100,0,0,1]]};expect(replayLapState(gap,5).sample).toBeNull();
});

test('A curated comparison restores metric and hour in another visit; clipboard denial keeps a selectable link',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('denied');}}}));await page.goto('/life/city-observatory');const box=page.getByRole('combobox',{name:'City A',exact:true});await expect(box).toBeEnabled();await box.focus();await page.getByRole('option',{name:/Ithaca/}).click();await page.locator('.city-controls > label select').selectOption('pm2_5');const slider=page.locator('.city-hour-controls input');await slider.focus();await slider.press('Home');for(let i=0;i<7;i++)await slider.press('ArrowRight');
 await page.locator('.comparison-share summary').click();await page.getByLabel('Shared page language').selectOption('zh');const link=await page.getByLabel('City comparison link').inputValue();await page.getByRole('button',{name:'Copy comparison link'}).click();await expect(page.locator('.comparison-share [role="status"]')).toContainText('Select and copy');
 await page.goto(local(link));await expect(page.getByRole('combobox',{name:'城市 A',exact:true})).toHaveValue('伊萨卡');await expect(page.locator('.city-controls > label select')).toHaveValue('pm2_5');await expect(page.locator('.city-hour-controls input')).toHaveValue('7');await expect(page.locator('.city-feedback')).toContainText('已打开分享');
});

test('Worldwide shares open without geocoding or forecast requests; history, invalid hashes and restore remain usable',async({page})=>{
 let requests=0;await page.route(/(geocoding-api|air-quality-api|api)\.open-meteo\.com\/v1\/(search|forecast|air-quality)/,route=>{const url=new URL(route.request().url());if(url.pathname.endsWith('/search')||url.searchParams.has('hourly')){requests++;return route.abort();}return route.continue();});
 const first=cityComparisonLink({pair:[cities[0],london],metric:'ozone',hour:3},'en')!,second=cityComparisonLink({pair:[cities[2],cities[1]],metric:'pm10',hour:11},'en')!;await page.goto(local(first));await expect(page.getByRole('combobox',{name:'City B',exact:true})).toHaveValue('London');await expect(page.locator('.city-provenance').last()).toContainText('No forecast loaded');await expect(page.getByRole('button',{name:'Export comparison CSV'})).toBeDisabled();expect(requests).toBe(0);
 await page.evaluate(hash=>{location.hash=hash;},new URL(second).hash);await expect(page.getByRole('combobox',{name:'City A',exact:true})).toHaveValue('Ithaca');await page.goBack();await expect(page.getByRole('combobox',{name:'City B',exact:true})).toHaveValue('London');
 await page.evaluate(()=>{location.hash='#compare=broken';});await expect(page.locator('.city-feedback')).toContainText('could not be read');await expect(page.getByRole('combobox',{name:'City B',exact:true})).toHaveValue('London');await page.getByRole('button',{name:'Restore saved forecasts'}).click();await expect(page).not.toHaveURL(/#compare/);await expect(page.getByRole('combobox',{name:'City B',exact:true})).toHaveValue('Beijing');expect(requests).toBe(0);
});

test('Historical replay plays, pauses, changes speed, seeks sectors, ends and restarts without network polling',async({page})=>{
 await page.clock.install();let requests=0;page.on('request',r=>{if(r.url().includes('api.openf1.org'))requests++;});await page.goto('/formula-1/telemetry');const deck=page.locator('.lap-replay'),time=deck.getByLabel('Replay time');await expect(deck.getByRole('button',{name:'Play replay'})).toBeEnabled();await deck.getByRole('button',{name:'Start',exact:true}).click();await deck.getByRole('button',{name:'Play replay'}).click();await page.clock.runFor(1300);expect(parseFloat(await time.innerText())).toBeGreaterThan(1);await deck.getByRole('button',{name:'Pause replay'}).click();const paused=await time.innerText();await page.clock.runFor(2000);await expect(time).toHaveText(paused);
 await deck.getByLabel('Playback speed').selectOption('4');await deck.getByRole('button',{name:'Play replay'}).click();await page.clock.runFor(1300);expect(parseFloat(await time.innerText())-parseFloat(paused)).toBeGreaterThan(4);await page.locator('.telemetry-laps article').first().getByRole('button',{name:/S2/}).click();await expect(deck).toHaveAttribute('data-playing','false');await expect(deck.locator('.replay-lap')).toHaveCount(2);await expect(deck.locator('dl').first()).toContainText('Throttle');
 await deck.getByRole('button',{name:'Play replay'}).click();await page.clock.runFor(60000);await expect(deck).toHaveAttribute('data-playing','false');await expect(deck.locator('.replay-lap').first()).toContainText('Complete');await deck.getByRole('button',{name:'Play replay'}).click();await page.clock.runFor(500);expect(parseFloat(await time.innerText())).toBeLessThan(3);expect(requests).toBe(0);
});

test('Reduced motion and hidden-tab changes pause playback and never resume it automatically',async({page})=>{
 await page.clock.install();await page.goto('/zh/formula-1/telemetry');const deck=page.locator('.lap-replay');await expect(deck.getByRole('button',{name:'播放回放'})).toBeEnabled();await deck.getByRole('button',{name:'播放回放'}).click();await page.clock.runFor(600);await page.emulateMedia({reducedMotion:'reduce'});await expect(deck.getByRole('button',{name:'播放回放'})).toBeDisabled();await expect(deck).toHaveAttribute('data-playing','false');await page.emulateMedia({reducedMotion:'no-preference'});await expect(deck.getByRole('button',{name:'播放回放'})).toBeEnabled();await expect(deck).toHaveAttribute('data-playing','false');
 await deck.getByRole('button',{name:'播放回放'}).click();await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});await expect(deck).toHaveAttribute('data-playing','false');await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});await expect(deck).toHaveAttribute('data-playing','false');
});

test('Changing the compared laps discards the previous replay clock and keeps the selected metric controls working',async({page})=>{
 await page.clock.install();await page.goto('/formula-1/telemetry');await page.locator('.lap-replay').getByRole('button',{name:'Play replay'}).click();await page.clock.runFor(600);await page.locator('.explorer-saved button').last().click();await expect(page.locator('.lap-replay')).toHaveAttribute('data-playing','false');await expect(page.locator('.lap-replay').getByLabel('Replay time')).toContainText('30.0');await page.locator('.race-data-tabs').getByRole('button',{name:'Gear',exact:true}).click();await expect(page.locator('.telemetry-readout strong').first()).toContainText('gear');
});

for(const prefix of ['', '/zh'])test(`The process archive has keyboard-operable stages with evidence and source anchors ${prefix||'en'}`,async({page})=>{
 await page.goto(prefix+'/work/kopi-and-co#kopi-process-title');const process=page.locator('.kopi-process');await expect(process.locator('.process-stages button').first()).toBeEnabled();const final=process.locator('.process-stages button').nth(2);await final.focus();await final.press('Space');await expect(final).toHaveAttribute('aria-pressed','true');await expect(process.locator('.process-pages article:visible')).toHaveCount(1);await expect(process.locator('.process-pages article:visible')).toContainText('3,024');await expect(process.locator('.process-pages article:visible footer a')).toHaveAttribute('href','#kopi-system-heading');await process.locator('.process-stages button').last().click();await expect(process.locator('.process-pages article:visible')).toContainText(prefix?'计算根本没更新':'calculation that never changed');
});

test('Without JavaScript all process stages, historical replay readings and comparison links remain readable',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto('/zh/work/kopi-and-co');await expect(page.locator('.process-pages article:visible')).toHaveCount(4);await page.goto('/zh/formula-1/telemetry');await expect(page.locator('.replay-cockpits')).toBeVisible();await expect(page.getByRole('button',{name:'播放回放'})).toBeDisabled();await page.goto('/zh/life/city-observatory');await page.locator('.comparison-share summary').click();await expect(page.getByLabel('双城比较链接')).toHaveValue(/#compare=/);await context.close();
});

for(const width of [390,768,1440])test(`New comparison, replay and process surfaces reflow at ${width}px in both languages and themes`,async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width,height:1000});await page.emulateMedia({reducedMotion:'reduce'});
 for(const theme of ['light','dark'])for(const prefix of ['', '/zh']){await page.addInitScript(t=>localStorage.setItem('ronaldo-theme',t),theme);for(const route of ['/life/city-observatory','/formula-1/telemetry','/work/kopi-and-co']){await page.goto(prefix+route);if(route.includes('city-observatory'))await page.locator('.comparison-share summary').click();if(route.includes('kopi')){await expect(page.locator('.process-stages button').last()).toBeEnabled();await page.locator('.process-stages button').last().click();}await page.addStyleTag({content:'html{font-size:125%}'});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);}}
 expect(errors).toEqual([]);
});
