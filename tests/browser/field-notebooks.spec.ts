import { expect, test } from './fixtures';
import { readFile } from 'node:fs/promises';
import { fishCalendar } from '../../lib/fish-calendar';
import { windowFish } from '../../lib/fishing-windows';
import { fishingEntry, mergeFishingEntries, notebookCsv, notebookJson, notebookKey, readFishingNotebook, type FishingEntry } from '../../lib/fishing-notebook';
import { explorerRace, explorerSessions, explorerTelemetry, lapKey } from '../../lib/race-explorer';
import snapshots from '../../lib/race-lab-snapshots.json';
import {sampleAt} from '../../lib/race-analysis';

const record: FishingEntry={id:'record-1',fish:52008,at:'2026-10-16T09:00:00.000Z',outcome:'setup',note:'前置还差一条。'};
const saved=snapshots[0], now=Date.parse('2026-10-16T09:00:00Z');
const sessions=[{session_key:saved.session,session_name:'Race',year:saved.year,circuit_short_name:saved.event,country_name:saved.country,date_start:saved.date,date_end:saved.end,is_cancelled:false}];
const drivers=saved.laps.filter((lap,i,all)=>all.findIndex(other=>other.number===lap.number)===i).map(lap=>({session_key:saved.session,driver_number:lap.number,full_name:lap.name,name_acronym:lap.code,team_name:lap.team}));
const laps=saved.laps.map(lap=>({session_key:saved.session,driver_number:lap.number,lap_number:lap.lap,date_start:lap.start,lap_duration:lap.duration,duration_sector_1:lap.sectors[0],duration_sector_2:lap.sectors[1],duration_sector_3:lap.sectors[2],is_pit_out_lap:false}));
function telemetry(number:number,start:string){const lap=saved.laps.find(lap=>lap.number===number&&lap.start===start)!;return lap.samples.map(sample=>({session_key:saved.session,driver_number:number,date:new Date(Date.parse(lap.start)+sample[0]*1000).toISOString(),speed:sample[1],throttle:sample[2],brake:sample[3],n_gear:sample[4]}));}

test('Notebook validates entries, preserves imports, handles maximum Chinese notes and neutralises CSV formulas',()=>{
  expect(readFishingNotebook(notebookJson([record]))).toEqual([record]);expect(readFishingNotebook(null)).toEqual([]);
  for(const value of ['{}','{"version":2,"entries":[]}','{"version":1,"entries":[null]}','x'.repeat(500001)])expect(()=>readFishingNotebook(value)).toThrow();
  for(const change of [{fish:0},{at:'2026-02-30T00:00:00.000Z'},{outcome:'fake'},{note:'x'.repeat(401)}])expect(()=>fishingEntry({...record,...change})).toThrow();
  expect(mergeFishingEntries([record],[{...record,note:'incoming'}, {...record,id:'record-2'}])[0].note).toBe(record.note);
  const maximum=Array.from({length:200},(_,i)=>({...record,id:`record-${i}`,note:'鱼'.repeat(400)}));expect(readFishingNotebook(notebookJson(maximum))).toHaveLength(200);expect(Buffer.byteLength(notebookJson(maximum))).toBeLessThan(500000);
  expect(()=>mergeFishingEntries(maximum,[{...record,id:'overflow'}])).toThrow();
  const csv=notebookCsv([{...record,note:' =HYPERLINK("bad")\n下一窗'}]);expect(csv).toContain('"\' =HYPERLINK(""bad"")\n下一窗"');
});

test('Fish calendar exports exact future UTC windows, prerequisite labels and folded Unicode lines',()=>{
  const fish=windowFish.find(fish=>fish.id===52008)!;const windows=[{start:now-1000,end:now+1000},{start:now+3600000,end:now+3900000},{start:now+7200000,end:now+7500000}];
  const value=fishCalendar(fish,windows,now,'zh')!;expect(value.match(/BEGIN:VEVENT/g)).toHaveLength(2);expect(value).toContain('DTSTART:20261016T100000Z');expect(value).toContain('DTEND:20261016T100500Z');expect(value).toContain('TRIGGER:-PT10M');expect(value).toContain('浮木鲶鱼 ×6');expect(value).toContain('/fish/52008');
  expect(value.split('\r\n').every(line=>Buffer.byteLength(line)<=75)).toBe(true);expect(fishCalendar(fish,[windows[0]],now,'en')).toBeNull();
  const warden=windowFish.find(fish=>fish.id===24994)!;expect(fishCalendar(warden,[windows[1]],now,'en')).toContain('Setup');
  expect(fishCalendar(fish,[{start:now+30000,end:now+60000}],now,'zh')).toContain('TRIGGER:-PT0M');
});

