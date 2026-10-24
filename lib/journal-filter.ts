import type { LifeNote } from "@/lib/life-notes";

export type JournalTopic = "all" | "everyday" | "learning" | "design";
export function journalTopic(note: LifeNote): Exclude<JournalTopic, "all"> {
  return (note.motif === "questions" || note.motif === "interface" || note.motif === "handoff" || note.motif === "brief") ? "design" : note.motif === "conversation" || note.motif === "market" || note.motif === "tower" || note.motif === "tools" || note.motif === "practice" ? "learning" : "everyday";
}
export function filterJournal(notes: readonly LifeNote[], topic: JournalTopic, query: string) {
  const tokens = query.normalize("NFKC").toLocaleLowerCase().trim().slice(0, 160).split(/\s+/).filter(Boolean);
  return notes.filter(note => (topic === "all" || journalTopic(note) === topic) && tokens.every(token => [note.en, note.zh].some(copy => [copy.title, copy.deck, copy.category, ...copy.facts, ...copy.paragraphs].join(" ").normalize("NFKC").toLocaleLowerCase().includes(token))));
}

/** ISO note dates; ties retain editorial order in both directions. Never mutates its input. */
export function sortJournal(notes:readonly LifeNote[],order:"newest"|"oldest"){
 return notes.map((note,index)=>({note,index})).sort((a,b)=>(order==="oldest"?a.note.date.localeCompare(b.note.date):b.note.date.localeCompare(a.note.date))||a.index-b.index).map(item=>item.note);
}
