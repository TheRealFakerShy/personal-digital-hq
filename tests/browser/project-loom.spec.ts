import {test,expect} from './fixtures';
import type {Page} from '@playwright/test';
import {loomHash,loomPresets,loomRecipe,readLoomHash} from '../../lib/project-loom';
import {themeStorageKey} from '../../lib/theme';

async function open(page:Page,prefix=''){await page.goto(prefix+'/work/project-loom');const lab=page.getByTestId('loom-lab');await expect(lab.getByRole('button',{name:prefix?'应用任务网络':'Apply task network',exact:true}).first()).toBeEnabled();return lab;}
async function expand(lab:ReturnType<Page['getByTestId']>,id:string){const task=lab.locator(`details[data-task-id="${id}"]`);if(!await task.evaluate(el=>(el as HTMLDetailsElement).open))await task.locator('summary').click();return task;}

test('drafts apply atomically, task names stay editable and invalid cycles retain the last result',async({page})=>{
  const lab=await open(page);await expand(lab,'B');await lab.getByRole('spinbutton',{name:'B duration',exact:true}).fill('2');await expect(lab.getByTestId('loom-finish')).toHaveText('9');
  await lab.getByRole('button',{name:'Apply task network',exact:true}).last().click();await expect(lab.getByTestId('loom-finish')).toHaveText('8');await expect(lab.getByTestId('loom-paths')).toHaveText('2');
  await expand(lab,'A');await lab.getByRole('checkbox',{name:'A waits for F',exact:true}).check();await lab.getByRole('button',{name:'Apply task network',exact:true}).last().click();await expect(lab.getByText(/Dependency cycle detected:/)).toBeVisible();await expect(lab.getByTestId('loom-finish')).toHaveText('8');
  await lab.getByRole('checkbox',{name:'A waits for F',exact:true}).uncheck();await lab.getByRole('button',{name:'Apply task network',exact:true}).last().click();await expect(lab.getByTestId('loom-finish')).toHaveText('8');
});
test('trial duration distinguishes float from a controlling path and graph nodes support keyboard selection',async({page})=>{
  const lab=await open(page);const graph=lab.getByRole('group',{name:'Dependency graph of the applied project'});await graph.getByRole('button',{name:/^C /}).focus();await page.keyboard.press('Enter');await expect(lab.getByRole('combobox',{name:'Task to inspect',exact:true})).toHaveValue('C');await expect(page.locator('#loom-inspect-title')).toBeFocused();
  const slider=lab.getByRole('slider',{name:'Trial duration',exact:true});await slider.focus();await page.keyboard.press('Home');await expect(lab.getByTestId('loom-trial-finish')).toHaveText('9 → 9');
  await lab.getByRole('combobox',{name:'Task to inspect',exact:true}).selectOption('B');await slider.focus();await page.keyboard.press('ArrowLeft');await expect(lab.getByTestId('loom-trial-finish')).toHaveText('9 → 8');await lab.getByRole('button',{name:'Use this duration',exact:true}).click();await expect(lab.getByTestId('loom-finish')).toHaveText('8');
});
test('task limits, removal and connected dependencies remain consistent',async({page})=>{
  const lab=await open(page);await lab.getByRole('button',{name:/Start with one task/}).click();await expand(lab,'A');await expect(lab.getByRole('button',{name:'Remove task A',exact:true})).toBeDisabled();
  for(let i=0;i<11;i++)await lab.getByRole('button',{name:'Add task',exact:true}).click();await expect(lab.getByRole('button',{name:'Add task',exact:true})).toBeDisabled();
  await expand(lab,'B');await lab.getByRole('checkbox',{name:'B waits for A',exact:true}).check();await lab.getByRole('button',{name:'Remove task A',exact:true}).click();await expect(lab.getByRole('checkbox',{name:'B waits for A',exact:true})).toHaveCount(0);
  await lab.getByRole('button',{name:'Apply task network',exact:true}).last().click();await expect(lab.getByTestId('loom-paths')).toHaveText('11');
});
test('zero-duration milestones and a zero-only project avoid invalid graph geometry',async({page})=>{
  const lab=await open(page);await lab.getByRole('button',{name:/A zero-day milestone/}).click();await expect(lab.getByTestId('loom-finish')).toHaveText('8');
  await lab.getByRole('button',{name:/Start with one task/}).click();await expand(lab,'A');await lab.getByRole('spinbutton',{name:'A duration',exact:true}).fill('0');await lab.getByRole('button',{name:'Apply task network',exact:true}).last().click();await expect(lab.getByTestId('loom-finish')).toHaveText('0');await expect(lab.getByTestId('loom-paths')).toHaveText('1');expect(await lab.locator('svg').evaluateAll(nodes=>nodes.some(n=>/NaN|Infinity/.test(n.outerHTML)))).toBe(false);
});
test('target-day changes affect only target margin and preserve activity float',async({page})=>{
  const lab=await open(page);await lab.getByRole('spinbutton',{name:'Target finish day (day-zero start; blank for none)',exact:true}).fill('20');await lab.getByRole('button',{name:'Apply task network',exact:true}).last().click();await expect(lab.getByTestId('loom-finish')).toHaveText('9');await expect(lab.getByTestId('loom-margin')).toHaveText('+11');await expect(lab.locator('tbody tr').nth(2).locator('td').last()).toHaveText('1');
});
test('JSON, CSV and notes download the applied graph and preserve a pinned reference',async({page})=>{
  const lab=await open(page);await lab.getByRole('button',{name:'Pin current project',exact:true}).click();await expand(lab,'A');await lab.getByRole('textbox',{name:'A task name',exact:true}).fill('=2+2');await lab.getByRole('button',{name:'Apply task network',exact:true}).last().click();let json='';
  for(const [label,extension]of [['Save project JSON','json'],['Download schedule CSV','csv'],['Download project notes','md']]){const event=page.waitForEvent('download');await lab.getByRole('button',{name:label,exact:true}).click();const d=await event;expect(d.suggestedFilename()).toBe(`ljl-project-loom.${extension}`);const stream=await d.createReadStream();let text='';for await(const chunk of stream!)text+=chunk.toString();if(extension==='json'){json=text;expect(JSON.parse(text).project.tasks[0].name).toBe('=2+2');}if(extension==='csv')expect(text).toContain('"\'=2+2"');if(extension==='md')expect(text).toContain('Pinned reference');}
  await lab.getByRole('button',{name:/Start with one task/}).click();await lab.getByLabel('Load project JSON').setInputFiles({name:'project.json',mimeType:'application/json',buffer:Buffer.from(json)});await expect(lab.getByTestId('loom-finish')).toHaveText('9');await expect(lab.locator('tbody tr')).toHaveCount(6);
  const bad=loomPresets(false)[0];bad.tasks[0].after=['F'];await lab.getByLabel('Load project JSON').setInputFiles({name:'cyclic.json',mimeType:'application/json',buffer:Buffer.from(loomRecipe(bad))});await expect(lab.getByText('Invalid project file or cyclic dependencies. Current project retained.')).toBeVisible();await expect(lab.getByTestId('loom-finish')).toHaveText('9');
});
test('sharing anonymises names by default and includes them only when selected',async({page})=>{
  const lab=await open(page);await expand(lab,'A');await lab.getByRole('textbox',{name:'A task name',exact:true}).fill('PRIVATE TITLE');await lab.getByRole('button',{name:'Apply task network',exact:true}).last().click();await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('blocked'))}});});
  await lab.getByRole('button',{name:'Share applied project',exact:true}).click();const one=await lab.getByRole('textbox',{name:'Content to copy'}).inputValue();expect(decodeURIComponent(one)).not.toContain('PRIVATE TITLE');
  await lab.getByRole('checkbox',{name:'Include task names in shared links',exact:true}).check();await lab.getByRole('button',{name:'Share applied project',exact:true}).click();const two=await lab.getByRole('textbox',{name:'Content to copy'}).inputValue();expect(readLoomHash(new URL(two).hash)!.tasks[0].name).toBe('PRIVATE TITLE');
});
test('shared structures survive language switching and malformed links retain current values',async({page})=>{
  await page.goto('/work/project-loom'+loomHash(loomPresets(false)[1]));const lab=page.getByTestId('loom-lab');await expect(lab.getByTestId('loom-paths')).toHaveText('2');await lab.getByRole('link',{name:'中文 · keep task structure'}).click();await page.waitForURL(url=>url.pathname==='/zh/work/project-loom');await expect(lab.getByText('已载入任务结构与工期。')).toBeVisible();await expect(lab.getByTestId('loom-paths')).toHaveText('2');await page.evaluate(()=>{location.hash='loom=%';});await expect(lab.getByText('分享参数无法读取，已保留当前项目。')).toBeVisible();
});
test('the delivery example transfers its applied durations, public names and all dependencies',async({page})=>{
  await page.goto('/work/service-planning');const source=page.locator('.delivery-sequence');await source.locator('form').first().evaluate(el=>(el.closest('details') as HTMLDetailsElement).open=true);await source.locator('form input').nth(1).fill('6');await source.getByRole('button',{name:'Apply durations and recalculate',exact:true}).click();await source.getByRole('link',{name:'Edit the applied network in Project Loom'}).click();const lab=page.getByTestId('loom-lab');await expect(lab.getByTestId('loom-finish')).toHaveText('13');await expect(lab.locator('tbody tr')).toHaveCount(7);await expect(lab.locator('tbody')).toContainText('Prepare the service interface');
});
test('download failure exposes complete copyable project content',async({page})=>{
  const lab=await open(page);await page.evaluate(()=>{URL.createObjectURL=()=>{throw new Error('blocked');};});await lab.getByRole('button',{name:'Save project JSON',exact:true}).click();const text=await lab.getByRole('textbox',{name:'Content to copy'}).inputValue();expect(JSON.parse(text).project.tasks).toHaveLength(6);
});
for(const [locale,width,theme]of [['en',1440,'light'],['zh',390,'dark']]as const)test(`${locale} ${width}px ${theme} at 125% text has no document overflow`,async({page})=>{
  await page.setViewportSize({width,height:1000});await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'});await page.addInitScript(({key,value})=>localStorage.setItem(key,value),{key:themeStorageKey,value:theme});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));const lab=await open(page,locale==='zh'?'/zh':'');await page.evaluate(()=>{document.documentElement.style.fontSize='125%';});await expect(page.locator('html')).toHaveAttribute('data-theme',theme);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`loom-${locale}-hero.png`});await lab.locator('svg[role="group"]').scrollIntoViewIfNeeded();await page.screenshot({path:`loom-${locale}-network.png`});expect(errors).toEqual([]);
});
test('no-script reading retains the complete default network, timeline, table and source',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:1000}}),page=await context.newPage();await page.goto('/zh/work/project-loom');const lab=page.getByTestId('loom-lab');await expect(lab.getByTestId('loom-finish')).toHaveText('9');await expect(lab.locator('tbody tr')).toHaveCount(6);await expect(lab.getByRole('button',{name:'应用任务网络',exact:true}).first()).toBeDisabled();await expect(page.getByRole('link',{name:'GAO · Schedule Assessment Guide / GAO-16-89G'})).toBeVisible();await context.close();
});
