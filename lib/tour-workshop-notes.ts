import type { LifeNote } from "@/lib/life-notes";
import { routePath } from "@/lib/route-weaver";

export const tourNotes: LifeNote[] = [
  { slug: "the-way-back-counts", date: "2026-12-06", motif: "tools", href: "/life/notes/the-way-back-counts", nextPath: routePath, keywords: "tour route return nearest neighbour ordering 巡回 路线 返程 就近 顺序",
    en: { category: "Making / Decisions", title: "The way back counts", deck: "A convenient next stop can leave an inconvenient final leg.", facts: ["Closed planar tours", "Eight original stop fields", "6 December 2026"], paragraphs: [
      "A line reaches the next point, then the next. Each move can look sensible on its own. The shape of the complete journey becomes visible only when the last point is joined back to the first.",
      "Tour Workshop starts with that return already in the picture. A route can cross the page several times, but its total always includes the final edge. There is no unfinished tail outside the number beside the drawing.",
      "The nearest-next rule offers an appealing first answer. It looks at the unvisited stops and chooses the closest one. In a tight cluster, that can feel almost obvious. The remaining journey receives no vote at that moment.",
      "Moving the departure offers another way to look. The points can stay exactly where they were, while the quick method begins with a different set of immediate choices. An exact minimum for the same closed tour keeps its length; the quick answer may change.",
      "The small comparison is easier to read when the original is pinned. One route remains where it was, while another order takes shape on the same coordinate sheet. Their difference belongs to a visible decision rather than a changing scale.",
      "I like having the way home in that record. It gives a little more weight to a choice that looked easy at the beginning. A short next step can still be useful, and its eventual return can still be counted.",
    ], takeaway: "Include the return before deciding which next step has made the whole trip shorter.", nextLabel: "Arrange a closed tour" },
    zh: { category: "动手创造 / 选择", title: "返程也算在里面", deck: "下一站看起来很顺路，最后一段却可能绕得很远。", facts: ["平面闭合巡回路线", "八组原创站点", "2026 年 12 月 6 日"], paragraphs: [
      "一条线连到下一站，再连到下一站。每一步单独看，都可能很合理。直到最后一站重新连回出发点，整趟路的形状才完整出现。",
      "巡回工坊一开始就把返程画进去了。路线可以在纸面上来回穿过几次，旁边的总路程始终包含最后一段。没有一条还未算进去的尾巴，悄悄留在数字外面。",
      "就近访问法很容易让人愿意先试一次。它查看还没去过的站点，选出离当前最近的一站。在紧密的站点簇里，这个选择甚至显得理所当然。只是那一刻，后面的整趟路还没有参与比较。",
      "换一个出发站，又能多看出一点。站点位置完全没变，快速方法却从另一组眼前选择开始。对于同一条闭合巡回，精确最短路程不随出发站改变；快速方法给出的答案，却可能改变。",
      "把原版固定下来，比较就更容易读懂。一条路线停在原处，另一种顺序在同一张坐标纸上成形。差别来自眼前可以指出的选择，而不是画面换了一把尺。",
      "我喜欢把回去的那段路也留在记录里。这样，开头那个看起来很轻松的选择，就多了一点分量。下一步很短，仍然可以是个好选择；它后来要怎样返回，也仍然值得算清楚。",
    ], takeaway: "先把返程计入，再看下一步是否让整趟路更短。", nextLabel: "安排一条闭合巡回路线" },
  },
  { slug: "one-exchange-at-a-time", date: "2026-12-06", motif: "practice", href: "/life/notes/one-exchange-at-a-time", nextPath: routePath, keywords: "2-opt tour improvement local global replay exchange 巡回 改进 局部 全局 回放 换边",
    en: { category: "Making / Process", title: "One exchange at a time", deck: "A shorter line becomes more interesting when its changes remain visible.", facts: ["Actual 2-opt exchanges", "Saved orders and distances", "6 December 2026"], paragraphs: [
      "The final route can look reassuringly tidy. Several crossings have gone, a long detour has shortened, and the total is smaller. The finished picture does not say which change did what.",
      "The exchange replay keeps that intermediate work. It starts with a complete nearest-next tour, removes two connections and reverses the sequence between them. The stops stay in their positions while the order changes.",
      "Each accepted exchange saves some distance. That saving is written beside its resulting order, so it can be checked against the previous drawing. The record does not need a smooth morph between paths; the discrete change is the thing worth seeing.",
      "Eventually this particular local operation can find nothing shorter. That is a precise stopping point, though it does not by itself prove that every possible order has been exhausted. A small exact calculation offers a separate comparison.",
      "The same distinction belongs in an export. A drawing can show one selected step. A table can retain all the steps, with their orders and savings. Settings can keep enough information to edit the stops again, rather than only keeping the appearance of a result.",
      "I find that sequence more useful than a claim that the line has simply improved. It lets a visitor pause at a particular exchange, pin what is there and try another change. The process remains something to work with.",
    ], takeaway: "Keep each accepted change so a better result can also be inspected and continued.", nextLabel: "Replay a sequence of exchanges" },
    zh: { category: "动手创造 / 过程", title: "一次，换两段线", deck: "路线变短以后，也想知道它是怎样一点点变短的。", facts: ["实际发生的 2-opt 换边", "保留顺序与路程", "2026 年 12 月 6 日"], paragraphs: [
      "最终路线看起来可能很整齐。几处交叉消失了，一段长长的绕行缩短了，总路程也更小。可是只看最后的图，并不知道每一次修改究竟做了什么。",
      "换边回放把中间过程留了下来。它从完整的就近访问路线开始，取下两段连接，再反转中间的访问顺序。站点还在原处，改变的是怎样依次经过它们。",
      "每次被接受的交换，都节省了一点距离。减少量写在新顺序旁边，可以拿来和上一幅图对照。记录并不需要把两条路线平滑地变来变去；值得看的，恰好就是这次离散的改变。",
      "这种局部操作最后可能找不到更短的走法。这是一个明确的停点，却不能单凭它证明所有顺序都已比较完。小规模的精确计算，提供了另一份独立对照。",
      "导出时也应该保留这个区别。图像可以留下选中的某一步，表格可以保存每一步的顺序与减少量，设置则保留重新编辑站点需要的信息，而不只留下一张结果图。",
      "比起一句路线已经改善，我更愿意留下这串过程。访客可以停在某次换边，把当时的路线固定下来，再试另一种修改。过程仍然是可以继续动手的东西。",
    ], takeaway: "保留每次被接受的修改，结果才既能查看，也能继续改。", nextLabel: "回看一次逐步换边" },
  },
];
