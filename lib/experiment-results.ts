import { balanced, decodeWindSetup, encodeWindSetup, rankedOptions, windStudies, windTunnelPath, windTunnelTitle, type Trio } from "@/lib/decision-wind-tunnel";
import { checkBrief, conditionLabel, defaultDistrict, districtCode, districts, editTile, findRoute, readDistrict } from "@/lib/district";
import { districtDesk, districtPath, districtQuery, districtTitle } from "@/lib/district-route";
import { baseline, decodeRelay, relayHash, relayPath, relayStudies, relayTitle, simulateRelay } from "@/lib/flow-relay";
import { readSetup, runStudy, setupCode, studies, studySetup } from "@/lib/resilience";
import { resilienceDesk, resiliencePath, resilienceQuery, resilienceTitle } from "@/lib/resilience-route";
import type { Snapshot, Source } from "@/lib/experiment-record";
import type { Locale } from "@/lib/site";

type Copy = Record<Locale, string>;
const t = (en: string, zh: string): Copy => ({ en, zh });
export const toolNames: Record<Source, Copy> = { district: districtTitle, relay: relayTitle, resilience: resilienceTitle, wind: windTunnelTitle };
type Metric = { name: Copy; value: number | null; unit: Copy; digits?: number };
type Result = { title: Copy; tool: Source; group: string; href: string; facts: Copy[]; metrics: Metric[] };
const ticks = t("ticks", "拍");
const points = t("points", "分");
const walkUnits = t("walk units", "步行单位");
const counts = t("", "");

function result(tool: Source, group: string, title: Copy, href: string, facts: Copy[], metrics: Metric[]): Result {
  return { tool, group, title, href, facts, metrics };
}
const metric = (name: Copy, value: number | null, unit: Copy = counts, digits = 0): Metric => ({ name, value, unit, digits });

export function evaluateExperiment(snapshot: Snapshot): Result | undefined {
  const { code, tool } = snapshot;
  if (tool === "district") {
    const config = readDistrict(code);
    if (!config) return;
    const study = districts.find(item => item.id === config.study)!;
    const route = findRoute(config.grid, config);
    const assessment = checkBrief(study, config.grid);
    const destination = study.destinations[config.destination];
    const access = config.stepFree ? t("Step-free", "无台阶") : t("Steps allowed", "允许台阶");
    const priority = config.strategy === "shelter" ? t("Shelter preferred", "优先遮蔽") : t("Shortest walk", "最短路程");
    const href = districtPath + "?" + districtQuery + "=" + districtCode(config) + "#" + districtDesk;
    return result(tool, [study.id, config.destination, config.condition, Number(config.stepFree), config.strategy].join("/"), study.title, href,
      [destination, conditionLabel[config.condition], access, priority], [
        metric(t("Walk cost", "步行代价"), route.time, walkUnits),
        metric(t("Exposed cells", "无遮蔽地块"), route.exposure, t("cells", "格")),
        metric(t("Budget used", "预算使用"), assessment.spent, t("credits", "点")),
        metric(t("Brief routes met", "路线达标项数"), assessment.legs.filter(leg => leg.pass).length),
      ]);
  }
  if (tool === "resilience") {
    const config = readSetup(code);
    if (!config) return;
    const study = studies.find(item => item.id === config.study)!;
    const test = runStudy(study, config.incident, config.mask);
    const incident = study.incidents.find(item => item.id === config.incident)?.label ?? t("Normal operation", "正常运行");
    const backups = study.safeguards.filter((_, i) => config.mask & (1 << i));
    const ready = Object.values(test.states).filter(value => value === "up").length;
    const href = resiliencePath + "?" + resilienceQuery + "=" + setupCode(config) + "#" + resilienceDesk;
    return result(tool, study.id, study.title, href, [incident, ...backups.map(item => item.label)], [
      metric(t("Outcome score", "服务得分"), test.score, points),
      metric(t("Available nodes", "可用节点"), ready),
      metric(t("Backup cost", "备用成本"), backups.reduce((sum, item) => sum + item.cost, 0), t("credits", "点")),
    ]);
  }
  if (tool === "relay") {
    const config = decodeRelay(code);
    if (!config) return;
    const study = relayStudies.find(item => item.id === config.study)!;
    const info = simulateRelay(study, config.plan, config.disruption).summary;
    const stage = config.plan.assist;
    const assist = stage === -1 ? t("No extra help", "没有额外人手") : study.stations[stage];
    const href = relayPath + "#" + relayHash(config);
    return result(tool, study.id, study.title, href, [config.disruption ? t("With interruption", "启用中断") : t("Normal operation", "正常运行"),
      assist, t(`Buffer ${config.plan.buffer} · release gap ${config.plan.spacing}`, `候队位 ${config.plan.buffer} · 放行间隔 ${config.plan.spacing}`)], [
      metric(t("On time", "按时完成"), info.onTime),
      metric(t("Last finish", "最后完成"), info.finish, ticks),
      metric(t("Outside waiting", "场外等候合计"), info.outsideWait, ticks),
      metric(t("Blocked handoffs", "交接受阻合计"), info.blocked.reduce((sum, value) => sum + value, 0), ticks),
    ]);
  }
  if (tool === "wind") {
    const config = decodeWindSetup(code);
    if (!config) return;
    const study = windStudies.find(item => item.id === config.study)!;
    const ranking = rankedOptions(config.scores, config.weights);
    const [first, second] = ranking;
    const winner = study.options[first.index].name;
    const facts = [t("Top option · " + winner.en, "首选 · " + winner.zh), ...study.axes.map((axis, index) =>
      t(axis.en + " " + config.weights[index] + "%", axis.zh + " " + config.weights[index] + "%"))];
    return result(tool, study.id, study.title, windTunnelPath + encodeWindSetup(config), facts, [
      metric(t("Winning score", "首选方案得分"), first.points / 100, points, 2),
      metric(t("Lead over second", "领先第二名"), (first.points - second.points) / 100, points, 2),
      metric(t("Dominated options", "存在全面更优替代的方案"), ranking.filter(item => item.dominated).length),
    ]);
  }
}

