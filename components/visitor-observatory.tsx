"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import type { Locale } from "@/lib/site";
import { offsetMinutes, ownerTimeZone, timeDifference, utcLabel } from "@/lib/local-time";
import { UiIcon } from "@/components/ui-icon";

const subscribe = (listener: () => void) => {
  const tick = () => { if (!document.hidden) listener(); };
  const timer = window.setInterval(tick, 1000);
  document.addEventListener("visibilitychange", tick);
  return () => { clearInterval(timer); document.removeEventListener("visibilitychange", tick); };
};
const snapshot = () => Math.floor(Date.now() / 60000) * 60000;
const serverSnapshot = () => 0;

function Clock({ date, zone, label, zh }: { date: Date | null; zone: string; label: string; zh: boolean }) {
  const locale = zh ? "zh-CN" : "en-GB";
  const time = date ? new Intl.DateTimeFormat(locale, { timeZone: zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date) : "— : —";
  const day = date ? new Intl.DateTimeFormat(locale, { timeZone: zone, month: "short", day: "numeric", weekday: "short" }).format(date) : (zh ? "等待浏览器时钟" : "Waiting for the browser clock");
  const hours = Number(time.split(":")[0]) || 0;
  return <div className="observatory-clock"><div className="clock-orbit" aria-hidden="true" style={{ "--clock-angle": `${hours * 15 - 90}deg` } as CSSProperties}><span /></div><div><p className="eyebrow">{label}</p><p className="clock-digits">{time}</p><p className="clock-date">{day}</p><p className="clock-zone">{zone.replaceAll("_", " ")} {date && <span>· {utcLabel(offsetMinutes(date, zone))}</span>}</p></div></div>;
}

type Weather = { temperature: number; code: number; at: string };
function weatherLabel(code: number, zh: boolean) {
  const labels = code === 0 ? ["Clear sky", "晴"] : code <= 3 ? ["Cloudy", "多云"] : code === 45 || code === 48 ? ["Fog", "雾"] : code >= 51 && code <= 57 ? ["Drizzle", "毛毛雨"] : code >= 61 && code <= 67 ? ["Rain", "雨"] : code >= 71 && code <= 77 ? ["Snow", "雪"] : code >= 80 && code <= 82 ? ["Rain showers", "阵雨"] : code === 85 || code === 86 ? ["Snow showers", "阵雪"] : code >= 95 ? ["Thunderstorm", "雷暴"] : ["Current conditions", "当前天气"];
  return labels[zh ? 1 : 0];
}

export function VisitorObservatory({ locale }: { locale: Locale }) {
  const epoch = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const zh = locale === "zh";
  const date = epoch ? new Date(epoch) : null;
  const zone = epoch ? Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC" : "—";
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "denied" | "error">("idle");
  const [weather, setWeather] = useState<Weather | null>(null);
  const abort = useRef<AbortController | null>(null);
  const requestId = useRef(0);
  useEffect(() => () => { requestId.current++; abort.current?.abort(); }, []);
  const loadWeather = () => {
    if (status === "loading" || status === "ready") return;
    if (!navigator.geolocation) { setStatus("error"); return; }
    setStatus("loading");
    const id = ++requestId.current;
    navigator.geolocation.getCurrentPosition(async position => {
      if (id !== requestId.current) return;
      const controller = new AbortController(); abort.current = controller;
      const timer = setTimeout(() => controller.abort(), 8000);
      try {
        // Round to roughly kilometre resolution before sending to the provider.
        const latitude = position.coords.latitude.toFixed(2), longitude = position.coords.longitude.toFixed(2);
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&timezone=auto`, { signal: controller.signal, credentials: "omit", referrerPolicy: "no-referrer" });
        if (!response.ok) throw new Error("weather unavailable");
        const data = await response.json();
        const current = data.current;
        if (!current || !Number.isFinite(current.temperature_2m) || !Number.isInteger(current.weather_code) || typeof current.time !== "string") throw new Error("invalid weather");
        if (id !== requestId.current) return;
        setWeather({ temperature: current.temperature_2m, code: current.weather_code, at: current.time }); setStatus("ready");
      } catch { if (id === requestId.current) setStatus("error"); }
      finally { clearTimeout(timer); }
    }, error => { if (id === requestId.current) setStatus(error.code === 1 ? "denied" : "error"); }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 });
  };
  return <section className="visitor-observatory" aria-labelledby="observatory-title"><div className="observatory-heading"><div><p className="eyebrow">{zh ? "同一瞬间 / 不同经线" : "Same moment / Different meridians"}</p><h2 id="observatory-title">{zh ? "此刻，与你相遇。" : "A moment, shared."}</h2></div><p>{zh ? "你带来自己的时间，这里留着一枚参考时钟。" : "You bring your local time. I keep a reference clock here."}</p></div><div className="observatory-clocks"><Clock date={date} zone={zone} label={zh ? "你的浏览器时间" : "Your browser time"} zh={zh} /><span className="clock-bridge" aria-hidden="true">↔</span><Clock date={date} zone={ownerTimeZone} label={zh ? "Ronaldo / 参考时间" : "Ronaldo / Reference time"} zh={zh} /></div><p className="clock-difference">{date ? timeDifference(offsetMinutes(date, zone) - offsetMinutes(date, ownerTimeZone), zh) : zh ? "开启 JavaScript 后显示本地时间与时差。" : "Enable JavaScript to see local time and the time difference."}</p><div className="observatory-weather"><div><p className="eyebrow">{zh ? "窗外的天气" : "Outside your window"}</p><p>{zh ? "主动开启后，才向浏览器请求定位，并将舍入到约 1 公里网格的坐标发送给 Open-Meteo。" : "Only on request: your browser asks for location, then sends coordinates rounded to roughly 1 km to Open-Meteo."}</p></div><div className="weather-action"><button type="button" disabled={!epoch || status === "loading" || status === "ready"} onClick={loadWeather}><UiIcon name="sun" />{status === "loading" ? (zh ? "正在获取…" : "Checking…") : status === "ready" ? (zh ? "天气已载入" : "Weather loaded") : (zh ? "查看我附近的天气" : "Show weather near me")}</button><div className="weather-result" role="status">{status === "ready" && weather ? <p><strong>{Math.round(weather.temperature)}°C</strong> · {weatherLabel(weather.code, zh)}<small>{zh ? "模型天气 / 当地更新于" : "Modelled conditions / Local update"} {weather.at.replace("T", " ")}</small></p> : status === "denied" ? <p>{zh ? "未获得定位权限。时钟仍可正常使用。" : "Location wasn’t allowed. The clocks still work."}</p> : status === "error" ? <p>{zh ? "暂时无法获取天气，请稍后重试。" : "Weather is unavailable. Please try again later."}</p> : null}</div></div></div><div className="observatory-footnote"><p>{zh ? "时区来自浏览器设置，不代表精确位置。站主参考时区为新加坡，并非实时位置或在线状态。位置不保存在本站。" : "Time zone comes from browser settings, not precise location. The owner’s reference zone is Singapore, not live location or online status. This site does not store your location."}</p><a href="https://open-meteo.com/" target="_blank" rel="noreferrer">{zh ? "天气数据" : "Weather data"} · Open-Meteo ↗</a></div></section>;
}
