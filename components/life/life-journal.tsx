import { ChapterEntry } from "@/components/chapter-entry";
import { NoteAnthology } from "@/components/life/note-anthology";
import { NoteSubscription } from "@/components/life/note-subscription";
import { JournalBrowser } from "./journal-browser";
import { CityInvitation } from "@/components/city-observatory/invitation";
import { ArtInvitation } from "@/components/gaming/art-invitation";
import type { CSSProperties } from "react";
import Link from "next/link";
import { lifeNotes } from "@/lib/life-notes";
import type { Locale } from "@/lib/site";

export function LifeJournal({ locale }: { locale: Locale }) {
  const zh = locale === "zh", prefix = zh ? "/zh" : "";
  return <div className="life-journal">
    <nav className="journal-index" aria-label={zh ? "生活栏目" : "Life sections"}><a href="#field-notes">{zh ? "生活札记" : "Field notes"}<span>01—{String(lifeNotes.length).padStart(2, "0")}</span></a><Link href={`${prefix}/life/city-observatory`}>{zh ? "城市观察台" : "City observatory"}<span>{zh ? "全球城市，同一时刻 ↗" : "Worldwide cities, one instant ↗"}</span></Link><Link href={`${prefix}/life/play`}>{zh ? "原创小游戏" : "Original mini-games"}<span>{zh ? "两款原创小游戏 ↗" : "Two original mini-games ↗"}</span></Link><Link href={`${prefix}/work#decision-notebook`}>{zh ? "判断与复盘" : "Decisions revisited"}<span>{zh ? "跨领域笔记 ↗" : "Across disciplines ↗"}</span></Link></nav>
    <ChapterEntry locale={locale} section="life"/>
    <section id="field-notes" aria-labelledby="field-notes-title" data-motion-scene="section">
      <header className="journal-heading"><p className="eyebrow">SINGAPORE / FIELD NOTES</p><h2 id="field-notes-title">{zh ? <>把生活的<br />具体模样留下来。</> : <>Keep the texture<br />of an ordinary day.</>}</h2><p>{zh ? "抬头看天、走路、吃饭、课堂上 21 厘米的塔，还有创作、设计细节与想做的小工具。这些小事，慢慢拼出我在新加坡的生活。" : "A grey sky, walks, dinner plans, a classroom tower, creative briefs, interface details and small tools I want to explore. A few small stories from life in Singapore."}</p></header>
      <JournalBrowser locale={locale}/>
    </section>
    <NoteAnthology locale={locale}/><NoteSubscription locale={locale}/><CityInvitation locale={locale} />
    <ArtInvitation locale={locale} />
    <section className="play-invitation" data-motion-scene="section" aria-labelledby="play-invitation-title"><div><p className="eyebrow">PLAY / ONE MORE LAYER</p><h2 id="play-invitation-title">{zh ? "读到这里，动手搭一座。" : "Now build something."}</h2><p>{zh ? "搭一座八层小塔，或解开一组信号回路。一款练对齐与余量，一款琢磨动作之间的连锁变化；都可以慢慢来。" : "Build an eight-layer tower or untangle a signal circuit. Explore alignment and room for error, then try a puzzle of connected moves. Both offer room to think."}</p><Link className="journal-cta" href={`${prefix}/life/play`}>{zh ? "选择一款小游戏" : "Choose a game"}<span aria-hidden="true">↗</span></Link></div><div className="invitation-tower" aria-hidden="true">{[0,1,2,3,4,5].map(i => <i key={i} style={{ "--layer":i } as CSSProperties} />)}</div></section>
  </div>;
}
