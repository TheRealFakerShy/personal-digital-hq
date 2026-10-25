"use client";
import {usePathname} from 'next/navigation';
import {useEffect,useState} from 'react';
import {hqRequest,readingActor} from '@/lib/hq-client';
import type {Locale} from '@/lib/site';
export function ArticleViews({locale}:{locale:Locale}){
 const pathname=usePathname(),[result,setResult]=useState<{path:string;count:number;complete:boolean}|null>(null);
 useEffect(()=>{let active=true;let timer:ReturnType<typeof setTimeout>|undefined;hqRequest('status').then(status=>{if(!active||!status.online)return;return hqRequest('views?path='+encodeURIComponent(pathname)).then(data=>{if(active)setResult({path:pathname,...data});const nav=navigator as Navigator&{globalPrivacyControl?:boolean};if(nav.doNotTrack==='1'||nav.globalPrivacyControl)return;timer=setTimeout(()=>{if(document.visibilityState!=='visible'||!active)return;void hqRequest('views',{path:pathname,actor:readingActor()}).catch(()=>{});},8000);});}).catch(()=>{});return()=>{active=false;if(timer)clearTimeout(timer);};},[pathname]);
 return result?.path===pathname?<span className="article-views" title={locale==='zh'?'同一浏览器会话每天计一次，阅读约八秒后记录。':'One counted reading per browser session per day, recorded after about eight seconds.'}>{new Intl.NumberFormat(locale==='zh'?'zh-CN':'en').format(result.count)}{result.complete?'':'+'} {locale==='zh'?'阅读':'reads'}</span>:null;
}
