"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type KeyboardEvent, type PointerEvent, type MouseEvent } from "react";
import { NoteArt } from "@/components/life/note-art";
import { isMegaId, megaPanels, megaPath, type MegaId } from "@/lib/mega-navigation";
import { hrefFor, navigation, routes, type Locale, type RouteKey } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";

export function MegaNavigation({ locale, route }: { locale: Locale; route?: RouteKey }) {
  const pathname = usePathname(), zh = locale === "zh", ready = useHydrated();
  const root = useRef<HTMLElement>(null), timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pinned = useRef<MegaId | null>(null);
  const previousPath = useRef(pathname);
  function cancel() { if (timer.current) clearTimeout(timer.current); timer.current = null; if(closeTimer.current)clearTimeout(closeTimer.current);closeTimer.current=null; }
  function close() { cancel(); pinned.current=null; root.current?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(item => { item.open = false; }); }
  useEffect(()=>{
    const header=root.current?.closest(".site-header");
    const enter=()=>{if(closeTimer.current)clearTimeout(closeTimer.current);closeTimer.current=null;};
    const leave=()=>{enter();if(timer.current)clearTimeout(timer.current);timer.current=null;if(pinned.current)return;closeTimer.current=setTimeout(()=>{if(root.current?.contains(document.activeElement))return;root.current?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(item=>{item.open=false;});},500);};
    header?.addEventListener("pointerenter",enter);header?.addEventListener("pointerleave",leave);
    return()=>{header?.removeEventListener("pointerenter",enter);header?.removeEventListener("pointerleave",leave);};
  },[]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current);if(closeTimer.current)clearTimeout(closeTimer.current); }, []);
  useEffect(() => {
    // Preserve a native disclosure opened before hydration. Dismiss it only
    // when the visitor actually moves to another route.
    if(previousPath.current===pathname)return;
    previousPath.current=pathname;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if(closeTimer.current)clearTimeout(closeTimer.current);closeTimer.current=null;
    pinned.current=null;
    root.current?.closest(".site-header")?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(item => { item.open = false; });
  }, [pathname]);
  function reveal(id: MegaId) {
    cancel(); const target = root.current?.querySelector<HTMLDetailsElement>(`[data-mega="${id}"]`);
    if (!target) return;
    root.current?.closest(".site-header")?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(item => { if (item !== target) item.open = false; });
    target.open = true;
  }
  function hover(event: PointerEvent, id: MegaId) {
    if (pinned.current || document.documentElement.dataset.navigation==="click" || event.pointerType !== "mouse" || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    // Pointer entry can also be caused by layout or a new page under a stationary cursor.
    // Arm hover only on movement and check the actual target again after the delay.
    const trigger=event.currentTarget;
    if(timer.current || trigger.closest("details")?.open)return;
    cancel();
    timer.current=setTimeout(()=>{
      timer.current=null;
      if(trigger.matches(":hover") && !pinned.current)reveal(id);
    },160);
  }
  function activate(event: MouseEvent, id: MegaId) {
    cancel();const open=event.currentTarget.closest("details")?.open;
    if(open&&pinned.current!==id){event.preventDefault();pinned.current=id;return;}
    pinned.current=open?null:id;
  }
  function key(event: KeyboardEvent, id: MegaId) {
    if (event.key !== "ArrowDown") return;
    event.preventDefault(); reveal(id);
    root.current?.querySelector<HTMLAnchorElement>(`[data-mega="${id}"] .mega-panel a`)?.focus();
  }
  return <nav ref={root} className="mega-navigation" aria-label={zh ? "主导航" : "Primary navigation"}>
    <ul>{routes.map((id, index) => <li className={isMegaId(id) ? "mega-item" : ""} key={id}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close(); }}>
      {isMegaId(id) ? <details name="site-sections" data-mega={id} className="mega-disclosure" onToggle={event => { if (event.currentTarget.open) reveal(id); else if(pinned.current===id)pinned.current=null; }}>
        <summary data-nav-signal={id} data-current={route === id || undefined}
          aria-label={zh ? `展开${navigation.zh[id]}导航` : `Explore ${navigation.en[id]}`}
          onPointerMove={event => hover(event, id)}
          onPointerLeave={()=>{if(timer.current)clearTimeout(timer.current);timer.current=null;}} onClick={event=>activate(event,id)} onKeyDown={event => key(event, id)}>
          <span className="nav-index" aria-hidden="true">0{index + 1}</span><span className="mega-label">{navigation[locale][id]}</span><span className="mega-label-short" aria-hidden="true">{zh ? ({work:"工作", "formula-1":"F1", gaming:"游戏", life:"生活"}[id]) : ({work:"Work", "formula-1":"F1", gaming:"Games", life:"Life"}[id])}</span><span className="mega-toggle" aria-hidden="true" />
        </summary>
        <div className="mega-panel" data-section={id} aria-labelledby={`mega-title-${id}`}>
          <div className="mega-edition"><span>{zh ? "RONALDO LI / 栏目导览" : "RONALDO LI / CHAPTER GUIDE"}</span>
            <button type="button" hidden={!ready} onClick={event => { close(); event.currentTarget.closest("details")?.querySelector("summary")?.focus(); }} aria-label={zh ? "关闭栏目导航" : "Close section navigation"}>{zh ? "关闭" : "Close"}<span aria-hidden="true">×</span></button>
          </div>
          <div className="mega-body">
            <header className="mega-intro"><p className="eyebrow">0{index + 1} / {navigation[locale][id]}</p>
              <p className="mega-title" id={`mega-title-${id}`}>{megaPanels[id][locale][0]}</p><p>{megaPanels[id][locale][1]}</p>
              <Link className="mega-overview" href={hrefFor(locale, id)} aria-current={route === id ? "page" : undefined} onClick={close}>{zh ? "进入栏目首页" : "Enter the chapter"}<span aria-hidden="true">↗</span></Link>
            </header>
            <div className="mega-groups">{megaPanels[id].groups.map(group => <section key={group.en} aria-label={group[locale]}><p className="mega-group-title">{group[locale]}</p>
              {group.links.map(link => <Link key={link.path} href={megaPath(locale, link.path)} onClick={close}><strong>{link[locale][0]}<span aria-hidden="true">↗</span></strong><small>{link[locale][1]}</small></Link>)}
            </section>)}</div>
            <Link className="mega-feature" href={megaPath(locale, megaPanels[id].feature.path)} onClick={close}>
              <div className="mega-feature-art">{id === "gaming" ? <Image src="/art/moonlit-catfish.webp" width={1122} height={1402} unoptimized loading="lazy" alt={zh ? "AI 辅助创作的月下鲶鱼法师" : "AI-assisted moonlit catfish mage"} /> : id === "work" ? <Image src="/work/greenway/cost-performance.webp" width={1194} height={1212} unoptimized loading="lazy" alt={zh ? "绿道团队报告中的成本与性能对照图" : "Cost and performance comparison from the Greenway team report"} /> : <NoteArt motif={id === "life" ? "conversation" : "race"} />}</div>
              <span className="eyebrow">{zh ? "本栏精选" : "IN FOCUS"}</span><strong>{megaPanels[id].feature[locale][0]}</strong><p>{megaPanels[id].feature[locale][1]}</p>
            </Link>
          </div>
          <footer><span>{zh ? "循着兴趣，继续往里读。" : "Find a thread. See where it leads."}</span><Link href={`${zh ? "/zh" : ""}/explore`} onClick={close}>{zh ? "搜索与跨栏目导览" : "Search & guided paths"}<span aria-hidden="true">↗</span></Link></footer>
        </div>
      </details> : <Link href={hrefFor(locale, id)} data-nav-signal={id} aria-current={route === id ? "page" : undefined}><span className="nav-index" aria-hidden="true">0{index + 1}</span>{navigation[locale][id]}</Link>}
    </li>)}</ul>
  </nav>;
}
