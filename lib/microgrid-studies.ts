type Text = { en: string; zh: string };

export type GridInterval = {
  demand: number;
  solar: number;
  importCap: number;
  priceCents: number;
  carbonGrams: number;
};

export type GridStudy = {
  id: string;
  title: Text;
  challenge: Text;
  intervals: readonly GridInterval[];
};

export const gridPath = "/work/microgrid";
export const gridApi = "/api/microgrid.json";
export const intervalHours = 2;
export const battery = { chargeInput: 10, stored: 9, dischargeOutput: 8, maxCharge: 20, maxDischarge: 16, initial: 18 };
export const balancedCarbonCentsPerKg = 30;
export const capacities = [18, 36, 54, 72] as const;
export const solarScales = [50, 75, 100, 125, 150] as const;
export const defaultSetup = { capacity: 36, solarScale: 100 } as const;

const price = [13, 13, 14, 23, 22, 19, 18, 25, 39, 48, 33, 16];
const carbon = [690, 680, 650, 460, 330, 190, 165, 230, 440, 560, 540, 595];
const clearSolar = [0, 0, 0, 6, 23, 47, 47, 44, 14, 0, 0, 0];
const school = [10, 9, 10, 21, 27, 30, 28, 27, 21, 17, 14, 11];
const library = [13, 11, 11, 14, 24, 27, 30, 36, 44, 40, 30, 17];

function day(demand: number[], solar: number[], options?: { caps?: number[]; prices?: number[]; emissions?: number[] }) {
  return demand.map((value, index) => ({
    demand: value,
    solar: solar[index],
    importCap: options?.caps?.[index] ?? 62,
    priceCents: (options?.prices ?? price)[index],
    carbonGrams: (options?.emissions ?? carbon)[index],
  }));
}

export const gridStudies: readonly GridStudy[] = [
  {
    id: "school-solar",
    title: { en: "Sun over the school", zh: "校园屋顶的正午" },
    challenge: { en: "Save the midday solar surplus for the evening. Check whether a larger battery captures more of that surplus.", zh: "把中午多发的电留到傍晚。增加储能容量，看看能多存下多少原本用不掉的光伏电。" },
    intervals: day(school, clearSolar),
  },
  {
    id: "library-peak",
    title: { en: "The library after dark", zh: "入夜后的图书馆" },
    challenge: { en: "The library fills up just as electricity becomes expensive. Run the cheapest plan and check which interval uses the most battery energy.", zh: "图书馆晚上坐满了，电价也到了高点。运行最低电费方案，找出储能放电最多的时段。" },
    intervals: day(library, [0, 0, 0, 3, 9, 17, 22, 14, 5, 0, 0, 0], { prices: [10, 10, 12, 17, 25, 26, 29, 34, 47, 61, 55, 24] }),
  },
  {
    id: "carbon-crossing",
    title: { en: "Cheap power, carbon-heavy night", zh: "夜电便宜，碳排怎么选" },
    challenge: { en: "Power costs less at night, while daytime imports have lower emissions. Compare the cheapest and lowest-carbon charging hours.", zh: "夜间电价低，白天外购电的碳排却更少。对比最低电费和最低碳排方案分别在几点充电。" },
    intervals: day(school, [0, 0, 0, 2, 7, 11, 12, 9, 3, 0, 0, 0], { prices: [7, 7, 8, 18, 27, 34, 36, 34, 42, 51, 39, 16] }),
  },
  {
    id: "storm-outage",
    title: { en: "The storm takes the grid offline", zh: "暴雨断电的四小时" },
    challenge: { en: "The grid goes offline between 16:00 and 20:00. The battery needs enough charge before 16:00. Try keeping part of it in reserve for the outage.", zh: "16:00 到 20:00 外部电网停供。试着提前充电，把电留给停供时段，再看还有多少用电缺口。" },
    intervals: day([8, 8, 9, 17, 18, 21, 20, 18, 15, 13, 11, 10], [0, 0, 0, 4, 18, 27, 33, 19, 3, 0, 0, 0], { caps: [44, 44, 44, 44, 44, 44, 44, 44, 0, 0, 44, 44] }),
  },
  {
    id: "feeder-limit",
    title: { en: "The substation bottleneck", zh: "变电站容量卡住了" },
    challenge: { en: "From 16:00 to 22:00 the feeder can deliver at most 28 kWh per interval. See where the battery helps and which deficits survive a larger battery.", zh: "16:00 到 22:00，每段最多只能从电网取 28 度电。加大电池，看看哪些缺口能补齐，哪些仍受放电功率限制。" },
    intervals: day([13, 11, 11, 14, 24, 27, 30, 36, 44, 49, 30, 17], [0, 0, 0, 4, 14, 28, 34, 21, 6, 0, 0, 0], { caps: [64, 64, 64, 64, 64, 64, 64, 64, 28, 28, 28, 50] }),
  },
  {
    id: "double-outage",
    title: { en: "Two interruptions, one battery", zh: "一块电池，两次停供" },
    challenge: { en: "The grid drops out before sunrise and again after sunset. Change the battery size and solar output. Compare how much energy is left after the second interruption.", zh: "电网在日出前和日落后各停供一次。调整电池容量和光伏出力，观察第二次停供之后还剩多少电。" },
    intervals: day([11, 15, 15, 21, 25, 28, 26, 21, 16, 16, 16, 14], [0, 0, 0, 2, 12, 24, 29, 17, 5, 0, 0, 0], { caps: [32, 0, 20, 32, 32, 32, 32, 32, 32, 0, 0, 44] }),
  },
];

export function intervalTime(index: number) {
  return String(index * intervalHours).padStart(2, "0") + ":00";
}
