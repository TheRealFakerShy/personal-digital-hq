import type {Locale} from "@/lib/site";
export const languageKey="ronaldo-language-v1",languageEvent="ronaldo-language-change";
export type LanguageMode=Locale|"auto";
let temporary:LanguageMode|null=null;
export function languageMode(value:unknown):LanguageMode{return value==="en"||value==="zh"?value:"auto";}
export function deviceLocale(language:string):Locale{return /^zh(?:-|$)/i.test(language)?"zh":"en";}
export function readLanguageMode(){if(temporary!==null)return temporary;try{return languageMode(localStorage.getItem(languageKey));}catch{return "auto";}}
export function saveLanguageMode(mode:LanguageMode){let persisted=true;try{localStorage.setItem(languageKey,mode);temporary=null;}catch{temporary=mode;persisted=false;}window.dispatchEvent(new Event(languageEvent));return persisted;}
export function subscribeLanguage(notify:()=>void){const change=(event:StorageEvent)=>{if(event.key===languageKey||event.key===null){temporary=null;notify();}};window.addEventListener("storage",change);window.addEventListener(languageEvent,notify);return()=>{window.removeEventListener("storage",change);window.removeEventListener(languageEvent,notify);};}
export function localisedPath(path:string,locale:Locale){const base=path.replace(/^\/zh(?=\/|$)/,"")||"/";if(!base.startsWith("/")||base.startsWith("//"))return locale==="zh"?"/zh":"/";return locale==="zh"?`/zh${base==="/"?"":base}`:base;}
// Only the unqualified home page negotiates language. Deep links stay explicit.
export const languageInit=`(()=>{if(location.pathname!=="/")return;let mode="auto";try{const v=localStorage.getItem("${languageKey}");if(v==="en"||v==="zh")mode=v;}catch{}const forced=new URLSearchParams(location.search).get("lang");if(forced==="en"||forced==="zh")mode=forced;const zh=mode==="zh"||(mode==="auto"&&/^zh(?:-|$)/i.test(navigator.language||""));if(zh)location.replace("/zh"+location.search+location.hash);})();`;
