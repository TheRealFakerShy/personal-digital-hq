import {test,expect} from './fixtures';
import {gameScore,layerGoal,newLayerGame,placeLayer} from '../../lib/layer-game';
import {brakeState,normaliseLap,explorerTelemetry,throttlePercent,type ExplorerRace} from '../../lib/race-explorer';
import snapshots from '../../lib/race-lab-snapshots.json';

test('Stacking preserves overlap, snaps near-perfect alignment, ends misses and completes eight layers',()=>{
  const start={...newLayerGame(),state:'playing' as const};
  expect(placeLayer(start,NaN)).toBe(start);expect(placeLayer(newLayerGame(),30).state).toBe('ready');
  const trimmed=placeLayer(start,40);expect(trimmed.layers.at(-1)).toEqual({x:40,width:30,precision:.75});expect(gameScore(trimmed)).toBe(119);
  expect(placeLayer(start,30.5).layers.at(-1)?.width).toBe(40);expect(placeLayer(trimmed,0).state).toBe('lost');
  const narrow={...start,layers:[{x:30,width:1,precision:1}]};expect(placeLayer(narrow,30.7).state).toBe('lost');
  let game=start;for(let i=0;i<layerGoal;i++)game=placeLayer(game,30) as typeof start;
  expect(game.state).toBe('won');expect(gameScore(game)).toBe(1000);expect(placeLayer(game,0)).toBe(game);
});

test('Observed 104 pedal encodings retain every Hungary sample and share the bundled-display normalization',()=>{
  expect(throttlePercent(104)).toBe(100);expect(throttlePercent(105)).toBeNull();expect(brakeState(104)).toBe(100);expect(brakeState(50)).toBeNull();
  const source=snapshots[1];const race={...source,checkedAt:'2026-10-16T00:00:00Z',drivers:source.laps.map(({number,code,name,team})=>({number,code,name,team}))} as ExplorerRace;
  for(const lap of source.laps){const data=lap.samples.map(sample=>({session_key:race.session,driver_number:lap.number,date:new Date(Date.parse(lap.start)+sample[0]*1000).toISOString(),speed:sample[1],throttle:sample[2],brake:sample[3],n_gear:sample[4]}));const parsed=explorerTelemetry(data,race,lap),included=normaliseLap(lap);expect(parsed.samples).toHaveLength(lap.samples.length);expect(parsed.samples.map(row=>row.slice(1))).toEqual(included.samples.map(row=>row.slice(1)));expect(parsed.samples.every(row=>row[2]>=0&&row[2]<=100&&(row[3]===0||row[3]===100))).toBe(true);}
});

test('A keyboard visitor completes a perfect tower, retries and keeps the visit best',async({page})=>{
  await page.goto('/life/play');await page.getByRole('button',{name:'Start building'}).click();
  const board=page.getByRole('group',{name:/Stacking board/});await expect(board).toBeFocused();
  for(let i=1;i<=8;i++){for(let move=0;move<30;move++)await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');await expect(page.getByTestId('layer-height')).toHaveText(`${i} / 8`);}
  await expect(page.locator('.layer-status')).toContainText('Eight layers complete');await expect(page.locator('.layer-stats')).toContainText('1000');await page.getByRole('button',{name:'Play again'}).click();await expect(page.getByTestId('layer-height')).toHaveText('0 / 8');await expect(page.locator('.layer-stats')).toContainText('1000');
});

test('Touch controls, pause, a missed layer and mode changes have explicit outcomes',async({page})=>{
  await page.goto('/zh/life/play');await page.getByRole('button',{name:'开始搭塔'}).click();
  await page.getByRole('button',{name:'向右移动一点'}).click();const before=await page.locator('.layer-moving').getAttribute('x');await expect(page.locator('.layer-moving')).toHaveAttribute('x','4');
  await page.getByRole('button',{name:'暂停',exact:true}).click();await expect(page.getByRole('button',{name:'落下这一层'})).toBeDisabled();await expect(page.getByRole('button',{name:'向右移动一点'})).toBeDisabled();await expect(page.locator('.layer-moving')).toHaveAttribute('x',before!);
  await page.getByRole('button',{name:'继续',exact:true}).click();await page.getByRole('button',{name:'落下这一层'}).click();await expect(page.getByTestId('layer-height')).toHaveText('1 / 8');
  await page.getByRole('button',{name:'挑战时机',exact:true}).click();await expect(page.locator('.layer-status')).toContainText('已暂停');await page.getByRole('button',{name:'继续',exact:true}).click();await page.getByRole('button',{name:'暂停',exact:true}).click();
  const paused=await page.locator('.layer-moving').getAttribute('x');await page.waitForTimeout(150);await expect(page.locator('.layer-moving')).toHaveAttribute('x',paused!);
  await page.getByRole('button',{name:'慢慢调整',exact:true}).click();await page.getByRole('button',{name:'继续',exact:true}).click();await page.getByRole('button',{name:'落下这一层'}).click();await expect(page.locator('.layer-status')).toContainText('没接住');
});

test('Reduced motion offers planning only and changing the preference pauses an active timed game',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/life/play');await expect(page.getByRole('button',{name:'Timing',exact:true})).toBeDisabled();await page.getByRole('button',{name:'Start building'}).click();await expect(page.getByRole('button',{name:'Planning',exact:true})).toHaveAttribute('aria-pressed','true');
  await page.emulateMedia({reducedMotion:'no-preference'});await page.getByRole('button',{name:'Timing',exact:true}).click();await page.getByRole('button',{name:'Resume',exact:true}).click();
  await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('.layer-status')).toContainText('Paused');await expect(page.getByRole('button',{name:'Planning',exact:true})).toHaveAttribute('aria-pressed','true');
});

