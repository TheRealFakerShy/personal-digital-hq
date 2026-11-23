type Text = { en: string; zh: string };

export type Station = {
  id: string;
  name: Text;
  x: number;
  y: number;
  transfer: number;
  stepFreeTransfer: number | null;
};

export type RailLine = {
  id: string;
  name: Text;
  color: string;
  stops: readonly string[];
  minutes: readonly number[];
  interval: number;
  offset: number;
};

export type RailNetwork = { name: Text; stations: readonly Station[]; lines: readonly RailLine[] };
export type Incident = { line: string; from: number; to: number; delay: number | null };
export type TransitStudy = {
  id: string;
  network: "beijing" | "singapore";
  title: Text;
  prompt: Text;
  origin: string;
  destination: string;
  start: number;
  deadline: number;
  incident: Incident;
};

export const transitPath = "/life/transit-lab";
export const transitApi = "/api/transit-lab.json";
export const service = { first: 360, last: 1425, reverseOffset: 2, earliestEntry: 420, latestEntry: 1350 };

export const networks: Record<TransitStudy["network"], RailNetwork> = {
  beijing: {
    name: { en: "Beijing", zh: "北京" },
    stations: [
      { id: "quay", name: { en: "West Canal", zh: "西河埠" }, x: 64, y: 150, transfer: 3, stepFreeTransfer: 4 },
      { id: "arch", name: { en: "Archway", zh: "青砖门" }, x: 193, y: 150, transfer: 3, stepFreeTransfer: 5 },
      { id: "drum", name: { en: "Drum Lane", zh: "鼓楼巷" }, x: 319, y: 150, transfer: 5, stepFreeTransfer: null },
      { id: "lake", name: { en: "East Lake", zh: "东湖" }, x: 467, y: 150, transfer: 3, stepFreeTransfer: 6 },
      { id: "garden", name: { en: "North Garden", zh: "北苑" }, x: 319, y: 58, transfer: 3, stepFreeTransfer: 4 },
      { id: "civic", name: { en: "Civic Square", zh: "市民广场" }, x: 319, y: 236, transfer: 4, stepFreeTransfer: 6 },
      { id: "yard", name: { en: "Engine Yard", zh: "机车厂" }, x: 185, y: 282, transfer: 4, stepFreeTransfer: 5 },
      { id: "museum", name: { en: "Design Museum", zh: "设计馆" }, x: 519, y: 244, transfer: 3, stepFreeTransfer: 4 },
      { id: "terminal", name: { en: "River Terminal", zh: "滨河枢纽" }, x: 556, y: 78, transfer: 4, stepFreeTransfer: 6 },
    ],
    lines: [
      { id: "1", name: { en: "Cross-town", zh: "东西线" }, color: "#ff967f", stops: ["quay", "arch", "drum", "lake", "terminal"], minutes: [4, 4, 5, 5], interval: 6, offset: 0 },
      { id: "2", name: { en: "Spine", zh: "中轴线" }, color: "#86ddff", stops: ["garden", "drum", "civic", "yard"], minutes: [4, 4, 5], interval: 7, offset: 3 },
      { id: "3", name: { en: "South Arc", zh: "南弧线" }, color: "#ffd275", stops: ["quay", "yard", "civic", "museum", "terminal"], minutes: [7, 6, 6, 7], interval: 9, offset: 1 },
      { id: "4", name: { en: "Garden Link", zh: "花园联络线" }, color: "#c2a8ff", stops: ["garden", "arch", "museum", "lake"], minutes: [6, 9, 4], interval: 12, offset: 4 },
    ],
  },
  singapore: {
    name: { en: "Singapore", zh: "新加坡" },
    stations: [
      { id: "grove", name: { en: "Rain Tree", zh: "雨树园" }, x: 72, y: 91, transfer: 3, stepFreeTransfer: 4 },
      { id: "campus", name: { en: "Campus Ridge", zh: "学园岭" }, x: 73, y: 233, transfer: 4, stepFreeTransfer: 6 },
      { id: "market", name: { en: "Market Walk", zh: "市集街" }, x: 207, y: 233, transfer: 5, stepFreeTransfer: 7 },
      { id: "junction", name: { en: "Orchard Gate", zh: "果园门" }, x: 208, y: 91, transfer: 5, stepFreeTransfer: null },
      { id: "gallery", name: { en: "Gallery Yard", zh: "画廊园" }, x: 335, y: 158, transfer: 3, stepFreeTransfer: 4 },
      { id: "bay", name: { en: "Bay Steps", zh: "湾畔阶" }, x: 483, y: 233, transfer: 4, stepFreeTransfer: 6 },
      { id: "dock", name: { en: "Ferry Dock", zh: "渡轮码头" }, x: 546, y: 151, transfer: 3, stepFreeTransfer: 4 },
      { id: "reservoir", name: { en: "Reservoir", zh: "蓄水湖" }, x: 369, y: 53, transfer: 3, stepFreeTransfer: 5 },
      { id: "dunes", name: { en: "East Dunes", zh: "东沙丘" }, x: 546, y: 53, transfer: 3, stepFreeTransfer: 4 },
    ],
    lines: [
      { id: "1", name: { en: "Ridge Line", zh: "山脊线" }, color: "#ff967f", stops: ["campus", "market", "gallery", "junction", "grove"], minutes: [5, 4, 4, 5], interval: 5, offset: 1 },
      { id: "2", name: { en: "Harbour Line", zh: "港湾线" }, color: "#86ddff", stops: ["campus", "market", "bay", "dock"], minutes: [6, 9, 4], interval: 10, offset: 6 },
      { id: "3", name: { en: "Garden Line", zh: "花园线" }, color: "#ffd275", stops: ["grove", "junction", "reservoir", "dunes", "dock"], minutes: [4, 6, 5, 5], interval: 7, offset: 0 },
      { id: "4", name: { en: "Bay Connector", zh: "湾区联络线" }, color: "#c2a8ff", stops: ["reservoir", "gallery", "bay", "dunes"], minutes: [4, 6, 7], interval: 12, offset: 3 },
    ],
  },
};

