"use client";
import Link from "next/link";
import {useHydrated} from "@/lib/use-hydrated";
import {useRouter} from "next/navigation";
import {useSyncExternalStore,type ReactNode} from "react";
import {deviceLocale,localisedPath,readLanguageMode,saveLanguageMode,subscribeLanguage} from "@/lib/language-preference";
import type {Locale} from "@/lib/site";
export function LanguageLink({href,zh,children}:{href:string;zh:boolean;children?:ReactNode}){const router=useRouter();return <Link className="language-link" href={href} lang={zh?"en":"zh-CN"} hrefLang={zh?"en":"zh-CN"} onClick={event=>{const saved=saveLanguageMode(zh?"en":"zh");if(!saved&&href==="/"){event.preventDefault();router.push("/?lang=en");}}}>{children??<>{zh?"English":"简体中文"}<span aria-hidden="true">↗</span></>}</Link>;}
export function AutomaticLanguage({locale}:{locale:Locale}){const ready=useHydrated(),mode=useSyncExternalStore(subscribeLanguage,readLanguageMode,()=>"auto"),router=useRouter(),zh=locale==="zh";return <button type="button" className="language-auto" disabled={!ready} aria-pressed={mode==="auto"} onClick={()=>{saveLanguageMode("auto");const target=deviceLocale(navigator.language),params=new URLSearchParams(location.search);params.delete("lang");const path=localisedPath(location.pathname,target)+(params.size?`?${params}`:"")+location.hash;if(path!==location.pathname+location.search+location.hash)router.push(path,{scroll:false});}}>{zh?"自动 · 跟随浏览器":"Auto · Browser language"}<span aria-hidden="true">{mode==="auto"?"✓":"↗"}</span></button>;}