export function measureComparison(before: Result, after: Result) {
  if (before.tool !== after.tool || before.group !== after.group) return;
  return before.metrics.map((metric, index) => {
    const next = after.metrics[index];
    const change = metric.value !== null && next.value !== null ? Number((next.value - metric.value).toFixed(metric.digits ?? 0)) : null;
    return { metric, next, change };
  });
}

type Example = { id: string; title: Copy; summary: Copy; labels: [Copy, Copy]; pair: [Snapshot, Snapshot] };

const station = districts[0];
const stationStart = defaultDistrict(station);
const stationPlan = ([[8, "r"], [9, "r"], [11, "r"], [0, "g"]] as const).reduce(
  (grid, [index, terrain]) => editTile(station, grid, index, terrain), stationStart.grid,
);
const raid = studySetup(studies[2]);
const pit = windStudies[1];
const pitScores = pit.options.map(option => option.scores);
const pace: Trio<number> = [100, 0, 0];

export const deskExamples: readonly Example[] = [
  { id: "market", title: t("Reopen the walk to the market", "把去市集的路接回来"),
    summary: t("Compare the closed downpour route with a covered connection that also keeps the clinic reachable.", "对照原图与连廊方案，看看一段共用路怎样让市集和诊所都能重新走到。"),
    labels: [t("Original block", "街区原图"), t("Covered route", "连廊方案")],
    pair: [{ tool: "district", code: districtCode(stationStart) }, { tool: "district", code: districtCode({ ...stationStart, grid: stationPlan }) }] },
  { id: "lunch", title: t("Put an extra pair of hands in the kitchen", "把增援调到备餐台"),
    summary: t("Hold the outage fixed and compare the lunch rush with and without extra preparation capacity.", "保持中断一致，看看备餐台增援怎样改变按时交付、最后完成时刻和交接受阻。"),
    labels: [t("Original staffing", "原人手"), t("Preparation help", "备餐增援")],
    pair: [{ tool: "relay", code: relayHash({ study: "orders", plan: baseline, disruption: true }) },
      { tool: "relay", code: relayHash({ study: "orders", plan: { ...baseline, assist: 1 }, disruption: true }) }] },
  { id: "raid", title: t("Get the eight-player group to pull", "让八人队开出第一把"),
    summary: t("Restore the first pull after two outages, then see what still needs a separate voice channel.", "共享表和语音同时中断后，先保住开打，再检查临场报点是否仍可用。"),
    labels: [t("No fallback", "无备用"), t("Saved sheet and macro", "离线表和宏")],
    pair: [{ tool: "resilience", code: setupCode(raid) },
      { tool: "resilience", code: setupCode({ ...raid, budget: 2, mask: 3 }) }] },
  { id: "pit", title: t("Watch the pit call change", "权重一变，进站决定就变了"),
    summary: t("Keep every rating fixed. Compare the call under balanced priorities with pace alone.", "原始评分保持一致，对照均衡取舍与只看速度时的进站首选。"),
    labels: [t("Balanced priorities", "均衡权重"), t("Pace only", "速度优先")],
    pair: [{ tool: "wind", code: encodeWindSetup({ study: pit.id, weights: balanced, scores: pitScores }) },
      { tool: "wind", code: encodeWindSetup({ study: pit.id, weights: pace, scores: pitScores }) }] },
];
