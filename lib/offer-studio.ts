import type { Locale } from "@/lib/site";
export const offerPrices = [120,160,200,240,280] as const;
export const offerDays = [3,7,14] as const;
export const offerRevisions = [0,1,2] as const;
export type Offer = readonly [number,number,number];
export type OfferProfile = "balanced" | "revision-first";
export type OfferState = {profile:OfferProfile;floors:readonly [number,number];draft:Offer;a:Offer|null;b:Offer|null};
export const offerDefault = ():OfferState=>({profile:"balanced",floors:[55,55],draft:[1,2,1],a:[2,0,0],b:[1,2,1]});
export const offerId = (offer:Offer)=>offer.join("-");
export const validOffer = (value:unknown):value is Offer=>Array.isArray(value)&&value.length===3&&value.every((v,i)=>Number.isInteger(v)&&v>=0&&v<([5,3,3][i]));
export const offerWeights = {
 balanced:{buyer:[[50,40,30,20,10],[30,20,10],[0,10,20]],seller:[[10,20,30,40,50],[0,15,30],[20,10,0]]},
 "revision-first":{buyer:[[30,24,18,12,6],[10,6,0],[0,30,60]],seller:[[10,20,30,40,50],[0,15,30],[20,10,0]]},
} as const;
export function offerScore(offer:Offer,profile:OfferProfile):readonly [number,number]{const w=offerWeights[profile];return [offer.reduce((sum,v,i)=>sum+w.buyer[i][v],0),offer.reduce((sum,v,i)=>sum+w.seller[i][v],0)];}
export const allOffers:readonly Offer[]=offerPrices.flatMap((_,p)=>offerDays.flatMap((_,d)=>offerRevisions.map((_,r)=>[p,d,r] as const)));
export function offerDominates(a:Offer,b:Offer,profile:OfferProfile){const x=offerScore(a,profile),y=offerScore(b,profile);return x[0]>=y[0]&&x[1]>=y[1]&&(x[0]>y[0]||x[1]>y[1]);}
export const offerFrontier=(profile:OfferProfile)=>allOffers.filter(a=>!allOffers.some(b=>offerDominates(b,a,profile)));
export function offerAcceptable(offer:Offer,state:Pick<OfferState,"profile"|"floors">){const score=offerScore(offer,state.profile);return score[0]>=state.floors[0]&&score[1]>=state.floors[1];}
export function equivalentOffers(offer:Offer,profile:OfferProfile){const score=offerScore(offer,profile)[0];return allOffers.filter(p=>offerId(p)!==offerId(offer)&&offerScore(p,profile)[0]===score);}
export const offerDescription=(offer:Offer,locale:Locale)=>locale==="zh"?`${offerPrices[offer[0]]} 新币 · ${offerDays[offer[1]]} 天 · ${offerRevisions[offer[2]]} 轮修改`:`S$${offerPrices[offer[0]]} · ${offerDays[offer[1]]} days · ${offerRevisions[offer[2]]} revision ${offerRevisions[offer[2]]===1?"round":"rounds"}`;
export function decodeOfferState(raw:string):OfferState|null{
 if(raw.length>600)return null;
 try{const x:unknown=JSON.parse(raw);if(!x||typeof x!=="object")return null;const v=x as Record<string,unknown>;
 if(v.v!==1||!(v.profile==="balanced"||v.profile==="revision-first")||!validOffer(v.draft)||!(v.a===null||validOffer(v.a))||!(v.b===null||validOffer(v.b))||!Array.isArray(v.floors)||v.floors.length!==2||!v.floors.every(n=>[40,50,55,60,70,80].includes(n)))return null;
 return {profile:v.profile,draft:v.draft,a:v.a,b:v.b,floors:[v.floors[0],v.floors[1]]};}catch{return null;}
}
export const encodeOfferState=(state:OfferState)=>JSON.stringify({v:1,...state});
export function offerRecord(state:OfferState,locale:Locale){const zh=locale==="zh";return [zh?"条件组合实验室 / 示例记录":"Offer Studio / Illustrative record",zh?"虚构海报委托；偏好分数为本站教学设定。":"Fictional poster commission; preference points are authored teaching assumptions.",`${zh?"偏好设定":"Preference model"}: ${state.profile==="balanced"?(zh?"兼顾三项条件":"Balanced priorities"):(zh?"更看重修改空间":"More revision room")}`,`${zh?"可接受分数下限（委托方 / 设计方）":"Acceptance floors (client / designer)"}: ${state.floors.join(" / ")}`,...(["draft","a","b"] as const).map(key=>{const p=state[key];return `${key.toUpperCase()}: ${p?offerDescription(p,locale)+` | ${offerScore(p,state.profile).join(" / ")}`:(zh?"未固定":"Not pinned")};`;}),zh?"下一步想问：哪项条件最值得核实？":"Next question: which preference is most worth checking?"].join("\n");}
