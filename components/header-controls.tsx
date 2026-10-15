"use client";

import { useEffect, useSyncExternalStore } from "react";
import { themeStorageKey, type ThemePreference } from "@/lib/theme";
import type { Locale } from "@/lib/site";
import { UiIcon } from "@/components/ui-icon";

const subscribe = (listener: () => void) => { window.addEventListener("theme-preference", listener); return () => window.removeEventListener("theme-preference", listener); };
const snapshot = () => document.documentElement.dataset.themePreference ?? "auto";
const serverSnapshot = () => "";

export function HeaderControls({ locale }: { locale: Locale }) {
  const preference = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const zh = locale === "zh";
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const resolve = () => { const p = root.dataset.themePreference ?? "auto"; root.dataset.theme = p === "auto" ? (media.matches ? "dark" : "light") : p; };
    const storage = (event: StorageEvent) => { if (event.key !== themeStorageKey && event.key !== null) return; root.dataset.themePreference = event.newValue === "light" || event.newValue === "dark" ? event.newValue : "auto"; resolve(); window.dispatchEvent(new Event("theme-preference")); };
    media.addEventListener("change", resolve);
    window.addEventListener("storage", storage);
    const header = document.querySelector(".site-header");
    const menus = () => Array.from(header?.querySelectorAll<HTMLDetailsElement>("details") ?? []);
    const close = (event: PointerEvent) => menus().forEach(menu => { if (!menu.contains(event.target as Node)) menu.open = false; });
    const escape = (event: KeyboardEvent) => { if (event.key !== "Escape") return; menus().filter(menu => menu.open).forEach(menu => { const focused = menu.contains(document.activeElement); menu.open = false; if (focused) menu.querySelector("summary")?.focus(); }); };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => { media.removeEventListener("change", resolve); window.removeEventListener("storage", storage); document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", escape); };
  }, []);
  const choose = (value: ThemePreference) => {
    document.documentElement.setAttribute("data-theme-preference", value);
    document.documentElement.setAttribute("data-theme", value === "auto" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : value);
    try { localStorage.setItem(themeStorageKey, value); } catch {}
    window.dispatchEvent(new Event("theme-preference"));
  };
  const options = [{ id: "light", label: zh ? "浅色模式" : "Light mode", icon: "sun" }, { id: "dark", label: zh ? "深色模式" : "Dark mode", icon: "moon" }, { id: "auto", label: zh ? "自动" : "Auto", icon: "auto" }] as const;
  return <details className="header-menu theme-menu"><summary className="utility-button" aria-label={zh ? "外观设置" : "Appearance"} title={zh ? "外观设置" : "Appearance"}><UiIcon name={preference === "light" ? "sun" : preference === "dark" ? "moon" : "auto"} /></summary><div className="header-popover"><p className="menu-caption">{zh ? "选择外观" : "Appearance"}</p><div role="group" aria-label={zh ? "主题偏好" : "Theme preference"}>{options.map(option => <button key={option.id} type="button" data-theme-option={option.id} disabled={!preference} aria-pressed={preference === option.id} onClick={() => choose(option.id)}><UiIcon name={option.icon} /><span>{option.label}</span><b aria-hidden="true">{preference === option.id ? "✓" : ""}</b></button>)}</div><p className="menu-note">{zh ? "自动跟随设备的外观与定时设置。选择保存在此浏览器。" : "Auto follows your device’s appearance and schedule. Your choice stays in this browser."}</p></div></details>;
}
