"use client";
import {useEffect,useState,useSyncExternalStore} from "react";
import {applyDisplay,decodeDisplay,displayDefaults,displayEvent,displayKey,displayOptions,type DisplayPreferences} from "@/lib/display-preferences";
import type {Locale} from "@/lib/site";
const subscribe=(notify:()=>void)=>{window.addEventListener(displayEvent,notify);return()=>window.removeEventListener(displayEvent,notify);};
const snapshot=()=>document.documentElement.dataset.displayPreferences??"";
const serverSnapshot=()=>"";
const copy={
  zh:{title:"材质、布局与动效",intro:"选一种适合自己的阅读方式。",style:"视觉风格",layout:"页面宽度",motion:"动态效果",transparency:"透明效果",text:"文字大小",navigation:"展开导航",reset:"恢复默认外观",saved:"已保存在此浏览器。",temporary:"当前已生效；此浏览器暂不允许保存。",labels:{signature:"原色 · Signature",glass:"琉光 · Glass",editorial:"纸间 · Editorial",comfortable:"舒适留白",wide:"宽幅舒展",system:"跟随系统",reduced:"减少效果",normal:"通透材质",standard:"标准字号",large:"较大字号",hover:"悬停预览，点击固定",click:"仅点击展开"}},
  en:{title:"Material, space & motion",intro:"Make this a comfortable place to read.",style:"Visual style",layout:"Page width",motion:"Motion",transparency:"Transparency",text:"Text size",navigation:"Section navigation",reset:"Reset display preferences",saved:"Saved in this browser.",temporary:"Applied for now; this browser is blocking storage.",labels:{signature:"Signature",glass:"Glass",editorial:"Editorial",comfortable:"Comfortable",wide:"Wide",system:"Follow system",reduced:"Reduce effects",normal:"Translucent",standard:"Standard",large:"Larger",hover:"Hover preview, click to keep",click:"Click to open"}},
} as const;
export function DisplaySettings({locale}:{locale:Locale}) {
  const raw=useSyncExternalStore(subscribe,snapshot,serverSnapshot),preferences=decodeDisplay(raw),c=copy[locale];
  const [notice,setNotice]=useState(""),[expanded,setExpanded]=useState(false);
  useEffect(()=>{const changed=(event:StorageEvent)=>{if(event.key!==null&&event.key!==displayKey)return;let value=null;try{value=localStorage.getItem(displayKey);}catch{}applyDisplay(decodeDisplay(value));window.dispatchEvent(new Event(displayEvent));};window.addEventListener("storage",changed);return()=>window.removeEventListener("storage",changed);},[]);
  function save(value:DisplayPreferences){applyDisplay(value);let saved=true;try{localStorage.setItem(displayKey,JSON.stringify(value));}catch{saved=false;}setNotice(saved?c.saved:c.temporary);window.dispatchEvent(new Event(displayEvent));}
  return <section className="display-settings"><button className="display-toggle" type="button" aria-expanded={expanded} aria-controls="display-options" onClick={()=>setExpanded(!expanded)}>{c.title}<span aria-hidden="true">{expanded?"−":"＋"}</span></button><div id="display-options" hidden={!expanded}><p>{c.intro}</p>
    <fieldset className="display-styles"><legend>{c.style}</legend>{displayOptions.style.map(style=><button type="button" key={style} data-style-choice={style} disabled={!raw} aria-pressed={preferences.style===style} onClick={()=>save({...preferences,style})}><i aria-hidden="true"/>{c.labels[style]}</button>)}</fieldset>
    {(["layout","motion","transparency","text","navigation"] as const).map(key=><label key={key}>{c[key]}<select data-display-setting={key} value={preferences[key]} disabled={!raw} onChange={event=>save({...preferences,[key]:event.target.value})}>{displayOptions[key].map(value=><option key={value} value={value}>{key==="transparency"&&value==="reduced"?(locale==="zh"?"不透明材质":"Opaque surfaces"):c.labels[value]}</option>)}</select></label>)}
    <button className="display-reset" type="button" disabled={!raw} onClick={()=>save({...displayDefaults})}>{c.reset}</button><p role="status">{notice}</p></div>
  </section>;
}
