export const coverStories = [
  {
    id: "life", path: "/life/singapore", image: "/covers/singapore-blue-hour.webp", small: "/covers/singapore-blue-hour-small.webp", width: 1440, height: 810,
    en: { tab: "Life", title: "Singapore, after class", description: "The walk between class and dinner, the conversations, and the small things worth keeping.", action: "Read the Singapore chapter" },
    zh: { tab: "生活", title: "下课后的新加坡", description: "从教室走到晚饭桌。路上遇到的人、聊过的话，还有想留住的日常细节。", action: "读新加坡篇" },
    links: ["/life/singapore", "/life/contour-press", "/life/transit-lab"],
    labels: { en: ["Singapore chapter", "Contour Press", "Transit Transfer Lab"], zh: ["新加坡篇", "等高线印刷室", "轨道换乘实验室"] },
  },
  {
    id: "work", path: "/work/urban-systems", image: "/work/greenway/cost-performance.webp", width: 1194, height: 1212,
    en: { tab: "Work", title: "How a city works", description: "Start with a greenway model from Cornell, then follow the choices behind the chart.", action: "Read the Urban Systems notebook" },
    zh: { tab: "项目", title: "一座城市怎样运转", description: "从康奈尔绿道项目的一张原图出发，看成本、表现与城市设计取舍。", action: "读城市系统笔记" },
    links: ["/work/urban-systems", "/work/sustainable-education", "/work/microgrid"],
    labels: { en: ["Urban Systems", "Sustainable school", "Microgrid Dispatch"], zh: ["城市系统", "可持续学校", "微电网调度台"] },
  },
  {
    id: "formula-1", path: "/formula-1/race-weekend", image: "/covers/race-day.webp", small: "/covers/race-day-small.webp", width: 1440, height: 960,
    en: { tab: "Formula 1", title: "Make the pit call", description: "Read the gap, watch tyre life and decide when to pit across a twelve-lap race.", action: "Open Race Weekend" },
    zh: { tab: "赛车", title: "这圈进站吗？", description: "从车距和轮胎状态读比赛，再亲自做一场十二圈正赛的进站决策。", action: "打开比赛周末" },
    links: ["/formula-1/race-weekend", "/formula-1/stewards-room", "/formula-1/apex-circuit"],
    labels: { en: ["Race Weekend", "Stewards’ Room", "Apex Circuit"], zh: ["比赛周末", "赛会调查室", "弯心竞速"] },
  },
  {
    id: "gaming", path: "/gaming/art-notebook", image: "/art/moonlit-catfish.webp", width: 1122, height: 1402,
    en: { tab: "Gaming", title: "The worlds I play in", description: "FFXIV character studies, raids and fishing windows. Start with a scene from the creative notebook.", action: "Open the creative notebook" },
    zh: { tab: "游戏", title: "我常去的游戏世界", description: "从一幅 FF14 同人场景开始，再去看角色创作、团本和鱼王窗口。", action: "打开创作手记" },
    links: ["/gaming/art-notebook", "/gaming/gear-lab", "/gaming/fishing-window-lab"],
    labels: { en: ["Creative notebook", "PRISM gear workbench", "Fishing Window Lab"], zh: ["创作手记", "折光配装台", "鱼王窗口实验室"] },
  },
] as const;

export type CoverStory = (typeof coverStories)[number];
