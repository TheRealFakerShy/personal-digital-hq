import hungary from "../data/race-film/hungary-2019.json";
import singapore from "../data/race-film/singapore-2023.json";
import britain from "../data/race-film/britain-2024.json";
import type { Locale } from "@/lib/site";
import { filmPath } from "./race-film-entry";

export type FilmDriver = { number: number; code: string; name: string; team: string; grid: number; finish: number; completed: number; status: string };
export type FilmTiming = [number, number, number];
export type FilmPit = [number, number, number, number | null];
export type FilmRace = { id: string; year: number; round: number; date: string; name: string; circuit: string; drivers: FilmDriver[]; laps: FilmTiming[][]; pits: FilmPit[] };
type Copy = Record<Locale, string>;
type Chapter = { lap: number; title: Copy; copy: Copy };
const copy = (en: string, zh: string): Copy => ({ en, zh });
const chapter = (lap: number, title: Copy, description: Copy): Chapter => ({ lap, title, copy: description });

export const filmSource = {
  name: "Jolpica-F1 contributors",
  url: "https://github.com/jolpica/jolpica-f1",
  license: "CC BY-NC-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
  retrieved: "2026-11-29",
};

export const filmRaces = {
  "hungary-2019": hungary as FilmRace,
  "singapore-2023": singapore as FilmRace,
  "britain-2024": britain as FilmRace,
};

export type FilmRaceId = keyof typeof filmRaces;
export const filmIds = Object.keys(filmRaces) as FilmRaceId[];
export const filmCases: Record<FilmRaceId, { label: Copy; feature: string; overview: Copy; pair: [number, number]; chapters: Chapter[] }> = {
  "hungary-2019": {
    label: copy("Hungary 2019", "2019 匈牙利"),
    feature: "/formula-1/the-cost-of-a-stop",
    overview: copy(
      "Follow Hamilton and Verstappen from their first stops through the late chase. Lap 48 shows the price of stopping again. The remaining laps show how much of the deficit was recovered.",
      "顺着汉密尔顿和维斯塔潘从第一停看到末段追击。第 48 圈先看二停付出了多少时间，再看后面的圈速怎样把差距追回来。",
    ),
    pair: [44, 33],
    chapters: [
      chapter(25, copy("Verstappen stops first", "维斯塔潘先进站"), copy("The first recorded stop for Verstappen. Compare lap 24 with the stop lap before looking at the next stint.", "这是维斯塔潘的第一停。先对照第 24 圈和进站圈，再看新一段的节奏。")),
      chapter(48, copy("Hamilton stops again", "汉密尔顿二停"), copy("Step from lap 48 to lap 49. The stop is recorded on lap 48, and the larger timed loss appears one crossing later.", "把第 48 圈和第 49 圈接起来看。进站记在第 48 圈，更大的计时损失在下一次过线时才出现。")),
      chapter(67, copy("The late order changes", "末段顺序变化"), copy("Check the lap-end order and Verstappen's second recorded stop. The position line and the elapsed-gap line answer different questions here.", "同时看过线名次和维斯塔潘的第二停。名次线看谁在前，时间差线看距离怎样变化。")),
    ],
  },
  "singapore-2023": {
    label: copy("Singapore 2023", "2023 新加坡"),
    feature: "/formula-1/telemetry",
    overview: copy(
      "Put the leaders' stops beside the late chase. With the same lap selected, try replacing Norris with a Mercedes to see how the second stop changes the picture.",
      "把领跑组的进站和末段追击接起来看。留在同一圈，把诺里斯换成一位梅赛德斯车手，看看第二停怎样改变对照。",
    ),
    pair: [55, 4],
    chapters: [
      chapter(20, copy("A crowded stop lap", "集中进站"), copy("Sainz, Norris and both Mercedes drivers are among those with a recorded stop. Open the pit list to compare the field.", "塞恩斯、诺里斯和两位梅赛德斯车手都在这一圈有进站记录。打开进站列表，可看全场有哪些车进站。")),
      chapter(44, copy("The Mercedes second stops", "梅赛德斯二停"), copy("Switch one selection to Hamilton or Russell and follow the lap times after their second recorded stops.", "把其中一位换成汉密尔顿或拉塞尔，沿着各自二停之后的圈速往下看。")),
      chapter(62, copy("Across the line", "冲线"), copy("Compare the last available shared crossing and check the field table. A driver without a timing on lap 62 has no point on that lap.", "对照双方最后一次有共同记录的过线，再看全场表格。第 62 圈没有计时记录的车手，在这一圈留空。")),
    ],
  },
  "britain-2024": {
    label: copy("Britain 2024", "2024 英国"),
    feature: "/formula-1/weather-lab",
    overview: copy(
      "Use the clustered stops as landmarks. Compare Hamilton's and Norris's nearby laps, then bring in Verstappen to see another route through the end of the race.",
      "用集中进站的圈次当坐标。先比较汉密尔顿和诺里斯的相邻几圈，再换上维斯塔潘，看另一条完赛路线。",
    ),
    pair: [44, 4],
    chapters: [
      chapter(27, copy("The first stop cluster", "第一轮集中进站"), copy("Hamilton and Norris have their first recorded stops on the same lap. Scan the previous lap and the next timed lap.", "汉密尔顿和诺里斯在同一圈完成第一停。把进站前和进站后的计时连起来看。")),
      chapter(38, copy("Hamilton stops on lap 38", "汉密尔顿第 38 圈进站"), copy("Hamilton and Verstappen stop on this lap. Norris is recorded one lap later. Compare the timings across that boundary.", "汉密尔顿和维斯塔潘在这一圈进站，诺里斯晚一圈。把这个分界前后的计时放在一起。")),
      chapter(52, copy("The final timing line", "最终过线"), copy("Read the finish beside the gap history and see which parts of the last stint contributed the most to the change.", "把冲线时的差距放回整段时间差曲线，看最后一段里哪些圈对变化的贡献最大。")),
    ],
  },
};

