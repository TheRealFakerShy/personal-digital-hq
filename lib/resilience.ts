import type { Locale } from "@/lib/site";

type Copy = Record<Locale, string>;
export type Topic = "work" | "formula-1" | "gaming" | "life";
export type NodeState = "up" | "direct" | "blocked" | "standby";
type Node = { id: string; label: Copy; detail: Copy; needs: string[][]; safeguard?: number; value?: number };
type Incident = { id: string; label: Copy; fails: string[] };
type Safeguard = { label: Copy; cost: number };
type Study = {
  id: string;
  topic: Topic;
  title: Copy;
  brief: Copy;
  question: Copy;
  source: string;
  rows: Node[][];
  incidents: Incident[];
  safeguards: Safeguard[];
};

const t = (en: string, zh: string): Copy => ({ en, zh });
const node = (id: string, label: Copy, detail: Copy, needs: string[][] = [], extra: Pick<Node, "safeguard" | "value"> = {}): Node =>
  ({ id, label, detail, needs, ...extra });
const incident = (id: string, label: Copy, ...fails: string[]): Incident => ({ id, label, fails });
const safeguard = (cost: number, label: Copy): Safeguard => ({ label, cost });

export const studies: readonly Study[] = [
  {
    id: "branch", topic: "work", title: t("When the branch systems go quiet", "当网点系统断线"),
    brief: t("A fictional branch runs an appointment desk and triages walk-in requests. Two feeds support the team. A local copy or an independent channel can keep parts of the service running.", "一家虚构的银行网点同时接待预约和临时到访的客户。两条信息渠道支撑现场工作。离线记录和独立渠道各能保住一部分服务。"),
    question: t("Compare the cached list with the independent message line. Which one still helps when the same outage takes two sources down?", "比较离线名册和独立联络线。同一次故障让两套主系统同时停摆时，哪个还能发挥作用？"),
    source: "/work/ocbc",
    rows: [
      [node("booking", t("Booking feed", "预约系统"), t("Supplies the appointment list for this shift.", "提供当前班次的预约名单。")), node("phone", t("Contact desk", "联络席"), t("Receives requests through the branch’s shared line.", "通过网点共享线路收取联络请求。"))],
      [node("cache", t("Shift list", "班次离线名册"), t("A previously prepared local appointment list.", "事先备好的本地预约名单。"), [], { safeguard: 0 }), node("messenger", t("Independent line", "独立联络线"), t("Receives request summaries on an independent connection.", "通过独立线路接收联络请求摘要。"), [], { safeguard: 1 }), node("reserve", t("Triage desk", "备用初分席"), t("An extra desk can categorise walk-ins manually.", "增派一席，人工给到访需求分类。"), [], { safeguard: 2 })],
      [node("queue", t("Appointment check-in", "预约登记"), t("Either live booking or the prepared list can support check-in.", "实时预约系统和离线名册都能支撑登记。"), [["booking", "cache"]]), node("triage", t("Request triage", "需求初分"), t("Any one of the contact channels or the manual desk is enough to triage.", "任一联络渠道或备用席可用，就能完成初步分流。"), [["phone", "messenger", "reserve"]])],
      [node("appointments", t("Open appointments", "接待预约客户"), t("Appointments can run once check-in works.", "登记恢复后，预约客户可以继续办理。"), [["queue"]], { value: 3 }), node("follow-up", t("Schedule follow-up", "安排后续联络"), t("A follow-up needs triage and an active contact line.", "安排跟进既要完成初分，也要有可用的联络线路。"), [["triage"], ["phone", "messenger"]], { value: 2 }), node("walk-ins", t("Sort walk-ins", "给到访需求分类"), t("The branch can still sort requests even while follow-up calls wait.", "后续联络暂缓时，初分仍可照常进行。"), [["triage"]], { value: 1 })],
    ],
    incidents: [incident("booking-loss", t("Booking feed stalls", "预约系统卡住"), "booking"), incident("line-loss", t("Shared line drops", "共享线路中断"), "phone"), incident("network-loss", t("Local network outage", "网点网络故障"), "booking", "phone")],
    safeguards: [safeguard(2, t("Prepare shift list", "准备离线名册")), safeguard(3, t("Add independent line", "开通独立联络线")), safeguard(1, t("Staff the triage desk", "增派初分席"))],
  },
  {
    id: "pit-wall", topic: "formula-1", title: t("The pit wall loses a feed", "维修墙失去一条数据流"),
    brief: t("A fictional pit wall is preparing a release recommendation and a tyre call. Race timing, car telemetry and the people looking out at the track provide different pieces of the picture.", "一支虚构车队正准备出站建议和轮胎方案。计时、车载遥测和赛道旁的人工观察，各能补上不同的信息。"),
    question: t("A spotter can help estimate a gap. What else is needed when the wall also loses car telemetry?", "人工观察可以帮助估算空档。如果车载遥测也丢了，要保住两项工作还缺什么？"),
    source: "/formula-1/qualifying-desk",
    rows: [
      [node("timing", t("Race timing", "赛事计时"), t("Provides the current intervals between cars.", "提供赛车间的实时间隔。")), node("telemetry", t("Car telemetry", "车载遥测"), t("Reports the car’s tyre state and position.", "回传赛车位置和轮胎状态。"))],
      [node("spotter", t("Trackside spotter", "赛道旁观察员"), t("Calls a rough gap from a view of the relevant approach.", "从可见的赛道入口估算可用空档。"), [], { safeguard: 0 }), node("checks", t("Manual tyre check", "人工查胎"), t("A garage check supplies a second read of the tyre state.", "车库检查能提供另一份轮胎状态读数。"), [], { safeguard: 1 }), node("radio", t("Driver report", "车手口头回报"), t("An independent report confirms the car’s position.", "通过独立联络确认赛车位置。"), [], { safeguard: 2 })],
      [node("gap", t("Estimate gap", "估算空档"), t("Timing gives a precise gap. A spotter gives an approximate substitute in this simulation.", "计时提供精确车距。本次演练中，观察员可以提供近似值。"), [["timing", "spotter"]]), node("tyres", t("Assess tyre state", "判断轮胎状态"), t("Telemetry or a manual garage check supplies the tyre reading.", "车载遥测或车库人工检查都能给出轮胎读数。"), [["telemetry", "checks"]])],
      [node("release", t("Release recommendation", "拟定出站建议"), t("The wall needs both a track gap and confirmation of the car’s position.", "维修墙既要知道空档，也要确认赛车的位置。"), [["gap"], ["telemetry", "radio"]], { value: 3 }), node("tyre-call", t("Tyre recommendation", "拟定轮胎方案"), t("This recommendation requires a usable tyre reading.", "拟定轮胎方案需要可用的状态读数。"), [["tyres"]], { value: 2 })],
    ],
    incidents: [incident("timing-loss", t("Timing feed stalls", "计时停更"), "timing"), incident("radio-noise", t("Telemetry interrupted", "遥测中断"), "telemetry"), incident("wall-outage", t("Both feeds fail", "两条数据流同时中断"), "timing", "telemetry")],
    safeguards: [safeguard(1, t("Post a trackside spotter", "安排观察员")), safeguard(2, t("Prepare a garage check", "预备人工查胎")), safeguard(2, t("Activate driver report", "启用车手回报"))],
  },
  {
    id: "raid", topic: "gaming", title: t("An eight-player group loses voice chat", "八人队失去语音"),
    brief: t("A fictional FF14 group uses a shared roster and voice chat to start a high-end practice session. Position checks and live calls depend on different tools.", "一支虚构的 FF14 八人队用共享名单和语音准备高难练习。确认站位和处理临场报点，依靠的是不同工具。"),
    question: t("Try a saved assignment sheet alone. What does it save during the outage, and what would you add for the next pull?", "只留一份离线分工表。故障发生后它能保住哪一步？想继续开下一把，还得准备什么？"),
    source: "/gaming/raid-desk",
    rows: [
      [node("roster", t("Shared roster", "共享分工表"), t("Tracks the current member and position assignments.", "记录当前队员和站位分工。")), node("voice", t("Voice room", "语音频道"), t("Carries briefings and live mechanic calls.", "用于开打前说明和机制报点。"))],
      [node("sheet", t("Saved assignments", "离线分工表"), t("A saved copy preserves the positions for the scheduled roster.", "本地副本保留预定队伍的站位。"), [], { safeguard: 0 }), node("macro", t("In-game briefing macro", "游戏内说明宏"), t("Text covers the opener and the fixed positions.", "用文字说明开场流程与固定站位。"), [], { safeguard: 1 }), node("backup-voice", t("Backup voice room", "备用语音频道"), t("An independent voice service carries live calls.", "一个独立语音服务接管临场报点。"), [], { safeguard: 2 })],
      [node("positions", t("Confirm positions", "确认站位"), t("The shared roster or saved sheet gives the group its assignments.", "共享表和离线表任一可用，就能确认分工。"), [["roster", "sheet"]]), node("briefing", t("Brief the opener", "说明开场打法"), t("The two voice rooms or a prepared macro can brief the opener.", "两个语音频道或准备好的宏，都能说明开场。"), [["voice", "macro", "backup-voice"]])],
      [node("first-pull", t("Start the first pull", "开打第一把"), t("Everyone needs confirmed positions and the opening plan.", "队员需要先确认站位和开场打法。"), [["positions"], ["briefing"]], { value: 3 }), node("callouts", t("Keep live callouts", "继续临场报点"), t("This group requires a voice channel for live calls.", "这支队伍约定通过语音处理临场报点。"), [["voice", "backup-voice"]], { value: 2 })],
    ],
    incidents: [incident("sheet-loss", t("Shared roster goes offline", "共享表离线"), "roster"), incident("voice-loss", t("Voice provider drops", "语音服务断开"), "voice"), incident("combined", t("Roster and voice unavailable", "共享表和语音均不可用"), "roster", "voice")],
    safeguards: [safeguard(1, t("Save the positions", "保存站位表")), safeguard(1, t("Prepare an in-game macro", "准备游戏内说明宏")), safeguard(3, t("Open a second voice room", "建立备用语音频道"))],
  },
  {
    id: "city", topic: "life", title: t("Getting across town after a closure", "通道关闭后，怎么穿过城区"),
    brief: t("A fictional afternoon trip in Singapore depends on a step-free connection and knowing where the group will meet. A closure and a mobile-data interruption can happen separately or together.", "一段以新加坡为背景的虚构行程，需要一条无台阶的接驳路线，也要确认碰头地点。通道关闭和移动数据中断可能单独发生，也可能同时发生。"),
    question: t("Compare a fixed offline meeting point with the ability to receive a change. Which plan keeps the group together after the station passage closes?", "把离线约定的碰头点与接收临时变更的能力分开看。通道关闭后，哪套方案仍能让大家会合？"),
    source: "/life/singapore",
    rows: [
      [node("passage", t("Station passage", "站内通道"), t("The planned step-free way to cross the station.", "原计划的无台阶站内路径。")), node("data", t("Mobile data", "移动数据"), t("Carries route information and meeting updates.", "用于读取路线说明和碰头地点更新。"))],
      [node("street", t("Step-free street route", "地面无台阶绕行线"), t("A checked street detour reaches the other side.", "一条事先确认的地面绕行线可以到达另一侧。"), [], { safeguard: 0 }), node("offline", t("Offline meeting point", "离线约定碰头点"), t("The group agrees on a fixed place and saves it before setting out.", "大家出发前约好固定地点，各自离线保存。"), [], { safeguard: 1 }), node("wifi", t("Independent Wi-Fi stop", "独立 Wi-Fi 接入点"), t("A known stop allows the group to read a changed meeting plan.", "可在预先查好的点位接收碰头地点变更。"), [], { safeguard: 2 })],
      [node("cross", t("Cross step-free", "无台阶通行"), t("Either the passage or the checked street route works.", "原通道和确认过的地面路线，任一可用即可通行。"), [["passage", "street"]]), node("meeting", t("Find the meeting point", "确认碰头地点"), t("The live message or a previously agreed fixed point gives the group a destination.", "实时消息和事先约定的地点，都能让大家找到目的地。"), [["data", "offline", "wifi"]])],
      [node("arrive", t("Reach the other side", "到达车站另一侧"), t("Reaching the other side requires a step-free connection.", "到达另一侧需要一条无台阶通道。"), [["cross"]], { value: 3 }), node("meet", t("Rendezvous with the group", "与同行者会合"), t("The group needs a passable route and a meeting location.", "会合既需要走得通，也需要知道碰头地点。"), [["cross"], ["meeting"]], { value: 2 }), node("change", t("Receive a change of plans", "收到临时变更"), t("A change can reach the group through mobile data or the Wi-Fi stop.", "可以通过移动数据或 Wi-Fi 收到新约定。"), [["data", "wifi"]], { value: 1 })],
    ],
    incidents: [incident("passage-closed", t("Station passage closes", "站内通道关闭"), "passage"), incident("data-loss", t("Mobile data drops", "移动数据中断"), "data"), incident("combined", t("Closure and signal loss", "通道关闭且移动数据中断"), "passage", "data")],
    safeguards: [safeguard(2, t("Check the street route", "确认地面绕行线")), safeguard(1, t("Agree on a meeting point", "提前约好碰头点")), safeguard(2, t("Identify a Wi-Fi stop", "查好 Wi-Fi 接入点"))],
  },
];

