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
  label: "Now / 12 December 2026",
  title: "Current coordinates",
  updatedAt: "2026-12-12",
  displayDate: "Updated 12 December 2026",
  items: [
    { id: "learning", label: "Learning", value: "Wrapping up my NUS chapter", detail: "My last NUS class ended on 12 November and my coursework is complete. The Learning Atlas brings together the work I want to revisit from Bloomington, Ithaca and Singapore.", route: "work" },
    { id: "building", label: "Building", value: "This Personal Digital HQ", detail: "Cell Studio turns seeds and weighted distances into mosaics and extruded pieces. Tour Workshop keeps visiting orders editable, while Linkage Atelier draws from rigid-bar geometry.", route: "gaming" },
    { id: "following", label: "Following", value: "Formula 1", detail: "I’m looking at the last few metres of a race. Finish Camera puts an overhead replay beside a continuous timing strip so I can compare the two.", route: "formula-1" },
    { id: "playing", label: "Playing", value: "Final Fantasy XIV, F1 25 and more", detail: "Fishing and raiding in FFXIV, racing in F1 25, with open worlds and earlier sports games on the wider shelf.", route: "gaming" },
  ],
} as const satisfies CurrentSnapshot;

const zh = {
  label: "此刻 / 2026 年 12 月 12 日",
  title: "最近在做什么",
  updatedAt: "2026-12-12",
  displayDate: "更新于 2026 年 12 月 12 日",
  items: [
    { id: "learning", label: "学习", value: "在 NUS 的课程告一段落", detail: "11 月 12 日上完在 NUS 的最后一节课，课程作业也已经结束。想继续回看布卢明顿、伊萨卡和新加坡三段求学里做过的东西，可以从求学地图开始。", route: "work" },
    { id: "building", label: "在做", value: "这个网站", detail: "分区画室从种子与加权距离生成镶嵌图案和立体切片。巡回工坊继续编辑访问顺序，连杆画坊则从刚杆几何绘图。", route: "gaming" },
    { id: "following", label: "关注", value: "一级方程式", detail: "最近在看冲线前后的几米。终点判读室把俯视回放和连续终点图放在一起，可以来回对照。", route: "formula-1" },
    { id: "playing", label: "游玩", value: "最终幻想 XIV、F1 25 与更多游戏", detail: "FF14 里打高难、钓鱼，也玩 F1 25；开放世界和以前常玩的球类游戏，也留在游戏架上。", route: "gaming" },
  ],
} as const satisfies CurrentSnapshot;

export const currentSnapshots: Record<Locale, CurrentSnapshot> = { en, zh };

