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
  title: "当前坐标",
  updatedAt: "2026-10-16",
  displayDate: "复核于 2026 年 10 月 16 日",
  items: [
    { id: "learning", label: "学习", value: "新加坡国立大学管理学", detail: "在新加坡国立大学（NUS）的最后一个常规学期，把管理、数字化转型与结构化问题解决连接起来。", route: "work" },
    { id: "building", label: "构建", value: "这座个人数字总部", detail: "把咨询工作台、比赛周末工具与可解释的流程实验连接进这座公开的数字总部。", route: "about" },
    { id: "following", label: "关注", value: "一级方程式", detail: "关注速度、策略、证据，以及更长的争冠语境。", route: "formula-1" },
    { id: "playing", label: "游玩", value: "最终幻想 XIV 与近期游戏", detail: "在迭代、共同执行与逐步理解中继续练习。", route: "gaming" },
  ],
} as const satisfies CurrentSnapshot;

export const currentSnapshots: Record<Locale, CurrentSnapshot> = { en, zh };

