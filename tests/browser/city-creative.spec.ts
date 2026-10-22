import {test,expect} from './fixtures';
import {annualReduction,beijingAnnual} from '../../lib/city-reading';
import {directoryItems,filterDirectory} from '../../lib/content-directory';
import {directoryPageSize} from '../../lib/directory-layout';
import {readingScale} from '../../components/reading-surface';

test('Directory search supports both languages, categories and bounded input; reading sizes are constrained',()=>{
  expect(directoryItems.some(item=>item.id==='urban-systems')).toBe(true);expect(new Set(directoryItems.map(item=>item.id)).size).toBe(directoryItems.length);expect(filterDirectory('creative','魔罩').map(item=>item.id)).toEqual(['art']);expect(filterDirectory('creative','Manaward').map(item=>item.id)).toEqual(['art']);expect(filterDirectory('life','番茄')).toHaveLength(1);expect(filterDirectory('life','遥测')).toHaveLength(0);
  for(const value of ['NaN','Infinity','-1','2','<script>'])expect(readingScale(value)).toBe(1);expect(readingScale('1.125')).toBe(1.125);expect(readingScale('1.25')).toBe(1.25);
  expect(beijingAnnual.map(item=>item.year)).toEqual([2013,2024]);expect(annualReduction).toBeCloseTo(65.9218,3);
});

test('The collection filters, searches across languages and recovers from an empty result',async({page})=>{
  await page.goto('/zh/explore#content-library');const section=page.locator('#content-library');await expect(section.locator('.directory-grid > article')).toHaveCount(Math.min(directoryPageSize,directoryItems.length));await section.getByRole('button',{name:/^创作/}).click();await expect(section.locator('.directory-grid > article')).toHaveCount(1);await section.getByRole('searchbox').fill('Manaward');await expect(section.getByRole('link',{name:/从一个角色想法/})).toBeVisible();await section.getByRole('button',{name:/^生活与随笔/}).click();await expect(section.locator('.directory-empty')).toBeVisible();await section.getByRole('button',{name:'显示全部内容'}).click();await expect(section.locator('.directory-grid > article')).toHaveCount(Math.min(directoryPageSize,directoryItems.length));await expect(section.getByRole('searchbox')).toHaveValue('');
});

test('A creative image opens the right title, changes by keyboard, resets zoom and restores focus',async({page})=>{
  await page.goto('/zh/gaming/art-notebook');const opener=page.getByRole('link',{name:'放大查看：月下的鲶鱼法师',exact:true});await opener.click();const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();await expect(dialog.getByRole('heading',{level:2})).toHaveText('月下的鲶鱼法师');await dialog.getByRole('button',{name:'原始尺寸',exact:true}).click();await expect(dialog.locator('.art-viewer-stage')).toHaveClass(/is-detail/);await page.keyboard.press('ArrowRight');await expect(dialog.getByRole('heading',{level:2})).toHaveText('冲击来临前的魔罩');await expect(dialog.locator('.art-viewer-stage')).not.toHaveClass(/is-detail/);await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(opener).toBeFocused();
});

test('Actual-size artwork can be panned with the keyboard without changing the image',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('/gaming/art-notebook');await page.getByRole('link',{name:'Enlarge: A moonlit catfish mage',exact:true}).click();const dialog=page.getByRole('dialog');await dialog.getByRole('button',{name:'Actual size',exact:true}).click();const stage=dialog.locator('.art-viewer-stage');await stage.focus();await page.keyboard.press('ArrowRight');await expect.poll(()=>stage.evaluate(e=>e.scrollLeft)).toBeGreaterThan(0);await expect(dialog.getByRole('heading',{level:2})).toHaveText('A moonlit catfish mage');
});

test('Fullscreen refusal leaves an operable viewer with a clear fallback',async({page})=>{
  await page.goto('/gaming/art-notebook');await page.getByRole('link',{name:'Enlarge: The astral lecturer',exact:true}).click();await page.evaluate(()=>{HTMLDialogElement.prototype.requestFullscreen=()=>Promise.reject(new Error('denied'));});const dialog=page.getByRole('dialog');await dialog.getByRole('button',{name:'Fullscreen',exact:true}).click();await expect(dialog.locator('[role=status]')).toContainText('remains available');await expect(dialog).toBeVisible();await dialog.getByRole('button',{name:'Next →',exact:true}).click();await expect(dialog.getByRole('heading',{level:2})).toHaveText('A moonlit catfish mage');
});

test('Reader text sizing persists across articles and invalid stored preferences fall back safely',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('ronaldo-reading-size-v1','Infinity'));await page.goto('/zh/life/notes/one-centimetre-short');await expect(page.getByLabel('正文字号比例')).toHaveText('100%');const before=await page.locator('.note-body > p').first().evaluate(e=>parseFloat(getComputedStyle(e).fontSize));await page.getByRole('button',{name:'增大正文字号'}).click();await page.getByRole('button',{name:'增大正文字号'}).click();await expect(page.getByLabel('正文字号比例')).toHaveText('125%');expect(await page.locator('.note-body > p').first().evaluate(e=>parseFloat(getComputedStyle(e).fontSize))).toBeCloseTo(before*1.25,1);await page.getByRole('link',{name:/天空灰蒙蒙/}).click();await expect(page.getByLabel('正文字号比例')).toHaveText('125%');await expect(page.getByRole('button',{name:'增大正文字号'})).toBeDisabled();
});

