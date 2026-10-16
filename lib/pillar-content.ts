import type { Locale, RouteKey } from "@/lib/site";

export const pillarIds = ["work", "formula-1", "gaming", "life"] as const;
export type PillarId = (typeof pillarIds)[number];

type Lens = { title: string; body: string };
type RelatedPath = { route: RouteKey; description: string };

export type PillarContent = {
  id: PillarId;
  locale: Locale;
  overline: string;
  title: string;
  thesis: string;
  introduction: readonly string[];
  lensesHeading: string;
  lenses: readonly Lens[];
  thread: { marker: string; title: string; body: string; note: string; href?: string; cta?: string };
  relatedHeading: string;
  related: readonly RelatedPath[];
  metadata: { title: string; description: string };
  variant: PillarId;
  ui: { lensesOverline: string; evidenceNote: string; relatedOverline: string; instrumentation: string };
};

const en = {
  work: {
    id: "work", locale: "en", overline: "01 / Decisions", title: "Work & Learning", thesis: "Turn complexity into choices that can be understood, tested, and used.",
    introduction: ["Cornell MEng and NUS MiM form two parts of the lens here: systems and engineering meet strategy and management.", "The interest is not complexity for its own sake. It is the discipline of defining a problem, making constraints visible, and carrying evidence toward a useful decision."],
    lensesHeading: "A decision-oriented practice", lenses: [{ title: "Frame the system", body: "Start with relationships, constraints, and the decision that actually needs to be made." }, { title: "Separate signal", body: "Distinguish what the evidence supports from what remains assumption or interpretation." }, { title: "Make it usable", body: "Translate analysis into a choice another person can inspect, challenge, and act on." }],
    thread: { marker: "Representative thread / academic case study", title: "Kopi & Co: three outlets, one Monday decision", body: "An exploration of how a fixed dataset can be structured into an operating view, then used to reason about one constrained decision.", note: "Disclosure: this is an academic prototype and case-study exploration. It is not presented as client work or as evidence of a demonstrated commercial outcome.", href: "/work/kopi-and-co", cta: "Read the case study" },
    relatedHeading: "Continue through the HQ", related: [{ route: "formula-1", description: "See evidence and consequence under race conditions." }, { route: "gaming", description: "Follow iteration from execution to understanding." }, { route: "life", description: "Return to attention, place, and everyday texture." }, { route: "about", description: "Read the public identity behind the four signals." }],
    metadata: { title: "Work & Learning", description: "Systems, strategy, learning, and decision-making through Ronaldo Li’s Work & Learning lens." }, variant: "work", ui: { lensesOverline: "Editorial lenses", evidenceNote: "Evidence and disclosure note", relatedOverline: "Related paths", instrumentation: "INPUT / CHOICE" },
  },
  "formula-1": {
    id: "formula-1", locale: "en", overline: "02 / Race context", title: "Formula 1", thesis: "The finishing order is only the beginning of race analysis.",
    introduction: ["Pace becomes meaningful through strategy, engineering, consequence, and championship context.", "This room is for reading a race in layers: establishing what is confirmed, observing what changed, testing judgment against available evidence, and marking interpretation honestly."],
    lensesHeading: "Read the race in sequence", lenses: [{ title: "Confirmed", body: "Begin with facts that can be established without stretching the evidence." }, { title: "Observed", body: "Describe the on-track pattern before assigning a cause or verdict." }, { title: "Interpreted", body: "Connect pace, choices, and consequence while keeping judgment visibly separate from fact." }],
    thread: { marker: "Race study / interactive strategy", title: "The cost of a stop.", body: "Read the Hungary 2019 strategic turning point, then change the assumptions at an interactive pit wall: pace, pit loss, traffic, and time remaining.", note: "Official race reports establish the history. The editable model is an illustrative experiment, not telemetry or a prediction.", href: "/formula-1/the-cost-of-a-stop", cta: "Read and take the pit wall" },
    relatedHeading: "Continue through the HQ", related: [{ route: "work", description: "Move from race decisions to systems and usable choices." }, { route: "gaming", description: "Compare iteration and shared execution." }, { route: "life", description: "Widen the aperture beyond performance." }, { route: "now", description: "See the current public snapshot." }],
    metadata: { title: "Formula 1", description: "Formula 1 analysis through pace, strategy, evidence, engineering, and championship context." }, variant: "formula-1", ui: { lensesOverline: "Editorial lenses", evidenceNote: "Evidence and disclosure note", relatedOverline: "Related paths", instrumentation: "S1 / S2 / S3" },
  },
  gaming: {
    id: "gaming", locale: "en", overline: "03 / Iteration", title: "Gaming", thesis: "A first clear proves completion. Understanding begins with what the next pull reveals.",
    introduction: ["TheFakerShy is the long-running gaming identity behind this room. Final Fantasy XIV high-end PvE provides the approved representative field: repeated practice, encounter structure, and shared execution.", "Gaming belongs here as a serious system for learning and mastery—where individual preparation has to become a reliable group performance."],
    lensesHeading: "From attempt to mastery", lenses: [{ title: "Read the encounter", body: "Break a complex sequence into phases, responsibilities, and recoverable decisions." }, { title: "Repeat deliberately", body: "Use each pull to isolate a failure, refine a response, and carry learning forward." }, { title: "Execute together", body: "Shared understanding matters only when the group can reproduce it under pressure." }],
    thread: { marker: "Field note / Final Fantasy XIV", title: "Prepared, still uncertain.", body: "A real fishing experience becomes a way to examine preparation, opportunity, and randomness. Adjust a hypothetical success rate to see why good attempts can still end differently.", note: "Personal experience and an illustrative probability model. No measured catch rates or game assets are claimed.", href: "/gaming/windows-and-chance", cta: "Read and try the experiment" },
    relatedHeading: "Continue through the HQ", related: [{ route: "work", description: "Carry iteration into systems and decisions." }, { route: "formula-1", description: "Read pace and consequence in another high-pressure system." }, { route: "life", description: "Shift from encounter rhythm to everyday attention." }, { route: "about", description: "Connect TheFakerShy to the wider public identity." }],
    metadata: { title: "Gaming", description: "TheFakerShy on Final Fantasy XIV, high-end PvE, iteration, mastery, and shared execution." }, variant: "gaming", ui: { lensesOverline: "Editorial lenses", evidenceNote: "Evidence and disclosure note", relatedOverline: "Related paths", instrumentation: "PULL / LEARN / REPEAT" },
  },
  life: {
    id: "life", locale: "en", overline: "04 / Field notes", title: "Life & Notes", thesis: "Attention is how an ordinary moment becomes worth keeping.",
    introduction: ["Singapore is the current public chapter: a place from which to notice streets, meals, technology, considered objects, observations, and conversations.", "This room keeps a wider aperture. It is less about turning every experience into an argument, and more about being present long enough to recognize texture and connection."],
    lensesHeading: "A practice of noticing", lenses: [{ title: "Place", body: "Read the character of a street or setting without pretending to tell more than was observed." }, { title: "Objects", body: "Consider technology and everyday things through use, material, and the choices they invite." }, { title: "Presence", body: "Let meals, observations, and conversations remain specific rather than becoming content-shaped filler." }],
    thread: { marker: "Representative thread / current chapter", title: "Singapore, at walking pace", body: "A field-note frame for the current chapter: small details across meals, streets, objects, and conversations, connected by sustained attention rather than a fabricated itinerary.", note: "Privacy note: this public frame names Singapore only at city level. It includes no residential detail, private relationship, or invented photograph, trip, or review." },
    relatedHeading: "Continue through the HQ", related: [{ route: "work", description: "Bring observation back to systems and decisions." }, { route: "formula-1", description: "Narrow the aperture to pace and consequence." }, { route: "gaming", description: "Enter a room shaped by iteration and shared mastery." }, { route: "now", description: "Read the current public snapshot." }],
    metadata: { title: "Life & Notes", description: "Singapore field notes on places, technology, considered objects, meals, streets, observations, and presence." }, variant: "life", ui: { lensesOverline: "Editorial lenses", evidenceNote: "Evidence and disclosure note", relatedOverline: "Related paths", instrumentation: "NOTICE / KEEP" },
  },
} as const satisfies Record<PillarId, PillarContent>;

