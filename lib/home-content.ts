import { currentSnapshots } from "@/lib/current-snapshot";
import type { Locale, RouteKey } from "@/lib/site";

export type Signal = {
  id: Extract<RouteKey, "work" | "formula-1" | "gaming" | "life">;
  label: string;
  kicker: string;
  thesis: string;
  proof: string;
  link: string;
};
export type Thread = {
  href?: string;
  signal: Signal["id"];
  label: string;
  title: string;
  summary: string;
};
export type HomeContent = {
  lang: "en" | "zh-CN";
  hero: {
    overline: string;
    title: string;
    statement: string;
    primary: string;
    secondary: string;
  };
  identity: { accessibleLabel: string; items: readonly string[] };
  thesis: { label: string; title: string; body: string };
  signalEngine: {
    label: string;
    title: string;
    stageCaption: string;
    items: readonly Signal[];
  };
  selectedThreads: { label: string; title: string; items: readonly Thread[] };
  fieldNotes: {
    label: string;
    title: string;
    body: string;
    items: readonly { title: string; body: string }[];
  };
  now: {
    label: string;
    title: string;
    updatedAt: string;
    displayDate: string;
    items: readonly { label: string; value: string }[];
  };
  journey: {
    label: string;
    title: string;
    body: string;
    items: readonly { place: string; location: string }[];
  };
  contact: { label: string; title: string; body: string; action: string };
};

