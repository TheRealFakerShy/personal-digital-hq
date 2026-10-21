"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { BrandMark } from "@/components/brand-mark";
import { AccountAccess } from "@/components/community/account-access";
import { AccountLibrary } from "@/components/community/account-library";
import { ContinueReading } from "@/components/community/reading-position";
import { DecisionJournal } from "@/components/community/decision-journal";
import { WorkspaceVault } from "@/components/community/workspace-vault";
import type { Locale } from "@/lib/site";
const areas = ["access", "reading", "decisions", "backup"] as const;
type Area = typeof areas[number];
export function AccountSpace({ locale }: { locale: Locale }) {
 const zh = locale === "zh", [area, setArea] = useState<Area>("access"), tabs = useRef<(HTMLButtonElement | null)[]>([]);
 const [destination, setDestination] = useState<HTMLElement | null>(null);
 useEffect(() => {
  function inspect(hash:string) {
   let id: string; try { id = decodeURIComponent(hash.slice(1)); } catch { setDestination(null); return; }
   const target = document.getElementById(id), panel = target?.closest<HTMLElement>('[role="tabpanel"]');
   const next = areas.find(item => panel?.id === `account-panel-${item}`);
   if (next && target) { setArea(next); setDestination(target); } else setDestination(null);
  }
  const reveal=()=>inspect(location.hash), click=(event:MouseEvent)=>{if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;const link=(event.target as Element)?.closest?.("a[href]");if(!(link instanceof HTMLAnchorElement))return;const url=new URL(link.href);if(url.origin===location.origin&&url.pathname===location.pathname)inspect(url.hash);};
  reveal(); window.addEventListener("hashchange", reveal); document.addEventListener("click",click,true); return () => {window.removeEventListener("hashchange", reveal);document.removeEventListener("click",click,true);};
 }, []);
 useEffect(() => { if (!destination) return; const frame = requestAnimationFrame(() => { for(let ancestor=destination.parentElement;ancestor;ancestor=ancestor.parentElement)if(ancestor instanceof HTMLDetailsElement)ancestor.open=true; destination.scrollIntoView({ block: "start" }); destination.setAttribute("tabindex", "-1"); destination.focus({ preventScroll: true }); setDestination(null); }); return () => cancelAnimationFrame(frame); }, [area, destination]);
 const labels = zh ? ["账户", "阅读与草稿", "决策日志", "备份与迁移"] : ["Account", "Reading & drafts", "Decision journal", "Backup & transfer"];
 const descriptions = zh ? ["邮箱注册、登录与账户管理", "接着读、收藏清单和未写完的话", "回看设置、理由与不同版本", "按需导出，确认后再导入"] : ["Email registration, sign-in and profile", "Resume reading, collections and drafts", "Revisit settings, reasoning and versions", "Export selected records and review imports"];
 function key(event: KeyboardEvent<HTMLButtonElement>, index: number) {
  const next = event.key === "ArrowRight" ? (index + 1) % 4 : event.key === "ArrowLeft" ? (index + 3) % 4 : event.key === "Home" ? 0 : event.key === "End" ? 3 : -1;
  if (next >= 0) { event.preventDefault(); setDestination(null); setArea(areas[next]); tabs.current[next]?.focus(); }
 }
 return <article className="account-space account-dashboard"><header className="account-hero"><div><p className="eyebrow">LJL / {zh ? "账户与阅读空间" : "ACCOUNT & READING SPACE"}</p><h1>{zh ? "你的阅读空间。" : "Your space to return."}</h1><p>{zh ? "登录交流，接着阅读。收藏、日志与备份，各归其位。" : "Sign in, pick up a story, or revisit a decision. A clear home for your collection and records."}</p></div><div className="account-signature" aria-hidden="true"><BrandMark/><span>READ · THINK · RETURN</span></div></header>
 <div className="account-tabs" role="tablist" aria-label={zh ? "阅读空间分区" : "Reading space sections"}>{areas.map((id, i) => <button type="button" ref={node => { tabs.current[i] = node; }} key={id} id={`account-tab-${id}`} role="tab" aria-selected={area === id} aria-controls={`account-panel-${id}`} tabIndex={area === id ? 0 : -1} onClick={() => { setDestination(null); setArea(id); }} onKeyDown={event => key(event, i)}><span>0{i + 1}</span><strong>{labels[i]}</strong><small>{descriptions[i]}</small></button>)}</div>
 <div id="account-panel-access" role="tabpanel" aria-labelledby="account-tab-access" hidden={area !== "access"} tabIndex={0}><AccountAccess locale={locale}/></div>
 <div id="account-panel-reading" role="tabpanel" aria-labelledby="account-tab-reading" hidden={area !== "reading"} tabIndex={0}><ContinueReading locale={locale}/><AccountLibrary locale={locale}/></div>
 <div id="account-panel-decisions" role="tabpanel" aria-labelledby="account-tab-decisions" hidden={area !== "decisions"} tabIndex={0}><DecisionJournal locale={locale}/></div>
 <div id="account-panel-backup" role="tabpanel" aria-labelledby="account-tab-backup" hidden={area !== "backup"} tabIndex={0}><WorkspaceVault locale={locale}/></div>
 <noscript><p>{zh ? "切换分区和账户表单需要 JavaScript。所有文章仍可从网站目录直接阅读。" : "Section switching and account forms need JavaScript. All articles remain available from the site directory."}</p></noscript>
 </article>;
}
