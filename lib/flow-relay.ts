import type { Locale } from "@/lib/site";

type Localized = Record<Locale, string>;
type Stage = 0 | 1 | 2;
const stages: readonly Stage[] = [0, 1, 2];
const text = (en: string, zh: string): Localized => ({ en, zh });

export const relayPath = "/explore/flow-relay";
export const relayApi = "/api/flow-relay.json";
export const relayTitle = text("Flow Relay", "流程接力实验室");
export const relayDescription = text(
  "Follow a service rush, pit-lane release, raid roster or station transfer through three handoffs. Change the rules and see where the delay moves.",
  "选一场门店高峰、排位出站、副本开组或车站换乘。改动三道交接的规则，看看等待移到了哪里。",
);

export type RelayJob = { id: number; arrival: number; due: number; effort: [number, number, number] };
type RelayStudy = {
  id: "orders" | "pit-lane" | "raid" | "transfer";
  topic: "work" | "formula-1" | "gaming" | "life";
  title: Localized;
  brief: Localized;
  question: Localized;
  disruptions: { stage: Stage; from: number; to: number; detail: Localized };
  stations: [Localized, Localized, Localized];
  source: { path: string; label: Localized };
  jobs: RelayJob[];
};

type JobInput = [arrival: number, due: number, a: number, b: number, c: number];
function batch(rows: JobInput[]): RelayJob[] {
  return rows.map(([arrival, due, a, b, c], index) => ({ id: index + 1, arrival, due, effort: [a, b, c] }));
}

export const relayStudies: readonly RelayStudy[] = [
  {
    id: "orders",
    topic: "work",
    title: text("The lunch rush", "午市出单"),
    brief: text(
      "A queue forms at a café before noon. Every order goes through intake, preparation and pickup. During the rush, preparation stops while a machine is reset.",
      "午市将至，咖啡店门口开始排队。每单要经过接单、备餐、交付。高峰中途，备餐台因为设备重启暂时停工。",
    ),
    question: text(
      "Give intake extra help, then move it to preparation. At which point does faster intake simply make the next queue longer? Watch the preparation buffer fill before the stall reaches intake.",
      "先给接单台加援手，再把人调到备餐台。接单提速到什么时候，只会把队伍提前送去下一站？先观察备餐区何时排满，再看堵塞怎样传回接单台。",
    ),
    disruptions: { stage: 1, from: 7, to: 11, detail: text("Machine reset", "设备重启") },
    stations: [text("Intake", "接单"), text("Preparation", "备餐"), text("Pickup", "交付")],
    source: { path: "/work/kopi-and-co", label: text("Kopi & Co case study", "Kopi & Co 项目案例") },
    jobs: batch([[0, 9, 1, 3, 1], [0, 12, 1, 4, 1], [1, 17, 2, 3, 1], [2, 19, 1, 4, 2], [2, 22, 1, 2, 2], [4, 23, 2, 3, 1], [5, 27, 1, 3, 2], [7, 31, 1, 3, 1], [9, 33, 1, 2, 1], [11, 34, 2, 3, 1]]),
  },
  {
    id: "pit-lane",
    topic: "formula-1",
    title: text("The last qualifying run", "排位最后一轮出站"),
    brief: text(
      "Ten fictional qualifying runs share a three-stage release corridor. A brief hold at pit exit interrupts the queue. Each car has a target time to reach the end of its preparation sequence.",
      "十次虚构的排位出站要共用一条通道，每辆车都得依次完成三步准备。维修区出口短暂停放，每辆车完成准备的目标时刻各不相同。",
    ),
    question: text(
      "Give the exit approach more room, then try the same setting with releases spaced out. Check whether a shorter queue saves more runs or just holds more cars in their garages.",
      "先扩大出口等候区，再保留这个容量、拉长放车间隔。看看队变短之后，有更多车按时完成准备，还是有更多车留在车库门口。",
    ),
    disruptions: { stage: 2, from: 9, to: 13, detail: text("Pit exit hold", "出口暂停放行") },
    stations: [text("Garage release", "车库放行"), text("Pit-lane approach", "维修区通道"), text("Exit check", "出口确认")],
    source: { path: "/formula-1/qualifying-desk", label: text("Qualifying Desk", "排位发车台") },
    jobs: batch([[0, 8, 1, 2, 2], [0, 10, 1, 1, 3], [2, 13, 1, 2, 2], [2, 16, 1, 2, 3], [3, 19, 2, 1, 2], [4, 20, 1, 2, 3], [5, 24, 1, 2, 2], [7, 25, 1, 1, 2], [9, 28, 1, 2, 3], [12, 31, 2, 2, 2]]),
  },
  {
    id: "raid",
    topic: "gaming",
    title: text("Before the first pull", "开打前的八人队"),
    brief: text(
      "Eight players check in for a practice group. A coordinator confirms roles, assigns positions and clears readiness. A brief interruption hits the middle desk while the last players arrive.",
      "八名玩家陆续到齐，准备开一场高难练习。组织者得核对职责、分配站位、确认就绪。最后几人到场时，站位确认临时中断。",
    ),
    question: text(
      "Compare extra help at role check with extra help at ready check. The group is only ready when the last player clears. Compare the final finish as well as the number of individual targets hit.",
      "分别给职责核对和就绪确认加派人手。最后一位通过检查，整队才算准备完毕。除了个人按时率，也看看整队何时能开打。",
    ),
    disruptions: { stage: 1, from: 6, to: 10, detail: text("Position briefing delayed", "站位说明暂缓") },
    stations: [text("Role check", "职责核对"), text("Position briefing", "站位确认"), text("Ready check", "就绪检查")],
    source: { path: "/gaming/raid-desk", label: text("Raid Desk", "高难攻略台") },
    jobs: batch([[0, 9, 2, 2, 2], [0, 12, 1, 2, 3], [1, 16, 2, 3, 2], [1, 19, 2, 2, 4], [3, 23, 1, 2, 3], [4, 26, 2, 2, 4], [6, 28, 1, 3, 2], [8, 31, 2, 2, 4]]),
  },
  {
    id: "transfer",
    topic: "life",
    title: text("Across the interchange", "穿过换乘站"),
    brief: text(
      "A surge of fictional passenger groups moves through a Singapore-inspired interchange. Every group crosses a gate, a concourse and a platform entrance, each with limited holding space.",
      "一波虚构的乘客小组进入一座以新加坡为灵感的换乘站。他们依次经过闸口、换乘通道和站台口，每一处能容纳的候队空间都有限。",
    ),
    question: text(
      "Try a wider holding area during the gate pause. Then space out admissions. Look at where people wait and how many groups meet their connection, since those answers can move in different directions.",
      "闸口短暂停用时，先扩大等候区，再试试分批放行。队伍在哪里等、多少组赶上接驳，是两个值得分别看的结果。",
    ),
    disruptions: { stage: 0, from: 5, to: 9, detail: text("Gate pauses admissions", "闸口暂停通过") },
    stations: [text("Gate", "闸口"), text("Concourse", "换乘通道"), text("Platform entry", "站台口")],
    source: { path: "/life/transit-lab", label: text("Transit Transfer Lab", "换乘实验室") },
    jobs: batch([[0, 8, 2, 2, 1], [0, 11, 1, 3, 2], [0, 11, 2, 2, 1], [2, 13, 1, 2, 2], [2, 16, 2, 3, 1], [4, 18, 1, 2, 2], [4, 21, 2, 2, 1], [5, 22, 1, 3, 2], [7, 25, 2, 2, 1], [9, 27, 1, 3, 2], [9, 31, 2, 2, 1]]),
  },
];

