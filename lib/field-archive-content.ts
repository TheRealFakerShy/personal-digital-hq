import { directoryItems } from "@/lib/content-directory";
import { lifeNotes, noteDate, type LifeNote } from "@/lib/life-notes";
import { projectFieldbook } from "@/lib/project-fieldbook";
import type { Locale } from "@/lib/site";
import type { ArchiveRecord, ArchiveTopic } from "./field-archive";

const projects: Record<string, { period: string; topics: ArchiveTopic[] }> = {
  greenway: { period: "2023", topics: ["systems", "places", "evidence"] },
  service: { period: "2023", topics: ["systems", "practice"] },
  "citi-bike": { period: "2022", topics: ["systems", "places", "evidence"] },
  "cherry-street": { period: "undated", topics: ["places", "making"] },
  zhonghuan: { period: "2025", topics: ["systems", "practice"] },
  honeywell: { period: "2023", topics: ["systems", "evidence", "practice"] },
  siemens: { period: "2021", topics: ["systems", "making"] },
};

const noteTopics: Record<LifeNote["motif"], ArchiveTopic[]> = {
  conversation: ["practice"], questions: ["evidence", "systems"], market: ["practice", "places"],
  walk: ["places", "evidence"], kitchen: ["practice", "making"], tower: ["making", "practice"],
  interface: ["making", "systems"], air: ["places", "evidence"], tools: ["making", "practice"],
  race: ["practice", "evidence"], practice: ["practice"], handoff: ["practice", "systems"],
  cities: ["places", "evidence"], brief: ["making", "practice"],
};

type ShelfItem = {
  id: string;
  topics: ArchiveTopic[];
  en: [name: string, context: string, material: string, reflection: string];
  zh: [name: string, context: string, material: string, reflection: string];
  period?: string;
};

const cases: ShelfItem[] = [
  {
    id: "kopi", period: "2026", topics: ["systems", "evidence", "making"],
    en: ["Kopi & Co", "NUS · Team coursework", "Three linked prototype screens for an outlet decision.", "Which record makes the Monday recommendation change?"],
    zh: ["Kopi & Co", "新加坡国立大学 · 小组课程项目", "支持门店决策的三屏原型。", "哪条记录会改变周一的运营建议？"],
  },
  {
    id: "ocbc", period: "2026", topics: ["systems", "evidence"],
    en: ["OCBC digital transformation proposal", "NUS · BMS5121 team proposal", "Course proposal and a two-site pilot rehearsal.", "What would a pilot need to measure before approving the next investment?"],
    zh: ["OCBC 数字化转型提案", "新加坡国立大学 · BMS5121 小组提案", "课程提案与两站点试点推演。", "追加投入前，试点应当先测什么？"],
  },
  {
    id: "upclose", period: "2026", topics: ["evidence", "practice", "making"],
    en: ["UpClose", "NUS · BMS5513 team concept", "Survey reading, service concept and a conversation brief.", "What could a short conversation reveal about a job that its title leaves open?"],
    zh: ["UpClose", "新加坡国立大学 · BMS5513 小组方案", "问卷导读、服务概念与会谈准备单。", "一次短会谈能补上职位名称没说清的哪些细节？"],
  },
  {
    id: "requirements", topics: ["systems", "practice"],
    en: ["From requirements to acceptance", "Work case · Workflow and acceptance", "Six acceptance situations under two versions of a rule.", "Which examples would catch a misunderstood requirement before a handoff?"],
    zh: ["从需求到验收", "工作案例 · 流程与验收", "两版规则下的六组验收情境。", "交接前，哪些用例能暴露双方对需求的理解差异？"],
  },
];

