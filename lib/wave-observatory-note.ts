import type { LifeNote } from "@/lib/life-notes";
import { wavePath } from "@/lib/wave-observatory";

export const waveNote: LifeNote = {
  slug: "when-a-wave-returns", date: "2026-12-05", motif: "tools", href: "/life/notes/when-a-wave-returns", nextPath: wavePath,
  keywords: "wave observatory interference reflection probe time signal 波场 观察室 干涉 反射 探针 时间 信号",
  en: {
    category: "Making / Signals", title: "When a wave returns", deck: "A small probe gives a passing pattern a history.",
    facts: ["Six original wave studies", "A browser-based numerical experiment", "5 December 2026"],
    paragraphs: [
      "An expanding ring is easy to follow until it meets something. A wall sends part of the story back towards its beginning. An opening lets another part continue. At a point between them, the field contains arrivals from more than one route.",
      "A single image holds those routes together at one instant. It can show a bright band and a quiet patch, but it cannot explain whether the quiet patch has always been quiet. The next frame may put a crest there. A second source may keep cancelling it.",
      "The probes in Wave Observatory keep one position still while time advances. Their lines record the field from the beginning, including the quiet interval before a wave arrives. Moving a probe asks a new question of the same experiment. Its entire history is recomputed at the new place.",
      "The distinction matters when the field becomes busy. The returning wave can overlap a later outward wave. Two sources can reinforce at one point and cancel at another. Comparing two probe records helps separate a change in arrival from a change in magnitude.",
      "Drawing a barrier changes the available routes, so the experiment begins again. Changing the colour does not. Those two kinds of edit deserve different treatment: one changes the conditions that produced the record; the other changes how the same record is seen.",
      "What I want to keep after watching the animation is the possibility of asking again. A time step, a barrier layout, a source period and two positions are enough to return to the same field. The image gives an impression. The trace lets the question continue.",
    ],
    takeaway: "Keep a position still, let time pass and listen for the paths that return.", nextLabel: "Place two probes in Wave Observatory",
  },
  zh: {
    category: "动手创造 / 信号", title: "一阵波返回的时候", deck: "一枚小小的探针，让路过的图案有了自己的时间。",
    facts: ["六组原创波场场景", "浏览器中的数值实验", "2026 年 12 月 5 日"],
    paragraphs: [
      "向外展开的圆环，起初很容易追踪。遇到屏障之后，一部分波返回来，一部分从开口继续前进。夹在两者之间的某个位置，开始同时接收从不同路径到来的变化。",
      "一张图把这些路径压在同一时刻。它能显示一条明亮的波带、一块安静的区域，却不能单凭这一刻说明，那块地方是不是一直安静。下一帧，波峰可能就到了；另一个波源，也可能一直在那里制造抵消。",
      "波场观察室中的探针，让一个位置固定下来，让时间继续走。曲线从实验开始记录，也保留波到来前那段平静。移动探针，是向同一场实验提出一个新问题；新位置的完整记录，会重新算一遍。",
      "波场变得热闹时，这一区分尤其有用。返回的波，可能撞上后来向外传播的波；两个波源，也可能在一处增强，在另一处抵消。把两枚探针的记录并排看，才能慢慢分清，究竟是到达变早了，还是幅度变大了。",
      "画一段屏障，改变了可以通行的路径，实验便从头开始。换一种颜色则不用。前一种编辑改变记录产生的条件，后一种编辑改变看待同一段记录的方式，处理它们的方法也应有所不同。",
      "动画看完之后，我想留下的是再问一次的可能。一个时刻、一张屏障布局、一个波源周期和两个位置，就足以回到同一片场中。图像留住印象，记录让问题继续。",
    ],
    takeaway: "固定一个位置，让时间经过，再看那些路径如何返回。", nextLabel: "去波场观察室，放下两枚探针",
  },
};
