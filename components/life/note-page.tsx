import {noteMinutes} from "@/lib/note-reader";
import { encodePair, pairings, preset } from "@/lib/reading-pairs";
import { noteFor } from "@/lib/life-notes";
import {NoteReader} from "@/components/life/note-reader";
import { NoteConnections } from "@/components/life/note-connections";
import { SaveReading } from "@/components/reading-list";
import { ReadingSurface } from "@/components/reading-surface";
import { AirReadingDesk } from "@/components/life/air-reading-desk";
import Link from "next/link";
import { relatedNotes, noteDate, noteNext, type LifeNote } from "@/lib/life-notes";
import type { Locale } from "@/lib/site";
import { NoteArt } from "./note-art";

export function NotePage({ note, locale }: { note: LifeNote; locale: Locale }) {
  const zh = locale === "zh", prefix = zh ? "/zh" : "", copy = note[locale];
  const themeIndex = pairings.findIndex(([a, b]) => a === note.slug || b === note.slug);
  const theme = pairings[themeIndex];
  const companion = theme && noteFor(theme[0] === note.slug ? theme[1] : theme[0]);
  return <article className={`life-note life-note--${note.motif}`}>
    <header className="note-hero" data-motion-scene="hero"><Link href={`${prefix}/life`}>← {zh ? "生活与随笔" : "Life & Notes"}</Link><p className="eyebrow">{copy.category} / <time dateTime={note.date}>{noteDate(note.date,locale)}</time></p><h1>{copy.title}</h1>{note.publishedAt?<p className="note-publication">{zh?"发布于 ":"Published "}<time dateTime={note.publishedAt}>{noteDate(note.publishedAt,locale)}</time></p>:null}<p>{copy.deck}</p><div className="note-hero-art"><NoteArt motif={note.motif} /><ul>{copy.facts.map(fact => <li key={fact}>{fact}</li>)}</ul></div></header>
    <SaveReading locale={locale} kind={`note-${note.slug}`}/><ReadingSurface locale={locale} minutes={noteMinutes(note,locale)}><div className="note-body article-prose" id="article-text" data-motion-scene="section"><NoteReader note={note} locale={locale}/><div className="note-afterword">{note.motif === "air" ? <AirReadingDesk locale={locale}/> : null}{note.motif === "air" || note.motif === "walk" || note.motif === "cities" ? <Link className="note-city-link" href={`${prefix}/life/city-observatory`}>{zh ? "在城市观察台，换个角度看看天空 ↗" : "Explore the sky from another city ↗"}<span>{zh ? "从熟悉的城市出发，也可以检索全球城市，对照天气、空气预报、日光与时差。" : "Start with familiar cities, or search worldwide to compare forecasts, daylight and time zones."}</span></Link> : null}{note.motif === "market" || note.motif === "conversation" ? <Link className="note-city-link" href={`${prefix}/work/offer-studio`}>{zh ? "价格之外，还能怎样谈？ ↗" : "What matters besides the price? ↗"}<span>{zh ? "进入条件组合实验室，对照两份完整提案，再想想下一步值得问什么。" : "Enter the offer studio, compare two complete packages and choose a question to ask next."}</span></Link> : null}<NoteConnections locale={locale} motif={note.motif}/><aside className="note-takeaway"><span>{zh ? "留下这一点" : "A thought to keep"}</span><p>{copy.takeaway}</p></aside><Link className="journal-cta" href={`${prefix}${noteNext(note)}`}>{copy.nextLabel}<span aria-hidden="true">↗</span></Link></div></div></ReadingSurface>
    {companion && <aside className="note-pair">
      <div>
        <p className="eyebrow">{zh ? "对读桌" : "Reading desk"} / {theme[zh ? 2 : 3]}</p>
        <p>{theme[zh ? 4 : 5]}</p>
      </div>
      <a href={prefix + "/life?pair=" + encodePair(preset(themeIndex,locale)) + "#reading-pairs"}>
        {zh ? "对读《" + companion.zh.title.replace(/。$/, "") + "》" : "Read with “" + companion.en.title + "”"} ↗
      </a>
    </aside>}
    <nav className="note-other" aria-label={zh ? "更多札记" : "More field notes"}><p className="eyebrow">{zh ? "继续翻阅" : "Keep reading"}</p>{relatedNotes(note).map(n => <Link key={n.slug} href={`${prefix}${n.href}`}><span>{n[locale].category}</span><strong>{n[locale].title}</strong><b aria-hidden="true">↗</b></Link>)}<Link className="note-all" href={`${prefix}/life#field-notes`}>{zh ? "浏览全部札记" : "Browse all field notes"}<b aria-hidden="true">↗</b></Link></nav>
  </article>;
}
