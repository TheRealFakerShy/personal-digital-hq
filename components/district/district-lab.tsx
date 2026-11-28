"use client";

import { CaptureExperiment } from "@/components/experiment-desk/capture-experiment";

import { useEffect, useMemo, useRef, useState } from "react";
import { brushLabel, brushes, checkBrief, conditionLabel, conditions, defaultDistrict, districtCode, districts, editTile, findRoute, readDistrict, stressTest, tiles, type Brush, type Destination, type Setup } from "@/lib/district";
import { districtDesk, districtPreset, districtQuery } from "@/lib/district-route";
import { saveBrowserFile } from "@/lib/browser-download";
import { useHydrated } from "@/lib/use-hydrated";
import type { Locale } from "@/lib/site";
import { DistrictMap } from "./district-map";
import styles from "./district.module.css";

const storageKey = "ronaldo-district-workshop-v1";
type History = { past: string[]; future: string[] };
const emptyHistory: History = { past: [], future: [] };

export function DistrictLab({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const t = (en: string, text: string) => zh ? text : en;
  const ready = useHydrated();
  const [setup, setSetup] = useState(() => defaultDistrict(districts[0]));
  const [brush, setBrush] = useState<Brush>("r");
  const [history, setHistory] = useState(emptyHistory);
  const [showReference, setShowReference] = useState(false);
  const [notice, setNotice] = useState("");
  const [link, setLink] = useState("");
  const [showMatrix, setShowMatrix] = useState(false);
  const shareAttempt = useRef(0);
  const study = districts.find(item => item.id === setup.study) ?? districts[0];
  const { grid, reference, destination, condition, stepFree, strategy } = setup;
  const design = useMemo(() => checkBrief(study, grid), [study, grid]);
  const comparison = useMemo(() => checkBrief(study, reference), [study, reference]);
  const route = useMemo(() => findRoute(grid, { destination, condition, stepFree, strategy }), [grid, destination, condition, stepFree, strategy]);
  const referenceRoute = useMemo(() => findRoute(reference, { destination, condition, stepFree, strategy }), [reference, destination, condition, stepFree, strategy]);
  const matrix = useMemo(() => showMatrix ? stressTest(grid, strategy) : [], [grid, strategy, showMatrix]);
  const referenceMatrix = useMemo(() => showMatrix ? stressTest(reference, strategy) : [], [reference, strategy, showMatrix]);
  const changed = Array.from(grid).filter((tile, index) => tile !== study.grid[index]).length;

  useEffect(() => {
    function fromAddress() {
      const query = new URLSearchParams(location.search);
      const code = query.get(districtQuery);
      const preset = districts.find(item => item.id === query.get(districtPreset));
      const decoded = (code ? readDistrict(code) : undefined) ?? (preset ? defaultDistrict(preset) : undefined);
      if (decoded) {
        setSetup(decoded);
        setHistory(emptyHistory);
        setShowReference(false);
        setLink("");
        setNotice("");
        shareAttempt.current++;
      }
    }
    const frame = requestAnimationFrame(fromAddress);
    window.addEventListener("popstate", fromAddress);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", fromAddress);
    };
  }, []);

  function setPlan(next: Setup, message = "") {
    shareAttempt.current++;
    setSetup(next);
    setLink("");
    setNotice(message);
  }

  function changeGrid(next: string) {
    if (next === grid) return;
    setHistory({ past: [...history.past.slice(-39), grid], future: [] });
    setPlan({ ...setup, grid: next });
  }

  function paint(index: number) {
    if (ready && !showReference) changeGrid(editTile(study, grid, index, brush));
  }

  function undo() {
    const previous = history.past.at(-1);
    if (!previous) return;
    setHistory({ past: history.past.slice(0, -1), future: [grid, ...history.future] });
    setPlan({ ...setup, grid: previous });
  }

  function redo() {
    const next = history.future[0];
    if (!next) return;
    setHistory({ past: [...history.past, grid], future: history.future.slice(1) });
    setPlan({ ...setup, grid: next });
  }

  async function share() {
    const url = new URL(location.href);
    url.searchParams.delete(districtPreset);
    url.searchParams.set(districtQuery, districtCode(setup));
    url.hash = districtDesk;
    const attempt = ++shareAttempt.current;
    setLink(url.href);
    setNotice("");
    try {
      await navigator.clipboard.writeText(url.href);
      if (attempt === shareAttempt.current) setNotice(t("Link copied.", "链接已复制。"));
    } catch {
      if (attempt === shareAttempt.current) setNotice(t("Select the link below to copy it.", "可选中下方链接并复制。"));
    }
  }

  function save() {
    try {
      localStorage.setItem(storageKey, districtCode(setup));
      setNotice(t("Plan and reference saved on this device.", "方案和对照方案已保存在本设备。"));
    } catch {
      setNotice(t("This browser could not save the plan.", "当前浏览器无法保存方案。"));
    }
  }

  function openSaved() {
    try {
      const saved = readDistrict(localStorage.getItem(storageKey) ?? "");
      if (!saved) {
        setNotice(t("There is no saved plan on this device.", "本设备还没有已保存的方案。"));
        return;
      }
      setPlan(saved, t("Saved plan restored.", "已恢复保存的方案。"));
      setHistory(emptyHistory);
      setShowReference(false);
    } catch {
      setNotice(t("This browser could not open the saved plan.", "当前浏览器无法打开保存的方案。"));
    }
  }

  function download() {
    try {
      const matrix = { current: stressTest(grid, strategy), reference: stressTest(reference, strategy) };
      saveBrowserFile(JSON.stringify({ version: 1, setup, design, comparison, route, referenceRoute, matrix }, null, 2), `district-${study.id}.json`, "application/json");
      setNotice(t("Plan and comparison exported.", "已导出方案与对照结果。"));
    } catch {
      setNotice(t("Export failed. Try again.", "导出失败，请重试。"));
    }
  }

  const formatRoute = (result: typeof route) => result.time === null ? t("Unreachable", "无法到达") :
    t(`${result.time} walk units · ${result.exposure} exposed tiles`, `${result.time} 步行单位 · ${result.exposure} 格无遮蔽`);

  return <section id={districtDesk} className={styles.lab} aria-labelledby="district-case-title">
    <div className={styles.setup}>
      <div className={styles.caseSelect}><label htmlFor="district-study">{t("Design brief", "设计任务")}</label><select id="district-study" value={study.id} disabled={!ready} onChange={event => {
        const next = districts.find(item => item.id === event.target.value);
        if (!next) return;
        setPlan(defaultDistrict(next));
        setShowReference(false);
        setHistory(emptyHistory);
      }}>{districts.map(item => <option key={item.id} value={item.id}>{item.title[locale]}</option>)}</select></div>
      <h2 id="district-case-title">{study.title[locale]}</h2>
      <p>{study.brief[locale]}</p>
    </div>
    <div className={styles.workspace}>
      <div className={styles.surface}>
        <div className={styles.mapHeader}>
          <h3 id="district-map-heading" tabIndex={-1}>{t("Plan view", "街区总图")}</h3>
          <div className={styles.actions}>
            <button type="button" disabled={!ready} aria-pressed={!showReference} onClick={() => setShowReference(false)}>{t("Current", "当前方案")}</button>
            <button type="button" disabled={!ready} aria-pressed={showReference} onClick={() => setShowReference(true)}>{t("Reference", "对照方案")}</button>
          </div>
        </div>
        <DistrictMap key={study.id} study={study} grid={showReference ? reference : grid} route={(showReference ? referenceRoute : route).path}
          condition={condition} locale={locale} interactive={ready && !showReference} paint={paint}/>
        <p className={styles.destinations}><b>A</b> {study.origin[locale]} <b>B</b> {study.destinations.b[locale]} <b>C</b> {study.destinations.c[locale]}</p>
        <div className={styles.legend} aria-label={t("Map key", "图例")}>
          {(["p", "s", "r", "g", "f", "x"] as const).map(key => <span key={key}><i data-tile={key} aria-hidden="true"/>{tiles[key].label[locale]}</span>)}
        </div>
        <dl className={styles.results} aria-live="polite">
          <div><dt>{t("Current route", "当前路线")}</dt><dd data-result="current">{formatRoute(route)}</dd></div>
          <div><dt>{t("Reference route", "对照路线")}</dt><dd data-result="reference">{formatRoute(referenceRoute)}</dd></div>
          <div><dt>{t("Budget used", "已用预算")}</dt><dd data-budget={design.spent <= study.budget}>{design.spent} / {study.budget}</dd></div>
        </dl>
        <fieldset className={styles.palette} disabled={!ready || showReference}>
          <legend>{t("Place a tile", "选择地块工具")}</legend>
          <div className={styles.actions}>{brushes.map(item => <button type="button" key={item} aria-pressed={item === brush} onClick={() => setBrush(item)}>
            <span>{brushLabel(item)[locale]}</span>{item !== "restore" && <small>{t(`${tiles[item].cost} credits`, `${tiles[item].cost} 点`)}</small>}
          </button>)}</div>
        </fieldset>
        <div className={styles.actions} aria-label={t("Edit history", "编辑历史")}>
          <button type="button" disabled={!ready || showReference || history.past.length === 0} onClick={undo}>{t("Undo", "撤销")}</button>
          <button type="button" disabled={!ready || showReference || history.future.length === 0} onClick={redo}>{t("Redo", "重做")}</button>
          <button type="button" disabled={!ready || showReference || changed === 0} onClick={() => changeGrid(study.grid)}>{t("Reset to original", "还原整张地图")}</button>
        </div>
      </div>
      <aside className={styles.controls}>
        <h3>{t("Test a walk", "试走一趟")}</h3>
        <fieldset disabled={!ready} aria-label={t("Route settings", "路线设置")}>
          <label>{t("Destination", "目的地")}<select value={destination} onChange={event => setPlan({ ...setup, destination: event.target.value as Destination })}>
            <option value="b">{study.destinations.b[locale]}</option><option value="c">{study.destinations.c[locale]}</option>
          </select></label>
          <label>{t("Weather", "天气")}<select value={condition} onChange={event => setPlan({ ...setup, condition: event.target.value as Setup["condition"] })}>
            {conditions.map(item => <option value={item} key={item}>{conditionLabel[item][locale]}</option>)}
          </select></label>
          <label>{t("Priority", "步行偏好")}<select value={strategy} onChange={event => setPlan({ ...setup, strategy: event.target.value as Setup["strategy"] })}>
            <option value="direct">{t("Shortest walk", "最短路程")}</option><option value="shelter">{t("Prefer shelter", "优先遮蔽")}</option>
          </select></label>
          <label className={styles.stepFree}><input type="checkbox" checked={stepFree} onChange={event => setPlan({ ...setup, stepFree: event.target.checked })}/>{t("Avoid stairs", "全程无台阶")}</label>
        </fieldset>
        <button type="button" disabled={!ready || grid === reference} onClick={() => setPlan({ ...setup, reference: grid }, t("Current plan pinned as reference.", "已将当前方案设为对照。"))}>{t("Pin current as reference", "将当前方案设为对照")}</button>
      </aside>
    </div>
    <section className={styles.briefReview} aria-labelledby="district-brief-review">
      <div className={styles.mapHeader}><h3 id="district-brief-review">{t("Design brief checks", "设计任务验收")}</h3>
        <strong className={styles.badge} data-pass={design.pass}>{design.pass ? t("Brief met", "达到目标") : t("Still in progress", "尚有条件待满足")}</strong></div>
      <div className={styles.requirements}>
        {design.legs.map(leg => <article key={leg.trip.destination} data-pass={leg.pass}>
          <h4>{study.destinations[leg.trip.destination][locale]}</h4>
          <p>{conditionLabel[leg.trip.condition][locale]} · {t("step-free", "无台阶")}</p>
          <p>{t(`At most ${leg.maxSteps} walk units and ${leg.maxExposure} exposed tiles`, `最多 ${leg.maxSteps} 步行单位、${leg.maxExposure} 格无遮蔽`)}</p>
          <strong>{leg.pass ? t("Pass", "通过") : t("Open", "待解决")} · {formatRoute(leg.route)}</strong>
        </article>)}
        <article data-pass={design.gardens >= study.minimumGardens}>
          <h4>{t("Rain gardens", "下凹绿地")}</h4>
          <p>{t(`Set aside at least ${study.minimumGardens} tile(s)`, `至少留出 ${study.minimumGardens} 格`)}</p>
          <strong>{design.gardens} / {study.minimumGardens}</strong>
        </article>
      </div>
    </section>
    <details className={styles.matrix} onToggle={event => setShowMatrix(event.currentTarget.open)}>
      <summary>{t("Compare all 12 walks", "对比全部 12 种步行情境")}</summary>
      <p>{t("Each route uses the walking priority selected above. Choose a walk to see it on the map.", "表中路线沿用上方的步行偏好。选中一项即可把对应路线载入地图。")}</p>
      {showMatrix && <div className={styles.matrixRows}>{matrix.map(({ trip, route }, index) => <div key={index} data-matrix-row="">
        <button type="button" onClick={() => {
          setPlan({ ...setup, ...trip });
          document.getElementById("district-map-heading")?.focus();
        }}>{conditionLabel[trip.condition][locale]} · {study.destinations[trip.destination][locale]} · {trip.stepFree ? t("Step-free", "无台阶") : t("Any path", "允许台阶")}</button>
        <span>{t("Current", "当前")} <strong>{formatRoute(route)}</strong></span>
        <span>{t("Reference", "对照")} <strong>{formatRoute(referenceMatrix[index].route)}</strong></span>
      </div>)}</div>}
    </details>
    <div className={styles.planActions}>
      <div className={styles.actions}>
        <button type="button" disabled={!ready} onClick={save}>{t("Save on this device", "在本设备保存")}</button>
        <button type="button" disabled={!ready} onClick={openSaved}>{t("Open saved plan", "打开已保存方案")}</button>
        <button type="button" disabled={!ready} onClick={share}>{t("Share plan", "分享方案")}</button>
        <button type="button" disabled={!ready} onClick={download}>{t("Export plan (JSON)", "导出方案（JSON）")}</button>
      <CaptureExperiment locale={locale} ready={ready} setup={{ tool: "district", code: districtCode(setup) }}/>
      </div>
      {link && <input readOnly value={link} aria-label={t("Share link", "分享链接")} onFocus={event => event.target.select()}/>}
      <p role="status">{notice}</p>
    </div>
  </section>;
}
