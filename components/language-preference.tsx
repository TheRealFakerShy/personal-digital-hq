"use client";
import Link from "next/link";
import {exhibitionHash,parseExhibitionHash} from "@/lib/exhibition-state";
import {noteReaderSuffix} from "@/lib/note-reader";
import {useHydrated} from "@/lib/use-hydrated";
import {useRouter} from "next/navigation";
import {useSyncExternalStore,type ReactNode} from "react";
import {deviceLocale,localisedPath,readLanguageMode,saveLanguageMode,subscribeLanguage} from "@/lib/language-preference";
import type {Locale} from "@/lib/site";
export function LanguageLink({href,zh,children}:{href:string;zh:boolean;children?:ReactNode}){const router=useRouter();return <Link className="language-link" href={href} lang={zh?"en":"zh-CN"} hrefLang={zh?"en":"zh-CN"} onClick={event=>{const saved=saveLanguageMode(zh?"en":"zh");if(href.endsWith("/gaming/tideglass")&&event.button===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){
  const id=document.querySelector<HTMLElement>("[data-tide]")?.dataset.tide;
  if(id&&/^([0-9]|1[0-5])$/.test(id)){event.preventDefault();router.push(href+"#cast="+id,{scroll:false});return;}
}if(href.endsWith("/work/reel")&&event.button===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){
  const code=document.querySelector<HTMLElement>("[data-reel]")?.dataset.reel;
  if(code&&/^[0-9.-]{5,96}$/.test(code)){event.preventDefault();router.push(href+"#cut="+code,{scroll:false});return;}
}if(href.endsWith("/life/night-lines")&&event.button===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){
  const ride=document.querySelector<HTMLElement>("[data-night-ticket]")?.dataset.nightTicket;
  if(ride&&/^[0-9-]{9,18}$/.test(ride)){event.preventDefault();router.push(href+"#ride="+ride,{scroll:false});return;}
}if(/^\/(?:zh\/)?exhibition\/?$/.test(href)&&event.button===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){const view=parseExhibitionHash(location.hash);if(view){event.preventDefault();router.push(href+exhibitionHash(view),{scroll:false});return;}}if(/^\/(?:zh\/)?life\/notes\/[a-z0-9-]+\/?$/.test(href)&&event.button===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){const suffix=noteReaderSuffix(location.search,location.hash);if(suffix){event.preventDefault();router.push(href+suffix,{scroll:false});return;}}if(href.endsWith("/work/project-comparison")&&location.hash.length<=100&&/^#compare=[a-z-]+,[a-z-]+,[a-z-]+$/.test(location.hash)&&event.button===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){event.preventDefault();router.push(href+location.hash,{scroll:false});return;}if(!saved&&href==="/"){event.preventDefault();router.push("/?lang=en");}}}>{children??<>{zh?"English":"简体中文"}<span aria-hidden="true">↗</span></>}</Link>;}
export function AutomaticLanguage({locale}:{locale:Locale}){const ready=useHydrated(),mode=useSyncExternalStore(subscribeLanguage,readLanguageMode,()=>"auto"),router=useRouter(),zh=locale==="zh";return <button type="button" className="language-auto" disabled={!ready} aria-pressed={mode==="auto"} onClick={()=>{saveLanguageMode("auto");const target=deviceLocale(navigator.language),params=new URLSearchParams(location.search);params.delete("lang");const path=localisedPath(location.pathname,target)+(params.size?`?${params}`:"")+location.hash;if(path!==location.pathname+location.search+location.hash)router.push(path,{scroll:false});}}>{zh?"自动 · 跟随浏览器":"Auto · Browser language"}<span aria-hidden="true">{mode==="auto"?"✓":"↗"}</span></button>;}
