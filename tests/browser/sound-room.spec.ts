import { test, expect } from './fixtures';
import { cloneSound, defaultSound, soundHash, soundPlan, soundPresets } from '../../lib/sound-room';
import { themeStorageKey } from '../../lib/theme';
import { writeFileSync } from 'node:fs';
import type { Page } from '@playwright/test';

async function open(page:Page,prefix='') { await page.goto(prefix+'/life/sound-room');const lab=page.getByTestId('sound-lab');await expect(lab.getByRole('button',{name:prefix?'播放四段和弦 ▶':'Play progression ▶',exact:true})).toBeEnabled();return lab; }
async function trackContexts(page:Page) { await page.addInitScript(()=>{const root=window as unknown as {soundContexts:AudioContext[]};root.soundContexts=[];const Original=window.AudioContext;window.AudioContext=class extends Original {constructor(options?:AudioContextOptions){super(options);root.soundContexts.push(this);}};}); }

test('the page starts silent, a user gesture starts sound and stop/edit cancel the current run',async({page})=>{
  await trackContexts(page);const lab=await open(page);
  expect(await page.evaluate(()=>(window as unknown as {soundContexts:AudioContext[]}).soundContexts.length)).toBe(0);
  await lab.getByRole('button',{name:'Play progression ▶',exact:true}).click();await expect(lab.getByRole('button',{name:'Stop ■',exact:true})).toBeEnabled();
  await expect.poll(()=>page.evaluate(()=>(window as unknown as {soundContexts:AudioContext[]}).soundContexts[0]?.state)).toBe('running');
  await lab.getByRole('button',{name:'Stop ■',exact:true}).click();await expect(lab.getByRole('button',{name:'Stop ■',exact:true})).toBeDisabled();
  await lab.getByRole('button',{name:'Play progression ▶',exact:true}).click();await lab.getByRole('combobox',{name:'Tonic',exact:true}).selectOption('2');
  await expect(lab.getByRole('button',{name:'Stop ■',exact:true})).toBeDisabled();
  expect(await page.evaluate(()=>(window as unknown as {soundContexts:AudioContext[]}).soundContexts.length)).toBe(1);
});
test('inversion, modes, note audition and pinned restore preserve exact visible scores',async({page})=>{
  const lab=await open(page);await lab.getByRole('button',{name:'Pin current settings',exact:true}).click();
  await lab.getByRole('combobox',{name:'Inversion',exact:true}).selectOption('1');await expect(lab.locator('tbody tr').first()).toContainText('E3 · G3 · C4');
  await lab.getByRole('combobox',{name:'Mode',exact:true}).selectOption('minor');await expect(lab.locator('tbody tr').first()).toContainText('D♯/E♭3');
  await lab.getByRole('button',{name:'Restore reference',exact:true}).click();await expect(lab.getByRole('combobox',{name:'Inversion',exact:true})).toHaveValue('0');await expect(lab.getByRole('combobox',{name:'Mode',exact:true})).toHaveValue('major');
  await lab.getByRole('button',{name:'Audition C3',exact:true}).click();await expect(lab.getByRole('button',{name:'Stop ■',exact:true})).toBeEnabled();
  await expect(lab.getByRole('button',{name:'Stop ■',exact:true})).toBeDisabled({timeout:3000});
});
test('backgrounding and route departure stop playback and close the live context',async({page})=>{
  await trackContexts(page);const lab=await open(page);await lab.getByRole('button',{name:'Play progression ▶',exact:true}).click();
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});
  await expect(lab.getByRole('button',{name:'Stop ■',exact:true})).toBeDisabled();await expect(lab.getByText('The page moved to the background; playback stopped.')).toBeVisible();
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});});
  await lab.getByRole('button',{name:'Play progression ▶',exact:true}).click();await page.getByRole('link',{name:'About',exact:true}).first().click();
  await expect.poll(()=>page.evaluate(()=>{const contexts=(window as Window & {soundContexts?:AudioContext[]}).soundContexts;return !contexts?.length||contexts.every(c=>c.state==='closed');})).toBe(true);
});
test('the default progression finishes automatically without accumulating live contexts',async({page})=>{
  await trackContexts(page);const lab=await open(page);
  await lab.getByRole('button',{name:'Play progression ▶',exact:true}).click();
  await expect(lab.getByText('Playback finished.',{exact:true})).toBeVisible({timeout:9000});
  await expect(lab.getByRole('button',{name:'Stop ■',exact:true})).toBeDisabled();
  expect(await page.evaluate(()=>(window as unknown as {soundContexts:AudioContext[]}).soundContexts.length)).toBe(1);
});
test('actual WAV downloads decode to the planned duration and contain bounded nonzero audio',async({page})=>{
  await trackContexts(page);const lab=await open(page),event=page.waitForEvent('download');await lab.getByRole('button',{name:'Export WAV',exact:true}).click();const download=await event;
  expect(download.suggestedFilename()).toBe('ljl-sound-room.wav');const stream=await download.createReadStream(),chunks:Buffer[]=[];for await(const chunk of stream!)chunks.push(Buffer.from(chunk));const bytes=Buffer.concat(chunks);writeFileSync(test.info().outputPath('sound-room.wav'),bytes);
  expect(bytes.subarray(0,4).toString()).toBe('RIFF');expect(bytes.subarray(8,12).toString()).toBe('WAVE');expect(bytes.readUInt16LE(22)).toBe(1);expect(bytes.readUInt32LE(24)).toBe(44100);expect(bytes.readUInt16LE(34)).toBe(16);expect(bytes.readUInt32LE(40)).toBe(bytes.length-44);
  let peak=0,energy=0;for(let i=44;i<bytes.length;i+=2){const sample=bytes.readInt16LE(i)/32768;peak=Math.max(peak,Math.abs(sample));energy+=sample*sample;}expect(peak).toBeGreaterThan(.02);expect(peak).toBeLessThan(.13);expect(energy).toBeGreaterThan(1);
  const decoded=await page.evaluate(async(list)=>{const c=new OfflineAudioContext(1,1,44100),buffer=await c.decodeAudioData(new Uint8Array(list).buffer);return {duration:buffer.duration,channels:buffer.numberOfChannels};},Array.from(bytes));
  expect(decoded.channels).toBe(1);expect(Math.abs(decoded.duration-soundPlan(defaultSound).duration)).toBeLessThan(1/44100);
  expect(await page.evaluate(()=>(window as unknown as {soundContexts:AudioContext[]}).soundContexts.length)).toBe(0);
});
test('zero level exports genuine silence',async({page})=>{
  await page.goto('/life/sound-room'+soundHash({...cloneSound(defaultSound),volume:0}));const lab=page.getByTestId('sound-lab');await expect(lab.getByRole('slider',{name:'Level',exact:true})).toHaveValue('0');
  const event=page.waitForEvent('download');await lab.getByRole('button',{name:'Export WAV',exact:true}).click();const stream=await(await event).createReadStream(),chunks:Buffer[]=[];for await(const chunk of stream!)chunks.push(Buffer.from(chunk));expect(Buffer.concat(chunks).subarray(44).some(v=>v!==0)).toBe(false);
});
test('JSON and score exports preserve all inputs, reload correctly and reject invalid imports',async({page})=>{
  const lab=await open(page);await lab.getByRole('combobox',{name:'Playing style',exact:true}).selectOption('arpeggio');
  const event=page.waitForEvent('download');await lab.getByRole('button',{name:'Save settings JSON',exact:true}).click();const stream=await(await event).createReadStream();let body='';for await(const chunk of stream!)body+=chunk.toString();expect(JSON.parse(body).settings.style).toBe('arpeggio');
  await lab.getByRole('combobox',{name:'Playing style',exact:true}).selectOption('together');await lab.getByLabel('Load settings JSON').setInputFiles({name:'sound.json',mimeType:'application/json',buffer:Buffer.from(body)});await expect(lab.getByRole('combobox',{name:'Playing style',exact:true})).toHaveValue('arpeggio');
  await lab.getByLabel('Load settings JSON').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"v":99}')});await expect(lab.getByText('Invalid settings file. Current settings retained.')).toBeVisible();
  const notes=page.waitForEvent('download');await lab.getByRole('button',{name:'Download score notes',exact:true}).click();const noteStream=await(await notes).createReadStream();let text='';for await(const chunk of noteStream!)text+=chunk.toString();expect(text).toContain('130.81 Hz');expect(text).toContain('arpeggio');
});
test('shared settings survive language navigation and malformed hashes keep the current score',async({page})=>{
  await page.goto('/life/sound-room'+soundHash(soundPresets[1]));const lab=page.getByTestId('sound-lab');await expect(lab.getByRole('combobox',{name:'Tonic',exact:true})).toHaveValue('9');
  await lab.getByRole('link',{name:'中文 · keep sound settings'}).click();await expect(lab.getByRole('combobox',{name:'主音',exact:true})).toHaveValue('9');
  await page.evaluate(()=>{location.hash='sound=%';});await expect(lab.getByText('分享参数无法读取，已保留当前设置。')).toBeVisible();await expect(lab.getByRole('combobox',{name:'主音',exact:true})).toHaveValue('9');
});
test('unsupported audio and clipboard failures expose useful alternatives',async({page})=>{
  await page.addInitScript(()=>{Object.defineProperty(window,'AudioContext',{configurable:true,value:undefined});Object.defineProperty(window,'OfflineAudioContext',{configurable:true,value:undefined});Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('blocked'))}});});
  const lab=await open(page);await lab.getByRole('button',{name:'Play progression ▶',exact:true}).click();await expect(lab.getByText('Audio could not start. Retry or save the settings for a browser with Web Audio support.')).toBeVisible();
  await lab.getByRole('button',{name:'Export WAV',exact:true}).click();await expect(lab.getByText('Audio export failed. Retry or save the settings JSON to keep your composition.')).toBeVisible();
  await lab.getByRole('button',{name:'Share sound settings',exact:true}).click();await expect(lab.getByRole('textbox',{name:'Content to copy'})).toHaveValue('https://www.ronaldoli.com/life/sound-room'+soundHash(defaultSound));
});
for(const [locale,width,theme]of [['en',1440,'light'],['zh',390,'dark']]as const)test(`${locale} ${width}px ${theme} at 125% text remains usable and within the viewport`,async({page})=>{
  await page.setViewportSize({width,height:1000});await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'});await page.addInitScript(({key,value})=>localStorage.setItem(key,value),{key:themeStorageKey,value:theme});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));const lab=await open(page,locale==='zh'?'/zh':'');await page.evaluate(()=>{document.documentElement.style.fontSize='125%';});
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  const slider=lab.getByRole('slider',{name:locale==='zh'?'速度':'Tempo',exact:true});await slider.focus();await page.keyboard.press('ArrowRight');await expect(slider).toHaveValue('97');
  await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`sound-${locale}-hero.png`});await lab.locator('table').scrollIntoViewIfNeeded();await page.screenshot({path:`sound-${locale}-desk.png`});expect(errors).toEqual([]);
});
test('no-script reading retains settings, four chords, note table and source context',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:1000}}),page=await context.newPage();await page.goto('/zh/life/sound-room');await expect(page.getByRole('heading',{level:1})).toContainText('四个和弦');const lab=page.getByTestId('sound-lab');await expect(lab.getByRole('button',{name:'播放四段和弦 ▶',exact:true})).toBeDisabled();await expect(lab.locator('tbody tr')).toHaveCount(4);await expect(lab.locator('tbody tr').first()).toContainText('C3 · E3 · G3');await expect(page.getByRole('link',{name:'W3C · Web Audio API'})).toBeVisible();await context.close();
});
