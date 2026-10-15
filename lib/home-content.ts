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
      body: "Not everything valuable arrives as a project or analysis. Some signals ask only for presence.",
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
      title: "一颗心智，四种信号。",
      statement: "从系统、策略与故事出发，以四种视角持续理解事物如何运转。",
      primary: "探索四种信号",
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
      label: "连接命题",
      title: "领域不同，理解事物的本能相同。",
      body: "系统揭示连接，策略指明方向，故事让答案值得被记住。",
    },
    signalEngine: {
      label: "01—04 / 信号系统",
      title: "四种信号，共享同一条思考主线。",
      stageCaption: "一颗心智 / 四种视角",
      items: [
        {
          id: "work",
          label: "工作与学习",
          kicker: "系统 / 决策",
          thesis: "把复杂问题转化为真正可用的决定。",
          proof:
            "Cornell 工程硕士与 NUS 管理学硕士塑造了这套视角。Kopi & Co 将它用于一张 42 家门店的运营网络，让周一决策透明可解释。",
          link: "进入工作与学习",
        },
        {
          id: "formula-1",
          label: "一级方程式",
          kicker: "速度 / 取舍",
          thesis: "终点排名只是阅读比赛的起点。",
          proof:
            "速度与策略必须放进争冠语境。证据先行，并始终区分赛道观察与个人解读。",
          link: "进入一级方程式",
        },
        {
          id: "gaming",
          label: "游戏",
          kicker: "迭代 / 精进",
          thesis: "真正的执行力，来自不断加深的理解。",
          proof:
            "以 TheFakerShy 之名进入《最终幻想 XIV》高难度 PvE：反复练习、协同执行，并理解从首次通关到稳定掌握之间的距离。",
          link: "进入游戏",
        },
        {
          id: "life",
          label: "生活与随笔",
          kicker: "地点 / 留心",
          thesis: "在目标之外，也认真感受生活的纹理。",
          proof:
            "新加坡是此刻的章节：科技与用心挑选的物件，餐桌与街道，以及值得记下的观察和交谈。",
          link: "进入生活与随笔",
        },
      ],
    },
    selectedThreads: {
      label: "精选线索 / 03",
      title: "值得继续追踪的问题。",
      items: [
        {
          signal: "work",
          label: "Kopi & Co",
          href: "/zh/work/kopi-and-co",
          title: "三家门店，一个周一决策。",
          summary:
            "一个把透明规则、门店证据与每周运营选择连接起来的学术原型。",
        },
        {
          signal: "formula-1",
          label: "一级方程式",
          href: "/zh/formula-1/the-cost-of-a-stop",
          title: "一次进站的代价。",
          summary:
            "从 2019 匈牙利站出发，亲手调整假设，检验一次进站后的追及条件。",
        },
        {
          signal: "gaming",
          label: "游戏",
          href: "/zh/gaming/windows-and-chance",
          title: "准备之后，仍有随机。",
          summary:
            "从一次真实的 FF14 捕鱼经历出发，拆解机会链，并用小实验理解准备与随机。",
        },
      ],
    },
    fieldNotes: {
      label: "生活现场",
      title: "把视野拉得更宽。",
      body: "并非所有重要之物都以项目或分析出现。有些信号，只需要认真在场。",
      items: [
        { title: "地点", body: "新加坡，以及仍在展开的当下章节。" },
        { title: "物件", body: "科技与那些经得起选择、值得留下的东西。" },
        { title: "片刻", body: "餐食、街道、观察与值得带往以后的一段交谈。" },
      ],
    },
    now: currentSnapshots.zh,
    journey: {
      label: "个人旅程",
      title: "这是一条路径，不是一份简历。",
      body: "每一处都拓宽了视野：新的学科、新的问题，也带来重新理解全局的方法。",
      items: [
        { place: "Moreau Catholic", location: "加利福尼亚" },
        { place: "Indiana University", location: "布卢明顿" },
        { place: "Cornell", location: "伊萨卡" },
        { place: "NUS", location: "新加坡" },
      ],
    },
    contact: {
      label: "保持连接",
      title: "好的想法，在同行中走得更远。",
      body: "专业与职业交流可以从 LinkedIn 开始；项目和代码可以通过 GitHub 继续了解。",
      action: "前往 GitHub / TheRealFakerShy",
    },
  },
};

