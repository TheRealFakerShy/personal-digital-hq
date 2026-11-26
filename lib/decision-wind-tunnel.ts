export type Trio<T> = readonly [T, T, T];
type Copy = { en: string; zh: string };
type Option = { name: Copy; scores: Trio<number> };
type Study = { id: string; title: Copy; brief: Copy; axes: Trio<Copy>; options: readonly Option[]; source: string; sourceTitle: Copy; takeaway: Copy };
const copy = (en: string, zh: string): Copy => ({ en, zh });
const option = (en: string, zh: string, scores: Trio<number>): Option => ({ name: copy(en, zh), scores });

export const windTunnelPath = "/explore/decision-wind-tunnel";
export const windTunnelTitle = copy("Decision Wind Tunnel", "决策风洞");
export const windTunnelDescription = copy(
  "Move three priorities and see where the winning plan changes. Test six decisions from projects, racing, games and city life, or edit the scores.",
  "移动三个优先级，看看哪一点会让最优方案易主。六组情境横跨项目、赛车、游戏和城市生活，也可以自己改分。",
);
export const windStudies: readonly Study[] = [
  {
    id: "rail", title: copy("Catch the connection", "赶上末班换乘"), source: "/life/transit-lab", sourceTitle: copy("Transit Transfer Lab", "轨道换乘实验室"),
    brief: copy("A rail disruption leaves four ways home. How much convenience would you trade for a more dependable arrival?", "列车临时停运，回家还有四条路。走得累一点，能不能换来更稳妥的到达时间？"),
    axes: [copy("Speed", "到达快"), copy("Reliability", "到达稳"), copy("Ease", "少折腾")],
    options: [option("Wait for the direct train", "等直达车", [55, 47, 96]), option("Change at the hub", "去枢纽换乘", [89, 69, 55]), option("Take the parallel line", "绕行平行线路", [73, 94, 68]), option("Take the local detour", "绕行支线", [56, 64, 58])],
    takeaway: copy("With little time left, compare the direct train’s comfort with the parallel line’s reliability. Try the same question against actual departure minutes in the transfer lab.", "快到末班时，直达的省心和绕行的稳妥可能指向两条路。可以到换乘实验室，用具体发车时刻做一次对照。"),
  },
  {
    id: "pit", title: copy("Call the pit stop", "决定何时进站"), source: "/formula-1/race-weekend", sourceTitle: copy("Race Weekend", "比赛周末"),
    brief: copy("The field is tight halfway through a race. Pit now to unlock pace, extend for clear air, or hedge against a safety car.", "比赛过半，车阵还没拉开。现在进站抢速度，延长胎段找净空，还是留一点空间应对安全车？"),
    axes: [copy("Pace", "速度"), copy("Track position", "赛道位置"), copy("Flexibility", "应变空间")],
    options: [option("Undercut now", "提前进站抢位", [96, 57, 46]), option("Extend in clear air", "延长胎段找净空", [72, 95, 53]), option("Keep both windows open", "保留两个进站窗口", [64, 70, 98]), option("Cover without a gap", "没有进站窗口也跟停", [60, 62, 43])],
    takeaway: copy("An undercut buys pace immediately. A delayed decision preserves options. Run a full twelve laps to see where traffic makes that choice costly.", "早停可以立刻换来新胎速度，晚一点决定则能保留更多选择。跑完十二圈，再看车流在哪一段改变了这笔账。"),
  },
  {
    id: "branch", title: copy("Serve a busy branch", "分流银行网点业务"), source: "/work/ocbc", sourceTitle: copy("OCBC project", "OCBC 项目"),
    brief: copy("A branch faces a busy period. Where would you add capacity if long queues, accessibility and implementation effort all matter?", "网点迎来业务高峰。既要缩短排队，又要照顾需要人工协助的客户，还要考虑上线工作量，应该先从哪里扩容？"),
    axes: [copy("Shorter waits", "排队更短"), copy("Access to help", "求助方便"), copy("Ease of rollout", "上线省力")],
    options: [option("Add counter hours", "延长柜台服务时间", [75, 96, 48]), option("Route quick tasks online", "把简单业务引导到线上", [88, 56, 86]), option("Add a staffed triage desk", "设置人工分流台", [77, 83, 75]), option("Redeploy with fixed queues", "调配人手，队列照旧", [63, 73, 58])],
    takeaway: copy("Fast digital handoffs and easy access to a person are separate benefits. The OCBC case follows how a branch decision gets decomposed before execution.", "线上办理快和容易找到人帮忙，是两种不同的收益。OCBC 项目里可以继续看，怎样把网点决策拆成可执行的问题。"),
  },
  {
    id: "fish", title: copy("Choose tonight’s fish", "今晚追哪条鱼"), source: "/gaming/fishing-window-lab", sourceTitle: copy("Fishing Window Lab", "钓鱼窗口实验室"),
    brief: copy("Three windows overlap. You can chase a rare fish, take a dependable window, or start near the next stop.", "今晚三段钓鱼窗口重叠。可以冲稀有鱼、抓把握更大的窗口，也可以挑一处离下一站近的钓点。"),
    axes: [copy("Rarity", "稀有度"), copy("Chance to land it", "钓获把握"), copy("Low travel effort", "少跑图")],
    options: [option("Chase the rare window", "追稀有窗口", [98, 35, 44]), option("Target the stable window", "选稳定窗口", [57, 95, 63]), option("Fish near the next stop", "在下一站附近下竿", [70, 66, 95]), option("Arrive late at the far spot", "晚到远处钓点", [46, 45, 41])],
    takeaway: copy("A rare target can be worth a low success chance if its next window is far away. Switch to the fishing lab to inspect the full schedule.", "如果错过这次要等很久，稀有窗口就值得赌一把。去窗口实验室拉开完整时间表，再决定怎么排。"),
  },
  {
    id: "campus", title: copy("Build a campus connection", "给校园补上一段慢行路"), source: "/work/urban-systems", sourceTitle: copy("Urban Systems", "城市系统"),
    brief: copy("Choose a first investment to connect a campus and its surrounding streets. Each proposal serves a different group of users.", "校园与周围街区之间缺一段好走的路。首笔投入可以改不同的地方，受益的人也不同。"),
    axes: [copy("Network reach", "覆盖范围"), copy("Safety", "通行安全"), copy("Affordability", "成本可控")],
    options: [option("Complete the greenway", "连通整段绿道", [96, 83, 41]), option("Protect the crossing", "改造关键过街点", [64, 98, 73]), option("Fill short links first", "先补几段断点", [76, 66, 94]), option("Sign an existing route", "为现有路线加指引", [55, 54, 89])],
    takeaway: copy("The cheapest works may leave the riskiest crossing intact. The Cornell case contains the original cost and performance figure behind this line of questioning.", "便宜的改造也可能绕过最危险的过街点。康奈尔项目原图可以接着回答，团队当时怎样把成本和表现放在一起看。"),
  },
  {
    id: "grid", title: copy("Set the battery schedule", "安排电池何时充放"), source: "/work/microgrid", sourceTitle: copy("Microgrid Dispatch", "微电网调度台"),
    brief: copy("A battery can shave the evening peak, absorb excess solar, or keep more energy in reserve for an outage.", "同一块电池，可以压低晚高峰电费、存起午间富余光伏电，也可以留电应对停电。"),
    axes: [copy("Lower bill", "少付电费"), copy("Lower emissions", "少排碳"), copy("Backup reserve", "备用电量")],
    options: [option("Shave the evening peak", "晚高峰放电降费", [95, 63, 49]), option("Store excess solar", "储存富余光伏电", [76, 98, 55]), option("Hold emergency charge", "保住应急电量", [56, 72, 98]), option("Discharge on a fixed clock", "按固定时刻放电", [70, 54, 47])],
    takeaway: copy("A tariff-driven plan and a reserve-first plan can each win on different priorities. Continue in the dispatch lab to compare them interval by interval.", "电价优先和备电优先，会给出两张不同的充放电表。到调度台可以逐时段比较这两种安排。"),
  },
];

