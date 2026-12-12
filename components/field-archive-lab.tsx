"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { SaveReading } from "@/components/reading-list";
import { canonicalReadingId } from "@/lib/reading-catalogue";
import {
  archiveKinds, archivePeriods, archiveSearch, archiveTopics, defaultArchiveView,
  filterArchive, readArchiveView, toggleArchiveCompare, type ArchiveRecord, type ArchiveView,
} from "@/lib/field-archive";
import { useReadingList } from "@/lib/reading-list";
import { preserveRouteSearch } from "@/lib/route-builder";
import { siteUrl, type Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import s from "./field-archive.module.css";

const changed = "ljl-field-archive-change";
function subscribe(update: () => void) {
  window.addEventListener("popstate", update);
  window.addEventListener(changed, update);
  return () => {
    window.removeEventListener("popstate", update);
    window.removeEventListener(changed, update);
  };
}
const getSearch = () => location.search;
const getServerSearch = () => "";

function focusComparison() {
  document.getElementById("archive-comparison")?.scrollIntoView({ behavior: "instant", block: "start" });
  document.getElementById("archive-comparison-title")?.focus({ preventScroll: true });
}

export function ArchivePairLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} onClick={event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const url = new URL(href, location.href);
    url.search = preserveRouteSearch(url.search, location.search);
    window.history.pushState(null, "", url);
    window.dispatchEvent(new Event(changed));
    requestAnimationFrame(focusComparison);
  }}>{children}</Link>;
}