export const relayBuffer = [1, 2, 3, 4] as const;
export const relaySpacing = [0, 1, 2] as const;
export const relayAssist = [-1, ...stages] as const;
export type RelayPlan = {
  buffer: (typeof relayBuffer)[number];
  spacing: (typeof relaySpacing)[number];
  assist: (typeof relayAssist)[number];
};
export type RelaySetup = { study: RelayStudy["id"]; plan: RelayPlan; disruption: boolean };
export const baseline: RelayPlan = { buffer: 1, spacing: 0, assist: -1 };
export const initialSetup: RelaySetup = { study: relayStudies[0].id, plan: baseline, disruption: true };

export function relayHash({ study, plan, disruption }: RelaySetup) {
  return `relay=v1:${study}:${plan.buffer}:${plan.spacing}:${plan.assist}:${Number(disruption)}`;
}

export function decodeRelay(hash: string): RelaySetup | null {
  const match = /^#?relay=v1:([a-z-]+):([1-4]):([0-2]):(-1|[0-2]):([01])$/.exec(hash);
  if (!match) return null;
  const [, id, buffer, spacing, assist, disruption] = match;
  const study = relayStudies.find(item => item.id === id);
  if (!study) return null;
  return { study: study.id, plan: { buffer: Number(buffer) as RelayPlan["buffer"], spacing: Number(spacing) as RelayPlan["spacing"], assist: Number(assist) as RelayPlan["assist"] }, disruption: disruption === "1" };
}

