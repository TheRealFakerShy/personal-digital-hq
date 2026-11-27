import type { LifeNote } from "@/lib/life-notes";
import { resiliencePath } from "@/lib/resilience-route";

export const resilienceNote: LifeNote = {
  slug: "does-the-backup-have-its-own-route",
  date: "2026-11-27",
  publishedAt: "2026-11-27",
  motif: "questions",
  href: "/life/notes/does-the-backup-have-its-own-route",
  nextPath: resiliencePath,
  keywords: "backup dependencies resilience single point of failure fault tolerance pit wall raid Singapore 备用 依赖 故障 单点故障 维修墙 高难 新加坡",
  en: {
    category: "Systems / Field notes",
    title: "Does the backup have its own route?",
    deck: "Four small drills for asking what still works after a connection goes down.",
    facts: ["Four illustrative drills", "Fixed-budget comparisons", "27 November 2026"],
    paragraphs: [
      "A backup looks reassuring on a checklist. I want to follow it all the way to the service it is supposed to keep alive. Can somebody still check in for an appointment, or does the backup only keep a list visible? The answer decides whether I need an extra tool, a different handoff or simply a clearer plan.",
      "The fictional branch exercise puts the distinction on the page. A manual desk can sort walk-in requests while the shared line is down. That is real progress inside the example. To arrange follow-up, the desk still needs a way to reach people. An independent line can satisfy that requirement, and the offline appointment list solves a different problem.",
      "A pit wall gives the same question a different shape. When timing stops, a spotter can help estimate a gap. If car telemetry drops as well, the wall also needs the car’s position before making its release recommendation. A garage tyre check covers a different input. In the two-feed outage, the three alternatives have three separate jobs.",
      "For an FF14 practice group, I would ask what needs to be settled before the first pull and what needs to keep working during it. Saved assignments plus an in-game macro can get the illustrative group to the start. The group still uses a voice room for live calls. Two plans of very different cost can both be reasonable if the groups expect different things from the session.",
      "The city example has a familiar choice. If we agree on a meeting point before leaving, we can find each other after mobile data goes away. A place where we can reconnect is useful if the plan has to change. The detour that actually gets us across the station belongs on the sheet too. Knowing where to go and having a way there are separate parts of the trip.",
      "When I compare plans in the lab, I start with the weakest incident for each plan, then check which outcome went missing. It is easier to talk about a lost call or a missed meeting than to argue over an abstract score. The points give the comparison an order. The individual outcomes tell me what I would need to practise or verify next.",
    ],
    takeaway: "Name the outcome, remove an input and follow the remaining route all the way through.",
    nextLabel: "Run a disruption in Resilience Lab",
  },
  zh: {
    category: "系统观察 / 札记",
    title: "备用方案真的独立吗？",
    deck: "从四场小演练出发，看看连接断掉之后，还有哪些事能继续做。",
    facts: ["四个模拟情境", "固定预算对照", "2026 年 11 月 27 日"],
    paragraphs: [
      "在清单上勾掉「已准备备用方案」，这件事看起来就算办妥了。我更想沿着那条备用线路一路走完，看看它到底保住了什么。预约客户还能到店登记吗？还是只有那张名单仍然能打开？弄清这一步，才能知道下一次该补工具、改交接，还是把原来的安排说清楚。",
      "虚构的网点演练把这个差别放到了台面上。共享线路掉了，人工初分席仍然可以给到访需求分类。这一步有用。真要安排后续联络，还得有渠道联系到人。独立线路补的是这个缺口，离线名册保住的是另一项服务。",
      "到 F1 维修墙，问题又变了一点。计时停更，观察员可以帮忙估算空档。如果同时失去车载遥测，拟定出站建议之前，还要确认赛车在哪。车库查胎解决的是轮胎读数。演练里两条数据流一起断掉时，三种备用办法各有各的用处。",
      "准备 FF14 高难练习时，我会把第一把开打前必须确认的事，和开打后必须持续做的事，分别写下来。离线分工表加游戏内说明宏，能让演练里的八人队开出第一把。这支队伍仍需要用语音临场报点。两套方案的成本差很多，是否值得花，取决于这场练习到底要保住哪件事。",
      "城市情境里，这个选择更日常。出门前约好碰头点，手机没信号时，大家仍可以往同一个地方走。如果约定临时变更，一个能重新联网的位置就有了用处。真要穿过车站，也得把能走通的绕行线写上。知道往哪去，和有路能过去，是行程里的两件事。",
      "在演练室比较方案时，我会先点开每套方案最吃亏的那场故障，看看少了哪项服务。讨论一次漏掉的联络或没能赴约的碰头，比争一个抽象总分具体。分数帮我排序，逐项结果才让我知道接下来该去验证什么。",
    ],
    takeaway: "先写清要保住什么，再拿掉一项输入，沿着剩下的路径走到底。",
    nextLabel: "去故障演练室跑一次中断",
  },
};
