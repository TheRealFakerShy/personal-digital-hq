import {test as base,expect} from './fixtures';
import type {BrowserContext,Page} from '@playwright/test';
import {ApexRoomService,apexAgentHandler,type RoomSnapshot} from '../../server/apex-room-service';
import {apexRoomSessionKey} from '../../lib/apex-room-client';
import {apexAi} from '../../lib/apex-circuit';
import {readApexReplay,apexVaultKey} from "../../lib/apex-replay";
import {themeStorageKey} from '../../lib/theme';

class Rooms {
  offset=0;
  service=new ApexRoomService(()=>Date.now()+this.offset);
  latest=new Map<string,RoomSnapshot>();
  requests=0;
  fail=false;
  async attach(context:BrowserContext){await context.route('**/apex-room',async route=>{
    this.requests++;
    if(this.fail)return route.fulfill({status:503,contentType:'application/json',body:'{"error":"unavailable"}'});
    const request=route.request(),response=apexAgentHandler(this.service,{conversation_id:request.headers()['makers-conversation-id'],request:{method:request.method(),body:request.postData()}}),text=await response.text();
    if(response.ok){const snapshot=JSON.parse(text) as RoomSnapshot;this.latest.set(snapshot.code,snapshot);}
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:text});
  });}
  advance(ms:number){this.offset+=ms;}
}
const test=base.extend<{rooms:Rooms}>({rooms:async({},runFixture)=>runFixture(new Rooms())});
async function open(page:Page,rooms:Rooms,prefix=''){await rooms.attach(page.context());await page.goto(prefix+'/formula-1/apex-circuit');const game=page.getByTestId('apex-online');await expect(game.getByText(prefix?'正在加载…':'Loading…',{exact:true})).toHaveCount(0);return game;}
async function create(page:Page,rooms:Rooms,name='Host'){const game=await open(page,rooms);await game.getByLabel('Driver name',{exact:true}).fill(name);await game.getByRole('button',{name:'Create room',exact:true}).click();await expect(game.getByTestId('apex-room-code')).toBeVisible();return {game,code:await game.getByTestId('apex-room-code').innerText()};}
async function join(page:Page,rooms:Rooms,code:string,name='Guest'){const game=await open(page,rooms);await game.getByLabel('Driver name',{exact:true}).fill(name);await game.getByLabel('Room code',{exact:true}).fill(code);await game.getByRole('button',{name:'Join race',exact:true}).click();await expect(game.getByTestId('apex-room-code')).toHaveText(code);return game;}