const tools: ShelfItem[] = [
  {
    id: "queue-studio", topics: ["systems", "evidence"],
    en: ["Queue Studio", "Work · Service simulation", "Two schedules generated from the same arrivals and service times.", "Which jobs gain the most when a server is added?"],
    zh: ["排队实验室", "工作 · 服务模拟", "同一批到达与服务时长生成的两套配置。", "加一个工位，哪些订单最受益？"],
  },
  {
    id: "project-loom", topics: ["systems", "making"],
    en: ["Project Loom", "Work · Scheduling tool", "Editable task network, critical path and CSV output.", "If one task slips, which deliverables actually move?"],
    zh: ["项目编排台", "工作 · 排程工具", "可编辑任务网络、关键路径与 CSV 导出。", "一项任务延误，哪些交付物会跟着推迟？"],
  },
  {
    id: "stint-studio", topics: ["systems", "evidence", "practice"],
    en: ["Stint Studio", "Formula 1 · Strategy simulation", "Two tyre and stop plans compared on the same race clock.", "How many laps does an early stop need to earn back its loss?"],
    zh: ["轮胎节奏沙盘", "一级方程式 · 策略模拟", "同一比赛时钟下的两套轮胎与进站方案。", "提前进站的损失，要跑几圈才能追回？"],
  },
  {
    id: "race-vault", topics: ["evidence", "practice"],
    en: ["Race Vault", "Formula 1 · Replay and analysis", "Recorded runs, sampled speed traces and lap comparisons.", "Where does the gap first open when comparing two laps?"],
    zh: ["赛车回放室", "一级方程式 · 回放与分析", "比赛回放、速度采样与单圈对照。", "把两圈放在一起，差距最早从哪儿拉开？"],
  },
  {
    id: "circuit-workshop", topics: ["making", "practice"],
    en: ["Circuit Workshop", "Formula 1 · Circuit design", "Editable layouts, reference laps and sector timing.", "How does changing one corner move the next braking point?"],
    zh: ["赛道工坊", "一级方程式 · 赛道设计", "可编辑路线、参考圈与分段计时。", "改一个弯，会怎样改变下一处刹车点？"],
  },
  {
    id: "data-studio", topics: ["evidence", "making"],
    en: ["Data Studio", "Explore · Data visualisation", "CSV and TSV imports, three chart types and a return to source rows.", "Does a pattern survive when you change the chart or the filter?"],
    zh: ["数据画室", "探索 · 数据可视化", "CSV、TSV 导入，三种图表与原表回查。", "换一种图，或换一个筛选条件，规律还在吗？"],
  },
  {
    id: "light-studio", topics: ["making", "evidence"],
    en: ["Light Studio", "Life · Creative optics", "Interactive glass and mirrors with ray inspection and artwork export.", "What changes if the glass stays fixed and you move the light?"],
    zh: ["光路画室", "生活 · 光学创作", "可调整的玻璃和反射镜，支持光线追踪与作品导出。", "玻璃不动，只移动光源，画面哪里先变？"],
  },
  {
    id: "mix-room", topics: ["making", "practice"],
    en: ["Mix Room", "Life · Music making", "Four bars of drums and chords with separate exports.", "What happens to a chord when only the drum pattern changes?"],
    zh: ["合奏台", "生活 · 音乐创作", "四小节鼓点与和弦，可分轨导出。", "和弦不变，只改鼓点，听感会怎样？"],
  },
];

function normalize(parts: string[]) {
  return parts.join(" ").normalize("NFKC").toLowerCase();
}

function directoryRecord(item: ShelfItem, kind: "project" | "tool", locale: Locale): ArchiveRecord {
  const source = directoryItems.find(entry => entry.id === item.id);
  if (!source) throw Error("Archive source missing: " + item.id);
  const [title, context, material, reflection] = item[locale];
  return {
    id: item.id, href: source.href, kind, topics: item.topics, period: item.period ?? (kind === "tool" ? "tools" : "undated"),
    title, context, summary: source[locale][1], material, reflection,
    search: normalize([item.id, ...item.en, ...item.zh, ...source.en, ...source.zh, source.keywords]),
  };
}

