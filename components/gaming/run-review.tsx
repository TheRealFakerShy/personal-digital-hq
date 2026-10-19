import Link from "next/link";
import type { Locale } from "@/lib/site";
export function RunReview({ locale }: { locale: Locale }) {
  const zh = locale === "zh", prefix = zh ? "/zh" : "";
  const entries = zh ? [
    ["《瘟疫公司》：先确认这局用哪套规则", "不同病原体的基因槽、升级树和专属机制，会改变整条路线。复盘时，我想先留下模式、难度和配置，再记发生转折的升级。这样下一次才能分清，是换了路线，还是连比较的条件也换了。"],
    ["CatLife：让结局与成就分开留下", "文字故事有它自己的乐趣，完成清单又提供另一种目标。已有的 33/61 是一份当时的进度留档；继续往下玩时，可以单独记这一局想追什么、哪里改了选择，以及最后出现了什么结局。"],
    ["下一局：只带一个清楚的变化进去", "同时改掉所有做法，很难说清楚什么起了作用。我更愿意把想试的变化说具体，再回看它怎样影响过程。它可以是一段升级顺序，也可以是一个还没试过的故事选择。"],
  ] : [
    ["Plague Inc.: establish this run’s rules", "Pathogen-specific gene slots, trees and mechanics change the route. I want a review to keep the mode, difficulty and configuration beside the upgrades that changed the run. Next time, I can distinguish a different route from a different set of conditions."],
    ["CatLife: keep the ending and the checklist", "The text story and the completion list offer different pleasures. The existing 33/61 is a dated snapshot. A later run can keep its own target, the choice that changed and the ending that followed, without losing the story along the way."],
    ["The next run: take one clear change", "Changing everything at once makes the useful difference harder to identify. I would rather name the change I want to try, then revisit its effect on the run. It might be an upgrade sequence or a story choice I have not explored yet."],
  ];
  return <section className="run-review fish-field-guide" aria-labelledby="run-review-title"><p className="eyebrow">SAVE THE RUN / {zh ? "给下一局留一点线索" : "LEAVE A CLUE FOR NEXT TIME"}</p><h3 id="run-review-title">{zh ? "重开之前，值得留下什么？" : "What is worth keeping before restarting?"}</h3><ol>{entries.map(([title, body], i) => <li key={title}><span>0{i + 1}</span><h4>{title}</h4><p>{body}</p></li>)}</ol><nav><Link href={`${prefix}/gaming/raid-desk`}>{zh ? "把同样的问题带到下一把高难" : "Take the same question into the next raid pull"} ↗</Link><Link href={`${prefix}/work/service-planning#delivery-sequence-title`}>{zh ? "再看一项变化怎样传到整个计划" : "Inspect how one change travels through a plan"} ↗</Link></nav></section>;
}
