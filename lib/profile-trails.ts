import type { Locale } from "@/lib/site";

type Stop = { path: string; en: [string, string]; zh: [string, string] };
export const profileTrails: { id: string; signal: string; en: [string, string]; zh: [string, string]; stops: Stop[] }[] = [
  { id: "systems", signal: "work", en: ["How I work", "Follow a business question into a rule, then into something you can test."], zh: ["我如何做事", "从一个业务问题，走到明确的规则，再走到可以检验的行为。"], stops: [
    { path: "/about#about-background-heading", en: ["The background", "Informatics, systems engineering and management."], zh: ["先看背景", "信息学、系统工程与管理学的交汇。"] },
    { path: "/work/requirements-to-rules", en: ["The translation", "How I connect a request to an acceptance check."], zh: ["再看转译", "把需求连接到验收条件的工作方法。"] },
    { path: "/work/kopi-and-co#kopi-contribution-heading", en: ["The contribution", "My part in a group decision-support project."], zh: ["最后看贡献", "我在小组决策支持项目中具体做了什么。"] },
  ] },
  { id: "strategy", signal: "formula-1", en: ["How I make a call", "The interesting part of a decision is what has to be true for it to work."], zh: ["我如何判断", "一个决定是否成立，往往取决于它背后的条件。"], stops: [
    { path: "/formula-1/the-cost-of-a-stop#history-title", en: ["Start at the track", "The real 2019 Hungarian Grand Prix."], zh: ["从赛道出发", "2019 年匈牙利大奖赛的真实背景。"] },
    { path: "/formula-1/the-cost-of-a-stop#strategy-desk", en: ["Try the trade-off", "Compare two strategies with explicit assumptions."], zh: ["亲手比较权衡", "在明确假设下对比两种策略。"] },
    { path: "/work/kopi-and-co#kopi-boundaries-heading", en: ["Carry the question over", "Where a useful business model must stop."], zh: ["把问题带回工作", "一个有用的业务模型，边界应该在哪里。"] },
  ] },
  { id: "mastery", signal: "gaming", en: ["How I keep improving", "Shared execution in a raid. Preparation and chance at the water."], zh: ["我如何持续精进", "副本中的共同执行，水边的准备与随机。"], stops: [
    { path: "/gaming#raid-journal", en: ["Meet the player", "Physical ranged, high-end encounters and a linked Logs profile."], zh: ["先认识玩家", "远敏、高难经历，以及可继续查看的 Logs。"] },
    { path: "/gaming/windows-and-chance#fishing-story-title", en: ["Read the catch", "Why the final cast does not tell the whole story."], zh: ["再读一次钓获", "为什么最后一杆不能概括整个过程。"] },
    { path: "/gaming#fishing-windows", en: ["Watch the next window", "A native clock for selected fishing conditions."], zh: ["看看下一个窗口", "精选鱼种的站内环境窗口时钟。"] },
  ] },
];
export function trailPath(path: string, locale: Locale) { return `${locale === "zh" ? "/zh" : ""}${path}`; }
export function tourStopHref(trail: typeof profileTrails[number], index: number, locale: Locale) {
  const [path, hash] = trailPath(trail.stops[index].path, locale).split("#");
  return `${path}?tour=${trail.id}&stop=${index + 1}${hash ? `#${hash}` : ""}`;
}
export function activeTour(search: string, pathname: string, locale: Locale) {
  const params = new URLSearchParams(search), trail = profileTrails.find(item => item.id === params.get("tour"));
  const index = Number(params.get("stop")) - 1;
  if (!trail || !Number.isInteger(index) || index < 0 || index >= trail.stops.length) return null;
  if (trailPath(trail.stops[index].path, locale).split("#")[0] !== pathname) return null;
  return { trail, index };
}