test('Leaving the tab pauses play; resuming is an explicit action',async({page,context})=>{
  await page.goto('/life/play');await page.getByRole('button',{name:'Start building'}).click();
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});await expect(page.locator('.layer-status')).toContainText('Paused');
  const other=await context.newPage();await other.close();await page.bringToFront();await expect(page.getByRole('button',{name:'Resume',exact:true})).toBeVisible();
});

test('Life entry links reach complete stories; language switch keeps the selected story',async({page})=>{
  await page.goto('/zh/life');await page.getByRole('link',{name:/一座 21 厘米的塔。/}).click();await expect(page).toHaveURL(/\/zh\/life\/notes\/one-centimetre-short$/);await expect(page.getByRole('heading',{level:1})).toHaveText('一座 21 厘米的塔。');await expect(page.locator('.note-body')).toContainText('21 厘米');
  await page.getByLabel('选择语言').click();await page.getByRole('link',{name:'English',exact:true}).click();await expect(page).toHaveURL(/\/life\/notes\/one-centimetre-short$/);await expect(page.getByRole('heading',{level:1})).toHaveText('A 21-centimetre tower.');
});

test('Decision lenses filter genuine entries, open the reflection and connect to its story',async({page})=>{
  await page.goto('/zh/work#decision-notebook');await page.getByRole('button',{name:'把握时机',exact:true}).click();await expect(page.locator('.decision-card')).toHaveCount(2);await page.locator('.decision-card').first().locator('summary').click();await expect(page.locator('.decision-card').first()).toHaveAttribute('open','');await page.getByRole('link',{name:'阅读课堂札记 ↗'}).click();await expect(page).toHaveURL(/one-centimetre-short$/);
});

test('No-script visitors can read every note, expand decisions and reach the game story',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto('http://127.0.0.1:4173/zh/life');await page.getByRole('link',{name:/先看看家里有什么/}).click();await expect(page.locator('.note-body')).toContainText('一个番茄');await page.goto('http://127.0.0.1:4173/zh/work#decision-notebook');await page.locator('.decision-card').first().locator('summary').press('Enter');await expect(page.getByRole('link',{name:'查看工作案例 ↗'})).toBeVisible();await page.goto('http://127.0.0.1:4173/zh/life/play');await expect(page.locator('.layer-noscript')).toContainText('JavaScript');await page.locator('.layer-rules summary').press('Enter');await expect(page.locator('.layer-rules')).toContainText('0.6');await context.close();
});

for(const width of [390,768,1440])test(`New reading and play surfaces fit ${width}px in both themes and languages`,async({page})=>{
  await page.setViewportSize({width,height:900});
  for(const prefix of ['', '/zh'])for(const theme of ['dark','light'])for(const path of ['/life','/life/notes/one-centimetre-short','/life/play']){
    await page.goto(prefix+path);await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
    await expect(page.getByRole('heading',{level:1})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  }
});
