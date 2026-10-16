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
  work: { id: "work", locale: "zh", variant: "work", ui: { lensesOverline: "编辑视角", evidenceNote: "证据与说明", relatedOverline: "相关路径", instrumentation: "INPUT / CHOICE" }, overline: "01 / 决策", title: "工作与学习", thesis: "把复杂问题转化为可以理解、检验与使用的选择。", introduction: ["康奈尔大学工程硕士与新加坡国立大学（NUS）管理学硕士构成这里的两重视角：系统与工程，与战略及管理彼此校准。", "关注点不在复杂本身，而在于界定问题、呈现约束，让证据一步步抵达真正可用的决定。"], lensesHeading: "以决策为导向的方法", lenses: [{ title: "看清系统", body: "先辨认关系与约束，再确认真正需要作出的决定。" }, { title: "分离信号", body: "明确证据能够支持什么，也诚实保留假设与解释的边界。" }, { title: "形成选择", body: "把分析整理成他人能够审视、质疑并据以行动的选择。" }], thread: { marker: "代表线索 / 学术案例", title: "Kopi & Co：三家门店，一个周一决策", body: "以一组固定数据为边界，探索如何建立运营视图，并围绕一个受约束的决定展开推理。", note: "说明：这是学术原型与案例研究，不代表客户项目，也不作为已实现商业成果的证明。", href: "/zh/work/kopi-and-co", cta: "阅读完整案例" }, relatedHeading: "继续探索数字总部", related: [{ route: "formula-1", description: "观察赛场压力下的证据与后果。" }, { route: "gaming", description: "追踪从执行到理解的迭代过程。" }, { route: "life", description: "回到注意力、场所与日常质感。" }, { route: "about", description: "了解四种信号背后的公开身份。" }], metadata: { title: "工作与学习", description: "通过 Ronaldo Li 的视角理解系统、战略、学习与决策。" } },
  "formula-1": { id: "formula-1", locale: "zh", variant: "formula-1", ui: { lensesOverline: "编辑视角", evidenceNote: "证据与说明", relatedOverline: "相关路径", instrumentation: "S1 / S2 / S3" }, overline: "02 / 比赛语境", title: "一级方程式", thesis: "完赛顺序，只是理解一场比赛的起点。", introduction: ["速度只有放进策略、工程、后果与争冠语境中，才真正具有意义。", "这里尝试分层阅读比赛：先确认事实，再记录变化，以可用证据检验判断，并清楚标出解释的部分。"], lensesHeading: "按顺序读懂比赛", lenses: [{ title: "已确认", body: "从能够成立的事实出发，不让结论超出证据。" }, { title: "所观察", body: "先描述赛道上的变化与模式，再讨论原因与评价。" }, { title: "再解释", body: "连接速度、选择与后果，同时让判断与事实保持清晰距离。" }], thread: { marker: "比赛研究 / 交互策略", title: "一次进站的代价。", body: "阅读 2019 匈牙利站的策略转折，再亲手调整圈速、进站损失、交通与剩余圈数，检验追及条件。", note: "比赛历史来自官方报道，可调模型是示例实验，不是遥测数据或比赛预测。", href: "/zh/formula-1/the-cost-of-a-stop", cta: "阅读并进入策略席" }, relatedHeading: "继续探索数字总部", related: [{ route: "work", description: "从赛场决策转向系统与可用选择。" }, { route: "gaming", description: "比较迭代与协同执行。" }, { route: "life", description: "把视野拉回表现之外。" }, { route: "now", description: "查看当前公开近况。" }], metadata: { title: "一级方程式", description: "从速度、策略、证据、工程与争冠语境出发的一级方程式分析。" } },
  gaming: { id: "gaming", locale: "zh", variant: "gaming", ui: { lensesOverline: "编辑视角", evidenceNote: "证据与说明", relatedOverline: "相关路径", instrumentation: "PULL / LEARN / REPEAT" }, overline: "03 / 迭代", title: "游戏", thesis: "首次通关证明做到了；真正的理解，始于下一次尝试揭示的问题。", introduction: ["TheFakerShy 是延续多年的游戏身份。最终幻想 XIV 高难度 PvE 是这里获准呈现的代表场域：反复练习、拆解机制、共同执行。", "游戏在这里是一套严肃的学习与精通过程——个人准备最终必须转化为团队可以依赖的表现。"], lensesHeading: "从尝试走向精通", lenses: [{ title: "读懂机制", body: "把复杂流程拆成阶段、职责与可以恢复的决定。" }, { title: "有意重复", body: "用每次尝试定位一次失误、修正一种应对，并把所得带入下一轮。" }, { title: "共同执行", body: "只有团队能在压力下稳定重现，共识才真正成立。" }], thread: { marker: "札记 / 最终幻想 XIV", title: "准备之后，仍有随机。", body: "从一次真实的捕鱼经历理解准备、机会与随机；调整假设成功率，观察为何同样充分的准备仍会遇到不同结果。", note: "个人经历与示例概率模型，不声称实测掉率，不复刻游戏素材。", href: "/zh/gaming/windows-and-chance", cta: "阅读并试试小实验" }, relatedHeading: "继续探索数字总部", related: [{ route: "work", description: "把迭代带回系统与决策。" }, { route: "formula-1", description: "在另一种高压系统中阅读速度与后果。" }, { route: "life", description: "从副本节奏转向日常注意力。" }, { route: "about", description: "理解 TheFakerShy 与公开身份的联系。" }], metadata: { title: "游戏", description: "TheFakerShy 关于最终幻想 XIV、高难度 PvE、迭代、精通与团队执行的思考。" } },
  life: { id: "life", locale: "zh", variant: "life", ui: { lensesOverline: "编辑视角", evidenceNote: "证据与说明", relatedOverline: "相关路径", instrumentation: "NOTICE / KEEP" }, overline: "04 / 生活札记", title: "生活与随笔", thesis: "因为留心，普通时刻才成为值得保存的片段。", introduction: ["新加坡是当前公开叙事所在的城市章节：从这里观察街道、餐食、科技、经过选择的物件，以及日常见闻与交谈。", "这个房间保留更宽的视野。并非把每段体验都写成观点，而是停留得足够久，看见其中的质感与联系。"], lensesHeading: "练习留心", lenses: [{ title: "场所", body: "体会街道与空间的性格，但不让叙述超出亲眼所见。" }, { title: "物件", body: "从使用、材质与它所引导的选择，重新看技术和日常物品。" }, { title: "在场", body: "让餐食、观察与交谈保持具体，而不是沦为填补版面的内容。" }], thread: { marker: "代表线索 / 当前章节", title: "以步行速度看新加坡", body: "以生活札记的方式理解当下：餐食、街道、物件与交谈之间，由持续的注意力连接，而不是由虚构行程串联。", note: "隐私说明：公开叙述只提及新加坡这一城市尺度，不包含居住细节、私人关系，也不会虚构照片、旅行或评测。" }, relatedHeading: "继续探索数字总部", related: [{ route: "work", description: "把观察带回系统与决策。" }, { route: "formula-1", description: "把视野收束到速度与后果。" }, { route: "gaming", description: "进入由迭代与共同精通塑造的房间。" }, { route: "now", description: "阅读当前公开近况。" }], metadata: { title: "生活与随笔", description: "以新加坡为当前章节，记录场所、科技、物件、餐食、街道、观察与在场。" } },
} as const satisfies Record<PillarId, PillarContent>;

export const pillarContent = { en, zh } as const;

export function isPillarId(route: RouteKey): route is PillarId {
  return pillarIds.includes(route as PillarId);
}

