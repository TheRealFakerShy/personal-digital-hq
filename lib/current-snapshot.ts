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
  updatedAt: "2026-09-23";
  displayDate: string;
  items: readonly CurrentThread[];
};

const en = {
  label: "Now / 23 September 2026",
  title: "Current coordinates",
  updatedAt: "2026-09-23",
  displayDate: "Reviewed 23 September 2026",
  items: [
    { id: "learning", label: "Learning", value: "Management at NUS", detail: "Management study remains the current learning frame.", route: "work" },
    { id: "building", label: "Building", value: "This Personal Digital HQ", detail: "Refining the structure, language, and connections of this public home.", route: "about" },
    { id: "following", label: "Following", value: "Formula 1", detail: "Following pace, strategy, evidence, and championship context.", route: "formula-1" },
    { id: "playing", label: "Playing", value: "Final Fantasy XIV and current games", detail: "Returning to iteration, shared execution, and the work of understanding.", route: "gaming" },
  ],
} as const satisfies CurrentSnapshot;

const zh = {
  label: "此刻 / 2026 年 9 月 23 日",
  title: "当前坐标",
  updatedAt: "2026-09-23",
  displayDate: "复核于 2026 年 9 月 23 日",
  items: [
    { id: "learning", label: "学习", value: "NUS 管理学", detail: "管理学学习仍是此刻理解问题的重要框架。", route: "work" },
    { id: "building", label: "构建", value: "这座个人数字总部", detail: "继续梳理这处公共空间的结构、语言与彼此连接。", route: "about" },
    { id: "following", label: "关注", value: "一级方程式", detail: "关注速度、策略、证据，以及更长的争冠语境。", route: "formula-1" },
    { id: "playing", label: "游玩", value: "最终幻想 XIV 与近期游戏", detail: "在迭代、共同执行与逐步理解中继续练习。", route: "gaming" },
  ],
} as const satisfies CurrentSnapshot;

export const currentSnapshots: Record<Locale, CurrentSnapshot> = { en, zh };
