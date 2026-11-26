export const parallelChangeEvent = "ljl-parallel-change";
export const parallelPath = "/explore/parallel";
export const parallelTitle = { en: "Parallel Stories", zh: "双幕放映室" };
export const parallelDescription = {
  en: "Watch two projects unfold side by side. Pair eight stories from systems, racing, games and city life, then line up their turning points.",
  zh: "把项目、赛车、游戏和城市生活里的八个故事放上双屏。拖动时间线，把两个故事的转折对到同一刻。",
};

type Locale = keyof typeof parallelTitle;
type Words = Record<Locale, string>;
type Topic = "work" | "formula-1" | "gaming" | "life";
type Art = { src: string; width: number; height: number };
type Beat = { at: number; title: Words; text: Words; link: string; art?: Art };

const words = (en: string, zh: string): Words => ({en, zh});
const art = (src: string, width: number, height: number): Art => ({src, width, height});
const beat = (at: number, title: Words, text: Words, link: string, frame?: Art): Beat => ({at, title, text, link, art: frame});

export type ParallelStory = {
  topic: Topic;
  title: Words;
  intro: Words;
  turn: number;
  art?: Art;
  beats: readonly Beat[];
};

const track = art("/covers/race-day-small.webp", 760, 507);
const city = art("/covers/singapore-blue-hour-small.webp", 760, 428);
const pond = art("/art/moonlit-catfish.webp", 1122, 1402);

