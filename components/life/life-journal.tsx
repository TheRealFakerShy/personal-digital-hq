import { CityInvitation } from "@/components/city-observatory/invitation";
import { ArtInvitation } from "@/components/gaming/art-invitation";
import type { CSSProperties } from "react";
import Link from "next/link";
import { lifeNotes, noteDate } from "@/lib/life-notes";
import type { Locale } from "@/lib/site";
import { NoteArt } from "./note-art";

export function LifeJournal({ locale }: { locale: Locale }) {
  const zh = locale === "zh", prefix = zh ? "/zh" : "";
  return <div className="life-journal">
    <nav className="journal-index" aria-label={zh ? "生活栏目" : "Life sections"}><a href="#field-notes">{zh ? "生活札记" : "Field notes"}<span>01—{String(lifeNotes.length).padStart(2, "0")}</span></a><Link href={`${prefix}/life/city-observatory`}>{zh ? "城市观察台" : "City observatory"}<span>{zh ? "全球城市，同一时刻 ↗" : "Worldwide cities, one instant ↗"}</span></Link><Link href={`${prefix}/life/play`}>{zh ? "再搭一层" : "One More Layer"}<span>{zh ? "原创小游戏 ↗" : "Original mini-game ↗"}</span></Link><Link href={`${prefix}/work#decision-notebook`}>{zh ? "判断与复盘" : "Decisions revisited"}<span>{zh ? "跨领域笔记 ↗" : "Across disciplines ↗"}</span></Link></nav>
    <section id="field-notes" aria-labelledby="field-notes-title" data-motion-scene="section">
      <header className="journal-heading"><p className="eyebrow">SINGAPORE / FIELD NOTES</p><h2 id="field-notes-title">{zh ? <>把生活的<br />具体模样留下来。</> : <>Keep the texture<br />of an ordinary day.</>}</h2><p>{zh ? "抬头看天、走路、吃饭、课堂上 21 厘米的塔，还有反复琢磨的设计细节。这些小事，慢慢拼出我在新加坡的生活。" : "A grey sky, walks, dinner plans, a classroom tower and the interface details I keep noticing. A few small stories from life in Singapore."}</p></header>
      <div className="journal-grid">{lifeNotes.map((note, i) => <Link className="journal-card" href={`${prefix}${note.href}`} key={note.slug} data-motion-scene="context"><div className="journal-card-art"><span>0{i + 1}</span><NoteArt motif={note.motif} /></div><div className="journal-card-copy"><p className="eyebrow">{note[locale].category}</p><h3>{note[locale].title}</h3><p>{note[locale].deck}</p><footer><time dateTime={note.date}>{noteDate(note.date, locale)}</time><span>{zh ? "阅读札记 ↗" : "Read the note ↗"}</span></footer></div></Link>)}</div>
    </section>
    <CityInvitation locale={locale} />
    <ArtInvitation locale={locale} />
    <section className="play-invitation" data-motion-scene="section" aria-labelledby="play-invitation-title"><div><p className="eyebrow">PLAY / ONE MORE LAYER</p><h2 id="play-invitation-title">{zh ? "读到这里，动手搭一座。" : "Now build something."}</h2><p>{zh ? "八层，逐层对齐。每次偏差都会削掉一点宽度；下一步有多少余地，由这一层决定。可以挑战时机，也可以慢慢调整。" : "Eight layers. Line them up. Every overhang trims your room for the next move. Play for timing, or take your time in planning mode."}</p><Link className="journal-cta" href={`${prefix}/life/play`}>{zh ? "开始「再搭一层」" : "Play One More Layer"}<span aria-hidden="true">↗</span></Link></div><div className="invitation-tower" aria-hidden="true">{[0,1,2,3,4,5].map(i => <i key={i} style={{ "--layer":i } as CSSProperties} />)}</div></section>
  </div>;
}
