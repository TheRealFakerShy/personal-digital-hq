import type { LifeNote } from "@/lib/life-notes";
import { photonPath } from "@/lib/photon-relay";

export const photonNote: LifeNote = {
  slug: "one-turn-further", date: "2026-12-05", motif: "tools", href: "/life/notes/one-turn-further", nextPath: photonPath,
  keywords: "photon relay mirror splitter puzzle shortest route replay 光子 接力 反射镜 分束片 解谜 最少步数 回放",
  en: {
    category: "Making / Play", title: "One turn further", deck: "A small change is easier to understand when its path remains visible.",
    facts: ["Eight original light-path puzzles", "A layout editor and exact orientation search", "5 December 2026"],
    paragraphs: [
      "A mirror offers a very small choice. One diagonal or the other. Turn it once and the beam goes somewhere new. The choice looks local, but its result may arrive at the far side of the room.",
      "Photon Relay begins with that small choice and gradually adds branches. A splitter keeps a straight path while opening another. A receiver can light up while another remains dark. Success asks for one arrangement that works for all of them at the same time.",
      "The interesting part is often the route that already works. Moving a shared piece may repair one branch and break another. Following the illuminated segments makes those dependencies visible. It gives a reason for leaving a mirror alone as well as a reason for turning it.",
      "The reference minimum comes from checking every allowed orientation. It counts changes from the current arrangement to a winning one. That makes a hint a concrete continuation: one piece, one turn, a smaller remaining distance. Asking for that continuation marks the run guided, while an independent attempt keeps its own best.",
      "A replay keeps the unsuccessful turns too. Moving back through them can reveal where a promising idea stopped helping. Turning again at an earlier frame creates a branch, so the next attempt can begin with a useful part of the previous one.",
      "The layout editor changes the question itself. Add a receiver, move an entrance or leave an unused mirror in a corner. The room gains a different set of possible answers. Sharing its opening gives somebody else a place to begin; sharing the replay gives them a way to follow the thinking.",
    ],
    takeaway: "Keep the path visible, and a local turn becomes something you can reason about.", nextLabel: "Turn a mirror in Photon Relay",
  },
  zh: {
    category: "动手创造 / 游戏", title: "再转动一次", deck: "当路径仍然看得见，一次小小的改变也更容易理解。",
    facts: ["八道原创光路关卡", "布局编辑与完整朝向搜索", "2026 年 12 月 5 日"],
    paragraphs: [
      "一面镜子给出的选择很小：这条斜线，或者另一条。转动一次，光便去了新的方向。动作发生在眼前，结果却可能落在房间的另一端。",
      "光子接力从这个小选择开始，再慢慢加入分支。分束片保留一条直行路径，同时打开另一条。一个接收点亮起时，另一个可能仍然暗着。通关需要的，是在同一套朝向中，让它们一起工作。",
      "有意思的地方，往往是那条已经接通的路。转动共享的元件，可能修好一条分支，却断开另一条。沿着亮线追过去，依赖关系便能被看见。于是，保持一面镜子不动，也和转动它一样，有了可以说明的理由。",
      "最少步数来自对全部允许朝向的检查：从当前局面出发，离某个可行布局还差几个元件。提示因此是一段具体的后续——一面镜子、一次转动、变小的剩余距离。请求这段后续时，记录会标为使用提示；独立尝试则保留自己的最好成绩。",
      "回放也留下没有奏效的转动。倒回去看，有时才能找到一个原本有希望的想法，是从哪里开始失去帮助的。在较早时刻再次转动，就从那里开始新分支。下一次尝试，因此可以带着上一次有用的部分出发。",
      "布局编辑器则改变问题本身。添一个接收点，换一个入口，或者在角落留一面用不到的镜子，这个房间就有了另一组可能的答案。分享开局，是给别人一个开始的地方；分享回放，是把一路如何思考，也留给他看。",
    ],
    takeaway: "让路径留在眼前，一次局部的转动，就有了可以推敲的来由。", nextLabel: "去光子接力，转动一面镜子",
  },
};