const zh = {
  work: { id: "work", locale: "zh", variant: "work", ui: { lensesOverline: "我关注的事", evidenceNote: "项目说明", relatedOverline: "相关路径", instrumentation: "INPUT / CHOICE" }, overline: "01 / 决策", title: "工作与学习", thesis: "把问题理清，把分析变成能执行的方案。", introduction: ["从康奈尔的系统工程到 NUS 的管理学，我逐渐把技术、业务和执行放在一起思考。", "我喜欢先弄清真正的问题，再把制度、数据和各方需求整理成别人可以接着做的工作。"], lensesHeading: "以决策为导向的方法", lenses: [{ title: "看清系统", body: "先看谁受影响、有哪些限制，再确认需要作出什么决定。" }, { title: "核对依据", body: "把数据和现场情况放在一起，检查判断是否站得住。" }, { title: "落实方案", body: "让方案讲得清楚，也方便别人检查和执行。" }], thread: { marker: "项目 / 课程案例", title: "Kopi & Co：三家门店，一个周一决策", body: "从 42 家门店的数据中筛选经营问题，为周一会议设计一套决策支持原型。", note: "NUS 课程小组项目 · 原型与案例复盘。", href: "/zh/work/kopi-and-co", cta: "阅读完整案例" }, relatedHeading: "继续探索数字总部", related: [{ route: "formula-1", description: "看看赛道上的速度与决策。" }, { route: "gaming", description: "看看我的高难和捕鱼经历。" }, { route: "life", description: "逛逛城市，聊聊生活。" }, { route: "about", description: "认识这些兴趣背后的我。" }], metadata: { title: "工作与学习", description: "通过 Ronaldo Li 的视角理解系统、战略、学习与决策。" } },
  "formula-1": { id: "formula-1", locale: "zh", variant: "formula-1", ui: { lensesOverline: "我关注的事", evidenceNote: "项目说明", relatedOverline: "相关路径", instrumentation: "S1 / S2 / S3" }, overline: "02 / 速度与策略", title: "一级方程式", thesis: "完赛顺序，只是理解一场比赛的起点。", introduction: ["一场比赛的精彩，往往藏在圈速、轮胎和策略的细节里。", "我喜欢回看比赛是怎样一步步变化的：谁的长距离更快，进站时机为什么重要，一个决定又怎样影响了整个赛季。"], lensesHeading: "按顺序读懂比赛", lenses: [{ title: "查资料", body: "从赛报、计时和真实数据里找依据。" }, { title: "看变化", body: "留意圈速、轮胎和车距的变化，理解场上的局势。" }, { title: "聊策略", body: "把当时可选的策略放在一起，想想每种选择要付出什么。" }], thread: { marker: "比赛研究 / 交互策略", title: "一次进站的代价。", body: "阅读 2019 匈牙利站的策略转折，再亲手调整圈速、进站损失、交通与剩余圈数，检验追及条件。", note: "2019 年匈牙利大奖赛 · 赛报回顾与策略实验。", href: "/zh/formula-1/the-cost-of-a-stop", cta: "阅读并进入策略席" }, relatedHeading: "继续探索数字总部", related: [{ route: "work", description: "看看我在工作中怎样分析问题。" }, { route: "gaming", description: "换到游戏里，聊聊练习与配合。" }, { route: "life", description: "换个轻松的话题，聊聊生活。" }, { route: "now", description: "看看我最近在忙什么。" }], metadata: { title: "一级方程式", description: "从圈速、轮胎和进站策略，读懂一场比赛。附赛程、积分榜和单圈遥测。" } },
  gaming: { id: "gaming", locale: "zh", variant: "gaming", ui: { lensesOverline: "我关注的事", evidenceNote: "项目说明", relatedOverline: "相关路径", instrumentation: "PULL / LEARN / REPEAT" }, overline: "03 / 迭代", title: "游戏", thesis: "第一次通关很开心，把它打熟也同样有意思。", introduction: ["我长期玩国服 FF14，常驻远敏位置，诗人、机工士和舞者都玩。喜欢打高难，也喜欢琢磨职业和时间轴。", "有时候翻 Logs 看哪里还能再优化，有时候和队友反复磨一段机制。打本之外，捕鱼也是我一直投入的兴趣。"], lensesHeading: "从尝试走向精通", lenses: [{ title: "读懂机制", body: "把机制拆成阶段、站位和职责，先知道每一步为什么这样处理。" }, { title: "练习与复盘", body: "看录像、翻日志，找到失误和可以改进的细节，再去下一把验证。" }, { title: "团队配合", body: "个人循环要顺，也要照顾团队节奏、团辅和减伤安排。" }], thread: { marker: "札记 / 最终幻想 XIV", title: "准备之后，还要等一口。", body: "从一次真实的捕鱼经历理解准备、机会与随机；调整假设成功率，观察为何同样充分的准备仍会遇到不同结果。", note: "国服捕鱼札记 · 碧空之心与概率实验。", href: "/zh/gaming/windows-and-chance", cta: "阅读并试试小实验" }, relatedHeading: "继续探索数字总部", related: [{ route: "work", description: "把迭代带回系统与决策。" }, { route: "formula-1", description: "换到赛道上，看看速度与策略。" }, { route: "life", description: "打本之外，也看看日常生活。" }, { route: "about", description: "认识游戏之外的我。" }], metadata: { title: "游戏", description: "TheFakerShy 关于最终幻想 XIV、高难度 PvE、迭代、精通与团队执行的思考。" } },
  life: { id: "life", locale: "zh", variant: "life", ui: { lensesOverline: "我关注的事", evidenceNote: "项目说明", relatedOverline: "相关路径", instrumentation: "NOTICE / KEEP" }, overline: "04 / 生活札记", title: "生活与随笔", thesis: "日常生活里，也有很多值得记住的小事。", introduction: ["最近在新加坡读书。除了课程和项目，也会逛街、找吃的，研究新科技，和朋友聊些有意思的话题。", "这里留给那些不必写成项目的内容：喜欢的东西、路上的见闻，以及一些零散的想法。"], lensesHeading: "练习留心", lenses: [{ title: "场所", body: "走一走熟悉或陌生的街道，看看一座城市怎样生活。" }, { title: "物件", body: "聊聊设计、使用体验，以及一件东西为什么让人愿意留下。" }, { title: "在场", body: "记下一顿饭、一段对话，或一天里突然觉得很好的时刻。" }], thread: { marker: "生活 / 新加坡", title: "以步行速度看新加坡", body: "从餐桌和街头到常用的科技产品，慢慢积累一些具体的生活记录。", note: "新加坡读书期间的生活见闻。" }, relatedHeading: "继续探索数字总部", related: [{ route: "work", description: "把观察带回系统与决策。" }, { route: "formula-1", description: "回到赛道，聊聊比赛。" }, { route: "gaming", description: "看看我在游戏里投入的兴趣。" }, { route: "now", description: "阅读当前公开近况。" }], metadata: { title: "生活与随笔", description: "在新加坡读书期间的生活见闻：城市、科技、美食和日常。" } },
} as const satisfies Record<PillarId, PillarContent>;

export const pillarContent = { en, zh } as const;

export function isPillarId(route: RouteKey): route is PillarId {
  return pillarIds.includes(route as PillarId);
}

