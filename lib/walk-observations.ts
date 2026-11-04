export const walkMethods = [
  {
    id: "crossing", unit: { en: "s", zh: "秒" }, max: 900,
    en: {
      title: "Crossing wait",
      method: "Start timing when you reach the same waiting point. Stop when you can begin to cross. Keep the crossing and direction fixed if you are comparing two times of day.",
      context: "Note whether you arrived just after a signal change. One wait describes that arrival, so repeat before treating it as typical.",
      follow: "Read the Singapore walking note",
    },
    zh: {
      title: "等多久才能过街",
      method: "走到同一个等候点开始计时，到可以起步过街时停止。对比不同时段时，尽量用同一个路口、同一个方向。",
      context: "顺手记下到达时信号是不是刚变过。一次计时只代表那一次到达，多走几次再说哪次更接近日常。",
      follow: "回读新加坡步行札记",
    },
    path: "/life/notes/singapore-on-foot",
  },
  {
    id: "shade", unit: { en: "min", zh: "分钟" }, max: 180,
    en: {
      title: "Longest stretch without shade",
      method: "Mark the start and end of the longest continuous stretch where the walking line has no shade. Time that stretch at a comparable pace.",
      context: "Record the time of day and cloud cover. Write down where the shade ended, so a later observation can distinguish a changed route from a changed shadow.",
      follow: "Read The Walk a Map Leaves Out",
    },
    zh: {
      title: "最长一段没遮阴的路",
      method: "找出沿实际行走路线连续没遮阴的最长一段，记下起止位置，再以差不多的步速计时。",
      context: "记下时段和云量，也记清树荫从哪里结束。下次对照时，才分得清是走法变了，还是影子移了。",
      follow: "读《地图没画出来的那段路》",
    },
    path: "/life/notes/the-walk-a-map-leaves-out",
  },
  {
    id: "seat", unit: { en: "min", zh: "分钟" }, max: 180,
    en: {
      title: "Time to the first usable seat",
      method: "Start at the same departure point. Time the walk to the first seat you can reach and use. If there is no usable seat, leave the number blank and say so in the note.",
      context: "A seat on a map might be occupied, behind a step or outside the walking line. Note what made it usable and how much walking remained afterwards.",
      follow: "Compare needs in the Greenway case",
    },
    zh: {
      title: "多久能坐下来",
      method: "从同一个起点出发，计时到第一个走得到、也坐得下的座位。没找到就把数值留空，在旁边记明情况。",
      context: "图上有座位，现场也可能被占、隔着台阶，或要绕开原路线。记下为什么这处能用，以及坐下以后还要走多远。",
      follow: "去绿道案例看使用者的需要",
    },
    path: "/work/urban-systems",
  },
] as const;

export type WalkMethod = (typeof walkMethods)[number];
export type WalkEntry = { value: string; note: string };
export type WalkPair = [WalkEntry, WalkEntry];

export const emptyWalkPair: WalkPair = [{ value: "", note: "" }, { value: "", note: "" }];
export const walkNoteLimit = 400;

export function walkValue(input: string, max: number) {
  const value = input.trim().replace(",", ".");
  if (!/^\d{1,3}(?:\.\d)?$/.test(value)) return null;
  const number = Number(value);
  return number <= max ? number : null;
}

export function walkDifference(pair: WalkPair, method: WalkMethod) {
  const a = walkValue(pair[0].value, method.max);
  const b = walkValue(pair[1].value, method.max);
  return a === null || b === null ? null : Math.round((b - a) * 10) / 10;
}

export function readWalkPair(stored: string): WalkPair {
  try {
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed) || parsed.length !== 2) return emptyWalkPair;
    const entry = (value: unknown): WalkEntry => {
      if (!value || typeof value !== "object") return { value: "", note: "" };
      return {
        value: "value" in value && typeof value.value === "string" ? value.value.slice(0, 8) : "",
        note: "note" in value && typeof value.note === "string" ? value.note.slice(0, walkNoteLimit) : "",
      };
    };
    return [entry(parsed[0]), entry(parsed[1])];
  } catch {
    return emptyWalkPair;
  }
}

export function walkHandout(pair: WalkPair, method: WalkMethod, locale: "en" | "zh") {
  const zh = locale === "zh";
  const difference = walkDifference(pair, method);
  const unit = method.unit[locale];
  const lines = pair.flatMap((entry, i) => {
    const value = walkValue(entry.value, method.max);
    return [
      "## " + (zh ? "观察 " : "Observation ") + (i === 0 ? "A" : "B"),
      value === null ? (zh ? "未填写有效数值" : "No valid measurement recorded") : value + " " + unit,
      "", entry.note.trim(), "",
    ];
  });
  return [
    "# " + method[locale].title, "", method[locale].method, "",
    ...lines,
    ...(difference === null ? [] : ["B − A: " + difference + " " + unit, ""]),
    method[locale].context,
    "https://www.ronaldoli.com" + (zh ? "/zh" : "") + method.path, "",
  ].join("\n");
}
