import { directoryItems } from "@/lib/content-directory";
import type { Locale } from "@/lib/site";

export const conceptPath = "/explore/concept-routes";
export const conceptFeed = "/api/concept-routes.json";
type Copy = readonly [en: string, zh: string];
type Stop = readonly [id: string, heading: Copy, prompt: Copy];
type Topic = { id: string; label: Copy; question: Copy; stops: readonly Stop[] };

export const conceptRoutes: readonly Topic[] = [
  { id: "timing", label: ["Timing", "时机"], question: ["When is waiting worth it?", "什么时候值得等？"], stops: [
    ["qualifying-desk", ["Wait for clean air", "等一段干净空气"], ["Release the car one beat later. Does the gap ahead improve enough to justify losing warm-up time?", "晚一点放车。前车留下的空当，值不值得少一点暖胎时间？"]],
    ["strategy-review", ["Wait for rain", "等雨落下来"], ["Compare fitting wets under the safety car with stopping when rain begins. Locate the dry lap between them.", "比较安全车期间换雨胎与下雨后再换，找出夹在中间的那一圈干地。"]],
    ["fishing-window-lab", ["Wait for the next window", "等下一次鱼窗"], ["Replay the same plan and see how much of the window remains after setup.", "回放同一个出钓方案，看看做完前置后还剩多少时间。"]],
    ["shade-studio", ["Wait for the shade", "等影子移过来"], ["Find two departures for the same walk and compare the shaded distance.", "为同一条步行路线选两个出发时段，比较能走在阴影里的距离。"]],
  ] },
  { id: "thresholds", label: ["Thresholds", "门槛"], question: ["What changes just across the line?", "刚跨过那条线，结果会怎样？"], stops: [
    ["decision-cases", ["An amount on the boundary", "刚好达到审批金额"], ["Try 5,000 under strict and inclusive approval rules. Check the blank row as well.", "用 5,000 分别试一次「超过」和「达到或超过」，再看留空这一行。"]],
    ["bayes-lens", ["The evidence behind a signal", "一条信号背后的证据"], ["Keep test performance fixed and change the base rate before interpreting a positive result.", "先固定检测表现，再改基础发生率，看看怎样解读阳性结果。"]],
    ["season-run-in", ["One finishing place", "差一个完赛名次"], ["Change one result and inspect how the points trajectory moves.", "只改一场的完赛结果，看积分走势会怎样改变。"]],
    ["negotiation-room", ["The acceptance floor", "能接受的底线"], ["Change delivery or revision terms while holding the price. Check who can accept the new offer.", "固定报价，只改交期或修改次数，看看新条件能让哪一方接受。"]],
  ] },
  { id: "bottlenecks", label: ["Bottlenecks", "瓶颈"], question: ["Which step is everyone waiting for?", "所有人到底在等哪一步？"], stops: [
    ["queue-studio", ["Same arrivals, different queues", "同一批到达，不同的队伍"], ["Compare staffing configurations with the same jobs. Check the longest waits as well as the average.", "用同一批订单对照两种工位安排，同时查看长等待和平均等待。"]],
    ["service-flow", ["Follow one request", "跟着一个请求走"], ["Find the step where time accumulates after a handoff or rework.", "沿着一个请求往下追踪，找出交接或返工后耗时从哪一步开始累积。"]],
    ["project-loom", ["Change one dependency", "改一项前置依赖"], ["Shorten a noncritical task, then repeat the experiment on the critical path.", "先缩短一项非关键任务，再对关键路径上的任务做同样的调整。"]],
    ["race-weekend", ["Track position after the stop", "换完胎还要追谁"], ["Use the in-race forecast to compare position at the end of the next stint and at the finish.", "打开赛中推演，看看下一段结束和完赛时分别排在第几。"]],
  ] },
  { id: "evidence", label: ["Evidence", "证据"], question: ["What can this record actually tell us?", "手里的记录能回答什么？"], stops: [
    ["kopi", ["Read the underlying orders", "从订单记录开始"], ["Follow the link between a Monday meeting question and the prototype screen that addresses it.", "挑一个周一例会的问题，看原型用哪一屏、哪一列信息回答。"]],
    ["evidence-studio", ["Ask for one missing field", "补问一项缺失信息"], ["Compare two versions of the same question and note what evidence each needs.", "对照同一个问题的两种问法，记下各自需要补什么材料。"]],
    ["data-studio", ["Keep one chart honest", "检查一张图"], ["Filter a table, check which rows survive and compare the chart before and after.", "先筛一遍表格，核对哪些行留下了，再比较筛选前后的图。"]],
    ["telemetry", ["Check coverage before comparing", "先核对数据覆盖范围"], ["Read a time estimate alongside its available samples before comparing drivers.", "先把时间估计值和实际可用的样本一起读，再比较车手。"]],
  ] },
  { id: "iteration", label: ["Iteration", "迭代"], question: ["What happens if you change just one thing?", "每次只改一件事，会看得更清楚吗？"], stops: [
    ["circuit-workshop", ["Move one bend", "移动一个弯"], ["Alter a short section and compare the affected sector on a timed lap.", "只改一小段赛道，跑一圈计时，再检查受影响的分段。"]],
    ["orbit-studio", ["Change one ratio", "改一个转速比"], ["Keep the arm lengths fixed and explore how a frequency change affects closure.", "保持两根旋转臂的长度，只改频率，看轨迹怎样闭合。"]],
    ["mix-room", ["Change one layer", "换一层声音"], ["Keep the arrangement fixed and listen to before and after with one part changed.", "固定其他轨道，只改其中一层声音，再试听前后差别。"]],
    ["edition-atelier", ["Change the crop", "换一种裁切"], ["Compare two framings for a single image with the same text.", "固定图片与题字，只换裁切与构图，对照两版。"]],
  ] },
  { id: "handoff", label: ["Handoff", "交接"], question: ["What does the next person need to continue?", "交到下一位手里，还差什么？"], stops: [
    ["requirements", ["A rule someone can test", "别人能直接验收的规则"], ["Trace a request into a named field, an exception and an expected result.", "沿一条需求找到对应字段、异常处理和预期结果。"]],
    ["sustainable-education", ["A system someone can maintain", "有人接得住的维护工作"], ["Trace one design change through community use, building work and maintenance.", "沿一项设计变更，看社区使用、建筑工作和后续维护分别会变什么。"]],
    ["service-planning", ["A baseline someone can read", "别人看得懂的基准"], ["Find the cost plan and check what its progress numbers are meant to measure.", "找出成本管理计划，检查里面的进度数字衡量的是什么。"]],
    ["field-archive", ["A source someone can reopen", "别人能找回的原作"], ["Pick an item, check its context and follow its source before reusing it.", "挑一份档案，核对背景，沿原作入口再读一遍。"]],
  ] },
  { id: "entry", label: ["First steps", "第一步"], question: ["How do you help someone get started?", "怎样让第一次来的人知道从哪开始？"], stops: [
    ["brand-play", ["Play before learning the rules", "还不懂规则，也能先玩"], ["Compare the first things a newcomer can do through play, building and collecting.", "比较玩、搭建与收藏各自让新观众先做什么。"]],
    ["upclose", ["Begin with a conversation", "从一次会谈开始"], ["Build a brief around one question you want to ask someone doing the job.", "选一个真想问从业者的问题，从它出发生成会谈准备单。"]],
    ["exhibition", ["Start with a detail", "先看一个局部"], ["Pick a detail in one piece, then return to the complete image and see what you notice.", "点开一件作品的局部，再回看整幅，看看刚才忽略了什么。"]],
    ["singapore-chapter", ["Enter through a place", "从一个地方走进去"], ["Begin with a scene from everyday life, then follow its links into coursework and projects.", "先读一段日常，再沿着它走到课堂或项目。"]],
  ] },
  { id: "constraints", label: ["Constraints", "约束"], question: ["What can you change without breaking the rest?", "想改善一处，其他条件还能同时满足吗？"], stops: [
    ["gravity-sling", ["Reach each beacon", "经过每个航标"], ["Compare flight paths that share a starting point and see which constraints stop a run.", "从同一起点试两条飞行路径，找出哪项约束让这次尝试中止。"]],
    ["gear-lab", ["Respect the sync limit", "先看副本同步限制"], ["Compare two sets under the same level and duty rules.", "用同样的等级和副本规则比较两套装备。"]],
    ["urban-systems", ["Read the trade-offs on the frontier", "沿前沿看取舍"], ["Choose two greenway candidates and name what each gives up to improve the other measure.", "从绿道模型挑两个候选，说出分别牺牲哪项指标来改善另一项。"]],
    ["time-bridge", ["Find a whole shared window", "找一段完整的共同时间"], ["Move one city's availability and see whether the full meeting still fits.", "改一座城市的可用时段，看看整场会还放不放得下。"]],
  ] },
];

const destinations = new Map(directoryItems.map(item => [item.id, item]));

export function conceptStops(topic: Topic, locale: Locale) {
  const language = locale === "zh" ? 1 : 0;
  return topic.stops.map(([id, heading, prompt]) => {
    const destination = destinations.get(id);
    if (!destination) throw new Error(`Unknown concept destination: ${id}`);
    return { id, heading: heading[language], prompt: prompt[language], title: destination[locale][0], href: destination.href };
  });
}

export function conceptCatalogue() {
  return {
    version: 1,
    routes: conceptRoutes.map(topic => ({
      id: topic.id,
      en: { label: topic.label[0], question: topic.question[0], stops: conceptStops(topic, "en") },
      zh: { label: topic.label[1], question: topic.question[1], stops: conceptStops(topic, "zh") },
    })),
  };
}
