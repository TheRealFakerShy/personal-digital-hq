import type { Locale } from "@/lib/site";

type Decision = { number: string; title: string; body: string };
type Screen = { number: string; title: string; body: string; image: string; alt: string };
type Lesson = { number: string; label: string; title: string; body: string; correction: string };

export type KopiCaseContent = {
  locale: Locale;
  breadcrumb: string;
  overline: string;
  title: string;
  thesis: string;
  context: string;
  facts: readonly { value: string; label: string }[];
  briefHeading: string;
  briefBody: readonly string[];
  decisions: readonly Decision[];
  contributionHeading: string;
  contributionIntro: string;
  contributions: readonly { title: string; body: string }[];
  lineageHeading: string;
  lineage: readonly { title: string; body: string }[];
  ui: { brief: string; disclosure: string; can: string; cannot: string; response: string; enlarge: string; close: string; original: string };
  systemLabel: string;
  systemHeading: string;
  systemBody: string;
  screens: readonly Screen[];
  lessonsLabel: string;
  lessonsHeading: string;
  lessons: readonly Lesson[];
  boundariesLabel: string;
  boundariesHeading: string;
  boundaries: readonly { title: string; can: string; cannot: string; response: string }[];
  principle: string;
  disclosureHeading: string;
  disclosureBody: readonly string[];
  teamHeading: string;
  teamBody: string;
  team: readonly string[];
  closeLabel: string;
  closeHeading: string;
  closeBody: string;
  back: string;
  metadata: { title: string; description: string };
};

