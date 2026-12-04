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
  label: "Now / 4 December 2026",
  title: "Current coordinates",
  updatedAt: "2026-12-04",
  displayDate: "Updated 4 December 2026",
  items: [
    { id: "learning", label: "Learning", value: "Wrapping up my NUS chapter", detail: "My last NUS class ended on 12 November and my coursework is complete. The Learning Atlas brings together the work I want to revisit from Bloomington, Ithaca and Singapore.", route: "work" },
    { id: "building", label: "Building", value: "This Personal Digital HQ", detail: "Signal Garden turns local rules into evolving patterns. Echo Atlas adds six original voyages, sonar surveys, daily charts and a log you can replay or share. Both live inside this Personal Digital HQ.", route: "gaming" },
    { id: "following", label: "Following", value: "Formula 1", detail: "Following pace, strategy, evidence, and championship context.", route: "formula-1" },
    { id: "playing", label: "Playing", value: "Final Fantasy XIV, F1 25 and more", detail: "Fishing and raiding in FFXIV, racing in F1 25, with open worlds and earlier sports games on the wider shelf.", route: "gaming" },
  ],
} as const satisfies CurrentSnapshot;

const zh = {
  label: "此刻 / 2026 年 12 月 4 日",
  title: "最近在做什么",
  updatedAt: "2026-12-04",
  displayDate: "更新于 2026 年 12 月 4 日",
  items: [
    { id: "learning", label: "学习", value: "在 NUS 的课程告一段落", detail: "11 月 12 日上完在 NUS 的最后一节课，课程作业也已经结束。想继续回看布卢明顿、伊萨卡和新加坡三段求学里做过的东西，可以从求学地图开始。", route: "work" },
    { id: "building", label: "在做", value: "这个网站", detail: "信号花园让简单规则长成不断变化的图案。回声航图则加入六次原创远航、声呐测绘、每日海图和可回放、可分享的航程。它们都在这个网站里。", route: "gaming" },
    { id: "following", label: "关注", value: "一级方程式", detail: "跟进比赛、圈速和策略，也追踪整个赛季的争冠形势。", route: "formula-1" },
    { id: "playing", label: "游玩", value: "最终幻想 XIV、F1 25 与更多游戏", detail: "FF14 里打高难、钓鱼，也玩 F1 25；开放世界和以前常玩的球类游戏，也留在游戏架上。", route: "gaming" },
  ],
} as const satisfies CurrentSnapshot;

export const currentSnapshots: Record<Locale, CurrentSnapshot> = { en, zh };

