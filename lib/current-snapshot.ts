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
  label: "Now / 16 October 2026",
  title: "Current coordinates",
  updatedAt: "2026-10-16",
  displayDate: "Reviewed 16 October 2026",
  items: [
    { id: "learning", label: "Learning", value: "Management at NUS", detail: "The final regular semester at NUS, connecting management, digital transformation, and structured problem solving.", route: "work" },
    { id: "building", label: "Building", value: "This Personal Digital HQ", detail: "Connecting an inquiry desk, race-weekend tools and explainable workflow experiments in this public home.", route: "about" },
    { id: "following", label: "Following", value: "Formula 1", detail: "Following pace, strategy, evidence, and championship context.", route: "formula-1" },
    { id: "playing", label: "Playing", value: "Final Fantasy XIV and current games", detail: "Returning to iteration, shared execution, and the work of understanding.", route: "gaming" },
  ],
} as const satisfies CurrentSnapshot;

const zh = {
  label: "此刻 / 2026 年 10 月 16 日",
  title: "最近在做什么",
  updatedAt: "2026-10-16",
  displayDate: "复核于 2026 年 10 月 16 日",
  items: [
    { id: "learning", label: "学习", value: "新加坡国立大学管理学", detail: "正在 NUS 完成最后一个常规学期，继续学习管理、数字化转型和问题分析。", route: "work" },
    { id: "building", label: "在做", value: "这个网站", detail: "继续完善作品、个人介绍和兴趣工具，也认真打磨中英文阅读体验。", route: "about" },
    { id: "following", label: "关注", value: "一级方程式", detail: "跟进比赛、圈速和策略，也追踪整个赛季的争冠形势。", route: "formula-1" },
    { id: "playing", label: "游玩", value: "最终幻想 XIV 与近期游戏", detail: "打高难、研究职业，也继续补完鱼王和鱼皇收藏。", route: "gaming" },
  ],
} as const satisfies CurrentSnapshot;

export const currentSnapshots: Record<Locale, CurrentSnapshot> = { en, zh };

