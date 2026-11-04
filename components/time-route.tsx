"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { routeBudgets, routeSettings, routeThemes, routeWithin } from "@/lib/time-route";
import type { Locale } from "@/lib/site";
import styles from "./time-route.module.css";

const change = "ljl-time-route-change";

function subscribe(callback: () => void) {
  window.addEventListener(change, callback);
  window.addEventListener("popstate", callback);
  return () => {
    window.removeEventListener(change, callback);
    window.removeEventListener("popstate", callback);
  };
}

function readProgress(key: string) {
  try {
    return Number(sessionStorage.getItem(key)) & 15;
  } catch {
    return 0;
  }
}

export function TimeRoute({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const settings = useSyncExternalStore(subscribe, () => routeSettings(location.search), () => 1);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const theme = routeThemes[Math.floor(settings / routeBudgets.length)];
  const budget = routeBudgets[settings % routeBudgets.length];
  const route = routeWithin(theme.stops, budget);
  const key = "ljl-time-route-v1:" + theme.id + ":" + budget;
  const saved = useSyncExternalStore(subscribe, () => readProgress(key), () => 0);
  const [fallback, setFallback] = useState<Record<string, number>>({});
  const progress = fallback[key] ?? saved;
  const checked = route.stops.filter((_, i) => (progress & (1 << i)) !== 0).length;
  const shareHref = prefix + "/explore?trail=" + theme.id + "&minutes=" + budget + "#time-route";
  const stopLabel = (stop: (typeof route.stops)[number]) => zh ? stop[2] : stop[4];
  const stopTask = (stop: (typeof route.stops)[number]) => zh ? stop[3] : stop[5];
  const outline = [
    "# " + theme[locale][0], "", theme[locale][1], "",
    ...route.stops.flatMap(stop => [
      "## " + stopLabel(stop) + " · " + stop[1] + (zh ? " 分钟" : " min"),
      stopTask(stop), "https://www.ronaldoli.com" + prefix + stop[0], "",
    ]),
  ].join("\n");

  function changeRoute(id: string, minutes: number) {
    const url = new URL(location.href);
    url.searchParams.set("trail", id);
    url.searchParams.set("minutes", String(minutes));
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event(change));
  }

  function toggleStop(index: number) {
    const next = progress ^ (1 << index);
    try {
      sessionStorage.setItem(key, String(next));
      setFallback(current => {
        if (!(key in current)) return current;
        const updated = { ...current };
        delete updated[key];
        return updated;
      });
      window.dispatchEvent(new Event(change));
    } catch {
      setFallback(current => ({ ...current, [key]: next }));
    }
  }

  return (
    <section id="time-route" className={styles.route} aria-labelledby="time-route-title">
      <header>
        <p className="eyebrow">{zh ? "按时间探索 / 路线工坊" : "EXPLORE BY TIME / ROUTE BUILDER"}</p>
        <h2 id="time-route-title">{zh ? "给好奇心留几分钟。" : "Give curiosity a few minutes."}</h2>
        <p>{zh ? "选一个议题和一段时间。路线会在预算内尽量多安排几站，每站只做一件具体的事。时间估的是这一站的任务，长文章可以留到以后读。" : "Pick a question and a time budget. The route fits as many stops as it can, with one concrete task at each. Times estimate the tasks, so you can return to longer articles later."}</p>
      </header>
      <div className={styles.settings}>
        <label>{zh ? "我想做什么" : "What do you want to do?"}
          <select disabled={!ready} value={theme.id} onChange={event => changeRoute(event.currentTarget.value, budget)}>
            {routeThemes.map(item => <option key={item.id} value={item.id}>{item[locale][0]}</option>)}
          </select>
        </label>
        <fieldset>
          <legend>{zh ? "手头时间" : "Time available"}</legend>
          {routeBudgets.map(minutes => (
            <button key={minutes} type="button" disabled={!ready} aria-pressed={minutes === budget} onClick={() => changeRoute(theme.id, minutes)}>{minutes} {zh ? "分钟" : "min"}</button>
          ))}
        </fieldset>
      </div>
      <div className={styles.readout}>
        <div><h3>{theme[locale][0]}</h3><p>{theme[locale][1]}</p></div>
        <p role="status" aria-atomic="true">{zh
          ? `约 ${route.minutes}／${budget} 分钟 · 已完成 ${checked}／${route.stops.length} 站`
          : `About ${route.minutes} of ${budget} min · ${checked} of ${route.stops.length} stops complete`}</p>
      </div>
      <ol className={styles.stops}>
        {route.stops.map((stop, i) => (
          <li key={stop[0]}>
            <span className={styles.number} aria-hidden="true">0{i + 1}</span>
            <div>
              <h4>{stopLabel(stop)}</h4>
              <p>{stopTask(stop)}</p>
              <Link href={prefix + stop[0]}>{zh ? "打开这一站" : "Open this stop"} ↗</Link>
            </div>
            <div className={styles.mark}>
              <span>{stop[1]} {zh ? "分钟" : "min"}</span>
              <label><input type="checkbox" checked={(progress & (1 << i)) !== 0} disabled={!ready} onChange={() => toggleStop(i)}
                aria-label={(zh ? "标记完成：" : "Mark complete: ") + stopLabel(stop)} />{zh ? "已完成" : "Done"}</label>
            </div>
          </li>
        ))}
      </ol>
      <div className={styles.actions}>
        <a href={shareHref}>{zh ? "打开可分享路线" : "Open shareable route"} ↗</a>
        <a download={"time-route-" + theme.id + "-" + budget + "-" + locale + ".md"}
          href={"data:text/markdown;charset=utf-8," + encodeURIComponent(outline)}>{zh ? "下载路线提纲" : "Download route outline"} ↓</a>
      </div>
      <p className={styles.note}>{zh ? "完成标记留在当前标签页。分享链接只包含议题和时间。" : "Completion marks stay in this tab. The shared link carries only the question and time budget."}</p>
      <noscript><p>{zh ? "当前显示默认路线；启用 JavaScript 可重新安排路线。" : "The default route is shown. Enable JavaScript to change the route."}</p></noscript>
    </section>
  );
}
