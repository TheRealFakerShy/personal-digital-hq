import type { LifeNote } from "@/lib/life-notes";
import { linkagePath } from "@/lib/linkage-atelier";

export const linkageNotes: LifeNote[] = [
  { slug: "keep-the-lengths", date: "2026-12-06", motif: "tools", href: "/life/notes/keep-the-lengths", nextPath: linkagePath, keywords: "linkage geometry coupler constraint drawing 连杆 几何 描点 约束 绘图",
    en: { category: "Making / Relationships", title: "Keep the lengths", deck: "A moving line can begin with a few things held still.", facts: ["Four rigid bars", "An original drawing studio", "6 December 2026"], paragraphs: [
      "A point moves across the drawing, but it does not choose every position freely. A few lengths stay fixed. The line appears from the relations those lengths leave available.",
      "In Linkage Atelier, the ground holds two pivots still. One bar turns, another carries the pen, and the final bar closes the chain. The drawing is a record of their agreement at each position.",
      "Moving the pen offers a useful first edit. The mechanism can keep its lengths while a different point travels with the floating bar. Its trace changes even though the bars still make the same motion.",
      "Changing a bar asks another question. It can reshape the available movement itself, not only the point that records it. A complete turn can become a smaller arc, or a previously reachable position can disappear.",
      "A pinned version makes those choices easier to read. Both paths share a scale, while the saved bars stay at their recorded angle. A difference can then be followed back to the particular length or offset that changed.",
      "The small pleasure of the studio comes from keeping those relationships visible. A line can be delicate and surprising while still showing how it was made. The constraints are part of its character.",
    ], takeaway: "Keep the relationships with the drawing, and a change becomes easier to understand.", nextLabel: "Give a linkage a turn" },
    zh: { category: "动手创造 / 关系", title: "把长短留住", deck: "一条会动的线，可以从几处不变的关系开始。", facts: ["四根刚性连杆", "原创机构绘图台", "2026 年 12 月 6 日"], paragraphs: [
      "描点在画面里移动，却不能自由选择每一个位置。几段长度保持不变，线条就从这些关系允许的地方，慢慢走了出来。",
      "在连杆画坊里，固定杆把两个支点留在原处。一根杆负责转动，一根杆带着描点，最后一根杆把链条闭合。图案记录的，是它们在每一个位置达成的关系。",
      "移动描点，是很适合先试的一次编辑。机构可以保留原来的杆长，让另一个点随中间杆一起走。杆仍然按同样的方式运动，轨迹却已经变了。",
      "改变杆长，问的又是另一个问题。它可能改写机构本身能走到哪里，而不只是改换记录运动的那个点。整圈转动可能缩成一段弧，原本能到达的位置，也可能消失。",
      "固定一版放在旁边，这些选择就更容易读懂。两条轨迹共用比例尺，参照机构停在保存时的角度。看见差异以后，还能回头找到究竟是哪段长度、哪次偏移发生了变化。",
      "这个小画坊的乐趣，就在于把关系留在眼前。线条可以轻巧、出人意料，也仍然交代自己是怎样画成的。那些约束，本来就是它性格的一部分。",
    ], takeaway: "把关系和图案一起留下，变化才更容易被理解。", nextLabel: "去连杆画坊转动一套机构" },
  },
  { slug: "the-gap-in-the-path", date: "2026-12-06", motif: "practice", href: "/life/notes/the-gap-in-the-path", nextPath: linkagePath, keywords: "linkage closure circle intersection unreachable geometry 连杆 闭合 圆 交点 不可达 几何 空档",
    en: { category: "Making / Observation", title: "The gap in the path", deck: "A position that cannot close belongs in the drawing's record.", facts: ["Reachable input ranges", "Explicit missing intersections", "6 December 2026"], paragraphs: [
      "A slider can move through a complete range even when the mechanism cannot follow it. That difference is easy to hide if a picture always finds some way to keep its bars connected.",
      "The linkage studio leaves the missing position visible. If its construction circles do not intersect, the moving joint is absent. The input bar and circles remain, together with the distance by which they miss.",
      "The gap can divide the input into separate arcs. A drawing point may leave a trace on each side, but joining those traces with a line would invent positions the geometry never supplied.",
      "There is another kind of uncertainty when the two circles coincide. They allow many joint positions instead of choosing one. A small change of input angle can restore a particular intersection on the selected side.",
      "The exports keep those distinctions. A CSV row can say that no unique point was found and leave its coordinates empty. A diagram can keep a gap instead of filling it with a convenient stroke.",
      "Keeping an absence may feel like a small decision. It makes the next edit clearer, though. A longer bar, another angle or a different assembly can be tried against the place where the previous version stopped.",
    ], takeaway: "Leave the missing positions visible so the next change has something precise to answer.", nextLabel: "Inspect the reachable ranges in Linkage Atelier" },
    zh: { category: "动手创造 / 观察", title: "轨迹里的空档", deck: "不能闭合的位置，也应该留在图案的记录里。", facts: ["输入角的可达区间", "明确保留无交点位置", "2026 年 12 月 6 日"], paragraphs: [
      "滑块可以走过完整范围，机构却未必跟得上。如果画面总能想办法让几根杆连在一起，这个区别就很容易被藏掉。",
      "连杆画坊把缺失的位置留了出来。两个辅助圆没有交点时，动关节就不出现。输入杆与辅助圆仍在旁边，也写着它们还差多远才能碰到。",
      "这段空档，可能把输入角分成互不连通的两段弧。描点可以在两侧分别留下轨迹，但若直接连起来，就会画进几何从未给出的位置。",
      "两个圆完全重合时，又是另一种不确定。它们允许许多关节位置，却没有选定其中一个。输入角稍微移开一点，所选一侧就可能重新得到明确的交点。",
      "导出的记录也保留这些区别。CSV 的一行可以写明没有唯一位置，让坐标留空；图案里也可以保留缺口，不必补上一笔方便的连线。",
      "留下一个空缺，似乎只是很小的决定。不过下一次编辑，会因此清楚一点。加长一根杆、换一个角度，或试另一侧，都能对照上一版究竟停在了哪里。",
    ], takeaway: "让缺失的位置留在眼前，下一次修改才有明确的回应对象。", nextLabel: "去连杆画坊查看可达区间" },
  },
];