export const stories = {
  kopi: {
    topic: "work", title: words("A Monday at Kopi & Co", "咖啡店的周一"),
    intro: words("A three-outlet operating decision, followed from the first screen to the underlying evidence.", "从三家门店的一次运营决策出发，一路读到看板背后的原始证据。"),
    turn: 66, art: art("/work/kopi-and-co/screen-1.webp", 1440, 1000),
    beats: [
      beat(0, words("Start with the outlet", "先找到门店"), words("The prototype starts with a Monday decision across three outlets. Before reading a total, identify where the manager may need to act.", "原型从周一的三家门店切入。先找到需要经理处理的地方，再看汇总数字。"), "/work/kopi-and-co#kopi-brief-heading"),
      beat(29, words("Separate the questions", "把问题分开"), words("Which outlet needs attention, what explains the change, and what can the manager do? Each question asks for a different level of detail.", "哪家店要先看、变化是怎么来的、经理能采取什么动作？三个问题，各需要一层信息。"), "/work/kopi-and-co#kopi-system-heading", art("/work/kopi-and-co/screen-2.webp", 1440, 1000)),
      beat(66, words("Open the signal", "点开那个信号"), words("An alert becomes actionable when the next screen shows how it was reached. The prototype lets you follow the finding back to the rows behind it.", "提醒只有能追到原因，才好拿去做事。点开原型里的信号，看看结果是由哪些记录推出来的。"), "/work/kopi-and-co#kopi-live-heading", art("/work/kopi-and-co/screen-3.webp", 1440, 1000)),
      beat(88, words("Hand over the next step", "把下一步交代清楚"), words("A useful handoff names the action, the evidence it uses and what should be checked after acting. Revisit the project’s lessons with those three questions.", "交接时说清楚三件事：现在做什么、凭什么做、做完看什么。带着这三问回看项目反思。"), "/work/kopi-and-co#kopi-lessons-heading"),
    ],
  },
  pit: {
    topic: "formula-1", title: words("The cost of a stop", "一次进站的代价"),
    intro: words("Read the race context, then change pace and pit loss inside the strategy model.", "从真实比赛背景开始，再去策略模型里调整速度优势和进站损失。"),
    turn: 43, art: track,
    beats: [
      beat(0, words("Read the race before the model", "先看比赛，再开模型"), words("Start with the race position and the time left to recover it. The faster tyre still needs enough laps to repay a stop.", "先看赛道位置和剩余圈数。新胎即使更快，也需要足够多的圈把进站时间追回来。"), "/formula-1/the-cost-of-a-stop#history-title"),
      beat(20, words("Name the assumptions", "把假设摆出来"), words("Separate the loss in the pits from the gain per lap. Both enter the same comparison, so a little extra pace can matter very differently with more laps remaining.", "在维修区耽误多久、换胎后每圈快多少，要分别算。剩余圈数一变，同样的速度优势可能给出另一种答案。"), "/formula-1/the-cost-of-a-stop#strategy-desk"),
      beat(43, words("Cross the break-even line", "越过回本线"), words("Move across the decision map until a stop turns from a net loss into a gain. The boundary explains why two close calls can favour opposite choices.", "在决策图上移动，找到进站由亏变赚的边界。挨得很近的两种赛况，也可能给出相反的答案。"), "/formula-1/the-cost-of-a-stop#sensitivity-title"),
      beat(79, words("Take the call back to the track", "回到赛道上做决定"), words("The decision room puts the comparison next to the call itself. Ask what could change the next lap enough to make you reconsider.", "决策室把时间差和进站选择放在一起。想想下一圈出现什么变化，你会重新做这笔账。"), "/formula-1/the-cost-of-a-stop#decision-title"),
    ],
  },
  greenway: {
    topic: "work", title: words("How a greenway earns its place", "一条绿道凭什么入选"),
    intro: words("Follow the original Cornell figures from needs to a decision under different priorities.", "拿着康奈尔项目的原图，从需求一直读到优先级改变后的方案取舍。"),
    turn: 57, art: art("/work/greenway/cost-performance.webp", 1194, 1212),
    beats: [
      beat(0, words("List who needs the connection", "先看谁需要这条路"), words("A greenway connects places for people with different needs. The original needs-to-goals figure records how those concerns become objectives.", "绿道连起的地方相同，使用者的需求却各不一样。先读需求到目标的原图，看团队怎么把不同诉求变成可讨论的目标。"), "/work/urban-systems#urban-greenway-title", art("/work/greenway/needs-to-goals.webp", 1200, 800)),
      beat(25, words("Compare cost and performance", "把成本与表现放在一起"), words("Read the axes first. A proposal can improve performance and still demand more resources. The plot lets the reader inspect both in the same view.", "先看清两条轴。一个方案能提升表现，也可能占用更多资源。原图让你同时看到这两笔账。"), "/work/urban-systems#urban-greenway-title"),
      beat(57, words("Change the priorities", "换一套优先级"), words("The sensitivity figure asks whether a reasonable change in priorities moves the preferred design. A ranking is easier to explain when its conditions are visible.", "敏感性分析追问：优先级稍微换一换，原来排第一的还会排第一吗？说清排序成立的条件，也就更容易讲清这次选择。"), "/work/urban-systems#urban-greenway-title", art("/work/greenway/decision-sensitivity.webp", 1200, 800)),
      beat(83, words("Read the original material", "回到原作"), words("The source section puts the greenway alongside separate bike and place-branding work. Each asks a different kind of question about the same city.", "原作说明还把绿道、单车模型和街区品牌放在一起。地点相近，三种作品问的却是不同的问题。"), "/work/urban-systems#urban-sources-title"),
    ],
  },
  qualify: {
    topic: "formula-1", title: words("The last qualifying release", "最后一轮排位出站"),
    intro: words("A timed lap begins with the out-lap, traffic and the clock already running.", "计时圈还没开始，出站圈、车流和倒计时就已经决定了部分结果。"),
    turn: 71, art: track,
    beats: [
      beat(0, words("Read the session clock", "先看还剩多久"), words("A clean lap needs enough session time to reach the line. Read the countdown before deciding to wait in the garage.", "要有机会跑计时圈，得先赶在倒计时结束前过起跑线。打算在车库多等一会儿时，先算出站还剩多少余量。"), "/formula-1/qualifying-desk"),
      beat(35, words("Prepare the out-lap", "算好出站圈"), words("The out-lap is where traffic and tyre preparation meet. A large gap can buy room, but creating that space uses seconds from the same session.", "出站圈里，车流和暖胎是同一件事的两面。留大一点的车距能换来净空，做出这个空当却也要花时间。"), "/formula-1/qualifying-desk"),
      beat(71, words("Commit to the opening", "看准空当就出发"), words("Waiting for clear air and securing a valid start pull in opposite directions near the cutoff. Compare a conservative release with a later one in the desk.", "越接近关门时间，等净空和保证起表就越容易冲突。到发车台对照一次早发、一次晚发，看看差别出在哪儿。"), "/formula-1/qualifying-desk"),
      beat(92, words("Check each sector", "分段回看"), words("After the lap, use the sector replay to trace where time moved. The classification tells you the result; the splits show where it was made.", "跑完再拉开分段回放。成绩表告诉你排第几，分段成绩告诉你时间是在哪儿赚到或丢掉的。"), "/formula-1/qualifying-desk"),
    ],
  },
  fish: {
    topic: "gaming", title: words("A fish with a small window", "一条等窗口的鱼"),
    intro: words("Unpick a Skyfrond attempt through opportunity, preparation and the remaining chance.", "从一次碧空之心的尝试出发，拆开窗口、准备和剩下的运气。"),
    turn: 45, art: pond,
    beats: [
      beat(0, words("Find the opening", "先等到窗口"), words("The story starts before the cast. A window determines when the attempt can happen, and preparation decides whether you can use it.", "故事从下竿前就开始了。窗口决定什么时候能试，准备决定那一刻你能不能赶上。"), "/gaming/windows-and-chance#fishing-story-title"),
      beat(24, words("Walk through the three gates", "走一遍三道关"), words("A window, a useful bite and a successful landing are distinct events. Build the opportunity chain before interpreting a single result.", "有窗口、咬钩符合预期、最后成功钓起，是三道不同的关。先把机会链走一遍，再解释某一次的结果。"), "/gaming/windows-and-chance#fishing-chain-title"),
      beat(45, words("Move the uncertain part", "动一动剩下的概率"), words("The probability lab lets you isolate the chance at a single gate. Changing the whole chain at once would hide which improvement made the difference.", "在概率实验台里只改一关，看看整条链会怎么变。每一关都一起改，就很难分清是哪一步真正带来了差异。"), "/gaming/windows-and-chance#probability-title"),
      beat(85, words("Plan another attempt", "安排下一次"), words("Use the next attempt to test a preparation change and keep the outcome in context. The window lab provides the practical route back to the schedule.", "下一次可以试着改一项准备，再结合当时的窗口看结果。想实际排一晚行程，可以打开钓鱼窗口实验室。"), "/gaming/fishing-window-lab"),
    ],
  },
  clock: {
    topic: "gaming", title: words("Waiting in a clockwork maze", "在时序迷宫里等一拍"),
    intro: words("A route through phase gates, where arriving earlier can mean waiting longer.", "闸门按节拍开合。先到几步，有时反而要多等一轮。"),
    turn: 68,
    beats: [
      beat(0, words("Read the gate cycle", "先认清节拍"), words("The maze has phase gates. Learn when the next gate opens before committing to the apparent shortcut.", "迷宫的门有自己的开合节拍。看起来最近的一条路，先得看看门在那时候开不开。"), "/gaming/clockwork-trails"),
      beat(33, words("Trace the short route", "先走一遍近路"), words("Count the waits as well as the moves. A shorter line on the board can take more elapsed time if you arrive in the wrong phase.", "数步数的时候也把等待算上。到门口的节拍不对，棋盘上更短的路可能反而更慢。"), "/gaming/clockwork-trails"),
      beat(68, words("Change the departure phase", "换个节拍再出发"), words("Hold the maze fixed and vary when you make the next move. Comparing the same geometry at a different phase reveals what the gate was costing.", "保留同一张图，只换下一步的时机。路线形状一样，两次完成时间的差别能帮你看出门到底耽搁了多久。"), "/gaming/clockwork-trails"),
      beat(91, words("Rebuild the route", "自己改一段路"), words("The editor lets you create a case where the obvious path and the minimum-time path diverge. Mark the gate that makes the difference.", "用关卡编辑器做一张小图，让最直观的路线和耗时最短的路线分开。找出真正让它们分岔的那扇门。"), "/gaming/clockwork-trails"),
    ],
  },
  rail: {
    topic: "life", title: words("The next train home", "回家要换的那一班车"),
    intro: words("A transfer route composed of walks, waits and the services still running.", "走到站台、等下一班车、找仍在运行的线路。把回家的路按分钟拆开。"),
    turn: 61, art: city,
    beats: [
      beat(0, words("Choose a departure", "挑一个出发时刻"), words("A route begins with when you can actually leave. The timetable turns the same pair of stations into different journeys at different minutes.", "不是选好起终点就算完了。同一对车站，早出发或晚出发几分钟，时刻表可能会给出另一条路。"), "/life/transit-lab"),
      beat(32, words("Count the interchange", "把换乘也算进去"), words("Walking between platforms is part of the journey. A transfer can look fast on the map and still miss a connection by the time you reach it.", "从一个站台走到另一个站台，也要算进全程。地图上看着很顺的换乘，走到时也许刚好错过下一班。"), "/life/transit-lab"),
      beat(61, words("Remove a service", "停掉一段服务"), words("Try a disruption without moving the departure. Read the new path and see whether an extra walk avoids a much longer wait.", "出发时间保持不变，模拟一段停运。看系统怎么绕行，再比较多走几步能不能少等很久。"), "/life/transit-lab"),
      beat(84, words("Read the city between calls", "回到日常的街道"), words("A station is only one piece of the city. The Singapore chapter returns to the streets and everyday walks between the named stops.", "站名只写出了城市的一部分。新加坡篇写的是站与站之间，那些上课、吃饭和走路的日常。"), "/life/singapore"),
    ],
  },
  coast: {
    topic: "life", title: words("When a coast breaks apart", "一条海岸线散成岛的时候"),
    intro: words("Start from one printed terrain and see what survives as the waterline rises.", "从一幅地形印样出发，看水位升高以后，哪几块高地还连着。"),
    turn: 51, art: art("/contour/tidal-fold.webp", 960, 680),
    beats: [
      beat(0, words("Read the whole landform", "先看整块地形"), words("Look at contour spacing around the ridges and low passes. These are the places where a rising waterline will redraw the outline.", "先看等高线在山脊和低鞍部附近怎么分布。水位变动时，外轮廓往往就在这些地方改写。"), "/life/contour-press"),
      beat(27, words("Hold a reference shore", "留住一条基准岸线"), words("Pin the current waterline. A fixed print makes it easier to see which shapes vanish and which merely become smaller.", "把当前水位留作基准。并排看两张以后，哪些轮廓只是缩小、哪些已经消失，就更容易看清。"), "/life/contour-press"),
      beat(51, words("Submerge a connection", "让水淹过低鞍部"), words("Raise the level through a low pass. Two connected ridges can become separate islands even as plenty of land stays above water.", "把水位抬过一处低鞍部。露出水面的陆地可能还很多，但原本连在一起的两条山脊已经分成了两座岛。"), "/life/contour-press"),
      beat(90, words("Print the difference", "把水位差印下来"), words("Use matching inks and contour intervals for two prints, so the visible difference comes from the waterline you changed.", "两张印样用相同的颜色和等高距。这样最终看到的轮廓差异，就能追到你改过的那条水位线。"), "/life/contour-press"),
    ],
  },
} satisfies Record<string, ParallelStory>;

