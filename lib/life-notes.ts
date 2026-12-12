import { finishNotes } from "@/lib/finish-notes";
import { cellNotes } from "@/lib/cell-studio-notes";
import { tourNotes } from "@/lib/tour-workshop-notes";
import { linkageNotes } from "@/lib/linkage-atelier-notes";
import { rhythmNotes } from "@/lib/rhythm-loom-notes";
import { fractalNotes } from "@/lib/fractal-voyage-notes";
import { photonNote } from "@/lib/photon-relay-note";
import { waveNote } from "@/lib/wave-observatory-note";
import { foundryNote } from "@/lib/form-foundry-note";
import { echoAtlasNote } from "@/lib/echo-atlas-note";
import { shiftGridNotes } from "@/lib/shift-grid-notes";
import { raceFilmNote } from "@/lib/race-film-note";
import { frameStudioNotes } from "@/lib/frame-studio-notes";
import { lastSignalNotes } from "@/lib/last-signal-notes";
import { deskNotes } from "@/lib/experiment-desk-notes";
import { districtNotes } from "@/lib/district-notes";
import { walkabilityNote } from "@/lib/walkability-note";
import { resilienceNote } from "@/lib/resilience-note";
import { waitingMovesNote } from "@/lib/waiting-moves-note";
import {upcloseNote} from "@/lib/upclose-note";
import type { Locale } from "@/lib/site";

type NoteCopy = { category: string; title: string; deck: string; facts: readonly [string, string, string]; paragraphs: readonly string[]; takeaway: string; nextLabel: string };
export type LifeNote = { slug: string; date: string; publishedAt?: string; keywords?: string; nextPath?: string; motif: "conversation" | "questions" | "market" | "walk" | "kitchen" | "tower" | "interface" | "air" | "tools" | "race" | "practice" | "handoff" | "cities" | "brief"; href: string; en: NoteCopy; zh: NoteCopy };

