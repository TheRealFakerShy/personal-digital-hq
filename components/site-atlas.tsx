"use client";
import Link from "next/link";
import {AtlasCatalogue,atlasCatalogueSize} from "@/components/atlas-catalogue";
import Image from "next/image";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { OfferArt } from "@/components/offer-studio/offer-art";
import { BrandPlayArt } from "@/components/brand-play/brand-play-art";
import { NoteArt } from "@/components/life/note-art";
import { atlasChapters, atlasIds } from "@/lib/site-atlas";
import { navigation, publicLinks, type Locale, type RouteKey } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
export function SiteAtlas({locale,route}:{locale:Locale;route?:RouteKey}) {
  const zh=locale==="zh",prefix=zh?"/zh":"",ready=useHydrated(),pathname=usePathname();
  const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLAnchorElement>(null),closeButton=useRef<HTMLButtonElement>(null),body=useRef<HTMLDivElement>(null),pane=useRef<HTMLDivElement>(null);
  const [view,setView]=useState<"chapters"|"catalogue">("chapters");
  const [active,setActive]=useState<RouteKey>(route??"work"),[opened,setOpened]=useState(false);
  const chapter=atlasChapters[active],art=chapter.art;
  const close=()=>dialog.current?.close();
  useEffect(()=>{dialog.current?.close();},[pathname]);
  function show() {
    const element=dialog.current;if(!element?.showModal)return false;
    document.querySelectorAll<HTMLDetailsElement>('.site-header details[open]').forEach(item=>{item.open=false;});
    setView("chapters");setActive(route??"work");if(!element.open)element.showModal();setOpened(true);closeButton.current?.focus({preventScroll:true});return true;
  }
  function handleKey(event:KeyboardEvent<HTMLDialogElement>) {
    if(event.key==="Escape"&&!event.nativeEvent.isComposing){event.preventDefault();close();return;}
    if(event.key!=="Tab")return;
    const items=Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled)')).filter(item=>item.getClientRects().length>0);
    const first=items[0],last=items.at(-1);
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
  }
  function select(id:RouteKey) {setActive(id);if(body.current)body.current.scrollTop=0;if(pane.current)pane.current.scrollTop=0;}
  return <><a ref={trigger} className="utility-button atlas-trigger" href={`${prefix}/explore`} aria-label={zh?"打开全站导览":"Open the site atlas"} title={zh?"全站导览":"Site atlas"} aria-haspopup="dialog" aria-controls={ready?"site-atlas-dialog":undefined} aria-expanded={ready?opened:undefined} onClick={event=>{if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey&&show())event.preventDefault();}}><span className="atlas-glyph" aria-hidden="true"><i/><i/><i/></span><span className="atlas-trigger-label">{zh?"导览":"Menu"}</span></a>
  {ready?createPortal(<dialog ref={dialog} id="site-atlas-dialog" className="site-atlas" aria-labelledby="atlas-title" onClose={()=>{setOpened(false);if(trigger.current?.isConnected)trigger.current.focus({preventScroll:true});}} onKeyDown={handleKey} onClick={event=>{if(event.target!==event.currentTarget)return;const rect=event.currentTarget.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)close();}}>
    <header className="atlas-header"><Link href={prefix||"/"} onClick={close} aria-label={zh?"Ronaldo Li，首页":"Ronaldo Li, home"}><BrandMark/><span>RONALDO LI</span></Link><p id="atlas-title">{zh?"全站导览":"THE SITE ATLAS"}</p><button type="button" ref={closeButton} className="atlas-close" onClick={close} aria-label={zh?"关闭全站导览":"Close the site atlas"}><span>{zh?"关闭":"Close"}</span><i aria-hidden="true">×</i><kbd>Esc</kbd></button></header>
    <div className="atlas-mode-bar"><div role="group" aria-label={zh?"导览方式":"Browse the atlas"}><button type="button" aria-pressed={view==="chapters"} onClick={()=>setView("chapters")}>{zh?"精选导览":"Curated chapters"}</button><button type="button" aria-pressed={view==="catalogue"} onClick={()=>setView("catalogue")}>{zh?"全部内容":"Every destination"}<span>{atlasCatalogueSize}</span></button></div><Link href={`${prefix}/gaming/gear-lab`} onClick={close}>{zh?"折光配装工作台":"PRISM XIV workbench"} ↗</Link></div>
    {view==="chapters"?<div className="atlas-body" ref={body}><aside className="atlas-sidebar"><p>{zh?"七个栏目，同一个我。":"SEVEN CHAPTERS / ONE PERSON"}</p><div role="group" aria-label={zh?"选择导览栏目":"Choose an atlas chapter"}>{atlasIds.map((id,index)=><button type="button" key={id} aria-pressed={active===id} aria-controls="atlas-pane" onClick={()=>select(id)}><span className="atlas-index" aria-hidden="true">0{index+1}</span><strong>{navigation[locale][id]}</strong><span className="atlas-indicator" aria-hidden="true">↗</span></button>)}</div><Link className="atlas-directory-link" href={`${prefix}/explore`} onClick={close}>{zh?"搜索全部内容":"Search the full collection"}<span aria-hidden="true">↗</span></Link></aside>
    <div className="atlas-pane" ref={pane} id="atlas-pane" role="region" data-atlas-section={active} aria-labelledby="atlas-chapter-title"><div className="atlas-editorial" key={active}><div className="atlas-intro"><p className="eyebrow">0{atlasIds.indexOf(active)+1} / {navigation[locale][active]}</p><h2 id="atlas-chapter-title">{chapter[locale][0]}</h2><p>{chapter[locale][1]}</p><Link href={`${prefix}/${active}`} onClick={close}>{zh?"进入栏目首页":"Enter the chapter"}<span aria-hidden="true">↗</span></Link></div>
    <Link className={`atlas-feature atlas-feature--${art}`} href={`${prefix}${chapter.feature.path}`} onClick={close}><figure>{art==="offers"?<OfferArt/>:art==="blocks"?<BrandPlayArt/>:art==="catfish"?<Image src="/art/moonlit-catfish.webp" width={1122} height={1402} unoptimized loading="lazy" alt={zh?"AI 辅助创作的月下鲶鱼法师":"AI-assisted moonlit catfish mage"}/>:art==="identity"?<BrandMark/>:<NoteArt motif={art==="race"?"race":art==="cities"||art==="clock"?"cities":"conversation"}/>}</figure><span className="eyebrow">{zh?"选一篇，往里读":"A PLACE TO BEGIN"}</span><strong>{chapter.feature[locale][0]}</strong><span className="atlas-feature-copy">{chapter.feature[locale][1]}</span><span className="atlas-feature-arrow" aria-hidden="true">↗</span></Link></div>
    <div className="atlas-link-groups">{chapter.groups.map(group=><section key={group.en} aria-label={group[locale]}><h3>{group[locale]}</h3>{group.links.map(link=><Link key={link.path} href={`${prefix}${link.path}`} onClick={close}><span><strong>{link[locale][0]}</strong><small>{link[locale][1]}</small></span><b aria-hidden="true">↗</b></Link>)}</section>)}</div>
    <div className="atlas-trails"><p className="eyebrow">{zh?"也可以，沿着兴趣走一条路线":"OR FOLLOW AN INTEREST ACROSS CHAPTERS"}</p><Link href={`${prefix}/work/from-grid-to-bricks`} onClick={close}><span>01</span>{zh?"赛车 × 品牌 × 第一次参与":"Racing × brands × a first encounter"}<b aria-hidden="true">↗</b></Link><Link href={`${prefix}/exhibition`} onClick={close}><span>02</span>{zh?"界面 × 模型 × 角色创作":"Interfaces × models × character studies"}<b aria-hidden="true">↗</b></Link><Link href={`${prefix}/explore#field-reading-trails-title`} onClick={close}><span>03</span>{zh?"更多跨栏目阅读路线":"More guided paths across the site"}<b aria-hidden="true">↗</b></Link></div>
    </div></div>
    :<AtlasCatalogue locale={locale} onNavigate={close}/>}
    <footer className="atlas-footer"><div className="atlas-socials"><a href={publicLinks.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a><a href={publicLinks.github} target="_blank" rel="noreferrer">GitHub ↗</a></div><span>{zh?"工作、赛车、游戏、生活，都在这里。":"WORK, RACING, GAMES AND EVERYDAY LIFE."}</span><Link href={`${prefix}/contact`} onClick={close}>{zh?"聊聊你的想法":"Start a conversation"}<span aria-hidden="true">↗</span></Link></footer>
  </dialog>,document.body):null}</>;
}
