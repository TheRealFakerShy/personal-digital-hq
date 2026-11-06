"use client";
import {TimeBridgeInvitation} from "@/components/life/time-bridge-invitation";

import Link from "next/link";
import { WalkWorkbook } from "@/components/life/walk-workbook";
import { useState } from "react";
import { SaveReading } from "@/components/reading-list";
import { NoteArt } from "@/components/life/note-art";
import { singaporeScenes, singaporeTitle, singaporeTopics, type SingaporeTopic } from "@/lib/singapore-chapter";
import { useHydrated } from "@/lib/use-hydrated";
import type { Locale } from "@/lib/site";
export function SingaporeChapter({locale}:{locale:Locale}){
 const zh=locale==="zh",prefix=zh?"/zh":"",ready=useHydrated(),[topic,setTopic]=useState<SingaporeTopic>("all");
 const labels=zh?{all:"这一年的几条线",learning:"课堂与项目",everyday:"街头与日常",making:"创作与尝试"}:{all:"All chapters",learning:"Learning & projects",everyday:"Streets & ordinary days",making:"Making & trying"};
 return <article className="singapore-chapter"><header className="singapore-hero" data-motion-scene="hero"><div><Link href={`${prefix}/life`}>← {zh?"生活与随笔":"Life & Notes"}</Link><p className="eyebrow">SINGAPORE / 2026 / NUS</p><h1>{singaporeTitle[locale]}</h1><p>{zh?"谈判、项目、步行和晚饭。来新加坡读书之后，课堂与日常之间，也慢慢有了很多可以接着讲的故事。":"Negotiation, projects, long walks and dinner plans. Studying in Singapore has given me several stories to keep, inside and beyond the classroom."}</p><SaveReading locale={locale} kind="singapore-chapter"/><a href="#walk-workbook">{zh?"打开城市观察手记":"Open the city worksheet"} ↓</a></div><div className="singapore-cover" aria-hidden="true"><NoteArt motif="cities"/><span>01° N / 103° E</span><strong>{zh?"课堂之外，城市之中。":"A classroom. A city. A day."}</strong></div></header>
 <section id="singapore-chapters" aria-labelledby="singapore-index-title"><header className="singapore-index-heading"><div><p className="eyebrow">{zh?"几段经历，几种读法":"SEVERAL EXPERIENCES / SEVERAL WAYS IN"}</p><h2 id="singapore-index-title">{zh?"从一件具体的事开始。":"Begin with something particular."}</h2></div><div className="singapore-filters" role="group" aria-label={zh?"选择新加坡专题":"Choose Singapore chapters"}>{singaporeTopics.map(id=><button type="button" key={id} disabled={!ready} aria-pressed={topic===id} onClick={()=>setTopic(id)}>{labels[id]}</button>)}</div></header><p className="singapore-count" role="status">{zh?`正在看 ${topic==="all"?singaporeScenes.length:singaporeScenes.filter(s=>s.topic===topic).length} 段经历`:`Showing ${topic==="all"?singaporeScenes.length:singaporeScenes.filter(s=>s.topic===topic).length} chapters`}</p>
 <nav className="singapore-jump" aria-label={zh?"跳到一段经历":"Jump to a chapter"}><ol>{singaporeScenes.map((scene,i)=><li key={scene.id} hidden={topic!=="all"&&scene.topic!==topic}><a className="singapore-jump-link" href={`#singapore-${scene.id}`}><span>{String(i+1).padStart(2,"0")}</span>{scene[locale].title}</a></li>)}</ol></nav>
 <div className="singapore-scenes">{singaporeScenes.map((scene,i)=><section className="singapore-scene" key={scene.id} hidden={topic!=="all"&&scene.topic!==topic} aria-labelledby={`singapore-${scene.id}`}><div className="singapore-scene-art"><span>{String(i+1).padStart(2,"0")}</span><NoteArt motif={scene.motif}/></div><div><p className="eyebrow">{scene[locale].period}</p><h3 tabIndex={-1} id={`singapore-${scene.id}`}>{scene[locale].title}</h3>{scene[locale].body.map(p=><p key={p}>{p}</p>)}<Link href={`${prefix}${scene.path}`}>{scene[locale].link} ↗</Link><a className="singapore-index-return" href="#singapore-index-title">{zh?"回到章节目录 ↑":"Back to the chapter index ↑"}</a></div></section>)}</div></section>
 <WalkWorkbook locale={locale} />
 <TimeBridgeInvitation locale={locale}/>
 <aside className="singapore-onward"><h2>{zh?"再往里读一点。":"Keep following a thread."}</h2><Link href={`${prefix}/life#field-notes`}>{zh?"翻阅全部生活札记":"Browse all field notes"} ↗</Link><Link href={`${prefix}/work/negotiation`}>{zh?"从课堂谈判，读到项目复盘":"From a negotiation to a project reflection"} ↗</Link><Link href={`${prefix}/exhibition`}>{zh?"从课堂原型，走进原作展厅":"From a classroom interface into the exhibition"} ↗</Link><p>{zh?"这页记录已发生的经历与此刻的回看，后续会继续补进新的故事。":"This chapter brings together past experiences and present-day reflections, with room for the next story."}</p></aside></article>;
}