test('Historical race parser filters future sessions and foreign, incomplete or duplicated records',()=>{
  const choices=explorerSessions([...sessions,{...sessions[0],session_key:900,date_end:'2030-01-01T00:00:00Z'},{...sessions[0],session_key:901,is_cancelled:true}],2026,now);expect(choices).toHaveLength(1);
  expect(()=>explorerSessions([...sessions,...sessions],2026,now)).toThrow();
  const race=explorerRace(choices[0],drivers,[...laps,{...laps[0],session_key:0},{...laps[0],lap_number:1,lap_duration:null}],now);expect(race.laps).toHaveLength(4);
  expect(()=>explorerRace(choices[0],drivers,[...laps,laps[0]],now)).toThrow();
  const lap=race.laps[0],values=telemetry(lap.number,lap.start);const result=explorerTelemetry([...values,{...values[0],session_key:0},values[0]],race,lap);expect(result.samples).toHaveLength(values.length);expect(result.samples[0][1]).toBe(values[0].speed);
  expect(()=>explorerTelemetry(values.slice(0,8),race,lap)).toThrow();
});

test('Included races contain eight identifiable timed laps with complete sectors and observed samples',()=>{
  expect(snapshots.map(race=>race.session)).toEqual([11388,11342]);expect(sampleAt({...saved.laps[0],samples:[[0,100,0,0,1],[10,100,0,0,1]]},5)).toBeNull();
  for(const race of snapshots){expect(race.laps).toHaveLength(4);expect(new Set(race.laps.map(lapKey)).size).toBe(4);for(const lap of race.laps){expect(lap.sectors.reduce((a,b)=>a+b,0)).toBeCloseTo(lap.duration,3);expect(lap.samples.length).toBeGreaterThan(200);expect(lap.samples.every((sample,i)=>sample.length===5&&sample.every(Number.isFinite)&&(!i||sample[0]>lap.samples[i-1][0]))).toBe(true);}}
});

for(const prefix of ['', '/zh'])test(`The submitted Kopi prototype launches on demand and operates inside a restricted frame ${prefix||'en'}`,async({page})=>{
  const requests:string[]=[];page.on('request',request=>{if(!request.url().startsWith('http://127.0.0.1')&&!/ipwho|open-meteo/.test(request.url()))requests.push(request.url());});
  await page.goto(prefix+'/work/kopi-and-co#kopi-live-heading');await expect(page.locator('.prototype-scroll iframe')).toHaveCount(0);await page.locator('.prototype-actions button').click();
  const iframe=page.locator('.prototype-scroll iframe');await expect(iframe).toHaveAttribute('sandbox','allow-scripts');const frame=page.frameLocator('.prototype-scroll iframe');await expect(frame.locator('#wkline')).toContainText('42 outlets');
  await frame.getByRole('button',{name:'Mapletree Business City',exact:true}).first().click();await expect(frame.locator('#obrief')).toBeVisible();await frame.getByRole('button',{name:'Back to Monday decisions'}).click();
  await frame.getByRole('button',{name:'Triage rules',exact:true}).click();await expect(frame.getByRole('button',{name:'Apply changes',exact:true})).toBeVisible();await frame.getByRole('button',{name:'Reset to defaults',exact:true}).click();await frame.getByRole('button',{name:'Apply changes',exact:true}).click();
  await frame.getByRole('button',{name:'Back to Monday operations'}).click();await expect(frame.locator('#wkline')).toBeVisible();await frame.locator('#vbBtn').click();await frame.getByRole('menuitemradio',{name:'Sales performance',exact:true}).click();await expect(frame.locator('#vbNow')).toHaveText('Sales performance');await page.locator('.prototype-toolbar button').first().click();await expect(iframe).toHaveCSS('transform','matrix(1, 0, 0, 1, 0, 0)');
  const download=page.waitForEvent('download');await page.locator('.prototype-actions a').click();const file=await download;expect(file.suggestedFilename()).toBe('Kopi-Co-group-prototype.html');const html=await readFile((await file.path())!,'utf8');expect(html).toContain("connect-src 'none'");expect(html).not.toContain('fonts.googleapis.com');expect(requests).toEqual([]);
});

