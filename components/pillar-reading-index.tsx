"use client";
import { useEffect, useRef, useState } from "react";
import { activeChapterIndex, pillarChapters, type PillarTopic } from "@/lib/pillar-chapters";
import type { Locale } from "@/lib/site";
export function PillarReadingIndex({topic,locale}:{topic:PillarTopic;locale:Locale}){
 const chapters=pillarChapters(topic,locale),zh=locale==="zh",[active,setActive]=useState<number|null>(null),root=useRef<HTMLElement>(null);
 useEffect(()=>{
  const shell=root.current,header=document.querySelector<HTMLElement>(".site-header");if(!shell)return;
  const sections=pillarChapters(topic,locale),targets=sections.map(s=>document.getElementById(s.id));let frame=0;
  function measure(){frame=0;const offset=(header?.getBoundingClientRect().bottom??0)+20;setActive(activeChapterIndex(targets.map(t=>t?.getBoundingClientRect().top??Infinity),offset));}
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(measure);},observer=new ResizeObserver(schedule);
  const article=shell.closest("article");if(article)observer.observe(article);if(header)observer.observe(header);
  window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule);window.addEventListener("hashchange",schedule);schedule();
  return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);window.removeEventListener("hashchange",schedule);};
 },[topic,locale]);
 return <nav ref={root} className="pillar-reading-index pillar-chapter-index" aria-label={zh?"本页导览":"On this page"}><div className="pillar-index-shortcuts"><a href={`#${chapters[0].id}`}>{zh?"从这里读起":"Start here"}</a><a href={`#${topic}-media`}>{zh?"影像与延伸阅读":"Watch & read further"}</a><a href={`#${topic}-related`}>{zh?"继续探索":"Explore another thread"}</a></div><details><summary><span>{zh?"完整章节目录":"All sections"} <small>{chapters.length}</small></span><span className="pillar-current-section">{active===null?(zh?"选择一节，直接跳转":"Choose a section to jump to"):`${String(active+1).padStart(2,"0")} / ${chapters[active].label}`}</span></summary><ol>{chapters.map((chapter,index)=><li key={chapter.id}><a href={`#${chapter.id}`} aria-current={active===index?"location":undefined}><span aria-hidden="true">{String(index+1).padStart(2,"0")}</span>{chapter.label}</a></li>)}</ol></details></nav>;
}