export function runStudy(study: Study, incidentId: string, mask: number) {
  const failed = new Set(study.incidents.find(item => item.id === incidentId)?.fails);
  const states: Record<string, NodeState> = {};
  let score = 0;
  let total = 0;
  for (const item of study.rows.flat()) {
    const enabled = item.safeguard === undefined || (mask & (1 << item.safeguard)) !== 0;
    const supplied = item.needs.every(group => group.some(id => states[id] === "up"));
    const state = failed.has(item.id) ? "direct" : !enabled ? "standby" : supplied ? "up" : "blocked";
    states[item.id] = state;
    if (item.value) {
      total += item.value;
      if (state === "up") score += item.value;
    }
  }
  return { states, score, total };
}

export const budgets = [0, 1, 2, 3, 4, 5] as const;
export const defaultBudget = 3;

export function planCost(study: Study, mask: number) {
  return study.safeguards.reduce((cost, option, index) => cost + ((mask & (1 << index)) ? option.cost : 0), 0);
}

export function comparePlans(study: Study, budget: number) {
  return Array.from({ length: 1 << study.safeguards.length }, (_, mask) => {
    const cost = planCost(study, mask);
    const results = study.incidents.map(event => runStudy(study, event.id, mask).score);
    return { mask, cost, results, worst: Math.min(...results), combined: results.reduce((sum, result) => sum + result, 0) };
  }).filter(plan => plan.cost <= budget).sort((a, b) => b.worst - a.worst || b.combined - a.combined || a.cost - b.cost || a.mask - b.mask);
}

