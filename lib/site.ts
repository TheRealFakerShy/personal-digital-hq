export const routes = ["work", "formula-1", "gaming", "life", "about", "now", "contact"] as const;
export type RouteKey = (typeof routes)[number];
export type Locale = "en" | "zh";

export const siteUrl = "https://www.ronaldoli.com";

export const publicLinks = {
  github: "https://github.com/TheRealFakerShy",
  linkedin: "https://www.linkedin.com/in/jinglin-ronaldo-li/",
} as const;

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
    now: ["Now", "A dated, manually reviewed snapshot of current attention."],
    contact: ["Contact", "Professional conversations through LinkedIn, and projects through GitHub."],
  },
  zh: {
    work: ["工作与学习", "分析问题、设计系统，把想法做成可以使用的方案。"],
    "formula-1": ["一级方程式", "从圈速、轮胎和进站策略，读懂一场比赛。"],
    gaming: ["游戏", "高难、职业研究与捕鱼：我在国服 FF14 的长期兴趣。"],
    life: ["生活与随笔", "城市、科技、美食，以及值得记下的日常小事。"],
    about: ["关于", "认识李京霖，也叫 Jinglin 和 Ronaldo。学习、工作和兴趣，都在这里。"],
    now: ["此刻", "看看我最近在学什么、做什么，又在关注什么。"],
    contact: ["联系", "通过 LinkedIn 开展专业交流，通过 GitHub 关注项目。"],
  },
} satisfies Record<Locale, Record<RouteKey, readonly [string, string]>>;

export function hrefFor(locale: Locale, route?: RouteKey) {
  const base = locale === "zh" ? "/zh" : "";
  return route ? `${base}/${route}` : base || "/";
}