for(const prefix of ['', '/zh'])test(`Race explorer switches built-in races and same-driver laps without external requests ${prefix||'en'}`,async({page})=>{
  let requests=0;page.on('request',r=>{if(r.url().includes('api.openf1.org'))requests++;});await page.goto(prefix+'/formula-1/telemetry');
  await page.locator('.explorer-saved button').nth(1).click();await expect(page.locator('#explorer-result-title')).toContainText(prefix?'匈牙利':'Hungaroring');
  await page.locator('.explorer-pair fieldset').last().locator('select').first().selectOption('3');await page.locator('.explorer-pair fieldset').last().locator('select').last().selectOption('3:20');await page.locator('.explorer-compare-actions button').first().click();
  await expect(page.locator('.telemetry-laps article')).toHaveCount(2);await expect(page.locator('.telemetry-laps article').last()).toContainText(prefix?'第 20 圈':'Lap 20');
  await page.locator('.telemetry-laps article').first().locator('button').nth(1).click();await expect(page.locator('.telemetry-scrub output')).not.toHaveText('30.0 s');
  await page.locator('.race-data-tabs button').nth(2).click();await expect(page.locator('.telemetry-readout strong').first()).toHaveText(/On|Off|踩下|松开/);
  const download=page.waitForEvent('download');await page.locator('.race-data-source button').click();expect((await download).suggestedFilename()).toBe('race-11342-lap-comparison.csv');expect(requests).toBe(0);
});

test('On-demand history bounds telemetry requests, preserves the figure on rate limit and supports cancellation',async({page})=>{
  const calls:URL[]=[];let blocked=false;await page.route('https://api.openf1.org/v1/**',async route=>{const url=new URL(route.request().url());calls.push(url);if(blocked)return route.fulfill({status:429,json:{}});const endpoint=url.pathname.split('/').pop();if(endpoint==='sessions')return route.fulfill({json:sessions});if(endpoint==='drivers')return route.fulfill({json:drivers});if(endpoint==='laps')return route.fulfill({json:laps});if(endpoint==='car_data')return route.fulfill({json:telemetry(Number(url.searchParams.get('driver_number')),url.searchParams.get('date>')!)});return route.abort();});
  await page.goto('/formula-1/telemetry');await page.locator('.explorer-remote summary').click();await page.getByRole('button',{name:'Load season',exact:true}).click();await expect(page.locator('.race-explorer-status')).toContainText('Season loaded',{timeout:15000});await page.getByRole('button',{name:'Load race',exact:true}).click();await expect(page.locator('.race-explorer-status')).toContainText('Drivers and laps loaded',{timeout:15000});await page.getByRole('button',{name:'Compare laps'}).click();await expect(page.locator('.race-explorer-status')).toContainText('Both laps are ready',{timeout:15000});
  expect(calls.filter(url=>url.pathname.endsWith('car_data'))).toHaveLength(2);for(const url of calls.filter(url=>url.pathname.endsWith('car_data'))){expect(url.searchParams.get('session_key')).toBe('11388');expect(Date.parse(url.searchParams.get('date<')!)-Date.parse(url.searchParams.get('date>')!)).toBeLessThan(120000);}
  blocked=true;await page.getByLabel('Season',{exact:true}).selectOption('2025');await page.getByRole('button',{name:'Load season',exact:true}).click();await expect(page.locator('.race-explorer-status')).toContainText('rate limiting');await expect(page.locator('#explorer-result-title')).toContainText('Singapore');
  await page.getByRole('button',{name:'Load season',exact:true}).click();await page.getByRole('button',{name:'Cancel request',exact:true}).click();await expect(page.locator('.race-explorer-status')).toContainText('cancelled');await expect(page.getByRole('button',{name:'Load season',exact:true})).toBeEnabled();
});

