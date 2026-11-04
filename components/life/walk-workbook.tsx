"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { saveBrowserFile } from "@/lib/browser-download";
import { useHydrated } from "@/lib/use-hydrated";
import {
  emptyWalkPair, readWalkPair, walkDifference, walkHandout, walkMethods, walkNoteLimit, walkValue,
  type WalkEntry, type WalkPair,
} from "@/lib/walk-observations";
import styles from "./walk-workbook.module.css";
import type { Locale } from "@/lib/site";

const update = "ljl-walk-workbook-change";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(update, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(update, callback);
  };
}

function read(key: string) {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function WalkWorkbook({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const ready = useHydrated();
  const [index, setIndex] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, WalkPair>>({});
  const [status, setStatus] = useState("");
  const method = walkMethods[index];
  const key = "ljl-walk-observations-v1:" + method.id;
  const stored = useSyncExternalStore(subscribe, () => read(key), () => "");
  const pair = drafts[method.id] ?? readWalkPair(stored);
  const difference = walkDifference(pair, method);
  const invalid = pair.map(entry => !!entry.value.trim() && walkValue(entry.value, method.max) === null);
  const unit = method.unit[locale];
  const number = new Intl.NumberFormat(zh ? "zh-CN" : "en", { maximumFractionDigits: 1, signDisplay: "exceptZero" });

  function edit(i: number, field: keyof WalkEntry, value: string) {
    setDrafts(current => {
      const next: WalkPair = [...(current[method.id] ?? pair)];
      next[i] = { ...next[i], [field]: value };
      return { ...current, [method.id]: next };
    });
    setStatus("");
  }

  function save() {
    try {
      if (pair.every(entry => !entry.value.trim() && !entry.note.trim())) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(pair));
      setDrafts(current => {
        const next = { ...current };
        delete next[method.id];
        return next;
      });
      window.dispatchEvent(new Event(update));
      setStatus(zh ? "已保存到此浏览器。" : "Saved in this browser.");
    } catch {
      setStatus(zh ? "此浏览器无法保存。可以下载手记保留记录。" : "This browser could not save. Download the worksheet to keep the record.");
    }
  }

  return (
    <section id="walk-workbook" className={styles.workbook} aria-labelledby="walk-workbook-title">
      <header>
        <p className="eyebrow">{zh ? "带去街上 / 城市观察手记" : "TAKE IT OUTSIDE / CITY WORKSHEET"}</p>
        <h2 id="walk-workbook-title">{zh ? "同一条路，走两次。" : "Walk the same route twice."}</h2>
        <p>{zh ? "可以比较同一路段的两个时段，也可以比较同一时段的两条路。先选一种量法。给 A 和 B 各记一个数，再写下当时的条件。" : "Compare one route at two times, or two routes at a similar time. Choose a method, record one measurement for A and B, and note the conditions around each."}</p>
      </header>
      <div className={styles.switcher} role="group" aria-label={zh ? "选择观察方法" : "Choose an observation method"}>
        {walkMethods.map((item, i) => (
          <button key={item.id} type="button" disabled={!ready} aria-pressed={i === index} onClick={() => { setIndex(i); setStatus(""); }}>{item[locale].title}</button>
        ))}
      </div>
      <div className={styles.method}>
        <h3>{method[locale].title}</h3>
        <p>{method[locale].method}</p>
        <p>{method[locale].context}</p>
      </div>
      <div className={styles.entries}>
        {pair.map((entry, i) => (
          <fieldset key={i} disabled={!ready}>
            <legend>{zh ? "观察" : "Observation"} {i === 0 ? "A" : "B"}</legend>
            <label>
              {zh ? "计时" : "Measured time"} ({unit})
              <input type="text" inputMode="decimal" maxLength={8} value={entry.value}
                aria-invalid={invalid[i] || undefined}
                aria-describedby={invalid[i] ? "walk-value-error-" + i : undefined}
                onChange={event => edit(i, "value", event.currentTarget.value)} />
            </label>
            {invalid[i] && <p id={"walk-value-error-" + i}>{zh ? `请输入 0 到 ${method.max}，最多一位小数。` : `Enter 0 to ${method.max}, with at most one decimal place.`}</p>}
            <label>
              {zh ? "时段、地点或当时的条件" : "Time, location or conditions"}
              <textarea rows={3} maxLength={walkNoteLimit} value={entry.note} onChange={event => edit(i, "note", event.currentTarget.value)} />
            </label>
          </fieldset>
        ))}
      </div>
      <p className={styles.result} role="status" aria-atomic="true">{difference === null
        ? (zh ? "两次都填了有效数值才计算差值。留空不会算作零。" : "The difference needs two valid measurements. A blank does not count as zero.")
        : `B − A: ${number.format(difference)} ${unit}`}</p>
      <div className={styles.actions}>
        <button type="button" disabled={!ready || invalid.some(Boolean)} onClick={save}>{zh ? "保存这组观察" : "Save these observations"}</button>
        <button type="button" disabled={!ready || invalid.some(Boolean)} onClick={() => saveBrowserFile(walkHandout(pair, method, locale), "walk-" + method.id + "-" + locale + ".md", "text/markdown;charset=utf-8")}>{zh ? "下载手记" : "Download worksheet"}</button>
        <button type="button" disabled={!ready} onClick={() => { setDrafts(current => ({ ...current, [method.id]: emptyWalkPair })); setStatus(""); }}>{zh ? "清空本组输入" : "Clear these fields"}</button>
      </div>
      <p className={styles.note}>{zh ? "点击保存后，记录留在此浏览器。清空后再次保存可移除本组旧记录。下载的手记包含当前输入。" : "Saved records stay in this browser. Clear and save to remove a stored pair. A download includes the current entries."}</p>
      <p aria-live="polite">{status || (drafts[method.id] ? (zh ? "当前修改尚未保存。" : "Current changes are unsaved.") : "")}</p>
      <Link href={(zh ? "/zh" : "") + method.path}>{method[locale].follow} ↗</Link>
      <noscript><p>{zh ? "下方表单需要 JavaScript；上面的观察方法可直接阅读。" : "Enable JavaScript to use the form. The observation method remains readable."}</p></noscript>
    </section>
  );
}
