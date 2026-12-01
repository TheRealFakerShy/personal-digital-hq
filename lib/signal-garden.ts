import type { Locale } from "@/lib/site";

export const gardenPath = "/life/signal-garden";
export const gardenTitle = { en: "Signal Garden", zh: "信号花园" };
export const gardenDescription = {
  en: "Plant a few cells. Let a whole world unfold. Draw, evolve and compare living patterns, then take a piece of the garden with you.",
  zh: "种下几格，让一片世界自己展开。绘制图案、改变规则、并排看它们生长，再把这一刻带走。",
};
export const gardenWidth = 48;
export const gardenHeight = 32;
export const gardenSize = gardenWidth * gardenHeight;
export const gardenHorizon = 256;
export type GardenRule = { birth: string; survive: string; states: 2 | 3 };
export type GardenSetup = { cells: number[]; rule: GardenRule; wrap: boolean };
export type GardenFrame = { cells: number[]; alive: number; cooling: number; changed: number };
type Copy = Record<Locale, string>;
const copy = (en: string, zh: string): Copy => ({ en, zh });
export const gardenRules = [
  { id: "life", title: copy("Conway’s Life", "康威生命游戏"), birth: "3", survive: "23", states: 2 as const },
  { id: "highlife", title: copy("HighLife", "HighLife · 六邻居也能新生"), birth: "36", survive: "23", states: 2 as const },
  { id: "seeds", title: copy("Seeds", "Seeds · 只生长一代"), birth: "2", survive: "", states: 2 as const },
  { id: "brain", title: copy("Brian’s Brain", "Brian’s Brain · 三态脉冲"), birth: "2", survive: "", states: 3 as const },
];
export function ruleCode(rule: GardenRule) {
  return `B${rule.birth}/S${rule.survive}${rule.states === 3 ? "/C3" : ""}`;
}
export function parseGardenRule(input: string): GardenRule | null {
  const match = /^B([0-8]*)\/S([0-8]*)(\/C3)?$/.exec(input.trim().toUpperCase());
  if (!match || [match[1], match[2]].some(value => new Set(value).size !== value.length)) return null;
  return { birth: [...match[1]].sort().join(""), survive: [...match[2]].sort().join(""), states: match[3] ? 3 : 2 };
}
export function emptyGarden() { return Array<number>(gardenSize).fill(0); }
function stamp(cells: number[], rows: string[], x: number, y: number) {
  rows.forEach((row, dy) => [...row].forEach((value, dx) => {
    if (x + dx >= 0 && x + dx < gardenWidth && y + dy >= 0 && y + dy < gardenHeight && value !== ".") cells[(y + dy) * gardenWidth + x + dx] = value === "2" ? 2 : 1;
  }));
}
export const gardenStamps = [
  { id: "dot", title: copy("Single cell", "单格"), rows: ["1"] },
  { id: "glider", title: copy("Glider", "滑翔机"), rows: [".1.", "..1", "111"] },
  { id: "blinker", title: copy("Blinker", "闪烁器"), rows: ["111"] },
  { id: "r", title: copy("R-pentomino", "R 五格图案"), rows: [".11", "11.", ".1."] },
  { id: "cross", title: copy("Cross", "十字"), rows: [".1.", "111", ".1."] },
];
export function paintGarden(cells: number[], x: number, y: number, rows: string[], erase = false) {
  const next = [...cells];
  const left = x - Math.floor(rows[0].length / 2), top = y - Math.floor(rows.length / 2);
  if (erase) { if (x >= 0 && x < gardenWidth && y >= 0 && y < gardenHeight) next[y * gardenWidth + x] = 0; }
  else stamp(next, rows, left, top);
  return next;
}
function compose(parts: [number, number, string[]][]) {
  const cells = emptyGarden();
  parts.forEach(([x, y, rows]) => stamp(cells, rows, x, y));
  return cells;
}
const pulsar = ["..111...111..", ".............", "1....1.1....1", "1....1.1....1", "1....1.1....1", "..111...111..", ".............", "..111...111..", "1....1.1....1", "1....1.1....1", "1....1.1....1", ".............", "..111...111.."];
export const gardenSpecimens = [
  { id: "crossing", title: copy("A quiet crossing", "安静的交会"), rule: "life", wrap: true,
    brief: copy("Four gliders approach the centre from different corners. Follow one for four generations, then watch the meeting.", "四架滑翔机从不同角落向中央移动。先跟着一架走四代，再看看相遇时发生什么。"),
    question: copy("Add one cell near a flight path. How far does the change travel?", "在航线附近添一格，这个改动会传到多远？"),
    cells: compose([[5, 4, [".1.", "..1", "111"]], [39, 4, [".1.", "1..", "111"]], [5, 24, ["111", "..1", ".1."]], [39, 24, ["111", "1..", ".1."]]]) },
  { id: "pulse", title: copy("A room that breathes", "会呼吸的房间"), rule: "life", wrap: false,
    brief: copy("A classic pulsar occupies the centre. Its three phases make a repeating rhythm that can be counted.", "一枚经典脉冲星摆在中央。它的三个相位组成一段可以数出来的节奏。"),
    question: copy("Can you disturb one side without breaking the rhythm on the other?", "只改一侧，另一侧的节奏还能保留下来吗？"), cells: compose([[17, 9, pulsar]]) },
  { id: "six", title: copy("The sixth neighbour", "第六位邻居"), rule: "highlife", wrap: true,
    brief: copy("One compact seed under HighLife. A birth with six neighbours is allowed here; compare it with Life from the same starting frame.", "一组紧凑的种子，采用 HighLife 规则。这里允许在六个邻居围绕时新生；固定为 A 后，用同一图案比较生命游戏。"),
    question: copy("At which generation do the two rules first disagree?", "两套规则从第几代开始不同？"), cells: compose([[22, 14, ["..111", ".1..1", "1...1", "1..1.", "111.."]]]) },
  { id: "wake", title: copy("After the signal", "信号经过之后"), rule: "brain", wrap: true,
    brief: copy("Active cells flash, cool for one generation, then rest. Only active neighbours can trigger a new cell.", "活跃格发亮后，先冷却一代，再回到空白。只有活跃邻居能触发下一次亮起。"),
    question: copy("Switch to Seeds. What changes when the cooling phase disappears?", "换成 Seeds 规则，去掉冷却期之后会怎样？"), cells: compose([[14, 10, ["11....11", "........", "...11...", "...22..."]], [29, 21, [".11", "11."]]]) },
  { id: "scatter", title: copy("A brief constellation", "短暂的星群"), rule: "seeds", wrap: false,
    brief: copy("Several small groups light up the field. Each active cell lasts one generation, so persistence belongs to the pattern rather than the individual.", "几组小图案点亮画布。每个活跃格只能停留一代，持续存在的是图案的传递。"),
    question: copy("Move the same seed near an edge and compare connected edges with a closed border.", "把同样的种子放到边缘，比较首尾相连与固定边界。"), cells: compose([[10, 8, ["11", "11"]], [24, 14, ["1.1", ".1.", "1.1"]], [35, 23, ["11", "..1"]]]) },
  { id: "letter", title: copy("A letter to the garden", "写给花园的一封信"), rule: "life", wrap: true,
    brief: copy("LJL becomes a starting arrangement. Step forward slowly to see which strokes survive and which become something else.", "把 LJL 写成初始图案。慢慢向前，看看哪些笔画留下来，哪些变成了别的样子。"),
    question: copy("Pause on a frame you like, branch from it and plant a glider beside the letters.", "停在喜欢的一代，从这里分支，在字母旁种下一架滑翔机。"), cells: compose([[11, 12, ["1......11111..1....", "1.........1...1....", "1.........1...1....", "1.........1...1....", "1......1..1...1....", "11111...11....11111"]]]) },
];
export function specimenSetup(index = 0): GardenSetup {
  const specimen = gardenSpecimens[index] ?? gardenSpecimens[0];
  const rule = gardenRules.find(item => item.id === specimen.rule)!;
  return { cells: [...specimen.cells], rule: { birth: rule.birth, survive: rule.survive, states: rule.states }, wrap: specimen.wrap };
}
export function nextGarden(cells: number[], rule: GardenRule, wrap: boolean): number[] {
  const next = emptyGarden();
  for (let y = 0; y < gardenHeight; y++) for (let x = 0; x < gardenWidth; x++) {
    let neighbours = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      let nx = x + dx, ny = y + dy;
      if (wrap) { nx = (nx + gardenWidth) % gardenWidth; ny = (ny + gardenHeight) % gardenHeight; }
      if (nx >= 0 && nx < gardenWidth && ny >= 0 && ny < gardenHeight && cells[ny * gardenWidth + nx] === 1) neighbours++;
    }
    const index = y * gardenWidth + x, value = cells[index];
    next[index] = value === 2 ? 0 : value === 1 ? rule.survive.includes(String(neighbours)) ? 1 : rule.states === 3 ? 2 : 0 : rule.birth.includes(String(neighbours)) ? 1 : 0;
  }
  return next;
}
export function evolveGarden(setup: GardenSetup, horizon = gardenHorizon): GardenFrame[] {
  let cells = [...setup.cells];
  const result: GardenFrame[] = [];
  const steps = Math.max(0, Math.min(gardenHorizon, Math.floor(horizon)));
  for (let generation = 0; generation <= steps; generation++) {
    const previous = result[generation - 1]?.cells;
    result.push({ cells, alive: cells.filter(value => value === 1).length, cooling: cells.filter(value => value === 2).length, changed: previous ? cells.reduce((n, value, i) => n + Number(value !== previous[i]), 0) : 0 });
    if (generation < steps) cells = nextGarden(cells, setup.rule, setup.wrap);
  }
  return result;
}
export function gardenDifference(a: number[], b: number[]) { return a.reduce((sum, value, index) => sum + Number(value !== b[index]), 0); }

