export const publishedContent = [
  { id: "work", path: "/work/kopi-and-co", label: "01 / WORK", en: ["Three outlets. One Monday decision.", "Make a choice inside a real constraint.", "An academic case study · evidence, rules, and personal contribution."], zh: ["三家门店，一个周一决策。", "在时间和数据的限制下，作出可执行的选择。", "课程案例 · 数据、规则与个人贡献。"] },
  { id: "formula-1", path: "/formula-1/the-cost-of-a-stop", label: "02 / FORMULA 1", en: ["The cost of a stop.", "Trade position for pace. Test the assumptions.", "A sourced race study · an illustrative strategy experiment."], zh: ["一次进站的代价。", "用位置换速度，亲手检验假设。", "比赛复盘与资料来源 · 策略模拟实验。"] },
  { id: "gaming", path: "/gaming/windows-and-chance", label: "03 / GAMING", en: ["Prepared, still uncertain.", "Explore where preparation meets probability.", "A real Skyfrond fishing story · an illustrative probability lab."], zh: ["准备之后，还要等一口。", "观察准备与概率如何共同影响结果。", "碧空之心的真实经历 · 示例概率实验。"] },
] as const;

export type PublishedKind = typeof publishedContent[number]["id"];
