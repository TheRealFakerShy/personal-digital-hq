import {test,expect} from '@playwright/test';
import {exhibitionPieces,exhibitionDefault,exhibitionHash,parseExhibitionHash,chooseExhibitionPiece} from '../../lib/exhibition';
import {exhibitionPieceIds,exhibitionDetailIds} from '../../lib/exhibition-state';
import {exhibitionDetails,detailViewport,detailGuide} from '../../lib/exhibition-details';

test('@logic all eighteen image details refer to six original pieces and stay inside the unchanged image coordinates',()=>{
 expect([...exhibitionPieceIds].sort()).toEqual(exhibitionPieces.map(p=>p.id).sort());expect(Object.keys(exhibitionDetails)).toHaveLength(6);let total=0;
 for(const [id,details] of Object.entries(exhibitionDetails)){const piece=exhibitionPieces.find(p=>p.id===id)!;expect(piece).toBeTruthy();expect(details).toHaveLength(3);expect(details.map(d=>d.id)).toEqual(exhibitionDetailIds[id]);for(const d of details){total++;expect(detailViewport(piece.width,piece.height,d.box).split(' ').map(Number).every(Number.isFinite)).toBe(true);for(const locale of ['en','zh'] as const){for(const field of ['title','seen','reading','question'] as const)expect(d[locale][field].trim().length).toBeGreaterThan(field==='title'?0:10);}}}expect(total).toBe(18);
 expect(detailViewport(1000,2000,[10,20,60,40])).toBe('100 400 600 800');
 for(const box of [[-1,0,10,10],[0,0,0,10],[99,0,2,10],[0,99,1,2],[0,0,NaN,1]] as const)expect(()=>detailViewport(1000,2000,box)).toThrow();
});
test('@logic each annotated view round-trips its image and detail, rejecting foreign details, duplicates and incompatible comparison views',()=>{
 for(const [piece,details] of Object.entries(exhibitionDetails))for(const detail of details){const pair=piece===exhibitionDefault().pair?'kopi-monday':exhibitionDefault().pair,state={piece,pair,view:'single' as const,detail:detail.id};expect(parseExhibitionHash(exhibitionHash(state))).toEqual(state);const changed=chooseExhibitionPiece(state,pair);expect(changed.detail).toBeUndefined();expect(changed.pair).toBe(piece);}
 for(const hash of ['#piece=kopi-monday&detail=cloud','#piece=kopi-monday&detail=attention&detail=action','#piece=kopi-monday&detail=attention&view=compare','#piece=moonlit-catfish&detail=attention','#piece=kopi-monday&detail='])expect(parseExhibitionHash(hash)).toBeNull();
});
test('@logic bilingual portable guides include all three observations, questions, attribution and the actual source route',()=>{
 for(const piece of exhibitionPieces.filter(p=>exhibitionDetails[p.id]))for(const locale of ['zh','en'] as const){const guide=detailGuide(piece,locale);expect(guide).toContain(piece[locale].source);expect(guide).toContain('https://www.ronaldoli.com'+(locale==='zh'?'/zh':'')+piece.path);for(const d of exhibitionDetails[piece.id])for(const field of ['title','seen','reading','question'] as const)expect(guide).toContain(d[locale][field]);}
});

for(const prefix of ["", "/zh"]) {
  test("Back restores the initial hashless exhibition "+(prefix||"en"),async({page})=>{
    await page.goto(prefix+"/exhibition");
    const rail=page.locator(".exhibition-piece-rail");
    await expect(rail.locator('[data-piece="kopi-monday"]')).toHaveAttribute("aria-pressed","true");
    await rail.locator('[data-piece="moonlit-catfish"]').click();
    await expect(page.locator("#piece-moonlit-catfish")).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(prefix+"/exhibition$"));
    await expect(rail.locator('[data-piece="kopi-monday"]')).toHaveAttribute("aria-pressed","true");
    await expect(page.locator("#piece-kopi-monday")).toBeVisible();
    await page.goForward();
    await expect(page.locator("#piece-moonlit-catfish")).toBeVisible();
  });

  test("Enlargements clip to all eighteen selected image regions "+(prefix||"en"),async({page})=>{
    await page.goto(prefix+"/exhibition");
    await expect(page.locator(".exhibition-workbench")).toHaveAttribute("data-enhanced","true");
    for(const piece of exhibitionPieces.filter(p=>exhibitionDetails[p.id])){
      await page.locator(`.exhibition-piece-rail [data-piece="${piece.id}"]`).click();
      const folder=page.locator("#detail-"+piece.id);
      await folder.locator("summary").click();
      for(const [index,detail] of exhibitionDetails[piece.id].entries()){
        await folder.locator(".detail-choices button").nth(index).click();
        const crop=folder.locator(".detail-crop svg");
        await expect(crop).toHaveAttribute("viewBox",detailViewport(piece.width,piece.height,detail.box));
        const actual=await crop.evaluate(svg=>{
          const image=svg.querySelector("image")!,ref=image.getAttribute("clip-path")!;
          const id=/^url\(#(.+)\)$/.exec(ref)?.[1];
          const rect=id?document.getElementById(id)?.querySelector("rect"):null;
          return {ref,rect:rect?["x","y","width","height"].map(k=>Number(rect.getAttribute(k))):null};
        });
        const [x,y,w,h]=detail.box;
        expect(actual.ref).toMatch(/^url\(#original-detail-/);
        expect(actual.rect).toEqual([piece.width*x/100,piece.height*y/100,piece.width*w/100,piece.height*h/100]);
      }
    }
    const ids=await page.locator(".detail-crop clipPath").evaluateAll(nodes=>nodes.map(n=>n.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
}
