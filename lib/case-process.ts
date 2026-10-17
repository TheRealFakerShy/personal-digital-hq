import type { Locale } from "@/lib/site";
import type { WorkflowInput } from "@/lib/workflow-notebook";

type LocalCopy = Record<Locale, string>;
export const traceExamples: { id: string; input: WorkflowInput; title: LocalCopy; expected: "review" | "exception" | "incomplete" }[] = [
  { id: "standard", input: { amount: "350", purpose: "Workshop supplies", exception: false }, title: { en: "A complete request", zh: "信息完整的申请" }, expected: "review" },
  { id: "boundary", input: { amount: "500", purpose: "Workshop supplies", exception: false }, title: { en: "Exactly at the boundary", zh: "金额恰好为 500" }, expected: "review" },
  { id: "over", input: { amount: "501", purpose: "Workshop supplies", exception: false }, title: { en: "Just above the boundary", zh: "比阈值多 1" }, expected: "exception" },
  { id: "authorized", input: { amount: "800", purpose: "Workshop supplies", exception: true }, title: { en: "An exception record attached", zh: "附有例外授权记录" }, expected: "review" },
  { id: "missing", input: { amount: "350", purpose: "", exception: true }, title: { en: "The purpose is missing", zh: "有授权，仍缺少用途" }, expected: "incomplete" },
  { id: "invalid", input: { amount: "0", purpose: "Workshop supplies", exception: false }, title: { en: "The amount is invalid", zh: "金额无效" }, expected: "incomplete" },
];
export const traceRoutes: Record<Locale, Record<"review" | "exception" | "incomplete", { label: string; rule: string; behaviour: string; check: string }>> = {
  en: {
    review: { label: "Standard review", rule: "With valid fields, an amount of 500 or less can proceed. Above 500, the example requires an exception record.", behaviour: "Keep the entered fields visible and send the request to a person for review.", check: "A complete request at exactly 500 stays on the standard route. An exception record allows 800 onto that route too." },
    exception: { label: "Exception review", rule: "The amount is greater than 500 and no exception record is attached.", behaviour: "Explain what triggered the additional review and keep the request available for follow-up.", check: "501 without an exception record must take a different route from 500. The boundary is greater than, not greater than or equal to." },
    incomplete: { label: "Correct the fields first", rule: "Check the fields before choosing a review route. An exception record cannot replace missing or invalid information.", behaviour: "Point to the field that needs attention and preserve the other entries so the person can correct it.", check: "A missing purpose or an amount of zero stops routing, even when an exception record is attached." },
  },
  zh: {
    review: { label: "常规复核", rule: "字段有效后，金额不超过 500 可进入常规复核；超过 500 时，演示规则要求附有例外授权记录。", behaviour: "保留已填写的信息，交由人员继续复核。", check: "金额恰好为 500、信息完整时，仍进入常规复核；800 附有例外授权记录时，也进入这一路径。" },
    exception: { label: "例外复核", rule: "金额大于 500，且未附例外授权记录，需要转入例外复核。", behaviour: "说明触发额外复核的原因，保留申请信息，方便后续处理。", check: "500 与 501 的处理路径不同。这里的条件是“大于”，写成“大于或等于”就会改变结果。" },
    incomplete: { label: "先修正字段", rule: "先校验字段，再判断复核路径。即使有例外授权记录，也要先补齐缺失信息、修正无效金额。", behaviour: "明确指出需要修改的字段，保留其他内容，让填写人可以接着完成。", check: "缺少用途或金额为 0 时，都应先修正信息。有授权记录也不能跳过这一步。" },
  },
};

