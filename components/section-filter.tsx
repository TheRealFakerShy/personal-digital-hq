"use client";
import { useEffect, useRef, useState } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import type { Locale } from "@/lib/site";

const labels={
  home:[["Latest","新作"],["Studios","互动体验"],["My story","个人经历"],["Notes","近况随笔"]],
  work:[["Cases","项目案例"],["Simulations","互动推演"],["Notebooks","学习笔记"]],
  "formula-1":[["Timing & film","计时与影像"],["Drive & plan","驾驶与策略"],["Race data","赛事数据"]],
  gaming:[["FFXIV","最终幻想 14"],["Game shelf","游戏档案"],["Play & make","试玩与创作"]],
  life:[["Journal","随笔"],["City life","城市生活"],["Studios","创作与声音"]],
  explore:[["Directory","全站索引"],["New releases","近期作品"],["Reading","文章"],["Tools","工具与展览"]]
};
type Topic=keyof typeof labels;

// Markers separate the server-rendered sections without adding layout wrappers.
// Keep every widget mounted so filters do not discard an unfinished experiment.
export function SectionFilter({topic,locale}:{topic:Topic;locale:Locale}){
  const root=useRef<HTMLElement>(null),ready=useHydrated(),zh=locale==="zh";
  const [choice,select]=useState(0);
  const options=[zh?"全部":"All",...labels[topic].map(v=>v[zh?1:0]),...(["home","explore"].includes(topic)?[]:[zh?"延伸阅读":"Further reading"])];
  useEffect(()=>{
    const node=root.current;
    if(!node||!choice)return;
    let group="";
    const excluded:Element[]=[];
    for(let item=node.nextElementSibling;item;item=item.nextElementSibling){
      if(item.matches("template[data-slice]")){
        group=item.getAttribute("data-slice")??"";
      }else if(group&&!group.split(" ").includes(String(choice))){
        item.setAttribute("data-omitted","");
        excluded.push(item);
      }
    }
    function clear(){
      excluded.forEach(item=>item.removeAttribute("data-omitted"));
    }
    function reveal(target:Element|null){
      if(target?.closest("[data-omitted]")){
        clear();
        select(0);
        return true;
      }
    }
    function follow(event:MouseEvent){
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
      const link=event.target instanceof Element?event.target.closest("a"):null;
      if(link?.origin===location.origin&&link.pathname===location.pathname&&link.hash)reveal(document.getElementById(link.hash.slice(1)));
    }
    function sync(){
      const el=document.getElementById(location.hash.slice(1));
      if(reveal(el))el?.scrollIntoView();
    }
    function reset(){clear();select(0);}
    window.addEventListener("hashchange",sync);
    window.addEventListener("show-page-sections",reset);
    document.addEventListener("click",follow,true);
    return ()=>{
      clear();
      window.removeEventListener("hashchange",sync);
      window.removeEventListener("show-page-sections",reset);
      document.removeEventListener("click",follow,true);
    };
  },[choice]);
  return <nav className="section-filter" ref={root} hidden={!ready} aria-label={zh?"按主题浏览":"Browse by topic"}>
    <span>{zh?"筛选本页":"On this page"}</span>
    {options.map((text,i)=><button key={i} aria-pressed={choice===i} onClick={()=>select(i)}>{text}</button>)}
  </nav>;
}
