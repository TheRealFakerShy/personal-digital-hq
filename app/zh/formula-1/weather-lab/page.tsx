import type { Metadata } from "next";
import { RaceWeatherLab } from "@/components/formula-1/race-weather-lab";
import { SiteShell } from "@/components/site-shell";
import { weatherLabPath } from "@/lib/race-weather-lab";

export const metadata: Metadata = {
  title: "19 号赛况压力测试",
  description: "用六种降雨与安全车赛况测试 576 套预案，比较保底积分、平均积分和最大用时损失。",
  alternates: { canonical: "/zh" + weatherLabPath, languages: { en: weatherLabPath, "zh-CN": "/zh" + weatherLabPath } },
};

export default function Page() {
  return <SiteShell locale="zh" route="formula-1" alternateHref={weatherLabPath}><RaceWeatherLab locale="zh" /></SiteShell>;
}
