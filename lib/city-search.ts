import {cities,type City} from "@/lib/city-observatory";
import type {Locale} from "@/lib/site";
const normal=(s:string)=>s.normalize("NFKD").replace(/\p{M}/gu,"").toLocaleLowerCase().trim();
export function matchCities(query:string,items:readonly City[]=cities){const q=normal(query);return items.filter(c=>normal(`${c.en} ${c.zh} ${c.region??""} ${c.country??""}`).includes(q)).slice(0,12);}
export function parseCityResults(raw:unknown):City[]{
  if(!raw||typeof raw!=="object")throw Error("Invalid city response");
  const data=raw as {results?:unknown;error?:unknown};if(data.error)throw Error("City provider error");if(data.results===undefined)return[];
  if(!Array.isArray(data.results)||data.results.length>20)throw Error("Invalid result list");
  const seen=new Set<string>();return data.results.flatMap(value=>{
    if(!value||typeof value!=="object")return[];const r=value as Record<string,unknown>;
    if(!Number.isSafeInteger(r.id)||Number(r.id)<=0||typeof r.name!=="string"||!r.name.trim()||r.name.length>120||typeof r.latitude!=="number"||typeof r.longitude!=="number"||!Number.isFinite(r.latitude)||!Number.isFinite(r.longitude)||Math.abs(r.latitude)>90||Math.abs(r.longitude)>180||typeof r.timezone!=="string"||!/^PPL/.test(String(r.feature_code)))return[];
    try{new Intl.DateTimeFormat("en",{timeZone:r.timezone}).format();}catch{return[];}
    const id=`geonames-${r.id}`;if(seen.has(id))return[];seen.add(id);
    const text=(v:unknown)=>typeof v==="string"?v.slice(0,120):"";
    return[{id,en:r.name,zh:r.name,latitude:r.latitude,longitude:r.longitude,timeZone:r.timezone,country:text(r.country),region:text(r.admin1),countryCode:text(r.country_code),population:typeof r.population==="number"&&Number.isFinite(r.population)&&r.population>=0?r.population:0}];
  });
}
let conversions:Promise<{traditional:(s:string)=>string;simplified:(s:string)=>string}>|null=null;
export async function cityQueryVariants(query:string){if(!/\p{Script=Han}/u.test(query))return{queries:[query],simplify:(s:string)=>s};conversions??=Promise.all([import("opencc-js/dict/STCharacters"),import("opencc-js/t2cn")]).then(([dictionary,s])=>{const characters=new Map(dictionary.default.split("|").map(row=>{const [from,to]=row.split(" ");return[from,to] as const;}));return{traditional:(text:string)=>[...text].map(char=>characters.get(char)??char).join(""),simplified:s.Converter({from:"t",to:"cn"})};}).catch(error=>{conversions=null;throw error;});const c=await conversions,t=c.traditional(query),alternate=t!==query?t:c.simplified(query);return{queries:[...new Set([query,alternate])],simplify:c.simplified};}
const cache=new Map<string,{at:number;cities:City[]}>();let blockedUntil=0;
export async function searchCities(query:string,locale:Locale,signal:AbortSignal):Promise<{items:City[];partial:boolean}>{
  const q=query.normalize("NFKC").trim().slice(0,80);if([...q].length<2)return{items:[],partial:false};
  const key=`${locale}:${normal(q)}`,hit=cache.get(key);if(hit&&Date.now()-hit.at<86400000)return{items:hit.cities,partial:false};
  if(Date.now()<blockedUntil)throw Error("limited");
  const variants=await cityQueryVariants(q);if(signal.aborted)throw Error("aborted");
  const controller=new AbortController(),abort=()=>controller.abort();signal.addEventListener("abort",abort,{once:true});if(signal.aborted)abort();const timeout=setTimeout(abort,10000);
  try{
    const responses=await Promise.allSettled(variants.queries.map(async name=>{const url=new URL("https://geocoding-api.open-meteo.com/v1/search");url.search=new URLSearchParams({name,language:locale,count:"10",format:"json"}).toString();const r=await fetch(url,{signal:controller.signal,credentials:"omit",referrerPolicy:"no-referrer"});if(r.status===429){blockedUntil=Date.now()+60000;throw Error("limited");}if(!r.ok)throw Error("unavailable");return parseCityResults(await r.json());}));
    if(signal.aborted)throw Error("aborted");const successful=responses.flatMap(r=>r.status==="fulfilled"?[r.value]:[]);if(!successful.length)throw Error("unavailable");
    const unique=new Map(successful.flat().map(c=>[c.id,c]));const result=[...unique.values()].sort((a,b)=>(b.population??0)-(a.population??0)).map(c=>locale==="zh"?{...c,zh:variants.simplify(c.zh),region:variants.simplify(c.region??""),country:variants.simplify(c.country??"")}:c);
    const partial=successful.length!==variants.queries.length;if(!partial){cache.set(key,{at:Date.now(),cities:result});if(cache.size>24)cache.delete(cache.keys().next().value!);}return{items:result,partial};
  }finally{clearTimeout(timeout);signal.removeEventListener("abort",abort);}
}
