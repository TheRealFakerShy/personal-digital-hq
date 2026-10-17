"use client";
import { useState } from "react";
import { cityComparisonLink, type CityComparison } from "@/lib/city-comparison-link";
import { useHydrated } from "@/lib/use-hydrated";
import type { Locale } from "@/lib/site";

export function ComparisonShare({ state, locale }: { state: CityComparison; locale: Locale }) {
  const ready = useHydrated(), zh = locale === "zh", [language, setLanguage] = useState<Locale>(locale), [feedback, setFeedback] = useState("");
  const url = cityComparisonLink(state, language);
  async function copy() {
    if (!url) return;
    try { await navigator.clipboard.writeText(url); setFeedback(zh ? "比较链接已复制。" : "Comparison link copied."); }
    catch { setFeedback(zh ? "请选中下方链接复制。" : "Select and copy the link below."); }
  }
  return <details className="comparison-share"><summary>{zh ? "把这两座城分享出去" : "Share these two cities"} <span aria-hidden="true">↗</span></summary><div><p>{zh ? "链接会保留所选城市、指标和时间轴位置。接收者可以自行更新预报；链接不包含本次读取的数据。" : "The link keeps your cities, metric and position on the timeline. The recipient can update the forecasts; this visit’s readings are not included."}</p><label>{zh ? "分享页面语言" : "Shared page language"}<select disabled={!ready} value={language} onChange={event => { setLanguage(event.target.value as Locale); setFeedback(""); }}><option value="zh">简体中文</option><option value="en">English</option></select></label><label>{zh ? "双城比较链接" : "City comparison link"}<input readOnly value={url ?? ""} onFocus={event => event.currentTarget.select()} /></label><button type="button" disabled={!ready || !url} onClick={() => void copy()}>{zh ? "复制比较链接" : "Copy comparison link"}</button><p role="status">{feedback}</p></div></details>;
}
