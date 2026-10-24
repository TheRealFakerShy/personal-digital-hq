"use client";
import Link from "next/link";
import { useState } from "react";
import { comparisonCases, comparisonLenses, comparisonNotes, lensNames, type ComparisonLens } from "@/lib/case-comparison";
import { workCaseConnections, caseToolPaths } from "@/lib/work-case-connections";
import { useHydrated } from "@/lib/use-hydrated";
import type { Locale } from "@/lib/site";

export function CaseComparison({ locale }: { locale: Locale }) {
  const zh = locale === "zh", ready = useHydrated(), [lens, setLens] = useState<ComparisonLens>("question"), prefix = zh ? "/zh" : "";
  return <section className="case-desk case-comparison" aria-labelledby="case-comparison-title" data-motion-scene="section"><header><p className="eyebrow">{zh ? "跨案例对照 / 把方法放在一起看" : "CASE COMPARISON / METHODS SIDE BY SIDE"}</p><h2 id="case-comparison-title">{zh ? "换一个项目，怎样继续判断？" : "Different projects. What carries across?"}</h2><p>{zh ? "选择一个问题，并排看看三个案例的做法。这是我对不同经历的复盘，也是一条继续阅读的路线。" : "Choose a question and read the three cases side by side. This is a retrospective comparison of the work, with a route into the material behind each case."}</p></header>
    <div className="case-lenses" role="group" aria-label={zh ? "选择案例对照角度" : "Choose a comparison perspective"}>{comparisonLenses.map(id => <button type="button" key={id} disabled={!ready} aria-pressed={lens === id} aria-controls={`comparison-${id}`} onClick={() => setLens(id)}>{lensNames[locale][id]}</button>)}</div>
    {comparisonLenses.map(id => <div className="comparison-perspective" id={`comparison-${id}`} key={id} hidden={ready && id !== lens}><h3 className="comparison-lens-name">{lensNames[locale][id]}</h3><div className="comparison-columns">{comparisonCases.map((caseId, index) => { const project = workCaseConnections.find(c => c.id === caseId)!, note = comparisonNotes[locale][id][caseId]; return <article key={caseId}><header><span className="eyebrow">0{index + 1} / {project[locale].title}</span><h4>{note.title}</h4></header><p>{note.body}</p><div className="comparison-next"><span>{zh ? "接着检查" : "NEXT CHECK"}</span><p>{note.next}</p></div><Link href={`${prefix}${project.path}#case-materials-title`}>{zh ? "查看案例与材料" : "Read the case & materials"} ↗</Link><Link className="comparison-tool-link" href={`${prefix}${caseToolPaths[caseId]}`}>{zh ? "进入对应的互动体验" : "Open the related interactive tool"} ↗</Link></article>; })}</div></div>)}
    <Link className="pair-compare-entry" href={`${prefix}/work/project-comparison`}><strong>{zh?"任选两个项目，展开四个角度的对读":"Choose any two projects for a four-perspective reading"} ↗</strong><span>{zh?"九项经历、个人分工和原作路径；可分享选择，也可带走完整提纲。":"Nine projects, contribution notes and source routes, with shareable selections and a complete reading guide."}</span></Link>
  </section>;
}
