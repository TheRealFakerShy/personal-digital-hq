import type { LifeNote } from "@/lib/life-notes";
import { fractalPath } from "@/lib/fractal-voyage";

export const fractalNotes: LifeNote[] = [
  {
    slug: "change-the-starting-point", date: "2026-12-06", motif: "tools", href: "/life/notes/change-the-starting-point", nextPath: fractalPath,
    keywords: "fractal Julia Mandelbrot parameter starting point orbit 分形 Julia 参数 起点 轨道",
    en: {
      category: "Making / Perspectives", title: "Change the starting point", deck: "One rule can be read from two different planes.", facts: ["Two linked complex planes", "An original interactive studio", "6 December 2026"],
      paragraphs: [
        "Two images sit beside each other. Their colours seem to belong to the same landscape, but the points in them stand for different things. On one side, a point chooses a parameter. On the other, it chooses a place to begin.",
        "Fractal Voyage keeps that distinction visible. The left plane starts each calculation at zero and changes c. The right plane holds c still and changes the starting point. Selecting a parameter changes an entire portrait; selecting a starting point opens one orbit inside it.",
        "A zoom is another kind of change. It moves the window closer to a smaller part of the same plane. It can reveal a fine border without changing the rule underneath. Keeping the selected parameter separate from the camera makes that difference easier to follow.",
        "The orbit notebook then returns the picture to a sequence. One complex number becomes the next, then another. A shape that looked like a single object becomes a set of particular steps, with a starting point and a stopping condition.",
        "The paired image is useful to keep, but the coordinates matter too. Without them, the next visit starts by looking for a resemblance. With them, it can begin at the same point and ask a different question.",
        "That is the small invitation behind the studio: hold one part still and change another deliberately. A new starting point, a different parameter or a closer window can each offer a new view, while keeping track of what actually changed.",
      ],
      takeaway: "Keep the parameter, starting point and window distinct, and a new view becomes easier to understand.", nextLabel: "Open both planes in Fractal Voyage",
    },
    zh: {
      category: "动手创造 / 视角", title: "换一个起点", deck: "同一条规则，可以从两幅不同的平面来读。", facts: ["两幅关联的复平面", "原创交互绘图室", "2026 年 12 月 6 日"],
      paragraphs: [
        "两幅图放在一起，颜色像是来自同一片景色，可图中的点，代表的却不是同一种东西。一边的点选定参数，另一边的点选定出发位置。",
        "分形远航把这个差别留在眼前。左图从零出发，逐点改变 c；右图把 c 固定下来，换不同起点继续计算。点选一个参数，会改变整幅形态；点选一个起点，则是在形态中展开一条具体的轨道。",
        "放大视角，又是另一种变化。窗口靠近同一平面里较小的一块地方，可能看见更细的边界，却没有因此改写下面的规则。让参数与镜头分开，才更容易跟上这两件事。",
        "轨道笔记再把图像还原成顺序。一个复数变成下一个，再变成另一个。原本像一个整体的形状，重新展开成有起点、有停止条件的一串步骤。",
        "双图值得保存，坐标也同样值得留下。少了它们，下次往往只能重新寻找相似的画面；有了它们，便能回到同一个位置，再问一个不同的问题。",
        "这也是这个绘图室想留下的小邀请：先固定一部分，再有意识地改变另一部分。换起点、改参数、靠近一点，都能带来新的观看方式；同时，也记得究竟改变了什么。",
      ],
      takeaway: "分清参数、起点与窗口，新的视角才更容易被读懂。", nextLabel: "去分形远航，打开两幅平面",
    },
  },
  {
    slug: "not-yet-escaped", date: "2026-12-06", motif: "tools", href: "/life/notes/not-yet-escaped", nextPath: fractalPath,
    keywords: "fractal iteration limit finite calculation uncertainty 分形 迭代 上限 有限 计算 未逃逸",
    en: {
      category: "Making / Observation", title: "Not yet escaped", deck: "A finite calculation has a useful way of saying “not yet”.", facts: ["Finite iteration budgets", "Raw samples and orbit records", "6 December 2026"],
      paragraphs: [
        "A dark pixel can look definite. It sits quietly inside a bright border, as if the image had already settled the question. The calculation behind it may simply have reached the limit chosen for that rendering.",
        "In Fractal Voyage, the stopping condition stays with the view. A point may cross the selected escape radius, or it may remain within it for the steps examined. The second observation deserves its full wording: no escape has been observed within this budget.",
        "Raising the limit asks the calculation to continue longer. Increasing image detail asks it to sample more starting positions. The two changes can both enrich an image, but they spend their work on different questions.",
        "Colour is a third choice. It makes the existing counts easier to follow or gives them another atmosphere. Changing it should preserve the underlying numbers. The sample export keeps those numbers beside their coordinates and the iteration limit.",
        "The orbit notebook is shorter by design. It keeps up to thirty-two steps so a sequence can be read, rather than making a table as large as the map's full budget. Its stopping condition is written separately.",
        "An image can remain beautiful while keeping that small qualification. A coordinate, a count and a limit make it possible to return, compute longer and see what changes. The uncertainty becomes part of the record instead of disappearing behind the colour.",
      ],
      takeaway: "Keep the count and its limit together; “not yet” is part of a useful observation.", nextLabel: "Compare iteration budgets in Fractal Voyage",
    },
    zh: {
      category: "动手创造 / 观察", title: "还没有逃逸", deck: "有限计算，也有一种值得保留的“还没有”。", facts: ["有限迭代上限", "原始采样与轨道记录", "2026 年 12 月 6 日"],
      paragraphs: [
        "一个暗色像素，很容易显得笃定。它安静地待在明亮边界里面，像是图像已经替我们把问题回答完了。可它背后的计算，也许只是走到了这次绘图选择的上限。",
        "在分形远航里，停止条件与视角放在一起。一个点可能越过所用的逃逸半径，也可能在已检查的步数里仍留在其中。后一种观察，需要把话说完整：在这次上限内，还没有观测到逃逸。",
        "提高上限，是让计算继续走得更久；提高图像精度，是去检查更多出发位置。两种变化都可能让图像更丰富，但它们把工作花在了不同的问题上。",
        "配色是第三件事。它让已有的记录更容易辨认，也可以换一种气氛，却不应改动下面的数值。采样导出把这些数值、坐标和计算上限放在同一份记录里。",
        "轨道笔记则有意保持较短。最多三十二步，是为了让一段顺序还能被读下去，而不是让表格长成整幅地图的预算。它的停止条件，也因此单独写明。",
        "保留这一点限定，并不妨碍图像好看。一个坐标、一个计数、一个上限，就让人能够回来，多算一会儿，再看看什么改变了。那些还没回答完的部分，也就没有被颜色悄悄盖过去。",
      ],
      takeaway: "把计数与上限一起留下，“还没有”也是有用观察的一部分。", nextLabel: "去分形远航，对照不同计算上限",
    },
  },
];
