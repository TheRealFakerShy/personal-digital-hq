import type { Locale } from "@/lib/site";

type Copy = Record<Locale, string>;
const text = (en: string, zh: string): Copy => ({ en, zh });

export const shiftGridPath = "/explore/shift-grid";
export const shiftGridTitle = text("Shift Grid", "交接调度台");
export const shiftGridDescription = text(
  "Place every job before the cutoff in eight scheduling puzzles. Keep lanes clear, respect handoffs and find the shortest shift.",
  "在八道排程关卡里，把所有任务排在截止前。避开工位冲突，接好前后交接，再试着缩短完工时间。",
);

type Lane = 0 | 1 | 2;
export type ShiftTask = { title: Copy; lane: Lane; duration: number; release: number; due: number; after: readonly number[] };
type Closure = { lane: Lane; start: number; end: number; title: Copy };
export type ShiftCase = { title: Copy; briefing: Copy; lanes: [Copy, Copy, Copy]; horizon: number; tasks: ShiftTask[]; closures: Closure[]; related: { href: string; title: Copy } };

const task = (title: Copy, lane: Lane, duration: number, release: number, due: number, after: readonly number[] = []): ShiftTask =>
  ({ title, lane, duration, release, due, after });

const closure = (lane: Lane, start: number, end: number, title: Copy): Closure => ({ lane, start, end, title });

