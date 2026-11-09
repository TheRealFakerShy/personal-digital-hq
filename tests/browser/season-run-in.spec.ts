import { test, expect } from './fixtures';
import { defaultRunIn, runInHash, runInPresets } from '../../lib/season-run-in';
import { themeStorageKey } from '../../lib/theme';

test('scenario controls preserve applied results, enforce unique positions and compare complete references',async({page})=>{
  await page.goto('/formula-1/season-run-in');
  const lab=page.getByTestId('run-in-lab');
  await expect(lab.getByRole('heading',{name:'B ahead on points'})).toBeVisible();
  await lab.getByRole('button',{name:'Pin current scenario',exact:true}).click();
  await lab.getByRole('combobox',{name:'A position 1',exact:true}).selectOption('1');
  await expect(lab.getByRole('combobox',{name:'B position 1',exact:true})).toHaveValue('0');
  await expect(lab.getByText('Change in final gap versus reference:')).toContainText('+32');
  await lab.getByText('Inspect every pinned assumption').click();
  await expect(lab.locator('pre')).toContainText('A 340 / B 320');
  await lab.getByLabel('A starting points').fill('-5');
  await lab.getByRole('button',{name:'Apply points',exact:true}).click();
  await expect(page.locator('#run-in-error')).toContainText('Previous results retained');
  await expect(lab.getByLabel('A starting points')).toHaveAttribute('aria-invalid','true');
  await lab.getByRole('button',{name:'Final-race tie',exact:true}).click();
  await expect(lab.getByRole('heading',{name:'Tied; countback needed'})).toBeVisible();
  await lab.getByRole('button',{name:'Already out of reach',exact:true}).click();
  await expect(lab.getByText('A is already beyond reach on points.')).toBeVisible();
});

test('matrix applies a pair of results and row limits remain usable',async({page})=>{
  await page.goto('/formula-1/season-run-in');const lab=page.getByTestId('run-in-lab');
  await lab.getByRole('button',{name:'A 1, B 2; final gap +8',exact:true}).click();
  await expect(lab.getByRole('combobox',{name:'A position 1',exact:true})).toHaveValue('1');
  await expect(lab.getByRole('combobox',{name:'B position 1',exact:true})).toHaveValue('2');
  for(let i=0;i<4;i++)await lab.getByRole('button',{name:'Add race',exact:true}).click();
  await expect(lab.getByRole('button',{name:'Add race',exact:true})).toBeDisabled();
  for(let i=8;i>1;i--)await lab.getByRole('button',{name:`Remove session ${i}`,exact:true}).click();
  await expect(lab.getByRole('button',{name:'Remove session 1',exact:true})).toBeDisabled();
});

test('valid parameter links, browser history, locale switch and malformed links retain trustworthy state',async({page})=>{
  await page.goto('/formula-1/season-run-in'+runInHash(runInPresets[1]));
  const lab=page.getByTestId('run-in-lab');
  await expect(lab.getByRole('heading',{name:'Tied; countback needed'})).toBeVisible();
  await lab.getByRole('link',{name:'中文 · keep current settings'}).click();
  await expect(page.getByRole('heading',{name:'同分，待判定'})).toBeVisible();
  await page.evaluate(()=>{location.hash='runin=%';});
  await expect(page.getByText('分享参数无法读取，已保留当前方案。')).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading',{name:'同分，待判定'})).toBeVisible();
});

test('actual notes and CSV downloads include applied settings and pinned scenario',async({page})=>{
  await page.goto('/formula-1/season-run-in');const lab=page.getByTestId('run-in-lab');
  await lab.getByRole('button',{name:'Pin current scenario',exact:true}).click();
  for(const [button,name,content] of [['Download notes','season-run-in.md','Pinned reference'],['Download session CSV','season-run-in.csv','397,403,-6,0']]){
    const event=page.waitForEvent('download');await lab.getByRole('button',{name:button,exact:true}).click();const download=await event;
    expect(download.suggestedFilename()).toBe(name);const stream=await download.createReadStream();let body='';for await(const chunk of stream!)body+=chunk.toString();expect(body).toContain(content);
  }
});

test('clipboard and download failures leave copyable content',async({page})=>{
  await page.goto('/formula-1/season-run-in');const lab=page.getByTestId('run-in-lab');
  await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('unavailable'))}});});
  await lab.getByRole('button',{name:'Share current scenario',exact:true}).click();
  await expect(lab.getByRole('textbox',{name:'Content to copy'})).toHaveValue('https://www.ronaldoli.com/formula-1/season-run-in'+runInHash(defaultRunIn));
  await page.evaluate(()=>{URL.createObjectURL=()=>{throw new Error('unavailable');};});
  await lab.getByRole('button',{name:'Download notes',exact:true}).click();
  await expect(lab.getByRole('textbox',{name:'Content to copy'})).toContainText('A 340 / B 320');
});

for(const [locale,width,theme] of [['en',1440,'light'],['zh',390,'dark']] as const)test(`${locale} ${width}px ${theme}: readable at 125%, keyboard accessible and no document overflow`,async({page})=>{
  await page.setViewportSize({width,height:1000});await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'});
  await page.addInitScript(({key,value})=>localStorage.setItem(key,value),{key:themeStorageKey,value:theme});
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`${locale==='zh'?'/zh':''}/formula-1/season-run-in`);
  await page.evaluate(()=>{document.documentElement.style.fontSize='125%';});
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  const lab=page.getByTestId('run-in-lab');await expect(lab.getByRole('button').first()).toBeEnabled();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
  await lab.getByRole('button').first().focus();await page.keyboard.press('Enter');
  expect(errors).toEqual([]);
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.screenshot({path:`run-in-${locale}-${width}.png`,fullPage:true});
  await page.screenshot({path:`run-in-${locale}-hero.png`});
  await lab.scrollIntoViewIfNeeded();
  await page.screenshot({path:`run-in-${locale}-desk.png`});
  await lab.getByLabel(locale==='zh'?'A 起始积分':'A starting points').fill('1000');
  await lab.getByLabel(locale==='zh'?'B 起始积分':'B starting points').fill('0');
  await lab.getByRole('button',{name:locale==='zh'?'应用积分':'Apply points',exact:true}).click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
});

test('default article, scores and source remain readable without JavaScript',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();
  await page.goto('/zh/formula-1/season-run-in');
  await expect(page.getByRole('heading',{level:1})).toContainText('把争冠悬念');
  await expect(page.getByTestId('run-in-lab').getByText('B 403',{exact:true})).toBeVisible();
  await expect(page.getByTestId('run-in-lab').locator('noscript p')).toContainText('完整积分表');
  await expect(page.getByRole('link',{name:'FIA · 2026 F1 规则 Section A / Issue 02'})).toBeVisible();
  await context.close();
});