export const balanced: Trio<number> = [34, 33, 33];

export function rankedOptions(scores: readonly Trio<number>[], weights: Trio<number>) {
  return scores.map((row, index) => ({
    index,
    points: row.reduce((total, score, axis) => total + score * weights[axis], 0),
    dominated: scores.some((other, rival) => rival !== index && other.every((value, axis) => value >= row[axis]) && other.some((value, axis) => value > row[axis])),
  })).sort((a, b) => b.points - a.points || Number(a.dominated) - Number(b.dominated) || a.index - b.index);
}

export function weightsAt(x: number, y: number): Trio<number> {
  const top = Math.max(0, Math.min(1, 1 - y));
  const right = Math.max(0, Math.min(1 - top, x - top / 2));
  const a = Math.round(top * 100);
  const c = Math.min(100 - a, Math.round(right * 100));
  return [a, 100 - a - c, c];
}

export function switchToward(scores: readonly Trio<number>[], weights: Trio<number>, axis: number) {
  const [leader, ...rivals] = rankedOptions(scores, weights);
  const crossing = rivals.flatMap(rival => {
    const edge = scores[rival.index][axis] - scores[leader.index][axis];
    if (edge <= 0 || rival.dominated) return [];
    const gap = (leader.points - rival.points) / 100;
    return [{ index: rival.index, progress: gap / (gap + edge) }];
  }).sort((a, b) => a.progress - b.progress)[0];
  return crossing ? { ...crossing, weight: weights[axis] + (100 - weights[axis]) * crossing.progress } : null;
}

export type WindSetup = { study: string; weights: Trio<number>; scores: readonly Trio<number>[] };
export function decodeWindSetup(hash: string): WindSetup | null {
  if (!hash.startsWith("#wind=") || hash.length > 650) return null;
  try {
    const [id, weights, ...rows] = decodeURIComponent(hash.slice(6)).split("~");
    const study = windStudies.find(item => item.id === id);
    if (!study || rows.length !== study.options.length) return null;
    const parsed = [weights, ...rows].map(part => part?.split("-").map(value => /^\d{1,3}$/.test(value) ? Number(value) : -1));
    if (parsed.some(row => !row || row.length !== 3 || row.some(value => value < 0 || value > 100))) return null;
    const [priorities, ...scores] = parsed as unknown as Trio<number>[];
    if (priorities.reduce((total, weight) => total + weight, 0) !== 100) return null;
    return { study: id, weights: priorities, scores };
  } catch {
    return null;
  }
}
export function encodeWindSetup(setup: WindSetup) {
  return "#wind=" + [setup.study, setup.weights.join("-"), ...setup.scores.map(row => row.join("-"))].join("~");
}