export const shiftCases = {
  pit: {
    title: text("Clear the pit lane", "清空维修通道"),
    briefing: text("The service lane closes briefly for an inspection. Get both cars through before the test window ends.", "维修通道中途要封闭检查。试车窗口结束前，把两辆车都安排好。"),
    lanes: [text("Tyre bay", "轮胎位"), text("Pit lane", "维修通道"), text("Radio", "电台")],
    horizon: 11,
    tasks: [
      task(text("Set A's tyres", "准备 A 车轮胎"), 0, 3, 0, 6),
      task(text("Release A", "放行 A 车"), 1, 2, 0, 9, [0]),
      task(text("Set B's tyres", "准备 B 车轮胎"), 0, 2, 1, 8),
      task(text("Release B", "放行 B 车"), 1, 2, 2, 10, [2]),
      task(text("Confirm the release", "确认两车放行"), 2, 1, 7, 11, [1, 3]),
    ],
    closures: [closure(1, 4, 5, text("Inspection", "通道检查"))],
    related: { href: "/formula-1/qualifying-desk", title: text("Try the qualifying release desk", "去排位发车台，换一个放行条件") },
  },
  ferry: {
    title: text("The last ferry", "末班渡轮"),
    briefing: text("Prepare the list, the gate and the radio. The ramp can only be checked after the west gate opens.", "准备名单、西门和电台。西门打开以后，才能检查登船坡道。"),
    lanes: [text("Waiting room", "候船厅"), text("West landing", "西侧登船点"), text("Radio", "电台")],
    horizon: 12,
    tasks: [
      task(text("Check the passenger list", "核对旅客名单"), 0, 3, 0, 8),
      task(text("Open the west gate", "打开西门"), 1, 2, 0, 8),
      task(text("Walk the ramp", "走一遍登船坡道"), 1, 3, 1, 11, [1]),
      task(text("Test the backup set", "试通备用电台"), 2, 2, 1, 8),
      task(text("Brief the skipper", "向船长交接"), 2, 1, 4, 12, [0, 2, 3]),
      task(text("Publish the update", "更新候船消息"), 0, 1, 3, 12, [4]),
    ],
    closures: [closure(1, 3, 5, text("Ramp access hold", "坡道暂停通行")), closure(2, 4, 5, text("Harbour call", "港务通话"))],
    related: { href: "/explore/last-signal", title: text("Take the night shift in Last Signal", "去《末班信号》接手夜班") },
  },
  delivery: {
    title: text("Two jobs, one delivery", "两组工作，一次交付"),
    briefing: text("The interface and pickup counter can be built in parallel. The acceptance room has a limited window after both are ready.", "界面和自提点可以并行准备。两边都就绪后，验收室只有一段可用时间。"),
    lanes: [text("Interface team", "界面组"), text("Operations", "运营组"), text("Test room", "验收室")],
    horizon: 13,
    tasks: [
      task(text("Agree the scope", "确认交付范围"), 2, 2, 0, 5),
      task(text("Build the booking screen", "做预约界面"), 0, 4, 1, 11, [0]),
      task(text("Prepare the pickup counter", "准备自提点"), 1, 3, 2, 9, [0]),
      task(text("Write the shift brief", "编写值班手册"), 1, 2, 0, 9),
      task(text("Accept the service", "联合验收"), 2, 2, 6, 12, [1, 2]),
      task(text("Rehearse the handoff", "演练交接"), 1, 1, 6, 13, [3, 4]),
    ],
    closures: [closure(2, 7, 8, text("Room unavailable", "验收室占用"))],
    related: { href: "/work/service-planning#crew-lab-title", title: text("Compare a finite-crew delivery plan", "去服务规划，对照有限小组排班") },
  },
  arcade: {
    title: text("The covered route", "屋檐下的通路"),
    briefing: text("The crossing team has to share the arcade with a vendor delivery. Open the alternative route before the public sign goes up.", "街区小组要和商铺共用连廊。先把备选路线走通，再贴公告。"),
    lanes: [text("Arcade", "连廊"), text("Crossing crew", "路口小组"), text("Information desk", "问询台")],
    horizon: 12,
    tasks: [
      task(text("Check the crossing", "检查路口"), 1, 2, 0, 6),
      task(text("Place temporary markers", "放置临时路标"), 0, 3, 0, 9),
      task(text("Test step-free access", "试走无台阶路线"), 1, 3, 2, 11, [0, 1]),
      task(text("Prepare the street notice", "准备街道公告"), 2, 2, 0, 9),
      task(text("Update the sign", "更新路牌"), 2, 1, 4, 12, [2, 3]),
      task(text("Move the benches", "移动长椅"), 0, 2, 0, 10),
    ],
    closures: [closure(0, 4, 6, text("Vendor delivery", "商铺送货")), closure(1, 3, 4, text("Signal test", "信号灯测试"))],
    related: { href: "/explore/district", title: text("Redraw a district", "去街区设计台重画一条路线") },
  },
  interchange: {
    title: text("Between the trains", "两班车之间"),
    briefing: text("Passengers are coming from two platforms. One connector, one briefing desk and a short transfer window.", "旅客从两个站台过来。只有一条联络通道和一处问询台，换乘时间也有限。"),
    lanes: [text("Connector", "联络通道"), text("Platform team", "站台组"), text("Briefing desk", "问询台")],
    horizon: 13,
    tasks: [
      task(text("Check platform A", "核对 A 站台"), 1, 2, 0, 5),
      task(text("Guide group A", "带 A 组换乘"), 0, 3, 1, 9, [0]),
      task(text("Check platform B", "核对 B 站台"), 1, 2, 1, 8),
      task(text("Guide group B", "带 B 组换乘"), 0, 2, 3, 11, [2]),
      task(text("Answer accessibility queries", "答复无障碍换乘问题"), 2, 3, 0, 10),
      task(text("Confirm both arrivals", "确认两组到齐"), 2, 2, 6, 13, [1, 3, 4]),
    ],
    closures: [closure(0, 5, 6, text("Connector sweep", "通道巡检")), closure(2, 5, 7, text("Connecting service call", "联程车次通话"))],
    related: { href: "/life/transit-lab", title: text("See what a transfer buffer absorbs", "去换乘缓冲台，看时间余量能吸收什么") },
  },
  print: {
    title: text("Before the print deadline", "印相交付前"),
    briefing: text("Two frames share one proofing light. Fit the print runs around a printer check and leave time to compare the results.", "两幅图共用一盏校样灯。绕过印机检查，排好输出，还要给并排对照留时间。"),
    lanes: [text("Editing desk", "编辑台"), text("Printer", "印机"), text("Proofing light", "校样灯")],
    horizon: 13,
    tasks: [
      task(text("Crop the night platform", "裁切夜雨站台"), 0, 2, 0, 6),
      task(text("Crop the morning arcade", "裁切晨光骑楼"), 0, 2, 0, 7),
      task(text("Print the platform", "输出站台图"), 1, 3, 2, 10, [0]),
      task(text("Print the arcade", "输出骑楼图"), 1, 2, 1, 12, [1]),
      task(text("Set the reference light", "调好基准校样灯"), 2, 2, 0, 8),
      task(text("Compare the two proofs", "并排看两张样片"), 2, 1, 8, 13, [2, 3, 4]),
    ],
    closures: [closure(1, 5, 6, text("Printer check", "印机检查")), closure(2, 6, 7, text("Light reserved", "校样灯占用"))],
    related: { href: "/life/frame-studio", title: text("Reframe the two scenes in City Frame Studio", "去城市取景室，重裁这两幅图") },
  },
  party: {
    title: text("Before the first pull", "开打之前"),
    briefing: text("Two roles need separate checks. Use the briefing channel for both callouts, then make room for a short practice pull.", "两组分工需要分别确认。用同一个频道讲两轮约定，再给演练留一段时间。"),
    lanes: [text("Role review", "分工核对"), text("Voice channel", "语音频道"), text("Practice instance", "演练场")],
    horizon: 12,
    tasks: [
      task(text("Review group A", "核对 A 组分工"), 0, 2, 0, 6),
      task(text("Call group A positions", "报 A 组站位"), 1, 2, 1, 8, [0]),
      task(text("Review group B", "核对 B 组分工"), 0, 3, 0, 9),
      task(text("Call group B positions", "报 B 组站位"), 1, 1, 3, 10, [2]),
      task(text("Check the pull timer", "检查倒计时"), 2, 1, 1, 8),
      task(text("Practice the opening", "演练开场"), 2, 2, 6, 12, [1, 3, 4]),
    ],
    closures: [closure(1, 4, 5, text("Channel reserved", "频道占用")), closure(2, 8, 9, text("Instance reset", "演练场重置"))],
    related: { href: "/gaming/raid-desk", title: text("Inspect the raid preparation desk", "去高难准备台，核对队伍约定") },
  },
  final: {
    title: text("Leave the next shift a plan", "给下一班留张表"),
    briefing: text("A backup test, a second route and a signed log all have to converge before the final handoff. The first available slot can cost time later.", "备用测试、第二条路线和签字记录都要在交班前到齐。眼下顺手的空位，有时会让后面更挤。"),
    lanes: [text("Field team", "现场组"), text("Test bench", "测试台"), text("Dispatch desk", "调度台")],
    horizon: 14,
    tasks: [
      task(text("Walk the primary route", "检查主路线"), 0, 3, 0, 7),
      task(text("Map the second route", "画出备选路线"), 0, 3, 0, 10),
      task(text("Retest the backup", "复测备用设备"), 1, 3, 1, 9),
      task(text("Verify both route records", "复核两份路线记录"), 1, 2, 4, 12, [0, 1]),
      task(text("Write the incident line", "写好事件记录"), 2, 2, 0, 9),
      task(text("Sign the fallback plan", "签发备用方案"), 2, 1, 6, 13, [2, 3]),
      task(text("Hand off to the next shift", "向下一班交接"), 2, 1, 8, 14, [4, 5]),
    ],
    closures: [closure(0, 4, 5, text("Field access hold", "暂停进入现场")), closure(1, 5, 6, text("Bench calibration", "测试台校准")), closure(2, 8, 9, text("Dispatch break", "调度台休整"))],
    related: { href: "/explore/resilience", title: text("Test a fallback under disruption", "去系统韧性实验室，给备用方案加一次故障") },
  },
} satisfies Record<string, ShiftCase>;

export type ShiftId = keyof typeof shiftCases;
export const shiftIds = Object.keys(shiftCases) as ShiftId[];
