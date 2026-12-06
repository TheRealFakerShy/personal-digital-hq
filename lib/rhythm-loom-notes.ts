import type { LifeNote } from "@/lib/life-notes";
import { rhythmPath } from "@/lib/rhythm-loom";

export const rhythmNotes: LifeNote[] = [
  { slug: "leave-a-little-silence", date: "2026-12-06", motif: "practice", href: "/life/notes/leave-a-little-silence", nextPath: rhythmPath, keywords: "rhythm music loop silence accent onset 节奏 音乐 循环 空白 重音 落点",
    en: { category: "Making / Listening", title: "Leave a little silence", deck: "A rhythm can change when one sound is taken away.", facts: ["Three independent loops", "Original synthetic voices", "6 December 2026"], paragraphs: [
      "A row of filled steps is easy to make. Every place can carry a sound, and every loop can stay busy. The more interesting edit is sometimes the small gap left between two onsets.",
      "Rhythm Loom makes those gaps visible. A short low drum, a dry snap and a glass-like bell have their own loops. Removing one hit lets the next sound arrive with a little more space around it.",
      "An accent changes that space in another way. It gives one existing onset more strength without moving its time. The same pattern can feel different when the emphasis falls somewhere else.",
      "Rotation keeps the intervals inside a thread and changes where they meet the other threads. It is a useful way to hear how much of a rhythm comes from a pattern, and how much comes from the sounds beside it.",
      "The score and the audio keep different parts of the experiment. The rings show the repeating arrangement. The timing strip shows how it unfolds in the selected window. The WAV lets that particular excerpt be heard again.",
      "There is no need to fill every step before keeping a version. A sparse pattern can leave enough room to hear the next choice. Sometimes the edit worth saving is simply the one less sound.",
    ], takeaway: "Leave enough space to hear what another onset changes.", nextLabel: "Weave a score in Rhythm Loom" },
    zh: { category: "动手创造 / 聆听", title: "留一点空白", deck: "少一个声音，也能改写一段节奏。", facts: ["三个独立循环", "原创合成音色", "2026 年 12 月 6 日"], paragraphs: [
      "把一排格子填满，其实很容易。每个位置都可以发声，每条循环都可以很忙。有时候，更值得试的编辑，却是两次声音之间留出来的一小段空白。",
      "节奏织机把这些空白画了出来。低鼓、短响与玻璃般的铃声，各有自己的循环。删去一个落点，下一次声音到来时，身边就多了一点空间。",
      "重音又以另一种方式改变这种关系。它不移动时间，只让原来的落点更有分量。同样一组声音，把强调放在别处，听起来也会不同。",
      "转动图案，则保留一条线内部的间隔，改变它与其他线相遇的位置。这样听下去，会更容易分辨：一段节奏的感觉，多少来自自身，又有多少来自旁边的声音。",
      "图像与音频，分别留下实验的不同部分。节奏环保存循环编排，时间线展开所选窗口，WAV 则让这一小段声音可以被再次听见。",
      "保存一个版本之前，不必把所有格子都填上。疏朗一点，才有空间听清下一个选择改变了什么。有时值得留下的编辑，就是少了那一个声音。",
    ], takeaway: "留出一点位置，才更容易听见下一次落点带来的变化。", nextLabel: "去节奏织机编一段声音" },
  },
  { slug: "when-loops-meet", date: "2026-12-06", motif: "tools", href: "/life/notes/when-loops-meet", nextPath: rhythmPath, keywords: "rhythm loop least common multiple listening window time 节奏 循环 最小公倍数 试听 窗口 时间",
    en: { category: "Making / Time", title: "When loops meet again", deck: "A short excerpt can sit inside a much longer return.", facts: ["Independent loop lengths", "A finite listening window", "6 December 2026"], paragraphs: [
      "Three loops begin together. One returns after three steps, another after five, and the last after seven. Their next shared starting mark is much farther away than the end of any one loop.",
      "The count is exact: one hundred and five shared ticks. That number describes when the three step-zero markers align. The sounds placed inside the loops can have their own shorter repetitions, and the aligned markers can still be silent.",
      "A listening window asks a different question. What happens in the next sixteen, thirty-two or sixty-four ticks? It can end while the longer relation is still unfolding.",
      "Keeping that boundary visible changes how the excerpt is heard. Its ending belongs to the chosen window. It need not pretend that every thread has arrived home at once.",
      "Swing adds another distinction. Delaying the second tick in a pair changes the spacing inside that pair while keeping its total time. The circular positions show step order; the unrolled strip shows the actual onset times.",
      "The two views belong together. One keeps the repeating structure, the other keeps a particular stretch of time. Saving both leaves a clearer invitation for the next visit: listen to this part, then keep going if you want to.",
    ], takeaway: "Keep the loop length, marker alignment and excerpt boundary beside one another.", nextLabel: "Listen to the loops in Rhythm Loom" },
    zh: { category: "动手创造 / 时间", title: "循环再相遇时", deck: "一小段试听，可以落在很长的一次重逢之前。", facts: ["各自独立的循环长度", "有限的试听窗口", "2026 年 12 月 6 日"], paragraphs: [
      "三个循环一起出发。一个走三格回来，一个走五格，另一个走七格。它们下一次共同回到起始标记，比任何一条线单独走完一圈都晚得多。",
      "这个数可以准确算出来：105 个共同拍点。它说的是三条环的起点何时重新对齐。里面的声音图案，可能更早重复；而起点对齐时，也未必都有声音。",
      "试听窗口问的则是另一个问题：接下来十六、三十二或六十四个拍点里，会发生什么？它结束时，更长的关系可能还在继续展开。",
      "把这个边界留在眼前，听法也会跟着改变。片段的结尾，属于这次选择的窗口。不必假装每一条线，都恰好在这里一起回到了家。",
      "摇摆量又添了一层区别。每对拍点中的后一格稍微晚一点，一对的总时长仍然相同。圆环画出格子的先后，展开的时间线则画出实际起音时间。",
      "这两幅视角适合放在一起。一幅保存重复的结构，一幅保存具体经过的一段时间。下次回来时，也就更清楚该从哪里开始：先听这一段，想继续，再往后走。",
    ], takeaway: "把循环长度、起点对齐与片段边界放在一起，时间关系才更清楚。", nextLabel: "去节奏织机听循环相遇" },
  },
];