export function fieldArchiveRecords(locale: Locale): ArchiveRecord[] {
  return [
    ...cases.map(item => directoryRecord(item, "project", locale)),
    ...projectFieldbook.map(project => {
      const { title, context, summary, contribution, artifact, question } = project[locale];
      const metadata = projects[project.id] ?? { period: "undated", topics: ["systems" as const] };
      return {
        id: "project-" + project.id, href: "/work#project-" + project.id, kind: "project" as const,
        ...metadata, title, context, summary, contribution, material: artifact, reflection: question,
        search: normalize([project.id, ...Object.values(project.en), ...Object.values(project.zh)]),
      };
    }),
    ...lifeNotes.map(note => ({
      id: "note-" + note.slug, href: note.href, kind: "note" as const,
      topics: noteTopics[note.motif], period: note.date.slice(0, 4),
      title: note[locale].title, context: noteDate(note.date, locale) + " · " + note[locale].category,
      summary: note[locale].deck, material: note[locale].paragraphs[0] ?? note[locale].facts[1], reflection: note[locale].takeaway,
      search: normalize([note.slug, note.keywords ?? "", note.en.title, note.en.deck, note.en.category, note.zh.title, note.zh.deck, note.zh.category]),
    })),
    ...tools.map(item => directoryRecord(item, "tool", locale)),
  ];
}

export const archiveStudies = [
  {
    ids: ["project-greenway", "note-the-walk-a-map-leaves-out"],
    en: ["A route on paper and underfoot", "In the Cornell greenway project, needs and performance measures make design options comparable. The Singapore walk brings the comparison back to a person on the pavement. Read them together and ask which parts of the walking experience a route model can capture."],
    zh: ["一条路，在纸上和脚下", "康奈尔绿道项目用需求和指标对照设计方案。新加坡步行笔记把问题带回人行道上的行人。两篇一起读，可以追问步行体验中有哪些细节能写进路线模型。"],
  },
  {
    ids: ["project-service", "queue-studio"],
    en: ["Who owns the wait?", "The service plan assigns work, schedule and responsibility. Queue Studio holds the arrival stream fixed and changes staffing. The comparison helps separate waiting that a capacity change can relieve from delays that need a clearer handoff."],
    zh: ["等待该由谁解决？", "服务计划把工作、时间和责任落实到具体安排。排队实验固定到达与服务时长，只改工位数。把两项对照，可以讨论哪些等待靠增配资源能缓解，哪些还需要把交接理清。"],
  },
  {
    ids: ["project-siemens", "kopi"],
    en: ["What must the first screen make clear?", "The Siemens entry follows client requirements into an early building-management interface. Kopi follows operational records into a Monday decision. Compare the two briefs and identify the action a first screen needs to support in each setting."],
    zh: ["第一屏要说清什么？", "西门子实习记录从客户需求走到早期楼宇管理界面。Kopi 从运营数据走到周一的门店决策。对照两个项目的场景，可以找出各自的第一屏需要帮人完成什么动作。"],
  },
  {
    ids: ["project-citi-bike", "stint-studio"],
    en: ["When is a move worth its cost?", "Bike rebalancing compares relocation cost with unmet demand. The stint simulator compares time lost at a stop with later pace. In both, you can ask where the benefit appears, when it arrives and which cost must be paid first."],
    zh: ["先付出的代价，什么时候值？", "单车调度权衡搬运成本与未满足的需求，轮胎沙盘对照进站损失和之后的圈速。两项都可以问三个问题：收益在哪里出现、多久兑现、要先付出什么。"],
  },
  {
    ids: ["note-what-a-handoff-needs", "requirements"],
    en: ["Can the next person check it?", "The handoff note considers what information the next person needs. The acceptance examples make that question specific by comparing behaviour under two rules. Use both to draft a test the recipient could run without asking for an oral explanation."],
    zh: ["接手的人能自己检查吗？", "交接随笔关注接手的人需要哪些信息。验收案例把问题落实到两版规则下的具体表现。读完可以试着写一条检查用例，让接手的人照着跑一遍就能判断结果。"],
  },
  {
    ids: ["circuit-workshop", "data-studio"],
    en: ["From drawing the turn to measuring it", "Move one control point and generate a new reference lap. Send the speed trace to Data Studio, then compare the curve against the source rows near the turn. Keep the change small enough to explain why the pattern moved."],
    zh: ["从画一个弯到量出这个弯", "挪动一个控制点，生成新的参考圈，再把速度轨迹送进数据画室。沿曲线回查弯道附近的原始行。每次只改一处，才容易看清是哪次改动让速度曲线变了。"],
  },
] as const;