export type StoryId = keyof typeof stories;
export type PairState = { left: StoryId; right: StoryId; mode: "turn" | "pace"; progress: number };

export const pairs = [
  { id: "decision", left: "kopi", right: "pit", title: words("When to act", "何时该动手"), note: words("A dashboard alert and a pit window both give you a signal. Compare what you need to learn before acting on it.", "看板弹出的提醒和车队等到的进站窗口，都是行动信号。并排看完，再问自己：动手之前，还差什么证据？") },
  { id: "window", left: "fish", right: "rail", title: words("A closing window", "窗口不会等你"), note: words("A bite window and a train departure are chances that open and close. See which parts you can prepare for, and which you can only adapt to.", "鱼的窗口和列车的发车时间，都是过时即关的机会。对照着看，哪些事可以事前准备，哪些只能临场应变？") },
  { id: "budget", left: "greenway", right: "qualify", title: words("The cost of a better line", "更好的路线要花什么"), note: words("A greenway spends money to improve connectivity. A qualifying run spends seconds to find room. Read how a scarce resource shapes each choice.", "绿道花钱换连通，排位花时间换净空。把两个决策放在一起，看有限资源怎样改变选择。") },
  { id: "boundary", left: "coast", right: "clock", title: words("When the connection changes", "通道突然断开的那一刻"), note: words("A narrow land bridge and a phase gate can both disappear from a route. Look for the small change that makes the path split.", "窄长的陆桥会被水淹，闸门会随节拍关闭。试着找出每条路发生分岔的那个小变化。") },
  { id: "arrival", left: "rail", right: "qualify", title: words("Race the clock", "都要赶在关门之前"), note: words("The interchange and the out-lap each have a deadline before the next leg begins. Follow both to the moment the remaining seconds matter.", "换乘要赶发车，出站圈要赶起表。两条路都跑到最后，看看剩下几秒会怎样改变选择。") },
] as const;

