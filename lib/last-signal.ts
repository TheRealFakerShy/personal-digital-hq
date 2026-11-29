import type { Locale } from "@/lib/site";

export type SignalCopy = Record<Locale, string>;
export const pair = (en: string, zh: string): SignalCopy => ({ en, zh });

export const lastSignalPath = "/explore/last-signal";
export const lastSignalApi = "/api/last-signal.json";
export const signalTitle = pair("Last Signal", "末班信号");
export const signalDescription = pair(
  "An interactive novella in four chapters. Take over a harbour ferry shift, follow the signals and discover five different endings.",
  "原创四章互动小说。接手港口末班渡轮的值班室，循着信号找出五种不同的结局。",
);
export const signalChapterTitles = [
  pair("The light on the jetty", "长堤上的灯"),
  pair("A voice with no name", "没有名字的声音"),
  pair("The crossing window", "最后的过海窗口"),
  pair("Before morning", "天亮之前"),
] as const;
export const signalLength = 12;
export const departureMinute = 62;
export const signalStart = 22 * 60 + 38;
export const signalVersion = 1;
export const signalSaveKey = "ronaldoli-last-signal-v1";

export const signalNotePaths = ["/life/notes/the-price-of-the-last-ferry", "/life/notes/a-branch-that-remembers"] as const;
