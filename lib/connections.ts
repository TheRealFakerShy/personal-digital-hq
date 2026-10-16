import { publishedContent, type PublishedKind } from "@/lib/published-content";
import type { Locale } from "@/lib/site";

type Connection = { kind: PublishedKind; anchor: string; en: string; zh: string };
type Concept = { id: string; en: [string, string]; zh: [string, string]; connections: Connection[] };

/** Editorial connections between published material, not new empirical claims. */
export const concepts = [
  { id: "constraints", en: ["Constraints", "A limit changes which choices are actually available. Start with the feasible set before looking for the most attractive answer."], zh: ["约束", "限制会改变真正可选的方案。先看哪些选择能够执行，再比较哪个最值得做。"], connections: [
    { kind: "work", anchor: "kopi-brief-heading", en: "One bounded Monday decision, rather than an unlimited wish list.", zh: "先确定周一会议真正需要解决什么。" },
    { kind: "formula-1", anchor: "history-title", en: "A tyre advantage has to repay a stop before the laps run out.", zh: "新胎优势必须在剩余圈数内收回进站成本。" },
    { kind: "gaming", anchor: "fishing-layers-title", en: "Preparation still has to meet the right opportunity window.", zh: "充分准备仍然需要遇到合适的机会窗口。" },
  ] },
  { id: "evidence", en: ["Evidence", "Separate an observation from an interpretation and a model. Each can be useful, but they support different kinds of conclusions."], zh: ["证据", "把观察、解读和模型分开。它们都能帮助理解问题，但能够支持的结论并不相同。"], connections: [
    { kind: "work", anchor: "kopi-system-heading", en: "Inspect the published prototype screens and their stated scope.", zh: "查看已公开原型界面，以及这些证据能够说明什么。" },
    { kind: "formula-1", anchor: "strategy-sources", en: "Check the race reports separately from the illustrative model.", zh: "把官方赛报中的事实与示例模型分别核对。" },
  ] },
  { id: "uncertainty", en: ["Uncertainty", "A plausible outcome is not a guarantee. Distinguish randomness in an attempt from uncertainty about the assumptions you chose."], zh: ["不确定性", "可能出现的结果不等于保证。既要区分一次尝试中的随机，也要审视自己采用的假设是否可靠。"], connections: [
    { kind: "gaming", anchor: "probability-title", en: "Explore cumulative chance under an explicit independence assumption.", zh: "在明确的独立性假设下，观察累计成功率。" },
    { kind: "formula-1", anchor: "decision-title", en: "Test one decision against three conditions without inventing probabilities.", zh: "换三组条件，看看原来的策略还是否成立。" },
  ] },
  { id: "trade-offs", en: ["Trade-offs", "Improving one thing can cost another. Make the exchange visible before treating a choice as an improvement."], zh: ["权衡", "改善一件事可能需要付出另一种代价。先看清交换了什么，再判断它是否真的更好。"], connections: [
    { kind: "formula-1", anchor: "reading-title", en: "Exchange immediate track position for a different pace profile.", zh: "用眼前的赛道位置，交换之后的圈速优势。" },
    { kind: "work", anchor: "kopi-brief-heading", en: "Keep priorities and constraints visible when choosing what to address.", zh: "先说明优先级和限制，再决定处理哪些问题。" },
  ] },
  { id: "iteration", en: ["Iteration", "A useful next attempt changes something for a reason. Keep the observation that led to the change, not just the latest result."], zh: ["迭代", "下一次尝试应当有理由地改变一些东西。不只留下最新结果，也保留促成调整的观察。"], connections: [
    { kind: "work", anchor: "kopi-lessons-heading", en: "Follow the lessons from building and checking the prototype.", zh: "看看制作和检查原型后，我有哪些反思。" },
    { kind: "gaming", anchor: "fishing-learning-title", en: "Separate what to improve next time from what chance controls.", zh: "分清哪些操作下次能改好，哪些结果还要看运气。" },
  ] },
  { id: "boundaries", en: ["Model boundaries", "A model answers the question it represents. State what it leaves out before carrying its result into a real decision."], zh: ["模型边界", "模型能回答什么，取决于它怎样描述问题。在把结果用于真实决策之前，先说明它省略了什么。"], connections: [
    { kind: "work", anchor: "kopi-boundaries-heading", en: "An academic prototype is not evidence of a deployed business result.", zh: "看看原型里的建议，还需要哪些现场信息才能执行。" },
    { kind: "formula-1", anchor: "lessons-title", en: "A projected catch is not a predicted pass or victory.", zh: "模型里的追及，不等于真实超车或获胜。" },
    { kind: "gaming", anchor: "probability-title", en: "Hypothetical per-window inputs are not measured fish catch rates.", zh: "假设的每窗成功率，不是鱼类的实测掉率。" },
  ] },
] satisfies Concept[];

export type ConceptId = typeof concepts[number]["id"];
export function conceptFromHash(hash: string) {
  const match = /^#concept=([a-z-]{1,24})$/.exec(hash);
  return concepts.find(item => item.id === match?.[1]) ?? concepts[0];
}
export function articleFor(kind: PublishedKind) { return publishedContent.find(item => item.id === kind)!; }
export function connectionHref(connection: Connection, locale: Locale) { return `${locale === "zh" ? "/zh" : ""}${articleFor(connection.kind).path}#${connection.anchor}`; }

export const readingTrails = [
  { id: "proof", en: ["What counts as proof?", "Start with evidence, then examine what it cannot prove."], zh: ["什么才算证据？", "从一个原型、一份赛报和一次概率实验，看看判断的依据。"], stops: [
    { kind: "work", anchor: "kopi-system-heading", en: "Inspect a concrete artifact.", zh: "先看一个具体作品。" },
    { kind: "formula-1", anchor: "strategy-sources", en: "Separate a report from a model.", zh: "再区分报道与模型。" },
    { kind: "gaming", anchor: "probability-title", en: "Question an assumed probability.", zh: "最后审视假设的概率。" },
  ] },
  { id: "risk", en: ["Can preparation guarantee success?", "Move from random outcomes to decisions under changing assumptions."], zh: ["准备能保证成功吗？", "从随机结果，走向条件变化下的决策。"], stops: [
    { kind: "gaming", anchor: "fishing-story-title", en: "Begin with a real attempt.", zh: "从一次真实尝试开始。" },
    { kind: "formula-1", anchor: "decision-title", en: "Stress-test the choice.", zh: "接着检验选择的稳健性。" },
    { kind: "work", anchor: "kopi-boundaries-heading", en: "Finish by stating the limits.", zh: "最后想一想，执行前还要了解什么。" },
  ] },
] satisfies { id: string; en: [string, string]; zh: [string, string]; stops: Connection[] }[];
