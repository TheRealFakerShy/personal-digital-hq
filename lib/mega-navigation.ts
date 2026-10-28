import type { Locale, RouteKey } from "@/lib/site";
export const megaIds = ["work", "formula-1", "gaming", "life"] as const;
export type MegaId = typeof megaIds[number];
type Copy = readonly [string, string];
type Entry = { path: string; en: Copy; zh: Copy };
type Group = { en: string; zh: string; links: readonly Entry[] };
type Panel = { en: Copy; zh: Copy; groups: readonly Group[]; feature: Entry };
const entry = (path: string, en: Copy, zh: Copy): Entry => ({ path, en, zh });
export const megaPanels: Record<MegaId, Panel> = {
  work: { en:["Questions into decisions.","Projects, original material and experiments from engineering to management."],zh:["从问题出发，把方案做实。","从工程到管理，沿着项目、原作与互动实验，看看我怎样分析和推进工作。"],groups:[
    {en:"Read a case",zh:"项目与案例",links:[entry("/work/kopi-and-co",["Kopi & Co","Three screens for a Monday decision"],["Kopi & Co","三屏原型，帮助周一决策"]),entry("/work/negotiation",["Negotiation revisited","A classroom exercise at NUS, revisited"],["谈判与条件组合","回看 NUS 的一次小组谈判"]),entry("/work/urban-systems",["City systems","Original figures, bikes and place branding"],["城市系统","原图展陈、单车与街区品牌"])]},
    {en:"Follow the method",zh:"方法与过程",links:[entry("/work/project-comparison",["Read two projects together","Nine projects, four perspectives, complete guides"],["项目对读台","九项经历、四个角度与完整提纲"]),entry("/work/requirements-to-rules",["Requirements into rules","Definitions, changes and acceptance"],["从需求到规则","定义、变更与验收"]),entry("/work/sustainable-education",["Sustainable education","CUSD, coordination and life-cycle thinking"],["可持续教育","CUSD、团队协调与生命周期"]),entry("/work/service-planning",["Plan a delivery","Dependencies, people and resources"],["安排一次交付","依赖、人手与资源"])]},
  ],feature:entry("/work/offer-studio",["More than a price.","Build a complete offer, pin two versions and inspect both sides’ priorities."],["把条件，一起放上桌。","组合完整提案，固定两版，对照双方各自看重什么。"] )},
  "formula-1": {en:["Read beyond the result.","Explore race decisions, timing and the signals inside a lap."],zh:["从赛果，继续往里看。","回看策略、比较数据，也留意一个单圈里的细微变化。"],groups:[
    {en:"Race and strategy",zh:"比赛与策略",links:[entry("/formula-1",["Formula 1 overview","Race weekends, standings and studies"],["一级方程式总览","比赛周末、积分与研究"]),entry("/formula-1/the-cost-of-a-stop",["The cost of a stop","Hungary 2019, position and pace"],["一次进站的代价","2019 匈牙利站的位置与速度"]),entry("/formula-1/pit-wall",["The scenario pit wall","Compare plans across possible conditions"],["多情境决策台","换一组条件，再看策略选择"])]},
    {en:"Look closer",zh:"数据与复盘",links:[entry("/life/start-sequence",["Start Sequence","An original five-round start game"],["起步时刻","五回合的原创起步小游戏"]),entry("/formula-1/telemetry",["Lap explorer","Signals, intervals and replay"],["单圈研究台","信号、区间与回放"]),entry("/life/notes/after-the-chequered-flag",["After the chequered flag","Following a race around a busy day"],["没看直播，也想看明白","忙碌日子里的观赛与复盘"])]},
  ],feature:entry("/formula-1/telemetry",["Two laps. Several ways to look.","Start with the curves, then inspect the coverage behind a selected interval."],["两圈数据，几种读法。","从曲线开始，再看看所选区间的信号与采样覆盖。"] )},
  gaming: {en:["Practice, chance and another world.","Raid preparation, legendary fish and a little creative detour."],zh:["练习、运气，还有另一个世界。","从高难准备到鱼皇窗口，也给角色创作留一点位置。"],groups:[
    {en:"Inside Eorzea",zh:"艾欧泽亚里",links:[entry("/gaming/gear-lab",["Prism XIV gear workbench","Synced stats and portable gear projects"],["折光配装工作台","同步属性、候选配装与可迁移项目"]),entry("/gaming/raid-desk",["Raid preparation","CN guides and party agreements"],["高难准备台","国服攻略与队内约定"]),entry("/gaming#raid-journal",["Raiding and FFLogs","Jobs, practice and log review"],["高难与 FFLogs","职业、练习和日志复盘"]),entry("/gaming/art-notebook",["Creative exhibition","Three images and nine detail studies"],["创作展览","三幅画，九处画面细读"])]},
    {en:"Follow a window",zh:"等一个窗口",links:[entry("/gaming/fish-watch",["Legendary fish watch","Windows, a watchlist and session plans"],["鱼皇时钟","窗口、关注清单与行程规划"]),entry("/gaming/windows-and-chance",["The Skyfrond story","Preparation meets a little luck"],["碧空之心的故事","准备之后，还要等一口"]),entry("/gaming#game-cabinet",["Beyond Eorzea","Other games and progress records"],["艾欧泽亚之外","其他游戏与进度记录"])]},
  ],feature:entry("/gaming/art-notebook",["Let a character become a scene.","Enter the gallery, then choose a detail beside the original."],["让角色，走进另一个画面。","先看完整作品，再点选局部，对照画面慢慢读。"] )},
  life: {en:["A city, a classroom, an ordinary day.","Singapore notes, small experiments and the details worth returning to."],zh:["一座城，一间教室，一天的日常。","在新加坡读书、生活，也把那些值得记下的小事留下来。"],groups:[
    {en:"Singapore, 2026",zh:"新加坡 · 2026",links:[entry("/life/singapore",["A Singapore chapter","A year across classrooms and streets"],["在新加坡的这一年","从课堂，走到街头"]),entry("/life/notes/bugis-beyond-the-price",["From S$25 to S$20","A real negotiation in Bugis"],["从 25 新币，谈到 20 新币","Bugis 的一次真实谈判"]),entry("/life",["All field notes","Browse, search and make a reading edition"],["全部生活札记","翻阅、检索与自选阅读集"])]},
    {en:"Explore and play",zh:"观察与动手",links:[entry("/life/city-observatory",["City observatory","Weather, daylight and two local clocks"],["城市观察台","天气、日光与两地时钟"]),entry("/life/play",["Original mini-games","Stack, solve and try a racing start"],["原创小游戏","搭塔、解谜，再试一次赛车起步"]),entry("/life#note-anthology",["An offline reading edition","Select notes, language and order"],["札记离线阅读集","选篇、选语言，再排个顺序"])]},
  ],feature:entry("/life/notes/old-projects-new-questions",["Read earlier work with new questions.","From Singapore, return to Cornell projects and the checks worth carrying forward."],["带着新问题，再读旧作业。","在新加坡回看康奈尔项目，留下值得继续问的具体问题。"] )},
};
export const isMegaId = (id: RouteKey): id is MegaId => megaIds.some(value => value === id);
export const megaPath = (locale: Locale, path: string) => `${locale === "zh" ? "/zh" : ""}${path}`;

