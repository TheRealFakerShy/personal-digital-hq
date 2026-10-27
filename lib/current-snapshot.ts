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
  label: "Now / 27 October 2026",
  title: "Current coordinates",
  updatedAt: "2026-10-27",
  displayDate: "Reviewed 27 October 2026",
  items: [
    { id: "learning", label: "Learning", value: "Management at NUS", detail: "Working through the final NUS projects: choosing strategic problems, examining evidence and comparing possible responses.", route: "work" },
    { id: "building", label: "Building", value: "This Personal Digital HQ", detail: "Bringing original projects, annotated images, Singapore field notes and a wider gaming story into one public home.", route: "about" },
    { id: "following", label: "Following", value: "Formula 1", detail: "Following pace, strategy, evidence, and championship context.", route: "formula-1" },
    { id: "playing", label: "Playing", value: "Final Fantasy XIV, F1 25 and more", detail: "Fishing and raiding in FFXIV, racing in F1 25, with open worlds and earlier sports games on the wider shelf.", route: "gaming" },
  ],
} as const satisfies CurrentSnapshot;

const zh = {
  label: "此刻 / 2026 年 10 月 27 日",
  title: "最近在做什么",
  updatedAt: "2026-10-27",
  displayDate: "复核于 2026 年 10 月 27 日",
  items: [
    { id: "learning", label: "学习", value: "新加坡国立大学管理学", detail: "正在推进 NUS 的期末项目：选清战略问题、梳理证据，再比较可行的解决路径。", route: "work" },
    { id: "building", label: "在做", value: "这个网站", detail: "继续补充原作细读、新加坡札记和游戏经历，也把目录、双语阅读与页面交互打磨好。", route: "about" },
    { id: "following", label: "关注", value: "一级方程式", detail: "跟进比赛、圈速和策略，也追踪整个赛季的争冠形势。", route: "formula-1" },
    { id: "playing", label: "游玩", value: "最终幻想 XIV、F1 25 与更多游戏", detail: "FF14 里打高难、钓鱼，也玩 F1 25；开放世界和以前常玩的球类游戏，也留在游戏架上。", route: "gaming" },
  ],
} as const satisfies CurrentSnapshot;

export const currentSnapshots: Record<Locale, CurrentSnapshot> = { en, zh };

