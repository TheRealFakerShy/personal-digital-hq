import type { Locale } from "@/lib/site";

export const fishLinks = {
  yugao: "https://fish.ffmomola.com/#/wiki/fishing/spot/315/fish/52009",
  chineseWiki: "https://ff14.huijiwiki.com/wiki/物品:碧空之心",
  englishWiki: "https://ffxiv.consolegameswiki.com/wiki/Skyfrond",
  tracker: "https://ff14fish.carbuncleplushy.com/",
  chineseFisherGuide: "https://ff14.huijiwiki.com/wiki/捕鱼人",
  officialGuide: "https://na.finalfantasyxiv.com/crafting_gathering_guide/fisher/",
} as const;

type Resource = { href: string; tag: string; title: string; body: string; action: string };
type Context = { label: string; title: string; intro: string; note: string; resources: Resource[] };
export const externalResources: Record<Locale, Record<"gaming" | "formula-1", Context>> = {
  en: {
    gaming: {
      label: "Field guide / Beyond this story", title: "Meet the fish. Follow the thread.",
      intro: "Skyfrond is the English name of 碧空之心. Want to see the fish, understand the setup, or plan a window? Choose the depth that suits you.",
      note: "Links open in a new tab. Community tools can change; check the game version and regional client before planning a catch.",
      resources: [
        { href: fishLinks.englishWiki, tag: "EN / COMMUNITY WIKI", title: "Skyfrond", body: "The fish, its location and the conditions behind the story.", action: "Meet Skyfrond" },
        { href: fishLinks.yugao, tag: "中文 / 鱼糕 V2", title: "碧空之心 · Item 52009", body: "Jump to this exact fish and fishing spot in the Chinese community tool.", action: "Open the fish entry" },
        { href: fishLinks.chineseWiki, tag: "中文 / COMMUNITY WIKI", title: "The Chinese item entry", body: "Look up 碧空之心 in the Chinese-language FFXIV wiki.", action: "Open the item wiki" },
        { href: fishLinks.tracker, tag: "EN / COMMUNITY TOOL", title: "The next opportunity", body: "Open Carbuncle Plushy’s tracker and search for Skyfrond to explore upcoming windows.", action: "Open Fish Tracker" },
        { href: fishLinks.officialGuide, tag: "EN / SQUARE ENIX", title: "New to fishing? Start here.", body: "The official Fisher guide introduces the actions and vocabulary behind the experience.", action: "Explore the official guide" },
      ],
    },
    "formula-1": {
      label: "Pit-wall library / A little more context", title: "Step beyond the timing line.",
      intro: "A source for what happened, and an introduction to how the pit lane shapes a decision. Read either, then return to test your own assumptions.",
      note: "Links open in a new tab. The race report is historical; the desk on this page remains an independent illustrative model.",
      resources: [
        { href: "https://www.fia.com/news/f1-hamilton-defeats-verstappen-tight-strategic-battle-hungary", tag: "EN / FIA / 2019", title: "Return to the race", body: "The governing body’s report of the Hungarian Grand Prix used in this study.", action: "Read the original report" },
        { href: "https://www.formula1.com/en/latest/article/f1-explains-what-goes-on-inside-an-f1-pit-lane-with-strategy-guru-bernie.6w7WwASefNkk5nZ2IIDqLG", tag: "EN / FORMULA 1 / EXPLAINS", title: "Inside the pit lane", body: "An official F1 Explains episode with Bernie Collins on pit-lane layout and strategy.", action: "Explore the pit lane" },
      ],
    },
  },
  zh: {
    gaming: {
      label: "延伸阅读 / 捕鱼资料", title: "想了解这条鱼，可以从这里继续。",
      intro: "碧空之心的英文名是 Skyfrond。想看看它是什么、理解前置机制，或寻找下一次机会？从你感兴趣的入口开始。",
      note: "外链在新标签页打开。社区工具会持续更新，规划钓获时请核对游戏版本与所在区服。",
      resources: [
        { href: "https://ff.web.sdo.com/", tag: "中文 / 国服官方", title: "国服官方入口", body: "查看国服公告、版本信息与官方服务；与国际服资料对照时，优先核对国服版本。", action: "前往国服官网" },
        { href: fishLinks.chineseFisherGuide, tag: "中文 / 灰机维基", title: "从中文职业指南开始", body: "了解国服常用术语、捕鱼机制与职业技能，再回到碧空之心的故事。", action: "阅读中文捕鱼人指南" },
        { href: fishLinks.yugao, tag: "中文 / 鱼糕 V2", title: "直达碧空之心", body: "直接打开这条鱼与对应钓场，不必从首页重新寻找。物品 ID：52009。", action: "打开鱼糕档案" },
        { href: fishLinks.chineseWiki, tag: "中文 / 社区维基", title: "从物品图鉴认识它", body: "进入最终幻想 XIV 中文维基的碧空之心物品页。", action: "查看中文物品页" },
        { href: fishLinks.englishWiki, tag: "EN / COMMUNITY WIKI", title: "Skyfrond", body: "对照英文名称、钓场与条件，沿着词条继续探索。", action: "查看英文图鉴" },
        { href: fishLinks.tracker, tag: "EN / COMMUNITY TOOL", title: "寻找下一次窗口", body: "打开 Carbuncle Plushy 的 Fish Tracker，搜索 Skyfrond 查看窗口。", action: "打开钓鱼时钟" },
        { href: fishLinks.officialGuide, tag: "EN / SQUARE ENIX", title: "第一次接触捕鱼？", body: "从官方捕鱼人指南了解技能与基本术语，再回来看这个故事。", action: "进入官方指南" },
      ],
    },
    "formula-1": {
      label: "延伸阅读 / 赛报与策略", title: "再多了解一点比赛背后的故事。",
      intro: "一份回答“发生了什么”的原始报道，一条理解进站策略的入门路径。读完后，可以回到这里检验自己的假设。",
      note: "外链在新标签页打开。赛报对应历史比赛，本页实验仍是独立的示例模型。",
      resources: [
        { href: "https://www.fia.com/news/f1-hamilton-defeats-verstappen-tight-strategic-battle-hungary", tag: "EN / FIA / 2019", title: "回到这场比赛", body: "阅读本案例所依据的 FIA 匈牙利大奖赛原始赛报。", action: "阅读原始赛报" },
        { href: "https://www.formula1.com/en/latest/article/f1-explains-what-goes-on-inside-an-f1-pit-lane-with-strategy-guru-bernie.6w7WwASefNkk5nZ2IIDqLG", tag: "EN / FORMULA 1 / EXPLAINS", title: "进站通道里发生了什么？", body: "F1 官方解说节目，邀请前阿斯顿·马丁车队策略主管 Bernie Collins 介绍进站通道与策略。", action: "走进进站通道" },
      ],
    },
  },
};
