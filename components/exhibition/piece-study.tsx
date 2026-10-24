import {exhibitionStudies} from "@/lib/exhibition-studies";
import type {Locale} from "@/lib/site";
export function PieceStudy({id,locale}:{id:string;locale:Locale}){
 const study=exhibitionStudies[id];if(!study)return null;
 const zh=locale==="zh";
 return <section className="exhibit-study" aria-label={zh?"这件作品的细读提示":"Close-reading prompts for this piece"}><p className="eyebrow">{zh?"三条细读提示 / 逐项展开":"THREE WAYS TO LOOK CLOSER / OPEN EACH NOTE"}</p>{study[locale].map(([title,body],i)=><details key={title}><summary><span aria-hidden="true">0{i+1}</span><strong>{title}</strong><b aria-hidden="true">＋</b></summary><p>{body}</p></details>)}</section>;
}
