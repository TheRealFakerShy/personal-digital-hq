import type { Locale } from "@/lib/site";

type Copy = Record<Locale, string>;
const copy = (en: string, zh: string): Copy => ({ en, zh });
export const echoPath = "/gaming/echo-atlas";
export const echoTitle = copy("Echo Atlas", "回声航图");
export const echoDescription = copy(
  "Chart an unseen sea. Recover three signals, plot a safe passage and bring the whole voyage home.",
  "测绘一片未知海域，找回三枚信标，规划安全航线，把这一程完整带回。",
);
export const echoWidth = 19, echoHeight = 13, echoSize = echoWidth * echoHeight;
export const echoLogLimit = 1000;
export const echoDirections = [
  { dx: 0, dy: -1, token: "N", label: copy("North", "向北") },
  { dx: 1, dy: 0, token: "E", label: copy("East", "向东") },
  { dx: 0, dy: 1, token: "S", label: copy("South", "向南") },
  { dx: -1, dy: 0, token: "W", label: copy("West", "向西") },
] as const;
export type EchoAction = "N" | "E" | "S" | "W" | "P" | "R";
export type EchoChart = {
  seed: string; channels: boolean[]; start: number; exit: number; beacons: number[];
  reference: number[]; fuel: number;
};
export type EchoState = {
  position: number; seen: boolean[]; found: number; fuel: number; charges: number;
  moves: number; pulses: number; rescues: number; won: boolean;
};
export type EchoVoyage = { seed: string; actions: string };
export const echoExpeditions = [
  { id: "first", seed: "first-light", title: copy("First light", "晨光初航"), brief: copy("A few connected channels and three signals. Learn what a single sonar pulse can reveal before leaving the dock.", "几条相连的水道，三枚等待找回的信标。离开码头前，先看看一次声呐能照亮多大范围。"), question: copy("When does a scan save more supplies than taking a detour?", "什么时候，先扫描比直接绕路更省补给？") },
  { id: "bend", seed: "the-long-bend", title: copy("Around the headland", "绕过岬角"), brief: copy("The coast bends back on itself. A signal that looks close may need a longer approach through the channels.", "海岸向内折回。看起来近在眼前的信标，可能要沿水道绕一段路才能靠近。"), question: copy("Can your plotted route avoid revisiting the same junction?", "能否让规划的航线少经过一次同样的岔口？") },
  { id: "islets", seed: "small-islands", title: copy("Between the islets", "群岛之间"), brief: copy("Several openings connect the central waterways. Survey a junction before choosing which shore to follow.", "中央水道之间留着几处通口。到达岔路时，先测绘周围，再决定沿哪一岸前进。"), question: copy("Which opening changes your return journey most?", "哪一处通口，对返航最有帮助？") },
  { id: "quiet", seed: "quiet-channel", title: copy("The quiet channel", "静水航道"), brief: copy("Three signals wait on different branches. Keep an eye on the exit while collecting the final one.", "三枚信标分散在不同支路。寻找最后一枚时，也记得看看终点在哪一侧。"), question: copy("Which signal would you leave until last on a fully surveyed chart?", "如果海图已经全部测绘，你会把哪枚信标留到最后？") },
  { id: "twins", seed: "twin-coves", title: copy("Two coves", "双湾之间"), brief: copy("A narrow connection joins two parts of the sea. It is worth recording where the route changes sides.", "两片海域靠窄水道连接。记下从哪一处换到另一侧，返航时会更清楚。"), question: copy("How much of the chart can you leave unexplored and still finish?", "不必看清整张海图，也能完成任务吗？") },
  { id: "archive", seed: "night-archive-19", title: copy("The night archive", "夜航档案"), brief: copy("Bring the three recovered signals to the far dock. The finished voyage becomes a chart you can replay, compare and keep.", "把三枚信标带到远端码头。这次完整航程，会成为可以回放、对照和保存的一张海图。"), question: copy("After the return, where would you spend your first scan on a second attempt?", "返航之后再回看，下一次的第一轮声呐该用在哪里？") },
];

