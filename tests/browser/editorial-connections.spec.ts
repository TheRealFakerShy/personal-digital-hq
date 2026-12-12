import {test,expect} from './fixtures';
import {projectRoutes} from '../../lib/project-routes';
import cv from '../../lib/cv-pages.json';
import {cvReadingBlocks} from '../../lib/cv-text';

test('Chinese CV extraction repairs wrapped search terms while preserving every non-whitespace character',()=>{
  for(const page of cv.zh.pages){const output=cvReadingBlocks(page.blocks,'zh');expect(output.join('').replace(/\s/g,'')).toBe(page.blocks.join('').replace(/\s/g,''));}
  const profile=cvReadingBlocks(cv.zh.pages[0].blocks,'zh').find(block=>block.startsWith('具备管理学'))!;expect(profile).toContain('计算逻辑');expect(profile).toContain('数据分析经验');
  expect(cvReadingBlocks(['Data analysis\nand product design.'],'en')).toEqual(['Data analysis\nand product design.']);
});

test('The Chinese CV text view finds a word split by the original PDF line wrapping',async({page})=>{
  await page.goto('/zh/cv/chinese');await page.locator('.cv-search summary').click();await page.locator('.cv-search input').fill('计算逻辑');await expect(page.locator('.cv-text')).toBeVisible();const profile=page.locator('.cv-text section').first().locator('p').filter({hasText:'具备管理学'});await expect(profile).toContainText('计算逻辑');await expect(profile.locator('mark')).toHaveText('计算逻辑');await expect(page.locator('.cv-search [role=status]')).toContainText('包含关键词的页码：');
});

for(const prefix of ['', '/zh'])test(`All three work cases connect to the other two, and the overview provides the full project navigator ${prefix||'en'}`,async({page})=>{
  const routes=['kopi-and-co','requirements-to-rules','sustainable-education'];await page.goto(prefix+'/work');await expect(page.locator('#work-case-connections .route-desk-rail > a')).toHaveCount(projectRoutes.length);
  for(const route of routes){await page.goto(prefix+'/work/'+route);const links=page.locator('#work-case-connections .case-connection-grid > a');await expect(links).toHaveCount(2);const hrefs=await links.evaluateAll(nodes=>nodes.map(e=>e.getAttribute('href')));expect(hrefs).toEqual(routes.filter(r=>r!==route).map(r=>prefix+'/work/'+r));await links.first().focus();await expect(links.first()).toBeFocused();}
});

test('CUSD chapter navigation exposes the selected heading below the sticky header and survives language switching',async({page})=>{
  await page.goto('/zh/work/sustainable-education');const guide=page.getByRole('complementary',{name:'文章阅读导航'});await expect(guide.locator('nav a')).toHaveCount(11);await guide.getByRole('link',{name:/变更练习/}).click();await expect(page).toHaveURL(/#change-rehearsal-title$/);await expect.poll(()=>page.locator('#change-rehearsal-title').evaluate(e=>e.getBoundingClientRect().top>=document.querySelector('.reading-guide')!.getBoundingClientRect().bottom-2)).toBe(true);await page.getByLabel('选择语言').click();await page.getByRole('link',{name:'English',exact:true}).click();await expect(page).toHaveURL(/\/work\/sustainable-education$/);await expect(page.getByRole('complementary',{name:'Article reading guide'}).locator('nav a')).toHaveCount(11);
});

test('No-script case navigation and chapter links remain native; print omits the reading rail',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false,reducedMotion:'reduce'});const page=await context.newPage();await page.goto('http://127.0.0.1:4173/zh/work/sustainable-education');await page.locator('.reading-guide a[href="#systems-map-title"]').click();await expect(page).toHaveURL(/#systems-map-title$/);await expect(page.locator('#systems-map-title')).toBeVisible();await expect(page.locator('#work-case-connections .case-connection-grid > a')).toHaveCount(2);await page.emulateMedia({media:'print'});await expect(page.locator('.reading-guide')).not.toBeVisible();await expect(page.locator('.systems-sources')).toBeVisible();await context.close();
});

for(const width of [390,768,1440])test(`Edited Chinese labels and case connections fit ${width}px in both themes with enlarged text`,async({page})=>{
  await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  for(const theme of ['light','dark'])for(const route of ['/zh/work','/zh/work/sustainable-education','/zh/work/requirements-to-rules','/zh/formula-1/the-cost-of-a-stop','/zh/cv/chinese','/zh/about','/zh/explore']){await page.goto(route);await page.evaluate(t=>{document.documentElement.dataset.theme=t;document.documentElement.style.fontSize='125%';},theme);await expect(page.getByRole('heading',{level:1})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}
  expect(errors).toEqual([]);
});