export function FieldArchiveLab({ locale, records, comparisons }: {
  locale: Locale;
  records: ArchiveRecord[];
  comparisons: { title: string; ids: readonly string[] }[];
}) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const ready = useHydrated();
  const { ids: savedIds } = useReadingList();
  const search = useSyncExternalStore(subscribe, getSearch, getServerSearch);
  const view = useMemo(() => readArchiveView(search, records), [search, records]);
  const [compact,setCompact] = useState(true);
  const [savedOnly, setSavedOnly] = useState(false);
  const [message, setMessage] = useState("");
  const [link, setLink] = useState("");
  const kinds = zh ? { project: "项目与经历", note: "生活随笔", tool: "互动工具" }
    : { project: "Projects & experience", note: "Field notes", tool: "Interactive tools" };
  const topics = zh ? { systems: "系统与流程", evidence: "证据与数据", places: "城市与空间", practice: "练习与复盘", making: "设计与创作" }
    : { systems: "Systems & processes", evidence: "Evidence & data", places: "Cities & places", practice: "Practice & reflection", making: "Design & making" };
  const periodTitle = (period: string) => period === "tools" ? (zh ? "站内工具" : "Site tools")
    : period === "undated" ? (zh ? "其他项目" : "Other projects")
      : (zh ? `${period} 年` : period);
  const periods = archivePeriods(records);
  const visible = filterArchive(records, view).filter(record =>
    !savedOnly || savedIds.includes(canonicalReadingId(record.id)));
  const chosen = view.compare.flatMap(id => records.find(record => record.id === id) ?? []);
  const suggestedPair = comparisons.findIndex(pair =>
    pair.ids.length === view.compare.length && pair.ids.every((id, index) => id === view.compare[index]));

  function change(patch: Partial<ArchiveView>) {
    const next = { ...readArchiveView(location.search, records), ...patch };
    const url = location.pathname + preserveRouteSearch(archiveSearch(next), location.search) + location.hash;
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event(changed));
    setMessage("");
    setLink("");
  }

  function choosePair(ids: readonly string[]) {
    change({ compare: [...ids] });
    focusComparison();
  }

  async function copyView() {
    const currentSearch = location.search;
    const anchor = view.compare.length ? "#archive-comparison" : "#archive-lab-title";
    const url = siteUrl + prefix + "/explore/field-archive" + archiveSearch(view) + anchor;
    try {
      await navigator.clipboard.writeText(url);
      if (location.search !== currentSearch) return;
      setLink("");
      setMessage(zh ? "当前档案链接已复制。" : "Archive link copied.");
    } catch {
      if (location.search !== currentSearch) return;
      setLink(url);
      setMessage(zh ? "可复制下方链接。" : "Copy the link below.");
    }
  }

  return <div className={s.lab} data-compact={compact} data-testid="field-archive">
    <fieldset className={s.filters} disabled={!ready}>
      <legend>{zh ? "查找档案" : "Find a record"}</legend>
      <label className={s.field}>{zh ? "关键词" : "Search records"}
        <input type="search" maxLength={100} value={view.query} onChange={event => change({ query: event.target.value })} />
      </label>
      <label className={s.field}>{zh ? "类型" : "Type"}
        <select value={view.kind} onChange={event => change({ kind: event.target.value as ArchiveView["kind"] })}>
          <option value="all">{zh ? "全部类型" : "All types"}</option>
          {archiveKinds.map(kind => <option key={kind} value={kind}>{kinds[kind]}</option>)}
        </select>
      </label>
      <label className={s.field}>{zh ? "主题" : "Topic"}
        <select value={view.topic} onChange={event => change({ topic: event.target.value as ArchiveView["topic"] })}>
          <option value="all">{zh ? "全部主题" : "All topics"}</option>
          {archiveTopics.map(topic => <option key={topic} value={topic}>{topics[topic]}</option>)}
        </select>
      </label>
      <label className={s.field}>{zh ? "时间" : "Period"}
        <select value={view.period} onChange={event => change({ period: event.target.value })}>
          <option value="all">{zh ? "全部时间" : "All periods"}</option>
          {periods.map(period => <option key={period} value={period}>{periodTitle(period)}</option>)}
        </select>
      </label>
    </fieldset>
    <div className={s.actions}>
      <button type="button" aria-pressed={compact} disabled={!ready} onClick={()=>setCompact(!compact)}>{zh?"紧凑目录":"Compact index"}</button>
      <strong data-testid="archive-count" aria-live="polite">
        {zh ? `${visible.length} 项档案` : `${visible.length} ${visible.length === 1 ? "record" : "records"}`}
      </strong>
      <label className={s.check}><input type="checkbox" checked={savedOnly} disabled={!ready} onChange={event => setSavedOnly(event.target.checked)} />
        {zh ? "仅看已收藏" : "Saved only"}</label>
      <button type="button" disabled={!ready} onClick={() => {
        change({ ...defaultArchiveView, compare: view.compare });
        setSavedOnly(false);
      }}>{zh ? "清除筛选" : "Clear filters"}</button>
      <button type="button" disabled={!ready} onClick={copyView}>{zh ? "复制当前链接" : "Copy view link"}</button>
    </div>
    {message ? <p role="status" className={s.status}>{message}</p> : null}
    {link ? <label className={s.field}>{zh ? "档案链接" : "Archive link"}
      <input readOnly value={link} onFocus={event => event.currentTarget.select()} />
    </label> : null}

    <section id="archive-comparison" className={s.comparison} aria-labelledby="archive-comparison-title">
      <div className={s.sectionBar}>
        <h3 id="archive-comparison-title" tabIndex={-1}>{zh ? "并排对照" : "Compare records"} <small>{chosen.length} / 2</small></h3>
        {chosen.length ? <button type="button" onClick={() => change({ compare: [] })}>{zh ? "清空对照" : "Clear comparison"}</button> : null}
      </div>
      <label className={s.field}>{zh ? "载入推荐对照" : "Load a suggested pair"}
        <select value={suggestedPair < 0 ? "" : String(suggestedPair)} disabled={!ready} onChange={event => {
          const pair = comparisons[Number(event.target.value)];
          if (pair) choosePair(pair.ids);
        }}>
          <option value="" disabled>{zh ? "选择一组" : "Choose a pair"}</option>
          {comparisons.map((pair, index) => <option key={index} value={index}>{pair.title}</option>)}
        </select>
      </label>
      {chosen.length ? <div className={s.compareGrid}>
        {chosen.map(record => <article key={record.id} className={s.record} data-kind={record.kind}>
          <p className={s.context}>{record.context}</p>
          <h4>{record.title}</h4>
          <p>{record.summary}</p>
          <dl className={s.details}>
            <div><dt>{record.kind === "note" ? (zh ? "原文节选" : "From the note") : (zh ? "可查看的材料" : "Material to inspect")}</dt><dd>{record.material}</dd></div>
            {record.contribution ? <div><dt>{zh ? "我的参与" : "My contribution"}</dt><dd>{record.contribution}</dd></div> : null}
            <div><dt>{zh ? "继续想一想" : "A question or reflection"}</dt><dd>{record.reflection}</dd></div>
          </dl>
          <div className={s.actions}>
            <Link href={prefix + record.href}>{zh ? "打开原文" : "Open source"} ↗</Link>
            <button type="button" onClick={() => change({ compare: toggleArchiveCompare(view.compare, record.id) })}>
              {zh ? "移出对照" : "Remove from comparison"}
            </button>
          </div>
          <SaveReading locale={locale} kind={record.id} />
        </article>)}
      </div> : <p>{zh ? "从下方选两项，或载入一组推荐对照。" : "Choose two records below or load a suggested pair."}</p>}
    </section>

    {!visible.length ? <p className={s.empty}>{zh ? "没有符合这些条件的档案。" : "No records match these filters."}</p> : null}
    {periods.map(period => {
      const group = visible.filter(record => record.period === period);
      if (!group.length) return null;
      return <section className={s.period} key={period} aria-labelledby={`archive-period-${period}`}>
        <h3 id={`archive-period-${period}`}>{periodTitle(period)} <small>{group.length}</small></h3>
        <div className={s.records}>{group.map(record => {
          const pinned = view.compare.includes(record.id);
          return <article key={record.id} className={s.record} data-kind={record.kind} data-testid={`archive-record-${record.id}`}>
            <p className={s.context}>{kinds[record.kind]} · {record.context}</p>
            <h4><Link href={prefix + record.href}>{record.title} ↗</Link></h4>
            <p>{record.summary}</p>
            <div className={s.tags}>{record.topics.map(topic =>
              <button type="button" key={topic} disabled={!ready} aria-pressed={view.topic === topic}
                onClick={() => change({ topic: view.topic === topic ? "all" : topic })}>{topics[topic]}</button>)}</div>
            <details>
              <summary>{zh ? "材料与回看" : "Material & reflection"}</summary>
              <dl className={s.details}>
                <div><dt>{record.kind === "note" ? (zh ? "原文节选" : "From the note") : (zh ? "可查看的材料" : "Material to inspect")}</dt><dd>{record.material}</dd></div>
                {record.contribution ? <div><dt>{zh ? "我的参与" : "My contribution"}</dt><dd>{record.contribution}</dd></div> : null}
                <div><dt>{zh ? "继续想一想" : "A question or reflection"}</dt><dd>{record.reflection}</dd></div>
              </dl>
              <SaveReading locale={locale} kind={record.id} />
            </details>
            <div className={s.actions}>
              <button type="button" disabled={!ready || !pinned && view.compare.length === 2} aria-pressed={pinned}
                onClick={() => change({ compare: toggleArchiveCompare(view.compare, record.id) })}>
                {pinned ? (zh ? "已加入对照" : "Added to comparison") : (zh ? "加入对照" : "Add to comparison")}
              </button>
              {pinned ? <a href="#archive-comparison">{zh ? "查看对照" : "View comparison"} ↑</a> : null}
            </div>
          </article>;
        })}</div>
      </section>;
    })}
  </div>;
}
