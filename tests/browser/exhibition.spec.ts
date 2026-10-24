import {exhibitionPractice} from "../../lib/exhibition-practice";
import {exhibitionStudies} from "../../lib/exhibition-studies";
import {test,expect} from '@playwright/test';
import {exhibitionPieces,exhibitionRooms,exhibitionDefault,exhibitionSequence,chooseExhibitionPiece,stepExhibition,exhibitionHash,parseExhibitionHash,comparisonQuestion} from '../../lib/exhibition';
import {readingItem} from '../../lib/reading-catalogue';
import {discussionPath} from '../../lib/community';
test('@logic the exhibition preserves nine distinct originals, three complete rooms and all pair readings',()=>{
 expect(exhibitionPieces).toHaveLength(9);expect(new Set(exhibitionPieces.map(p=>p.id)).size).toBe(9);
 for(const room of exhibitionRooms){expect(exhibitionSequence(room)).toHaveLength(3);for(const other of exhibitionRooms)for(const locale of ['en','zh'] as const)expect(comparisonQuestion(room,other,locale).every(Boolean)).toBe(true);}
 for(const p of exhibitionPieces){expect(p.width).toBeGreaterThan(0);expect(p.height).toBeGreaterThan(0);for(const locale of ['en','zh'] as const){expect(p[locale].paragraphs).toHaveLength(2);expect([p[locale].title,p[locale].alt,p[locale].source,p[locale].look].every(Boolean)).toBe(true);}}
 expect(readingItem('exhibition')!.path).toBe('/exhibition');expect(discussionPath('/zh/exhibition')).toBe('/exhibition');
});
test('@logic selection keeps the comparison distinct and navigation wraps inside the selected room',()=>{
 const original=exhibitionDefault();expect(chooseExhibitionPiece(original,'missing')).toBe(original);
 const swapped=chooseExhibitionPiece(original,original.pair);expect(swapped.piece).toBe(original.pair);expect(swapped.pair).toBe(original.piece);expect(original).toEqual(exhibitionDefault());
 for(const room of ['all',...exhibitionRooms] as const){const sequence=exhibitionSequence(room),start=chooseExhibitionPiece(original,sequence[0].id);expect(stepExhibition(start,room,-1).piece).toBe(sequence.at(-1)!.id);let state=start;for(let i=0;i<sequence.length;i++)state=stepExhibition(state,room,1);expect(state.piece).toBe(start.piece);expect(state.pair).not.toBe(state.piece);}
});
test('@logic canonical view links round-trip every valid pair, while malformed and unknown settings are rejected',()=>{
 for(const piece of exhibitionPieces)for(const pair of exhibitionPieces)if(piece.id!==pair.id)for(const view of ['single','compare'] as const){const state={piece:piece.id,pair:pair.id,view};expect(parseExhibitionHash(exhibitionHash(state))).toEqual(state);}
 expect(parseExhibitionHash('#view=compare&with=moonlit-catfish&piece=kopi-monday')).toEqual({piece:'kopi-monday',pair:'moonlit-catfish',view:'compare'});
 for(const p of exhibitionPieces){const parsed=parseExhibitionHash('#piece='+p.id)!;expect(parsed.piece).toBe(p.id);expect(parsed.pair).not.toBe(p.id);}
 for(const bad of ['','#unknown','#piece=bad','#piece=kopi-monday&with=kopi-monday','#piece=kopi-monday&view=bad','#piece=kopi-monday&with=bad','#piece=kopi-monday&piece=kopi-rules','#piece=kopi-monday&view=single&view=compare','#piece=kopi-monday&x=1','#piece='+ 'x'.repeat(251)])expect(parseExhibitionHash(bad)).toBeNull();
});
for(const prefix of ['', '/zh'])test(`Exhibition filters, keyboard selection, pair switching and original-viewer focus work together ${prefix||'en'}`,async({page})=>{
 await page.goto(prefix+'/exhibition');const gallery=page.locator('.exhibition-workbench');await expect(gallery).toHaveAttribute('data-enhanced','true');
 await expect(gallery.locator('.exhibit-piece:visible')).toHaveCount(1);await gallery.locator('.exhibition-room-nav button').nth(2).click();await expect(gallery.locator('.exhibition-piece-rail button')).toHaveCount(3);
 const first=gallery.locator('.exhibition-piece-rail button').first();await first.press('End');await expect(gallery.locator('.exhibition-piece-rail button').last()).toBeFocused();await expect(gallery.locator('.exhibition-piece-rail button').last()).toHaveAttribute('aria-pressed','true');
 await gallery.locator('.exhibition-views button').nth(1).click();await expect(gallery.locator('.exhibition-comparison')).toBeVisible();await gallery.locator('.exhibition-comparison select').selectOption('moonlit-catfish');await expect(gallery.locator('.exhibit-pair figure')).toHaveCount(2);
 const trigger=gallery.locator('.exhibit-pair .kopi-screen-link').first();await trigger.click();const modal=page.locator('dialog.kopi-lightbox[open]');await expect(modal).toBeVisible();await expect(modal.locator('button')).toBeFocused();await page.keyboard.press('Tab');await expect(modal.locator('a')).toBeFocused();await page.keyboard.press('Shift+Tab');await expect(modal.locator('button')).toBeFocused();await page.keyboard.press('Escape');await expect(trigger).toBeFocused();
});
test('A shared comparison restores both pieces and native disclosures remain usable without scripts',async({page,browser})=>{
 const state={piece:'moonlit-catfish',pair:'greenway-needs-to-goals',view:'compare' as const};await page.goto('/zh/exhibition'+exhibitionHash(state));await expect(page.locator('.exhibition-comparison select')).toHaveValue(state.pair);await expect(page.locator('.exhibition-piece-rail [data-piece="moonlit-catfish"]')).toHaveAttribute('aria-pressed','true');
 const context=await browser.newContext({javaScriptEnabled:false});const plain=await context.newPage();await plain.goto('/zh/exhibition');await expect(plain.locator('.exhibit-piece')).toHaveCount(9);await plain.locator('#piece-moonlit-catfish > summary').click();await expect(plain.locator('#piece-moonlit-catfish')).toHaveAttribute('open','');await expect(plain.locator('#piece-moonlit-catfish .exhibit-case-link')).toBeVisible();await context.close();
});

test('@logic every exhibition piece has three independently localised close readings',()=>{
 expect(Object.keys(exhibitionStudies).sort()).toEqual(exhibitionPieces.map(p=>p.id).sort());
 for(const piece of exhibitionPieces)for(const locale of ['en','zh'] as const){const notes=exhibitionStudies[piece.id][locale];expect(notes).toHaveLength(3);expect(new Set(notes.map(n=>n[0])).size).toBe(3);expect(notes.every(n=>n.every(s=>s.trim().length>0))).toBe(true);}
});

test('@logic each original leads to a complete bilingual three-step practice',()=>{
 expect(Object.keys(exhibitionPractice).sort()).toEqual(exhibitionPieces.map(p=>p.id).sort());
 for(const p of Object.values(exhibitionPractice)){expect(p.path.startsWith('/')).toBe(true);for(const locale of ['en','zh'] as const){expect(p[locale].steps).toHaveLength(3);expect([p[locale].title,p[locale].body,p[locale].question,p[locale].link,...p[locale].steps].every(Boolean)).toBe(true);}}
});
