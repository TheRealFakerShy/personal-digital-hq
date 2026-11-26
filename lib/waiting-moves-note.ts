import type { LifeNote } from "@/lib/life-notes";
import { relayPath } from "@/lib/flow-relay";

export const waitingMovesNote: LifeNote = {
  slug: "where-the-wait-goes",
  date: "2026-11-27",
  motif: "handoff",
  href: "/life/notes/where-the-wait-goes",
  nextPath: relayPath,
  keywords: "workflow handoff queue bottleneck holding space Kopi qualifying FFXIV Singapore 交接 等待 排队 候队 咖啡店 维修区 换乘 高难",
  en: {
    category: "Systems / Field notes",
    title: "Where does the wait go?",
    deck: "A café counter, a pit-lane exit, a raid group and an interchange give four ways to look at the same question.",
    facts: ["Four connected examples", "Fictional teaching inputs", "27 November 2026"],
    paragraphs: [
      "A short line at the counter tells me where people are standing. To know what the line means, I also need to know who is still waiting, which step is keeping them there, and when they need to leave. Those questions survive a change of setting. A car waiting for release and a player waiting for a group to be ready each make a different part of the delay visible.",
      "The Kopi & Co case starts at the outlet-week level. Its records help identify an outlet worth looking into. To ask where an order gets stuck during lunch, I need a different view: when it arrived, when each station touched it, and whether there was room for the next handoff. In the illustrative run, speeding up intake leaves the last order at tick 36. Giving the same help to preparation brings that finish forward to tick 24.",
      "In a qualifying session, space and timing matter together. A pit exit can pause releases while the clock is still running. In the relay model, I can make the internal queue look tidier by widening the approach and spacing out releases. In one comparison, blocked handoffs fall from 21 ticks to zero and the last car still finishes at tick 31. Total waiting outside rises from 29 ticks to 46. The clock has moved somewhere easier to overlook.",
      "A practice group has a different finishing line. Seven ready players can be a good sign, and the pull still waits for the eighth. The model records every individual target alongside the time the last player clears. That makes it possible to distinguish a change that helps several people finish earlier from one that actually moves the start of the session.",
      "The interchange puts the same question in a physical space. A holding area can keep the walkway moving, which is useful on its own. For someone trying to make a connection, the deadline is on the next platform. I want to be able to see both the effect on the concourse and the effect on that onward journey.",
      "When I compare two runs, I start at the first time their results split. Which queue filled? Which job was still sitting at a desk? Did the next station have the help it needed? By the end I can name the place that absorbed the wait and decide whether moving it there helped the people doing the work.",
    ],
    takeaway: "Follow the handoff, then check the clock that matters to the person waiting.",
    nextLabel: "Replay the two runs in Flow Relay",
  },
  zh: {
    category: "系统观察 / 交接",
    title: "等候去了哪里？",
    deck: "咖啡店柜台、排位维修区、八人副本和换乘站。换四个场景，追问同一段等待。",
    facts: ["四个场景", "模拟采用原创教学数据", "2026 年 11 月 27 日"],
    paragraphs: [
      "柜台前的队短了，最先看出来的是人站在哪儿。要判断事情有没有变快，我还想知道谁在等、卡在哪一步，以及他们最迟什么时候得走。换成排位出站，或者等八人队做完准备，这几个问题依然管用，只是容易被看见的那段等待变了。",
      "Kopi & Co 的项目看的是门店周度数据，能帮人决定先查哪家店。要追午市的一张单，就得换成更细的记录：什么时候到，哪道工序接手，下游有没有空位。在实验台的样例里，接单台加人的方案，最后一单仍是第 36 拍完成。把同样的人手用在备餐，最后一单提前到了第 24 拍。",
      "排位出站同时受空间和时间约束。维修区出口暂停放车，计时却还在走。样例里，把每站候队位从一个增加到四个，放车间隔设成两拍，内部交接堵塞从 21 拍降到了零，最后一辆车还是第 31 拍完成。场外累计等待从 29 拍增至 46 拍。队伍确实变了样，一部分时间也移到了更容易忽略的地方。",
      "八人练习队看的是另一条终点线。七个人准备好已经是进展，开打还要等第八位。实验同时记个人是否按时和全队何时就绪。有人更早完成准备，和整队能更早开打，是两件可以分开看的事。",
      "到了换乘站，等待占据的是实实在在的一段空间。设置等候区，能让走廊更容易通行，这本身就有意义。对要赶下一班车的人，截止时刻却在另一侧的站台。我想把通道上的变化和那趟接驳一起看。",
      "对比两次回放时，我会先跳到结果开始分岔的那一拍。是哪处候队区先满？哪项任务做完了还留在原工位？下一站有没有人手？追到最后，就能说清是谁接住了这段等待，再判断这个变化对实际在等的人有没有帮助。",
    ],
    takeaway: "沿着交接往下看，最后回到等候者手里的那只表。",
    nextLabel: "在流程接力实验室回放两个方案",
  },
};
