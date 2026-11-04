export const fishingStages = [
  { en: "Get a prerequisite opportunity", zh: "等到前置机会" },
  { en: "Trigger Fisher’s Intuition", zh: "触发捕鱼人之识" },
  { en: "Land the target", zh: "最终上鱼" },
] as const;

export const fishingChains = [
  {
    id: "opportunity", rates: [25, 65, 80],
    en: { title: "The prerequisite is rare", observation: "Preparation looks fine after the first opportunity. Most of the expected loss occurs before that point.", next: "Record whether the prerequisite opportunity appeared. Keep that tally separate from windows attended." },
    zh: { title: "前置机会难等", observation: "前置机会一旦出现，后面两关的假设通过率都较高。损失主要发生在最前面。", next: "先单独记前置机会出现了几次，再和到场窗口数对照。" },
  },
  {
    id: "intuition", rates: [70, 30, 75],
    en: { title: "Intuition rarely triggers", observation: "Prerequisite opportunities are relatively common in this example. Fewer of them lead to Intuition.", next: "For each prerequisite opportunity, record whether Intuition triggered before the target window closed." },
    zh: { title: "机会来了，鱼识没开", observation: "这个算例里，前置机会并不少，但其中只有一部分能接到鱼识。", next: "在出现前置机会的记录里，加一栏：目标窗口关闭前，鱼识有没有触发？" },
  },
  {
    id: "landing", rates: [80, 70, 25],
    en: { title: "The last step keeps slipping", observation: "Many windows reach Intuition in this example. The last gate accounts for the largest drop.", next: "After Intuition, separate no target bite from a bite that did not land. The toy model combines both in the last gate." },
    zh: { title: "开了鱼识，还是没上鱼", observation: "这个算例里，不少窗口已经开出鱼识，数量最大的落差出现在最后一关。", next: "鱼识触发后，把没等到目标鱼咬钩和咬了但没钓起分开记。本模型把两者都算在最后一关。" },
  },
] as const;

export function chainYield(rates: readonly number[], improve = -1, lift = 0) {
  let remaining = 100;
  return rates.map((rate, index) => {
    const conditional = Math.min(100, rate + (index === improve ? lift : 0));
    remaining *= conditional / 100;
    return { conditional, remaining };
  });
}
