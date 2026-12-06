import type { LifeNote } from "@/lib/life-notes";
import { cellPath } from "@/lib/cell-studio";
export const cellNotes: LifeNote[] = [
  { slug: "where-the-edge-belongs", date: "2026-12-07", motif: "tools", href: "/life/notes/where-the-edge-belongs", nextPath: cellPath, keywords: "Voronoi power diagram cell boundary neighbour centroid 分区 边界 邻近 种子 质心",
    en: { category: "Making / Neighbours", title: "Where the edge belongs", deck: "A small move can redraw more than the shape around one point.", facts: ["Eight original seed fields", "Nearest and power partitions", "7 December 2026"], paragraphs: [
      "The edge looks like a line belonging to a single shape. Move one of the points beside it, though, and the line answers to both sides. Its position comes from a comparison.",
      "Cell Studio starts with a square and a few seeds. Each place belongs to the seed with the smallest distance score. The outlines appear where neighbouring scores meet, clipped to the same sheet of paper.",
      "A radius offers another kind of edit. The seed can stay still while its score changes. An edge moves, an adjoining shape narrows, and a region can even disappear. Its seed remains in the list so the next change has somewhere to begin.",
      "The centroid marks a different point from the seed. It describes the area already received. Moving a seed there, then recomputing the regions, offers a sequence of small rearrangements rather than a single finished answer.",
      "A pinned version lets those rearrangements keep a clear reference. Both versions use the same coordinates. The earlier boundary does not move simply because a new version has been drawn beside it.",
      "I like that an outline can keep its relationships visible. The shape has a colour and a character, while its edge still tells something about the neighbours that helped put it there.",
    ], takeaway: "Keep the neighbours in view when trying to understand why an edge moved.", nextLabel: "Move a seed in Cell Studio" },
    zh: { category: "动手创造 / 邻近", title: "边界落在哪里", deck: "挪动一点，改变的可能不只是围着它的那一格。", facts: ["八组原创种子", "最近点与加权分区", "2026 年 12 月 7 日"], paragraphs: [
      "边界看起来像是某个形状自己的一条线。可把旁边的一个点挪开一点，就会发现，这条线同时回应着两边。它落在哪里，来自一次比较。",
      "分区画室从一张正方形纸和几颗种子开始。每个位置分给距离评分最小的种子。相邻评分相遇的地方，慢慢出现轮廓，再被裁切到同一张纸里。",
      "半径参数提供了另一种编辑。种子可以不动，参与比较的评分却改变了。边界移动，旁边一格变窄，某个区域甚至可能消失。种子仍在列表中，下一次修改还有明确的起点。",
      "质心标出的，又是与种子不同的一个点。它描述的是已经分到的这块面积。把种子移到那里，再重新分区，就得到一串细小的调整，而不是一次给出完成的答案。",
      "固定一版放在旁边，这些调整就有了清楚的参照。两版沿用同一套坐标，早先那条边界，不会因为新图已经画出来，就跟着挪动。",
      "我喜欢这种仍然看得见关系的轮廓。形状可以有自己的颜色和性格，它的一条边，也仍然透露着周围那些邻居怎样把它推到了这里。",
    ], takeaway: "想理解一条边为什么移动，也把它的邻居留在眼前。", nextLabel: "去分区画室移动一颗种子" },
  },
  { slug: "leave-room-between-pieces", date: "2026-12-07", motif: "practice", href: "/life/notes/leave-room-between-pieces", nextPath: cellPath, keywords: "mosaic inset seam extrusion STL CAD region tile 镶嵌 留缝 切片 挤出 分区 面积",
    en: { category: "Making / Space", title: "Leave room between pieces", deck: "A complete partition can become separate pieces without losing the original record.", facts: ["Original and inset areas", "Closed polygon extrusions", "7 December 2026"], paragraphs: [
      "The square is completely divided. Every region has neighbours, and their edges meet. Turning that picture into separate pieces introduces another question: where should a little room be left?",
      "The studio keeps the original partition first. It then moves each edge inward by half a seam. Two neighbouring pieces each give up a little space, leaving the requested gap between them.",
      "That change belongs to the piece rather than the original region. The area used to find a centroid stays where it was. The area that can be cut or extruded is measured separately.",
      "A very thin region makes the distinction visible. Its original area can remain positive while its inset piece vanishes. Filling that absence would make a tidier picture and a less accurate record.",
      "The relief uses the retained outlines and a chosen height. Its triangles can be taken into another tool, while the planar contours can travel separately. A change of format need not mean starting the geometry again.",
      "Leaving room gives the drawing another use without asking it to forget how it was divided. The full pattern and its separated pieces can stay beside each other, each with its own measurement.",
    ], takeaway: "Measure the original region and the piece you keep as two related things.", nextLabel: "Adjust the seams and inspect a relief" },
    zh: { category: "动手创造 / 空间", title: "给拼片留一道缝", deck: "分得完整的一幅图，也可以变成彼此留有距离的拼片。", facts: ["原区域与留缝面积", "闭合多边形挤出", "2026 年 12 月 7 日"], paragraphs: [
      "正方形已经被完整分开。每一格都有邻居，边界彼此相接。把这幅图变成独立拼片，又会多出一个问题：要在哪些地方，留下一点空间？",
      "画室先保留原分区，再让每条边向内退让半个缝宽。相邻的两片各退一点，中间就留出了所选的间隔。",
      "这个变化属于切片，不会改写原区域。用来寻找质心的面积仍然保留，能够拿去切割或挤出的那块面积，则另外测量。",
      "特别窄的区域，会把这个区别显出来。原面积仍然大于零，内缩后的切片却可能消失。补回那一点空缺，图案会更整齐，记录却不再准确。",
      "立体预览使用留下来的轮廓，再加上选定的厚度。它的三角面可以带到另一个工具里，平面轮廓也可以单独带走。换一种格式，不必让几何重新从头开始。",
      "留一道缝，让图案多了一种用途，也不必忘记它原来是怎样分开的。完整分区与分离拼片，可以继续放在旁边，各自保留一份测量。",
    ], takeaway: "原区域与实际留下的切片，是相关却需要分别测量的两件事。", nextLabel: "调整缝宽，查看立体切片" },
  },
];
