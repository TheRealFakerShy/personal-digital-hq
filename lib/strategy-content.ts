export const strategySources = {
  fia: "https://www.fia.com/news/f1-hamilton-defeats-verstappen-tight-strategic-battle-hungary",
  f1: "https://www.formula1.com/en/latest/article/i-was-on-the-limit-all-the-way-says-hamilton-after-thrilling-hungarian-gp.3Dm7RunbvvpnUJM6Z17gz9",
};

export const strategyContent = {
  en: {
    back: "Formula 1", label: "Race study / Hungary 2019", title: "The cost of a stop.",
    thesis: "Sometimes the way forward begins by falling behind.",
    intro: "A pit stop spends track position to buy a different future. The interesting question is whether enough laps remain to earn that position back.",
    jump: "Enter the strategy desk", history: "01 / The documented race", historyTitle: "A change in the shape of the contest.",
    timeline: [
      { lap: "25", title: "The long stint", body: "Verstappen switches to hard tyres. Hamilton makes his first stop on lap 31. [1]" },
      { lap: "48", title: "The second stop", body: "Hamilton takes fresh mediums and rejoins about 19 seconds behind Verstappen. [1]" },
      { lap: "67", title: "The lead changes", body: "Hamilton passes Verstappen and goes on to win. [1]" },
    ],
    observation: "The constraint was broader than tyre age: Hamilton described brake cooling and the difficulty of passing Verstappen after the race. [2]",
    interpretation: "My reading", interpretationTitle: "Change the problem you are trying to solve.",
    analysis: [
      "Following closely had not delivered the lead. A second stop exchanged an immediate on-track problem for a time-budget problem: could a tyre advantage recover the deficit before the finish?",
      "That does not make stopping a universal answer. The same choice can fail with less time, a smaller pace advantage, or traffic on the out-lap. A result tells us what happened; it does not reveal every alternative that could have happened.",
    ],
    bridge: "The desk below isolates those trade-offs. It uses deliberately simplified, editable assumptions rather than reconstructing Hamilton’s lap times.",
    learningLabel: "03 / What the experiment teaches", learningTitle: "A forecast is only as useful as its assumptions.",
    lessons: [
      ["Pay now. Recover later.", "The pit loss is immediate. The return accumulates over laps, so a shorter horizon can overturn an apparently attractive strategy."],
      ["Look at the shape, not just the average.", "An advantage that grows as the rival’s tyres age behaves differently from one that fades as fresh tyres settle. Change the trend and compare."],
      ["Catching is not passing.", "The graph measures relative time. DRS, defensive driving, dirty air, weather, safety cars, and a rival’s response are outside this model. A crossing is a catch condition, not a win prediction."],
    ],
    sources: "Sources & method", sourceNote: "Race facts [1–2] are paraphrased from the reports below, both published 4 August 2019. The interpretation and illustrative model are my own. No official team data, telemetry, or affiliation is implied.",
    sourceNames: ["FIA · Hungarian Grand Prix race report", "Formula 1 · Hamilton’s post-race account"],
  },
  zh: {
    back: "一级方程式", label: "比赛研究 / 2019 匈牙利站", title: "一次进站的代价。",
    thesis: "有时，向前的机会始于暂时落后。",
    intro: "进站用当下的赛道位置，交换一种不同的未来。关键在于：剩下的圈数，是否足够把位置重新赢回来？",
    jump: "进入策略实验台", history: "01 / 有据可查的比赛", historyTitle: "改变比赛问题的形状。",
    timeline: [
      { lap: "25", title: "长距离的开始", body: "Verstappen 换上硬胎，Hamilton 则在第 31 圈完成首次进站。[1]" },
      { lap: "48", title: "第二次进站", body: "Hamilton 换上新中性胎，出站后落后 Verstappen 约 19 秒。[1]" },
      { lap: "67", title: "领先易手", body: "Hamilton 超过 Verstappen，最终赢得比赛。[1]" },
    ],
    observation: "限制不只有胎龄：Hamilton 在赛后也谈到了刹车冷却，以及超越 Verstappen 的困难。[2]",
    interpretation: "我的解读", interpretationTitle: "换一种需要解决的问题。",
    analysis: [
      "紧跟在后，始终没有换来领先。第二次进站，把眼前的赛道攻防变成了时间预算问题：轮胎优势能否在终点前填平差距？",
      "这不意味着进站永远正确。剩余时间更少、圈速优势更小，或出站后遇到交通，同一选择都可能失败。结果告诉我们发生了什么，却无法展示所有未发生的分支。",
    ],
    bridge: "下面的实验台把这些权衡单独拿出来。参数是刻意简化、可调整的假设，并非对 Hamilton 真实圈速的复原。",
    learningLabel: "03 / 实验带来的启发", learningTitle: "预测的价值，取决于假设。",
    lessons: [
      ["现在付出，逐圈收回。", "进站损失立即发生，收益却需要逐圈积累。只要缩短剩余距离，看似值得的策略就可能失效。"],
      ["看变化形状，而不只看平均值。", "对手旧胎逐渐衰退带来的优势增长，与新胎优势逐渐消退，并不是同一条曲线。调整趋势，观察区别。"],
      ["追上，不等于超过。", "图表只计算相对时间。DRS、防守、脏空气、天气、安全车及对手应对均不在模型内。曲线交点代表追及条件，不代表必胜预测。"],
    ],
    sources: "来源与方法", sourceNote: "比赛事实 [1–2] 根据下列两篇 2019 年 8 月 4 日发布的官方报道转述。解读与示例模型由我独立整理，不代表官方车队数据、遥测资料或合作关系。",
    sourceNames: ["FIA · 匈牙利大奖赛赛报", "Formula 1 · Hamilton 赛后回顾"],
  },
} as const;