export const filmMetrics = {
  gap: copy("Elapsed gap", "累计时间差"),
  rank: copy("Lap position", "过线名次"),
  pace: copy("Lap time", "圈速"),
};
export type FilmMetric = keyof typeof filmMetrics;
export type FilmView = { id: FilmRaceId; lap: number; a: number; b: number; metric: FilmMetric };

export function defaultFilmView(id: FilmRaceId = "hungary-2019"): FilmView {
  const study = filmCases[id];
  return { id, lap: study.chapters[1].lap, a: study.pair[0], b: study.pair[1], metric: "gap" };
}

export function encodeFilmView(view: FilmView) {
  return `1.${view.id}.${view.lap}.${view.a}.${view.b}.${view.metric}`;
}

export function parseFilmView(input: string | null): FilmView | null {
  const match = /^1\.([a-z-]+-\d{4})\.(\d{1,3})\.(\d{1,2})\.(\d{1,2})\.(gap|rank|pace)$/.exec(input ?? "");
  if (!match || !Object.hasOwn(filmRaces, match[1])) return null;
  const id = match[1] as FilmRaceId, lap = +match[2], a = +match[3], b = +match[4], metric = match[5] as FilmMetric;
  const data = filmRaces[id];
  if (lap < 1 || lap > data.laps.length || a === b || ![a, b].every(number => data.drivers.some(driver => driver.number === number))) return null;
  return { id, lap, a, b, metric };
}

export function completeDriverSeries(race: FilmRace, number: number) {
  let elapsed: number | null = 0;
  return race.laps.map(lap => {
    const row = lap.find(item => item[0] === number);
    if (!row) { elapsed = null; return null; }
    elapsed = elapsed === null ? null : elapsed + row[2];
    return { rank: row[1], pace: row[2], elapsed };
  });
}

export function filmPair(race: FilmRace, a: number, b: number) {
  const left = completeDriverSeries(race, a);
  const right = completeDriverSeries(race, b);
  return left.map((x, index) => {
    const y = right[index];
    const gap = x?.elapsed != null && y?.elapsed != null ? y.elapsed - x.elapsed : null;
    return { lap: index + 1, a: x, b: y, gap, paceDelta: x && y ? y.pace - x.pace : null };
  });
}

export function filmCsv(race: FilmRace, view: FilmView) {
  const series = filmPair(race, view.a, view.b);
  const link = `https://api.jolpi.ca/ergast/f1/${race.year}/${race.round}/laps/`;
  const provenance = [filmSource.name, link, filmSource.license, filmSource.licenseUrl];
  return [
    "lap,a_number,b_number,a_rank,b_rank,a_lap_ms,b_lap_ms,a_elapsed_ms,b_elapsed_ms,b_minus_a_elapsed_ms,b_minus_a_lap_ms,source,source_url,license,license_url",
    ...series.map(row => [row.lap, view.a, view.b, row.a?.rank, row.b?.rank, row.a?.pace, row.b?.pace, row.a?.elapsed, row.b?.elapsed, row.gap, row.paceDelta, ...provenance].join(",")),
  ].join("\r\n") + "\r\n";
}

export function filmTime(ms: number | null | undefined, signed = false) {
  if (ms == null) return "—";
  if (signed) return (ms > 0 ? "+" : ms < 0 ? "−" : "") + (Math.abs(ms) / 1000).toFixed(3);
  return `${Math.floor(ms / 60000)}:${(ms % 60000 / 1000).toFixed(3).padStart(6, "0")}`;
}

export function filmApi(id: FilmRaceId) { return `/api/race-film/${id}.json`; }
export function filmHref(view: FilmView, locale: Locale, mode: "full" | "embed" = "full") {
  return (locale === "zh" ? "/zh" : "") + filmPath + (mode === "embed" ? "/embed" : "") + "?film=" + encodeFilmView(view) + (mode === "full" ? "#film-console" : "");
}
