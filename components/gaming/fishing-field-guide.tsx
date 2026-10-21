import Link from "next/link";
import type { Locale } from "@/lib/site";
export function FishingFieldGuide({ locale }: { locale: Locale }) {
  const zh = locale === "zh", prefix = zh ? "/zh" : "";
  const cards = zh ? [
    ["窗口到了，准备是否接上？", "碧空之心最后那一杆很快，此前却已经跑了至少五六个窗口。时间与天气满足之后，还有前置鱼、鱼识与技能安排。回看时，把卡在哪一环写下来，比只记一个“没钓到”更有用。"],
    ["脱钩之前，发生了什么？", "前置鱼不咬、以小钓大遇到杂鱼，和目标本身脱钩，是不同的经历。手记可以先选一个主要情况，再把有效咬钩、技能使用和来不及处理的环节补在备注里。"],
    ["别把几个窗口，算成几条鱼。", "一次出钓可以尝试多个目标，但前提是准备和转场能接上。规划器把每条鱼的尝试时段分开安排；鱼识前置复杂、或需要提前垫鱼的目标，仍要先按钓法检查完整路线。时间上排得下，不等于实战中必然来得及。"],
    ["下一窗，具体改哪一步？", "有些条件可以提前准备，有些仍受随机影响。先挑一项自己能调整的事：早点到场、核对饵料、确认鱼识路线，或把想用的技能留好。等下一次记录回来，再看看这个调整有没有帮上忙。"],
  ] : [
    ["The window opens. Is the setup ready?", "The final Skyfrond catch was quick, after at least five or six earlier windows. Time and weather still leave prerequisites, intuition and skill choices to connect. Record where the sequence broke, rather than only that there was no catch."],
    ["What happened before the slip?", "No prerequisite bite, unwanted mooch catches and a slipped target describe different events. Choose the main outcome, then add the bites, skills and unfinished steps in the note."],
    ["Several windows do not mean several catches.", "A session can cover several targets if setup and travel connect. The planner separates attempt slots, while intuition chains and pre-catching still need a full guide check. A feasible timetable alone does not establish that every setup is practical."],
    ["What changes at the next window?", "Some preparation is adjustable; some outcomes remain random. Pick one thing to change: arrive earlier, check bait, confirm the intuition route or preserve a skill. Revisit the next entry to see what the change helped with."],
  ];
  return <section className="fish-field-guide" aria-labelledby="fish-field-guide-title" data-motion-scene="section"><header><p className="eyebrow">FIELD NOTES / {zh ? "让一次出钓，留下更多信息" : "KEEP MORE FROM AN ATTEMPT"}</p><h2 id="fish-field-guide-title" tabIndex={-1} data-reading-section="">{zh ? "窗口只是开始，经历还可以拆得更细。" : "The window is the beginning of the story."}</h2></header><ol>{cards.map(([title, body], i) => <li key={title}><span>0{i + 1}</span><h3>{title}</h3><p>{body}</p></li>)}</ol><nav><a href="#fishing-session-title">{zh ? "先安排同一次出钓的几个目标" : "Plan several targets in one session"} ↑</a><Link href={`${prefix}/gaming/windows-and-chance`}>{zh ? "读碧空之心的经历与机会链实验" : "Read Skyfrond and the opportunity-chain experiment"} ↗</Link><a href="#fishing-notebook">{zh ? "回到手记，记录自己的下一窗" : "Return to the notebook for your next window"} ↑</a></nav></section>;
}
