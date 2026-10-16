"use client";

import { useHydrated } from "@/lib/use-hydrated";
import { useState } from "react";
import Link from "next/link";
import { decisionLensLabels, decisionNotes, type DecisionLens } from "@/lib/decision-notes";
import type { Locale } from "@/lib/site";

export function DecisionNotebook({ locale }: { locale: Locale }) {
  const ready=useHydrated();
  const [lens,setLens] = useState<DecisionLens>("all"), zh=locale === "zh", prefix=zh?"/zh":"";
  const notes=decisionNotes.filter(note => lens === "all" || note.lens === lens);
  return <section className="decision-notebook" id="decision-notebook" aria-labelledby="decision-notebook-title" data-motion-scene="section">
    <header className="journal-heading"><p className="eyebrow">INFORMATICS → SYSTEMS → MANAGEMENT</p><h2 id="decision-notebook-title">{zh?"换一个场景，再问一遍。":"Different settings. Familiar questions."}</h2><p>{zh?"信息学、系统工程、管理学，也包括生活和游戏。回头看这些经历，我会把几个问题反复拿出来比较：依据够不够，什么时候试，别人能不能接着用。":"Informatics, systems engineering and management; everyday life and games too. Revisiting these experiences, I keep comparing the evidence, the timing of a test and whether someone else can use the result."}</p></header>
    <div className="decision-lenses" aria-label={zh?"按思考角度筛选":"Filter by question"}>{(Object.keys(decisionLensLabels[locale]) as DecisionLens[]).map(id=><button key={id} type="button" disabled={!ready} aria-pressed={lens===id} onClick={()=>setLens(id)}>{decisionLensLabels[locale][id]}</button>)}</div>
    <p className="decision-count" role="status">{zh?`${notes.length} 则笔记 · 2026 年 10 月整理`:`${notes.length} notes · Revisited October 2026`}</p>
    <div className="decision-grid">{notes.map(note=><details key={note.id} className="decision-card"><summary><span className="eyebrow">{note[locale].context}</span><h3>{note[locale].question}</h3><span className="decision-answer">{note[locale].choice}</span><span className="decision-open">{zh?"展开这次判断":"Open the reflection"}<b aria-hidden="true">＋</b></span></summary><div><p>{note[locale].reason}</p><p className="decision-check"><span>{zh?"下次可以这样检查":"A check for next time"}</span>{note[locale].check}</p><Link href={`${prefix}${note.path}`}>{note[locale].link} ↗</Link></div></details>)}</div>
  </section>;
}
