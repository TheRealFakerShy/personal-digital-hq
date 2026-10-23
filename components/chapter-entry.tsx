import Link from "next/link";
import { NoteArt } from "@/components/life/note-art";
import type { Locale } from "@/lib/site";
export function ChapterEntry({locale,section}:{locale:Locale;section:"work"|"life"}){
 const zh=locale==="zh",work=section==="work";
 return <Link className={`chapter-entry chapter-entry--${section}`} href={`${zh?"/zh":""}${work?"/work/negotiation":"/life/singapore"}`} data-motion-scene="section"><NoteArt motif={work?"handoff":"cities"}/><div><p className="eyebrow">{work?"NUS / NEGOTIATION / 2026":"SINGAPORE / 2026"}</p><h2>{work?(zh?"有了底气，为什么还会谈窄？":"A strong fallback. A narrower conversation."):(zh?"在新加坡，慢慢写下这一年。":"Singapore, in several chapters.")}</h2><p>{work?(zh?"回到一次卖方小组谈判，看看备选方案、价格和条件组合怎样影响讨论。":"Revisit a seller-team negotiation and the role of alternatives, price and complete offers."):(zh?"从 NUS 的谈判练习，走到 Bugis 的课后下午，再读项目、日常与创作的几条线索。":"From a NUS negotiation exercise to an afternoon in Bugis, with projects, ordinary days and creative work along the way.")}</p></div><span aria-hidden="true">↗</span></Link>;
}
