import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { AccountError, accountInput, accountRequest, accountUser } from "../../lib/account-api";
import { readAccountSession, writeAccountSession, clearAccountSession } from "../../lib/account-session";
import { signalDaily, signalMove, signalSolution } from "../../lib/signal-game";
import { mediaEmbed, mediaResources } from "../../lib/media-shelf";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { checkRuntime as RuntimeCheck } from "../../deploy/waline/runtime-check.mjs";
const server = "https://community.example.net", user = { objectId:"reader-1", display_name:"读者", email:"reader@example.invalid", token:"fixture-token" };
test('@logic account forms whitelist fields and distinguish registration validation from sign-in',()=>{
 expect(accountInput('register',{email:' reader@example.invalid ',display_name:' Reader ',password:'abcdefghijkl',confirm:'abcdefghijkl',type:'administrator'})).toEqual({email:'reader@example.invalid',display_name:'Reader',password:'abcdefghijkl'});
 expect(accountInput('login',{email:user.email,password:'old'})).toEqual({email:user.email,password:'old'});
 for(const changes of [{password:'short',confirm:'short'},{confirm:'mismatch'},{display_name:' '},{email:['bad']},{password:{evil:true}}]) expect(accountInput('register',{email:user.email,display_name:'Reader',password:'abcdefghijkl',confirm:'abcdefghijkl',...changes})).toBeNull();
 expect(accountInput('login',{email:user.email,password:'old',code:'123456'})).toHaveProperty('code','123456');expect(accountInput('login',{email:user.email,password:'old',code:'x'})).toBeNull();
 expect(accountUser({...user,password:'secret',type:'administrator',avatar:'https://external.invalid'})).toEqual(user);expect(accountUser({...user,objectId:{}})).toBeNull();expect(accountUser({...user,objectId:42})?.objectId).toBe('42');
});
test('@logic account transport sends credentials only to configured HTTPS endpoints and handles failures',async()=>{
 const calls:{url:string;init:RequestInit}[]=[],mock:typeof fetch=async(input,init)=>{calls.push({url:String(input),init:init!});return Response.json({errno:0,data:user});};
 await expect(accountRequest(server,'login',{email:user.email,password:'abcdefghijklm'},'zh',undefined,undefined,mock)).resolves.toEqual(user);
 expect(calls[0].url).toBe(server+'/api/token?lang=zh-CN');expect(calls[0].init).toMatchObject({method:'POST',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer'});expect(calls[0].url).not.toContain(user.email);expect(calls[0].url).not.toContain('abcdefghijklm');
 await accountRequest(server,'register',{email:user.email,password:'abcdefghijkl',confirm:'abcdefghijkl',display_name:'Reader'},'en',undefined,undefined,mock);expect(calls.at(-1)!.url).toContain('/api/user?');
 await accountRequest(server,'reset',{email:user.email},'en',undefined,undefined,mock);expect(calls.at(-1)!.init.method).toBe('PUT');expect(calls.at(-1)!.url).toContain('/api/user/password?');
 await accountRequest(server,'session',{},'en',undefined,user.token,mock);expect(calls.at(-1)!.init).toMatchObject({method:'GET',headers:{Authorization:'Bearer '+user.token}});expect(calls.at(-1)!.init.body).toBeUndefined();
 const before=calls.length;for(const bad of [null,'http://community.example.net','https://evil.test/?next=x',server+'/'])await expect(accountRequest(bad,'login',{email:user.email,password:'a'},'en',undefined,undefined,mock)).rejects.toMatchObject({kind:'unavailable'});expect(calls).toHaveLength(before);
 await expect(accountRequest(server,'session',{},'en',undefined,'token',async()=>Response.json({errno:1},{status:401}))).rejects.toMatchObject({kind:'expired'});
 await expect(accountRequest(server,'login',{email:user.email,password:'a'},'en',undefined,undefined,async()=>new Response('bad'))).rejects.toBeInstanceOf(AccountError);
 await expect(accountRequest(server,'login',{email:user.email,password:'a'},'en',undefined,undefined,async()=>{throw Error('unavailable');})).rejects.toMatchObject({kind:'network'});
});
test('@logic account storage is service-scoped, minimal, removable and fails closed on quota errors',()=>{
 const entries=new Map<string,string>(),storage={getItem:(key:string)=>entries.get(key)??null,setItem:(key:string,value:string)=>{entries.set(key,value);},removeItem:(key:string)=>{entries.delete(key);}};
 expect(writeAccountSession(server,user,storage)).toBe(true);expect(readAccountSession(server,storage)).toEqual(user);expect(readAccountSession('https://other.test',storage)).toBeNull();expect(clearAccountSession(storage)).toBe(true);expect(entries.size).toBe(0);
 const broken={...storage,setItem:(key:string,value:string)=>{if(key==='WALINE_USER')throw Error('quota');entries.set(key,value);}};expect(writeAccountSession(server,user,broken)).toBe(false);expect(entries.size).toBe(0);
 expect(readAccountSession(server,{getItem:()=>{throw Error('blocked');}})).toBeNull();
 const client=readFileSync('node_modules/@waline/client/dist/waline.js','utf8');expect(client).toContain('kn(`WALINE_USER`,{})');
});
test('@logic actual pinned service accepts the production account adapter for registration, login and session checks',async()=>{
 test.setTimeout(90000);
 // Preserve native ESM for the independent service runner; Playwright otherwise rewrites its import.meta entrypoint.
 const loadESM = new Function("url", "return import(url)") as (url: string) => Promise<{ checkRuntime: typeof RuntimeCheck }>;
 const { checkRuntime } = await loadESM(pathToFileURL(resolve("deploy/waline/runtime-check.mjs")).href);
 const passed=await checkRuntime('../waline41-initial.sqlite',async({base,password})=>{
  const transport:typeof fetch=(url,init)=>{const parsed=new URL(String(url));expect(parsed.origin).toBe(server);return fetch(base+parsed.pathname+parsed.search,{...init,headers:{...init?.headers,Origin:base}});};
  const result=await accountRequest(server,'register',{display_name:'Adapter reader',email:'adapter@example.invalid',password,confirm:password},'en',undefined,undefined,transport);expect(result).toMatchObject({verify:false});
  const login=accountUser(await accountRequest(server,'login',{email:'adapter@example.invalid',password},'zh',undefined,undefined,transport));expect(login).not.toBeNull();expect(login?.display_name).toBe('Adapter reader');
  const restored=accountUser(await accountRequest(server,'session',{},'en',undefined,login!.token,transport),login!.token);expect(restored?.objectId).toBe(login!.objectId);expect(restored?.display_name).toBe(login!.display_name);expect(restored?.token===login!.token).toBe(true);
  await expect(accountRequest(server,'login',{email:'adapter@example.invalid',password:'incorrect'},'en',undefined,undefined,transport)).rejects.toMatchObject({kind:'rejected'});
  await expect(accountRequest(server,'reset',{email:'adapter@example.invalid'},'en',undefined,undefined,transport)).rejects.toBeInstanceOf(AccountError);
 });expect(passed).toHaveLength(13);
});
// Independent breadth-first search over board states gives shortest distances from the solved board.
function distances(){const result=new Map<number,number>([[0,0]]),queue=[0];for(let index=0;index<queue.length;index++){const board=queue[index];for(let i=0;i<16;i++){const next=signalMove(board,i);if(!result.has(next)){result.set(next,result.get(board)!+1);queue.push(next);}}}return result;}
test('@logic daily signal puzzles are reproducible, solvable and hints agree with independent shortest paths',()=>{
 const oracle=distances();expect(oracle.size).toBe(4096);let checked=0;
 for(let day=1;day<=28;day++){const date=`2026-10-${String(day).padStart(2,'0')}`,board=signalDaily(date);expect(signalDaily(date)).toBe(board);expect(board).not.toBe(0);const solution=signalSolution(board)!;expect(solution.length).toBe(oracle.get(board));expect(solution.reduce((state,cell)=>signalMove(state,cell),board)).toBe(0);checked++;}expect(checked).toBe(28);
 const sample=signalDaily('2026-10-22');for(let i=0;i<16;i++)expect(signalMove(signalMove(sample,i),i)).toBe(sample);expect(signalMove(signalMove(sample,1),5)).toBe(signalMove(signalMove(sample,5),1));expect(signalSolution(0)).toEqual([]);expect(signalSolution(-1)).toBeNull();expect(()=>signalDaily('2026-02-30')).toThrow();expect(()=>signalMove(sample,16)).toThrow();
});
test('@logic curated players use bounded provider IDs with autoplay off and preserve source attribution',()=>{
 const items=Object.values(mediaResources).flat();expect(items).toHaveLength(12);expect(new Set(items.map(i=>i.id)).size).toBe(12);
 for(const item of items){expect(new URL(item.href).protocol).toBe('https:');expect(item.en.body.length).toBeGreaterThan(100);expect(item.zh.body.length).toBeGreaterThan(40);const embed=mediaEmbed(item);if(item.video){expect(embed).not.toBeNull();expect(new URL(embed!).searchParams.get('autoplay')).toBe('0');expect(['www.youtube-nocookie.com','player.bilibili.com']).toContain(new URL(embed!).hostname);}else expect(embed).toBeNull();}
 expect(mediaEmbed({...items[0],video:{provider:'youtube',id:'../../evil'}})).toBeNull();
});

// UI regression scenarios; run only through the supported preview/browser workflow.
test('Account sections reveal deep links and keep storage tools off the initial panel',async({page})=>{
 await page.goto('/zh/account');await expect(page.getByRole('tab',{name:/账户/})).toHaveAttribute('aria-selected','true');await expect(page.locator('#account-panel-backup')).toBeHidden();
 await page.getByRole('tab',{name:/阅读与草稿/}).click();await expect(page.locator('#account-panel-reading')).toBeVisible();await expect(page.locator('#account-panel-access')).toBeHidden();
 await page.goto('/zh/account#workspace-backup');await expect(page.locator('#account-panel-backup')).toBeVisible();
});