export const firstPair: PairState = { left: "kopi", right: "pit", mode: "turn", progress: 0 };
const byTopic: Record<Topic, (typeof pairs)[number]> = { work: pairs[0], "formula-1": pairs[2], gaming: pairs[1], life: pairs[3] };

export function storyPairHref(topic: Topic) {
  return parallelPath + parallelHash({ ...firstPair, ...byTopic[topic] });
}

export function storyProgress(story: ParallelStory, progress: number, mode: PairState["mode"]) {
  if (mode === "pace") return progress;
  return progress <= 50 ? story.turn * progress / 50 : story.turn + (100 - story.turn) * (progress - 50) / 50;
}

export function selectedBeat(story: ParallelStory, progress: number, mode: PairState["mode"]) {
  const local = storyProgress(story, progress, mode);
  return story.beats.findLastIndex(beat => beat.at <= local + 1e-8);
}

export function beatPosition(story: ParallelStory, at: number, mode: PairState["mode"]) {
  if (mode === "pace") return at;
  const mapped = at <= story.turn ? 50 * at / story.turn : 50 + 50 * (at - story.turn) / (100 - story.turn);
  return Math.ceil(mapped - 1e-8);
}

export function pairStops(state: PairState) {
  const timeline = [state.left, state.right].flatMap(id => stories[id].beats.map(beat => beatPosition(stories[id], beat.at, state.mode)));
  return [...new Set([...timeline, 100])].sort((a, b) => a - b);
}

export function parallelHash(state: PairState) {
  return "#pair=" + [state.left, state.right, state.mode, state.progress].join(".");
}

export function readParallelHash(hash: string): PairState | null {
  const match = /^#pair=([a-z]+)\.([a-z]+)\.(turn|pace)\.(\d{1,3})$/.exec(hash);
  if (!match) return null;
  const [, left, right, mode, progressText] = match;
  const progress = Number(progressText);
  if (left === right || !Object.hasOwn(stories, left) || !Object.hasOwn(stories, right) || progress > 100) return null;
  return { left: left as StoryId, right: right as StoryId, mode: mode as PairState["mode"], progress };
}
