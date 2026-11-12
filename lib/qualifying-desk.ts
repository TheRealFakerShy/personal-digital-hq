import { csvRow } from "./csv-row";

export const prepModes = ["push", "balanced", "build"] as const;
export type PrepMode = typeof prepModes[number];
export type ReleasePlan = { release: number; prep: PrepMode };
type LocalText = { en: string; zh: string };
type Triple = readonly [number, number, number];
type Rival = { car: string; start: number; sectors: Triple };
type Caution = { sector: 1 | 2 | 3; from: number; to: number };
export type QualifyingScenario = {
  id: string;
  title: LocalText;
  brief: LocalText;
  deadline: number;
  opens?: number;
  base: Triple;
  evolution: number;
  warmup: number;
  traffic: number;
  rivals: readonly Rival[];
  caution?: Caution;
  opening: ReleasePlan;
};

const rivals: readonly Rival[] = [
  { car: "07", start: 53, sectors: [25.2, 30.3, 24.6] },
  { car: "27", start: 72, sectors: [24.9, 30.7, 24.8] },
  { car: "62", start: 93, sectors: [25.3, 30.8, 24.4] },
];
export const qualifyingScenarios: readonly QualifyingScenario[] = [
  {
    id: "harbour",
    title: { en: "Harbour at dusk", zh: "暮色港湾" },
    brief: { en: "The surface improves late. Find a release that buys grip without putting your car behind No. 62.", zh: "路面越晚越快。找一个既能等到抓地力提升、又能避开 62 号车的出站时机。" },
    deadline: 104, base: [25, 30.5, 24.7], evolution: .84, warmup: .45, traffic: .43, rivals,
    opening: { release: 64, prep: "balanced" },
  },
  {
    id: "granite",
    title: { en: "Cold tyres at Granite", zh: "冷胎过花岗岩弯" },
    brief: { en: "The first sector punishes a rushed out-lap. Try changing the warm-up before you move the release time.", zh: "第一段吃胎温。先保持出站时刻，换一种暖胎方式，再比较第一段损失了多少。" },
    deadline: 100, base: [26.1, 29.8, 24.3], evolution: .19, warmup: 1.05, traffic: .33,
    rivals: rivals.map((rival, index) => ({ ...rival, start: [48, 66, 90][index] })),
    opening: { release: 55, prep: "push" },
  },
  {
    id: "metro",
    title: { en: "Metro queue", zh: "城街车阵" },
    brief: { en: "Three rivals start four seconds apart. A clear gap at the line can shrink before sector three.", zh: "三辆车每隔四秒开圈。起跑线前看着还有空位，跑到第三段时可能已经追到前车。" },
    deadline: 80, base: [24.6, 29.9, 24.7], evolution: .28, warmup: .55, traffic: 1.28,
    rivals: [
      { car: "07", start: 69, sectors: [26.1, 32.4, 23.6] },
      { car: "27", start: 73, sectors: [24.4, 32, 24.3] },
      { car: "62", start: 77, sectors: [25.9, 31.5, 23.2] },
    ],
    opening: { release: 53, prep: "balanced" },
  },
  {
    id: "yellow",
    title: { en: "Yellow at the ridge", zh: "山脊黄旗" },
    brief: { en: "Sector two goes yellow from 1:32 to 1:51. Work backward from the sector entry and see how much room you have on either side.", zh: "第二段在 1:32 至 1:51 挂出黄旗。从进第二段的时刻倒推，找找黄旗前后各剩多少余量。" },
    deadline: 113, base: [25.4, 30.4, 24.5], evolution: .31, warmup: .58, traffic: .49, rivals,
    caution: { sector: 2, from: 92, to: 111 },
    opening: { release: 47, prep: "balanced" },
  },
  {
    id: "clock",
    title: { en: "Last across the line", zh: "最后一秒开圈" },
    brief: { en: "Pit exit reopens at 0:57. The cutoff is 1:23. Work out which out-laps fit in the remaining 26 seconds.", zh: "维修区出口在 0:57 重开，1:23 停止接受开圈。剩下 26 秒，哪种出场圈还来得及？" },
    opens: 57, deadline: 83, base: [25.2, 30.3, 24.6], evolution: 1.11, warmup: .28, traffic: .52,
    rivals: rivals.map((rival, index) => ({ ...rival, start: [49, 58, 77][index] })),
    opening: { release: 62, prep: "balanced" },
  },
];

