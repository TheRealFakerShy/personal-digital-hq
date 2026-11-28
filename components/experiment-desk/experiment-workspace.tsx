"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore, type ChangeEvent, type FormEvent } from "react";
import { saveBrowserFile } from "@/lib/browser-download";
import { archive, archiveLimit, deskAnchor, deskPath, entryLimit, keyToSnapshot, noteLimit, readArchive, snapshotKey, type Snapshot, type Entry } from "@/lib/experiment-record";
import { deskExamples, evaluateExperiment, measureComparison, toolNames } from "@/lib/experiment-results";
import { addEntries, emptyNotebook, getNotebook, subscribeNotebook, updateEntry } from "@/lib/experiment-store";
import { useHydrated } from "@/lib/use-hydrated";
import type { Locale } from "@/lib/site";
import styles from "./experiment-desk.module.css";

type Result = NonNullable<ReturnType<typeof evaluateExperiment>>;
type Pair = [Snapshot, Snapshot];
type Example = (typeof deskExamples)[number];
const first = deskExamples[0];

function comparisonHref(pair: Pair, locale: Locale) {
  const query = new URLSearchParams({ left: snapshotKey(pair[0]), right: snapshotKey(pair[1]) });
  return (locale === "zh" ? "/zh" : "") + deskPath + "?" + query.toString() + "#" + deskAnchor;
}

function shownMetric(metric: Result["metrics"][number], locale: Locale) {
  if (metric.value === null) return locale === "zh" ? "无法到达" : "Unreachable";
  const unit = metric.unit[locale];
  return metric.value.toFixed(metric.digits ?? 0) + (unit ? " " + unit : "");
}

function ResultCard({ data, label, record, locale }: { data: Result; label: string; record?: Entry; locale: Locale }) {
  const zh = locale === "zh";
  const [notice, setNotice] = useState("");
  async function annotate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!record) return;
    const text = new FormData(event.currentTarget).get("note");
    if (typeof text !== "string" || text.length > noteLimit) return;
    const { state } = await updateEntry(snapshotKey(record.setup), text);
    setNotice(state === "saved" || state === "unchanged" ? (zh ? "已保存笔记。" : "Note saved.") : (zh ? "无法保存笔记。" : "Could not save the note."));
  }
  return <article className={styles.record} data-source={data.tool}>
    <p className={styles.recordLabel}>{label} <span>{toolNames[data.tool][locale]}</span></p>
    <h3>{data.title[locale]}</h3>
    <ul className={styles.facts}>{data.facts.map(fact => <li key={fact.en}>{fact[locale]}</li>)}</ul>
    <dl>{data.metrics.map(metric => <div key={metric.name.en}><dt>{metric.name[locale]}</dt><dd>{shownMetric(metric, locale)}</dd></div>)}</dl>
    <Link className={styles.reopen} href={(zh ? "/zh" : "") + data.href}>{zh ? "回到原实验复跑" : "Reopen the original run"}</Link>
    {record && <details className={styles.note}>
      <summary>{zh ? "本机笔记" : "Local note"}</summary>
      <form onSubmit={annotate}>
        <textarea rows={3} name="note" key={record.note} defaultValue={record.note} maxLength={noteLimit} aria-label={zh ? "实验笔记" : "Experiment note"}/>
        <button type="submit">{zh ? "保存笔记" : "Save note"}</button><span role="status">{notice}</span>
      </form>
    </details>}
  </article>;
}

