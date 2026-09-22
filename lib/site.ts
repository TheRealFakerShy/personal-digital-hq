export const routes = ["work", "formula-1", "gaming", "life", "about", "now", "contact"] as const;
export type RouteKey = (typeof routes)[number];
export type Locale = "en" | "zh";

export const navigation = {
  en: { home: "Home", work: "Work", "formula-1": "Formula 1", gaming: "Gaming", life: "Life", about: "About", now: "Now", contact: "Contact" },
  zh: { home: "首页", work: "工作与学习", "formula-1": "一级方程式", gaming: "游戏", life: "生活与随笔", about: "关于", now: "此刻", contact: "联系" },
} as const;

export const pages = {
  en: {
    work: ["Work & Learning", "Building systems, learning in public, and documenting the decisions that connect them."],
    "formula-1": ["Formula 1", "Strategy, engineering, and the stories hidden between the timing lines."],
    gaming: ["Gaming", "Competitive thinking, shared worlds, and play as a serious creative language."],
    life: ["Life & Notes", "Observations, places, photographs, and the quieter signals worth keeping."],
    about: ["About", "Ronaldo Li is the public identity of Jinglin Li / 李京霖. LJL is the mark that ties the signals together."],
    now: ["Now", "The current snapshot: establishing the engineering foundation for this personal digital HQ."],
    contact: ["Contact", "A deliberate, low-noise way to begin a conversation is coming soon."],
  },
  zh: {
    work: ["工作与学习", "构建系统，持续学习，并记录将它们连接起来的每一次决定。"],
    "formula-1": ["一级方程式", "从计时线之间，理解策略、工程与赛场故事。"],
    gaming: ["游戏", "竞技思维、共同世界，以及作为严肃创意语言的游戏。"],
    life: ["生活与随笔", "记录观察、去过的地方、影像，以及值得保留的微弱信号。"],
    about: ["关于", "Ronaldo Li 是李京霖（Jinglin Li）的公开身份，LJL 是连接四种信号的视觉标记。"],
    now: ["此刻", "当前快照：正在为这座个人数字总部建立工程基础。"],
    contact: ["联系", "一个克制、低噪音的联系渠道即将开放。"],
  },
} satisfies Record<Locale, Record<RouteKey, readonly [string, string]>>;

export function hrefFor(locale: Locale, route?: RouteKey) {
  const base = locale === "zh" ? "/zh" : "";
  return route ? `${base}/${route}` : base || "/";
}