type Active = { id: number; remaining: number };
type RelayStation = {
  active: Active | null;
  waiting: number[];
  state: "idle" | "working" | "blocked" | "paused";
};
type RelayEvent =
  | { id: number; kind: "admit" }
  | { id: number; kind: "start" | "handoff" | "finish" | "blocked"; station: Stage };
export type RelayFrame = {
  time: number;
  outside: number[];
  stations: RelayStation[];
  completed: number[];
  events: RelayEvent[];
};

export function simulateRelay(study: RelayStudy, plan: RelayPlan, disruption: boolean) {
  let nextRelease = 0;
  const stations: RelayStation[] = stages.map(() => ({ active: null, waiting: [], state: "idle" }));
  const jobs = study.jobs.map(job => ({ ...job, admitted: null as number | null, finished: null as number | null, blocked: 0 }));
  const byId = new Map(jobs.map(job => [job.id, job]));
  const blocked = [0, 0, 0];
  const completed: number[] = [];
  let peak = 0;
  const frames: RelayFrame[] = [];
  const snapshot = (time: number, events: RelayEvent[]) => {
    frames.push({
      time,
      outside: jobs.filter(job => job.arrival < time && job.admitted === null).map(job => job.id),
      stations: stations.map(station => ({ ...station, active: station.active && { ...station.active }, waiting: [...station.waiting] })),
      completed: [...completed],
      events,
    });
  };
  snapshot(0, []);
  for (let tick = 0; completed.length < jobs.length; tick++) {
    const events: RelayEvent[] = [];
    for (const job of jobs) {
      if (job.arrival > tick || tick < nextRelease || stations[0].waiting.length >= plan.buffer) break;
      if (job.admitted !== null) continue;
      job.admitted = tick;
      nextRelease = tick + plan.spacing;
      stations[0].waiting.push(job.id);
      events.push({ kind: "admit", id: job.id });
    }
    peak = Math.max(peak, stations.reduce((total, station) => total + Number(station.active !== null) + station.waiting.length, 0));

    // Each station advances before it can receive new work from its upstream neighbour.
    for (const stage of [2, 1, 0] as const) {
      const station = stations[stage];
      const pause = study.disruptions;
      if (disruption && stage === pause.stage && tick >= pause.from && tick < pause.to) {
        station.state = "paused";
        continue;
      }
      station.state = "idle";
      if (!station.active && station.waiting.length) {
        const id = station.waiting.shift()!;
        station.active = { id, remaining: byId.get(id)!.effort[stage] };
        events.push({ kind: "start", id, station: stage });
      }
      if (!station.active) continue;
      station.state = "working";
      const { id, remaining } = station.active;
      station.active.remaining = Math.max(0, remaining - (plan.assist === stage ? 2 : 1));
      if (station.active.remaining > 0) continue;

      const downstream = stations[stage + 1];
      const job = byId.get(id)!;
      if (downstream && downstream.waiting.length >= plan.buffer) {
        station.state = "blocked";
        blocked[stage]++;
        job.blocked++;
        events.push({ kind: "blocked", id, station: stage });
        continue;
      }
      if (downstream) {
        downstream.waiting.push(id);
        events.push({ kind: "handoff", id, station: stage });
      } else {
        job.finished = tick + 1;
        completed.push(id);
        events.push({ kind: "finish", id, station: stage });
      }
      station.active = null;
    }
    snapshot(tick + 1, events);
  }
  return {
    frames,
    jobs,
    summary: {
      onTime: jobs.filter(job => job.finished !== null && job.finished <= job.due).length,
      finish: frames.length - 1,
      peak,
      blocked,
      outsideWait: jobs.reduce((total, job) => total + (job.admitted ?? job.arrival) - job.arrival, 0),
    },
  };
}

export function relayCsv(comparison: { baseline: ReturnType<typeof simulateRelay>; plan: ReturnType<typeof simulateRelay> }) {
  const header = "job,arrival,target,baseline_admitted,plan_admitted,baseline_finished,plan_finished,baseline_blocked_ticks,plan_blocked_ticks";
  return [header, ...comparison.baseline.jobs.map((job, index) => {
    const trial = comparison.plan.jobs[index];
    return [job.id, job.arrival, job.due, job.admitted, trial.admitted, job.finished, trial.finished, job.blocked, trial.blocked].join(",");
  })].join("\r\n") + "\r\n";
}

export function relaySweep(study: RelayStudy, assist: RelayPlan["assist"], disruption: boolean) {
  return relayBuffer.map(buffer => relaySpacing.map(spacing => {
    const plan = { buffer, spacing, assist };
    return { plan, summary: simulateRelay(study, plan, disruption).summary };
  }));
}