test('Denied storage and clipboard keep reading controls useful and expose a selectable canonical link',async({page})=>{
  await page.goto('/life/notes/a-grey-sky-and-a-longer-question');await page.evaluate(()=>{Object.defineProperty(window,'localStorage',{configurable:true,get(){throw Error('denied');}});Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('denied'))}});});await page.getByRole('button',{name:'Increase text size'}).click();await expect(page.getByLabel('Text size',{exact:true})).toHaveText('113%');await page.getByRole('button',{name:'Copy link',exact:true}).click();await expect(page.getByLabel('Article link',{exact:true})).toHaveValue('https://www.ronaldoli.com/life/notes/a-grey-sky-and-a-longer-question');
});

test('Copy success and print actions are user initiated, and print CSS keeps the article readable',async({page})=>{
  await page.goto('/life/notes/one-centimetre-short');await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async(value:string)=>{document.body.dataset.copied=value;}}});window.print=()=>{document.body.dataset.printed='yes';};});await page.getByRole('button',{name:'Copy link',exact:true}).click();await expect(page.locator('.reading-feedback')).toHaveText('Link copied.');await expect(page.locator('body')).toHaveAttribute('data-copied','https://www.ronaldoli.com/life/notes/one-centimetre-short');await page.getByRole('button',{name:'Print reading copy',exact:true}).click();await expect(page.locator('body')).toHaveAttribute('data-printed','yes');await page.emulateMedia({media:'print'});await expect(page.locator('.site-header')).not.toBeVisible();await expect(page.locator('.reading-tools')).not.toBeVisible();await expect(page.locator('.note-body > p').first()).toBeVisible();expect(await page.locator('.note-body > p').first().evaluate(e=>getComputedStyle(e).fontSize)).toBe('16px');
});

test('Air note distinguishes the measures and never requests a data provider in the background',async({page})=>{
  const requests:string[]=[];page.on('request',r=>{if(/data.gov.sg|haze.gov.sg|nea.gov.sg/.test(r.url()))requests.push(r.url());});await page.goto('/zh/life/notes/a-grey-sky-and-a-longer-question');await expect(page.locator('.air-annual table')).toContainText('89.5');await expect(page.locator('.air-annual table')).toContainText('30.5');await page.getByRole('button',{name:'24 小时 PSI',exact:true}).click();await expect(page.locator('.air-period-copy')).toContainText('不同口径');await page.getByRole('button',{name:'PM₂.₅ 年均值',exact:true}).click();await expect(page.locator('.air-period-copy')).toContainText('不同年份');await expect(page.getByRole('link',{name:/查看新加坡官方实时看板/})).toHaveAttribute('href','https://www.haze.gov.sg/');expect(requests).toEqual([]);
});

test('Gallery language switch stays on the exhibit; no-script content and image links are complete',async({page,browser})=>{
  await page.goto('/zh/gaming/art-notebook');await page.getByLabel('选择语言').click();await page.getByRole('link',{name:'English',exact:true}).click();await expect(page).toHaveURL(/\/gaming\/art-notebook$/);await expect(page.getByRole('heading',{level:1})).toHaveText('From a character idea to a scene.');
  const context=await browser.newContext({javaScriptEnabled:false});const plain=await context.newPage();await plain.goto('http://127.0.0.1:4173/zh/gaming/art-notebook');await expect(plain.locator('.art-plate')).toHaveCount(3);await expect(plain.getByRole('link',{name:'放大查看：星象讲师',exact:true})).toHaveAttribute('href','/art/astral-lecturer.webp');await expect(plain.getByRole('button',{name:'增大正文字号'})).toBeDisabled();await plain.goto('http://127.0.0.1:4173/zh/explore#content-library');await expect(plain.locator('.directory-grid > article')).toHaveCount(directoryItems.length);await plain.goto('http://127.0.0.1:4173/zh/life/notes/a-grey-sky-and-a-longer-question');await expect(plain.locator('.air-annual table')).toContainText('30.5');await context.close();
});

for(const width of [390,768,1440])test(`Creative, air and directory layouts fit ${width}px with large reading text in both languages and themes`,async({page})=>{
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));await page.setViewportSize({width,height:900});
  for(const prefix of ['', '/zh'])for(const theme of ['light','dark'])for(const route of ['/gaming/art-notebook','/life/notes/a-grey-sky-and-a-longer-question','/explore']){await page.goto(prefix+route);await page.evaluate(theme=>{document.documentElement.dataset.theme=theme;document.documentElement.style.fontSize='125%';},theme);await expect(page.getByRole('heading',{level:1})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}
  expect(errors).toEqual([]);
});
