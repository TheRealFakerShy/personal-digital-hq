import type { Locale } from "@/lib/site";
type ProcessCopy = { tab: string; title: string; lead: string; paragraphs: string[]; question: string; evidence: string; link: string };
export const kopiProcess: { id: string; marker: string; href: string; en: ProcessCopy; zh: ProcessCopy }[] = [
  { id: "material", marker: "504 × 15", href: "#kopi-brief-heading", en: {
    tab: "Read the material", title: "Before the screen, read the table.", lead: "42 outlets × 12 weeks = 504 outlet-week records.",
    paragraphs: ["The starting dataset had 15 fields. Each row described an outlet in a week, which made the unit of analysis a useful first question: what could this row actually tell a manager?", "It could help identify outlets worth a closer look. It did not contain the product-level evidence needed to identify a particular product line to withdraw. That distinction shaped my early branch before there was a more elaborate interface."],
    question: "What decision can the available row support?", evidence: "Initial academic dataset · 504 records · 15 fields", link: "Return to the management brief"
  }, zh: {
    tab: "先读材料", title: "做页面之前，先读懂这张表。", lead: "42 家门店 × 12 周，共 504 条门店周度记录。",
    paragraphs: ["起始数据有 15 个字段。每一行讲的是某家门店在某一周的情况，所以我先关心的是：这一行数据，到底能帮管理者判断什么？", "它能帮助找出值得关注的门店，却没有细到具体产品。要决定撤掉哪条产品线，还需要产品层面的依据。这个区别，影响了我最初个人分支的方向，也比先把界面做得更复杂更重要。"],
    question: "手里的证据，能支持多具体的决定？", evidence: "起始教学数据 · 504 条记录 · 15 个字段", link: "回看管理任务"
  } },
  { id: "branch", marker: "V0 / PERSONAL", href: "#kopi-contribution-heading", en: {
    tab: "My early branch", title: "Give each recommendation a defensible starting point.", lead: "An individual branch within a group project.",
    paragraphs: ["I checked the schema and explored a personal V0 branch around outlet attention and the limits of the available evidence. The question became more useful when I stopped treating three finished screens as the whole task and asked what each screen should help someone decide.", "A ranking needs a reason for attention. A labour signal needs a follow-up question about feasibility. A product decision needs evidence at product level. Those are different tasks, even when the interface puts them close together."],
    question: "Can someone explain why this recommendation appeared?", evidence: "Personal exploration · read alongside the contribution record", link: "Read my contribution and the version history"
  }, zh: {
    tab: "我的个人分支", title: "每一条建议，都得说得出依据。", lead: "小组项目中的个人 V0 尝试。",
    paragraphs: ["我检查了数据结构，并围绕门店关注顺序和证据能支持的范围，做过自己的 V0 分支。后来再回看，比起「把三屏做满」，更有用的问题是：每一屏到底帮助谁，做出什么决定？", "排出名单，要说清为什么值得关注；发现人效异常，还要继续核查调整是否可行；决定撤掉产品，则需要产品层面的证据。页面可以把它们放在一起，推理时却要分别想清楚。"],
    question: "换一个人来看，能说清这条建议是怎么来的吗？", evidence: "个人探索 · 与贡献说明、版本记录对照阅读", link: "阅读我的参与和版本脉络"
  } },
  { id: "submission", marker: "3,024 × 22", href: "#kopi-system-heading", en: {
    tab: "Group submission", title: "A richer final artifact, with its own data version.", lead: "The submitted prototype uses 3,024 synthetic product-level records across 22 fields.",
    paragraphs: ["The final group artifact expanded the demonstration to product-level data. The three screens let a manager move between the attention list, an outlet briefing and adjustable rules. The screenshots and working prototype on this page are that shared submission.", "The datasets belong to separate versions: their outlet IDs are not a continuous observation history. Within the product table, an outlet-week total can also repeat across product rows. Counting those repeated totals six times would change the business question rather than answer it."],
    question: "When the data becomes more detailed, what needs checking again?", evidence: "Group submission · synthetic data · shared authorship", link: "Inspect the submitted screens"
  }, zh: {
    tab: "团队终稿", title: "终稿更完整，数据版本也要重新看清。", lead: "最终原型使用 3,024 条合成产品级记录，共 22 个字段。",
    paragraphs: ["团队终稿补充了产品层面的演示数据，让管理者可以在关注名单、门店简报和可调整规则之间切换。本页的三张截图和可操作原型，展示的正是这份共同提交的成果。", "几个数据版本的门店 ID 并不连续，不能把它们接成一段真实经营历史。产品表里，同一门店同一周的汇总值还可能在六条产品记录中重复出现；如果直接求和，就会把汇总数据算六遍。表更细了，检查也得跟上。"],
    question: "数据更细之后，哪些地方反而更容易算错？", evidence: "小组共同提交 · 合成教学数据", link: "查看最终提交的三屏"
  } },
  { id: "reflection", marker: "QUESTION → CHECK", href: "#kopi-lessons-heading", en: {
    tab: "Look back", title: "A convincing demo still needs questions.", lead: "Later reflection connects problem framing, evidence and interaction.",
    paragraphs: ["Revisiting the project for managerial problem solving made the decision process easier to describe. I can separate the original material, my early exploration, the group’s final artifact and the later interpretation without flattening them into one story.", "The next check I would carry into a similar project is concrete: change an input, follow the rule, then inspect the recommendation. If the result stays the same, is that a justified outcome or a calculation that never changed? That question connects this case to the requirements and systems work elsewhere on the site."],
    question: "What would I change first, and how would I know it helped?", evidence: "Retrospective commentary · October 2026", link: "Read the failures and corrections"
  }, zh: {
    tab: "回头再看", title: "演示顺畅之后，还要继续追问。", lead: "事后复盘，把问题定义、证据和交互连起来。",
    paragraphs: ["后来从管理问题求解的角度再看这个项目，我更容易讲清楚自己的判断：原始材料、个人探索、小组终稿，以及之后的反思，各自处在什么位置。把过程分开看，才知道哪些做法值得继续保留。", "如果再做类似项目，我会先做一个很具体的检查：改一个输入，沿着规则走一遍，再看建议是否真的变化。结果没变，是因为判断合理，还是计算根本没更新？这个问题，也连着网站里其他需求分析和系统工程案例。"],
    question: "下一次先改哪里，又怎么知道它真的变好了？", evidence: "事后复盘 · 2026 年 10 月整理", link: "阅读失败与修正"
  } }
];
export const processHeading: Record<Locale, { title: string; intro: string }> = {
  en: { title: "Open the process, not just the finished screen.", intro: "Four stops through the material, my branch, the group submission and the questions I took away. Select a stage to see the reasoning and its source." },
  zh: { title: "把过程打开，看看判断怎么形成。", intro: "从原始材料，到个人尝试、团队终稿，再回到复盘。点开一个阶段，看看当时在解决什么问题，依据又在哪里。" }
};