test('two independent devices join, ready and race with separate keyboard inputs',async({browser,rooms})=>{
  const a=await browser.newContext(),b=await browser.newContext(),host=await a.newPage(),guest=await b.newPage();try{
    const {game:h,code}=await create(host,rooms),g=await join(guest,rooms,code);await expect(h.getByRole('list',{name:'Room drivers'}).locator('li')).toHaveCount(2);await expect(h.getByRole('button',{name:'Start together',exact:true})).toBeDisabled();await h.getByRole('button',{name:'Ready up',exact:true}).click();await g.getByRole('button',{name:'Ready up',exact:true}).click();await expect(h.getByRole('button',{name:'Start together',exact:true})).toBeEnabled();await h.getByRole('button',{name:'Start together',exact:true}).click();await expect(g.getByTestId('online-clock')).toBeVisible();
    for(let n=0;n<3;n++){rooms.advance(1300);await expect.poll(()=>rooms.latest.get(code)?.race?.time||-3).toBeGreaterThan(-3+n*1.1);}
    await expect(g.getByTestId('online-state')).toHaveCount(0);await g.getByRole('group',{name:'Online racing controls',exact:true}).focus();await guest.keyboard.down('ArrowUp');await expect.poll(async()=>Number((await g.getByTestId('online-speed').innerText()).replace(/\D/g,''))).toBeGreaterThan(20);await guest.keyboard.up('ArrowUp');const race=rooms.latest.get(code)!.race!;expect(race.cars[1].speed).toBeGreaterThan(race.cars[0].speed);expect(race.setup.humans).toBe(2);expect(race.cars[1].name).toBe('Guest');await expect(h.getByRole('region',{name:'Online race standings'}).locator('tbody tr')).toHaveCount(6);
  }finally{await a.close();await b.close();}
});
test('six independent browser contexts fill the room and a seventh cannot join',async({browser,rooms})=>{
  test.setTimeout(60000);const contexts:BrowserContext[]=[];try{for(let i=0;i<7;i++)contexts.push(await browser.newContext());const pages=await Promise.all(contexts.map(c=>c.newPage()));const {game:h,code}=await create(pages[0],rooms);for(let i=1;i<6;i++)await join(pages[i],rooms,code,`Driver ${i+1}`);await expect(h.getByRole('list',{name:'Room drivers'}).locator('li')).toHaveCount(6);const seventh=await open(pages[6],rooms);await seventh.getByLabel('Driver name',{exact:true}).fill('Seven');await seventh.getByLabel('Room code',{exact:true}).fill(code);await seventh.getByRole('button',{name:'Join race',exact:true}).click();await expect(seventh.getByText('This room is full.',{exact:true})).toBeVisible();expect(rooms.latest.get(code)!.players).toHaveLength(6);
  }finally{await Promise.all(contexts.map(c=>c.close()));}
});
test('settings reset readiness, member controls stay read-only and host leaving transfers ownership',async({browser,rooms})=>{
  const a=await browser.newContext(),b=await browser.newContext(),host=await a.newPage(),guest=await b.newPage();try{const {game:h,code}=await create(host,rooms),g=await join(guest,rooms,code);await expect(g.getByLabel('Race circuit',{exact:true})).toBeDisabled();await h.getByRole('button',{name:'Ready up',exact:true}).click();await g.getByRole('button',{name:'Ready up',exact:true}).click();await h.getByLabel('Race circuit',{exact:true}).selectOption('ridge');await expect(g.getByLabel('Race circuit',{exact:true})).toHaveValue('ridge');await expect(g.getByRole('button',{name:'Ready up',exact:true})).toBeVisible();await h.getByRole('button',{name:'Leave room',exact:true}).click();await expect(g.getByLabel('Race circuit',{exact:true})).toBeEnabled();await expect(g.getByRole('list',{name:'Room drivers'}).locator('li')).toHaveCount(1);}finally{await a.close();await b.close();}
});
test('reloading a device restores its seat and sequence without a duplicate driver',async({page,rooms})=>{const {game,code}=await create(page,rooms);const before=rooms.latest.get(code)!.you;await page.reload();await expect(game.getByTestId('apex-room-code')).toHaveText(code);await expect(game.getByRole('list',{name:'Room drivers'}).locator('li')).toHaveCount(1);expect(rooms.latest.get(code)!.you).toBe(before);});
test('network errors recover the same room and expiry returns a clear join screen',async({page,rooms})=>{const {game,code}=await create(page,rooms);const before=rooms.latest.get(code)!.you;rooms.fail=true;await expect(game.getByText(/Reconnecting…/)).toBeVisible();rooms.fail=false;await expect(game.getByText(/Connected ·/)).toBeVisible({timeout:10000});expect(rooms.latest.get(code)!.you).toBe(before);rooms.advance(241000);await expect(game.getByText('This room has ended. Create another race.',{exact:true})).toBeVisible();await expect(game.getByRole('button',{name:'Create room',exact:true})).toBeVisible();});
test('a shared finish and rematch are visible to both independent devices',async({browser,rooms})=>{
  test.setTimeout(45000);const a=await browser.newContext(),b=await browser.newContext(),host=await a.newPage(),guest=await b.newPage();try{const {game:h,code}=await create(host,rooms),g=await join(guest,rooms,code);await h.getByRole('button',{name:'Ready up',exact:true}).click();await g.getByRole('button',{name:'Ready up',exact:true}).click();await h.getByRole('button',{name:'Start together',exact:true}).click();await expect(g.getByTestId('online-clock')).toBeVisible();const tokens=await Promise.all([host,guest].map(p=>p.evaluate(key=>JSON.parse(sessionStorage.getItem(key)!).token,apexRoomSessionKey)));let snapshot=rooms.latest.get(code)!;let sequence=100000;
    // Drive every human through the same production command path and physics.
    // Only the clock is accelerated; no race positions or finish values are injected.
    for(let n=0;n<2500&&snapshot.race!.phase!=='finished';n++){rooms.advance(125);for(let i=0;i<2;i++){snapshot=rooms.service.execute({v:2,action:'sync',code,token:tokens[i],sequence:sequence++,input:apexAi(snapshot.race!,snapshot.race!.cars[i])});}}
    expect(snapshot.race!.cars.every(c=>c.finish!==null)).toBe(true);await expect(h.getByTestId('online-state')).toHaveText('CHEQUERED FLAG');await expect(g.getByTestId('online-state')).toHaveText('CHEQUERED FLAG');await h.getByRole('button',{name:'Save race replay',exact:true}).click();await expect(h.getByRole('link',{name:'Open Race Vault',exact:false})).toHaveAttribute('href','/formula-1/race-vault');expect(await host.evaluate(key=>JSON.parse(localStorage.getItem(key)!).items[0].tape.source,apexVaultKey)).toBe('room');const fileEvent=guest.waitForEvent('download');await g.getByRole('button',{name:'Export replay',exact:true}).click();const file=await fileEvent,stream=await file.createReadStream();let raw='';for await(const chunk of stream!)raw+=chunk.toString();const recorded=readApexReplay(raw)!;expect(recorded.source).toBe('room');expect(recorded.ending.cars.every(c=>c.finish!==null)).toBe(true);expect(raw).not.toContain(tokens[0]);await h.getByRole('button',{name:'Race again',exact:true}).click();await expect(g.getByRole('button',{name:'Ready up',exact:true})).toBeVisible();await expect(g.getByRole('list',{name:'Room drivers'}).locator('li')).toHaveCount(2);await host.goto('/formula-1/race-vault');await expect(host.getByTestId('race-vault-lab').getByLabel('Observed driver',{exact:true}).locator('option').first()).toHaveText('Host');
  }finally{await a.close();await b.close();}
});
for(const [prefix,width,theme] of [['',1440,'light'],['/zh',390,'dark'],['/zh',320,'light']] as const)test(`online room ${prefix||'en'} ${width}px ${theme} enlarged text`,async({page,rooms})=>{await page.setViewportSize({width,height:1000});await page.addInitScript(({key,theme})=>localStorage.setItem(key,theme),{key:themeStorageKey,theme});const online=await open(page,rooms,prefix);await page.addStyleTag({content:'html {font-size:125% !important}'});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.screenshot({path:`online-${width}-hero.png`});await online.scrollIntoViewIfNeeded();await page.screenshot({path:`online-${width}-entry.png`});});