export const homeContent: Record<Locale, HomeContent> = {
  en: {
    lang: "en",
    hero: {
      overline: "Ronaldo Li · Personal Digital HQ",
      title: "One mind. Four signals.",
      statement:
        "Systems, strategy, and stories—four ways of paying closer attention to how things work.",
      primary: "Explore the signals",
      secondary: "About Ronaldo",
    },
    identity: {
      accessibleLabel: "Identity markers",
      items: [
        "Jinglin Li / 李京霖",
        "Systems / Strategy / Stories",
        "ronaldoli.com",
        "TheFakerShy",
      ],
    },
    thesis: {
      label: "Connecting thesis",
      title: "Different fields. The same instinct to understand.",
      body: "Systems show what connects. Strategy reveals where to move. Stories make the answer worth remembering.",
    },
    signalEngine: {
      label: "01—04 / Signal system",
      title: "Four signals. One connected way of thinking.",
      stageCaption: "One mind / Four lenses",
      items: [
        {
          id: "work",
          label: "Work & Learning",
          kicker: "Systems / Decisions",
          thesis: "Turn complexity into decisions people can use.",
          proof:
            "Cornell MEng and NUS MiM shape the lens. Kopi & Co puts it to work: a transparent Monday decision system for a 42-outlet café network.",
          link: "Enter Work & Learning",
        },
        {
          id: "formula-1",
          label: "Formula 1",
          kicker: "Pace / Consequence",
          thesis: "Look beyond the finishing order.",
          proof:
            "Pace and strategy matter inside championship context. Evidence comes first; observation and interpretation remain clearly distinct.",
          link: "Enter Formula 1",
        },
        {
          id: "gaming",
          label: "Gaming",
          kicker: "Iteration / Mastery",
          thesis: "Execution improves when understanding catches up.",
          proof:
            "As TheFakerShy: Final Fantasy XIV, high-end PvE, repeated practice, and the learning between a first clear and a clean one.",
          link: "Enter Gaming",
        },
        {
          id: "life",
          label: "Life & Notes",
          kicker: "Place / Attention",
          thesis: "Notice the texture around the work.",
          proof:
            "Singapore is the current chapter: technology and considered objects, meals and streets, observations and conversations kept with care.",
          link: "Enter Life & Notes",
        },
      ],
    },
    selectedThreads: {
      label: "Selected threads / 03",
      title: "Questions worth following further.",
      items: [
        {
          signal: "work",
          label: "Kopi & Co",
          href: "/work/kopi-and-co",
          title: "Three outlets. One Monday decision.",
          summary:
            "An academic prototype connecting transparent rules, outlet evidence, and a clear weekly operating choice.",
        },
        {
          signal: "formula-1",
          label: "Formula 1",
          href: "/formula-1/the-cost-of-a-stop",
          title: "The cost of a stop.",
          summary:
            "Hungary 2019, a strategic trade-off, and a hands-on experiment in the time it takes to catch.",
        },
        {
          signal: "gaming",
          label: "Gaming",
          href: "/gaming/windows-and-chance",
          title: "Prepared, still uncertain.",
          summary:
            "A real FFXIV fishing story, layered opportunity, and an experiment in the difference between preparation and luck.",
        },
      ],
    },
    fieldNotes: {
      label: "Life field notes",
      title: "A wider aperture.",
      body: "Long walks in Singapore, a practical dinner plan and a classroom challenge that ended one centimetre short.",
      items: [
        {
          title: "Places",
          body: "Singapore, and the character of a chapter still unfolding.",
        },
        {
          title: "Objects",
          body: "Technology and considered things that earn their place.",
        },
        {
          title: "Moments",
          body: "Meals, streets, observations, and conversations worth carrying forward.",
        },
      ],
    },
    now: currentSnapshots.en,
    journey: {
      label: "Personal journey",
      title: "A route, not a résumé.",
      body: "Each place widened the frame: new disciplines, new questions, and a different way to see the whole.",
      items: [
        { place: "Moreau Catholic", location: "California" },
        { place: "Indiana University", location: "Bloomington" },
        { place: "Cornell", location: "Ithaca" },
        { place: "NUS", location: "Singapore" },
      ],
    },
    contact: {
      label: "Open channel",
      title: "Ideas travel further in good company.",
      body: "For professional conversations, find me on LinkedIn. For projects and code, follow my public GitHub profile.",
      action: "Visit GitHub / TheRealFakerShy",
    },
  },
  zh: {
    lang: "zh-CN",
    hero: {
      overline: "Ronaldo Li · 个人数字总部",
      title: "四种热爱，同一个我。",
      statement: "记录我的工作与学习，也聊赛车、游戏和生活中的好奇与热爱。",
      primary: "从兴趣开始",
      secondary: "认识 Ronaldo",
    },
    identity: {
      accessibleLabel: "身份信息",
      items: [
        "Jinglin Li / 李京霖",
        "系统 / 策略 / 故事",
        "ronaldoli.com",
        "TheFakerShy",
      ],
    },
    thesis: {
      label: "贯穿其中的好奇心",
      title: "领域不同，好奇心相通。",
      body: "把问题想清楚，把选择做扎实，也把过程好好讲出来。",
    },
    signalEngine: {
      label: "01—04 / 我的四个领域",
      title: "做事的方式，也藏在热爱里。",
      stageCaption: "同一个我 / 四种视角",
      items: [
        {
          id: "work",
          label: "工作与学习",
          kicker: "系统 / 决策",
          thesis: "把复杂问题理清，让下一步更好做决定。",
          proof:
            "从康奈尔的系统工程到 NUS 的管理学，我一直在学习如何把分析落到实际问题上。Kopi & Co 就是一次尝试：用 42 家门店的数据，帮助管理者安排周一的重点工作。",
          link: "进入工作与学习",
        },
        {
          id: "formula-1",
          label: "一级方程式",
          kicker: "速度 / 取舍",
          thesis: "除了谁赢了，我还想知道为什么。",
          proof:
            "看圈速、轮胎和进站，也看车手的选择如何影响一场比赛、一个赛季。",
          link: "进入一级方程式",
        },
        {
          id: "gaming",
          label: "游戏",
          kicker: "迭代 / 精进",
          thesis: "从第一次打过，到每一次都打好。",
          proof:
            "在《最终幻想 XIV》里，我是 TheFakerShy。打高难、研究远敏、翻 Logs，也会守着鱼皇窗口，等一条迟迟不来的鱼。",
          link: "进入游戏",
        },
        {
          id: "life",
          label: "生活与随笔",
          kicker: "城市 / 日常",
          thesis: "也给日常的小事留点位置。",
          proof:
            "最近在新加坡读书。课余会留意好用的科技产品、好吃的一餐，以及街头和交谈中值得记下的小事。",
          link: "进入生活与随笔",
        },
      ],
    },
    selectedThreads: {
      label: "精选内容 / 03",
      title: "从这几个故事开始。",
      items: [
        {
          signal: "work",
          label: "Kopi & Co",
          href: "/zh/work/kopi-and-co",
          title: "三家门店，一个周一决策。",
          summary:
            "一个课程小组项目：用门店数据筛选问题，再把分析做成管理者能直接使用的原型。",
        },
        {
          signal: "formula-1",
          label: "一级方程式",
          href: "/zh/formula-1/the-cost-of-a-stop",
          title: "一次进站的代价。",
          summary:
            "回看 2019 年匈牙利站，试着调整圈速与进站参数，看看汉密尔顿为什么追得上。",
        },
        {
          signal: "gaming",
          label: "游戏",
          href: "/zh/gaming/windows-and-chance",
          title: "准备之后，还要等一口。",
          summary:
            "从钓起碧空之心的经历，聊聊前置、窗口、脱钩，以及准备之外的运气。",
        },
      ],
    },
    fieldNotes: {
      label: "生活现场",
      title: "把视野拉得更宽。",
      body: "在新加坡走路，琢磨晚饭怎么做，也记下课堂挑战里差的一厘米。生活里具体的小事，都值得留一点位置。",
      items: [
        { title: "地点", body: "记录在新加坡生活和读书的日常。" },
        { title: "物件", body: "聊聊真正用得顺手、愿意一直留着的东西。" },
        { title: "片刻", body: "好吃的一餐，路上的见闻，还有值得记住的对话。" },
      ],
    },
    now: currentSnapshots.zh,
    journey: {
      label: "个人旅程",
      title: "一路走来。",
      body: "从加利福尼亚、布卢明顿、伊萨卡到新加坡，每一段学习和生活都改变了我看问题的方式。",
      items: [
        { place: "Moreau Catholic", location: "加利福尼亚" },
        { place: "印第安纳大学伯明顿分校", location: "布卢明顿" },
        { place: "康奈尔大学", location: "伊萨卡" },
        { place: "新加坡国立大学", location: "新加坡" },
      ],
    },
    contact: {
      label: "保持连接",
      title: "有共同的兴趣，或想一起做点什么？",
      body: "欢迎聊合作、工作机会，也欢迎交流赛车、游戏和生活。",
      action: "前往 GitHub / TheRealFakerShy",
    },
  },
};

