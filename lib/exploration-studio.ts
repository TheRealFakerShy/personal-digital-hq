export const explorationTools = [
  {
    id: "time-route",
    number: "01",
    en: {
      title: "Build a route",
      verb: "READ",
      deck: "Choose a question and fit a few purposeful stops into the time you have.",
      result: "A route to open, mark and take away.",
      steps: ["Choose 5, 12 or 25 minutes.", "Follow one concrete task at each stop.", "Mark your progress or download the outline."],
    },
    zh: {
      title: "安排一条路线",
      verb: "读一读",
      deck: "选一个问题，把几站具体的阅读与尝试安排进手头时间。",
      result: "带走一条能接着走的路线。",
      steps: ["选 5、12 或 25 分钟。", "每站只做一件具体的事。", "标记进度，或下载提纲慢慢读。"],
    },
  },
  {
    id: "decision-replay",
    number: "02",
    en: {
      title: "Replay a decision",
      verb: "CHOOSE",
      deck: "Make a call, reveal one new detail, then decide whether your choice still holds.",
      result: "A clearer account of why you kept or changed a call.",
      steps: ["Start with Work, F1, Gaming or Life.", "Choose once before revealing the new signal.", "Compare both options and name your next check."],
    },
    zh: {
      title: "重演一次决定",
      verb: "选一次",
      deck: "先做初判，再看新情况，想想原来的选择还站不站得住。",
      result: "把保留或改变决定的原因说清楚。",
      steps: ["从工作、F1、游戏或生活选一题。", "先选一次，再翻开新情况。", "对照两条路，记住下一步查什么。"],
    },
  },
  {
    id: "threshold-map",
    number: "03",
    en: {
      title: "Find the threshold",
      verb: "TEST",
      deck: "Move two assumptions and watch where a model gains or loses its margin.",
      result: "A boundary you can inspect in a table and export.",
      steps: ["Pick a model and read its assumptions.", "Move one input at a time to locate zero.", "Compare nearby cells or export all 25 combinations."],
    },
    zh: {
      title: "找出翻转点",
      verb: "试一试",
      deck: "调整两个假设，看看条件在哪里刚好达标，又从哪里开始不够。",
      result: "把翻转点留在一张可对照的表里。",
      steps: ["选模型，先读公式和假设。", "一次只改一个条件，找出零点。", "对照附近格子，或导出 25 种组合。"],
    },
  },
  {
    id: "cross-lens",
    number: "04",
    en: {
      title: "Compare four lenses",
      verb: "CONNECT",
      deck: "Ask the same question in Work, Formula 1, Gaming and Life, then leave your own observation.",
      result: "A cross-pillar outline with your private note.",
      steps: ["Choose one of six questions.", "Open a card and try its observation task.", "Write a note, save it locally or include it in a download."],
    },
    zh: {
      title: "换四个角度看",
      verb: "连起来",
      deck: "把同一个问题带到工作、F1、游戏和生活里，留下自己的观察。",
      result: "带着私人手记的一组跨栏目对读。",
      steps: ["从六个问题里挑一个。", "打开一张卡，试做它的观察任务。", "写下手记，保存在浏览器或随提纲下载。"],
    },
  },
] as const;

export type ExplorationTool = (typeof explorationTools)[number]["id"];
export type ExplorationSelection = ExplorationTool | "all";

export function explorationSelection(search: string, hash: string): ExplorationSelection {
  const params = new URLSearchParams(search);
  if (params.get("studio") === "all") return "all";
  const anchor = hash.replace(/^#/, "");
  const anchored = explorationTools.find(tool => tool.id === anchor);
  if (anchored) return anchored.id;
  const requested = explorationTools.find(tool => tool.id === params.get("studio"));
  if (requested) return requested.id;
  if (params.has("lens")) return "cross-lens";
  return "time-route";
}

export function explorationHref(id: ExplorationSelection, search: string) {
  const params = new URLSearchParams(search);
  params.set("studio", id);
  return "?" + params.toString() + "#" + (id === "all" ? "exploration-studio" : id);
}
