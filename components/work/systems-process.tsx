"use client";
import { useState } from "react";
import { systemsProcess } from "@/lib/case-process";
import { useHydrated } from "@/lib/use-hydrated";
import type { Locale } from "@/lib/site";

export function SystemsProcess({ locale }: { locale: Locale }) {
  const zh = locale === "zh", ready = useHydrated(), [active, setActive] = useState(0);
  return <section className="case-desk systems-process" aria-labelledby="systems-process-title" data-motion-scene="section"><header><p className="eyebrow">{zh ? "过程阅览 / 需求、协调与计划" : "PROCESS READER / NEEDS, COORDINATION & PLANNING"}</p><h2 id="systems-process-title" tabIndex={-1} data-reading-section="">{zh ? "在团队设计与个人计划之间，展开工作过程。" : "Read the work between the concept and the plan."}</h2><p>{zh ? "从四个角度回看这段经历。结合简历、个人管理计划与团队报告，梳理角色和工作范围；衔接说明与检查问题是这次复盘的思考。" : "Four perspectives on the experience. Roles and scope draw on the CV, individual plan and team reports; handoff notes and review questions are retrospective commentary."}</p></header>
    <div className="process-stages" role="group" aria-label={zh ? "选择 CUSD 工作环节" : "Choose a CUSD work perspective"}>{systemsProcess.map((item, index) => <button type="button" key={item.id} disabled={!ready} aria-pressed={active === index} aria-controls={`systems-process-${item.id}`} onClick={() => setActive(index)}><span>0{index + 1}</span><strong>{item[locale].tab}</strong><small>{item.marker}</small></button>)}</div>
    <div className="systems-process-pages">{systemsProcess.map((item, index) => { const c = item[locale]; return <article key={item.id} id={`systems-process-${item.id}`} aria-labelledby={`systems-process-heading-${item.id}`} hidden={ready && active !== index}><div className="process-page-head"><span className="process-index" aria-hidden="true">0{index + 1}</span><div><p className="eyebrow">{item.marker}</p><h3 id={`systems-process-heading-${item.id}`}>{c.title}</h3><p>{c.lead}</p></div></div><div className="process-copy">{c.paragraphs.map(p => <p key={p}>{p}</p>)}</div><dl className="process-handoff"><div><dt>{zh ? "怎样接到下一步" : "The handoff"}</dt><dd>{c.handoff}</dd></div><div><dt>{zh ? "复盘时再问一句" : "A review question"}</dt><dd>{c.check}</dd></div></dl></article>; })}</div>
  </section>;
}
