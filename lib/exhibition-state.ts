// Keep navigation-state parsing independent of the original-image commentary bundle.
export const exhibitionPieceIds=['kopi-monday','kopi-drilldown','kopi-rules','greenway-needs-to-goals','greenway-cost-performance','greenway-decision-sensitivity','astral-lecturer','moonlit-catfish','manaward-scene'] as const;
export const exhibitionDetailIds:Record<string,readonly string[]>={
 'kopi-monday':['attention','measures','action'],'kopi-drilldown':['baseline','recommendation','trend'],'kopi-rules':['priority','queue','commit'],
 'greenway-needs-to-goals':['organisations','residents','visitors'],'greenway-cost-performance':['cloud','fronts','turn'],'greenway-decision-sensitivity':['health','visitor-scale','cluster']
};
export type ExhibitionState={piece:string;pair:string;view:'single'|'compare';detail?:string};
export const exhibitionDefault=():ExhibitionState=>({piece:'kopi-monday',pair:'greenway-needs-to-goals',view:'single'});
export function exhibitionHash(state:ExhibitionState){return '#'+new URLSearchParams({piece:state.piece,with:state.pair,view:state.view,...(state.view==='single'&&state.detail&&exhibitionDetailIds[state.piece]?.includes(state.detail)?{detail:state.detail}:{})});}
export function parseExhibitionHash(raw:string):ExhibitionState|null{
 if(raw.length>250||!raw.startsWith('#'))return null;
 try{const p=new URLSearchParams(raw.slice(1)),keys=['piece','with','view','detail'];if([...p.keys()].some(k=>!keys.includes(k))||keys.some(k=>p.getAll(k).length>1))return null;
 const piece=p.get('piece'),pair=p.get('with')??(piece===exhibitionDefault().pair?'kopi-monday':exhibitionDefault().pair),view=p.get('view')??'single',known=(id:string)=>exhibitionPieceIds.some(p=>p===id);
 if(!piece||!known(piece)||!known(pair)||piece===pair||(view!=='single'&&view!=='compare'))return null;
 const detail=p.get('detail');if(detail!==null&&(view!=='single'||!exhibitionDetailIds[piece]?.includes(detail)))return null;
 return {piece,pair,view,...(detail?{detail}:{})};}catch{return null;}
}
