import type { Locale } from "@/lib/site";
export const entryModes = ["play", "build", "collect"] as const;
export type EntryMode = typeof entryModes[number];
type RouteCopy = {label:string;title:string;intro:string;steps:readonly string[];question:string;measure:string};
export const participationRoutes:Record<EntryMode,Record<Locale,RouteCopy>> = {
  play:{
    en:{label:"Play together",title:"Start with a small shared activity.",intro:"For someone new to the sport, try a short racing story with another person before explaining a full Grand Prix.",steps:["Choose a colour","Make a small race","Recognise a team","Ask about a real weekend"],question:"Does the activity make someone curious enough to ask a question of their own?",measure:"Observe participation, spontaneous questions and a voluntary return. A completed activity alone does not establish interest in watching a race."},
    zh:{label:"一起玩",title:"从一件能一起做的小事开始。",intro:"面对还不熟悉赛车的人，可以先一起玩一段简单的比赛故事，再慢慢聊完整的大奖赛。",steps:["挑一种颜色","玩一场小比赛","认出一支车队","问起真实的比赛周末"],question:"活动结束之后，对方会不会自己想问一个问题？",measure:"观察是否参与、主动提问，以及愿不愿意再来一次。做完一次活动，还不能说明已经想看一场比赛。"},
  },
  build:{
    en:{label:"Build and inspect",title:"Let a detail become a question.",intro:"A builder can begin with a shape, an assembly or a team identity. Race knowledge can follow the object rather than precede it.",steps:["Choose a model","Inspect a detail","Find its racing context","Follow a lap or a driver"],question:"Which detail creates a reason to look beyond the model?",measure:"Track the questions a build generates and whether a person chooses to explore the racing reference. Separate building satisfaction from race-viewing behaviour."},
    zh:{label:"搭起来看",title:"让一个细节，带出一个问题。",intro:"喜欢搭建的人，可以先从外形、结构或车队身份入手，再沿着手里的模型去了解赛车。",steps:["选一个模型","留意一处细节","查它在赛车里的用途","接着看一圈或一位车手"],question:"哪个细节，让人想继续了解模型之外的东西？",measure:"记下搭建时产生的问题，看看对方是否主动去查赛车里的对应。搭建的满足感和观赛行为，需要分别观察。"},
  },
  collect:{
    en:{label:"Collect a connection",title:"Begin with a favourite, then widen the view.",intro:"A small collectible can offer a manageable first commitment. The next step is a reason to care about what it represents.",steps:["Pick a favourite","Compare team identities","Learn one story","Choose a next encounter"],question:"Does a favourite object become a connection to the sporting story?",measure:"Look for recognition, reasons for preference and voluntary exploration. Purchasing or completing a collection is a different outcome from becoming a race follower."},
    zh:{label:"从收藏开始",title:"先有一个喜欢的，再多认识一点。",intro:"一件小收藏，可以成为比较轻松的第一次接触。接下来，要让人有理由在意它背后的车队和故事。",steps:["挑一个喜欢的","看看车队各有什么特点","了解一段故事","自己选下一次怎样接触"],question:"喜欢一件东西，会不会让人也想了解它所代表的故事？",measure:"观察能否认出车队、说出偏好的理由，以及是否主动继续了解。购买或集齐一套，与持续关注比赛，是不同的结果。"},
  },
};
export const brandSources = [
  {url:"https://www.lego.com/en-gb/aboutus/news/2024/november/lego&f1-product-announcement",date:"2024-11-21",en:"LEGO: the 2025 product portfolio",zh:"乐高：2025 年产品组合公告"},
  {url:"https://www.lego.com/en-us/aboutus/news/2025/may/lego-f1-drivers-parade",date:"2025-05-04",en:"LEGO: Miami Drivers’ Parade",zh:"乐高：迈阿密车手巡游"},
  {url:"https://www.lego.com/en-us/aboutus/news/2026/june/lego-drivers-parade-british-gp-silverstone-2026",date:"2026-07-03",en:"LEGO: the Silverstone minicar announcement",zh:"乐高：银石迷你赛车公告"},
] as const;
