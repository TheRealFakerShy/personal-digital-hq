"use client";

import { useEffect, useSyncExternalStore } from "react";
import { autoSourceStorageKey, themeStorageKey, type AutoSource, type ThemePreference } from "@/lib/theme";
import { minuteSnapshot, minuteServerSnapshot, subscribeMinute } from "@/lib/browser-clock";
import { resolveAppearance } from "@/lib/appearance";
import { daylightAt } from "@/lib/daylight";
import type { SolarLocation } from "@/lib/daylight";
import type { Locale } from "@/lib/site";
import { useVisitorEnvironment } from "@/components/use-visitor-environment";
import { UiIcon } from "@/components/ui-icon";
import { DisplaySettings } from "@/components/display-settings";

const subscribe = (listener: () => void) => { window.addEventListener("theme-preference", listener); return () => window.removeEventListener("theme-preference", listener); };
const snapshot = () => `${document.documentElement.dataset.themePreference ?? "auto"}|${document.documentElement.dataset.autoSource ?? "clock"}`;
const serverSnapshot = () => "";
function apply(preference: ThemePreference, source: AutoSource, location: SolarLocation | null) {
  const resolved = resolveAppearance(preference, source, new Date(), matchMedia("(prefers-color-scheme: dark)").matches, location);
  document.documentElement.setAttribute("data-theme", resolved.theme);
  document.documentElement.setAttribute("data-theme-basis", resolved.basis);
}

export function HeaderControls({ locale }: { locale: Locale }) {
  const raw = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const epoch = useSyncExternalStore(subscribeMinute, minuteSnapshot, minuteServerSnapshot);
  const environment = useVisitorEnvironment();
  const [preference, source] = raw.split("|") as [ThemePreference | "", AutoSource];
  const zh = locale === "zh";
  useEffect(() => {
    const root = document.documentElement, media = matchMedia("(prefers-color-scheme: dark)");
    const resolve = () => apply((root.dataset.themePreference as ThemePreference) || "auto", (root.dataset.autoSource as AutoSource) || "clock", environment.location);
    const storage = (event: StorageEvent) => {
      if (![themeStorageKey, autoSourceStorageKey, null].includes(event.key)) return;
      try {
        const p = localStorage.getItem(themeStorageKey), a = localStorage.getItem(autoSourceStorageKey);
        root.dataset.themePreference = p === "light" || p === "dark" ? p : "auto";
        root.dataset.autoSource = a === "system" || a === "sun" ? a : "clock";
      } catch { root.dataset.themePreference = "auto"; root.dataset.autoSource = "clock"; }
      resolve(); window.dispatchEvent(new Event("theme-preference"));
    };
    resolve(); media.addEventListener("change", resolve); window.addEventListener("storage", storage);
    return () => { media.removeEventListener("change", resolve); window.removeEventListener("storage", storage); };
  }, [raw, epoch, environment.location]);
  useEffect(() => {
    const header = document.querySelector(".site-header");
    const menus = () => Array.from(header?.querySelectorAll<HTMLDetailsElement>("details") ?? []);
    const close = (event: PointerEvent) => menus().forEach(menu => { if (!menu.contains(event.target as Node)) menu.open = false; });
    const escape = (event: KeyboardEvent) => { if (event.key !== "Escape") return; menus().filter(menu => menu.open).forEach(menu => { const focused = menu.contains(document.activeElement); menu.open = false; if (focused) menu.querySelector("summary")?.focus(); }); };
    document.addEventListener("pointerdown", close); document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", escape); };
  }, []);
  const choose = (p: ThemePreference, a: AutoSource = source || "clock") => {
    document.documentElement.setAttribute("data-theme-preference", p); document.documentElement.setAttribute("data-auto-source", a);
    apply(p, a, environment.location);
    try { localStorage.setItem(themeStorageKey, p); localStorage.setItem(autoSourceStorageKey, a); } catch {}
    window.dispatchEvent(new Event("theme-preference"));
  };
  const options = [{ id: "light", label: zh ? "浅色模式" : "Light mode", icon: "sun" }, { id: "dark", label: zh ? "深色模式" : "Dark mode", icon: "moon" }, { id: "auto", label: zh ? "自动" : "Auto", icon: "auto" }] as const;
  const sources = [{ id: "system", label: zh ? "跟随系统" : "Follow system" }, { id: "clock", label: zh ? "按本地时间" : "Local schedule" }, { id: "sun", label: zh ? "随日出日落" : "Sunrise & sunset" }] as const;
  const solar = epoch && environment.location && source === "sun" ? daylightAt(new Date(epoch), environment.location) : null;
  const solarTime = (at: number | null) => at && environment.location ? new Intl.DateTimeFormat(zh ? "zh-CN" : "en-GB", { timeZone: environment.location.timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(at) : "—";
  const note = source === "system" ? (zh ? "由设备的外观设置决定。" : "Uses your device’s appearance setting.") : source === "sun" ? solar ? solar.polar ? (zh ? `当前地区处于${solar.polar === "day" ? "极昼" : "极夜"}。` : `Polar ${solar.polar === "day" ? "day" : "night"} at this location.`) : `${zh ? "日出" : "Sunrise"} ${solarTime(solar.sunrise)} · ${zh ? "日落" : "Sunset"} ${solarTime(solar.sunset)}` : (zh ? "城市暂不可用，先按本地 07:00–19:00 切换。" : "City unavailable: using the local 07:00–19:00 schedule.") : (zh ? "本地 07:00–19:00 使用浅色，其余时间使用深色。" : "Light from 07:00–19:00 in your browser’s time zone; dark otherwise.");
  return <details className="header-menu theme-menu"><summary className="utility-button" aria-label={zh ? "外观设置" : "Appearance"} title={zh ? "外观设置" : "Appearance"}><UiIcon name={preference === "light" ? "sun" : preference === "dark" ? "moon" : "auto"} /></summary><div className="header-popover"><p className="menu-caption">{zh ? "选择外观" : "Appearance"}</p><div role="group" aria-label={zh ? "主题偏好" : "Theme preference"}>{options.map(option => <button key={option.id} type="button" data-theme-option={option.id} disabled={!preference} aria-pressed={preference === option.id} onClick={() => choose(option.id)}><UiIcon name={option.icon} /><span>{option.label}</span><b aria-hidden="true">{preference === option.id ? "✓" : ""}</b></button>)}</div><div className="auto-source-options" hidden={preference !== "auto"}><p className="menu-caption">{zh ? "自动依据" : "Auto uses"}</p><div role="group" aria-label={zh ? "自动切换依据" : "Automatic appearance source"}>{sources.map(option => <button type="button" data-auto-source={option.id} key={option.id} aria-pressed={source === option.id} onClick={() => choose("auto", option.id)}>{option.label}<b aria-hidden="true">{source === option.id ? "✓" : ""}</b></button>)}</div><p className="menu-note">{note}{source === "sun" && environment.location && <><br />{environment.location.source === "ip" ? (zh ? "IP 城市估算 · " : "IP estimate · ") + environment.location.label : (zh ? "使用你授权的位置" : "Using your permitted location")}</>}</p></div><DisplaySettings locale={locale}/><p className="menu-note">{zh ? "选择保存在此浏览器。" : "Your choice stays in this browser."}</p></div></details>;
}
