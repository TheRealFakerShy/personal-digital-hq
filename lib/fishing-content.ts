import type { Locale } from "@/lib/site";

export type FishingContent = {
  locale: Locale; title: string; overline: string; thesis: string; introduction: string;
  storyHeading: string; story: readonly string[];
  layersHeading: string; layers: readonly { title: string; body: string }[];
  learningHeading: string; learning: readonly { title: string; body: string }[];
  closingHeading: string; closing: string;
  disclosure: string; back: string; workLink: string;
  metadata: { title: string; description: string };
};

export const fishingContent: Record<Locale, FishingContent> = {
  en: {
    locale: "en", overline: "Gaming / Field note 01 · Final Fantasy XIV",
    title: "Prepared, still uncertain.",
    thesis: "A fishing window is an opportunity. It is not a promise.",
    introduction: "High-end encounters reward repeatable execution. Fishing adds a different lesson: preparation can improve an attempt without controlling its outcome. Both belong in how I think about mastery.",
    storyHeading: "One catch: Skyfrond",
    story: [
      "The successful attempt felt almost abrupt. After the prerequisite fish and the intuition trigger, I landed the target on the first cast of that intuition phase. The final moment was short; reaching it had taken at least five or six windows.",
      "That contrast matters. Earlier opportunities could be consumed by the prerequisite, the wrong bite, a mooching detour, or an escape. Counting only the final cast erases the part of the experience that made the catch difficult.",
      "This is why I push back when a neat completion model feels more certain than play itself. A useful model should expose the chain of opportunities, then admit which probabilities we do not actually know.",
    ],
    layersHeading: "Three layers of opportunity",
    layers: [
      { title: "The window", body: "An eligible opportunity exists. Being available for it is a separate constraint from knowing when it happens." },
      { title: "The prerequisite", body: "The setup still has to succeed. A window does not mean the prerequisite fish or intuition will arrive on demand." },
      { title: "The conversion", body: "The target must bite and stay on the line. Good preparation cannot turn every eligible attempt into a guaranteed catch." },
    ],
    learningHeading: "Make the next attempt more informative",
    learning: [
      { title: "Name the actual bottleneck", body: "Record whether the attempt ended before the setup, during the prerequisite, or at the target. Those are different failures and do not justify the same adjustment." },
      { title: "Keep observation separate from assumption", body: "A quick success is an observation. A per-window success rate is a model parameter until supported by enough relevant evidence. Neither one lucky catch nor one bad run establishes the rate." },
      { title: "Judge the controllable process", body: "Review preparation, decisions, and time use before treating the outcome as a verdict on execution. Repeated attempts should improve the process even while the result remains uncertain." },
    ],
    closingHeading: "Mastery includes knowing what remains outside your control.",
    closing: "The shared thread with systems and management is practical: identify the constraint, choose what can be improved, and keep the evidence honest. In a raid, that can mean cleaner shared execution. At the water, it can mean a better attempt that still ends without a catch.",
    disclosure: "Based on my own Chinese-server fishing experience. The experiment above uses hypothetical, independent per-window chances; it is not measured catch-rate data or a forecast for a specific fish.",
    back: "Back to Gaming", workLink: "Explore the same evidence discipline in Work & Learning",
    metadata: { title: "FFXIV Fishing: Preparation, Windows & Chance", description: "TheFakerShy reflects on a real FFXIV catch, layered opportunity, and the difference between preparation and luck, with an illustrative probability experiment." },
  },
  zh: {
    locale: "zh", overline: "游戏 / 札记 01 · 最终幻想 XIV",
    title: "准备之后，仍有随机。",
    thesis: "窗口意味着有机会，不意味着一定能钓起。",
    introduction: "高难副本强调可重复的执行，捕鱼则补上另一堂课：准备可以改善一次尝试，却无法完全控制结果。这两种经历都构成了我对精通的理解。",
    storyHeading: "一次真实的收获：碧空之心",
    story: [
      "真正成功的那一刻，甚至显得有些突然：前置鱼王起来、触发鱼识，随后用雄心一杆钓起鱼皇。收尾很短，但走到这一步，实际已经经历了至少五六个窗口。",
      "这种反差很重要。此前的机会可能消耗在前置鱼王、没有等来的咬口、以小钓大中的杂鱼，或者脱钩上。只看最后那一杆，就抹掉了这条鱼真正难的部分。",
      "所以，当一个整齐的完成率模型显得比实际游玩更确定时，我会提出质疑。好的模型应先把机会链条展开，再承认哪些概率其实还不知道。",
    ],
    layersHeading: "机会其实有三层",
    layers: [
      { title: "窗口", body: "游戏里出现了有效机会。知道窗口何时到来，与自己能否参加，是两个不同的约束。" },
      { title: "前置", body: "准备链仍要成功。窗口存在，不代表前置鱼王或鱼识会按需到来。" },
      { title: "兑现", body: "目标还需要咬钩，并且留在鱼线上。充分准备也无法把每次有效尝试变成必定成功。" },
    ],
    learningHeading: "让下一次尝试带来更多信息",
    learning: [
      { title: "说清真正的瓶颈", body: "记录尝试是在准备前、前置阶段，还是目标阶段结束。不同失败应对应不同调整，不能全部归结为同一种问题。" },
      { title: "把观察与假设分开", body: "一次很快的成功是观察；每窗成功率在获得足够相关证据前，只是模型参数。一次好运和一段连续空军，都不能单独确定这个概率。" },
      { title: "评价可控制的过程", body: "先检查准备、决策和时间使用，再把结果当作执行水平的判决。即使结果仍不确定，反复尝试也应让过程有所改善。" },
    ],
    closingHeading: "精通也包括知道：哪些仍不在掌控之中。",
    closing: "它与系统和管理的共同主线很实际：辨认约束，选择能改进的部分，并诚实面对证据。在副本里，这可能是更稳定的团队执行；在水边，也可能是一次准备更充分、却仍然空军的尝试。",
    disclosure: "基于本人的国服捕鱼经历。上方实验使用假设的、各窗独立的成功率；它不是实测钓获率，也不预测某条具体鱼何时完成。",
    back: "返回游戏", workLink: "到工作与学习中，继续看同一种证据意识",
    metadata: { title: "FF14 捕鱼：准备、窗口与随机", description: "TheFakerShy 从碧空之心的真实经历出发，讨论机会链、准备与随机，并提供一个明确标注假设的概率实验。" },
  },
};
