import { test,expect } from "@playwright/test";
import { companionTerms, findCompanionTerms } from "../../lib/reading-companion";
import { projectRevisit } from "../../lib/project-revisit";
import { projectFieldbook } from "../../lib/project-fieldbook";
test('@logic reading companions match bilingual keywords within the requested pillar',()=>{
 expect(companionTerms).toHaveLength(12);expect(new Set(companionTerms.map(t=>t.id)).size).toBe(12);
 for(const topic of ['work','formula-1','gaming','life'] as const)expect(findCompanionTerms(topic,'')).toHaveLength(3);
 expect(findCompanionTerms('work','关键路径')).toEqual([companionTerms.find(t=>t.id==='critical-path')]);expect(findCompanionTerms('work','ＣＰＭ 依赖')).toHaveLength(1);expect(findCompanionTerms('formula-1','pit loss').map(t=>t.id)).toEqual(['pit-loss']);expect(findCompanionTerms('gaming','鱼识').map(t=>t.id)).toEqual(['fish-intuition']);expect(findCompanionTerms('life','PM2.5').map(t=>t.id)).toEqual(['air-indicators']);expect(findCompanionTerms('work','鱼识')).toEqual([]);expect(findCompanionTerms('life','<script>')).toEqual([]);
});
test('@logic every published project has a present-day review with three checks and a valid reading path',()=>{
 expect(Object.keys(projectRevisit).sort()).toEqual(projectFieldbook.map(p=>p.id).sort());
 for(const project of projectFieldbook)for(const locale of ['en','zh'] as const){const review=projectRevisit[project.id][locale];expect(review.checks).toHaveLength(3);expect(new Set(review.checks).size).toBe(3);expect(review.body.length).toBeGreaterThan(45);expect(review.href.startsWith('/work')).toBe(true);}
 for(const term of companionTerms){expect(new URL(term.source.href).protocol).toBe('https:');expect(term.path.startsWith('/')).toBe(true);expect(term.en.meaning).not.toBe(term.zh.meaning);}
});
test('Term anchors reopen filtered entries and account draft anchors open their folders',async({page})=>{
 await page.goto('/zh/work#term-verification');await expect(page.locator('#term-verification')).toHaveAttribute('open','');await page.getByLabel('搜索中文、英文或关键词',{exact:true}).fill('关键路径');await expect(page.locator('#term-verification')).toHaveCount(0);await page.locator('#project-honeywell>summary').click();await page.getByRole('link',{name:'结合例子理解验证与确认',exact:false}).click();await expect(page.locator('#term-verification')).toHaveAttribute('open','');
 await page.goto('/zh/account#account-drafts-title');await expect(page.locator('#account-panel-reading')).toBeVisible();await expect(page.locator('.account-draft-folder')).toHaveAttribute('open','');
});
