import Link from "next/link";
import { noteConnections, notePostscripts } from "@/lib/note-connections";
import type { Locale } from "@/lib/site";
export function NoteConnections({ locale, motif }: { locale: Locale; motif: string }) {
  const zh = locale === "zh", links = noteConnections[motif] ?? [], postscript = notePostscripts[motif]?.[locale];
  return <>{postscript ? <aside className="note-postscript"><p className="eyebrow">{zh ? "回看时补记" : "A LATER NOTE"} / <time dateTime="2026-10-17">{zh ? "2026 年 10 月 17 日" : "17 October 2026"}</time></p><p>{postscript}</p></aside> : null}{links.length ? <aside className="note-connections" aria-label={zh ? "相关项目与互动" : "Related projects & experiments"}><p className="eyebrow">{zh ? "换个角度，接着读" : "ANOTHER PERSPECTIVE"}</p>{links.map(item => <Link href={`${zh ? "/zh" : ""}${item.href}`} key={item.href}><strong>{item[locale][0]} <span aria-hidden="true">↗</span></strong><span>{item[locale][1]}</span></Link>)}</aside> : null}</>;
}