// Four ternary cells per byte, written as two hexadecimal characters. No browser-only codec.
export function encodeGarden(setup: GardenSetup): string {
  let packed = "";
  for (let i = 0; i < gardenSize; i += 4) packed += (setup.cells[i] + setup.cells[i + 1] * 3 + setup.cells[i + 2] * 9 + setup.cells[i + 3] * 27).toString(16).padStart(2, "0");
  return `1.${setup.rule.birth || "x"}.${setup.rule.survive || "x"}.${setup.rule.states}.${Number(setup.wrap)}.${packed}`;
}
export function decodeGarden(value: string | null): GardenSetup | null {
  if (!value || value.length > 820) return null;
  const match = /^1\.([0-8]+|x)\.([0-8]+|x)\.([23])\.([01])\.([0-9a-f]+)$/.exec(value);
  if (!match || match[5].length !== gardenSize / 2) return null;
  const rule = parseGardenRule(`B${match[1] === "x" ? "" : match[1]}/S${match[2] === "x" ? "" : match[2]}${match[3] === "3" ? "/C3" : ""}`);
  if (!rule) return null;
  const cells: number[] = [];
  for (let i = 0; i < match[5].length; i += 2) {
    let chunk = parseInt(match[5].slice(i, i + 2), 16);
    if (chunk > 80) return null;
    for (let j = 0; j < 4; j++) { cells.push(chunk % 3); chunk = Math.floor(chunk / 3); }
  }
  if (rule.states === 2 && cells.includes(2)) return null;
  return { cells, rule, wrap: match[4] === "1" };
}
export function gardenCSV(frames: GardenFrame[], comparison?: GardenFrame[]) {
  return ["generation,active,cooling,changed" + (comparison ? ",a_active,a_cooling,different_cells" : ""), ...frames.map((frame, i) => [i, frame.alive, frame.cooling, frame.changed, ...(comparison ? [comparison[i].alive, comparison[i].cooling, gardenDifference(frame.cells, comparison[i].cells)] : [])].join(","))].join("\r\n") + "\r\n";
}
export const gardenPalettes = [
  { id: "aurora", title: copy("Aurora", "极光"), active: "#8fffe0", cooling: "#fead72", trail: "#24594e", background: "#071b1b" },
  { id: "iris", title: copy("Iris", "鸢尾"), active: "#d6b5ff", cooling: "#9ae8ff", trail: "#45365f", background: "#151226" },
  { id: "ember", title: copy("Ember", "余烬"), active: "#ffce85", cooling: "#ff94b5", trail: "#694135", background: "#251810" },
];
export type GardenPalette = (typeof gardenPalettes)[number];
export function gardenSVG(cells: number[], rule: GardenRule, generation: number, palette: GardenPalette) {
  const code = ruleCode(rule);
  const shapes = cells.flatMap((value, index) => value ? [`<rect x="${40 + (index % gardenWidth) * 16}" y="${80 + Math.floor(index / gardenWidth) * 16}" width="13" height="13" rx="3" fill="${value === 1 ? palette.active : palette.cooling}"/>`] : []).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="848" height="680" viewBox="0 0 848 680" role="img" aria-labelledby="title desc"><title id="title">Signal Garden · generation ${generation}</title><desc id="desc">${code}, ${cells.filter(v => v === 1).length} active cells, ${cells.filter(v => v === 2).length} cooling cells. A finite 48 by 32 cellular automaton.</desc><rect width="848" height="680" fill="${palette.background}"/><g font-family="system-ui,sans-serif" fill="${palette.active}"><text x="40" y="43" font-size="22">SIGNAL GARDEN</text><text x="40" y="630" font-size="16">${code} · GENERATION ${generation}</text><text x="40" y="657" font-size="14">LJL / ronaldoli.com</text></g>${shapes}</svg>`;
}
export function gardenRLE(cells: number[], rule: GardenRule) {
  const rows: string[] = [];
  for (let y = 0; y < gardenHeight; y++) {
    const values = cells.slice(y * gardenWidth, (y + 1) * gardenWidth);
    while (values.at(-1) === 0) values.pop();
    let row = "";
    for (let i = 0; i < values.length;) {
      let j = i + 1;
      while (j < values.length && values[j] === values[i]) j++;
      row += (j - i > 1 ? j - i : "") + (values[i] === 0 ? "b" : values[i] === 1 ? "o" : "B");
      i = j;
    }
    rows.push(row);
  }
  while (rows.at(-1) === "") rows.pop();
  const notation = rule.states === 3 ? `${rule.survive}/${rule.birth}/3` : ruleCode(rule);
  return `#N Signal Garden\n#C Finite 48x32 field; edge wrapping is set separately in the garden.\nx = ${gardenWidth}, y = ${gardenHeight}, rule = ${notation}\n${rows.join("$")}!\n`;
}
export function parseGardenRLE(input: string): { cells: number[]; rule: GardenRule } | null {
  if (input.length > 12000) return null;
  const lines = input.trim().split(/\r?\n/).map(line => line.trim()).filter(line => line && !line.startsWith("#"));
  const header = /^x\s*=\s*(\d+)\s*,\s*y\s*=\s*(\d+)(?:\s*,\s*rule\s*=\s*(.+))?$/i.exec(lines.shift() ?? "");
  if (!header) return null;
  const w = Number(header[1]), h = Number(header[2]);
  if (w < 1 || w > gardenWidth || h < 1 || h > gardenHeight) return null;
  const notation = (header[3] ?? "B3/S23").trim();
  const generations = /^([0-8]*)\/([0-8]*)\/3$/.exec(notation);
  const rule = parseGardenRule(generations ? `B${generations[2]}/S${generations[1]}/C3` : notation);
  if (!rule) return null;
  const data = lines.join("");
  const tokens = data.match(/(?:[1-9]\d*)?[boAB.$]|!/g);
  if (!tokens || tokens.join("") !== data || tokens.at(-1) !== "!" || tokens.slice(0, -1).includes("!")) return null;
  const cells = emptyGarden(), left = Math.floor((gardenWidth - w) / 2), top = Math.floor((gardenHeight - h) / 2);
  let x = 0, y = 0;
  for (const token of tokens.slice(0, -1)) {
    const symbol = token.at(-1)!, count = token.length === 1 ? 1 : Number(token.slice(0, -1));
    if (!Number.isSafeInteger(count) || count > gardenSize) return null;
    if (symbol === "$") { y += count; x = 0; if (y >= h) return null; continue; }
    if (x + count > w || y >= h || (symbol === "B" && rule.states !== 3)) return null;
    for (let i = 0; i < count; i++) cells[(top + y) * gardenWidth + left + x++] = symbol === "o" || symbol === "A" ? 1 : symbol === "B" ? 2 : 0;
  }
  return { cells, rule };
}