type ProcessPageCopy = { tab: string; title: string; lead: string; paragraphs: string[]; handoff: string; check: string };
export const systemsProcess: { id: string; marker: string; en: ProcessPageCopy; zh: ProcessPageCopy }[] = [
  { id: "needs", marker: "COMMUNITY", en: {
    tab: "Community needs", title: "Start with the people the concept is for.", lead: "My role: community team lead.",
    paragraphs: ["In the Sustainable Education project, I considered environmental, social, economic and stakeholder factors affecting the feasibility of a school concept for Nepal. Community work gave those wider conditions a place in the design discussion.", "Revisiting this work, I would read a design proposal alongside the need it is meant to answer: who would use it, what support it assumes, and what still needs to be checked locally."],
    handoff: "Community needs give the building and sustainability teams questions to resolve together.", check: "Can someone trace a proposed feature back to a need?"
  }, zh: {
    tab: "社区需求", title: "先理解学校要服务的人。", lead: "我的角色：社区组负责人。",
    paragraphs: ["在可持续教育项目中，我从环境、社会、经济和利益相关方等方面，分析尼泊尔学校方案的可行性。社区组的工作，是让这些当地条件进入设计讨论。", "现在回看，我会把一项设计和它要解决的需求放在一起读：谁会使用它，运转需要哪些支持，还有哪些条件要到当地进一步核实。"],
    handoff: "社区需求为建筑组与可持续发展组提供需要共同解决的问题。", check: "能不能从一项设计，找到它所回应的需求？"
  } },
  { id: "coordination", marker: "TEAM INTERFACES", en: {
    tab: "Connect the teams", title: "Bring related choices into the same discussion.", lead: "My work connected the sustainability and building teams.",
    paragraphs: ["A school concept brings community, building, sustainability, budget and systems perspectives together. My coordination work connected the sustainability and building workstreams rather than treating their outputs as separate finished answers.", "The relationship map below is a later way to explain that habit. Selecting a perspective reveals what else should be reviewed alongside it; the connections are discussion prompts, not measured causal effects."],
    handoff: "A change in one workstream gives the other teams something specific to review.", check: "Who else needs to review this choice before the next version?"
  }, zh: {
    tab: "跨团队协调", title: "把相互影响的选择，放在一起讨论。", lead: "我协调可持续发展组与建筑组的工作。",
    paragraphs: ["一套学校方案需要兼顾社区、建筑、可持续性、预算与系统整体。我的协调工作，是把可持续发展组与建筑组的工作联系起来，让不同部分能够放回同一套方案中考虑。", "下方的关系图，是我后来解释这种工作方法的方式。点选一个环节，可以看到需要一并讨论的问题；图中的连线表示讨论关系。"],
    handoff: "一组调整方案后，其他相关团队需要知道具体改了什么、要复核什么。", check: "形成下一个版本之前，还有谁需要参与判断？"
  } },
  { id: "planning", marker: "SYSEN 5190 / INDIVIDUAL", en: {
    tab: "Plan the work", title: "Give the concept responsibilities and milestones.", lead: "A separate individual project management plan, Fall 2022.",
    paragraphs: ["For SYSEN 5190, I developed an individual plan for the ongoing sustainable-education initiative. It linked scope, schedule and organisational responsibilities with short- and long-term milestones, risk, configuration, quality, and verification/validation planning.", "Configuration management matters when several teams work on the same concept: which design version is being reviewed, what changed, and which related documents should be updated? Read the plan as an approach to organising the work, alongside the team’s design outputs."],
    handoff: "Scope and responsibilities connect the design discussion to the work that comes next.", check: "Does everyone reviewing the concept have the same version?"
  }, zh: {
    tab: "个人管理计划", title: "明确谁来推进，何时检查。", lead: "SYSEN 5190 个人项目管理计划，2022 年秋季。",
    paragraphs: ["围绕当时正在推进的可持续教育项目，我另行完成了一份个人项目管理计划，把范围、进度、组织分工与短期、长期里程碑联系起来，并纳入风险、配置、质量以及验证与确认的安排。", "多人协作时，配置管理解决的是很具体的问题：正在评审哪一版设计，改动了哪里，哪些相关文档也要更新。这份个人计划可以与团队设计成果对照阅读，了解我怎样组织项目工作。"],
    handoff: "通过范围和责任分工，把设计讨论接到后续任务上。", check: "参与评审的人，拿到的是不是同一个版本？"
  } },
  { id: "review", marker: "VERIFICATION & VALIDATION", en: {
    tab: "Review the concept", title: "Check the design—and the need behind it.", lead: "Two questions that belong together.",
    paragraphs: ["Verification asks whether a deliverable conforms to its design requirements. Validation asks whether the concept fits the needs it is intended to serve. My SYSEN 5190 plan addresses future subsystem checks and the people and resources needed to carry them out.", "In this retrospective, I use the hypothetical change rehearsal to keep both questions visible. If a cost assumption or a user need changes, revisit the relevant design, budget and review criteria together."],
    handoff: "Review findings should lead to an updated assumption, design or task with a clear owner.", check: "Does it meet the requirement, and does that requirement still address the need?"
  }, zh: {
    tab: "验证与确认", title: "既查设计要求，也回到实际需求。", lead: "两种检查，需要一起考虑。",
    paragraphs: ["验证关注成果是否符合设计要求；确认关注方案能否满足实际需求。我的 SYSEN 5190 计划把后续子系统检查，与负责人员和所需资源联系起来。", "这次复盘中，我用下方的假设变更练习，把两个问题放在一起考虑：如果成本估算或使用者需求发生变化，相关设计、预算和评审标准是否也需要调整？"],
    handoff: "评审发现问题后，要落实到需要更新的假设、方案或任务，并明确由谁继续处理。", check: "它符合要求吗？这些要求仍能回应实际需求吗？"
  } },
];