export const transitStudies: readonly TransitStudy[] = [
  {
    id: "river-deadline", network: "beijing", title: { en: "Across town by nine", zh: "九点前过城" },
    prompt: { en: "Reach River Terminal before 09:00. The Cross-town line is running late. Try leaving two minutes earlier and see which train changes.", zh: "九点前到滨河枢纽。东西线列车晚点了。把出发时间提前两分钟，看看能多赶上哪趟车。" },
    origin: "quay", destination: "terminal", start: 521, deadline: 540, incident: { line: "1", from: 497, to: 530, delay: 9 },
  },
  {
    id: "drum-lift", network: "beijing", title: { en: "The transfer at Drum Lane", zh: "鼓楼巷的换乘" },
    prompt: { en: "Get from North Garden to East Lake. Enable step-free transfers and look for the station where your route changes.", zh: "从北苑到东湖。打开无台阶换乘，看看线路在哪一站改变。" },
    origin: "garden", destination: "lake", start: 565, deadline: 590, incident: { line: "4", from: 546, to: 583, delay: 7 },
  },
  {
    id: "museum-detour", network: "beijing", title: { en: "The museum detour", zh: "去设计馆的绕行" },
    prompt: { en: "The South Arc is suspending departures during your trip. Find a route to the museum and compare the arrival times with normal service.", zh: "出发时南弧线暂停发车。自己找一条去设计馆的路，再和正常运行时比一比到达时间。" },
    origin: "yard", destination: "museum", start: 810, deadline: 845, incident: { line: "3", from: 781, to: 842, delay: null },
  },
  {
    id: "two-minutes", network: "beijing", title: { en: "The two-minute margin", zh: "就差两分钟" },
    prompt: { en: "Watch the departure sweep for jumps. Find the latest time you can enter East Lake and still reach Civic Square by the deadline.", zh: "看出发扫描图中耗时突然跳升的位置。找出最晚几点进东湖站，还能准时到市民广场。" },
    origin: "lake", destination: "civic", start: 1073, deadline: 1089, incident: { line: "2", from: 1059, to: 1088, delay: 5 },
  },
  {
    id: "harbour-ferry", network: "singapore", title: { en: "Catch the evening ferry", zh: "赶傍晚的渡轮" },
    prompt: { en: "Compare waiting for a direct train from Campus Ridge with changing at Orchard Gate while the Harbour Line pauses departures.", zh: "从学园岭去赶渡轮。港湾线暂停发车时，比一比等直达列车和在果园门换车的到达时间。" },
    origin: "campus", destination: "dock", start: 1050, deadline: 1085, incident: { line: "2", from: 1036, to: 1076, delay: null },
  },
  {
    id: "rain-tree", network: "singapore", title: { en: "After the rain", zh: "雨树园出发" },
    prompt: { en: "Travel from Rain Tree to Bay Steps. The Bay Connector has stopped originating trains. Compare which line you take after transferring in normal and disrupted service.", zh: "从雨树园到湾畔阶。湾区联络线暂停始发。对照正常运行的路线，看看换乘时要改坐哪条线。" },
    origin: "grove", destination: "bay", start: 888, deadline: 920, incident: { line: "4", from: 863, to: 930, delay: null },
  },
  {
    id: "gallery-lift", network: "singapore", title: { en: "Through the gallery", zh: "在画廊园换车" },
    prompt: { en: "Leave East Dunes for Market Walk. Try a step-free transfer at Gallery Yard, then compare it with the route via Orchard Gate.", zh: "从东沙丘去市集街。试着在画廊园走无台阶换乘通道，再和果园门换乘的路线比一比。" },
    origin: "dunes", destination: "market", start: 660, deadline: 690, incident: { line: "4", from: 640, to: 688, delay: 10 },
  },
  {
    id: "reservoir-last-window", network: "singapore", title: { en: "Before the lakeside closes", zh: "湖边闭园前" },
    prompt: { en: "Aim for the Reservoir by 22:30. Scan departures from Ferry Dock to see how long you can wait before missing your target.", zh: "要在 22:30 前到蓄水湖。从渡轮码头扫描出发时间，看看再晚几分钟就会错过闭园时间。" },
    origin: "dock", destination: "reservoir", start: 1319, deadline: 1350, incident: { line: "3", from: 1300, to: 1347, delay: null },
  },
];
