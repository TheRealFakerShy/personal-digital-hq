"use client";

import { CaptureExperiment } from "@/components/experiment-desk/capture-experiment";

import { useEffect, useMemo, useState } from "react";
import { saveBrowserFile } from "@/lib/browser-download";
import { budgets, comparePlans, initialSetup, inspectRequirements, planCost, planCsv, readSetup, runStudy, setupCode, studies, studySetup, type Setup } from "@/lib/resilience";
import { resilienceDesk, resilienceQuery } from "@/lib/resilience-route";
import type { Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import { DependencyGraph, statusLabels } from "./dependency-graph";
import styles from "./resilience.module.css";

export function ResilienceLab({ locale }: { locale: Locale }) {
  const t = (en: string, zh: string) => locale === "zh" ? zh : en;
  const hydrated = useHydrated();
  const [setup, setSetup] = useState<Setup>(initialSetup);
  const [selected, setSelected] = useState("appointments");
  const [notice, setNotice] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const study = studies.find(item => item.id === setup.study) ?? studies[0];
  const { budget, incident, mask } = setup;
  const results = useMemo(() => runStudy(study, incident, mask), [study, incident, mask]);
  const baseline = useMemo(() => runStudy(study, incident, 0), [study, incident]);
  const plans = useMemo(() => comparePlans(study, budget), [study, budget]);
  const outcomes = study.rows.at(-1) ?? [];
  const nodes = study.rows.flat();
  const inspected = nodes.find(item => item.id === selected) ?? outcomes[0];
  const used = planCost(study, mask);

  useEffect(() => {
    function restore() {
      const linked = readSetup(new URLSearchParams(location.search).get(resilienceQuery) ?? "");
      if (!linked) return;
      setSetup(linked);
      setSelected("");
      setShareUrl("");
      setNotice("");
    }
    const frame = requestAnimationFrame(restore);
    window.addEventListener("popstate", restore);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", restore);
    };
  }, []);

  function update(next: Setup, message = "") {
    setSetup(next);
    setShareUrl("");
    setNotice(message);
  }

  async function share() {
    const url = new URL(location.href);
    url.searchParams.set(resilienceQuery, setupCode(setup));
    url.hash = resilienceDesk;
    setShareUrl(url.href);
    setNotice("");
    try {
      await navigator.clipboard.writeText(url.href);
      setNotice(t("Link copied.", "链接已复制。"));
    } catch {
      setNotice(t("Copy the link below.", "可复制下方链接。"));
    }
  }

  const planLabel = (value: number) => study.safeguards.filter((_, index) => value & (1 << index)).map(option => option.label[locale]).join(" + ") || t("No backups", "无备用方案");

  return <section className={styles.lab} id={resilienceDesk} aria-labelledby="resilience-study-heading">
    <div className={styles.brief}>
      <fieldset disabled={!hydrated}>
        <legend>{t("Scenario", "演练情境")}</legend>
        <div className={styles.scenarios}>
          {studies.map(item => <button type="button" key={item.id} aria-pressed={study.id === item.id} onClick={() => {
            if (item.id === study.id) return;
            setSelected("");
            update(studySetup(item));
          }}>{({ work: t("Branch", "网点"), "formula-1": t("Pit wall", "维修墙"), gaming: t("Raid", "高难副本"), life: t("City", "城市出行") })[item.topic]}</button>)}
        </div>
      </fieldset>
      <h2 id="resilience-study-heading">{study.title[locale]}</h2>
      <p>{study.brief[locale]}</p>
      <p className={styles.prompt}>{study.question[locale]}</p>
    </div>
    <div className={styles.board}>
      <div className={styles.inputs}>
        <fieldset disabled={!hydrated}>
          <legend>{t("Incident", "故障类型")}</legend>
          <label className={styles.selectLabel} htmlFor="resilience-incident">{t("Simulate an incident", "选择要模拟的故障")}</label>
          <select id="resilience-incident" value={incident} onChange={event => update({ ...setup, incident: event.target.value })}>
            <option value="none">{t("Normal operation", "正常运行")}</option>
            {study.incidents.map(item => <option key={item.id} value={item.id}>{item.label[locale]}</option>)}
          </select>
        </fieldset>
        <fieldset disabled={!hydrated}>
          <legend>{t("Backup plan", "备用方案")}</legend>
          <label htmlFor="resilience-budget">{t("Budget", "预算")}</label> <output htmlFor="resilience-budget">{budget}</output>
          <input id="resilience-budget" type="range" min={budgets[0]} max={budgets.at(-1)} value={budget} onChange={event => {
            const next = Number(event.target.value);
            const keep = used <= next;
            update({ ...setup, budget: next, mask: keep ? mask : 0 }, keep ? "" : t("The selected backups exceeded the new budget and were cleared.", "原备用方案超出新预算，已清空。"));
          }}/>
          <p className={styles.budget} aria-live="polite">{t(`${used} of ${budget} credits used`, `已用 ${used} 点，共 ${budget} 点`)}</p>
          <div className={styles.options}>
            {study.safeguards.map((option, index) => {
              const bit = 1 << index;
              const checked = (mask & bit) !== 0;
              return <label key={index}>
                <input type="checkbox" checked={checked} disabled={!checked && used + option.cost > budget} onChange={() => update({ ...setup, mask: mask ^ bit })}/>
                <span>{option.label[locale]} <small>{t(`${option.cost} cr`, `${option.cost} 点`)}</small></span>
              </label>;
            })}
          </div>
          <button type="button" disabled={mask === 0} onClick={() => update({ ...setup, mask: 0 })}>{t("Clear backups", "清空备用方案")}</button>
        </fieldset>
      </div>
      <div className={styles.signal}>
        <div className={styles.graphHeader}>
          <h3>{t("Dependency map", "依赖图")}</h3>
          <p aria-live="polite" aria-atomic="true">{t("Outcome score", "服务得分")} <strong>{results.score}/{results.total}</strong> <small>{t("Without backups", "无备用方案")} {baseline.score}/{baseline.total}</small></p>
        </div>
        <DependencyGraph study={study} states={results.states} selected={inspected.id} select={setSelected} interactive={hydrated} locale={locale}/>
        <div className={styles.inspector} aria-live="polite" aria-atomic="true">
          <div><h4>{inspected.label[locale]}</h4><small>{statusLabels[results.states[inspected.id]][locale]}</small></div>
          <p>{inspected.detail[locale]}</p>
          {inspected.needs.length > 0 && <ul aria-label={t("Required groups", "必要条件")}>
            {inspectRequirements(inspected, results.states).map(({ group, met }) => <li key={group.join("/")} data-met={met}>
              <b>{met ? t("Met", "已满足") : t("Missing", "未满足")}</b>
              <span className={styles.prerequisites}>{group.map((id, index) => <span key={id}>
                {index > 0 && <span>{t(" or ", " 或 ")}</span>}
                <button type="button" disabled={!hydrated} onClick={() => {
                  setSelected(id);
                  document.getElementById(`resilience-node-${id}`)?.focus({ preventScroll: true });
                }}>{nodes.find(item => item.id === id)?.label[locale]}</button>
              </span>)}</span>
            </li>)}
          </ul>}
        </div>
      </div>
    </div>
    <div className={styles.outcomes} aria-label={t("Outcomes compared", "服务结果对照")}>
      {outcomes.map(item => <div key={item.id}>
        <h3>{item.label[locale]}</h3>
        <p><span>{t("Without backups", "无备用方案")}</span> <strong data-up={baseline.states[item.id] === "up"}>{statusLabels[baseline.states[item.id]][locale]}</strong></p>
        <p><span>{t("Your plan", "你的方案")}</span> <strong data-up={results.states[item.id] === "up"}>{statusLabels[results.states[item.id]][locale]}</strong></p>
      </div>)}
    </div>
    <details className={styles.compare}>
      <summary>{t(`Compare all ${plans.length} plans within budget`, `比较预算内的 ${plans.length} 套方案`)}</summary>
      <p>{t("Ranked by the lowest score across the three incidents, then by total score and lower cost. Select a plan to load it into the map.", "先看三种故障中最低的一次得分，再看总分，最后比较成本。选择一套方案即可在图上查看。")}</p>
      <table>
        <thead><tr><th scope="col">{t("Plan", "方案")}</th><th scope="col">{t("Cost", "成本")}</th>{study.incidents.map(event => <th scope="col" key={event.id}>{event.label[locale]}</th>)}<th scope="col">{t("Worst case", "最低分")}</th></tr></thead>
        <tbody>{plans.map(row => <tr key={row.mask} data-current={row.mask === mask}>
          <th scope="row"><button type="button" aria-pressed={row.mask === mask} disabled={!hydrated} onClick={() => update({ ...setup, mask: row.mask })}>{planLabel(row.mask)}</button></th>
          <td>{row.cost}</td>{row.results.map((score, index) => <td key={study.incidents[index].id}>{score}</td>)}<td><strong>{row.worst}</strong></td>
        </tr>)}</tbody>
      </table>
    </details>
    <div className={styles.tools}>
      <button type="button" disabled={!hydrated} onClick={share}>{t("Share this setup", "分享当前配置")}</button>
      <CaptureExperiment locale={locale} ready={hydrated} setup={{ tool: "resilience", code: setupCode(setup) }}/>
      <button type="button" disabled={!hydrated} onClick={() => {
        try {
          saveBrowserFile(planCsv(study, budget), `resilience-${study.id}.csv`, "text/csv;charset=utf-8");
        } catch {
          setNotice(t("Download failed. Try again.", "下载失败，请重试。"));
        }
      }}>{t("Download plan comparison (CSV)", "下载方案对照表（CSV）")}</button>
      <span role="status">{notice}</span>
      {shareUrl && <input aria-label={t("Share link", "分享链接")} readOnly value={shareUrl} onFocus={event => event.target.select()}/>}
    </div>
  </section>;
}
