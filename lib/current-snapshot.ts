import type { Locale, RouteKey } from "@/lib/site";

export type CurrentThread = {
  id: "learning" | "building" | "following" | "playing";
  label: string;
  value: string;
  detail: string;
  route: RouteKey;
};

export type CurrentSnapshot = {
  label: string;
  title: string;
  updatedAt: string;
  displayDate: string;
  items: readonly CurrentThread[];
};

const en = {
  label: "Now / 13 November 2026",
  title: "Current coordinates",
  updatedAt: "2026-11-13",
  displayDate: "Reviewed 13 November 2026",
  items: [
    { id: "learning", label: "Learning", value: "Management at NUS", detail: "My last NUS class ended on 12 November. The Learning Atlas brings the projects and questions from three stages of study together.", route: "work" },
    { id: "building", label: "Building", value: "This Personal Digital HQ", detail: "I’ve added a qualifying simulator and a daylight planner, and opened another route into the original projects and Singapore field notes.", route: "about" },
    { id: "following", label: "Following", value: "Formula 1", detail: "Following pace, strategy, evidence, and championship context.", route: "formula-1" },
    { id: "playing", label: "Playing", value: "Final Fantasy XIV, F1 25 and more", detail: "Fishing and raiding in FFXIV, racing in F1 25, with open worlds and earlier sports games on the wider shelf.", route: "gaming" },
  ],
} as const satisfies CurrentSnapshot;

const zh = {
  label: "此刻 / 2026 年 11 月 13 日",
  title: "最近在做什么",
  updatedAt: "2026-11-13",
  displayDate: "复核于 2026 年 11 月 13 日",
  items: [
    { id: "learning", label: "学习", value: "新加坡国立大学管理学", detail: "11 月 12 日结束了在 NUS 的最后一节课。求学地图把三段学习里留下的项目和问题放在了一起。", route: "work" },
    { id: "building", label: "在做", value: "这个网站", detail: "最近加入了排位发车台和街区日照规划，也把项目原作与新加坡札记串进了求学地图。", route: "about" },
    { id: "following", label: "关注", value: "一级方程式", detail: "跟进比赛、圈速和策略，也追踪整个赛季的争冠形势。", route: "formula-1" },
    { id: "playing", label: "游玩", value: "最终幻想 XIV、F1 25 与更多游戏", detail: "FF14 里打高难、钓鱼，也玩 F1 25；开放世界和以前常玩的球类游戏，也留在游戏架上。", route: "gaming" },
  ],
} as const satisfies CurrentSnapshot;

export const currentSnapshots: Record<Locale, CurrentSnapshot> = { en, zh };

