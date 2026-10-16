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
    title: "准备之后，还要等一口。",
    thesis: "窗口来了，鱼却未必肯上钩。",
    introduction: "高难练的是稳定发挥，捕鱼磨的是耐心。碧空之心这条鱼，让我又一次体会到：功课做足了，剩下的还得看运气。",
    storyHeading: "一次真实的收获：碧空之心",
    story: [
      "10 月 11 日清晨五点多，前置鱼王终于钓起，鱼识触发。我刷了雄心，一杆就把碧空之心拉了上来。最后这一下很快，但此前已经跑了至少五六个窗口。",
      "前几次就没这么顺了。前置鱼王可能不咬，也可能脱钩；以小钓大时，还会碰到杂鱼。窗口就这样一点点耗完了。只看最后那一杆，很难想象前面等了多久。",
      "也因此，算窗口能帮我安排时间，却很难完整表达实际体感。一个窗口里要过的关不止一层，前置、咬口和脱钩，哪一步都可能卡住。",
    ],
    layersHeading: "从等到窗口，到真正钓起",
    layers: [
      { title: "窗口", body: "先要等到合适的时间和天气，再看自己那时能不能上线。" },
      { title: "前置", body: "先把前置鱼钓齐，才能触发鱼识。这一步就可能花掉大半个窗口。" },
      { title: "上钩", body: "鱼皇还得肯咬、提得起，才算真正完成。" },
    ],
    learningHeading: "空军之后，下一窗怎么准备",
    learning: [
      { title: "先看卡在哪一步", body: "是没赶上窗口，前置没钓齐，还是最后脱钩了？先记清卡在哪一步，下一窗才知道该提前准备什么。" },
      { title: "一次好运，不代表每次都容易", body: "有人一窗毕业，有人连跑几窗都没收获。经历很容易影响体感；想估计到底有多难，还得积累更多条件相近的记录。" },
      { title: "把能做好的先做好", body: "饵带对了吗，技能留好了吗，窗口前能不能先处理一部分前置？把能改的细节做好，下一窗会从容一些。" },
    ],
    closingHeading: "认真准备，也给运气留点位置。",
    closing: "打本和捕鱼带来的乐趣很不一样：前者能通过练习越来越稳，后者总会留些悬念。相同的是，投入过的时间不会只剩一个结果，过程里总有值得琢磨的东西。",
    disclosure: "国服捕鱼札记。上方实验按自选成功率、各窗独立计算，方便直观看到连续尝试的概率变化。",
    back: "返回游戏", workLink: "换个话题，看看我的工作与学习",
    metadata: { title: "FF14 捕鱼：准备、窗口与随机", description: "TheFakerShy 从碧空之心的真实经历出发，讨论机会链、准备与随机，并提供一个明确标注假设的概率实验。" },
  },
};
