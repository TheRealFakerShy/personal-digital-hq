import type { LifeNote } from "@/lib/life-notes";
import { filmPath } from "@/lib/race-film-entry";

export const raceFilmNote: LifeNote = {
  slug: "two-clocks-at-the-timing-line",
  href: "/life/notes/two-clocks-at-the-timing-line",
  nextPath: filmPath + "#film-console",
  date: "2026-11-29",
  motif: "race",
  keywords: "Formula 1 race timing pit lap lap time cumulative delta historical race analysis F1 计时线 进站 累计时间差 圈速",
  en: {
    category: "Race notes / Timing",
    title: "Two clocks at the timing line.",
    deck: "The lap time tells me how quickly a gap can move. The cumulative time tells me how much of it is still there.",
    facts: ["Race Film Room / Three historical races", "Lap time, elapsed time and position", "Based on the Jolpica-F1 archive"],
    paragraphs: [
      "It is tempting to see a quicker lap after a pit stop and treat it as the move that decided the race. There are a few different clocks in that thought. One says how quickly the driver completed a lap. One says how long the whole race took to reach that crossing. The ordering at the line gives a third piece of evidence.",
      "The 2019 Hungarian Grand Prix puts those distinctions on the screen. Hamilton’s second stop is recorded on lap 48. At that crossing the calculated deficit to Verstappen is 3.138 seconds. One crossing later it is 19.231 seconds. The next question is how many laps remain for the change in pace to recover that time.",
      "One way to read the replay is to put the starting deficit beside the sequence of later lap differences. A quick lap matters more if it is followed by another one. The cumulative line always includes the ground lost on the stop lap. The lap-time line can show strong pace while the recorded order still shows the other car ahead.",
      "Singapore gives the replay another rhythm. On lap 20 many cars have a recorded stop. On lap 44 Hamilton and Russell are back in. Changing the selected driver while leaving the cursor on that lap helps show how the choice looks from the front of the field and from another car in the chase.",
      "There is also a trap in comparing two drivers by lap number. A lapped car finishes its 45th lap later in real time than a car on the lead lap. The comparison can still describe both routes to each car's 45th timing line. For the picture at a single instant, I would need a time-based view with every car aligned on the same clock.",
      "I like starting a replay with one question narrow enough to answer. How far did the gap move after the call? At which crossing did the order change? The table gives each number a place, and the chart makes it possible to see what happened between the two moments.",
    ],
    takeaway: "Keep the lost time, the later pace and the next crossing in view together.",
    nextLabel: "Compare the three races",
  },
  zh: {
    category: "赛车札记 / 计时",
    title: "计时线前，有两只钟。",
    deck: "单圈用时能告诉我差距缩得多快，累计用时才能告诉我还剩多少差距。",
    facts: ["围场回放台 / 三场历史正赛", "圈速、累计用时和过线名次", "依据 Jolpica-F1 历史记录"],
    paragraphs: [
      "进站后跑出一圈好成绩，很容易让人觉得刚才那一停决定了比赛。仔细想，里面其实有几种读法。一只钟记这圈用了多久，另一只从发车记到这次过线。两人谁先过线，又留下了名次这一项证据。",
      "2019 年匈牙利站很适合把这些读法摆开。汉密尔顿的二停记在第 48 圈。这一圈过线时，按累计用时他落后维斯塔潘 3.138 秒。下一次过线，差距变成 19.231 秒。接着该问的是，余下还有多少圈，可以把这些时间追回来？",
      "回放时，我会把刚进站后的差距，和后面的单圈差一圈圈摆在一起。一圈很快，接下来还能不能继续快，会影响它对整场的意义。累计用时始终带着进站圈损失的时间。就算圈速已经拉开，过线名次也可能还是对方在前。",
      "新加坡站的节奏又不一样。第 20 圈，多辆车在同一圈有进站记录。第 44 圈，汉密尔顿和拉塞尔第二次进站。保持光标在这一圈，换一位车手来看，就能把领跑组和追击者在同一阶段的节奏放在一起。",
      "按圈号对齐，也有一个容易忽略的地方。落后一圈的车，在现实时间里往往到更晚才完成自己的第 45 圈。拿它和头车的第 45 圈比较，能看各自跑到同一个圈数用了多久。要看某一瞬间全场分别在哪里，则要把所有车放回同一只时钟上。",
      "我喜欢带着一个范围很小的问题开始回放。那次进站之后，差距改了多少？究竟在哪条计时线上，前后顺序发生了变化？表格能把数字落到具体某一圈，曲线能把两个时刻之间发生的事接起来。",
    ],
    takeaway: "把已经丢掉的时间、后来跑出来的节奏和下一次过线，放在同一张桌上。",
    nextLabel: "回放三场比赛，换个圈次试试",
  },
};
