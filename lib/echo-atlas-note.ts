import type { LifeNote } from "@/lib/life-notes";
import { echoPath } from "@/lib/echo-atlas";

export const echoAtlasNote: LifeNote = {
  slug: "as-the-chart-lights-up", date: "2026-12-04", motif: "tools",
  href: "/life/notes/as-the-chart-lights-up", nextPath: echoPath,
  keywords: "Echo Atlas exploration information replay route sonar fog 回声 航图 海图 探索 信息 回放 声呐 航线",
  en: {
    category: "Making / Exploration",
    title: "As the chart lights up",
    deck: "A small sailing game leaves a record of the sea and a record of what could be known at each step.",
    facts: ["An original browser game", "Six fictional expeditions", "4 December 2026"],
    paragraphs: [
      "The first chart in Echo Atlas begins with a dock and a few visible neighbours. There is enough information to make a move, and much more still hidden. That small opening gives the next decision a shape: keep following the visible channel, or spend a sonar charge to learn about the junction ahead.",
      "The shoreline stays fixed throughout a voyage. Knowledge of it grows. Those are two different records worth keeping. A replay that immediately reveals the finished chart would make an earlier turn look unnecessarily cautious. Restoring the surveyed cells at each step preserves the question that was actually available then.",
      "The route planner follows the same boundary. It can find a shortest passage through surveyed water. It cannot quietly borrow a channel the vessel has never seen. This makes the plotted line useful without removing the need to explore. A scan can change the route because it adds information, even though nothing in the coast has moved.",
      "The debrief introduces a fully informed reference. It knows every channel, visits all three signals and finishes at the far dock. Its shorter distance helps locate a possible improvement. The exploration log supplies the missing context: which signal had been located, where supplies were spent and whether the next opening was visible at all.",
      "A rescue return makes the distinction tangible. It restores supplies and brings the vessel home while preserving the surveyed chart and recovered signals. The route has a break, which the drawing keeps as a break. The next attempt begins with something useful learned from the previous one.",
      "An exported voyage therefore keeps more than a final score. Its seed fixes the sea; its action log reconstructs the journey; its replay position lets someone else open the exact moment being discussed. The result is a small world that can be revisited with its uncertainty still attached.",
    ],
    takeaway: "Keep the view from the moment of the decision, then use the finished chart to ask a better next question.",
    nextLabel: "Survey your first channel in Echo Atlas",
  },
  zh: {
    category: "动手创作 / 探索",
    title: "海图逐渐亮起来",
    deck: "一款小小的航行游戏，同时留下海域的模样，以及每一步当时能够知道的事情。",
    facts: ["原创浏览器游戏", "六次虚构远航", "2026 年 12 月 4 日"],
    paragraphs: [
      "回声航图的第一张海图，从一座码头和几格可见的水道开始。这些信息足够迈出一步，更远处仍然藏着。下一个选择也因此变得具体：沿看得见的水道继续走，还是用一次声呐，先看看前方岔口？",
      "一次航行中，岸线始终固定，对岸线的了解却逐渐增加。这是两份值得分别保留的记录。回放如果从一开始就铺开完整海图，先前一次谨慎的转弯，看起来可能就很没必要。逐步恢复当时已经测绘的格子，才能留下那一刻真正面对的问题。",
      "航线规划也遵守同样的边界。它会在已测绘的水道里找最短路，不会悄悄借用小艇还没见过的通道。这样，规划线可以帮助驾驶，探索本身仍然有意义。声呐之后，海岸一寸没动，路线却可能改变，因为已知的信息增加了。",
      "返航复盘才引入看得见全图的参照。它知道每一条水道，依次经过三枚信标，再抵达终点。较短的里程能提示改进位置；航程记录则补上背景：当时发现了哪枚信标，补给花在哪里，下一个通口究竟有没有进入视野。",
      "救援返港把这件事变得更直观。小艇回到起点，补给补满，测绘和信标留下来。航线在这里发生了一次中断，画面也把它保留成中断。下一段路，便可以带着前一段积累的信息重新开始。",
      "所以，导出的航程会留下最终得分之外的东西。种子确定这片海，操作记录重建这一程，回放位置让另一个人直接打开正在讨论的那一刻。一个微小世界因此可以被重新走一遍，连同当时的不确定，也一起带回来。",
    ],
    takeaway: "保留做决定时的视野，再借完整海图，找到下一次值得追问的地方。",
    nextLabel: "去回声航图测绘第一段水道",
  },
};
