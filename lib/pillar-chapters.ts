import type { Locale } from "@/lib/site";
export type PillarTopic="work"|"formula-1"|"gaming"|"life";
type ChapterGroup="overview"|"cases"|"methods"|"race"|"games"|"notes"|"discover"|"further";
const groupLabels:Record<ChapterGroup,Record<Locale,string>>={overview:{en:"Start here",zh:"从这里读起"},cases:{en:"Cases & original work",zh:"案例与原作"},methods:{en:"Methods & experience",zh:"方法与经历"},race:{en:"Race desks",zh:"赛道研究台"},games:{en:"Play & creation",zh:"游戏与创作"},notes:{en:"Notes & reading",zh:"札记与阅读"},discover:{en:"Cities, art & play",zh:"城市、创作与小游戏"},further:{en:"Go further",zh:"继续延伸"}};
const chapters:Record<PillarTopic,readonly (readonly [string,string,string,ChapterGroup])[]>={
 work:[
  ["work-lenses","Start here","从这里读起","overview"],["work-thread","The featured question","本栏主线","overview"],
  ["ocbc-entry-title","OCBC transformation case","OCBC 数字化转型","cases"],["upclose-entry-title","UpClose career exploration","UpClose 职业探索","cases"],["theatre-entry-title","Kopi Decision Theatre","Kopi 决策剧场","cases"],["work-case-connections-title","Nine project routes","九条项目路线","cases"],["exhibition-entry-title","The original-work exhibition","原作展厅","cases"],["case-comparison-title","Compare three methods","三个案例的方法对照","cases"],
  ["requirements-entry-title","Requirements to acceptance","从需求到验收","cases"],["systems-entry-title","Sustainable education","可持续教育项目","cases"],["urban-entry-title","Cities as systems","城市系统项目","cases"],["brand-play-entry-title","F1 × LEGO brand study","F1 × 乐高品牌分析","cases"],["offer-entry-title","Offer Studio","条件组合实验室","cases"],["service-entry-title","Service, scope & cost","服务、范围与成本","cases"],
  ["loom-entry-title","Project Loom","项目编排台","methods"],["bayes-entry-title","Bayes Lens","证据透镜","methods"],["project-fieldbook","Seven project notes","七项项目短档案","methods"],["workflow-notebook","Working-rule experiment","工作流程实验","methods"],["decision-notebook","Decisions revisited","跨领域判断笔记","methods"],["learning-network","Learning network","学习经历","methods"],
  ["work-companion","Terms & examples","术语与例子","further"],["work-media","Watch & read further","影像与延伸阅读","further"],["work-related","Another thread","继续探索","further"],
 ],
 "formula-1":[["formula-1-lenses","Start here","从这里读起","overview"],["formula-1-thread","The featured race","比赛回顾","overview"],["run-in-entry-title","Season Run-in","赛季争冠推演台","race"],["pit-entry-title","Multi-scenario pit wall","多情境决策台","race"],["race-weekend","Weekend desk","比赛周末看板","race"],["race-data-studio","Standings & lap data","积分与单圈数据","race"],["brand-play-entry-title","F1 × LEGO brand study","F1 × 乐高品牌分析","race"],["formula-1-companion","Terms & examples","术语与例子","further"],["formula-1-media","Watch & read further","影像与延伸阅读","further"],["formula-1-related","Another thread","继续探索","further"]],
 gaming:[["gaming-lenses","Start here","从这里读起","overview"],["gaming-thread","The Skyfrond story","碧空之心的故事","overview"],["raid-journal","Raiding & FFLogs","高难与 FFLogs","games"],["game-cabinet","The game shelf","其他游戏档案","games"],["art-invitation-title","Creative notebook","同人创作札记","games"],["edition-entry-title","Edition Atelier","创作装帧工坊","games"],["fishing-windows-title","Legendary fish windows","鱼皇窗口","games"],["gaming-companion","Terms & examples","术语与例子","further"],["gaming-media","Watch & read further","影像与延伸阅读","further"],["gaming-related","Another thread","继续探索","further"]],
 life:[["field-notes","Field notes","生活札记","notes"],["note-anthology","Offline reading edition","离线阅读集","notes"],["note-subscription","Subscribe to notes","订阅札记","notes"],["city-invitation-title","City observatory","城市观察台","discover"],["art-invitation-title","Creative notebook","同人创作札记","discover"],["play-invitation-title","Original game room","原创游戏间","discover"],["time-bridge-entry-title","Cross-city time workspace","跨城时间工作台","discover"],["edition-entry-title","Edition Atelier","创作装帧工坊","discover"],["sound-entry-title","Sound Room","声音实验室","discover"],["orbit-entry-title","Orbit Studio","轨迹绘图室","discover"],["life-companion","Terms & examples","术语与例子","further"],["life-media","Watch & read further","影像与延伸阅读","further"],["life-related","Another thread","继续探索","further"]],
};
export function pillarChapters(topic:PillarTopic,locale:Locale){return chapters[topic].map(([id,en,zh])=>({id,label:locale==="zh"?zh:en}));}
// Select by document order, never by the title or a mutable translated string.
export function activeChapterIndex(tops:readonly number[],offset:number){let current=0;for(let i=0;i<tops.length;i++)if(tops[i]<=offset)current=i;return current;}

export function pillarChapterGroups(topic:PillarTopic,locale:Locale){
 const groups:{id:ChapterGroup;label:string;chapters:{id:string;label:string;index:number}[]}[]=[];
 chapters[topic].forEach(([id,en,zh,group],index)=>{let target=groups.find(g=>g.id===group);if(!target){target={id:group,label:groupLabels[group][locale],chapters:[]};groups.push(target);}target.chapters.push({id,label:locale==="zh"?zh:en,index});});
 return groups;
}
