type Copy = { en: string; zh: string };
type Hill = readonly [x: number, y: number, spreadX: number, spreadY: number, metres: number, rotation: number];

export type TerrainStudy = {
  id: string;
  name: Copy;
  prompt: Copy;
  height: number;
  tilt: readonly [number, number];
  texture: number;
  hills: readonly Hill[];
  seed: number;
  water: number;
  spacing: (typeof contourSpacing)[number];
  ink: Ink;
};

export const contourPath = "/life/contour-press";
export const contourApi = "/api/contour-press.json";
export const contourGrid = { width: 89, height: 65 };
export const posterSize = { width: 1600, height: 1240 };
export const contourSpacing = [20, 30, 45, 60, 90] as const;
export const inks = {
  jade: { name: { en: "River jade", zh: "江玉绿" }, paper: "#dff2e5", type: "#17362f", low: "#e6f0d5", high: "#418a71", line: "#19483b", water: "#153e4e", shore: "#ffda89", pin: "#ffe39b", future: "#f07651" },
  clay: { name: { en: "Burnt clay", zh: "赤陶" }, paper: "#fae6d1", type: "#4b2a21", low: "#f9e1bb", high: "#ba6149", line: "#643629", water: "#3d4763", shore: "#f9d9a3", pin: "#fff2a9", future: "#a12463" },
  cobalt: { name: { en: "Cobalt night", zh: "钴蓝夜" }, paper: "#d9e7ff", type: "#1d3153", low: "#b3b7ec", high: "#56589e", line: "#212650", water: "#253e71", shore: "#bae7ed", pin: "#fff29a", future: "#ff9f99" },
  graphite: { name: { en: "Soft graphite", zh: "石墨灰" }, paper: "#ece9e2", type: "#272826", low: "#e8e5dd", high: "#8e9086", line: "#3b3e3c", water: "#424e56", shore: "#f5f1de", pin: "#ffde85", future: "#cb642b" },
  ochre: { name: { en: "Harvest gold", zh: "麦金" }, paper: "#f3e5b9", type: "#443518", low: "#f2e2ac", high: "#bb8942", line: "#58462b", water: "#486a66", shore: "#fff6db", pin: "#fff5c2", future: "#b13943" },
} as const;
export type Ink = keyof typeof inks;

export const terrainStudies: readonly TerrainStudy[] = [
  {
    id: "tidal-fold", name: { en: "Tidal fold", zh: "潮汐褶皱" },
    prompt: { en: "Raise the waterline until the narrow neck breaks. See which ridge becomes an island first.", zh: "抬高水位，直到狭窄的陆地被切断。看看哪一脊山先变成孤岛。" },
    height: -85, tilt: [-75, 19], texture: 17, seed: 19, water: 10, spacing: 30, ink: "jade",
    hills: [[.22,.4,.18,.14,340,-.6],[.42,.57,.19,.09,215,.2],[.68,.47,.16,.12,240,-.72],[.83,.2,.08,.085,103,.12],[.47,.15,.08,.12,75,.34],[.55,.51,.073,.14,-225,.1]],
  },
  {
    id: "ridge-chain", name: { en: "The ridge chain", zh: "长脊穿谷" },
    prompt: { en: "Reduce the contour interval. Compare the steep face of the ridge with the broad slope below it.", zh: "缩小等高距，比较山脊陡坡和山脚缓坡上，线条分别有多密。" },
    height: 22, tilt: [-30, -95], texture: 23, seed: 31, water: 45, spacing: 45, ink: "graphite",
    hills: [[.54,.43,.33,.072,360,-.63],[.24,.57,.18,.13,132,-.5],[.41,.29,.12,.09,165,-.5],[.79,.21,.08,.11,206,-.21],[.73,.76,.12,.15,-100,.1]],
  },
  {
    id: "island-steps", name: { en: "Island steps", zh: "群岛阶梯" },
    prompt: { en: "Lower the waterline to uncover the shallow shelf connecting the small islands.", zh: "降低水位，找出哪一片浅滩会先把两座小岛连起来。" },
    height: -92, tilt: [62, -30], texture: 12, seed: 71, water: 120, spacing: 20, ink: "cobalt",
    hills: [[.18,.28,.105,.1,239,.12],[.36,.49,.13,.095,250,.68],[.57,.39,.14,.14,318,-.43],[.75,.55,.1,.087,192,-.25],[.84,.77,.07,.11,154,-.3],[.55,.8,.056,.09,103,.13]],
  },
  {
    id: "red-basin", name: { en: "The red basin", zh: "赤砂盆地" },
    prompt: { en: "Put one survey pin at the basin floor, then move it to the rim. Compare the elevation and slope.", zh: "先在盆底读一次海拔和坡度，再把取样点移到盆沿，比较两处读数。" },
    height: 85, tilt: [37, -63], texture: 25, seed: 43, water: 50, spacing: 30, ink: "clay",
    hills: [[.52,.48,.37,.27,368,-.43],[.51,.49,.16,.14,-431,-.4],[.65,.34,.1,.09,95,-.55],[.34,.72,.16,.07,128,-.1],[.82,.69,.07,.13,89,.31]],
  },
  {
    id: "north-fork", name: { en: "North fork", zh: "北岔河谷" },
    prompt: { en: "Turn on the higher-water shoreline and watch the two branches meet in the valley.", zh: "打开水位再涨 25 米的岸线，看看两条支流会在哪里汇合。" },
    height: 18, tilt: [-62, -25], texture: 20, seed: 85, water: 125, spacing: 45, ink: "jade",
    hills: [[.38,.41,.18,.28,330,-.2],[.77,.48,.2,.32,287,.19],[.56,.4,.06,.27,-290,-.18],[.24,.56,.14,.075,-215,-.55],[.53,.81,.12,.08,112,.15]],
  },
  {
    id: "dune-stacks", name: { en: "Copper dunes", zh: "铜金沙丘" },
    prompt: { en: "Increase the relief and switch ink. Look for the saddle between the long dunes.", zh: "拉大地势起伏，再换一种油墨，找出两道长沙丘之间较低的鞍部。" },
    height: 12, tilt: [31, -52], texture: 31, seed: 53, water: -10, spacing: 20, ink: "ochre",
    hills: [[.39,.6,.33,.066,206,-.56],[.44,.47,.29,.059,189,-.55],[.57,.34,.27,.06,153,-.55],[.6,.22,.24,.05,109,-.53],[.59,.75,.22,.06,75,-.61]],
  },
];
