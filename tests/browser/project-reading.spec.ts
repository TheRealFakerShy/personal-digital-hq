import {test,expect} from '@playwright/test';
import {projectReading,defaultProjectPair,changeProjectPair,projectPairHash,readProjectPair,projectPairText,validProjectPair,pairPresets} from '../../lib/project-reading';
import {comparisonLenses} from '../../lib/case-comparison';
import {sortJournal,filterJournal} from '../../lib/journal-filter';
import {lifeNotes,noteNext} from '../../lib/life-notes';
import {discussionPath} from '../../lib/community';
import {readingItem} from '../../lib/reading-catalogue';

test('@logic paired reading accepts every ordered distinct pair and rejects malformed or unknown links',()=>{
 let count=0;
 for(const left of projectReading)for(const right of projectReading)for(const lens of comparisonLenses){const p={left:left.id,right:right.id,lens};if(left.id===right.id){expect(validProjectPair(p)).toBe(false);continue;}count++;expect(readProjectPair(projectPairHash(p))).toEqual(p);}
 expect(count).toBe(288);
 for(const hash of ['', '#compare=kopi,kopi,question','#compare=__proto__,bike,question','#compare=kopi,unknown,question','#compare=kopi,bike,other','#compare=kopi,bike,question&x=1','#compare=kopi%2Cbike%2Cquestion','#compare='+ 'a'.repeat(250)])expect(readProjectPair(hash)).toBeNull();
 for(const v of [null,{},[],{left:'kopi',right:'bike',lens:'unknown'}])expect(validProjectPair(v)).toBe(false);
});
test('@logic paired selectors exchange occupied sides without duplicating or mutating a project',()=>{
 const original={...defaultProjectPair};const swap=changeProjectPair(original,'left','bike');expect(swap).toEqual({left:'bike',right:'kopi',lens:'question'});expect(original).toEqual(defaultProjectPair);
 expect(changeProjectPair(swap,'right','bike')).toEqual(original);expect(changeProjectPair(original,'left','brand')).toEqual({...original,left:'brand'});expect(changeProjectPair(original,'left','unknown')).toEqual(original);
 for(const preset of pairPresets)expect(validProjectPair(preset)).toBe(true);
});
test('@logic complete reading exports preserve contributions, four angles, limits and same-language source paths',()=>{
 for(const project of projectReading){expect(project.role.en.trim()).not.toBe('');expect(project.role.zh.trim()).not.toBe('');for(const locale of ['en','zh'] as const)for(const lens of comparisonLenses){const n=project.notes[locale][lens];expect([n.title,n.body,n.next].every(Boolean)).toBe(true);}}
 for(const locale of ['en','zh'] as const){const txt=projectPairText({...defaultProjectPair,lens:'change'},locale);for(const id of ['kopi','bike']){const p=projectReading.find(p=>p.id===id)!;expect(txt).toContain(p.role[locale]);expect(txt).toContain(p[locale].boundary);for(const lens of comparisonLenses){const n=p.notes[locale][lens];expect(txt).toContain(n.title);expect(txt).toContain(n.body);expect(txt).toContain(n.next);}for(const s of p.steps)expect(txt).toContain(`https://www.ronaldoli.com${locale==='zh'?'/zh':''}${s.path}`);}}
 expect(()=>projectPairText({left:'kopi',right:'kopi',lens:'review'},'en')).toThrow();
});
test('@logic date sorting is stable for ties, handles unsorted inputs and preserves the source array',()=>{
 const source=[{...lifeNotes[0],slug:'a',date:'2026-05-02'},{...lifeNotes[0],slug:'b',date:'2026-01-01'},{...lifeNotes[0],slug:'c',date:'2026-05-02'}];
 expect(sortJournal(source,'newest').map(n=>n.slug)).toEqual(['a','c','b']);expect(sortJournal(source,'oldest').map(n=>n.slug)).toEqual(['b','a','c']);expect(source.map(n=>n.slug)).toEqual(['a','b','c']);
 expect(sortJournal([],'newest')).toEqual([]);
 for(const order of ['newest','oldest'] as const){const rows=sortJournal(lifeNotes,order);for(let i=1;i<rows.length;i++)expect(order==='newest'?rows[i-1].date>=rows[i].date:rows[i-1].date<=rows[i].date).toBe(true);}
});
test('@logic the new reflection and comparison share canonical reading and discussion identities',()=>{
 const note=lifeNotes.find(n=>n.slug==='old-projects-new-questions')!;expect(note.date).toBe('2026-10-25');expect(noteNext(note)).toBe('/work/project-comparison');expect(filterJournal(lifeNotes,'all','伊萨卡')).toContain(note);
 for(const id of ['project-comparison','note-'+note.slug]){const item=readingItem(id)!;expect(item).toBeDefined();expect(discussionPath('/zh'+item.path)).toBe(item.path);}
});
for(const prefix of ['', '/zh'])test(`Paired reading controls restore history and deep links ${prefix||'en'}`,async({page})=>{
 await page.goto(prefix+'/work/project-comparison#compare=place,brand,question');const desk=page.locator('.project-reading');await expect(desk).toHaveAttribute('data-enhanced','true');const selectors=desk.locator('.pair-selects select');await expect(selectors.first()).toHaveValue('place');await expect(selectors.last()).toHaveValue('brand');
 await selectors.first().selectOption('brand');await expect(selectors.last()).toHaveValue('place');await desk.locator('.pair-lenses button').last().click();await expect(desk.locator('#pair-review')).toBeVisible();await page.goBack();await expect(desk.locator('#pair-question')).toBeVisible();
});
