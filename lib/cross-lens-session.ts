import { crossLensDecks } from "@/lib/cross-lens";

export const crossLensNoteLimit = 1200;

export function crossLensIndex(query: string) {
  const id = new URLSearchParams(query).get("lens");
  const index = crossLensDecks.findIndex(deck => deck.id === id);
  return index < 0 ? 0 : index;
}

export function crossLensNoteKey(deckId: string) {
  return "ljl-cross-lens-note-v1:" + deckId;
}

export function crossLensHandout(index: number, locale: "en" | "zh", note: string) {
  const deck = crossLensDecks[index];
  const [title, prompt] = deck[locale];
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  return [
    "# " + title, "", prompt, "",
    ...deck.stops.flatMap(([path, zhTitle, zhPrompt, enTitle, enPrompt]) => [
      "## " + (zh ? zhTitle : enTitle),
      zh ? zhPrompt : enPrompt,
      "https://www.ronaldoli.com" + prefix + path,
      "",
    ]),
    "## " + (zh ? "我的观察" : "My observation"), "",
    note.slice(0, crossLensNoteLimit).trim(), "",
  ].join("\n");
}
