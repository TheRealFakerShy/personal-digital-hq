import demo from "@/data/apex-demo.json";
import type { ApexReplay } from "@/lib/apex-replay";
import { circuitPreset, circuitReference, inspectCircuit } from "@/lib/circuit-workshop";
import { defaultWindowExperiment, windowComparisonCsv } from "@/lib/fishing-window-lab";
import { queueCsv, queueExperiment, queuePresets } from "@/lib/queue-studio";
import { defaultStint, stintCsv } from "@/lib/stint-studio";
import type { Locale } from "@/lib/site";
import { readDataTable, type DataSettings, type DataTable } from "./data-studio";
import { circuitReferenceCsv } from "./data-studio-transfer";

export type DataExample = {
  id: string;
  name: string;
  source: string;
  table: DataTable;
  settings: DataSettings;
};

function tableFrom(csv: string) {
  const result = readDataTable(csv);
  if (!result.table) throw Error("Invalid data studio example");
  return result.table;
}

const queue = tableFrom(queueCsv(queueExperiment(queuePresets[1].setup)));
const stint = tableFrom(stintCsv(defaultStint));
const replay = demo as unknown as ApexReplay;
const replaySpeed: DataTable = {
  headers: ["time_s", ...replay.ending.cars.slice(0, 2).map(car => car.name + "_kmh")],
  rows: replay.frames.filter(frame => frame.t >= 0 && frame.t <= replay.ending.cars[0].lapTimes[0])
    .map(frame => [frame.t.toFixed(3), ...frame.cars.slice(0, 2).map(car => (car[1] * 3.6).toFixed(2))]),
};
const reference = circuitReference(inspectCircuit(circuitPreset(0, "en").points).geometry);
const circuit = tableFrom(circuitReferenceCsv(reference));
const fishing = tableFrom(windowComparisonCsv(defaultWindowExperiment));

export function dataStudioExamples(locale: Locale): DataExample[] {
  const zh = locale === "zh";
  return [
    {
      id: "queues", name: zh ? "咖啡柜台的等待" : "Coffee counter waits", source: "/work/queue-studio", table: queue,
      settings: { kind: "line", x: 1, y: 6, compare: 10, bins: 12, filter: null },
    },
    {
      id: "stints", name: zh ? "两次进站的时间差" : "Two pit strategies", source: "/formula-1/stint-studio", table: stint,
      settings: { kind: "line", x: 0, y: 15, compare: -1, bins: 12, filter: null },
    },
    {
      id: "replay", name: zh ? "两辆赛车的首圈" : "Two cars on lap one", source: "/formula-1/race-vault", table: replaySpeed,
      settings: { kind: "line", x: 0, y: 1, compare: 2, bins: 12, filter: null },
    },
    {
      id: "circuit", name: zh ? "港湾环线的参考圈" : "Harbour Loop reference lap", source: "/formula-1/circuit-workshop", table: circuit,
      settings: { kind: "scatter", x: 0, y: 1, compare: -1, bins: 12, filter: null },
    },
    {
      id: "fishing", name: zh ? "鱼皇窗口累计成功率" : "Fishing window cumulative success",
      source: "/gaming/fishing-window-lab", table: fishing,
      settings: { kind: "line", x: 0, y: 1, compare: 2, bins: 12, filter: null },
    },
  ];
}
