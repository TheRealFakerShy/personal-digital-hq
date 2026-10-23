import type { Locale } from "@/lib/site";
import type { WorkCaseId } from "@/lib/work-case-connections";
export const comparisonCases: WorkCaseId[] = ["kopi", "requirements", "sustainability"];
export const comparisonLenses = ["question", "material", "change", "review"] as const;
export type ComparisonLens = typeof comparisonLenses[number];
export const lensNames: Record<Locale, Record<ComparisonLens, string>> = {
  en: { question: "Frame the question", material: "Organise the evidence", change: "Handle a change", review: "Check the judgment" },
  zh: { question: "怎样提出问题", material: "怎样组织材料", change: "条件变化之后", review: "怎样检查判断" },
};
type ComparisonNote = { title: string; body: string; next: string };
export const comparisonNotes: Record<Locale, Record<ComparisonLens, Record<WorkCaseId, ComparisonNote>>> = {
  en: {
    question: {
      kopi: { title: "What can this row support?", body: "The initial outlet-week data could guide attention to an outlet. A product-line decision required more detailed evidence.", next: "Inspect the unit of analysis before designing a recommendation." },
      requirements: { title: "What should happen, for whom?", body: "A request becomes easier to implement when the actor, input, condition and next owner are explicit.", next: "Put the expected behaviour beside a concrete example." },
      sustainability: { title: "Whose need does the concept answer?", body: "Community, building, sustainability and budget perspectives affect whether a school concept is feasible.", next: "Read a design choice alongside the need it addresses." },
    },
    material: {
      kopi: { title: "Keep the versions distinct.", body: "504 × 15 describes the initial academic data. The final group artifact contains 3024 × 22 synthetic product records; the versions have different identifiers.", next: "Use each version for the questions it can answer." },
      requirements: { title: "Connect the deliverables.", body: "A field dictionary defines the inputs. Rules explain the route. An interface makes the behaviour visible, and acceptance examples specify the expected result.", next: "Trace the same condition across the documents." },
      sustainability: { title: "Separate team and individual work.", body: "The team produced design and reporting work. My SYSEN 5190 plan is a separate individual contribution organising scope, milestones and management activities.", next: "Read the role and authorship alongside each deliverable." },
    },
    change: {
      kopi: { title: "A new schema changes the question.", body: "Moving from outlet-week rows to synthetic product rows changes the available detail. Repeated outlet totals require care before aggregation.", next: "Recheck identifiers, row meaning and totals when the version changes." },
      requirements: { title: "One unit can change the route.", body: "The fictional 500 boundary and the 501 example show why a small wording change matters. An exception record cannot replace required fields.", next: "Check the boundary, exception path and incomplete inputs together." },
      sustainability: { title: "A change travels across teams.", body: "The hypothetical rehearsal explores how a cost assumption, maintenance responsibility or user need could affect related work.", next: "Identify the affected design, budget, version and review criteria." },
    },
    review: {
      kopi: { title: "Can someone explain the recommendation?", body: "Read the screen, the evidence behind it and the limits of the dataset together. A polished interface still needs an interpretable basis for action.", next: "Follow a recommendation back to the supporting data." },
      requirements: { title: "Can someone reproduce the check?", body: "Normal, boundary, exceptional and incomplete-input cases give business and development teams specific outcomes to discuss.", next: "Compare the expected route with the observed behaviour." },
      sustainability: { title: "Does it conform—and does it fit?", body: "Verification checks conformance to requirements. Validation asks whether the concept can meet the needs it was designed for.", next: "Review the criterion and the underlying need together." },
    },
  },
  zh: {
    question: {
      kopi: { title: "这一行数据，能支持什么决定？", body: "起始数据按门店、按周记录，可以帮助找出值得关注的门店；具体到产品线的取舍，还需要更细的依据。", next: "先看每一行代表什么，再决定推荐什么。" },
      requirements: { title: "谁在什么条件下，需要系统做什么？", body: "把操作人、输入、适用条件和后续处理人说清楚，一句需求才更容易落实到系统行为。", next: "把预期行为放到一个具体例子里说明。" },
      sustainability: { title: "这项设计，要回应谁的需求？", body: "社区需求、建筑方案、可持续发展目标与预算，需要放在一起考虑，才能判断一套学校方案是否可行。", next: "把设计选择与它要解决的需求对照着看。" },
    },
    material: {
      kopi: { title: "先分清数据版本。", body: "504 × 15 是起始教学数据；小组终稿使用 3024 × 22 的合成产品记录。两版的编号也不同。", next: "分别判断每个版本适合回答哪些问题。" },
      requirements: { title: "让交付物彼此对得上。", body: "字段字典定义输入，规则说明处理路径，原型呈现操作方式，验收样例写清预期结果。", next: "沿着同一个条件，核对几份文档。" },
      sustainability: { title: "分清团队成果与个人计划。", body: "团队形成设计与报告成果；我在 SYSEN 5190 另行完成个人项目管理计划，安排范围、里程碑与相关管理工作。", next: "读材料时，也看看各自的分工与作者说明。" },
    },
    change: {
      kopi: { title: "数据结构变了，问题也要重看。", body: "门店周度记录与合成产品记录，能回答的问题不同。产品行里重复出现的门店总量，汇总时尤其要留意。", next: "换版本时，重新核对编号、每行含义和汇总方式。" },
      requirements: { title: "只差 1，也可能走向另一条流程。", body: "虚构的 500 阈值与 501 情境，能说明一个条件用词为什么重要。有例外授权，也不能跳过必填字段。", next: "把边界、例外和信息缺失的情况一起检查。" },
      sustainability: { title: "一处变更，需要哪些团队跟进？", body: "假设变更练习从成本估算、维护责任和使用者需求三个方向，查看相关工作会受到什么影响。", next: "找出需要更新的设计、预算、版本与评审依据。" },
    },
    review: {
      kopi: { title: "每一条建议，都能解释依据吗？", body: "把页面、推荐依据与数据限制放在一起看。界面做得完整之后，还要让人理解为什么值得采取行动。", next: "顺着一条建议，回到支持它的数据。" },
      requirements: { title: "别人能重复这项检查吗？", body: "正常、边界、例外和信息缺失的样例，让业务与开发团队能够围绕具体结果讨论。", next: "对照预期路径，检查实际行为。" },
      sustainability: { title: "符合设计要求，也适合实际使用吗？", body: "验证检查成果是否符合要求；确认检查方案能否满足实际需求。这两种检查都要有依据。", next: "检查标准时，也回头看看原来的需求。" },
    },
  },
};
