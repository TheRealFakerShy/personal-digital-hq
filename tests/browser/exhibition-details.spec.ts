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
