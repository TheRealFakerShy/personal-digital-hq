type Copy = { title: string; prompt: string; options: [string, string, string]; answer: string };
type Experiment = { id: string; category: "race" | "city" | "chance" | "work"; href: string; correct: number; en: Copy; zh: Copy };

export const experimentPath = "/explore/experiment-cards";
export const experiments: readonly Experiment[] = [
  {
    id: "cutoff", category: "race", correct: 0,
    href: "/formula-1/qualifying-desk?circuit=clock&release=61&prep=push#qualifying-controls",
    en: { title: "Across the line at 1:23", prompt: "Pit exit opens at 0:57. A 22-second out-lap begins at 1:01. The cutoff for starting a flying lap is 1:23. Can this lap count?", options: ["Yes, it starts on the cutoff", "No, it starts one second late", "Only if it also finishes by 1:23"], answer: "The clock governs when the flying lap begins. The car crosses the line at 1:23 exactly. Keep the release time fixed and switch to the 27-second out-lap to see the result change." },
    zh: { title: "1:23 压线开圈", prompt: "维修区出口 0:57 重开，你在 1:01 出站，出场圈用时 22 秒。开圈截止时刻是 1:23，这一圈能入榜吗？", options: ["能，刚好踩线开圈", "不能，晚了一秒", "要在 1:23 前跑完才算"], answer: "截止线管的是开圈时刻。赛车正好在 1:23 越线，可以入榜。保持出站时刻，换成 27 秒的出场圈，再看成绩会怎么变。" },
  },
  {
    id: "wets", category: "race", correct: 2,
    href: "/formula-1/race-weekend?circuit=metro&calls=manage.stay,manage.stay#weekend-console",
    en: { title: "Rain on lap seven", prompt: "Both plans reach lap six on mediums. It rains for the final six laps. With the same balanced pace, which plan finishes with less elapsed time in this simulation?", options: ["Stay on mediums", "They finish together", "Pit for wets at the start of lap seven"], answer: "The wet tyre pays back the stop over six rainy laps. The linked run starts from lap six. Run three laps on wets, undo the stint, then stay out and compare the lap-nine delta." },
    zh: { title: "第七圈下雨", prompt: "两套方案都用中性胎跑到第六圈，随后连续下雨六圈。两边都保持均衡节奏，在模拟里哪个方案完赛更快？", options: ["中性胎留在赛道", "两套方案用时相同", "第七圈开始时进站换雨胎"], answer: "六圈雨地能追回一次进站的时间。链接从第六圈结束处接着跑，先换雨胎跑三圈，再撤销这段改成留在赛道，对比第九圈用时差。" },
  },
  {
    id: "canopy", category: "city", correct: 1,
    href: "/life/shade-studio#shade-departures",
    en: { title: "Lunch under the canopy", prompt: "In the Singapore example, which route gains qualifying starts after the central canopy is added? The target is 20% shade and a 30-minute departure window at midday.", options: ["North walk", "Across the court", "South walk"], answer: "The diagonal crossing goes from zero to eleven qualifying starts. The other two routes stay at zero. Inspect plan B on the map and find where the shaded metres actually fall." },
    zh: { title: "午饭路上的连廊", prompt: "新加坡示例里，午间至少 20% 的步道要在阴影中，并且要有 30 分钟的出发弹性。加建中庭连廊后，哪条路新增了达标起点？", options: ["北侧步道", "斜穿庭院", "南侧步道"], answer: "斜穿庭院从 0 个增加到 11 个，南北两条路仍是 0 个。点开方案 B 的地图，看看多出来的阴影具体落在哪段路。" },
  },
  {
    id: "winter", category: "city", correct: 2,
    href: "/life/shade-studio?city=beijing&date=2026-12-21&minute=720&route=north&plan=tower&height=24&light=sun&cover=75&flex=45&hours=noon#shade-departures",
    en: { title: "Keep the winter sun", prompt: "On the Beijing winter north walk, you want 75% direct sun over a 45-minute departure window. How does adding the 24-metre tower change the number of qualifying starts?", options: ["It rises from zero to ten", "It stays at ten", "It falls from ten to zero"], answer: "The tower’s winter shadow cuts the ten starts to zero. Lower the tower a few metres at a time and see when the first qualifying start returns." },
    zh: { title: "给冬天留点太阳", prompt: "北京冬天的北侧步道，要求至少 75% 的路段晒得到太阳，且可在 45 分钟内任选时刻出发。加建 24 米高楼后，达标起点怎么变？", options: ["从 0 个增加到 10 个", "还是 10 个", "从 10 个降到 0 个"], answer: "冬日楼影让 10 个起点降到 0 个。逐步调低楼高，找出第一个重新达标的出发时刻。" },
  },
  {
    id: "prerequisite", category: "chance", correct: 1,
    href: "/gaming/fishing-window-lab?a=1,1,100,100,50,100#window-lab-title",
    en: { title: "The prerequisite comes up on the last cast", prompt: "In the fish window model, the prerequisite lands on the final action. When can the first Intuition attempt begin?", options: ["On the same action", "On the following action, after the window has closed", "Before the prerequisite lands"], answer: "Intuition opens on the next action. With only one action and guaranteed setup, the model puts all outcomes in the window-closed category. Set both prerequisite rates to 100% to try it." },
    zh: { title: "最后一竿才钓起前置鱼", prompt: "模型里，前置鱼在窗口最后一次行动才钓起来。鱼识下的第一竿什么时候能开始？", options: ["就在同一次行动", "下一次行动，那时窗口已经关了", "钓起前置鱼之前"], answer: "鱼识从下一次行动开始。把行动数设成 1，再把前置鱼咬钩率和钓起率都设成 100%，结果会全部落在「窗口先结束」。" },
  },
  {
    id: "independent", category: "chance", correct: 0,
    href: "/gaming/fishing-window-lab?a=2,1,100,100,50,100&windows=2#window-lab-title",
    en: { title: "Two chances at the same fish", prompt: "Each of two identical, independent windows has a 50% chance of success. What is the chance of landing the target at least once?", options: ["75%", "50%", "100%"], answer: "Missing both windows has a 25% chance. The remaining 75% covers one catch or two. In the lab, make setup certain and leave one target action at 50% success, then select two windows." },
    zh: { title: "同一条鱼，等两个窗口", prompt: "两次出钓条件相同、结果独立，单窗成功率各是 50%。至少钓到一次的概率是多少？", options: ["75%", "50%", "100%"], answer: "两次都空手的概率是 25%，剩下的 75% 包含成功一次或两次。可以在实验台让前置必成，只留一次成功率 50% 的目标鱼行动，再选两个窗口。" },
  },
  {
    id: "frontier", category: "work", correct: 2,
    href: "/work/urban-systems#greenway-gallery-title",
    en: { title: "Same performance, different cost", prompt: "In the greenway exercise, A and C both score 4. A costs 18 units less. You want to minimise cost and maximise the score. Which can you rule out?", options: ["A", "Both A and C", "C"], answer: "A delivers the same score for less. Read the original figure, then compare A with B. That pair trades cost against performance, so the decision needs another preference or constraint." },
    zh: { title: "表现一样，成本差 18", prompt: "绿道练习里，A 和 C 的表现都是 4 分，A 少花 18 个单位。目标是成本越低、表现越高越好，哪一个可以先排除？", options: ["A", "A 和 C 都排除", "C"], answer: "A 用更低的成本做到了同样的表现。接着打开原图比较 A 和 B。这一对各有优势，要加上预算或表现要求才能继续选。" },
  },
  {
    id: "path", category: "work", correct: 1,
    href: "/work/project-loom",
    en: { title: "Save two days on the shorter path", prompt: "Two parallel branches take ten and six days. Both have to finish before delivery. You save two days on the six-day branch. When is delivery now?", options: ["Day 8", "Day 10", "Day 4"], answer: "The ten-day branch still sets the finish date. Build two parallel branches in Project Loom and try shortening the long branch. Keep going until the other branch becomes critical." },
    zh: { title: "短的那条链再省两天", prompt: "两条并行的任务链分别需要 10 天和 6 天，两条都完成后才能交付。把 6 天那条缩短 2 天，现在第几天能交付？", options: ["第 8 天", "第 10 天", "第 4 天"], answer: "交付还是要等 10 天那条链。到项目编排台搭两条并行链，改短较长的那一条，看看什么时候另一条变成关键路径。" },
  },
];
