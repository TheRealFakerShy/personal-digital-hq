import {test,expect} from './fixtures';
import {connectedNodes,systemNodes,systemLinks,changeRehearsals} from '../../lib/systems-case';
import {projectFieldbook} from '../../lib/project-fieldbook';

test('System connections are reciprocal, unique and confined to known nodes; the fieldbook has seven completed experiences',()=>{
  expect(new Set(systemNodes).size).toBe(5);expect(new Set(systemLinks.map(pair=>[...pair].sort().join(':'))).size).toBe(systemLinks.length);
  for(const [a,b] of systemLinks){expect(a).not.toBe(b);expect(systemNodes).toContain(a);expect(systemNodes).toContain(b);expect(connectedNodes(a)).toContain(b);expect(connectedNodes(b)).toContain(a);}
  expect(new Set(projectFieldbook.map(p=>p.id)).size).toBe(7);expect(changeRehearsals.reduce((n,s)=>n+s.en.checks.length,0)).toBe(9);
});

for(const prefix of ['', '/zh'])test(`System map changes its explanation and connected reviews by mouse and keyboard ${prefix||'en'}`,async({page})=>{
  await page.goto(prefix+'/work/sustainable-education');const focus=page.locator('#systems-focus');await expect(page.locator('.systems-node--community')).toHaveAttribute('aria-pressed','true');await page.locator('.systems-node--budget').click();await expect(focus).toContainText(prefix?'现有预算':'available resources');await expect(focus.locator('li')).toHaveCount(3);await expect(page.locator('.systems-diagram line.is-active')).toHaveCount(3);await page.locator('.systems-node--verification').focus();await page.keyboard.press('Enter');await expect(focus).toContainText(prefix?'怎样判断':'What evidence');await expect(page.locator('.systems-node--budget')).toHaveAttribute('aria-pressed','false');await page.getByText(prefix?'阅读各环节的完整说明':'Read all relationship notes',{exact:true}).click();await expect(page.locator('.systems-map-text > div')).toHaveCount(5);await expect(page.locator('.systems-map-text > div').last()).toBeVisible();
});

test('Rehearsal marks stay independent across situations, survive map changes and reset accessibly',async({page})=>{
  await page.goto('/zh/work/sustainable-education');const cards=page.locator('.rehearsal-card');await cards.nth(0).locator('summary').click();await cards.nth(0).getByRole('checkbox').nth(0).check();await cards.nth(1).locator('summary').click();await cards.nth(1).getByRole('checkbox').nth(2).check();await expect(page.locator('.rehearsal-status')).toHaveText('已检查 2 / 9 项');await page.locator('.systems-node--building').click();await expect(cards.nth(0).getByRole('checkbox').nth(0)).toBeChecked();await cards.nth(0).getByRole('checkbox').nth(0).uncheck();await expect(page.locator('.rehearsal-status')).toHaveText('已检查 1 / 9 项');await page.getByRole('button',{name:'清空标记',exact:true}).click();await expect(page.locator('.rehearsal-status')).toHaveText('已检查 0 / 9 项');await expect(page.getByRole('button',{name:'清空标记',exact:true})).toBeDisabled();await expect(cards.nth(1).getByRole('checkbox').nth(2)).not.toBeChecked();
});

test('Project fieldbook filters and native disclosures expose contributions and estimated benefits accurately',async({page})=>{
  await page.goto('/work#project-fieldbook');const book=page.locator('#project-fieldbook');await expect(book.locator('.fieldbook-card')).toHaveCount(7);await book.getByRole('button',{name:'Engineering systems',exact:true}).click();await expect(book.locator('.fieldbook-card')).toHaveCount(2);await book.getByText('A virtual environment that can be tested',{exact:true}).click();await expect(book.locator('.fieldbook-detail').last()).toContainText('estimated setup/training savings');await book.getByRole('button',{name:'Product & place',exact:true}).click();await expect(book.locator('.fieldbook-card')).toHaveCount(2);await expect(book.locator('.fieldbook-card')).toContainText(['A digital presence for a place','Requirements become a first interface']);await book.getByRole('button',{name:'All projects',exact:true}).click();await expect(book.locator('.fieldbook-card')).toHaveCount(7);
});

test("Search and directory find the case and fieldbook, with a reciprocal case language switch", async ({ page }) => {
  await page.goto("/zh/explore#content-library");
  const directory = page.locator("#content-library");
  await directory.getByRole("searchbox").fill("CUSD");
  const caseLink = directory.getByRole("link", { name: /从社区需求出发/ });
  await expect(caseLink).toHaveAttribute("href", "/zh/work/sustainable-education");
  await caseLink.click();
  await expect(page).toHaveURL(/\/zh\/work\/sustainable-education$/);
  await page.getByLabel("选择语言").click();
  await page.getByRole("link", { name: "English", exact: true }).click();
  await expect(page).toHaveURL(/\/work\/sustainable-education$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Designing a school as a system.");
  await page.goto("/explore#content-library");
  await directory.getByRole("searchbox").fill("Siemens");
  await expect(directory.locator('a[href="/work#project-fieldbook"]')).toContainText("The project fieldbook");
});

test('No-script users can read every relationship, exercise premise and project contribution',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto('http://127.0.0.1:4173/work/sustainable-education');await expect(page.locator('.systems-node--budget')).toBeDisabled();await page.locator('.systems-map-text summary').click();await expect(page.locator('.systems-map-text > div').last()).toContainText('Goal → criterion');await page.locator('.rehearsal-card').last().locator('summary').click();await expect(page.locator('.rehearsal-card').last()).toContainText('Imagine a new stakeholder need');await expect(page.locator('.rehearsal-card').last().getByRole('checkbox').first()).toBeDisabled();await page.goto('http://127.0.0.1:4173/zh/work#project-fieldbook');await expect(page.locator('.fieldbook-card')).toHaveCount(7);await page.locator('.fieldbook-card').first().locator('summary').focus();await page.keyboard.press('Enter');await expect(page.locator('.fieldbook-detail').first()).toContainText('随机数据');await context.close();
});

test('Printed case includes all relationship explanations and hypothetical review prompts without opening disclosures first',async({page})=>{
  await page.goto('/work/sustainable-education');await page.emulateMedia({media:'print'});await expect(page.locator('.systems-map-text > div').last()).toBeVisible();await expect(page.locator('.rehearsal-card').last().locator('fieldset')).toBeVisible();await expect(page.locator('.systems-diagram')).not.toBeVisible();await expect(page.locator('.systems-sources')).toContainText('August 2026 CV');
});

for(const width of [390,768,1440])test(`Case and fieldbook remain readable at ${width}px with enlarged text and reduced motion`,async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});await page.addInitScript(()=>localStorage.setItem('ronaldo-reading-size-v1','1'));
  for(const prefix of ['', '/zh'])for(const theme of ['light','dark'])for(const route of ['/work/sustainable-education','/work']){await page.goto(prefix+route);await page.evaluate(t=>{document.documentElement.dataset.theme=t;document.documentElement.style.fontSize='125%';},theme);await expect(page.getByRole('heading',{level:1})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);if(route.endsWith('sustainable-education')){await page.getByRole('button',{name:prefix?'增大正文字号':'Increase text size'}).click();await page.getByRole('button',{name:prefix?'增大正文字号':'Increase text size'}).click();await page.locator('.systems-node--sustainability').click();await expect(page.locator('#systems-focus')).toContainText(prefix?'长期':'over time');}}
  expect(errors).toEqual([]);
});