const en: KopiCaseContent = {
  locale: "en",
  breadcrumb: "Work & Learning / Academic case study",
  overline: "NUS BMS5121 · Prototype Sprint · Group 1 · 2026",
  title: "Kopi & Co",
  thesis: "Forty minutes is not the limitation. It is the design brief.",
  context: "A decision-support prototype for a regional café operator: turn twelve weeks of outlet data into a Monday operating conversation that can be inspected, challenged, and used.",
  facts: [
    { value: "40", label: "minutes to prepare" },
    { value: "42", label: "outlets reviewed" },
    { value: "12", label: "weeks of data" },
    { value: "03", label: "decisions to make" },
  ],
  briefHeading: "One morning. Three decisions.",
  briefBody: [
    "At 9:00 on Monday, Priya receives the operating workbooks. At 9:40, she chairs the meeting. The prototype does not attempt to explain everything in between.",
    "It creates a defensible shortlist, shows the evidence behind each flag, and lets the manager interrogate the business rules before acting.",
  ],
  decisions: [
    { number: "01", title: "Which three outlets?", body: "A small intervention queue, not a wall of metrics." },
    { number: "02", title: "Where should labour hours move?", body: "Use weekly evidence to support a bounded review of hours for the coming fortnight." },
    { number: "03", title: "Which product lines need action?", body: "Distinguish Review from Pull using the final group's explicitly synthetic product data." },
  ],
  ui: { brief: "The brief", disclosure: "Process / attribution", can: "Can establish", cannot: "Cannot establish", response: "Design response", enlarge: "Enlarge screenshot", close: "Close screenshot", original: "Open full image" },
  contributionHeading: "My contribution: the discipline behind the screen",
  contributionIntro: "My personal prototype branch focused on problem framing, analytical rules, AI-assisted iteration, and critical review. The three screens shown in this case belong to the shared Group 1 final submission.",
  contributions: [
    { title: "Keep the evidence fixed", body: "I held the personal branch to its 504-row outlet-week dataset, distinguished flagging from ranking, and challenged product or roster recommendations that the available fields could not justify." },
    { title: "Challenge the AI output", body: "I audited formulas, rule behaviour, explanations, charts, and interaction states. Corrections included complaint tie-breaking, an inflated percentage, an inappropriate negative chart axis, and wording that overstated the shortlist." },
    { title: "Make the reasoning presentable", body: "I worked on structured prompts and presentation framing. Later reflection revisited the information gaps and workflow; those retrospective interpretations are distinguished from methods documented during the original sprint." },
  ],
  lineageHeading: "Three versions, clearly separated",
  lineage: [
    { title: "Personal prototype", body: "A fixed synthetic outlet-week dataset: 504 observations across 42 outlets and 12 weeks. Its outlet IDs and results belong to that branch." },
    { title: "Group 1 final", body: "A separate synthetic master dataset: 3,024 product-level rows, 22 fields, and six product categories across 42 outlets and 12 weeks. It contains 28 Singapore, seven Johor Bahru, and seven Kuala Lumpur outlets. Outlet IDs differ from the personal branch, so this is not a simple extension of the same CSV." },
    { title: "Later reflection", body: "The subsequent managerial problem-solving case re-examined the project. New analytical framings are retrospective, rather than claims about how the original sprint was conducted." },
  ],
  systemLabel: "The operating surface",
  systemHeading: "Three screens, one line of reasoning",
  systemBody: "The workflow moves from prioritising visits, to inspecting evidence, to interrogating policy. Retuning the rules closes the loop: all 42 outlets must be evaluated again. These are interaction steps supporting the three business decisions above.",
  screens: [
    { number: "01", title: "Monday decisions", body: "The network collapses into three intervention visits, each with one reason and the number that proves it.", image: "/work/kopi-and-co/screen-1.webp", alt: "Kopi & Co Monday decisions screen showing the top three intervention outlets and what needs action." },
    { number: "02", title: "Outlet briefing", body: "A flagged outlet can be read against its own history, comparable peers, or the whole network. The lens changes; the flag does not.", image: "/work/kopi-and-co/screen-2.webp", alt: "Kopi & Co outlet briefing for Mapletree Business City showing labour productivity evidence and comparison lenses." },
    { number: "03", title: "Triage rules", body: "Business-readable rules show what they catch. Priya can reorder or retune them, preview the new shortlist, then apply or reset.", image: "/work/kopi-and-co/screen-3.webp", alt: "Kopi & Co triage rule panel with editable outlet rules, preview results, and product rules." },
  ],
  lessonsLabel: "What we got wrong",
  lessonsHeading: "The prototype improved when we tested its claims, not its appearance.",
  lessons: [
    { number: "01", label: "Computation", title: "A dashboard that only looked live", body: "The first interface recycled the same Top 3 after rule changes. It looked dynamic while the shortlist was effectively fixed.", correction: "Correction: rebuild the ranking from the full dataset whenever data or rules change." },
    { number: "02", label: "Interaction", title: "Design logic fought user logic", body: "The engine required thresholds to flag outlets before priority could rank them. A manager naturally tried changing priority first.", correction: "Correction: provide sensible defaults, on-page guidance, and a live consequence preview." },
    { number: "03", label: "Evidence", title: "The data could not support every answer", body: "Outlet-week data could locate wastage and labour problems, but not name a product or construct a shift roster.", correction: "Correction: enrich the product layer transparently and bound labour advice to weekly hours." },
  ],
  boundariesLabel: "Evidence boundary",
  boundariesHeading: "Decision resolution cannot exceed data resolution.",
  boundaries: [
    { title: "Product", can: "The outlet-week data can identify abnormal wastage.", cannot: "It cannot identify a product line.", response: "A declared synthetic product layer supports Review / Pull decisions without pretending it proves causality." },
    { title: "Labour", can: "Weekly outlet data can identify labour inefficiency.", cannot: "It cannot produce a shift-, role-, or employee-level roster.", response: "The screen proposes a bounded weekly-hours ask; the manager owns implementation." },
  ],
  principle: "The tool should prioritise attention, not replace management judgement.",
  disclosureHeading: "Process and AI disclosure",
  disclosureBody: [
    "This was an AI-assisted prototype sprint. The team used generative tools for implementation, revision, prompt engineering, and presentation production, while recording the prompts, failures, corrections, and human decisions in the submitted declaration.",
    "The most important work was evaluative: rejecting unsupported precision, correcting examples against the data, separating observed evidence from management judgement, and testing whether the interface actually recomputed its decisions.",
    "The figures pictured here belong to the final group’s synthetic product-level dataset. They are not live operating results, and they should not be read as results from my earlier personal dataset.",
  ],
  teamHeading: "A shared Group 1 submission",
  teamBody: "The final prototype and presentation were a shared eight-person submission. My personal branch and later reflection are described separately above; the final interface is credited to the group.",
  team: ["Aryaman Agrawal", "Bachtsevanos Konstantinos", "Chen Qianlei", "Li Jinglin", "Lou Jingchang", "Lu Jiayu", "Mao Ting", "Utkarsh Tyagi"],
  closeLabel: "The lasting lesson",
  closeHeading: "A quiet dashboard does not necessarily mean a healthy business.",
  closeBody: "Rules need ownership. Data needs validation. Managers still need context. The better system is not the one that looks most complete, but the one that makes its limits visible enough to support a better decision.",
  back: "Back to Work & Learning",
  metadata: { title: "Kopi & Co Case Study", description: "A bilingual academic case study on turning 42 outlets and 12 weeks of data into an interrogable Monday decision system." },
};