export const prepDuration: Record<PrepMode, number> = { push: 22, balanced: 27, build: 34 };
const coldFactor: Record<PrepMode, number> = { push: 1, balanced: .32, build: 0 };
const coldShare = [.68, .25, .07] as const;
const gripShare = [.29, .37, .34] as const;
const ms = (seconds: number) => Math.round(seconds * 1000) / 1000;

export function lastRelease(scenario: QualifyingScenario) {
  return scenario.deadline - prepDuration.push + 5;
}

export function qualifyingLap(scenario: QualifyingScenario, plan: ReleasePlan) {
  const start = plan.release + prepDuration[plan.prep];
  const grip = Math.min(1, start / scenario.deadline) ** 2 * scenario.evolution;
  let at = start;
  const sectors = scenario.base.map((base, index) => {
    const cold = scenario.warmup * coldFactor[plan.prep] * coldShare[index];
    const gain = grip * gripShare[index];
    let headway = Infinity;
    let car: string | null = null;
    for (const rival of scenario.rivals) {
      const rivalEntry = rival.start + rival.sectors.slice(0, index).reduce((sum, time) => sum + time, 0);
      const gap = at - rivalEntry;
      if (gap >= 0 && gap < headway) {
        headway = gap;
        car = rival.car;
      }
    }
    const loss = ms(scenario.traffic * Math.max(0, 1 - headway / 4));
    const duration = ms(base + cold - gain + loss);
    const end = ms(at + duration);
    const caution = scenario.caution;
    const yellow = caution?.sector === index + 1 && at < caution.to && end > caution.from;
    const sector = { entry: at, end, duration, cold: ms(cold), grip: ms(gain), loss, car: loss > 0 ? car : null, yellow };
    at = end;
    return sector;
  });
  const time = ms(at - start);
  const status: "late" | "yellow" | "valid" = start > scenario.deadline
    ? "late" : sectors.some(sector => sector.yellow) ? "yellow" : "valid";
  const position = status === "valid"
    ? 1 + scenario.rivals.filter(rival => rivalLap(rival) <= time).length
    : null;
  return { plan, start, end: at, sectors, time, status, position };
}

export function rivalLap(rival: Rival) {
  return ms(rival.sectors.reduce((total, sector) => total + sector, 0));
}

export function releaseOptions(scenario: QualifyingScenario, prep: PrepMode) {
  const opens = scenario.opens ?? 0;
  return Array.from({ length: lastRelease(scenario) - opens + 1 }, (_, index) => qualifyingLap(scenario, { release: opens + index, prep }));
}

export function bestRelease(options: ReturnType<typeof releaseOptions>) {
  return options.reduce<(typeof options)[number] | null>((best, candidate) => {
    if (candidate.status !== "valid") return best;
    return !best || candidate.time < best.time ? candidate : best;
  }, null);
}

export function readQualifyingPlan(search: string) {
  const params = new URLSearchParams(search);
  const scenario = qualifyingScenarios.find(item => item.id === params.get("circuit")) ?? qualifyingScenarios[0];
  const raw = params.get("release");
  const release = raw !== null && /^\d{1,3}$/.test(raw) && Number(raw) >= (scenario.opens ?? 0) && Number(raw) <= lastRelease(scenario)
    ? Number(raw) : scenario.opening.release;
  const prep = prepModes.find(mode => mode === params.get("prep")) ?? scenario.opening.prep;
  return { scenario, plan: { release, prep } };
}

export function qualifyingSearch(scenario: QualifyingScenario, plan: ReleasePlan) {
  return "?" + new URLSearchParams({ circuit: scenario.id, release: String(plan.release), prep: plan.prep });
}

export function qualifyingCsv(scenario: QualifyingScenario) {
  return [
    csvRow(["scenario", "warmup", "release_s", "lap_start_s", "lap_s", "status", "position", "traffic_loss_s", "s1_s", "s2_s", "s3_s"]),
    ...prepModes.flatMap(prep => releaseOptions(scenario, prep).map(lap => csvRow([
      scenario.id, prep, lap.plan.release, lap.start, lap.time, lap.status, lap.position ?? "",
      ms(lap.sectors.reduce((total, sector) => total + sector.loss, 0)), ...lap.sectors.map(sector => sector.duration),
    ]))),
  ].join("\r\n");
}
