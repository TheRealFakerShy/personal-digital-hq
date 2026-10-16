import { lifeNotes } from "@/lib/life-notes";
import { publishedContent } from "@/lib/published-content";
import { readingGuides } from "@/lib/reading-guides";
import { hrefFor, navigation, routes, type Locale } from "@/lib/site";

export type NavigationEntry = { id: string; href: string; title: string; detail: string; category: string; keywords: string; featured?: boolean };
export function navigationEntries(locale: Locale): NavigationEntry[] {
  const zh = locale === "zh", other = zh ? "en" : "zh", prefix = zh ? "/zh" : "";
  const entries: NavigationEntry[] = [
    { id: "home", href: hrefFor(locale), title: navigation[locale].home, detail: "Ronaldo Li / Jinglin Li / 李京霖", category: zh ? "页面" : "Page", keywords: "home 首页 主页" },
    ...routes.map(route => ({ id: route, href: hrefFor(locale, route), title: navigation[locale][route], detail: route === "about" ? (zh ? "背景、经历与人物侧写" : "Background, experience and perspectives") : navigation[other][route], category: zh ? "页面" : "Page", keywords: `${navigation[other][route]} ${route} ${route === "about" ? "profile 简介 教育 经历" : ""}` })),
    { id: "explore", href: `${prefix}/explore`, title: zh ? "探索全部内容" : "Explore all stories", detail: zh ? "案例、概念、主题路线与阅读清单" : "Stories, concepts, trails and your reading list", category: zh ? "探索" : "Explore", keywords: "explore atlas 探索 图谱", featured: true },
    { id: "portrait", href: `${prefix}/about#portrait`, title: zh ? "人物侧写" : "A portrait in four perspectives", detail: zh ? "从四种视角认识我" : "Meet the person behind the work", category: zh ? "人物" : "Profile", keywords: "portrait 人物侧写 系统思考 策略解读 持续精进 日常观察", featured: true },
    ...publishedContent.flatMap(item => [{ id: `story-${item.id}`, href: `${prefix}${item.path}`, title: item[locale][0], detail: item[locale][2], category: zh ? "故事 / 案例" : "Story / Study", keywords: `${item[other].join(" ")} ${item.id} ${item.id === "gaming" ? "Skyfrond 碧空之心 鱼皇 捕鱼 FF14 FFXIV" : item.id === "formula-1" ? "F1 Hungary 2019 匈牙利 汉密尔顿 维斯塔潘" : "Kopi Co 咖啡 小组 原型"}`, featured: item.id === "work" }, ...readingGuides[item.id].map(([id, en, cn]) => ({ id: `section-${id}`, href: `${prefix}${item.path}#${id}`, title: zh ? cn : en, detail: item[locale][0], category: zh ? "章节 / 实验" : "Section / Experiment", keywords: `${en} ${cn} ${item.id} ${id} ${id === "strategy-desk" ? "compare comparison A B 对比 策略" : id === "probability-title" ? "probability 概率 RNG 随机" : ""}`, featured: id === "strategy-desk" || id === "probability-title" }))]),
    ...([ ["constraints", "Constraints", "约束"], ["evidence", "Evidence", "证据"], ["uncertainty", "Uncertainty", "不确定性"], ["trade-offs", "Trade-offs", "权衡"], ["iteration", "Iteration", "迭代"], ["boundaries", "Model boundaries", "模型边界"] ] as const).map(([id, en, cn]) => ({ id: `concept-${id}`, href: `${prefix}/explore#concept=${id}`, title: zh ? cn : en, detail: zh ? "互动概念图 · 关联三个案例" : "Concept atlas · connections across three cases", category: zh ? "概念" : "Concept", keywords: `${en} ${cn} concept 概念图 图谱` })),
    ...(["english", "chinese"] as const).map(edition => ({ id: `cv-${edition}`, href: `${prefix}/cv/${edition}`, title: edition === "english" ? (zh ? "英文简历" : "English CV") : (zh ? "中文简历" : "Chinese CV"), detail: zh ? "简历阅读版 · 2026.08.06" : "CV reading edition · 6 August 2026", category: zh ? "简历" : "CV", keywords: `CV résumé resume 简历 ${edition} ${edition === "english" ? "英文简历 English CV" : "中文简历 Chinese CV"}`, featured: edition === (zh ? "chinese" : "english") })),
    { id: "personal-tours", href: `${prefix}/about#personal-tours`, title: zh ? "人物导览" : "Personal tours", detail: zh ? "做事、判断与精进：三条认识我的路线" : "Three ways into my work, decisions and interests", category: zh ? "人物" : "Profile", keywords: "personal tour interest 人物 导览 兴趣", featured: true },
    { id: "requirements-case", href: `${prefix}/work/requirements-to-rules`, title: zh ? "工作案例：需求到验收" : "Work case: requirements to acceptance", detail: zh ? "杭州慧智经历与独立方法演示" : "Huizhi experience and an independent method demonstration", category: zh ? "案例" : "Case", keywords: "requirements workflow 需求 字段 验收 慧智" },
    { id: "fishing-windows", href: `${prefix}/gaming/fish-watch`, title: zh ? "鱼皇时钟" : "Legendary fish watch", detail: zh ? "36 条鱼皇与我的最新目标" : "36 legendary fish and my remaining targets", category: zh ? "游戏" : "Gaming", keywords: "fishing windows Skyfrond 鱼糕 碧空之心 捕鱼 窗口 时钟" },
    { id: "raid-journal", href: `${prefix}/gaming#raid-journal`, title: zh ? "高难与 FFLogs" : "Raiding & FFLogs", detail: "TheFakerShy · FFXIV", category: zh ? "游戏" : "Gaming", keywords: "raiding logs ranged 远敏 高难 绝本" },
    { id: "inquiry", href: `${prefix}/contact#inquiry-desk`, title: zh ? "咨询工作台" : "Inquiry desk", detail: zh ? "合作、机会与邮件草稿" : "Collaboration, opportunities and an email draft", category: zh ? "交流" : "Contact", keywords: "email mail inquiry feedback 联系 邮件 反馈 咨询" },
    { id: "workflow", href: `${prefix}/work#workflow-notebook`, title: zh ? "从需求到验收" : "From requirements to acceptance", detail: zh ? "一个可交互的工作方法演示" : "An interactive working-method demonstration", category: zh ? "实验" : "Experiment", keywords: "workflow rules acceptance 需求 验收 流程 规则" },
    { id: "race-explorer", href: `${prefix}/formula-1/telemetry`, title: zh ? "F1 选站与选圈研究台" : "Race & lap explorer", detail: zh ? "两站八圈起步，可按需读取历史比赛" : "Two races, eight included laps and on-demand history", category: "F1", keywords: "telemetry race lap sector 数据 遥测 分段 选圈 选站", featured: true },
    { id: "prototype", href: `${prefix}/work/kopi-and-co#kopi-live-heading`, title: zh ? "亲手操作 Kopi 原型" : "Try the Kopi prototype", detail: zh ? "小组终稿，三屏业务交互" : "The submitted three-screen group prototype", category: zh ? "作品" : "Work", keywords: "Kopi live prototype demo 原型 演示 小组 终稿" },
    ...lifeNotes.map(note => ({id:`note-${note.slug}`,href:`${prefix}${note.href}`,title:note[locale].title,detail:note[locale].deck,category:zh?"生活札记":"Field note",keywords:`${note[other].title} ${note.motif} Singapore 新加坡 生活 随笔`,featured:note.motif==="tower"})),
    {id:"layer-game",href:`${prefix}/life/play`,title:zh?"再搭一层":"One More Layer",detail:zh?"原创搭塔小游戏，八层挑战":"An original eight-layer stacking game",category:zh?"互动":"Play",keywords:"game play mini game stacking 游戏 小游戏 搭塔 意面",featured:true},
    {id:"decision-notebook",href:`${prefix}/work#decision-notebook`,title:zh?"跨领域判断笔记":"Decisions across disciplines",detail:zh?"六则工作、课堂、生活与游戏复盘":"Six reflections across work, learning, life and play",category:zh?"学习":"Learning",keywords:"judgment decisions notebook 跨课程 判断 复盘 笔记"},
    {id:"game-cabinet",href:`${prefix}/gaming#game-cabinet`,title:zh?"其他游戏档案":"The game shelf",detail:"Plague Inc. / CatLife",category:zh?"游戏":"Gaming",keywords:"Plague CatLife 瘟疫公司 模拟游戏 成就 BrainRent"},
    {id:"art-notebook",href:`${prefix}/gaming/art-notebook`,title:zh?"创作札记：从角色到场景":"Creative notebook: character to scene",detail:zh?"讲师、鲶鱼精和魔罩的作品展览":"The lecturer, catfish mage and Manaward gallery",category:zh?"创作":"Creative",keywords:"Hrothgar Namazu art 硌狮族 鲶鱼精 讲师 魔罩 同人",featured:true},
    {id:"content-directory",href:`${prefix}/explore#content-library`,title:zh?"全部内容目录":"The complete content directory",detail:zh?"按兴趣筛选、查找全部作品和札记":"Filter and search the full collection",category:zh?"探索":"Explore",keywords:"collection directory all 目录 全部 内容"},
    { id: "fishing-notebook", href: `${prefix}/gaming/fish-watch#fishing-notebook`, title: zh ? "出钓手记" : "Fishing notebook", detail: zh ? "记录、复盘与备份" : "Notes, review and backups", category: zh ? "游戏" : "Gaming", keywords: "fishing journal notebook 捕鱼 手记 记录 复盘" },
    { id: "race-data", href: `${prefix}/formula-1#race-data-studio`, title: zh ? "F1 积分与单圈遥测" : "F1 standings & lap telemetry", detail: zh ? "新加坡 2026 · 赛后数据研究室" : "Singapore 2026 · post-race data studio", category: "F1", keywords: "leaderboard standings telemetry speed throttle brake 积分榜 遥测 圈速 数据", featured: true },
    { id: "race-weekend", href: `${prefix}/formula-1#race-weekend`, title: zh ? "比赛周末看板" : "Race weekend desk", detail: zh ? "时区、赛程与赛后结果" : "Time zones, sessions and post-race results", category: zh ? "F1" : "F1", keywords: "calendar schedule OpenF1 podium 赛程 赛历 周末 新闻 赛果 日历" },
    { id: "learning", href: `${prefix}/work#learning-network`, title: zh ? "学习经历" : "Learning network", detail: zh ? "信息学、系统工程与管理学" : "Informatics, systems engineering and management", category: zh ? "学习" : "Learning", keywords: "NUS Cornell Indiana school university 学校 课程 学习 教育" },
    { id: "reading-list", href: `${prefix}/explore#reading-list`, title: zh ? "稍后阅读清单" : "Your reading list", detail: zh ? "查看和整理收藏的故事" : "Keep stories for another visit", category: zh ? "探索" : "Explore", keywords: "saved bookmark 阅读 清单 收藏" },
    { id: "trails", href: `${prefix}/explore#reading-trails-title`, title: zh ? "主题阅读路线" : "Themed reading trails", detail: zh ? "跟随一个问题，穿过三个现场" : "Follow a question through three arenas", category: zh ? "探索" : "Explore", keywords: "trails routes 阅读 路线 主题" },
  ];
  return entries;
}

export function normalizeQuery(value: string) { return value.normalize("NFKD").replace(/\p{M}/gu, "").toLocaleLowerCase().trim(); }
export function searchNavigation(entries: NavigationEntry[], query: string) {
  const normalized = normalizeQuery(query.slice(0, 160)), tokens = normalized.split(/\s+/).filter(Boolean);
  if (!tokens.length) return entries.filter(entry => entry.featured);
  return entries.map((entry, order) => {
    const title = normalizeQuery(entry.title), text = normalizeQuery(`${entry.title} ${entry.detail} ${entry.category} ${entry.keywords}`);
    const score = tokens.every(token => text.includes(token)) ? (title === normalized ? 100 : title.startsWith(normalized) ? 70 : title.includes(normalized) ? 50 : 10) : 0;
    return { entry, score, order };
  }).filter(item => item.score > 0).sort((a, b) => b.score - a.score || a.order - b.order).map(item => item.entry);
}