export function echoHash(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) { hash ^= value.charCodeAt(i); hash = Math.imul(hash, 16777619); }
  return hash >>> 0;
}
function randomSource(seed: string) {
  let value = echoHash(seed) || 1;
  return () => { value ^= value << 13; value ^= value >>> 17; value ^= value << 5; return (value >>> 0) / 4294967296; };
}
export function echoAdjacent(position: number, direction: number): number | null {
  const offset = echoDirections[direction];
  if (!offset) return null;
  const x = position % echoWidth + offset.dx, y = Math.floor(position / echoWidth) + offset.dy;
  return x >= 0 && x < echoWidth && y >= 0 && y < echoHeight ? y * echoWidth + x : null;
}
export function echoRoute(chart: Pick<EchoChart, "channels">, start: number, end: number, seen?: boolean[]): number[] | null {
  if (!chart.channels[start] || !chart.channels[end] || (seen && (!seen[start] || !seen[end]))) return null;
  const parent = Array<number>(echoSize).fill(-1), queue = [start]; parent[start] = start;
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i]; if (node === end) break;
    for (let d = 0; d < 4; d++) {
      const next = echoAdjacent(node, d);
      if (next !== null && chart.channels[next] && parent[next] < 0 && (!seen || seen[next])) { parent[next] = node; queue.push(next); }
    }
  }
  if (parent[end] < 0) return null;
  const route = [end];
  while (route.at(-1) !== start) route.push(parent[route.at(-1)!]);
  return route.reverse();
}
export function optimalEchoTour(chart: Pick<EchoChart, "channels" | "start" | "exit" | "beacons">): number[] {
  let best: number[] | null = null;
  function visit(position: number, remaining: number[], path: number[]) {
    if (!remaining.length) {
      const last = echoRoute(chart, position, chart.exit);
      if (last) { const candidate = [...path, ...last.slice(1)]; if (!best || candidate.length < best.length) best = candidate; }
      return;
    }
    for (const target of remaining) {
      const next = echoRoute(chart, position, target);
      if (next) visit(target, remaining.filter(value => value !== target), [...path, ...next.slice(1)]);
    }
  }
  visit(chart.start, chart.beacons, [chart.start]);
  return best ?? [];
}
export function generateEchoChart(seed: string): EchoChart {
  const random = randomSource(seed), channels = Array<boolean>(echoSize).fill(false);
  const start = echoWidth + 1, exit = (echoHeight - 2) * echoWidth + echoWidth - 2;
  channels[start] = true;
  const stack = [start];
  while (stack.length) {
    const current = stack.at(-1)!, x = current % echoWidth, y = Math.floor(current / echoWidth);
    const options = echoDirections.map(d => ({ x: x + d.dx * 2, y: y + d.dy * 2 })).filter(p => p.x > 0 && p.x < echoWidth - 1 && p.y > 0 && p.y < echoHeight - 1 && !channels[p.y * echoWidth + p.x]);
    if (!options.length) { stack.pop(); continue; }
    const next = options[Math.floor(random() * options.length)], index = next.y * echoWidth + next.x;
    channels[(y + next.y) / 2 * echoWidth + (x + next.x) / 2] = true;
    channels[index] = true; stack.push(index);
  }
  // Add a bounded number of openings, keeping every chart connected and its border closed.
  for (let attempt = 0; attempt < 24; attempt++) {
    const x = 1 + Math.floor(random() * (echoWidth - 2)), y = 1 + Math.floor(random() * (echoHeight - 2));
    if ((x % 2) === (y % 2)) continue;
    const index = y * echoWidth + x;
    if ((channels[index - 1] && channels[index + 1]) || (channels[index - echoWidth] && channels[index + echoWidth])) channels[index] = true;
  }
  const beacons: number[] = [];
  const candidates = channels.flatMap((open, i) => open && i !== start && i !== exit ? [i] : []);
  for (let i = 0; i < 3; i++) {
    let best = -1, value = -1;
    for (const candidate of candidates) {
      if (beacons.includes(candidate)) continue;
      const separation = Math.min(...[start, exit, ...beacons].map(point => echoRoute({ channels }, point, candidate)!.length - 1));
      if (separation > value) { value = separation; best = candidate; }
    }
    beacons.push(best);
  }
  const chart: EchoChart = { seed, channels, start, exit, beacons, reference: [], fuel: 0 };
  chart.reference = optimalEchoTour(chart);
  chart.fuel = chart.reference.length - 1 + 36;
  return chart;
}
function revealEcho(seen: boolean[], position: number, radius: number): boolean[] {
  const result = [...seen], x = position % echoWidth, y = Math.floor(position / echoWidth);
  for (let row = 0; row < echoHeight; row++) for (let col = 0; col < echoWidth; col++) if (Math.abs(col - x) + Math.abs(row - y) <= radius) result[row * echoWidth + col] = true;
  return result;
}
export function initialEchoState(chart: EchoChart): EchoState {
  return { position: chart.start, seen: revealEcho(Array<boolean>(echoSize).fill(false), chart.start, 1), found: 0, fuel: chart.fuel, charges: 6, moves: 0, pulses: 0, rescues: 0, won: false };
}
export function echoStep(chart: EchoChart, state: EchoState, action: EchoAction): { state: EchoState; accepted: boolean; reason: "won" | "reef" | "fuel" | "sonar" | "ok" } {
  if (state.won) return { state, accepted: false, reason: "won" };
  if (action === "R") return { state: { ...state, position: chart.start, fuel: chart.fuel, charges: 6, rescues: state.rescues + 1 }, accepted: true, reason: "ok" };
  if (action === "P") {
    if (!state.charges) return { state, accepted: false, reason: "sonar" };
    if (state.fuel < 2) return { state, accepted: false, reason: "fuel" };
    return { state: { ...state, seen: revealEcho(state.seen, state.position, 4), fuel: state.fuel - 2, charges: state.charges - 1, pulses: state.pulses + 1 }, accepted: true, reason: "ok" };
  }
  const direction = echoDirections.findIndex(d => d.token === action), next = echoAdjacent(state.position, direction);
  if (next === null || !chart.channels[next]) return { state, accepted: false, reason: "reef" };
  if (!state.fuel) return { state, accepted: false, reason: "fuel" };
  const target = chart.beacons.indexOf(next), found = target < 0 ? state.found : state.found | (1 << target);
  const after: EchoState = { ...state, position: next, seen: revealEcho(state.seen, next, 1), fuel: state.fuel - 1, found, moves: state.moves + 1, won: next === chart.exit && found === 7 };
  return { state: after, accepted: true, reason: "ok" };
}
export function echoReplay(chart: EchoChart, actions: string): EchoState[] | null {
  if (actions.length > echoLogLimit || !/^[NESWPR]*$/.test(actions)) return null;
  const frames = [initialEchoState(chart)];
  for (const token of actions) {
    const next = echoStep(chart, frames.at(-1)!, token as EchoAction);
    if (!next.accepted) return null;
    frames.push(next.state);
  }
  return frames;
}
export function echoScore(chart: EchoChart, state: EchoState): number {
  return Math.max(0, 1000 - 4 * Math.max(0, state.moves - (chart.reference.length - 1)) - 12 * state.pulses - 100 * state.rescues);
}
export function encodeEcho(voyage: EchoVoyage) { return `1.${voyage.seed}.${voyage.actions || "x"}`; }
export function decodeEcho(value: string | null): EchoVoyage | null {
  if (!value || value.length > echoLogLimit + 50) return null;
  const match = /^1\.([a-z0-9-]{1,32})\.([NESWPR]+|x)$/.exec(value);
  return match && match[2].length <= echoLogLimit ? { seed: match[1], actions: match[2] === "x" ? "" : match[2] } : null;
}
export function echoDailySeed(date = new Date()) { return "day-" + date.toISOString().slice(0, 10); }
export function echoRouteActions(path: number[]): EchoAction[] {
  return path.slice(1).map((point, i) => echoDirections.find(d => path[i] + d.dx + d.dy * echoWidth === point)!.token);
}
export function echoCSV(frames: EchoState[], actions: string) {
  return ["step,action,column,row,supplies,sonar_charges,recovered,charted,moves,pulses,rescues,complete", ...frames.map((state, i) => [i, i ? actions[i - 1] : "START", state.position % echoWidth + 1, Math.floor(state.position / echoWidth) + 1, state.fuel, state.charges, state.found.toString(2).split("1").length - 1, state.seen.filter(Boolean).length, state.moves, state.pulses, state.rescues, state.won].join(","))].join("\r\n") + "\r\n";
}
export function echoSVG(chart: EchoChart, state: EchoState, route: number[] = []) {
  const tiles = chart.channels.map((open, i) => {
    const x = 40 + i % echoWidth * 32, y = 105 + Math.floor(i / echoWidth) * 32;
    const known = state.seen[i] || state.won;
    let result = `<rect x="${x}" y="${y}" width="29" height="29" rx="6" fill="${!known ? "#102734" : open ? "#276579" : "#8a7960"}"/>`;
    if (!known) return result;
    const beacon = chart.beacons.indexOf(i);
    if (beacon >= 0) result += `<circle cx="${x + 14}" cy="${y + 14}" r="8" fill="${state.found & (1 << beacon) ? "#c4f3d0" : "#ffca7e"}"/>`;
    if (i === chart.start || i === chart.exit) result += `<text x="${x + 14}" y="${y + 20}" fill="#f9f0dc" text-anchor="middle" font-size="16">${i === chart.start ? "H" : "X"}</text>`;
    return result;
  }).join("");
  const trace = route.map((point, i) => {
    if (!state.seen[point] && !state.won) return "";
    const previous = route[i - 1];
    const continuous = i > 0 && (state.seen[previous] || state.won) && Math.abs(point % echoWidth - previous % echoWidth) + Math.abs(Math.floor(point / echoWidth) - Math.floor(previous / echoWidth)) <= 1;
    return `${continuous ? "L" : "M"}${54 + point % echoWidth * 32},${119 + Math.floor(point / echoWidth) * 32}`;
  }).join(" ");
  const x = 54 + state.position % echoWidth * 32, y = 119 + Math.floor(state.position / echoWidth) * 32;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="688" height="620" viewBox="0 0 688 620" role="img" aria-labelledby="title"><title id="title">Echo Atlas · ${chart.seed}</title><rect width="688" height="620" fill="#081b29"/><g font-family="system-ui,sans-serif" fill="#f9f0dc"><text x="40" y="50" font-size="27">ECHO ATLAS</text><text x="40" y="79" font-size="15">${chart.seed} · ${state.moves} moves · ${state.pulses} scans</text>${tiles}<path d="${trace}" fill="none" stroke="#f7dab0" stroke-width="3" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="10" fill="#edf9f7" stroke="#103a4d" stroke-width="3"/><text x="40" y="566" font-size="17">LJL / ronaldoli.com</text><text x="40" y="593" font-size="14">${state.won ? "VOYAGE COMPLETE" : "SURVEY IN PROGRESS"} · ${state.fuel} supplies remaining</text></g></svg>`;
}
