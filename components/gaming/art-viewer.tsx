"use client";
import Image from "next/image";
import {useRef,useState,type MouseEvent} from "react";
import {artPath,artworks} from "@/lib/art-notebook";
import type {Locale} from "@/lib/site";

export function ArtViewer({locale}:{locale:Locale}){
  const zh=locale==="zh",dialog=useRef<HTMLDialogElement>(null),[selected,setSelected]=useState(0),[detail,setDetail]=useState(false),[status,setStatus]=useState("");
  const current=artworks[selected];
  const choose=(index:number)=>{setSelected((index+artworks.length)%artworks.length);setDetail(false);setStatus("");dialog.current?.querySelector('.art-viewer-stage')?.scrollTo(0,0);};
  function open(event:MouseEvent<HTMLAnchorElement>,index:number){if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||!dialog.current?.showModal)return;event.preventDefault();choose(index);dialog.current.showModal();}
  const close=()=>dialog.current?.close();
  return <><div className="art-gallery">{artworks.map((art,index)=><figure key={art.id} className={`art-plate art-plate--${art.id}`} data-motion-scene="context"><a href={artPath(art.id)} onClick={event=>open(event,index)} aria-label={`${zh?"放大查看：":"Enlarge: "}${art[locale].title}`}><Image src={artPath(art.id)} width={art.width} height={art.height} alt={art[locale].alt} unoptimized loading="lazy"/><span className="art-plate-open">{zh?"进入画面":"Inspect the image"} ＋</span></a><figcaption><span className="eyebrow">0{index+1} / {zh?"AI 辅助同人创作":"AI-ASSISTED FAN ART"}</span><h2>{art[locale].title}</h2><p>{art[locale].caption}</p></figcaption></figure>)}</div>
  <dialog ref={dialog} className="art-dialog" aria-labelledby="art-dialog-title" onClose={()=>{setDetail(false);if(document.fullscreenElement===dialog.current)void document.exitFullscreen().catch(()=>{});}} onClick={event=>{if(event.target===event.currentTarget)close();}} onKeyDown={event=>{if(detail && event.target===event.currentTarget.querySelector(".art-viewer-stage"))return;if(event.key==="ArrowRight"){event.preventDefault();choose(selected+1);}if(event.key==="ArrowLeft"){event.preventDefault();choose(selected-1);}}}>
    <header><div><p className="eyebrow">0{selected+1} / 03</p><h2 id="art-dialog-title">{current[locale].title}</h2></div><button type="button" autoFocus onClick={close} aria-label={zh?"关闭作品查看器":"Close artwork viewer"}>{zh?"关闭":"Close"} ×</button></header>
    <div className="art-viewer-tools"><button type="button" aria-pressed={!detail} onClick={()=>setDetail(false)}>{zh?"适应屏幕":"Fit to screen"}</button><button type="button" aria-pressed={detail} onClick={()=>setDetail(true)}>{zh?"原始尺寸":"Actual size"}</button><button type="button" onClick={()=>{const element=dialog.current;if(!element?.requestFullscreen){setStatus(zh?"此浏览器可直接使用放大视图。":"Use the enlarged view in this browser.");return;}if(document.fullscreenElement===element)void document.exitFullscreen().catch(()=>{});else void element.requestFullscreen().catch(()=>setStatus(zh?"可以继续使用当前放大视图。":"The enlarged view remains available."));}}>{zh?"全屏":"Fullscreen"}</button></div>
    <div className={`art-viewer-stage${detail?" is-detail":""}`} tabIndex={0} aria-label={zh?"作品画面，放大后可滚动查看":"Artwork; scroll to inspect at actual size"}><Image key={current.id} src={artPath(current.id)} width={current.width} height={current.height} alt={current[locale].alt} unoptimized/></div>
    <footer><button type="button" onClick={()=>choose(selected-1)}>{zh?"← 上一张":"← Previous"}</button><p>{current[locale].caption}</p><button type="button" onClick={()=>choose(selected+1)}>{zh?"下一张 →":"Next →"}</button></footer><p role="status" className="art-viewer-status">{status}</p>
  </dialog></>;
}
