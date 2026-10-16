"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { activeTour, tourStopHref } from "@/lib/profile-trails";
import type { Locale } from "@/lib/site";
export function TourContinuity({ locale }: { locale: Locale }) {
  const params = useSearchParams(), pathname = usePathname(), zh = locale === "zh";
  const tour = activeTour(params.toString(), pathname, locale);
  if (!tour) return null;
  const { trail, index } = tour, next = trail.stops[index + 1];
  return <nav className="tour-continuity" aria-label={zh ? "当前人物导览" : "Current personal tour"} data-signal={trail.signal}><div><span>{zh ? "人物导览" : "PERSONAL TOUR"} · 0{index + 1}/03</span><strong>{trail[locale][0]}</strong><p>{trail.stops[index][locale][0]}</p></div><div>{index > 0 ? <Link href={tourStopHref(trail, index - 1, locale)}>← {zh ? "上一站" : "Previous stop"}</Link> : null}{next ? <Link className="tour-next" href={tourStopHref(trail, index + 1, locale)}>{zh ? "下一站" : "Next stop"}: {next[locale][0]} ↗</Link> : <Link className="tour-next" href={`${zh ? "/zh" : ""}/about#personal-tours`}>{zh ? "三站之后，换个视角" : "Three stops explored. Choose another perspective"} ↗</Link>}<Link href={`${zh ? "/zh" : ""}/about#personal-tours`}>{zh ? "全部导览" : "All tours"}</Link><Link href={tourStopHref(trail, index, zh ? "en" : "zh")} hrefLang={zh ? "en" : "zh-CN"} lang={zh ? "en" : "zh-CN"}>{zh ? "English" : "简体中文"}</Link></div></nav>;
}
