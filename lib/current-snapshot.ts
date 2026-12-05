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
  label: "Now / 5 December 2026",
  title: "Current coordinates",
  updatedAt: "2026-12-05",
  displayDate: "Updated 5 December 2026",
  items: [
    { id: "learning", label: "Learning", value: "Wrapping up my NUS chapter", detail: "My last NUS class ended on 12 November and my coursework is complete. The Learning Atlas brings together the work I want to revisit from Bloomington, Ithaca and Singapore.", route: "work" },
    { id: "building", label: "Building", value: "This Personal Digital HQ", detail: "Photon Relay adds eight original mirror puzzles, daily challenges and a layout editor. Alongside it, Wave Observatory follows signals through time, and Form Foundry turns coordinate rules into 3D objects.", route: "gaming" },
    { id: "following", label: "Following", value: "Formula 1", detail: "Following pace, strategy, evidence, and championship context.", route: "formula-1" },
    { id: "playing", label: "Playing", value: "Final Fantasy XIV, F1 25 and more", detail: "Fishing and raiding in FFXIV, racing in F1 25, with open worlds and earlier sports games on the wider shelf.", route: "gaming" },
  ],
} as const satisfies CurrentSnapshot;

const zh = {
  label: "此刻 / 2026 年 12 月 5 日",
  title: "最近在做什么",
  updatedAt: "2026-12-05",
  displayDate: "更新于 2026 年 12 月 5 日",
  items: [
    { id: "learning", label: "学习", value: "在 NUS 的课程告一段落", detail: "11 月 12 日上完在 NUS 的最后一节课，课程作业也已经结束。想继续回看布卢明顿、伊萨卡和新加坡三段求学里做过的东西，可以从求学地图开始。", route: "work" },
    { id: "building", label: "在做", value: "这个网站", detail: "光子接力加入八道原创镜面关卡、每日挑战与布局编辑器。波场观察室沿着时间追踪信号，形态铸造室则把坐标关系变成立体形体。它们让这个网站有了更多可以亲手尝试的内容。", route: "gaming" },
    { id: "following", label: "关注", value: "一级方程式", detail: "跟进比赛、圈速和策略，也追踪整个赛季的争冠形势。", route: "formula-1" },
    { id: "playing", label: "游玩", value: "最终幻想 XIV、F1 25 与更多游戏", detail: "FF14 里打高难、钓鱼，也玩 F1 25；开放世界和以前常玩的球类游戏，也留在游戏架上。", route: "gaming" },
  ],
} as const satisfies CurrentSnapshot;

export const currentSnapshots: Record<Locale, CurrentSnapshot> = { en, zh };

