"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { NoteArt } from "@/components/life/note-art";
import { isMegaId, megaPanels, megaPath, type MegaId } from "@/lib/mega-navigation";
import { hrefFor, navigation, routes, type Locale, type RouteKey } from "@/lib/site";

export function MegaNavigation({ locale, route }: { locale: Locale; route?: RouteKey }) {
  const pathname=usePathname(),zh=locale==="zh", root=useRef<HTMLElement>(null), timers=useRef<ReturnType<typeof setTimeout>[]>([]);
  function cancel(){timers.current.forEach(clearTimeout);timers.current=[];}
  useEffect(()=>()=>{timers.current.forEach(clearTimeout);},[]);
  useEffect(()=>{timers.current.forEach(clearTimeout);timers.current=[];root.current?.closest(".site-header")?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(item=>{item.open=false;});},[pathname]);
  function reveal(id: MegaId){cancel();const target=root.current?.querySelector<HTMLDetailsElement>(`[data-mega="${id}"]`);if(!target)return;root.current?.closest(".site-header")?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(item=>{if(item!==target)item.open=false;});target.open=true;}
  function hover(event: PointerEvent, id: MegaId){if(event.pointerType!=="mouse"||!matchMedia("(hover:hover) and (pointer:fine)").matches)return;cancel();timers.current.push(setTimeout(()=>reveal(id),160));}
  function leave(event: PointerEvent){if(event.pointerType!=="mouse")return;cancel();const item=event.currentTarget;timers.current.push(setTimeout(()=>{if(!item.contains(document.activeElement))item.querySelectorAll<HTMLDetailsElement>("details").forEach(d=>{d.open=false;});},280));}
  function key(event: KeyboardEvent, id: MegaId){if(event.key!=="ArrowDown")return;event.preventDefault();reveal(id);root.current?.querySelector<HTMLAnchorElement>(`[data-mega="${id}"] .mega-panel a`)?.focus();}
  return <nav ref={root} className="mega-navigation" aria-label={zh?"主导航":"Primary navigation"}><ul>{routes.map((id,index)=><li className={isMegaId(id)?"mega-item":""} key={id} onPointerEnter={isMegaId(id)?e=>hover(e,id):cancel} onPointerLeave={leave} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null)){cancel();event.currentTarget.querySelectorAll<HTMLDetailsElement>("details").forEach(d=>{d.open=false;});}}}>
    <Link href={hrefFor(locale,id)} data-nav-signal={id} aria-current={route===id?"page":undefined} onKeyDown={isMegaId(id)?e=>key(e,id):undefined}><span className="nav-index" aria-hidden="true">0{index+1}</span>{navigation[locale][id]}</Link>
    {isMegaId(id)?<details data-mega={id} className="mega-disclosure" onToggle={event=>{if(event.currentTarget.open)reveal(id);}}><summary aria-label={zh?`展开${navigation.zh[id]}导航`:`Explore ${navigation.en[id]}`} onClick={cancel} onKeyDown={e=>key(e,id)}><span aria-hidden="true">⌄</span></summary><div className="mega-panel" data-section={id}>
      <header><div><p className="eyebrow">0{index+1} / {navigation[locale][id]}</p><p className="mega-title">{megaPanels[id][locale][0]}</p><p>{megaPanels[id][locale][1]}</p></div><button type="button" onClick={event=>{cancel();const details=event.currentTarget.closest("details")!;details.open=false;details.querySelector<HTMLElement>("summary")?.focus();}} aria-label={zh?"关闭栏目导航":"Close section navigation"}>{zh?"关闭":"Close"} ×</button></header>
      <div className="mega-body"><div className="mega-groups">{megaPanels[id].groups.map(group=><section key={group.en}><p className="mega-group-title">{group[locale]}</p>{group.links.map(link=><Link key={link.path} href={megaPath(locale,link.path)} onClick={event=>{cancel();event.currentTarget.closest("details")!.open=false;}}><strong>{link[locale][0]} <span aria-hidden="true">↗</span></strong><small>{link[locale][1]}</small></Link>)}</section>)}</div>
      <Link className="mega-feature" href={megaPath(locale,megaPanels[id].feature.path)} onClick={event=>{cancel();event.currentTarget.closest("details")!.open=false;}}><div className="mega-feature-art">{id==="gaming"?<Image src="/art/moonlit-catfish.webp" width={1122} height={1402} unoptimized loading="lazy" alt={zh?"AI 辅助创作的月下鲶鱼法师":"AI-assisted moonlit catfish mage"}/>:<NoteArt motif={id==="work"?"brief":id==="life"?"cities":"race"}/>}</div><span className="eyebrow">{zh?"本栏精选":"IN FOCUS"}</span><strong>{megaPanels[id].feature[locale][0]}</strong><p>{megaPanels[id].feature[locale][1]}</p></Link></div>
      <footer><Link href={hrefFor(locale,id)}>{zh?"查看栏目全部内容":"Explore the full section"} ↗</Link><Link href={`${zh?"/zh":""}/explore`}>{zh?"搜索与跨栏目导览":"Search & guided paths"} ↗</Link></footer>
    </div></details>:null}</li>)}</ul></nav>;
}