for(const prefix of ['', '/zh'])test(`Fishing notes persist, export, merge, delete and undo without changing the owner's snapshot ${prefix||'en'}`,async({page})=>{
  await page.goto(prefix+'/gaming/fish-watch');await page.getByLabel(prefix?'查找鱼或钓场':'Find a fish or spot').fill('Skyfrond');const row=page.locator('[data-fish-id="52009"]');await row.locator('summary').click();await row.locator('a[href="#fishing-notebook"]').click();await expect(page.locator('#fish-journal-panel')).toHaveAttribute('open','');
  await expect(page.locator('.notebook-form select').first()).toHaveValue('52009');await page.locator('.notebook-form select').nth(1).selectOption('caught');await page.locator('.notebook-form textarea').fill('留好技能，下一窗更从容。');await page.locator('.notebook-save').click();await expect(page.locator('.notebook-entries li')).toHaveCount(1);await expect(page.locator('.fish-progress strong')).toHaveText(prefix?'还差 4 条':'Four still to catch');
  const downloading=page.waitForEvent('download');await page.locator('.notebook-backup button').first().click();const backup=await downloading;const bytes=await readFile((await backup.path())!);expect(readFishingNotebook(bytes.toString())).toHaveLength(1);
  await page.reload();await page.locator('#fish-journal-panel > summary').click();await expect(page.locator('.notebook-entries li')).toHaveCount(1);await page.locator('.notebook-entries li > button').click();await expect(page.locator('.notebook-entries li')).toHaveCount(0);await page.locator('.notebook-status button').click();await expect(page.locator('.notebook-entries li')).toHaveCount(1);
  await page.locator('.notebook-backup input[type="file"]').setInputFiles({name:'fishing-notebook.json',mimeType:'application/json',buffer:bytes});await expect(page.locator('.notebook-status p')).toContainText(prefix?'已合并':'Merged');await expect(page.locator('.notebook-entries li')).toHaveCount(1);
  await page.locator('.notebook-backup input[type="file"]').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});await expect(page.locator('.notebook-status p')).toContainText(prefix?'未能导入':'could not be imported');await expect(page.locator('.notebook-entries li')).toHaveCount(1);
  await page.locator('.notebook-clear').click();await expect(page.locator('.notebook-entries li')).toHaveCount(0);await page.locator('.notebook-status button').click();await expect(page.locator('.notebook-entries li')).toHaveCount(1);
});

test('Notebook synchronises tabs and preserves session notes when storage is denied',async({page,context})=>{
  await page.goto('/gaming/fish-watch#fishing-notebook');await page.locator('#fish-journal-panel > summary').click();const other=await context.newPage();await other.goto('/gaming/fish-watch');await other.evaluate(([key,value])=>localStorage.setItem(key,value),[notebookKey,notebookJson([record])]);await expect(page.locator('.notebook-entries li')).toHaveCount(1);await page.locator('.notebook-entries li > button').click();await other.evaluate(([key,value])=>localStorage.setItem(key,value),[notebookKey,notebookJson([{...record,id:'record-2'}])]);await expect(page.locator('.notebook-entries li')).toHaveCount(1);await page.locator('.notebook-status button').click();await expect(page.locator('.notebook-entries li')).toHaveCount(2);await other.close();
  await page.addInitScript(()=>{Storage.prototype.setItem=()=>{throw new DOMException('Denied','SecurityError');};});await page.reload();await page.locator('#fish-journal-panel > summary').click();await page.locator('.notebook-form textarea').fill('session-only note');await page.locator('.notebook-save').click();await expect(page.locator('.notebook-entries li')).toHaveCount(3);await expect(page.locator('.notebook-status p')).toContainText('storage is unavailable');
});

test('Fish window export downloads a UTC calendar with the selected fish identity',async({page})=>{
  await page.clock.install({time:new Date('2026-10-16T09:00:00Z')});await page.goto('/zh/gaming/fish-watch');await page.getByLabel('查找鱼或钓场').fill('水没翠玉');await page.locator('.fish-row-details summary').click();const downloading=page.waitForEvent('download');await page.locator('.fish-guide-links button').click();const file=await downloading;expect(file.suggestedFilename()).toBe('fish-watch-52008.ics');const text=await readFile((await file.path())!,'utf8');expect(text).toContain('BEGIN:VEVENT');expect(text).toContain('SUMMARY:水没翠玉');expect(text).toContain('TRIGGER:-PT10M');
});

for(const prefix of ['', '/zh'])for(const theme of ['light','dark'])test(`Expanded tools fit mobile, desktop, text zoom and reduced motion ${prefix||'en'} ${theme}`,async({page})=>{
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));await page.emulateMedia({reducedMotion:'reduce'});await page.addInitScript(value=>{if(window===window.top)localStorage.setItem('ronaldo-theme',value);},theme);
  for(const width of [360,390,768,1024,1440]){await page.setViewportSize({width,height:1000});for(const route of ['/formula-1/telemetry','/gaming/fish-watch#fishing-notebook','/work/kopi-and-co#kopi-live-heading']){await page.goto(prefix+route);if(route.includes('fish-watch'))await page.locator('#fish-journal-panel > summary').click();if(route.includes('kopi'))await page.locator('.prototype-actions button').click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);}}
  await page.setViewportSize({width:720,height:1000});for(const route of ['/formula-1/telemetry','/gaming/fish-watch#fishing-notebook']){await page.goto(prefix+route);if(route.includes('fish-watch'))await page.locator('#fish-journal-panel > summary').click();await page.addStyleTag({content:'html{font-size:200%}'});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);}expect(errors).toEqual([]);
});
