import type { Locale } from "@/lib/site";
export type PillarTopic="work"|"formula-1"|"gaming"|"life";
const chapters:Record<PillarTopic,readonly (readonly [string,string,string])[]>={
 work:[
  ["work-lenses","Start here","从这里读起"],["work-thread","The featured question","本栏主线"],
  ["theatre-entry-title","Kopi Decision Theatre","Kopi 决策剧场"],["work-case-connections-title","Connected cases","案例之间"],["case-comparison-title","Compare three methods","三个案例的方法对照"],
  ["requirements-entry-title","Requirements to acceptance","从需求到验收"],["systems-entry-title","Sustainable education","可持续教育项目"],["urban-entry-title","Cities as systems","城市系统项目"],["service-entry-title","Service, scope & cost","服务、范围与成本"],
  ["project-fieldbook","Seven project notes","七项项目短档案"],["workflow-notebook","Working-rule experiment","工作流程实验"],["decision-notebook","Decisions revisited","跨领域判断笔记"],["learning-network","Learning network","学习经历"],
  ["work-companion","Terms & examples","术语与例子"],["work-media","Watch & read further","影像与延伸阅读"],["work-related","Another thread","继续探索"],
 ],
 "formula-1":[["formula-1-lenses","Start here","从这里读起"],["formula-1-thread","The featured race","比赛回顾"],["pit-entry-title","Multi-scenario pit wall","多情境决策台"],["race-weekend","Weekend desk","比赛周末看板"],["race-data-studio","Standings & lap data","积分与单圈数据"],["formula-1-companion","Terms & examples","术语与例子"],["formula-1-media","Watch & read further","影像与延伸阅读"],["formula-1-related","Another thread","继续探索"]],
 gaming:[["gaming-lenses","Start here","从这里读起"],["gaming-thread","The Skyfrond story","碧空之心的故事"],["raid-journal","Raiding & FFLogs","高难与 FFLogs"],["game-cabinet","The game shelf","其他游戏档案"],["art-invitation-title","Creative notebook","同人创作札记"],["fishing-windows-title","Legendary fish windows","鱼皇窗口"],["gaming-companion","Terms & examples","术语与例子"],["gaming-media","Watch & read further","影像与延伸阅读"],["gaming-related","Another thread","继续探索"]],
 life:[["field-notes","Field notes","生活札记"],["note-anthology","Offline reading edition","离线阅读集"],["note-subscription","Subscribe to notes","订阅札记"],["city-invitation-title","City observatory","城市观察台"],["art-invitation-title","Creative notebook","同人创作札记"],["play-invitation-title","Two original games","两款原创小游戏"],["life-companion","Terms & examples","术语与例子"],["life-media","Watch & read further","影像与延伸阅读"],["life-related","Another thread","继续探索"]],
};
export function pillarChapters(topic:PillarTopic,locale:Locale){return chapters[topic].map(([id,en,zh])=>({id,label:locale==="zh"?zh:en}));}
// Select by document order, never by the title or a mutable translated string.
export function activeChapterIndex(tops:readonly number[],offset:number){let current=0;for(let i=0;i<tops.length;i++)if(tops[i]<=offset)current=i;return current;}
