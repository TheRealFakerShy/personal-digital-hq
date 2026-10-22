import { test, expect } from "@playwright/test";
import { fieldReadingTrails } from "../../lib/field-reading-trails";
import { activeFieldTrail, fieldTrailGuides, fieldTrailHref, trailWorkbook } from "../../lib/field-trail-guide";
import { activeChapterIndex, pillarChapters } from "../../lib/pillar-chapters";
import { parseTrailNotes, changeTrailNote, clearTrailNotes, trailWorkbookKey } from "../../lib/trail-workbook-store";
import { readingItem } from "../../lib/reading-catalogue";
import { navigationEntries } from "../../lib/quick-navigation";

test('@logic guided routes resolve all twenty-four stops in both languages and reject ambiguous route state',()=>{
 expect(Object.keys(fieldTrailGuides).sort()).toEqual(fieldReadingTrails.map(t=>t.id).sort());
 for(const trail of fieldReadingTrails){expect(trail.stops).toHaveLength(3);expect(fieldTrailGuides[trail.id].stops).toHaveLength(3);
 for(const locale of ['en','zh'] as const){for(let i=0;i<3;i++){const href=fieldTrailHref(trail.id,i,locale)!,url=new URL(href,'https://www.ronaldoli.com');expect(activeFieldTrail(url.search,url.pathname,locale)).toMatchObject({index:i,trail:{id:trail.id}});expect(url.hash).toBe(new URL(readingItem(trail.stops[i].id)!.path,'https://www.ronaldoli.com').hash);expect(fieldTrailGuides[trail.id].stops[i][locale]).toHaveLength(3);expect(fieldTrailGuides[trail.id].stops[i][locale].every(s=>s.trim().length>0)).toBe(true);expect(activeFieldTrail(url.search,'/contact',locale)).toBeNull();}
 expect(navigationEntries(locale).some(e=>e.id===`field-trail-${trail.id}`)).toBe(true);}
 }
 for(const search of ['fieldtrail=city&step=0','fieldtrail=city&step=4','fieldtrail=city&step=01','fieldtrail=city&step=1&step=1','fieldtrail=city&fieldtrail=city&step=1','fieldtrail=constructor&step=1','fieldtrail=city&step=1e0','fieldtrail=city&step=1'+'x'.repeat(600)])expect(activeFieldTrail(search,'/life/notes/singapore-on-foot','en')).toBeNull();
 expect(fieldTrailHref('constructor',0,'en')).toBeNull();expect(fieldTrailHref('city',1.5,'en')).toBeNull();expect(fieldTrailHref('city',-1,'en')).toBeNull();expect(activeFieldTrail('fieldtrail=city&step=1','/zh/life/notes/singapore-on-foot','en')).toBeNull();
});
test('@logic route workbook includes every prompt, isolates links from notes and escapes untrusted writing',()=>{
 const notes={stops:['<script>alert("x")</script>','中文 & English','line one\nline two'],reflection:'<img src=x onerror=alert(1)> & "notes"'};
 for(const trail of fieldReadingTrails)for(const edition of ['en','zh','parallel'] as const){const html=trailWorkbook(trail.id,edition,notes,'2026-10-22T00:00:00.000Z');expect(html.startsWith('<!doctype html>')).toBe(true);expect(html).not.toMatch(/<script|<iframe|<img|<form|<input|<textarea/i);expect(html).toContain("default-src 'none'");expect(html).toContain('&lt;script&gt;');expect(html).toContain('&lt;img');expect(html).toContain('中文 &amp; English');expect(html).toContain('line one\nline two');expect(html).toContain('2026-10-22T00:00:00.000Z');
 expect((html.match(/<article>/g)||[]).length).toBe(edition==='parallel'?8:4);
 for(const [,href]of html.matchAll(/href="([^"]+)"/g)){expect(href).not.toContain('alert');expect(href.startsWith('https://www.ronaldoli.com/')).toBe(true);}
 }
 expect(()=>trailWorkbook('city','en',{stops:['','',''],reflection:''},'bad')).toThrow();expect(()=>trailWorkbook('missing','en',notes,'2026-10-22T00:00:00.000Z')).toThrow();expect(()=>trailWorkbook('city','en',{...notes,stops:['x'.repeat(2001),'','']},'2026-10-22T00:00:00.000Z')).toThrow();expect(()=>trailWorkbook('city','en',{...notes,reflection:'x'.repeat(3001)},'2026-10-22T00:00:00.000Z')).toThrow();
});
test('@logic session workbooks accept only bounded known route notes and chapter selection follows document order',()=>{
 const value={city:{stops:['中文','English',''],reflection:'A reflection'}};expect(parseTrailNotes(JSON.stringify(value))).toEqual(value);
 for(const raw of ['null','[]','bad','{"__proto__":{}}','{"constructor":{}}',JSON.stringify({city:{stops:['',''],reflection:''}}),JSON.stringify({city:{stops:[{},'',''],reflection:''}}),JSON.stringify({city:{stops:['','',''],reflection:'',token:'secret'}}),JSON.stringify({city:{stops:['x'.repeat(2001),'',''],reflection:''}}),JSON.stringify({city:{stops:['','',''],reflection:'x'.repeat(3001)}}),'x'.repeat(500001)])expect(parseTrailNotes(raw)).toBeNull();
 for(const topic of ['work','formula-1','gaming','life'] as const){const en=pillarChapters(topic,'en'),zh=pillarChapters(topic,'zh');expect(en.map(s=>s.id)).toEqual(zh.map(s=>s.id));expect(new Set(en.map(s=>s.id)).size).toBe(en.length);expect(en.length).toBeGreaterThan(7);}
 expect(activeChapterIndex([300,900,1500],120)).toBe(0);expect(activeChapterIndex([-900,100,800],120)).toBe(1);expect(activeChapterIndex([-900,-600,-100],120)).toBe(2);expect(activeChapterIndex([-900,Infinity,100],120)).toBe(2);
});
test('@logic temporary workbook writes stay bounded, preserve other routes and survive unavailable session storage',()=>{
 const values=new Map<string,string>();let blocked=false,notifications=0;
 const storage=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage'),win=Object.getOwnPropertyDescriptor(globalThis,'window');
 Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>{if(blocked)throw Error('blocked');values.set(key,value);}}});
 Object.defineProperty(globalThis,'window',{configurable:true,value:{dispatchEvent:()=>{notifications++;return true;}}});
 try{
  expect(changeTrailNote('city',0,'a'.repeat(2100))).toBe(true);expect(parseTrailNotes(values.get(trailWorkbookKey)!)?.city.stops[0]).toHaveLength(2000);
  expect(changeTrailNote('practice',3,'reflection')).toBe(true);clearTrailNotes('city');expect(parseTrailNotes(values.get(trailWorkbookKey)!)).toEqual({practice:{stops:['','',''],reflection:'reflection'}});
  const before=notifications;expect(changeTrailNote('constructor',0,'bad')).toBe(false);expect(changeTrailNote('city',9,'bad')).toBe(false);expect(notifications).toBe(before);
  blocked=true;expect(changeTrailNote('city',1,'memory only')).toBe(false);expect(changeTrailNote('timing',2,'another note')).toBe(false);
  blocked=false;changeTrailNote('city',3,'retain memory');const restored=parseTrailNotes(values.get(trailWorkbookKey)!);expect(restored?.city.stops[1]).toBe('memory only');expect(restored?.timing.stops[2]).toBe('another note');expect(restored?.practice.reflection).toBe('reflection');
  clearTrailNotes('practice');clearTrailNotes('timing');clearTrailNotes('city');
 }finally{if(storage)Object.defineProperty(globalThis,'sessionStorage',storage);else Reflect.deleteProperty(globalThis,'sessionStorage');if(win)Object.defineProperty(globalThis,'window',win);else Reflect.deleteProperty(globalThis,'window');}
});
test('Route notes survive source visits, and route links restore the selected guide',async({page})=>{
 await page.goto('/zh/explore#field-trail-evidence');const guide=page.locator('#field-trail-evidence');await expect(guide).toHaveAttribute('open','');await page.locator('#trail-evidence-0').fill('先核对单位与时段');await guide.getByRole('link',{name:'从空气质量聊起'}).click();await expect(page.getByRole('complementary',{name:'当前专题路线'})).toBeVisible();await page.getByRole('link',{name:'路线与手记',exact:true}).click();await expect(page.locator('#trail-evidence-0')).toHaveValue('先核对单位与时段');
 await page.locator('#trail-workbook-edition').selectOption('parallel');const download=page.waitForEvent('download');await guide.getByRole('button',{name:'导出路线手记'}).click();expect((await download).suggestedFilename()).toBe('ljl-route-evidence-parallel.html');
 await page.goto('/work');await page.getByText('All sections',{exact:false}).click();await page.locator('.pillar-chapter-index a[href="#project-fieldbook"]').click();await expect(page.locator('#project-fieldbook')).toBeInViewport();
});