export const archiveEssays = [
  {
    ids: ["project-siemens", "project-honeywell", "requirements"],
    en: {
      title: "Making work someone else can check",
      paragraphs: [
        "The Siemens entry starts with a client requirement and an early interface. Its materials show a design becoming concrete enough to discuss. The Honeywell entry concerns a different question: how to check that a virtual environment works for the people who will use it. Its recorded benefits are estimates, so a comparison needs a baseline and repeatable test conditions.",
        "The acceptance examples bring both questions into a handoff. A requirement identifies the expected behaviour, while an example gives the next person a way to check it. Try writing down the input, the expected result and who can verify it before handing over the screen or the environment.",
      ],
    },
    zh: {
      title: "怎样让别人检查一项工作",
      paragraphs: [
        "西门子的记录从客户需求写到早期界面。原型把设计做到了可以和别人讨论的程度。霍尼韦尔那一项换了检查对象：怎样确认虚拟化环境能满足使用者的需求。简历中的收益是预估值，回看时可以追问比较基准是什么，测试条件能否复现。",
        "验收案例把这些问题带进交接。需求说明应该发生什么，具体用例让接手的人能自己检查。交出界面或环境前，可以先写下输入、预期结果，以及谁能确认这次检查。",
      ],
    },
  },
  {
    ids: ["project-citi-bike", "project-greenway", "kopi"],
    en: {
      title: "Choosing what a model should measure",
      paragraphs: [
        "In the bike-rebalancing study, moving a bicycle has a cost and can reduce an unmet rental elsewhere. The greenway study uses generated data to compare design choices against performance measures. In either case, a model becomes easier to inspect when the decision and the measure appear together.",
        "Kopi brings the same question into a prototype. An outlet-week record matters because someone has an operating decision to make. Read the recommendation, then inspect the record and the scope of the dataset. Which observations could support a decision this week, and which would need another kind of evidence?",
      ],
    },
    zh: {
      title: "模型究竟该量什么",
      paragraphs: [
        "单车调度要同时看两端：搬一辆车有成本，也可能补上另一站的租车缺口。绿道项目用生成数据和性能指标对照设计方案。两项材料都有个适合先问的问题：这个指标准备帮人作哪一个决定？",
        "Kopi 把问题带进了原型。一条门店周记录之所以重要，是因为有人要据此决定下一步怎么经营。先看建议，再回到记录和数据范围。哪些观察足以支持本周的决定，哪些还要另找证据？",
      ],
    },
  },
  {
    ids: ["circuit-workshop", "data-studio", "mix-room"],
    en: {
      title: "Leaving a result someone can build on",
      paragraphs: [
        "A circuit layout gives you a route to edit. A reference lap gives you measurements to inspect. Send the current lap into Data Studio and a slowdown becomes a row you can find again. Reopen the circuit, change the turn and follow the same sequence to compare the result.",
        "Mix Room has a similar handoff. A stereo mix is ready to listen to, while separate exports leave room to adjust drums and chords. The material to keep depends on the next action. A picture or a mix is useful to share, and the editable layout or separate tracks are useful when someone will continue the work.",
      ],
    },
    zh: {
      title: "留下别人还能接着做的成果",
      paragraphs: [
        "赛道工坊留下的是可以编辑的路线，参考圈留下的是可以检查的数据。把当前圈送进数据画室，一处减速就能回查到具体记录。再回赛道改一处弯道，沿同样的步骤复做一次，看看变化落在了哪里。",
        "合奏台也有类似的交接。立体声混音拿来就能听，分轨则给鼓点和和弦留出继续修改的空间。该留下哪种材料，要看接下来谁要用、准备做什么。分享时用图或混音，要继续做时就保留可编辑的路线或分轨。",
      ],
    },
  },
] as const;
