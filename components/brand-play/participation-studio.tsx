"use client";
import { useState } from "react";
import { entryModes, participationRoutes, type EntryMode } from "@/lib/brand-play";
import { useHydrated } from "@/lib/use-hydrated";
import type { Locale } from "@/lib/site";
export function ParticipationStudio({locale}:{locale:Locale}) {
  const zh=locale==="zh",ready=useHydrated(),[mode,setMode]=useState<EntryMode>("play");
  return <section className="participation-studio" id="participation-studio" aria-labelledby="participation-title">
    <header><p className="eyebrow">{zh?"从原稿，接着想一步":"FROM THE PRESENTATION / A NEXT QUESTION"}</p><h2 id="participation-title" tabIndex={-1} data-reading-section="">{zh?"第一次接触，可以从什么开始？":"Change the first encounter."}</h2><p>{zh?"选一种参与方式，看看第一步做什么、可能带出哪些问题，以及接下来怎样观察。这是根据原稿延伸的网站练习。":"Choose an entry point, then inspect the activity, the question it might create and the behaviour worth observing. This website exercise extends the original presentation."}</p></header>
    <div className="participation-modes" role="group" aria-label={zh?"选择参与方式":"Choose an entry point"}>{entryModes.map(id=><button type="button" key={id} disabled={!ready} aria-pressed={mode===id} onClick={()=>setMode(id)}>{participationRoutes[id][locale].label}</button>)}</div>
    <p className="participation-current" role="status">{zh?"当前起点：":"Entry point: "}{participationRoutes[mode][locale].label}</p>
    {entryModes.map(id=>{const copy=participationRoutes[id][locale];return <div className="participation-route" key={id} hidden={ready&&mode!==id} data-mode={id}><div><h3>{copy.title}</h3><p>{copy.intro}</p><ol>{copy.steps.map((step,index)=><li key={step}><span aria-hidden="true">0{index+1}</span><strong>{step}</strong></li>)}</ol></div><aside><span className="eyebrow">{zh?"值得验证的问题":"A QUESTION TO TEST"}</span><h4>{copy.question}</h4><p>{copy.measure}</p></aside></div>;})}
    <noscript><p>{zh?"这里依次列出三种参与方式，可以直接阅读。":"All three entry points are listed here for reading."}</p></noscript>
  </section>;
}
