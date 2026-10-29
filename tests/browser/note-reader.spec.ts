import {test,expect} from '@playwright/test';
import {lifeNotes} from '../../lib/life-notes';
import {noteMinutes,noteParagraphs,noteReaderSuffix,parallelEdition,paragraphPreview} from '../../lib/note-reader';
import {anthologyHtml} from '../../lib/note-anthology';
import {onRequest} from '../../edge-functions/api/hq/[action]';
import type {HqKV} from '../../server/hq-service';

test('@logic all published notes retain complete corresponding editions, stable paragraph anchors and actual reading estimates',()=>{
 expect(lifeNotes.length).toBeGreaterThanOrEqual(16);
 for(const note of lifeNotes)for(const locale of ['en','zh'] as const){const rows=noteParagraphs(note,locale);expect(rows.map(r=>r.primary)).toEqual([...note[locale].paragraphs]);expect(rows.map(r=>r.secondary)).toEqual([...note[locale==='en'?'zh':'en'].paragraphs]);expect(new Set(rows.map(r=>r.id)).size).toBe(rows.length);expect(rows[0].id).toBe('note-paragraph-1');expect(noteMinutes(note,locale)).toBeGreaterThan(0);}
 const note=lifeNotes[0],missing={...note,en:{...note.en,paragraphs:note.en.paragraphs.slice(1)}};expect(noteParagraphs(missing,'en')).toHaveLength(note.zh.paragraphs.length);
});
test('@logic reader links preserve only the valid display option and paragraph while rejecting duplicate or malformed settings',()=>{
 expect(noteReaderSuffix('?edition=parallel&utm_source=private','#note-paragraph-7')).toBe('?edition=parallel#note-paragraph-7');expect(parallelEdition('?edition=parallel&edition=parallel')).toBe(false);expect(parallelEdition('?edition=unknown')).toBe(false);expect(noteReaderSuffix('?token=private','#note-paragraph-0')).toBe('');expect(noteReaderSuffix('','#note-paragraph-100')).toBe('');expect(noteReaderSuffix('','#note-paragraph-2')).toBe('#note-paragraph-2');expect(noteReaderSuffix('?edition=parallel','#somewhere')).toBe('?edition=parallel');
 expect(paragraphPreview('先把问题问清楚。然后再看。','zh')).toBe('先把问题问清楚。');expect(paragraphPreview('A short sentence. And another.','en')).toBe('A short sentence.');
});
test('@logic each single-note offline edition contains the complete selected language or both languages without executable scripts',()=>{
 for(const note of lifeNotes)for(const edition of ['zh','en','parallel'] as const){const html=anthologyHtml({notes:[note.slug],edition},'2026-10-25T01:00:00.000Z');expect((html.match(/<article /g)||[])).toHaveLength(1);for(const locale of edition==='parallel'?['zh','en'] as const:[edition])for(const text of note[locale].paragraphs){expect(html).toContain(text.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]!));}expect(html).not.toMatch(/<script[\s>]/i);}
});
test('@logic native entry handles absent environment and global KV binding without relying on Response.json',async()=>{
 const original=Response.json,root=globalThis as typeof globalThis&{LJL_HQ?:HqKV},saved=root.LJL_HQ;
 try{Reflect.set(Response,'json',undefined);const request=new Request('https://www.ronaldoli.com/api/hq/status');const offline=await onRequest({request});expect(offline.status).toBe(200);expect(await offline.json()).toMatchObject({online:false});root.LJL_HQ={get:async()=>null,put:async()=>{},list:async()=>({keys:[],complete:true})};const active=await onRequest({request,env:{HQ_ENABLED:'true'}});expect(active.headers.get('content-type')).toContain('application/json');expect(await active.json()).toMatchObject({online:true});}
 finally{Reflect.set(Response,'json',original);if(saved)root.LJL_HQ=saved;else delete root.LJL_HQ;}
});
