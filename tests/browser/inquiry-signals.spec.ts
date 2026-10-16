import {expect,test} from './fixtures';
import {contactEmail,inquiryDraft,validContactEndpoint,deliverInquiry} from '../../lib/inquiry';
import {evaluateWorkflow} from '../../lib/workflow-notebook';
import {parseSessions,raceSelection,parsePodium,validRaceSnapshot,weekendCalendar,fetchRaceSnapshot} from '../../lib/race-weekend';
import seed from '../../lib/race-snapshot.json';

test('The inquiry desk validates, previews and prepares mail without uploading or claiming delivery',async({page})=>{
 let uploads=0;await page.route('https://formspree.io/**',route=>{uploads++;return route.abort();});
 await page.goto('/contact');await page.locator('.inquiry-primary').click();expect(await page.locator('input[name="name"]').evaluate(e=>(e as HTMLInputElement).validity.valueMissing)).toBe(true);
 await page.getByLabel('Your name',{exact:true}).fill('Visitor');await page.getByLabel('Reply email',{exact:true}).fill('visitor@example.org');await page.getByLabel('What would you like to discuss?',{exact:true}).fill('I would like to discuss a project.');
 await page.locator('.inquiry-primary').click();await expect(page.locator('.inquiry-feedback')).toContainText('draft is ready');await expect(page.getByLabel('Complete email preview')).toHaveValue(/visitor@example.org/);await expect(page.locator('.inquiry-actions a')).toHaveAttribute('href',/^mailto:ronaldoli3721@gmail\.com\?subject=/);expect(uploads).toBe(0);
 expect(await page.evaluate(()=>Object.keys(localStorage).some(k=>/inquiry|message|draft/.test(k)))).toBe(false);
});
test('Long drafts avoid mailto truncation and denied clipboard access leaves manually selectable text',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('denied'))}}));
 await page.goto('/zh/contact');await page.getByLabel('想聊些什么？',{exact:true}).fill('这是一条较长的咨询内容。'.repeat(220));await expect(page.locator('#inquiry-length')).toBeVisible();await expect(page.locator('.inquiry-actions a')).toHaveAttribute('href','mailto:'+contactEmail);
 await page.getByRole('button',{name:'复制邮件全文',exact:true}).click();await expect(page.locator('.inquiry-feedback')).toContainText('手动复制');expect(await page.getByLabel('邮件全文预览').evaluate(e=>(e as HTMLTextAreaElement).selectionEnd)).toBeGreaterThan(1000);
});
test('Workflow examples produce distinct reproducible routes and never promise approval',async({page})=>{
 await page.goto('/work#workflow-notebook');const result=page.locator('.workflow-result');
 for(const [index,value] of ['review','exception','review','incomplete'].entries()){await page.locator('.workflow-acceptance button').nth(index).click();await expect(result).toHaveAttribute('data-result',value);}
 await page.getByLabel('Demonstration amount (unitless)',{exact:true}).fill('-1');await expect(result).toHaveAttribute('data-result','incomplete');
 await page.getByLabel('Purpose (at least 3 characters)',{exact:true}).fill('Supplies');await page.getByLabel('Demonstration amount (unitless)',{exact:true}).fill('500');await expect(result).toHaveAttribute('data-result','review');
});
test('Race schedule converts time zones and exports UTC start reminders without inferred end times',async({page})=>{
 await page.goto('/zh/formula-1#race-weekend');await page.locator('.race-toolbar select').selectOption('Asia/Singapore');await expect(page.locator('.race-schedule li').last()).toContainText('10月26日');await expect(page.locator('.race-schedule li').last()).toContainText('04:00');
 await expect(page.locator('.race-results ol')).not.toBeVisible();await page.locator('.race-results summary').click();await expect(page.locator('.race-results li').first()).toContainText('维斯塔潘');
 const download=page.waitForEvent('download');await page.locator('.race-calendar').click();const file=await download;expect(file.suggestedFilename()).toBe('ronaldo-race-weekend.ics');
 const content=weekendCalendar(seed.upcoming,seed.checkedAt);expect(content).toContain('DTSTART:20261025T200000Z');expect(content).not.toContain('DTEND');expect(content.match(/BEGIN:VEVENT/g)).toHaveLength(5);
});
const sessions=[{session_key:101,meeting_key:1,session_name:'Race',date_start:'2026-10-11T12:00:00Z',date_end:'2026-10-11T14:00:00Z',country_name:'Singapore',circuit_short_name:'Singapore'}, {session_key:102,meeting_key:2,session_name:'Practice 1',date_start:'2026-10-23T17:30:00Z',date_end:'2026-10-23T18:30:00Z',country_name:'United States',circuit_short_name:'Austin'}, {session_key:103,meeting_key:2,session_name:'Race',date_start:'2026-10-25T20:00:00Z',date_end:'2026-10-25T22:00:00Z',country_name:'United States',circuit_short_name:'Austin'}];
const drivers=seed.recent.drivers.map((d,i)=>({driver_number:i+1,session_key:101,full_name:d.name,name_acronym:d.code,team_name:d.team}));const results=drivers.map((d,i)=>({driver_number:d.driver_number,session_key:101,position:i+1}));
test('OpenF1 refresh is explicit, cached across navigation and leaves no automatic polling',async({page})=>{
 let calls=0;await page.route('https://api.openf1.org/v1/**',route=>{calls++;const path=route.request().url();return route.fulfill({json:path.includes('sessions?')?sessions:path.includes('session_result')?results:drivers});});
 await page.goto('/formula-1#race-weekend');expect(calls).toBe(0);await page.getByRole('button',{name:'Update schedule & post-race results'}).click();await expect(page.locator('.race-status')).toContainText('Data loaded');expect(calls).toBe(3);
 await page.getByRole('button',{name:'Update schedule & post-race results'}).click();await expect(page.locator('.race-status')).toContainText('Data loaded');expect(calls).toBe(3);await page.reload();await page.getByRole('button',{name:'Update schedule & post-race results'}).click();await expect(page.locator('.race-status')).toContainText('Data loaded');expect(calls).toBe(3);
});
test('Rate limits and malformed refresh data keep the original snapshot and respect cooldown',async({page})=>{
 let calls=0;await page.route('https://api.openf1.org/v1/**',route=>{calls++;return route.fulfill({status:429,json:{detail:'rate limit'}});});
 await page.goto('/formula-1#race-weekend');const initial=await page.locator('.race-source time').getAttribute('datetime');await page.locator('.race-toolbar button').click();await expect(page.locator('.race-status')).toContainText('Update unavailable');expect(await page.locator('.race-source time').getAttribute('datetime')).toBe(initial);await page.locator('.race-toolbar button').click();await expect(page.locator('.race-status')).toContainText('Update unavailable');expect(calls).toBe(1);
});
test('Native content, email access and examples remain useful without JavaScript',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();
 await page.goto('http://127.0.0.1:4173/zh/contact');await expect(page.locator('.inquiry-address')).toHaveAttribute('href','mailto:'+contactEmail);await expect(page.locator('.inquiry-desk form')).toHaveAttribute('action','mailto:'+contactEmail);
 await page.goto('http://127.0.0.1:4173/zh/formula-1');await expect(page.locator('.race-schedule li')).toHaveCount(5);await expect(page.locator('.race-toolbar button')).toBeDisabled();await page.locator('.race-results summary').click();await expect(page.locator('.race-results li')).toHaveCount(3);
 await page.goto('http://127.0.0.1:4173/zh/work');await expect(page.locator('.workflow-acceptance li')).toHaveCount(4);await expect(page.locator('.learning-network > ol > li')).toHaveCount(3);await context.close();
});
test('Mail encoding, provider response checks and workflow boundaries reject ambiguous inputs',async()=>{
 const data={name:'Name\r\nBcc: injected@example.org',email:'visitor@example.org',topic:'feedback' as const,message:'Hello\nA second line.'};const draft=inquiryDraft(data,'en');expect(draft.subject).not.toMatch(/[\r\n]/);expect(decodeURIComponent(draft.href)).toContain('A second line.');
 for(const value of ['https://example.com/f/abcdefgh','http://formspree.io/f/abcdefgh','https://formspree.io/f/abcdefgh?x=1','javascript:x'])expect(validContactEndpoint(value)).toBe('');
 await expect(deliverInquiry('https://formspree.io/f/abcdefgh',data,'en',new AbortController().signal,async()=>new Response(JSON.stringify({ok:true}),{status:200}))).resolves.toBeUndefined();
 await expect(deliverInquiry('https://formspree.io/f/abcdefgh',data,'en',new AbortController().signal,async()=>new Response(JSON.stringify({ok:false}),{status:200}))).rejects.toThrow('delivery');
 for(const amount of ['','NaN','-1','0','100001'])expect(evaluateWorkflow({amount,purpose:'Valid',exception:true})).toBe('incomplete');expect(evaluateWorkflow({amount:'501',purpose:'Valid',exception:false})).toBe('exception');
});
test('Race parsers and calendar exports validate identity, timing, cancellation and cache shape',async()=>{
 const parsed=parseSessions(sessions);expect(raceSelection(parsed,Date.parse('2026-10-11T14:10:00Z')).previous).toBeUndefined();expect(raceSelection(parsed,Date.parse('2026-10-16T00:00:00Z')).previous?.session_key).toBe(101);
 expect(parseSessions([...sessions,{...sessions[0],is_cancelled:true}])).toHaveLength(3);expect(()=>parseSessions([...sessions,sessions[0]])).toThrow('duplicate');expect(()=>parsePodium(results,[],101)).toThrow('results');expect(validRaceSnapshot(seed)).toBe(true);for(const x of [null,{}, {source:'OpenF1',checkedAt:seed.checkedAt,upcoming:{},recent:null}])expect(validRaceSnapshot(x)).toBe(false);
 await expect(fetchRaceSnapshot(Date.parse('2026-10-16T00:00:00Z'),new AbortController().signal,async()=>new Response('[]',{status:200}))).rejects.toThrow('sessions');
 const ics=weekendCalendar({...seed.upcoming,circuit:'A, B; C\\D\n示例'.repeat(15)},seed.checkedAt);for(const line of ics.split('\r\n'))expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);expect(ics).toContain('\\,');
});
for(const locale of ['','/zh'])for(const theme of ['light','dark'])test(`Inquiry, workflow and race layouts fit ${locale||'en'} ${theme}`,async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(t=>localStorage.setItem('ronaldo-theme',t),theme);
 for(const width of [360,390,768,1024,1440]){await page.setViewportSize({width,height:900});for(const path of ['/work#workflow-notebook','/formula-1#race-weekend','/contact#inquiry-desk']){await page.goto(locale+path);if(path.includes('formula'))await page.locator('.race-results summary').click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);}}
 expect(errors).toEqual([]);
});
