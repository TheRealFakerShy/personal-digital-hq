type Localized = { en: string; zh: string };

type Axis = { label: Localized; values: readonly number[] };
type Model = {
  id: string;
  label: Localized;
  question: Localized;
  x: Axis;
  y: Axis;
  unit: Localized;
  formula: Localized;
  limits: Localized;
  path: string;
  margin: (x: number, y: number) => number;
};

export const thresholdModels: readonly Model[] = [
  {
    id: "greenway",
    label: { en: "Greenway", zh: "绿道" },
    question: { en: "How much budget remains after a reserve?", zh: "给施工留出预备金后，预算还有多少余量？" },
    x: { label: { en: "Reserve", zh: "预备金" }, values: [0, 5, 10, 15, 20] },
    y: { label: { en: "Budget cap", zh: "预算上限" }, values: [60, 65, 70, 75, 80] },
    unit: { en: "cost units", zh: "成本单位" },
    formula: { en: "Budget cap − fixed cost of 60 − reserve", zh: "预算上限 − 60 个单位的固定成本 − 预备金" },
    limits: {
      en: "The fixed cost comes from option A in the site’s worked example. The reserve is an extra assumption. Passing this check leaves the satisfaction target and other options to compare.",
      zh: "固定成本取自本站绿道算例的方案 A，预备金是这里另加的假设。预算够了，还要继续检查满意度门槛和其他备选方案。",
    },
    path: "/work/urban-systems#greenway-frontier",
    margin: (reserve, budget) => budget - 60 - reserve,
  },
  {
    id: "pit",
    label: { en: "F1 pit stop", zh: "F1 进站" },
    question: { en: "When does traffic erase the gain from stopping?", zh: "出站车流损失多少，进站优势就没了？" },
    x: { label: { en: "Traffic loss", zh: "车流损失" }, values: [1, 2, 3, 4, 5] },
    y: { label: { en: "Projected gain before traffic", zh: "扣车流前的预计收益" }, values: [1, 2, 3, 4, 5] },
    unit: { en: "s", zh: "秒" },
    formula: { en: "Projected gain − traffic loss", zh: "扣车流前的预计收益 − 车流损失" },
    limits: {
      en: "Both values use the same finish-time baseline. The gain is already net of the pit stop itself. Tyre urgency and track position may still change the call.",
      zh: "两个数值按同一个完赛时间基准比较，预计收益已扣除进站本身的代价。轮胎是否还能撑住、赛道位置值不值得守，仍可能改变决定。",
    },
    path: "/formula-1/the-cost-of-a-stop",
    margin: (loss, gain) => gain - loss,
  },
  {
    id: "raid",
    label: { en: "FF14 callout", zh: "FF14 口令" },
    question: { en: "Does the call leave enough time to move?", zh: "提醒响起后，还来得及走到位吗？" },
    x: { label: { en: "Time needed to react and move", zh: "反应与移动所需时间" }, values: [1, 2, 3, 4, 5] },
    y: { label: { en: "Time from cue to deadline", zh: "提醒到机制截止的时间" }, values: [1, 2, 3, 4, 5] },
    unit: { en: "s", zh: "秒" },
    formula: { en: "Time available after the cue − time needed", zh: "提醒后可用时间 − 反应与移动所需时间" },
    limits: {
      en: "These invented timings are for a rehearsal. They do not describe a specific mechanic. Try measuring from the same cue and deadline on several pulls.",
      zh: "这是排练用的虚构时间。实战复盘时，可以挑几次开打，用同样的口令和截止点量一次，再看时间余量是否稳定。",
    },
    path: "/gaming/raid-desk",
    margin: (needed, available) => available - needed,
  },
  {
    id: "walk",
    label: { en: "Walking route", zh: "步行路线" },
    question: { en: "Where would one place to sit make a route feasible?", zh: "只设一处座位，放在哪里才能让路线走得通？" },
    x: { label: { en: "Seat position in a 22-minute walk", zh: "22 分钟路线中座位的位置" }, values: [3, 7, 11, 15, 19] },
    y: { label: { en: "Longest comfortable stretch", zh: "能连续走的最长时间" }, values: [9, 11, 13, 15, 17] },
    unit: { en: "min", zh: "分钟" },
    formula: { en: "Walking limit − the longer stretch before or after the seat", zh: "连续步行上限 − 座位前后较长的那一段" },
    limits: {
      en: "This imagined route assumes the seat is usable and one break is enough. A seat can be too early as well as too late, because both stretches have to fit.",
      zh: "算例假设座位能用，且休息一次就够。座位太靠前也可能不行，因为休息后的那一段同样要走得完。",
    },
    path: "/life/notes/the-walk-a-map-leaves-out",
    margin: (seat, limit) => limit - Math.max(seat, 22 - seat),
  },
];

export function signedMargin(value: number) {
  return value > 0 ? "+" + value : String(value);
}

export function marginState(value: number) {
  return value > 0 ? "positive" : value < 0 ? "negative" : "boundary";
}
