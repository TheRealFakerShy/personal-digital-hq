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
  thesis: "四十分钟不是限制，而是设计任务本身。",
  context: "为区域连锁咖啡运营设计的一套决策支持原型：把十二周门店数据转化为一次可审视、可质疑、可执行的周一运营讨论。",
  facts: [
    { value: "40", label: "分钟准备时间" },
    { value: "42", label: "家门店" },
    { value: "12", label: "周数据" },
    { value: "03", label: "项核心决定" },
  ],
  briefHeading: "一个早晨，三个决定。",
  briefBody: [
    "周一 9:00，Priya 收到运营工作簿；9:40，她要主持会议。这个原型并不试图解释中间的一切。",
    "它建立一份可辩护的优先名单，呈现每个预警背后的证据，并允许管理者在采取行动前质疑业务规则。",
  ],
  decisions: [
    { number: "01", title: "先去看哪三家门店？", body: "一份小而明确的干预队列，而不是指标墙。" },
    { number: "02", title: "劳动工时应如何调整？", body: "用周度证据支持未来两周的有限工时复核。" },
    { number: "03", title: "哪些产品线需要处理？", body: "以小组终稿中明确声明的合成产品数据，区分 Review 与 Pull。" },
  ],
  ui: { brief: "任务约束", disclosure: "过程 / 贡献", can: "能够支持", cannot: "无法支持", response: "设计回应", enlarge: "放大截图", close: "关闭截图", original: "打开完整图片" },
  contributionHeading: "我的贡献：界面背后的判断",
  contributionIntro: "我的个人原型分支聚焦问题界定、分析规则、AI 辅助迭代与批判性复核。本页展示的三块屏幕属于第 1 组共同完成的最终提交。",
  contributions: [
    { title: "固定证据边界", body: "个人分支始终以 504 行门店周度数据为边界，区分触发预警与排序，并质疑现有字段无法支持的产品和精确排班建议。" },
    { title: "审视 AI 输出", body: "我检查公式、规则行为、解释、图表与交互状态；修正包括投诉排序的同分处理、夸大的百分比、不合理的负数坐标轴，以及对名单范围表达过度的措辞。" },
    { title: "让推理能被讲清", body: "我参与结构化提示词与演示叙事的整理。后来的反思重新审视了信息缺口和工作流；这些事后解释与原型冲刺当时记录的方法保持区分。" },
  ],
  lineageHeading: "三个版本，清晰区分",
  lineage: [
    { title: "个人原型", body: "固定的合成门店周度数据：42 家门店、12 周，共 504 条观察。门店编号和分析结果只对应这一分支。" },
    { title: "第 1 组终稿", body: "另一份合成主数据：3,024 行产品级记录、22 个字段、6 类产品，覆盖 42 家门店和 12 周；门店分布为新加坡 28 家、新山 7 家、吉隆坡 7 家。它与个人分支的门店编号不同，不能说成在同一 CSV 上简单扩充产品列。" },
    { title: "后续反思", body: "之后的管理问题解决案例重新审视了这个项目。新引入的分析框架属于事后反思，不倒推为原型冲刺当时已经采用的方法。" },
  ],
  systemLabel: "运营界面",
  systemHeading: "三块屏幕，一条推理链",
  systemBody: "工作流从确定访问优先级，走向证据，再走向规则质询。修改规则后，对全部 42 家门店重新计算，形成闭环；这些交互步骤服务于前面的三个业务决定。",
  screens: [
    { number: "01", title: "周一决策", body: "把整张网络压缩为三家干预门店；每张卡只保留一个理由和证明它的数字。", image: "/work/kopi-and-co/screen-1.webp", alt: "Kopi & Co 周一决策界面，展示三家优先干预门店及行动事项。" },
    { number: "02", title: "门店简报", body: "同一预警可以相对自身历史、同类门店或整个网络解释。比较视角会变，预警本身不会。", image: "/work/kopi-and-co/screen-2.webp", alt: "Kopi & Co Mapletree Business City 门店简报，展示劳动生产率证据和比较视角。" },
    { number: "03", title: "分诊规则", body: "业务语言写成的规则直接显示会捕捉哪些门店；Priya 可以重新排序或调参，先预览，再应用或重置。", image: "/work/kopi-and-co/screen-3.webp", alt: "Kopi & Co 分诊规则面板，包含门店规则、预览结果与产品规则。" },
  ],
  lessonsLabel: "我们做错了什么",
  lessonsHeading: "原型真正进步，是因为我们检验了它的主张，而不只是外观。",
  lessons: [
    { number: "01", label: "计算", title: "一个只是看起来实时的仪表盘", body: "最初版本在规则变化后仍循环使用同一组 Top 3。界面看似动态，名单却几乎是固定的。", correction: "修正：数据或规则一旦变化，就从完整数据集重新计算排名。" },
    { number: "02", label: "交互", title: "设计逻辑与用户逻辑互相打架", body: "引擎要求阈值先触发门店，再由优先级排序；管理者却自然会先调整优先级。", correction: "修正：提供合理默认值、页面提示和实时影响预览。" },
    { number: "03", label: "证据", title: "数据无法支持每一个答案", body: "门店周度数据能定位浪费和劳动问题，却无法点名某个产品，更无法生成具体班表。", correction: "修正：透明补充产品层，并把劳动建议限制为每周工时。" },
  ],
  boundariesLabel: "证据边界",
  boundariesHeading: "决策精度不能超过数据精度。",
  boundaries: [
    { title: "产品", can: "门店周度数据能识别异常浪费。", cannot: "它不能识别具体产品线。", response: "明确声明的合成产品层用于支持 Review / Pull 判断，但不假装证明因果。" },
    { title: "劳动", can: "周度门店数据能识别劳动效率异常。", cannot: "它不能生成班次、岗位或员工层面的排班。", response: "界面只提出有限的周工时建议；具体实施仍由管理者负责。" },
  ],
  principle: "工具应当帮助管理者分配注意力，而不是替代管理判断。",
  disclosureHeading: "过程与 AI 使用说明",
  disclosureBody: [
    "这是一次 AI 辅助的原型冲刺。团队使用生成式工具参与实现、修改、提示词工程与演示制作，并在提交的声明中记录了提示词、失败、修正与人工决定。",
    "真正关键的是评估工作：拒绝没有证据支持的精确度，以数据纠正示例，把观察证据与管理判断分开，并验证界面是否真的重新计算决策。",
    "截图中的数字来自小组终稿的合成产品级数据；它们不是实时经营结果，也不能当作个人分支早期数据的分析结果。",
  ],
  teamHeading: "第 1 组共同提交",
  teamBody: "最终原型与演示为八人共同提交。本页在上文单独说明我的个人分支与后续反思，最终界面归属于小组共同成果。",
  team: ["Aryaman Agrawal", "Bachtsevanos Konstantinos", "Chen Qianlei", "Li Jinglin", "Lou Jingchang", "Lu Jiayu", "Mao Ting", "Utkarsh Tyagi"],
  closeLabel: "最终留下的判断",
  closeHeading: "安静的仪表盘，并不一定代表健康的业务。",
  closeBody: "规则需要负责人，数据需要验证，管理者仍然需要语境。更好的系统不是看起来最完整的系统，而是能把自身边界呈现得足够清楚，从而帮助人作出更好决定的系统。",
  back: "返回工作与学习",
  metadata: { title: "Kopi & Co 案例研究", description: "双语学术案例：如何把 42 家门店与 12 周数据转化为一套可质疑、可调整的周一决策系统。" },
};

export const kopiCaseContent = { en, zh } as const;