const notes: readonly LifeNote[] = [
  ...finishNotes,
  ...cellNotes,
  ...tourNotes,
  ...linkageNotes,
  ...rhythmNotes,
  ...fractalNotes,
  photonNote,
  waveNote,
  foundryNote,
echoAtlasNote,
...shiftGridNotes,
raceFilmNote,
...frameStudioNotes,
...lastSignalNotes,
...deskNotes,
...districtNotes,
resilienceNote,
waitingMovesNote,
walkabilityNote,
upcloseNote,
{
  "slug": "choose-the-problem-before-the-answer",
  "date": "2026-10-27",
  "publishedAt": "2026-10-27",
  "motif": "questions",
  "href": "/life/notes/choose-the-problem-before-the-answer",
  "nextPath": "/work/evidence-studio",
  "keywords": "NUS Singapore October problem framing strategy digital transformation evidence alternatives 新加坡 十月 问题选择 问题界定 数字化转型 证据 战略",
  "en": {
    "category": "Singapore / Choosing the question",
    "title": "Choose the problem before building the answer.",
    "deck": "As the final projects at NUS take shape, I keep returning to the step before a proposal: deciding which problem deserves the work.",
    "facts": [
      "October 2026 / NUS",
      "Problem framing, evidence and alternatives",
      "Written on 27 October"
    ],
    "paragraphs": [
      "The final projects at NUS have brought me back to a familiar temptation. A promising idea appears, and it is easy to start thinking about the interface, the technology or the presentation. I enjoy that part. Before getting too far into it, I want to be able to explain the problem in a sentence someone else can question.",
      "A broad theme gives a group somewhere to begin. It still leaves several decisions open: whose difficulty are we trying to understand, what is happening today, and what would improve if we addressed it? Writing those things down can reveal that we have been discussing several different problems under the same heading.",
      "I find it useful to separate three questions. Does the problem remain unresolved? Is it important enough to deserve attention? What evidence would help us judge whether our proposed response fits? Each asks for something different. A large market can explain why a subject matters, while still leaving the specific difficulty to investigate.",
      "Kopi gives me a concrete point of reference. Comparing outlet-week records can help decide which outlet to investigate first. Choosing a product change or arranging a roster takes more detailed material. Changing the question changes what I need to know, even when the dashboard looks equally complete.",
      "I also want to keep alternatives open a little longer. If a proposal depends on one particular tool, what happens when I set that tool aside? There may be a change in process, a clearer handoff or a smaller trial worth comparing. Having another plausible route makes me explain why I prefer the first one.",
      "Working in a group adds another useful check: can someone else restate the problem and still mean the same thing? We can agree on a topic while imagining different people, time horizons or outcomes. A short discussion of those differences can change which material we look for next.",
      "That is the part I want to carry from this stage of studying in Singapore into later work. I still want to build ambitious things. Choosing the question carefully gives that ambition a more concrete direction: a person to help, a difficulty to examine and a next step we can actually assess."
    ],
    "takeaway": "Name the difficulty clearly enough that the next person can help you examine it.",
    "nextLabel": "Try the question in the evidence studio"
  },
  "zh": {
    "category": "新加坡 / 先选清问题",
    "title": "先选清问题，再动手做。",
    "deck": "NUS 的期末项目逐渐成形，我又回到提方案之前的那一步：这次，究竟要把哪个问题做深？",
    "facts": [
      "2026 年 10 月 / NUS",
      "问题界定、证据与备选方案",
      "写于 10 月 27 日"
    ],
    "paragraphs": [
      "NUS 的几门期末项目，让我又遇到了一个很熟悉的冲动：有个想法听起来不错，就开始琢磨界面、技术和展示。我很喜欢把东西做出来。不过，在往前走太远之前，我想先把问题说成一句别人能够追问的话。",
      "一个大方向，可以让小组开始讨论。但还有几件事要接着说清：我们想理解谁的困难，现在发生了什么，解决以后又会有什么变化？把这些写下来，有时才会发现，大家一直在同一个标题下面谈着几个不同的问题。",
      "我现在会把三件事分开问：这个问题是否还没有解决？它是否重要到值得投入？又需要什么证据，才能判断我们提出的办法是否合适？这三问各有用处。市场规模很大，可以说明一个领域值得关注；具体卡在哪里，还得继续找。",
      "Kopi 给了我一个很具体的参照。门店周度数据，可以帮忙判断先去排查哪家店；要进一步调整产品或安排班次，就需要更细的材料。即使仪表盘看起来一样完整，问题换了，要知道的东西也会变。",
      "我也想让备选方案多留一会儿。如果暂时拿掉最先想到的那项技术，还能怎么做？也许可以改一个流程、把交接说清楚，或者先做一次小范围尝试。手里多一条说得通的路，反而更容易讲清为什么选择原来的方案。",
      "小组讨论里，还有一个很有用的检查：换一个人复述，意思是否仍然一样？大家可以同意一个主题，心里却想着不同的人、不同的时间范围和不同的结果。花一点时间把差别讲出来，接下来要找什么材料，也可能随之改变。",
      "这是我想从新加坡这一阶段的学习里，带到以后工作中的一件事。我仍然想做有想象力的东西。问题选得清楚，这份冲劲就有了更具体的方向：想帮谁、想弄清哪处困难，以及下一步做完之后，可以怎样判断。"
    ],
    "takeaway": "先把困难说清楚，让接手讨论的人知道还能怎样一起往下查。",
    "nextLabel": "去证据准备台，换一个问题试试"
  }
},

{
  "slug": "old-projects-new-questions",
  "publishedAt": "2026-10-25",
  "date": "2026-10-25",
  "motif": "questions",
  "href": "/life/notes/old-projects-new-questions",
  "nextPath": "/work/project-comparison",
  "keywords": "Cornell Ithaca NUS Singapore greenway bike portfolio methods comparison 康奈尔 伊萨卡 新加坡 国大 绿道 单车 项目 对读 方法",
  "en": {
    "category": "Singapore / Returning to earlier work",
    "title": "Returning to Ithaca’s coursework from Singapore.",
    "deck": "A greenway, a bike model and a new set of management questions. A present-day reading of projects from different stages of my education.",
    "facts": [
      "A reflection written in October 2026",
      "Cornell coursework / 2022–2023",
      "NUS projects / 2026"
    ],
    "paragraphs": [
      "Studying management in Singapore gives me another place from which to read my earlier systems-engineering work. Bringing those projects into this website, I want to leave more than a title and a finished image. A useful part of the record is the question behind it: what was being compared, which material made that possible, and where the work still needed another check.",
      "The greenway report begins with needs and turns them into design goals and evaluation measures. Looking at it now, I want to keep the diagrams beside the discussion of simulated inputs. Generating many candidates gives us something to compare; understanding what a performance measure represents is another part of deciding which candidate deserves attention.",
      "The Citi Bike report leaves a more uncomfortable result in view. Its implementation was incomplete, and the missing penalty terms mattered to the zero-relocation outcome. I want to keep that in the story. Returning to a formulation and asking whether the implementation expresses it can be more useful than presenting a result without explaining how it arose.",
      "Kopi & Co brings a related question into a management setting. Outlet-week records can help identify where to investigate. Choosing a product or arranging an actual roster requires a different level of detail. The greenway, bike and coffee projects are very different, but each gives me a concrete reason to ask what the available material can support.",
      "Another connection sits between Cherry Street and my F1 × LEGO Quick Take. One proposes a digital presence for a district; the other explores participation in a familiar sport. Reading them together, I can ask what someone new to the subject is invited to do first. The answer still has to fit the audience, place and kind of commitment involved.",
      "I do not need every project to become an example of the same method. I would rather put two beside each other and keep the differences visible. A check worth borrowing might be as small as tracing one need to a metric, naming the next owner of a change, or watching a first action before redesigning an entrance.",
      "The project reading desk is a way to make that return visible. Choose two projects, follow one perspective, then go back into their sources and processes. From Singapore, I can reopen work from Ithaca with questions I am still developing, while leaving the original dates, contributions and unfinished parts where a reader can find them."
    ],
    "takeaway": "Keep the useful question, then check what changes when it enters another setting.",
    "nextLabel": "Put two projects side by side"
  },
  "zh": {
    "category": "新加坡 / 回看早期作业",
    "title": "在新加坡，回看伊萨卡的作业。",
    "deck": "一份绿道报告、一个单车模型，还有读管理学之后继续追问的问题。把不同阶段的作业放在一起，再读一遍。",
    "facts": [
      "写于 2026 年 10 月",
      "康奈尔课程原作 / 2022—2023",
      "NUS 课程项目 / 2026"
    ],
    "paragraphs": [
      "来新加坡读管理学，也让我有了一个新的位置，回看早些年的系统工程作业。把这些项目重新放到网站上，我想留下的不只是标题和完成图，还有当时究竟在比较什么、用了哪些材料，以及接下来仍值得检查的地方。",
      "绿道报告从需求出发，把它们转成设计目标和评价指标。现在再读，我想把那些关系图与模拟输入的说明放在一起。生成很多候选方案，可以让比较有东西可看；指标里的“表现”究竟代表什么，则关系到哪些方案值得继续关注。",
      "Citi Bike 报告留下的结果，更需要解释。实现尚未完成，缺失的惩罚项影响了全零调度的结果。我愿意把这一部分也写进项目经历。重新核对模型表达和程序行为，弄清结果是怎样产生的，本身就是值得保留的工作。",
      "到了 Kopi & Co，相近的问题换了一个管理场景。门店周度记录，可以帮助决定先去哪里排查；具体调整产品或安排班次，还需要不同层次的资料。绿道、单车和咖啡门店差别很大，却都给了我一个具体理由，继续问现有材料到底能支持什么。",
      "Cherry Street 与 F1 × 乐高之间，又可以换一种读法。一个为街区提出线上呈现构想，一个讨论怎样让人参与熟悉的运动。放在一起，我会问：第一次来的人，先被邀请做什么？答案仍要回到各自的访客、场景，以及开始参与时需要投入的东西。",
      "我也不想把每个项目都讲成同一种方法的例子。更有意思的做法，是先把两个项目摆在一起，保留它们的差别。值得借用的检查，可能只是沿着一项需求找到指标，写清变更后由谁接手，或者先看一次实际操作，再改入口。",
      "项目对读台，就是把这种回看做得更具体的一次尝试。选两项经历，沿着一个问题比较，再回到各自的原作与过程。在新加坡，可以带着仍在发展的新问题，重新打开伊萨卡的旧作业；原来的时间、分工和未完成之处，也一起留下。"
    ],
    "takeaway": "把值得继续问的问题留下，再看换了场景之后，哪些条件需要重新核对。",
    "nextLabel": "选两个项目，放在一起读"
  }
},

{
  slug: "what-to-build-with-stronger-tools", date: "2026-10-24", motif: "tools", nextPath: "/work#work-case-connections-title",
  href: "/life/notes/what-to-build-with-stronger-tools", keywords: "NUS AI creativity capability October professional value 创造力 能力 工具 课堂 十月 新加坡",
  en: { category: "Singapore / A question about making", title: "What do I want to build with stronger tools?",
    deck: "Two questions from a NUS guest-speaker session on 22 October, revisited while continuing this website.",
    facts: ["22 October 2026 / NUS", "Creativity, capability and professional value", "A reflection written on 24 October"],
    paragraphs: [
      "In a NUS guest-speaker session on 22 October, we were asked what defines professional value when a job title no longer tells the whole story of what someone can do. I spoke about creativity: coming up with useful ideas, connecting them to a goal and thinking about the value they might create over time.",
      "I want to keep the useful part of that answer in view. An interesting idea still needs a purpose. What problem does it help with? Who might use it? How would I tell whether the result is worth keeping? Those questions give creativity something concrete to work towards.",
      "Later in the session, I asked another question. As AI and the baseline capabilities it makes available grow stronger, what happens to the expectations placed on someone entering a field or moving into a different role? I brought it up as an open question. Better tools make more things possible, and they also change what people may expect to see.",
      "This website gives me a place to explore that tension through something I can actually make. An original project can sit beside an explanation of the choices behind it. A small interactive exercise can let a reader change an assumption and inspect the result. I can keep returning to the question of what each addition helps someone understand or do.",
      "Kopi gives that question a specific form. A detailed interface invites attention, but the records behind it still determine which decisions it can support. In the greenway work, a diagram becomes more useful when the assumptions and limitations remain close enough to inspect. These are different projects, and both give me a reason to pay attention to the connection between an idea and what it can demonstrate.",
      "I want to keep building, while getting more deliberate about the next thing to build. For this site, that means giving a visitor a clear way in, something worth trying and a route back to the material behind it. Finishing a feature is one step; returning to see whether it earns its place is another."
    ], takeaway: "Choose something worth making, then make its value easier to inspect.", nextLabel: "Choose a project route" },
  zh: { category: "新加坡 / 关于动手做的一点想法", title: "工具更强以后，我想把什么做出来？",
    deck: "10 月 22 日 NUS 嘉宾分享里的两个问题，放到这个仍在不断生长的网站旁边，再想一遍。",
    facts: ["2026 年 10 月 22 日 / NUS", "创造力、能力与专业价值", "10 月 24 日回看"],
    paragraphs: [
      "10 月 22 日，NUS 的一次嘉宾分享里，我们谈到一个问题：当职位名称已经不能完整说明一个人能做什么时，专业价值从哪里来？我当时说到了创造力：主动产生想法，让想法对实现目标有帮助，也考虑它能不能带来更长远的价值。",
      "回看这段回答，我想把“有帮助”这件事再想具体一点。一个想法很有意思，还可以继续问：它回应了什么问题？谁会用到？做出来之后，怎样看它值不值得留下？有了这些问题，创造力也就有了可以落脚的地方。",
      "分享后半段，我又问了另一个问题。如果 AI 越来越强，大家借助工具就能做到的事情越来越多，那么刚进入一个领域、或转向新角色的人，会面对怎样的要求？我把它当作一个开放的问题来问。工具让更多事情成为可能，也会影响别人期待看到什么。",
      "这个网站，正好让我有一个可以边做边想的地方。项目原作旁边，可以放上当时怎样取舍的说明；一个互动练习，可以让读者改一项假设，自己看结果。每增加一项内容，我也可以继续问：它让人更容易理解了什么，又能用来做什么？",
      "Kopi 就给了我一个很具体的例子。界面里的内容再丰富，能够支持什么决定，仍然要回到背后的记录。绿道项目换了一个方向，一张关系图，连着假设和局限一起看，才更容易读明白。两个项目各有各的背景，也都让我愿意多检查一步：想法和它实际能说明的事情，联系得够清楚吗？",
      "我想继续做，也想越来越认真地选择下一件要做的事。放到网站上，就是让来的人容易找到入口，有值得亲手试的东西，也能回到相关材料继续读。把功能做完，是其中一步；过一阵再回来看看它是否有用，也同样值得花心思。"
    ], takeaway: "选一件值得做的事，再把它的价值做得更具体。", nextLabel: "选一条项目路线，接着看" },
},

{
  slug: "leave-room-for-the-reply", date: "2026-10-23", motif: "conversation",
  href: "/life/notes/leave-room-for-the-reply", keywords: "NUS leadership listening conversation October 新加坡 领导力 倾听 提问 交流",
  en: { category: "Singapore / Learning to listen", title: "Leave room for the reply.",
    deck: "Two moments in October: a question in a NUS classroom, and a small change I began to notice in group conversations.",
    facts: ["14 & 18 October 2026", "NUS / Class and group work", "A reflection written on 23 October"],
    paragraphs: [
      "In a NUS guest-speaker session on 14 October, I asked about Leadership DNA, career and life trade-offs, and whether passion and values change as we move through different stages. I had several connected questions in mind. I wanted to understand how someone makes those choices over time.",
      "Looking back, there are two parts to that kind of exchange. I can prepare what I want to ask, but I also need to leave space for an answer that takes the conversation somewhere I had not planned. The question gets us started; listening gives me something new to work with.",
      "Four days later, after a group call, I noticed a smaller change. I was still eager to contribute, but I was listening more and waiting for other people to finish before responding. It was a change in the rhythm of a conversation, and I was pleased to be noticing it in myself.",
      "I am interested in that combination: keeping the energy to speak while becoming more patient about when to do it. A thought can wait for a moment. Hearing the end of someone else's point may change what I want to say, or give me a more useful question.",
      "The negotiation experiences I have kept on this site give me another way to revisit this. In a classroom exercise, our team reflected on how much attention we had given to price. In Bugis, buying two bags became part of the offer. Looking for another person's priorities takes room in the conversation as well as preparation beforehand.",
      "This is one of the quieter things I want to remember from studying in Singapore. Alongside the presentations and finished assignments, there are habits I can pay attention to in the next discussion. For now, one is simple: let the other person finish, then see what I actually want to ask.",
    ], takeaway: "Make the question clear. Give the reply some room.", nextLabel: "Return to the negotiation reflection" },
  zh: { category: "新加坡 / 学着听完", title: "先听完，再接着说。",
    deck: "十月的两段小经历：一次 NUS 课堂提问，以及小组交流中，我开始留意到的一点变化。",
    facts: ["2026 年 10 月 14 日、18 日", "NUS / 课堂与小组交流", "10 月 23 日回看"],
    paragraphs: [
      "10 月 14 日，NUS 的一次嘉宾分享里，我问到了 Leadership DNA，也就是一个人领导方式中比较稳定的特质；还问了职业与生活之间怎样取舍，热情和价值观会不会随着人生阶段而变化。几个问题连在一起，我想知道的是：人在不同阶段，究竟怎样做这些选择？",
      "现在回看，这样一次交流，其实有两件事值得用心。我要把想问的事情讲清楚，也要给回答留出空间。对方可能会从一个我没想到的角度说起，听下去，原先的问题才有机会继续往前走。",
      "四天后的一次小组通话结束，我留意到了自己一个更小的变化。我还是很想参与讨论、表达意见，但也开始更多地听，等别人把话说完，再接着回应。这只是交流习惯上的一点变化，能在自己身上感受到它，我挺高兴的。",
      "我想继续保留这种愿意发言的劲头，同时对开口的时机多一点耐心。有个想法，可以先放一会儿。把别人的意思听完整之后，我想说的话也许会变，甚至会多出一个更值得问的问题。",
      "网站里留下的几段谈判经历，也让我有了可以对照的地方。课堂练习里，小组复盘过为什么谈着谈着，注意力越来越集中在价格上；Bugis 那次买包，买两个又成了报价的一部分。想知道别人真正看重什么，除了事先准备，也得在交流中给它一点空间。",
      "这也是我想记下来的新加坡学习生活。除了演示和交出去的作业，还有一些习惯，可以带到下一次讨论里慢慢练。眼下这个就很具体：先听对方说完，再想想，自己真正想接着问什么。",
    ], takeaway: "把问题问清楚，也把回答听完整。", nextLabel: "接着读课堂谈判复盘" },
},

{
  "slug": "ask-what-the-data-can-answer",
  "date": "2026-10-23",
  "motif": "questions",
  "href": "/life/notes/ask-what-the-data-can-answer",
  "keywords": "Kopi NUS BMS5212 framing evidence questions data granularity 问题 证据 粒度 数据 复盘 新加坡",
  "en": {
    "category": "Life / Returning to a project",
    "title": "Ask what the data can answer.",
    "deck": "After the Kopi presentation, I returned to the three management questions behind our three screens.",
    "facts": [
      "September 2026 / Kopi & Co",
      "October / Individual reflection",
      "A question before a recommendation"
    ],
    "paragraphs": [
      "The Kopi & Co exercise began with a very definite brief: a fictional COO, forty minutes, three decisions and exactly three screens. I liked having something concrete to build. There was also a question to ask before filling each part of the interface: did the records contain what that decision would require?",
      "In my early individual branch, one row described an outlet over a week. That made comparisons between outlets possible. If waste looked unusual, I could identify somewhere worth investigating. A product decision needed another level of detail: which products, with what sales, waste and margins?",
      "Labour raised a similar question. Weekly hours and an efficiency gap could help begin a discussion. To build a workable roster, I would also need to know when demand arrived, who was available, which skills were required and what service coverage had to be maintained. The next useful question became much more specific.",
      "At the 7 September presentation, I explained why outlet-level waste could not establish which product line to pull. Our team had built a fuller demonstration using synthetic product records. My separate branch kept its original data scope. Looking back, I want to keep the purpose and provenance of those versions easy to follow.",
      "For my October individual reflection, I returned to the experience using framing and reframing. Prioritising an investigation, specifying the evidence for an intervention, and demonstrating a future workflow are different tasks. Writing those alternatives down helped me see what a satisfactory answer would look like in each case.",
      "I also remembered the smaller audit questions. A complaint percentage could look dramatic because its starting rate was low. A priority change could leave the shortlist unchanged if no outlet triggered the relevant rule. Asking why the display looked that way was part of understanding the result.",
      "If I began the sprint again, I would write down the three decisions and the evidence each needs before building. Then I would separate the useful next action from the questions that still need an answer. Sometimes a shorter, more precise list gives the following conversation a better place to begin."
    ],
    "takeaway": "Ask which missing information could change the next action.",
    "nextLabel": "Try the evidence preparation studio"
  },
  "zh": {
    "category": "生活 / 演示之后，再看一遍",
    "title": "先问，这些数据能回答什么。",
    "deck": "Kopi 演示之后，我又回到三屏界面背后的三个管理问题。",
    "facts": [
      "2026 年 9 月 / Kopi & Co",
      "10 月 / 个人课程复盘",
      "先问清楚，再提出建议"
    ],
    "paragraphs": [
      "Kopi & Co 的课程任务一开始就很具体：一位虚构的 COO、四十分钟、三个决定，而且恰好要做三屏。我很喜欢这种有明确东西可以动手做的项目。只是每一屏开始填内容之前，还有一件事值得先想清楚：这些记录里，有没有作出那个决定所需的信息？",
      "我早期个人分支的数据，一行代表一家门店的一周。有了这些数据，可以比较门店，也可以找出浪费表现异常、值得去查的地方。要进一步谈具体产品，就得继续问：是哪款产品，销量、浪费和利润率分别怎样？",
      "人力也是类似的问题。周度工时和效率差距，能让讨论有一个起点。真正安排班次时，还得知道需求集中在哪些时段、谁能到岗、需要什么技能，以及服务至少要怎样保障。沿着这些条件问下去，下一步需要补什么，就具体了很多。",
      "9 月 7 日演示时，我解释过为什么不能从门店层面的浪费，直接判断应该撤掉哪条产品线。小组用合成产品记录做出了更完整的演示，我自己的分支则保留了最初的数据范围。现在回看，我仍然想把两版各自用来做什么、材料来自哪里，交代清楚。",
      "10 月写个人复盘，我又用问题框定与重构的方法，把这段经历重新想了一遍。优先调查哪里、采取措施前还要知道什么，以及怎样演示未来的工作流程，会把人带向不同的答案。把几种问法写下来，才更容易看清各自需要完成什么。",
      "也会想起一些看起来很小的检查。投诉百分比可能因为起点很低，显得格外夸张；改了优先级，如果没有门店触发对应规则，名单也可能不变。多问一句为什么会显示成这样，也是把结果真正看明白的一部分。",
      "如果重新开始那次冲刺，我想先把三个决定写下来，再逐项看看需要哪些材料。现有信息能支持的下一步先做起来，还缺的就继续问具体。有时，一张更短、更准确的清单，就能让后面的讨论更好推进。"
    ],
    "takeaway": "先问：补上哪条信息，可能改变下一步行动？",
    "nextLabel": "去证据准备台，亲手试一次"
  }
},
{
  "slug": "bugis-beyond-the-price",
  "date": "2026-10-23",
  "motif": "market",
  "href": "/life/notes/bugis-beyond-the-price",
  "keywords": "Bugis NUS negotiation bag quantity Singapore 谈判 武吉士 买包 数量 条件 新加坡",
  "en": {
    "category": "Life / A conversation in Bugis",
    "title": "S$25 to S$20. What changed besides the price?",
    "deck": "A bag, two buyers and a conversation after class. Looking back at a small negotiation in Bugis on 5 March 2026.",
    "facts": [
      "5 March 2026 / Bugis",
      "S$25 marked price → S$20 paid",
      "Two bags at S$20 each"
    ],
    "paragraphs": [
      "After class on 5 March, a classmate and I went to Bugis Market. A bag was marked at S$25. I took an active part in the bargaining, and the conversation became a small, satisfying part of the afternoon.",
      "The offers moved from S$25 to S$23, then S$22. We left and later returned. Eventually, we proposed buying two bags at S$20 each, and the seller accepted. The quantity was part of the offer, not a detail added afterwards.",
      "Before paying, I checked that the point-of-sale system showed S$20. That final check mattered to me: I wanted the amount we had agreed to be the amount I actually paid. The receipt and the bag made the result quite concrete.",
      "I was pleased with the reduction of S$5, or 20% of the marked price. It felt like a realistic result for this purchase. I did not need an extraordinary discount to enjoy having asked, tried another offer and reached an agreement.",
      "Looking back now, I notice how easily I could tell the story using only its first and last numbers. Yet buying two changed the offer too. The price is easy to remember; keeping the other condition in the account makes it a more useful experience to revisit.",
      "That gives me something to put beside the El-Tek classroom reflection. In that exercise, our team found itself concentrating heavily on price and restrictions. Bugis was a different setting, with a much smaller purchase, but it gives me another occasion to ask what the whole offer contains.",
      "I like keeping a story of this scale on the site. Studying in Singapore includes the coursework, and also afternoons after class when a familiar concept turns up in an ordinary conversation. A bag I bought can carry a small memory of both."
    ],
    "takeaway": "Remember the complete offer: the quantity belonged beside the price.",
    "nextLabel": "Read the El-Tek classroom reflection"
  },
  "zh": {
    "category": "生活 / Bugis 的一次小谈判",
    "title": "从 25 到 20 新币，改变的不只是价格。",
    "deck": "一个包、两位买家，还有课后的一段讨价还价。回看 2026 年 3 月 5 日在 Bugis 的小经历。",
    "facts": [
      "2026 年 3 月 5 日 / Bugis",
      "标价 25 新币 → 实付 20 新币",
      "买两个，每个 20 新币"
    ],
    "paragraphs": [
      "3 月 5 日下课后，我和同学去了 Bugis Market。看中一个标价 25 新币的包，我也积极参与了讨价还价。原本只是课后逛逛，后来倒多了一段很开心的小经历。",
      "价格从 25 新币谈到 23，再到 22。我们离开后又回来，最后提出买两个、每个 20 新币，卖方接受了。回想起来，买两个也是提议的一部分，和单独问一个包能不能卖 20 新币，条件并不一样。",
      "付款前，我特意确认收银系统里录入的是 20 新币。谈好的价格，最后也要落到实际支付上。看着小票，再拿到包，才觉得这件小事算是完整地办好了。",
      "省下 5 新币，相当于标价的 20%，我已经很满意。对这次购买来说，这是一个实际、也让人开心的结果。愿意开口，再试一次提议，最后谈成，不需要一个夸张的折扣才值得高兴。",
      "现在再讲，很容易只记住开头的 25 和最后的 20。但把数量也写下来，这次经历就完整了些。价格最容易记，其他条件也一起留下，日后回看才更有意思。",
      "它也让我想起 El-Tek 的课堂复盘。那一次，小组反思的是为什么讨论越来越围着价格和限制条件打转。Bugis 是另一种场景，金额小得多，却同样可以问一句：我们摆到桌面上的，到底是一套怎样的条件？",
      "我很愿意在网站里留下这样的小事。来新加坡读书，当然有课程和项目，也有下课之后的普通下午。课堂上聊过的概念，偶尔就出现在一次日常对话里；买回来的包，也顺便装下了一点那天的记忆。"
    ],
    "takeaway": "记住最后的价格，也把当时谈妥的数量条件一起留下。",
    "nextLabel": "再读 El-Tek 的课堂谈判复盘"
  }
},
  {
    slug: "giving-an-idea-a-shape", date: "2026-10-23", motif: "brief", href: "/life/notes/giving-an-idea-a-shape",
    keywords: "creative brief art revision Hrothgar Manaward Kopi tower requirements 创作 要求 硌狮族 魔罩 咖啡 纸塔 需求",
    en: {
      category: "Life / Making and revisiting", title: "Give an idea enough shape to work with.",
      deck: "A lecturer, a shield and a classroom tower. Looking back at the small conditions that make an idea easier to develop.",
      facts: ["Character and setting", "A detail worth revising", "A present-day reflection"],
      paragraphs: [
        "When I asked for a Hrothgar black mage imagined as a lecturer, the role gave the image a place to begin. There could be a robe and a staff, but also a room, a gesture and something being demonstrated. A character becomes easier to imagine when there is a reason for the objects around them.",
        "The catfish mage kept some of that scholarly setting and changed the mood. The point of the two images is partly the pleasure of trying another direction. I can enjoy the elaborate costume and the little luminous companions, then come back and ask which details make this particular character feel coherent.",
        "The battle image brought a more specific request: adjust the area-tankbuster marker and make the black mage's Manaward visible. Those were small parts of a busy composition, yet they mattered to the scene I wanted. Bringing a reference back into the discussion made the next revision more concrete.",
        "Looking at these images now, I see a useful connection with project work. The Kopi & Co prototype starts from questions a Monday meeting needs to answer. A useful brief gives the next person something to work with: a question, a constraint, an example, or a detail they can actually check. The images and the prototype make that idea visible in very different ways.",
        "The classroom tower supplies another kind of check. Our recorded result was 21 cm; the chosen option had a 30 cm target and three eggs. A measurement gives a conversation something definite to return to. I can remember enjoying the group challenge while still keeping the target and result clear.",
        "I want this website to leave room for that kind of looking back. A full image is enjoyable on its own. Beside it, a short note can explain what I asked for and what a particular detail contributes. A project can show its original material, then offer a tool that lets someone try a related question. Both invite a closer look.",
        "That is also how I want to keep improving the site: notice the part that feels vague, give it a more definite form, then see how it works in the whole page. Some revisions will be about language, others about an image or an interaction. The worthwhile ones make it easier to understand what caught my attention in the first place."
      ],
      takeaway: "A role, a reference or a measurable condition can give the next revision somewhere to start.", nextLabel: "Read the three images more closely",
    },
    zh: {
      category: "生活 / 创作与回看", title: "让一个想法，变得足够具体。",
      deck: "一位讲师、一层魔罩，还有课堂上的纸塔。回头看，许多想法都是从一个具体要求开始，才慢慢有了形状。",
      facts: ["角色与场景", "值得再改的细节", "此刻的回看与联想"],
      paragraphs: [
        "当时想让硌狮族黑魔法师成为一位讲师，这个身份给画面找到了起点。除了长袍和法杖，还可以继续想：他在哪里，正在做什么，手里的魔法又是在演示什么？周围的道具有了用途，角色也就更容易想象了。",
        "换成鲶鱼法师，学者气息还在，氛围却轻快了很多。尝试另一个方向本身就很有趣。我会先看繁复的服装、发光的小伙伴，再回来琢磨：哪些细节让它们像是属于同一个角色？",
        "战斗场景的要求更具体一些：调整范围死刑标记，把黑魔法师的魔罩表现出来。在一幅很热闹的画里，它们只占一部分，却关系到我想表达的那个瞬间。后来再拿参考图继续讨论，下一次要改哪里，就更清楚了。",
        "现在回看这些图，我会想到做项目时的一些问题。Kopi & Co 的原型要从周一会议需要回答的问题出发；创作要求也需要让接下来动手的人有据可依。可以是一个问题、一项限制、一张参考图，或者一个能够核对的细节。题材差得很远，但想法怎样变得具体，倒是可以放在一起琢磨。",
        "课堂上的纸塔，又提供了另一种检验方式。我们记录的结果是 21 厘米，所选方案的目标是 30 厘米、三枚鸡蛋。有了测量，回看时就有明确的东西可以对照。我可以很喜欢大家一起动手的过程，也把目标和结果记清楚。",
        "我希望这个网站也能容下这样的回看。先看一幅完整的画，再读旁边的几句说明，知道我当时提出过什么要求、某个细节又给画面添了什么。先翻一份项目原作，再用一个小工具试试相关的问题。多留一点过程，读的人就能多走进去一步。",
        "接下来继续改网站，我也想沿着这个方向走：发现一处还不够清楚的地方，把它做得更具体，再放回整页看看。可能改的是一句中文，也可能是一张图或一个交互。改过之后，能让人更容易明白我最初为什么在意它，这次修改就有了价值。"
      ],
      takeaway: "一个身份、一张参考图，或一个能核对的条件，都能让下一次修改更有方向。", nextLabel: "走进展览，细看这三幅画",
    },
  },
{
  "slug": "one-moment-different-cities",
  "date": "2026-10-20",
  "motif": "cities",
  "href": "/life/notes/one-moment-different-cities",
  "keywords": "Singapore Beijing Ithaca Bloomington time zone daylight weather walking 新加坡 北京 伊萨卡 布卢明顿 时区 日光 天气 步行 城市",
  "en": {
    "category": "Life / Cities and time",
    "title": "One moment, different ordinary days.",
    "deck": "Singapore, Beijing and the cities where I studied. Comparing the sky brings a few familiar places into the same frame.",
    "facts": [
      "Singapore / Beijing",
      "Ithaca / Bloomington",
      "Weather, daylight and time zones"
    ],
    "paragraphs": [
      "Living in Singapore, I can put Beijing beside it on a clock without changing the hour. The same time still belongs to two different ordinary days. The weather, the light outside and the questions I bring to each place can be quite different.",
      "Ithaca and Bloomington add another rhythm. They are part of my education, as well as names in a time-zone selector. When I put them beside Singapore, the comparison brings a small part of that longer journey into view: informatics, systems engineering, management, and the places around those studies.",
      "Walking is one way I make a city familiar. I have talked about ten to fifteen thousand steps on an ordinary free day in Singapore, and longer days in Sentosa. A weather chart becomes more interesting when the next question is something I might actually do: how much daylight is left, and what does the forecast look like around that time?",
      "A grey sky brought a different set of questions. Our discussion moved from Singapore’s haze to Beijing’s history of air-quality improvement. I wanted to understand both the number on a screen and the longer changes behind it. A single view from a window can begin a much larger conversation.",
      "The city observatory on this site grew out of that curiosity. It puts two cities on the same timeline and lets a reader inspect weather, air forecasts and daylight. I like being able to start with a familiar place, type another city in either language and see what becomes worth asking next.",
      "It also rewards a little care. A forecast has a collection time and a model behind it; a local clock has a time zone and sometimes a seasonal change. Putting two values beside each other is only the start. Looking at when they refer to makes the comparison much easier to use.",
      "A personal site can hold those connections without needing a major occasion for each one. Beijing, the American university towns and Singapore already belong to different chapters of my life. Here, I can bring them into one small view, then leave the screen and continue with the day."
    ],
    "takeaway": "Put the places on the same timeline, then return to what makes each day particular.",
    "nextLabel": "Compare two cities in the observatory"
  },
  "zh": {
    "category": "生活 / 城市与时间",
    "title": "同一时刻，各有各的日常。",
    "deck": "把新加坡、北京和曾经读书的城市放在一起。看天气，也顺着这些地方，回看自己的几段生活。",
    "facts": [
      "新加坡 / 北京",
      "伊萨卡 / 布卢明顿",
      "天气、日光与时差"
    ],
    "paragraphs": [
      "在新加坡生活，把北京的时钟放在旁边，小时和分钟可以完全一样。但同一个时刻，窗外的天色、天气，以及各自正在忙的事情，都可能很不一样。两座熟悉的城市，就这样在一个很小的界面里碰到了一起。",
      "伊萨卡和布卢明顿，又带来另一种节奏。对我来说，它们既是时区列表里的名字，也是读书时生活过的地方。和新加坡放在一起看，信息学、系统工程、管理学这几段学习经历，也多了一点具体的地理轮廓。",
      "走路，是我熟悉一座城的一种方式。以前聊过，在新加坡没课的日子，一万到一万五千步很常见，去圣淘沙还会走得更久。天气图也因此变得具体起来：现在离天黑还有多久，自己想出门的那个时段，预报又是什么样？",
      "灰蒙蒙的天空，则带来了另一类问题。我们从新加坡的雾霾，聊到了北京这些年的空气治理。我想知道屏幕上的数字是什么意思，也想知道这些数字背后，长时间里究竟发生了什么。抬头看一眼窗外，有时就能聊出很远。",
      "网站里的城市观察台，也是在这样的好奇心里慢慢长出来的。把两座城放在同一条时间轴上，看看天气、空气预报和日光。从熟悉的城市开始，再用中文或英文找另一个地方，接下来想问的问题，往往就会自己出现。",
      "把数字并排放好以后，也值得多看一眼它们对应的时间。预报有采集时刻和模型，本地时间有时区，有些地方还会随季节调整。知道各自说的是哪个时点，这份比较才更方便真正拿来用。",
      "个人网站可以留下这些联系，不需要每一段都对应一件大事。北京、美国的大学城和新加坡，本来就属于我生活中的不同章节。现在可以把它们放进同一幅小小的画面里，看一会儿，再继续过眼前的日子。"
    ],
    "takeaway": "先把时间对齐，再看看每座城各自的日常。",
    "nextLabel": "去城市观察台，换两座城看看"
  }
},
{
  "slug": "the-next-pull",
  "date": "2026-10-19",
  "motif": "practice",
  "href": "/life/notes/the-next-pull",
  "keywords": "FF14 FFXIV D3 Bard Machinist Dancer 三远敏 吟游诗人 机工士 舞者 高难 零式 练习 复盘 野队",
  "en": {
    "category": "Life / Returning to a fight",
    "title": "A better question for the next pull.",
    "deck": "Three ranged jobs, a familiar fight and the small decisions worth taking back into practice.",
    "facts": [
      "Bard / Machinist / Dancer",
      "The physical-ranged seat",
      "One question at a time"
    ],
    "paragraphs": [
      "Bard, Machinist and Dancer are the three jobs I return to most often in Final Fantasy XIV. I like having that familiar place in a party while still finding a different rhythm in each job. Knowing where I usually stand does not mean every fight feels the same.",
      "There is a satisfying moment when a mechanic starts to make sense as part of the whole encounter. A movement is no longer just a direction to remember: it connects to what came before it, the next cue and the action I want to use afterwards. I enjoy working on those connections.",
      "A good clear can make me want to look again. I have spent plenty of time with Logs, including a memorable Machinist result in M6S. The number is enjoyable; the details behind it give me something to practise. I want to know which choices I can repeat and which worked because that particular run was kind to me.",
      "Returning to a tier brings a different sort of satisfaction. In an early-October update, I had cleared M9S on the first pull and practised M10S beyond the second surfing sequence. The useful next step was to make the next stretch familiar too, rather than treating the whole fight as one undifferentiated task.",
      "Party finder adds a conversation before that practice starts. A short strategy name can hide a difference in grouping or movement. I would rather ask what the party means, compare the relevant guide and begin with the same plan. It makes a later mistake easier to understand as well.",
      "That is what I want the raid desk here to help with. Pick the encounter, write down the actual agreement and leave a question for the next pull. The record can be brief: the cue I missed, the movement I want to check or the point where I stopped knowing what came next.",
      "There is room for chasing a great run and room for an ordinary evening of getting back into it. I enjoy both. Sometimes the most useful thing to keep is simply one clear question, ready for when the countdown starts again."
    ],
    "takeaway": "One specific question can give the next pull a purpose.",
    "nextLabel": "Open the Heavyweight raid desk"
  },
  "zh": {
    "category": "生活 / 回到熟悉的副本",
    "title": "下一把，带着一个具体问题。",
    "deck": "三远敏、熟悉的副本，以及那些值得带回下一轮练习的小决定。",
    "facts": [
      "诗人 / 机工士 / 舞者",
      "常驻远敏位置",
      "一次弄清一个问题"
    ],
    "paragraphs": [
      "在最终幻想 XIV 里，我最常回到的三个职业，还是诗人、机工士和舞者。喜欢在队伍里有一个熟悉的位置，也喜欢同样是远敏，换个职业就能换一种节奏。位置熟悉，不代表每一场战斗都一样。",
      "有一种瞬间很让人开心：一个机制开始和整场战斗接上了。某次走位不再只是“记住往哪边跑”，而是能想到前一个提示、接下来要看什么，以及跑完之后怎样把自己的节奏接回来。我喜欢反复琢磨这些衔接。",
      "打出一把满意的成绩，也会想再回头看。我花过不少时间翻 Logs，M6S 机工士拿到锁榜金 100，是很难忘的一次。数字当然开心，之后仍会想知道：哪些处理下一把还能做好，哪些又恰好赶上了这一把的好条件？",
      "回到一个版本的副本，又是另一种乐趣。10 月上旬分享进度时，M9S 一把过，M10S 已经练到第二次冲浪之后。接下来想做的，就是把后面的路也跑熟一点，把整场战斗拆成一段段可以继续接上的练习。",
      "野队则多了一段开打前的沟通。一句简短的打法名，有时会藏着分组或走位上的差别。我更愿意先问清楚，对照一下攻略，再带着同一套约定开打。之后真出了问题，也更容易说清楚是在哪一步没接上。",
      "我希望网站里的高难准备台能帮上这一点：选好副本，把实际约定写下来，再留一个下一把要确认的问题。记录不用长，可能就是漏看的一个提示、想再试一次的走位，或者从哪里开始不确定接下来该做什么。",
      "追求一把漂亮的发挥很好，普通晚上慢慢找回手感也很好，我都喜欢。有时最值得留下来的，就是一个已经想清楚的问题，等下一次倒数开始，再带进去试试。"
    ],
    "takeaway": "一个具体的问题，就能让下一把更有方向。",
    "nextLabel": "进入重量级高难准备台"
  }
},
{
  "slug": "what-a-handoff-needs",
  "date": "2026-10-19",
  "motif": "handoff",
  "href": "/life/notes/what-a-handoff-needs",
  "keywords": "requirements acceptance handoff CUSD Huizhi 系统工程 需求 验收 交接 字段 版本 维护 协作",
  "en": {
    "category": "Life / Making work usable",
    "title": "What does the next person need?",
    "deck": "A request, a project report and the information that needs to travel with a piece of work.",
    "facts": [
      "Requirements and acceptance",
      "Versions and decisions",
      "Use after handoff"
    ],
    "paragraphs": [
      "When I look back at a piece of work, I often find myself asking a fairly ordinary question: could someone else pick this up and keep going? It changes what I notice in a document. A neat result is useful; so are the definitions and decisions that make it understandable.",
      "Requirements work at Huizhi gave that question a practical setting. A business request could involve a field definition, a payment event, a permission or an exception. The connections mattered. If two people understood the same field differently, an apparently small ambiguity could travel into the next step.",
      "I like being able to trace one request through those steps. What does the user enter? Which condition changes the result? What happens when information is missing? How would we recognise an acceptable outcome? Writing a small example can make a discussion much more concrete.",
      "The CUSD material gives me another view of the same question. My individual plan and the later team reports belong to different stages and responsibilities. Reading them together means paying attention to which version a decision belongs to and who needs to understand it next.",
      "A school concept also brings use and maintenance into the picture. It is natural to spend time on the design. I find it helpful to ask who would use it, who would look after it and what they would need to know when something changes. Those questions keep the project open beyond the presentation.",
      "Building this website has made me return to handoff in a smaller, everyday way. A link should lead somewhere useful. A saved note should be recoverable. An old version should still be distinguishable from a later exercise. Each improvement gives the next visit a little less work to do.",
      "I do not think every handoff needs a long manual. Sometimes a clear field definition, an example at the boundary or a short record of the current decision is enough to help someone continue. I like finding that useful level of detail."
    ],
    "takeaway": "Leave the definitions and decisions that help the next person continue.",
    "nextLabel": "Read the requirements and acceptance case"
  },
  "zh": {
    "category": "生活 / 把工作交到下一步",
    "title": "接手的人，还需要知道什么？",
    "deck": "从一条需求、一份项目报告，想到应该随工作一起留下来的信息。",
    "facts": [
      "需求与验收",
      "版本与决定",
      "交接之后的使用"
    ],
    "paragraphs": [
      "回看一项工作时，我常会想到一个很普通的问题：换个人接手，能不能接着往下做？带着这个问题看文档，留意的东西也会变。结果整理得清楚很好，定义和决定的来由，也值得一起留下。",
      "在慧智做需求相关工作时，这个问题很具体。一条业务要求，可能牵涉字段怎样填写、款项在哪个节点发生、谁能操作，以及遇到例外怎样处理。它们之间要接得上。同一个字段如果各自理解不同，一点小歧义就可能被带到后面的流程里。",
      "我喜欢顺着一条要求往下看：使用者先填什么，哪项条件会改变结果，缺了信息怎么办，最后又怎样判断做对了？有时写出一个小例子，讨论就会具体很多，也更容易发现还没说明白的地方。",
      "CUSD 的材料，让我可以换个角度再看这件事。个人计划和后来两学期的团队报告，记录的是不同阶段、不同职责的工作。放在一起读，就要留意一个决定属于哪个版本，接下来又有哪些人需要理解它。",
      "学校方案还会把使用和维护带进来。设计本身当然值得花时间，我也愿意继续问：以后由谁使用、谁来照看，情况变了以后又需要知道什么？多想这一层，项目就会延伸到展示之后。",
      "做这个网站，也让我在更日常的地方反复碰到“交接”。一个链接点开后，应该能继续找到有用的内容；存下来的笔记，换个时候还找得回来；以前的原作和后来的练习，也能分别看清楚。每次把这些细节做好一点，下次回来就能更顺一点。",
      "交接不一定都需要很长的说明书。有时是一句清楚的字段定义，一个刚好落在边界上的例子，或者一小段当前决定的记录，就能帮别人接着做。我喜欢找到这种恰到好处、真正用得上的细节。"
    ],
    "takeaway": "把关键的定义和决定留下来，让下一步接得上。",
    "nextLabel": "阅读从需求到验收的案例"
  }
},
  {
    slug: "after-the-chequered-flag", date: "2026-10-19", motif: "race", href: "/life/notes/after-the-chequered-flag", keywords: "F1 Formula One Formula 1 一级方程式 赛车 复盘 轮胎 安全车 天气 策略",
    en: { category: "Life / Following Formula 1", title: "Missing the live race, keeping the questions.", deck: "Sometimes class or a busy day gets in the way of the broadcast. I still want to understand how the race unfolded, not just where everyone finished.", facts: ["A note from October 2026", "Following the whole race", "Weather, tyres and timing"], paragraphs: [
      "Sometimes I get through class or a busy day and realise I have missed the race. My next question is usually a big one: what happened, from the start all the way to the finish? The classification is useful, but I want the story that produced it.",
      "I like following the choices as they become available. What was happening to the tyres? How large was the gap before the stop? Did a safety car change the cost of pitting, or did someone have to make the call before knowing whether it would arrive? The timing matters as much as the choice itself.",
      "A small detail in the broadcast can send me down a different path. During a rain delay, I asked why the medical car was on track, what its spray could tell us and how visibility affected the next decision. Waiting for the start became a reason to understand more of what I was watching.",
      "The championship adds another scale. I have asked about the points still available, the combinations of results a contender would need and how a new weekend changes the outlook. When a probability is very small, I also want a comparison that makes its size easier to understand. A number is more interesting when I can follow the reasoning behind it.",
      "That is part of why I enjoy a proper review. It can move between a single lap, a race-long strategy and the season around it. I want room for the excitement of a surprising result, then time to look again at pace, decisions and the opportunities that appeared along the way.",
      "The F1 pages here give me a few ways to keep asking those questions. The strategy study lets a reader vary assumptions; the lap explorer puts selected data side by side. Neither replaces the race. They let me slow down one part of it and see what is worth looking at more closely.",
    ], takeaway: "The finishing order is the beginning of the conversation.", nextLabel: "Open the F1 notebook" },
    zh: { category: "生活 / 跟着 F1 过周末", title: "没看直播，也想把比赛看明白。", deck: "有时上课或忙别的事，错过了正赛。我还是想知道，从发车到冲线，这场比赛究竟是怎样跑出来的。", facts: ["写于 2026 年 10 月", "想看懂整场比赛", "天气、轮胎与时机"], paragraphs: [
      "有时下了课，或者忙完一天，才发现又没赶上正赛。我接下来通常会问一个很大的问题：这场到底发生了什么？从发车到冲线，都想补上。完赛顺序当然要看，但我更想知道，比赛是怎样一步步跑成这个结果的。",
      "我喜欢跟着当时的选择往下看。轮胎怎么样了？进站前后差多少秒？安全车改变了进站的代价，还是车队必须在不知道它会不会出现时，先做决定？同一个选择，早一圈、晚一圈，处境就可能很不一样。",
      "直播里的小细节，也常常会让我接着追问。一次雨天延迟发车，我问起为什么医疗车要上赛道、车后的水雾能说明什么，以及能见度会怎样影响接下来的安排。本来是在等比赛开始，聊着聊着，又想弄懂多一点。",
      "争冠则把问题拉得更远：还有多少积分可以拿，需要哪些结果同时发生，这个周末又改变了多少可能性？碰到很小的概率，我也会想找一个生活里的参照，理解它究竟有多难。比起只得到一个数字，我更想知道它是怎样算出来的。",
      "这也是我喜欢详细复盘的原因。可以从一圈的变化，看到整场的策略，再放回一个赛季里看。惊喜和遗憾都留着，之后再慢慢分辨：哪些来自速度，哪些来自决定，哪些机会又是比赛中途才出现的。",
      "网站里的 F1 专题，让这些问题多了几种可以动手看的方式。策略案例可以调整假设，单圈研究台可以并排读数据。它们给了我一个把局部放慢、重新看清楚的地方，也欢迎你带着自己的问题来试试。",
    ], takeaway: "完赛顺序，是话题的开始。", nextLabel: "打开一级方程式专题" },
  },
  {
    slug: "small-tools-from-familiar-interests", keywords: "AI API App F1 FF14 FFXIV Vibe Coding 卫月 插件 小工具 开发 成本", date: "2026-10-18", motif: "tools", href: "/life/notes/small-tools-from-familiar-interests",
    en: { category: "Learning / Ideas to try", title: "A small tool, starting with an interest.", deck: "FFXIV, Formula 1 and a question about making something useful. Notes from exploring what to build and what it might take.", facts: ["October 2026", "Exploring an idea", "Use, cost and a first version"], paragraphs: [
      "In October I started asking whether I could turn some familiar interests into a small tool. Could AI-assisted development help me make something for Final Fantasy XIV or Formula 1? What could Chat, Work and Codex each help with? I wanted to understand what was possible before choosing a direction.",
      "My first ideas came from things I already spend time on: an FFXIV plugin, or an app around F1 and FFXIV. I asked about starting on Apple’s platforms, but also about whether an app was the best form in the first place. The useful question was what I wanted to do more conveniently.",
      "Cost was part of that conversation from the start. Which ideas could stay inexpensive? Which would need paid interfaces or continuing subscriptions? Could existing information sources be brought together without turning a personal experiment into a large ongoing commitment?",
      "Wanting more features brings another set of questions. Where does the information come from, how current is it, and what happens when a source is unavailable? I wanted to understand how tools, APIs and information sites might fit together, as well as the work needed to keep the result useful.",
      "This website gives that curiosity a concrete place to try things. The fish watch follows windows, the F1 explorer compares laps, and the city observatory puts different places on one timeline. Each begins with a specific question and gives a visitor something they can inspect or change.",
      "The app and plugin ideas are still questions I am exploring. I like starting with an interest I know well, then asking which small part would be worth making easier. The name of the platform can wait until I understand the job I want the tool to do.",
    ], takeaway: "Start with something you want to do more easily, then choose the form.", nextLabel: "Back to Life & Notes" },
    zh: { category: "学习 / 想试试的东西", title: "从熟悉的兴趣出发，想做个小工具。", deck: "FF14、一级方程式，还有把一个想法做出来的好奇。先问能做什么，也问它要怎样才好用。", facts: ["2026 年 10 月", "还在探索的想法", "用途、成本与第一步"], paragraphs: [
      "十月，我开始认真问：能不能从自己的兴趣出发，做一个小工具？借助 AI 辅助开发，能不能做和最终幻想 XIV、一级方程式有关的东西？Chat、Work 和 Codex 又分别能帮上什么忙？在选方向之前，我想先把可能性弄明白。",
      "最先想到的，也是自己平时会接触的东西：FF14 的卫月插件，或者围绕 F1、FF14 做一个 App。我问过能否先从苹果平台开始，也问过 App 是不是最合适的形式。真正想弄清楚的，还是希望哪件事能做得更方便。",
      "成本从一开始就在考虑范围里。哪些想法可以用很低的投入试一试？哪些会不断产生接口费用或订阅支出？能不能把已有的信息来源整合起来，又不让一个个人尝试变成长期的大负担？",
      "功能想做得全面一些，又会遇到新的问题：数据从哪里来，更新到什么时候，某个来源暂时不可用时怎么办？我想了解工具、API 和资料站怎样接在一起，也想知道，要让它一直好用，还需要做哪些事。",
      "这个网站，给了这些好奇一个可以动手尝试的地方。鱼皇时钟跟踪窗口，F1 研究台对比单圈，城市观察台把不同地方放在同一条时间线上。每一项都有一个具体的问题，也留了让访客自己查看或改变的地方。",
      "至于 App 和插件，仍是我想继续探索的方向。我喜欢先从自己熟悉的兴趣出发，看看哪一小部分值得做得更方便。想清楚工具要帮什么忙，再决定把它做成什么样。",
    ], takeaway: "先想清楚哪件事值得做得更方便，再选工具的形式。", nextLabel: "回到生活与随笔" },
  },
  {
    slug: "singapore-on-foot", date: "2026-02-06", motif: "walk", href: "/life/notes/singapore-on-foot",
    en: { category: "Singapore / Everyday life", title: "A city, one walk at a time.", deck: "Long walks, Sentosa days and a discussion about coconut shakes. A small piece of my Singapore routine.", facts: ["Singapore", "February 2026", "On foot"], paragraphs: [
      "When I talked about my Singapore routine in February, walking was already a substantial part of it. On days without classes, ten to fifteen thousand steps was quite normal. A day in Sentosa could take that past twenty thousand.",
      "I like that walking can be both the plan and the space between plans. There is no need to turn every outing into a carefully arranged itinerary. Getting somewhere under my own steam is a satisfying part of the day.",
      "Even class days had their own walking rhythm: I described walking three or four kilometres home. On a free day, the distance could grow without turning the whole outing into a special event. The same city can fit a short journey between classes and a much longer day in Sentosa.",
      "The food and drink questions were just as specific. I compared a Mr Coconut Lite coconut shake with drinks from KOI Thé, and asked what nata de coco actually was. These are small choices, but they make the record feel much closer to an ordinary day than a list of places visited would.",
      "I also talked about meals such as Sukiya, fish soup and congee. I do not need every meal to become a recommendation or every walk to become a route guide. Sometimes it is enough to remember what I was choosing between and what I wanted to know.",
      "A portfolio naturally collects the things with a finish line: a degree, a project, a result. I want this part of the site to hold some of the ordinary rhythm around them too. Singapore is where I study, and also where I take a walk and decide what to eat afterwards.",
    ], takeaway: "Leave some room in the day for the walk itself.", nextLabel: "From a walk to a meal" },
    zh: { category: "新加坡 / 日常", title: "走着走着，认识一座城。", deck: "平日的长距离步行、去圣淘沙的一天，还有走完之后想喝的椰子冰沙。这些也是我的新加坡生活。", facts: ["新加坡", "2026 年 2 月", "步行日常"], paragraphs: [
      "二月聊起在新加坡的日常时，走路已经占了很大一部分。没课的日子，一万到一万五千步很常见；去圣淘沙的一天，还可能走到两万多步。",
      "我喜欢走路既可以是目的，也可以只是两件事之间的一段时间。不必每次出门都安排得满满当当，靠自己一步步走到目的地，本身就挺舒服。",
      "有课的日子，也有自己的步行节奏。当时提到过，回去会走三四公里；没课时，走的范围就可以再大一些。同一座城里，既有上课前后的日常路程，也有去圣淘沙走上大半天的安排。",
      "聊吃喝时，问题同样具体。我比较过 Mr Coconut 的 Lite 椰子冰沙和 KOI Thé 的饮品，还问过椰果到底是什么。比起去过哪些景点，这些小选择反而更接近一天本来的样子。",
      "那阵子也聊到过食其家、鱼汤和粥这些吃饭的选择。未必要把每一顿都写成推荐，也不必把每次散步都整理成攻略。记下当时在犹豫什么、想弄明白什么，就已经很有生活气息。",
      "做个人网站，很容易只记下有明确结果的部分：读了什么学位，做了什么项目，拿到了什么成绩。我也想留一点位置给它们之间的日常。在这里读书，也在这里散步，想想接下来吃什么。",
    ], takeaway: "有时候，给一天留一点走走看看的时间就很好。", nextLabel: "走完之后，聊聊吃什么" },
  },
  {
    slug: "a-small-kitchen-plan", date: "2026-09-24", motif: "kitchen", href: "/life/notes/a-small-kitchen-plan",
    en: { category: "Everyday life / Food", title: "Dinner starts with what is already there.", deck: "Tomatoes, eggs, butter and a few practical questions about portions. Notes from planning a meal.", facts: ["September 2026", "Meal planning", "Use what is there"], paragraphs: [
      "In September I was working out a simple meal: tomato and eggs, with butter-fried prawns. I already had butter, eggs and one tomato. Before adding things to the shopping list, I wanted to work out the portions, the cost and how to avoid buying more than I could use.",
      "A few days earlier, the question had been even simpler: how to make bagged Shin Ramyun with lettuce and eggs. I wanted the sequence and the small practical details, not just a list of ingredients.",
      "Another meal plan was for two portions: tomato and eggs, shredded potatoes, and pork ribs with potatoes. This raised a different set of practical questions. How much of a shared ingredient should go into each dish? Which part of the preparation can be done together, and which dish needs to start first?",
      "I find those questions more useful than an impressive menu on its own. A recipe can describe one dish clearly and still leave a beginner wondering how to get several dishes ready for the same meal. Portions, preparation and order are what turn the list into something I can follow.",
      "The record here is of planning and asking about recipes. I like keeping the stage before the finished plate: looking at what is available, reducing an overlong shopping list, and deciding which details I still need to understand.",
      "It is a useful everyday counterweight to a packed study schedule. The question is small, the constraints are concrete, and the answer should make the evening easier. Enough food, a sensible shopping list, less left over.",
    ], takeaway: "Start with the cupboard before making the shopping list.", nextLabel: "A different kind of hands-on challenge" },
    zh: { category: "日常 / 吃饭这件事", title: "先看看家里有什么，再决定晚饭。", deck: "番茄、鸡蛋和黄油。吃多少、买多少合适？记一次晚饭计划。", facts: ["2026 年 9 月", "晚饭计划", "少买一点，物尽其用"], paragraphs: [
      "九月有一次，我想做番茄炒蛋，再配黄油煎大虾。家里已经有黄油、鸡蛋和一个番茄。接下来要想的，就是还买多少、做多少合适，以及怎样尽量不浪费。",
      "前几天聊的则更简单：袋装辛拉面，只加生菜和鸡蛋，应该怎么煮。我想知道的不只是放哪些东西，也包括先后顺序，以及那些做的时候容易忽略的小细节。",
      "另一次，我还想过两人份的番茄炒蛋、土豆丝和土豆排骨。菜多了之后，要考虑的事情也变了：两道菜都用土豆，分别准备多少？哪些食材可以一起处理，哪道菜又得先开始？",
      "比起单独列出一道菜的做法，我更想把一整顿饭怎么安排弄清楚。食谱可以把一道菜讲得很明白，真正开始做的人却还会关心：几道菜怎样衔接，才不至于一边已经好了，另一边还没动。",
      "这里记下的是做饭前的计划和提问。我觉得成品之前的这一步也值得留下：看看现有食材，把过长的购物清单缩一缩，再把还不明白的细节问清楚。",
      "课程忙的时候，这种具体的小问题反而让人轻松一点。不需要做多复杂，够吃、好安排，买回来的食材能用得上，就已经很好。",
    ], takeaway: "先看现有食材，再写购物清单。", nextLabel: "再看一次动手做东西的经历" },
  },
  {
    slug: "one-centimetre-short", date: "2026-09-30", motif: "tower", href: "/life/notes/one-centimetre-short",
    en: { category: "Campus / Teamwork", title: "A 21-centimetre tower.", deck: "Our group chose option 3A in a spaghetti-and-egg challenge and built a 21 cm structure. What I kept from the experience.", facts: ["Our choice: 3A", "Our result: 21 cm", "Spaghetti & Eggs"], paragraphs: [
      "Our group chose option 3A in the Spaghetti & Eggs classroom challenge and reached 21 centimetres. The best group reached 22 centimetres with one egg. What I remember most is how much I enjoyed working together.",
      "The result was visible in front of us. The difference between a convincing idea and a structure that actually stood up became clear as soon as we started building.",
      "Looking back, an earlier measurement and a test of the structure would have been useful. Once the target is concrete, feedback should be concrete too. An encouraging impression of the design is less helpful than finding out where it bends or how high it really is.",
      "I have kept this small classroom story alongside the more elaborate projects because it gives the same question a physical form: when should we stop discussing a plan and test it? The original browser game linked below takes that question in a different direction, with alignment and shrinking room for error.",
    ], takeaway: "Measure early enough that there is still time to change the structure.", nextLabel: "Try One More Layer" },
    zh: { category: "校园 / 小组合作", title: "一座 21 厘米的塔。", deck: "意面与鸡蛋的课堂挑战里，我们选择了 3A 方案，最后搭到 21 厘米。比高度更值得记住的，还有一起动手的过程。", facts: ["选择 3A 方案", "完成 21 厘米", "Spaghetti & Eggs"], paragraphs: [
      "Spaghetti & Eggs 课堂挑战里，我们组选了 3A 方案，最后搭到了 21 厘米。表现最好的一组做到了 22 厘米，放了一个鸡蛋。这次让我最开心的，是大家一起动手的过程。",
      "动手之后，很多问题就清楚了：设计到底行不行，东西能不能立住，摆在眼前就知道。讨论时听起来合理的想法，真正搭起来，马上就有了反馈。",
      "回头看，如果更早量一下高度、试一下结构，应该会更有帮助。有了明确的目标，就需要同样具体的检查。觉得它看着还不错，终究不如知道它哪里会弯、到底有多高。",
      "我想把这件小事和正式的项目放在一起，因为它把一个问题变得很直观：什么时候该先停下来试试，再继续完善？下面的原创小游戏换了种玩法，让你在一层层对齐的过程中，感受余量是怎样慢慢变小的。",
    ], takeaway: "早点量、早点试，才来得及改。", nextLabel: "玩一局「再搭一层」" },
  },
  {
    slug: "interfaces-worth-using", date: "2026-10-16", motif: "interface", href: "/life/notes/interfaces-worth-using",
    en: { category: "Technology / Design", title: "The details I keep coming back to.", deck: "Theme controls, readable small type and Chinese that sounds like Chinese. What building this site has made me notice.", facts: ["Light / dark / auto", "Two reading languages", "Small details, repeated use"], paragraphs: [
      "Building this site has given me a very practical way to talk about design. I enjoy ambitious animation and a distinctive visual identity. I also keep coming back to details that only become obvious when someone actually uses a page.",
      "One example is automatic appearance. Following the system, following the local clock and following sunrise and sunset are three different choices. I wanted them to be understandable, with a manual choice still available.",
      "Another is text. Some of the smaller labels needed to be larger. Light and dark themes both needed readable contrast. Friends also pointed out that parts of the Chinese felt too literal. A page can be grammatically translated and still sound awkward to the person reading it.",
      "Those comments changed the work. Chinese names, sentence order, useful link labels, a CV that opens in a reader: these are all part of how a person moves through the site. I want the polished visual moments and the ordinary reading experience to improve together.",
      "The links matter too. Someone reading about a fish in Final Fantasy XIV may never have played the game; someone opening an F1 study may be learning the strategy vocabulary for the first time. A well-placed source gives them somewhere to follow a question without making the page carry every explanation.",
      "I also want the two languages to feel equally at home here. That means checking the Chinese name of a driver or a game item, then reading the whole sentence again. A correct term is a beginning; the paragraph still needs to sound like something a person would naturally say.",
      "The city observatory adds another test of that approach. An interactive chart needs a readable table, a date and a source. An ambitious effect needs to respect reduced-motion settings. A useful external feed needs a plan for the day it does not respond. Those choices are part of the design I want visitors to experience.",
      "The city picker is a small example of how this keeps evolving. I wanted to choose a familiar city from a list, but also type a Chinese or English name and look farther afield. The country beside a result matters: choosing London should not mean guessing which London the system found.",
      "Sharing adds a similar question. What should a link carry? For the observatory, I want it to reopen the two cities and the comparison I chose, while keeping the date and source of any new readings visible. It is another small part of making an interactive page useful beyond the first visit.",
    ], takeaway: "A beautiful page should still feel considered on the tenth visit.", nextLabel: "See the decisions behind the interface" },
    zh: { category: "科技 / 使用体验", title: "越用，越在意这些小地方。", deck: "自动配色、容易读的小字，还有自然顺畅的中文。做网站的过程，让我更在意这些使用细节。", facts: ["浅色 / 深色 / 自动", "中英文阅读", "细节经得起反复使用"], paragraphs: [
      "做这个网站，让我有了一个很具体的地方去讨论设计。我喜欢大胆的动效、有辨识度的视觉，也会不断碰到一些真正用起来才容易注意到的小问题。",
      "比如自动配色。跟随系统、按本地时间切换、参考日出日落，其实是三种不同的逻辑。我希望访客看得懂，也能随时自己选浅色或深色。",
      "还有文字。电脑上有些小字需要大一点，浅色和深色都要看得清。朋友看过之后，也提醒我有些中文太像直译：字面上没错，读起来却不顺。人名、专有名词和语序，都值得重新推敲。",
      "这些反馈都能变成具体的改动。一个更好理解的按钮、一段顺口的中文、一份点开就能读的简历，都会影响访问体验。我希望网站既好看，也好用，而且能越用越顺手。",
      "链接怎么放，也值得想一想。读 FF14 捕鱼故事的人，可能从没玩过这个游戏；打开 F1 案例的人，也未必熟悉进站策略。把合适的资料放在问题旁边，他们就能顺着好奇心继续了解，页面也不用一次塞下所有解释。",
      "我也希望中英文读者都能自在地看这个网站。查到车手或游戏物品的中文名称之后，还要把整句话重新读一遍。名词用对了只是第一步，前后连起来，也应该像一个人平常会说的话。",
      "新加的城市观察台，又给了这些想法一个可以实践的地方。曲线旁边要有能读的表格、日期和来源；动效要照顾减少动态效果的设置；外部数据暂时读不到时，页面也得有东西可看。这些看起来不显眼的安排，同样是我想做好的设计。",
      "城市选择框也是这样慢慢长出来的。我既想从列表里选熟悉的地方，也想输入中文或英文，看看世界另一端。搜到「伦敦」之后，旁边的国家就很重要：同一个名字，可能对应好几个地方，应该让人看清了再选。",
      "分享又带来一个小问题：链接到底该保留什么？我希望别人打开后，能看到我选的两座城和比较方式；至于后来更新的数据，则继续带上各自的时间和来源。能顺手把一个发现传给别人，也是交互值得做好的地方。",
    ], takeaway: "好看的页面，也要经得起反复使用。", nextLabel: "看看这些细节背后的判断" },
  },

  {
    slug:"a-grey-sky-and-a-longer-question",date:"2026-10-15",motif:"air",href:"/life/notes/a-grey-sky-and-a-longer-question",
    en:{category:"Singapore / A question worth following",title:"A grey sky, and a longer question.",deck:"A hazy-looking day in Singapore sent me back to a subject I had not thought about for a while: Beijing’s air.",facts:["Singapore · October 2026","An observation, then a question","Readings and time scales"],paragraphs:[
      "Singapore had been looking grey when I brought up the air quality in October. It also made me realise how long it had been since I had stopped to think about Beijing’s history with haze.",
      "I wanted to go beyond remembering the bad years. What changed, how much changed, and how should we judge the result? I asked about the history, the policies, the longer-term figures and how the experience had been discussed elsewhere.",
      "One useful place to start is the measure itself. NEA publishes one-hour PM₂.₅ concentrations alongside the 24-hour PSI. One is a concentration, the other an index; a single hour and an annual average answer different questions.",
      "The Beijing figures below give that longer view a concrete starting point: 89.5 micrograms per cubic metre in 2013 and 30.5 in 2024, a reduction of 65.9%. That is a substantial change in the annual mean. It is also a reason to keep the year, the unit and the original source attached to the number.",
      "There is another distinction I want to keep visible as this site grows: a model forecast and a monitoring-station observation are different kinds of evidence. A model can help compare the same hour across cities, but its grid covers an area. It cannot tell me exactly what a particular street looked or felt like.",
      "That is the starting point for the city observatory linked below. I can put Singapore beside Beijing, or look at cities connected to my studies and work, and move through a shared timeline. The source, retrieval time and local time stay beside the chart. The historical annual figures remain here, answering their own longer-term question.",
      "I also wanted to understand how Beijing’s experience had been discussed elsewhere. A percentage change can start that conversation, but the policies, the period covered and the local context still deserve a closer look. The next useful question is often about how the result was reached.",
      "This is one of the things I enjoy about following a question: an ordinary observation can turn into a much bigger piece of learning. The grey sky was the beginning of the conversation. Understanding what the numbers mean is where the investigation starts to become useful.",
    ],takeaway:"Keep the unit, the time period and the source beside the number.",nextLabel:"Back to Life & Notes"},
    zh:{category:"新加坡 / 从一个问题聊起",title:"天空灰蒙蒙的，然后呢？",deck:"新加坡的一天，让我重新想起北京的雾霾，也想认真看看这些年到底发生了什么变化。",facts:["新加坡 · 2026 年 10 月","从眼前的观察出发","读数、单位与时间范围"],paragraphs:[
      "十月聊起空气质量时，我觉得新加坡最近灰蒙蒙的。顺着这个话题，又想起北京过去的雾霾：好像已经很久没有专门回头想过这件事了。",
      "我想了解的不只是当年有多严重，还包括后来具体做了什么、改善有多大，以及应该怎样评价。我也想看看，其他地方如何讨论北京的经验，又有哪些东西可以借鉴。",
      "查这些问题时，先弄懂指标很有帮助。新加坡 NEA 同时发布 1 小时 PM₂.₅ 浓度和 24 小时 PSI；一个是浓度，一个是指数。某一小时的变化和一年平均下来如何，也需要分开看。",
      "北京的两组历史年均值，给这个问题提供了一个具体起点：2013 年是每立方米 89.5 微克，2024 年是 30.5 微克，下降了 65.9%。这是很明显的长期变化。看这些数字时，我也会把年份、单位和原始来源一起留下来。",
      "网站继续补充数据时，还有一件事需要分清：模型预报和监测站实测，是两类不同的依据。模型适合帮助我们比较不同城市的同一时刻，但一个网格覆盖着一片区域，不能替代某一条街上的实际情况。",
      "下面链接的城市观察台，就是从这里接着做的。可以把新加坡和北京放在一起，也可以看看与我的学习、工作有关的其他城市，沿着同一条时间线比较。来源、读取时间和当地时间都放在曲线旁边；这里的历史年均值则继续回答长期变化的问题。",
      "我也想了解，其他地方是怎样讨论北京经验的。一个下降比例可以打开话题，但具体政策、统计时段和城市条件，仍然值得接着查。知道改善了多少之后，我还想知道：这样的变化是怎样发生的？",
      "我喜欢这种顺着一个问题继续查下去的过程。最开始只是觉得眼前的天空有点灰，聊着聊着，就会想知道一段历史、一些政策和数字背后的意思。日常里的一个小观察，也能打开很大的话题。",
    ],takeaway:"看一个数字，也看看它的单位、时间范围和来源。",nextLabel:"回到生活与随笔"},
  },
];