const zh: KopiCaseContent = {
  locale: "zh",
  breadcrumb: "工作与学习 / 学术案例",
  overline: "新加坡国立大学（NUS）BMS5121 · 原型冲刺 · 第 1 组 · 2026",
  title: "Kopi & Co",
  thesis: "四十分钟，准备好一场周一会议。",
  context: "一个面向区域连锁咖啡店的决策支持原型：从十二周的门店数据中找出问题，帮助管理者准备周一会议。",
  facts: [
    { value: "40", label: "分钟准备时间" },
    { value: "42", label: "家门店" },
    { value: "12", label: "周数据" },
    { value: "03", label: "项核心决定" },
  ],
  briefHeading: "一个早晨，三个决定。",
  briefBody: [
    "周一 9:00，区域经理 Priya 收到运营工作簿；9:40，她就要主持会议。只有四十分钟，先看什么，才能作出有用的决定？",
    "它先筛出值得关注的门店，再把原因和数据摆清楚，让管理者在采取行动前检查规则是否合理。",
  ],
  decisions: [
    { number: "01", title: "先去看哪三家门店？", body: "筛出最值得优先走访的三家，让会议有明确重点。" },
    { number: "02", title: "各店工时怎么调整？", body: "根据每周数据，讨论接下来两周各门店的工时安排。" },
    { number: "03", title: "哪些产品线需要处理？", body: "依据小组终稿中的合成产品数据，筛出需要复核（Review）或下架（Pull）的产品线。" },
  ],
  ui: { brief: "任务约束", disclosure: "过程 / 贡献", can: "能够支持", cannot: "无法支持", response: "设计回应", enlarge: "放大截图", close: "关闭截图", original: "打开完整图片" },
  contributionHeading: "我的贡献：界面背后的判断",
  contributionIntro: "我的个人原型分支聚焦问题界定、分析规则、AI 辅助迭代与批判性复核。本页展示的三个界面来自第 1 组共同提交的最终原型。",
  contributions: [
    { title: "先弄清数据能回答什么", body: "在个人分支里，我用 504 条门店周度记录分析问题，区分预警条件和排序规则，也检查这些字段能否支持产品或排班建议。" },
    { title: "审视 AI 输出", body: "我检查公式、规则行为、解释、图表与交互状态；修正包括投诉排序的同分处理、夸大的百分比、不合理的负数坐标轴，以及对名单范围表达过度的措辞。" },
    { title: "把思路讲清楚", body: "我参与整理提示词和演示内容。项目结束后，又从信息缺口和工作流的角度重新复盘，继续追问原型里还有哪些问题值得解决。" },
  ],
  lineageHeading: "从个人尝试到小组终稿",
  lineage: [
    { title: "个人原型", body: "固定的合成门店周度数据：42 家门店、12 周，共 504 条观察。门店编号和分析结果只对应这一分支。" },
    { title: "第 1 组终稿", body: "小组终稿使用另一份合成数据：3,024 条产品级记录、22 个字段、6 类产品，覆盖 42 家门店和 12 周，其中新加坡 28 家、新山 7 家、吉隆坡 7 家。门店编号也与个人分支不同。" },
    { title: "后续反思", body: "后续的管理问题解决案例再次分析了这个项目，并引入新的分析框架。这里呈现的是项目结束后的思考。" },
  ],
  systemLabel: "运营界面",
  systemHeading: "三个界面，串起一次决策",
  systemBody: "先选出优先走访的门店，再查看具体问题，最后检查筛选规则。规则一改，42 家门店的结果就重新计算，方便管理者比较调整前后的差别。",
  screens: [
    { number: "01", title: "周一决策", body: "从全部门店中选出三家优先走访，每张卡片说明原因，并给出对应数据。", image: "/work/kopi-and-co/screen-1.webp", alt: "Kopi & Co 周一决策界面，展示三家优先干预门店及行动事项。" },
    { number: "02", title: "门店简报", body: "把一家门店和自身历史、同类门店或整个门店网络比较，理解问题到底出在哪里。", image: "/work/kopi-and-co/screen-2.webp", alt: "Kopi & Co Mapletree Business City 门店简报，展示劳动生产率证据和比较视角。" },
    { number: "03", title: "筛选规则", body: "规则用业务人员看得懂的方式呈现。Priya 可以调整阈值和优先级，先看名单怎样变化，再决定是否应用。", image: "/work/kopi-and-co/screen-3.webp", alt: "Kopi & Co 筛选规则面板，包含门店规则、结果预览与产品规则。" },
  ],
  lessonsLabel: "我们做错了什么",
  lessonsHeading: "不只看界面好不好看，也要检查结果对不对。",
  lessons: [
    { number: "01", label: "计算", title: "规则改了，名单却没变", body: "最初版本在规则变化后仍循环使用同一组 Top 3。界面看似动态，名单却几乎是固定的。", correction: "修正：数据或规则一旦变化，就从完整数据集重新计算排名。" },
    { number: "02", label: "交互", title: "设计逻辑与用户逻辑互相打架", body: "引擎要求阈值先触发门店，再由优先级排序；管理者却自然会先调整优先级。", correction: "修正：提供合理默认值、页面提示和实时影响预览。" },
    { number: "03", label: "证据", title: "数据无法支持每一个答案", body: "门店周度数据能发现浪费和人效问题，但要判断具体产品或安排班表，还需要更细的数据。", correction: "修正：透明补充产品层，并把劳动建议限制为每周工时。" },
  ],
  boundariesLabel: "证据边界",
  boundariesHeading: "决策精度不能超过数据精度。",
  boundaries: [
    { title: "产品", can: "门店周度数据能识别异常浪费。", cannot: "它不能识别具体产品线。", response: "补充合成产品数据，用于演示复核和下架的筛选规则。" },
    { title: "人力", can: "周度门店数据能识别人效异常。", cannot: "它不能生成班次、岗位或员工层面的排班。", response: "界面只提出有限的周工时建议；具体实施仍由管理者负责。" },
  ],
  principle: "工具应当帮助管理者分配注意力，而不是替代管理判断。",
  disclosureHeading: "过程与 AI 使用说明",
  disclosureBody: [
    "这是一次 AI 辅助的原型冲刺。团队使用生成式工具参与实现、修改、提示词工程与演示制作，并在提交的声明中记录了提示词、失败、修正与人工决定。",
    "我在这个过程中学到，生成一个能看的界面只是开始。还要核对公式和数据，检查规则修改后结果是否真的变化，再把需要管理者判断的部分说明白。",
    "截图采用小组终稿的合成产品级数据，与前述个人分支使用的数据不同。",
  ],
  teamHeading: "第 1 组共同提交",
  teamBody: "最终原型与演示由以下八位组员共同完成；我的个人尝试与贡献见上文。",
  team: ["Aryaman Agrawal", "Bachtsevanos Konstantinos", "Chen Qianlei", "Li Jinglin", "Lou Jingchang", "Lu Jiayu", "Mao Ting", "Utkarsh Tyagi"],
  closeLabel: "最终留下的判断",
  closeHeading: "没有预警，也值得问一句为什么。",
  closeBody: "规则要有人维护，数据要经得起检查，管理者也需要了解现场情况。这个项目让我更在意：系统给出的建议，是否真的能帮助人做决定。",
  back: "返回工作与学习",
  metadata: { title: "Kopi & Co 案例研究", description: "双语学术案例：如何把 42 家门店与 12 周数据转化为一套可质疑、可调整的周一决策系统。" },
};

export const kopiCaseContent = { en, zh } as const;