export function ExperimentWorkspace({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const t = (en: string, cn: string) => zh ? cn : en;
  const hydrated = useHydrated();
  const [initialized, setInitialized] = useState(false);
  const ready = hydrated && initialized;
  const stored = useSyncExternalStore(subscribeNotebook, getNotebook, emptyNotebook);
  const entries = useMemo(() => (readArchive(stored) ?? []).filter(item => evaluateExperiment(item.setup)), [stored]);
  const [pair, setPair] = useState<Pair>(first.pair);
  const [example, setExample] = useState<Example | null>(first);
  const [status, setStatus] = useState("");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);

  const catalogue = useMemo(() => {
    const list = new Map<string, { setup: Snapshot; data: Result; label: string }>();
    for (const example of deskExamples) for (const [index, setup] of example.pair.entries()) {
      const data = evaluateExperiment(setup);
      if (data) list.set(snapshotKey(setup), { setup, data, label: example.labels[index][locale] });
    }
    for (const setup of [...pair, ...entries.map(record => record.setup)]) {
      const key = snapshotKey(setup);
      if (!list.has(key)) {
        const data = evaluateExperiment(setup);
        if (data) {
          const setting = data.tool === "resilience" ? data.facts.slice(1).map(fact => fact[locale]).join(" · ") :
            data.tool === "district" ? shownMetric(data.metrics[2], locale) : data.facts[1]?.[locale];
          const saved = entries.findIndex(record => snapshotKey(record.setup) === key);
          const number = saved < 0 ? "" : (locale === "zh" ? "记录 " : "Record ") + (saved + 1) + " · ";
          const label = number + (setting ? data.title[locale] + " · " + setting : data.title[locale]);
          list.set(key, { setup, data, label });
        }
      }
    }
    return list;
  }, [pair, entries, locale]);

  const comparisons = pair.map(setup => catalogue.get(snapshotKey(setup))!);
  const difference = measureComparison(comparisons[0].data, comparisons[1].data);

  useEffect(() => {
    function restore() {
      const url = new URL(location.href);
      const selected = deskExamples.find(item => item.id === url.searchParams.get("example")) ?? first;
      const left = keyToSnapshot(url.searchParams.get("left"));
      const right = keyToSnapshot(url.searchParams.get("right"));
      const validLeft = left && evaluateExperiment(left) ? left : null;
      const validRight = right && evaluateExperiment(right) ? right : null;
      setPair([validLeft ?? selected.pair[0], validRight ?? selected.pair[1]]);
      setExample(validLeft || validRight ? null : selected);
      setStatus("");
      setLink("");
      setInitialized(true);
    }
    const frame = requestAnimationFrame(restore);
    window.addEventListener("popstate", restore);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", restore);
    };
  }, []);

  function change(next: Pair, currentExample: Example | null = null) {
    setPair(next);
    setExample(currentExample);
    setStatus("");
    setLink("");
  }

  async function keep(incoming: Entry[]) {
    setBusy(true);
    const { state } = await addEntries(incoming);
    setStatus({
      saved: t("Saved on this device.", "已保存到本机档案。"),
      unchanged: t("These records are already saved.", "这些记录已在本机档案中。"),
      full: t("The local notebook has room for up to 24 records.", "本机档案最多可保存 24 份记录。"),
      unavailable: t("This browser could not save the records.", "当前浏览器无法保存记录。"),
    }[state]);
    setBusy(false);
  }

  async function share() {
    const url = new URL(comparisonHref(pair, locale), location.origin);
    setLink(url.href);
    try {
      await navigator.clipboard.writeText(url.href);
      setStatus(t("Comparison link copied.", "对照链接已复制。"));
    } catch {
      setStatus(t("Select the link to copy it.", "可选中链接并复制。"));
    }
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const loaded = file.size <= archiveLimit * 4 ? readArchive(await file.text()) : undefined;
      if (!loaded?.length || !loaded.every(item => evaluateExperiment(item.setup))) throw new Error("Invalid archive");
      await keep(loaded);
    } catch {
      setStatus(t("Choose a valid Experiment Desk JSON archive.", "请选择有效的实验对照台 JSON 档案。"));
      setBusy(false);
    }
  }

  function exportSelection(local: boolean) {
    const files: Entry[] = local ? entries : Array.from(new Map(pair.map(setup => [snapshotKey(setup), { setup, note: "" }])).values());
    try {
      saveBrowserFile(archive(files), local ? "experiment-notebook.json" : "experiment-comparison.json", "application/json");
      setStatus(t("Archive exported.", "档案已导出。"));
    } catch {
      setStatus(t("The archive could not be downloaded.", "档案下载失败。"));
    }
  }

  const labelPair = [t("Run A", "方案 A"), t("Run B", "方案 B")];

  return <section id={deskAnchor} className={styles.workspace} aria-labelledby="experiment-workspace-title">
    <header className={styles.heading}>
      <h2 id="experiment-workspace-title">{t("Compare two runs", "把两次实验并排看")}</h2>
      <p>{t("Open a prepared comparison or bring in settings saved from another studio.", "可以打开内置示例，也可以调入从其他实验工具保存的配置。")}</p>
    </header>
    <div className={styles.examples}>{deskExamples.map(item => <button type="button" key={item.id}
      aria-pressed={example?.id === item.id} disabled={!ready}
      onClick={() => change(item.pair, item)}><strong>{item.title[locale]}</strong><span>{item.summary[locale]}</span></button>)}</div>
    <div className={styles.pickers}>{comparisons.map(({ setup }, index) => {
      const id = "compare-source-" + index;
      return <div key={index}><label htmlFor={id}>{labelPair[index]}</label>
        <select id={id} disabled={!ready} value={snapshotKey(setup)} onChange={event => {
          const item = catalogue.get(event.target.value);
          if (item) change(index === 0 ? [item.setup, pair[1]] : [pair[0], item.setup]);
        }}>
          {Array.from(catalogue.entries()).map(([key, item]) => <option key={key} value={key}>{toolNames[item.data.tool][locale] + " · " + item.label}</option>)}
        </select>
      </div>;
    })}</div>
    <div className={styles.pair}>{comparisons.map(({ setup, data, label }, index) => <ResultCard key={snapshotKey(setup) + index}
      data={data} label={labelPair[index] + " · " + label} record={entries.find(record => snapshotKey(record.setup) === snapshotKey(setup))} locale={locale}/>)}</div>
    {difference && <section className={styles.diff} aria-labelledby="delta-title">
      <h3 id="delta-title">{t("What changed", "改了多少")}</h3>
      <table><thead><tr><th scope="col">{t("Metric", "指标")}</th><th scope="col">A</th><th scope="col">B</th><th scope="col">{t("Change", "变化")}</th></tr></thead>
        <tbody>{difference.map(({ metric, next, change }) => <tr key={metric.name.en}>
          <th scope="row">{metric.name[locale]}</th><td>{shownMetric(metric, locale)}</td><td>{shownMetric(next, locale)}</td>
          <td>{change === null ? "—" : (change > 0 ? "+" : "") + change.toFixed(metric.digits ?? 0)}</td>
        </tr>)}</tbody></table>
    </section>}
    <div className={styles.actions}>
      <button type="button" disabled={!ready || busy} onClick={() => keep(pair.map(setup => ({ setup, note: "" })))}>{t("Keep both on this device", "把两份记录存到本机")}</button>
      <button type="button" disabled={!ready} onClick={share}>{t("Share comparison", "分享这组对照")}</button>
      <button type="button" disabled={!ready} onClick={() => exportSelection(false)}>{t("Export comparison", "导出这组对照")}</button>
      <Link className={styles.actionLink} href={comparisonHref(pair, zh ? "en" : "zh")}>{t("Open in Chinese", "在英文版查看")}</Link>
    </div>
    <p className={styles.hint}>{t("Share links contain the two experiment settings. Personal notes are included in the local archive download.", "分享链接携带两份实验配置。本机笔记随本机档案导出。")}</p>
    {link && <input className={styles.sharedLink} aria-label={t("Comparison link", "对照链接")} readOnly value={link} onFocus={event => event.currentTarget.select()}/>}
    <section className={styles.notebook} aria-labelledby="notebook-title">
      <div className={styles.heading}>
        <h3 id="notebook-title">{t("On this device", "本机档案")}</h3>
        <p>{entries.length} / {entryLimit}</p>
      </div>
      <div className={styles.actions}>
        <label className={styles.file}>{t("Import notebook (JSON)", "导入档案（JSON）")}<input type="file" disabled={!ready || busy} accept=".json,application/json" onChange={importFile}/></label>
        <button type="button" disabled={!ready || !entries.length} onClick={() => exportSelection(true)}>{t("Export local notebook", "导出本机档案")}</button>
      </div>
      {entries.length > 0 && <ul>{entries.map(entry => {
        const key = snapshotKey(entry.setup);
        const item = catalogue.get(key)!;
        return <li key={key}>
          <div><strong>{item.label}</strong><small>{toolNames[item.data.tool][locale]}</small></div>
          <div className={styles.actions}>
            <button type="button" onClick={() => change([entry.setup, pair[1]])}>{t("Use as A", "放入 A 栏")}</button>
            <button type="button" onClick={() => change([pair[0], entry.setup])}>{t("Use as B", "放入 B 栏")}</button>
            <button type="button" disabled={busy} onClick={async () => {
              setBusy(true);
              const result = await updateEntry(key, null);
              setStatus(result.state === "saved" ? t("Record removed from this device.", "已从本机档案移出。") : t("Could not update this notebook.", "本机档案未能更新。"));
              setBusy(false);
            }}>{t("Remove", "移出")}</button>
          </div>
        </li>;
      })}</ul>}
    </section>
    <p className={styles.status} role="status">{status}</p>
  </section>;
}