export const lifeNotes = [...notes].sort((a,b)=>b.date.localeCompare(a.date));
export const noteFor = (slug: string) => lifeNotes.find(note => note.slug === slug);
export function noteDate(date: string, locale: Locale) { return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-GB", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`)); }
export function noteNext(note: LifeNote) {
  if(note.nextPath)return note.nextPath;
  return ({conversation:"/work/negotiation",questions:"/work/evidence-studio",market:"/work/negotiation",walk:"/life/notes/a-small-kitchen-plan",kitchen:"/life/notes/one-centimetre-short",tower:"/life/play",interface:"/work#decision-notebook",air:"/life",tools:"/life",race:"/formula-1",practice:"/gaming/raid-desk",handoff:"/work/requirements-to-rules",cities:"/life/city-observatory",brief:"/gaming/art-notebook"} as const)[note.motif];
}

/** Editorial continuations by subject; the full journal remains one link away. */
export function relatedNotes(note: LifeNote, inventory: readonly LifeNote[] = lifeNotes) {
  const trails: Record<LifeNote["motif"], readonly LifeNote["motif"][]> = {
    conversation: ["market", "questions", "tower"], questions: ["interface", "handoff", "market"],
    market: ["conversation", "questions", "tower"], brief: ["tools", "interface", "practice"],
    cities: ["walk", "air", "kitchen"], practice: ["race", "tools", "brief"],
    handoff: ["interface", "questions", "conversation"], race: ["practice", "cities", "tools"],
    tools: ["brief", "interface", "tower"], walk: ["cities", "kitchen", "air"],
    kitchen: ["walk", "tower", "cities"], tower: ["conversation", "tools", "market"],
    air: ["cities", "walk", "kitchen"], interface: ["handoff", "questions", "tools"],
  };
  const others = inventory.filter(item => item.slug !== note.slug);
  const preferred = trails[note.motif].flatMap(motif => others.filter(item => item.motif === motif).slice(0, 1));
  return [...new Map([...preferred, ...others].map(item => [item.slug, item])).values()].slice(0, 3);
}
