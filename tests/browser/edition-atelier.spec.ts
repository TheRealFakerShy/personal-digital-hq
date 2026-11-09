import { test, expect } from './fixtures';
import { defaultEdition, editionHash, editionPresets } from '../../lib/edition-atelier';
import { themeStorageKey } from '../../lib/theme';
import { readFileSync, writeFileSync } from 'node:fs';
import ts from 'typescript';

async function open(page: import('@playwright/test').Page, prefix='') {
  await page.goto(prefix+'/life/edition-atelier');const lab=page.getByTestId('edition-lab');
  await expect(lab.getByRole('button',{name:prefix?'导出 PNG':'Export PNG',exact:true})).toBeEnabled();return lab;
}
test('artwork, formats, framing and text controls paint applied state and preserve a pinned reference',async({page})=>{
  const lab=await open(page);
  await lab.getByRole('combobox',{name:'Format',exact:true}).selectOption('landscape');
  await lab.getByRole('combobox',{name:'Layout',exact:true}).selectOption('split');
  await lab.getByRole('combobox',{name:'Image fit',exact:true}).selectOption('cover');
  await lab.getByRole('slider',{name:'Horizontal framing'}).focus();await page.keyboard.press('End');
  await lab.getByRole('textbox',{name:'Title',exact:true}).fill('A small library');
  await expect(lab.getByRole('img',{name:'Edition preview: A small library'})).toHaveCount(0);
  await lab.getByRole('button',{name:'Apply text',exact:true}).click();
  await expect(lab.getByRole('img',{name:'Edition preview: A small library'})).toBeVisible();
  await lab.getByRole('button',{name:'Pin current design',exact:true}).click();
  await lab.getByRole('combobox',{name:'Palette',exact:true}).selectOption('midnight');
  await lab.getByRole('button',{name:'Restore pinned design',exact:true}).click();
  await expect(lab.getByRole('combobox',{name:'Palette',exact:true})).toHaveValue('paper');
  await lab.getByRole('textbox',{name:'Title',exact:true}).fill('');await lab.getByRole('button',{name:'Apply text',exact:true}).click();
  await expect(lab.getByText('Use a title of 1–64 characters and a caption up to 140. Previous applied text retained.')).toBeVisible();
  await expect(lab.getByRole('img',{name:'Edition preview: A small library'}).first()).toBeVisible();
});
test('real PNG files have correct dimensions and guides never appear in the exported image',async({page})=>{
  const lab=await open(page);
  const getPng=async()=>{const pending=page.waitForEvent('download');await lab.getByRole('button',{name:'Export PNG',exact:true}).click();const d=await pending;expect(d.suggestedFilename()).toBe('ljl-edition-portrait-2x.png');const stream=await d.createReadStream(),chunks:Buffer[]=[];for await(const chunk of stream!)chunks.push(Buffer.from(chunk));return Buffer.concat(chunks);};
  const first=await getPng();expect(first.subarray(1,4).toString()).toBe('PNG');expect(first.readUInt32BE(16)).toBe(1800);expect(first.readUInt32BE(20)).toBe(2400);
  writeFileSync(test.info().outputPath('portrait.png'),first);
  await lab.getByRole('checkbox',{name:'Show guides (preview only)'}).check();
  const second=await getPng();expect(second.equals(first)).toBe(true);
  await expect(lab.getByRole('link',{name:'Save the most recently generated PNG manually'})).toBeVisible();
  await lab.getByRole('button',{name:/Astral midnight/}).click();
  const event=page.waitForEvent('download');await lab.getByRole('button',{name:'Export PNG',exact:true}).click();const square=await event;expect(square.suggestedFilename()).toBe('ljl-edition-square-2x.png');await square.saveAs(test.info().outputPath('square.png'));
});
test('design files round trip custom text, reject malformed data and keep layout links free of custom text',async({page})=>{
  const lab=await open(page),text={title:'PRIVATE TITLE',caption:'Caption with <literal markup> & 中文'};
  await lab.getByRole('textbox',{name:'Title',exact:true}).fill(text.title);await lab.getByRole('textbox',{name:'Caption',exact:true}).fill(text.caption);await lab.getByRole('button',{name:'Apply text',exact:true}).click();
  const event=page.waitForEvent('download');await lab.getByRole('button',{name:'Save design JSON',exact:true}).click();const download=await event,stream=await download.createReadStream();let body='';for await(const chunk of stream!)body+=chunk.toString();expect(JSON.parse(body).text).toEqual(text);
  await lab.getByRole('button',{name:/Type and orbit/}).click();
  await lab.getByLabel('Load design JSON').setInputFiles({name:'edition.json',mimeType:'application/json',buffer:Buffer.from(body)});
  await expect(lab.getByRole('textbox',{name:'Title',exact:true})).toHaveValue(text.title);
  await lab.getByLabel('Load design JSON').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{"v":99}')});
  await expect(lab.getByText('Invalid design file or parameters. Current design retained.')).toBeVisible();
  await expect(lab.getByRole('textbox',{name:'Title',exact:true})).toHaveValue(text.title);
  await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('blocked'))}});});
  await lab.getByRole('button',{name:'Share layout',exact:true}).click();
  const link=await lab.getByRole('textbox',{name:'Content to copy'}).inputValue();expect(link).toContain(editionHash(defaultEdition));expect(link).not.toContain('PRIVATE');
});
test('valid links and locale navigation restore layout; malformed links preserve current values',async({page})=>{
  await page.goto('/life/edition-atelier'+editionHash(editionPresets[2]));const lab=page.getByTestId('edition-lab');
  await expect(lab.getByRole('combobox',{name:'Format',exact:true})).toHaveValue('landscape');
  await lab.getByRole('link',{name:'中文 · keep layout settings'}).click();
  await expect(lab.getByRole('combobox',{name:'尺寸',exact:true})).toHaveValue('landscape');
  await page.evaluate(()=>{location.hash='edition=%';});await expect(lab.getByText('分享参数无法读取，已保留当前设计。')).toBeVisible();
  await expect(lab.getByRole('combobox',{name:'尺寸',exact:true})).toHaveValue('landscape');
});
test('each notebook artwork enters the atelier with its own source and a matching default title',async({page})=>{
  await page.goto('/gaming/art-notebook');
  const entrances=page.getByRole('link',{name:'Start an edition with this artwork'});await expect(entrances).toHaveCount(3);
  await entrances.nth(2).click();const lab=page.getByTestId('edition-lab');
  await expect(lab.getByRole('combobox',{name:'Artwork',exact:true})).toHaveValue('manaward-scene');
  await expect(lab.getByRole('combobox',{name:'Format',exact:true})).toHaveValue('landscape');
  await expect(lab.getByRole('textbox',{name:'Title',exact:true})).toHaveValue('Manaward, before the impact');
});
test('the actual renderer fits maximum-length text for every format/layout/palette and both image modes',async({page})=>{
  await open(page);
  const compile=(path:string)=>ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
  const results=await page.evaluate(async({modelCode,renderCode})=>{
    const model={} as typeof import('../../lib/edition-atelier'),render={} as typeof import('../../lib/edition-render');new Function('exports',modelCode)(model);new Function('exports','require',renderCode)(render,()=>model);
    const image=await new Promise<HTMLImageElement>((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src='/art/moonlit-catfish.webp';});
    const failures:string[]=[];let count=0;
    for(const format of model.editionFormats)for(const layout of model.editionLayouts)for(const palette of model.editionPalettes)for(const fit of ['contain','cover'] as const){
      const state={...model.defaultEdition,format,layout,palette,fit,x:100,y:0,zoom:20},canvas=document.createElement('canvas');
      const r=render.drawEdition(canvas,state,{title:'想'.repeat(64),caption:'像'.repeat(140)},image,1,false);count++;
      if(r.textBottom>r.safeBottom+1)failures.push(`${format}/${layout}/${palette}/${fit}:${r.textBottom}>${r.safeBottom}`);
      const pixel=Array.from(canvas.getContext('2d')!.getImageData(0,0,1,1).data);if(pixel[3]!==255)failures.push('unpainted background');
    }
    return {count,failures};
  },{modelCode:compile('lib/edition-atelier.ts'),renderCode:compile('lib/edition-render.ts')});
  expect(results.count).toBe(54);expect(results.failures).toEqual([]);
});
test('PNG and image failures show clear recoverable states without losing the design',async({page})=>{
  const lab=await open(page);await page.evaluate(()=>{HTMLCanvasElement.prototype.toBlob=function(callback){callback(null);};});
  await lab.getByRole('button',{name:'Export PNG',exact:true}).click();await expect(lab.getByText('PNG export failed. Retry or save the design JSON to keep your settings and text.')).toBeVisible();
  await expect(lab.getByRole('button',{name:'Save design JSON',exact:true})).toBeEnabled();
  const context=page.context();await context.route('**/art/manaward-scene.webp',route=>route.abort());
  await lab.getByRole('combobox',{name:'Artwork',exact:true}).selectOption('manaward-scene');
  await expect(lab.getByText('The preview could not be drawn. Your design settings are retained.')).toBeVisible();
  await expect(lab.getByRole('button',{name:'Export PNG',exact:true})).toBeDisabled();
});
for(const [locale,width,theme]of [['en',1440,'light'],['zh',390,'dark']]as const)test(`${locale} ${width}px ${theme} at 125% text has usable controls and no page overflow`,async({page})=>{
  await page.setViewportSize({width,height:1000});await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'});
  await page.addInitScript(({key,value})=>localStorage.setItem(key,value),{key:themeStorageKey,value:theme});
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));const lab=await open(page,locale==='zh'?'/zh':'');
  await page.evaluate(()=>{document.documentElement.style.fontSize='125%';});await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await lab.getByRole('button').first().focus();await page.keyboard.press('Enter');
  await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`edition-${locale}-hero.png`});
  await lab.locator('canvas').first().scrollIntoViewIfNeeded();await page.screenshot({path:`edition-${locale}-desk.png`});expect(errors).toEqual([]);
});
test('no-script reading keeps the original image, text, credit and all six authored sections',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:1000}}),page=await context.newPage();await page.goto('/zh/life/edition-atelier');
  await expect(page.getByRole('heading',{level:1})).toContainText('从一幅画');
  await expect(page.getByTestId('edition-lab').getByRole('img').first()).toBeVisible();
  await expect(page.getByRole('button',{name:'导出 PNG',exact:true})).toBeDisabled();
  for(const id of ['context','lab','reading','briefs','records','sources'])await expect(page.locator(`#edition-${id}-title`)).toBeVisible();
  await context.close();
});