export function inspectRequirements(item: Node, states: Record<string, NodeState>) {
  return item.needs.map(group => ({ group, met: group.some(id => states[id] === "up") }));
}

export type Setup = { study: string; incident: string; budget: number; mask: number };
export const initialSetup: Setup = { study: studies[0].id, incident: studies[0].incidents[2].id, budget: defaultBudget, mask: 0 };
export const studySetup = (study: Study): Setup => ({ ...initialSetup, study: study.id, incident: study.incidents[2].id });

export function setupCode(setup: Setup) {
  return [setup.study, setup.incident, setup.budget, setup.mask].join(".");
}

export function readSetup(code: string): Setup | undefined {
  const match = /^([a-z-]+)\.([a-z-]+)\.([0-5])\.([0-7])$/.exec(code);
  if (!match) return;
  const [, id, incidentId, budget, mask] = match;
  const study = studies.find(item => item.id === id);
  if (!study || (incidentId !== "none" && !study.incidents.some(event => event.id === incidentId)) || planCost(study, +mask) > +budget) return;
  return { study: id, incident: incidentId, budget: +budget, mask: +mask };
}

export function planCsv(study: Study, budget: number) {
  const backups = study.rows.flat().flatMap(({ id, safeguard }) => safeguard === undefined ? [] : [{ id, index: safeguard }]);
  const rows = [
    ["plan_mask", "cost", ...study.incidents.map(event => event.id), "worst_score", "total_score", ...backups.map(item => item.id + "_enabled")],
    ...comparePlans(study, budget).map(plan => [
      plan.mask, plan.cost, ...plan.results, plan.worst, plan.combined,
      ...backups.map(item => (plan.mask >> item.index) & 1),
    ]),
  ];
  return rows.map(row => row.join(",")).join("\r\n") + "\r\n";
}
