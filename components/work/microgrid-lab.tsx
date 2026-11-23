"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { LanguageLink } from "@/components/language-preference";
import { saveBrowserFile } from "@/lib/browser-download";
import { csvRow } from "@/lib/csv-row";
import { balancedCarbonCentsPerKg, battery, capacities, gridApi, gridPath, gridStudies, intervalTime, solarScales, type GridInterval } from "@/lib/microgrid-studies";
import { gridQuery, objectives, optimizeGrid, readGridPlan, scaleIntervals, simulateGrid, type GridPlan, type GridResult } from "@/lib/microgrid";
import type { Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import s from "./microgrid-lab.module.css";

const eventName = "microgrid-plan-update";
const readSearch = () => location.search;
const staticSearch = () => "";
const labels = {
  cost: { en: "Lowest cost", zh: "最低电费" },
  carbon: { en: "Lowest emissions", zh: "最低碳排" },
  balanced: { en: "Cost + carbon", zh: "电费与碳排折中" },
  manual: { en: "Manual", zh: "手动调度" },
  idle: { en: "Battery idle", zh: "储能待机" },
};

function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener(eventName, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(eventName, notify);
  };
}

function writeSearch(search: string, push = false) {
  if (push) history.pushState(null, "", search);
  else history.replaceState(null, "", search + location.hash);
  dispatchEvent(new Event(eventName));
}

const money = (cents: number) => (cents / 100).toFixed(2);
const carbon = (grams: number) => (grams / 1000).toFixed(1);

export function MicrogridLab({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const ready = useHydrated();
  const search = useSyncExternalStore(subscribe, readSearch, staticSearch);
  const plan = useMemo(() => readGridPlan(search), [search]);
  return <article className={s.page}>
    <header className={s.hero}><div className={s.wrap}>
      <nav className={s.actions} aria-label={zh ? "页面导航" : "Page navigation"}>
        <Link href={prefix + "/work"}>{zh ? "工作与学习" : "Work & learning"}</Link>
        <LanguageLink href={(zh ? "" : "/zh") + gridPath + gridQuery(plan) + "#grid-desk"} zh={zh} />
      </nav>
      <h1>{zh ? "微电网调度台" : "Microgrid Dispatch"}</h1>
      <p>{zh ? "安排一天的光伏、储能和外购电。今晚会停电时，你会把白天存下来的电留到几点？" : "Schedule a day of solar, storage and grid imports. If the grid goes down tonight, how long will you keep the battery in reserve?"}</p>
    </div></header>
    <div className={s.wrap}>
      <nav className={s.studies} aria-label={zh ? "调度案例" : "Dispatch studies"}>
        {gridStudies.map(study => {
          const query = "?study=" + study.id;
          return <a key={study.id} href={prefix + gridPath + query + "#grid-desk"} aria-current={study.id === plan.study.id ? "true" : undefined}
            onClick={event => {
              if (!ready || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              if (study.id !== plan.study.id) writeSearch(query, true);
            }}>{study.title[locale]}</a>;
        })}
      </nav>
      <DispatchDesk key={plan.study.id} plan={plan} locale={locale} ready={ready} />
      <nav className={s.actions} aria-label={zh ? "相关内容" : "Related reading"}>
        <Link href={prefix + "/work/sustainable-education"}>{zh ? "可持续学校设计" : "Sustainable school design"}</Link>
        <Link href={prefix + "/work/urban-systems"}>{zh ? "城市系统项目" : "Urban Systems projects"}</Link>
        <a href={gridApi}>{zh ? "案例数据 JSON" : "Study dataset JSON"}</a>
      </nav>
    </div>
  </article>;
}

function DispatchDesk({ plan, locale, ready }: { plan: GridPlan; locale: Locale; ready: boolean }) {
  const zh = locale === "zh";
  const { study, capacity, solarScale, reserve, mode, actions } = plan;
  const setup = useMemo(() => ({ capacity, solarScale, reserve }), [capacity, solarScale, reserve]);
  const intervals = useMemo(() => scaleIntervals(study, solarScale), [study, solarScale]);
  const alternatives = useMemo(() => ({
    cost: optimizeGrid(study, setup, "cost"),
    carbon: optimizeGrid(study, setup, "carbon"),
    balanced: optimizeGrid(study, setup, "balanced"),
    idle: simulateGrid(study, setup, []),
  }), [study, setup]);
  const result = mode === "manual" ? simulateGrid(study, setup, actions) : alternatives[mode];
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [chart, setChart] = useState<"supply" | "signals">("supply");
  const [share, setShare] = useState(false);
  const last = intervals.length - 1;
  const replaying = playing && active < last;
  useEffect(() => {
    if (!replaying) return;
    const timer = window.setInterval(() => setActive(slot => Math.min(last, slot + 1)), 650);
    return () => clearInterval(timer);
  }, [last, replaying]);

  const update = (changes: Partial<GridPlan>) => writeSearch(gridQuery({ ...plan, ...changes }));
  const select = (slot: number) => {
    setPlaying(false);
    setActive(slot);
  };
  const isManual = mode === "manual";
  const row = result.rows[active];
  const slot = intervals[active];
  const peak = Math.max(...intervals.map(interval => interval.demand));
  const highestPrice = Math.max(...intervals.map(interval => interval.priceCents));
  const highestCarbon = Math.max(...intervals.map(interval => interval.carbonGrams));
  const afterIdle = alternatives.idle.missing - result.missing;
  const prefix = zh ? "/zh" : "";
  return <section id="grid-desk" className={s.desk} aria-labelledby="grid-title">
    <header><h2 id="grid-title">{study.title[locale]}</h2><p>{study.challenge[locale]}</p></header>
    <fieldset className={s.setup} disabled={!ready}>
      <legend>{zh ? "设备与约束" : "Equipment and constraints"}</legend>
      <label>{zh ? "电池容量" : "Battery capacity"}<select value={capacity}
        onChange={event => update({ capacity: capacities.find(value => value === Number(event.target.value)) ?? capacity })}>
        {capacities.map(value => <option key={value} value={value}>{value} kWh</option>)}
      </select></label>
      <label>{zh ? "光伏出力" : "Solar output"}<select value={solarScale}
        onChange={event => update({ solarScale: solarScales.find(value => value === Number(event.target.value)) ?? solarScale })}>
        {solarScales.map(value => <option key={value} value={value}>{value}%</option>)}
      </select></label>
      <label className={s.check}><input type="checkbox" checked={reserve} onChange={event => update({ reserve: event.target.checked })} />
        {zh ? `次日预留 ${battery.initial} kWh` : `Keep ${battery.initial} kWh for tomorrow`}
      </label>
    </fieldset>
    <fieldset className={s.modes} disabled={!ready}>
      <legend>{zh ? "调度方式" : "Dispatch mode"}</legend>
      {objectives.map(goal => <button key={goal} type="button" aria-pressed={goal === mode} onClick={() => update({ mode: goal })}>{labels[goal][locale]}</button>)}
      <button type="button" aria-pressed={isManual} onClick={() => update({ mode: "manual" })}>{labels.manual[locale]}</button>
    </fieldset>
    <div className={s.kpis}>
      <div><span>{zh ? "外购电费" : "Import cost"}</span><strong>{money(result.cost)} <small>{zh ? "元" : "units"}</small></strong></div>
      <div><span>{zh ? "外购电碳排" : "Grid emissions"}</span><strong>{carbon(result.carbon)} <small>kg CO₂</small></strong></div>
      <div data-missing={result.missing > 0}><span>{zh ? "供电缺口" : "Unserved demand"}</span><strong>{result.missing} <small>kWh</small></strong></div>
      <div><span>{zh ? "未利用光伏" : "Unused solar"}</span><strong>{result.curtailment} <small>kWh</small></strong></div>
    </div>
    {afterIdle > 0 && <p className={s.saved}>{zh ? `比储能待机多供应 ${afterIdle} kWh。` : `Serves ${afterIdle} kWh more than leaving the battery idle.`}</p>}
    <section aria-labelledby="grid-day">
      <h3 id="grid-day">{zh ? "24 小时供电回放" : "24-hour dispatch replay"}</h3>
      <div className={s.actions} role="group" aria-label={zh ? "图表视图" : "Chart view"}>
        <button type="button" disabled={!ready} aria-pressed={chart === "supply"} onClick={() => setChart("supply")}>{zh ? "供电构成" : "Energy supply"}</button>
        <button type="button" disabled={!ready} aria-pressed={chart === "signals"} onClick={() => setChart("signals")}>{zh ? "电价与碳强度" : "Price and carbon intensity"}</button>
      </div>
      <div className={s.profile} role="group" aria-label={zh ? "按时段查看调度图" : "Inspect dispatch chart by interval"}>
        {result.rows.map((item, index) => {
          const shares = [item.directSolar, item.gridLoad, item.discharge, item.missing];
          const { priceCents, carbonGrams } = intervals[index];
          const annotation = chart === "signals"
            ? (zh ? `，${money(priceCents)} 元/kWh，${carbonGrams} 克 CO₂/kWh` : `, ${money(priceCents)} units/kWh, ${carbonGrams} g CO₂/kWh`)
            : item.missing ? (zh ? `，缺口 ${item.missing} kWh` : `, ${item.missing} kWh unserved`) : "";
          return <button key={index} type="button" disabled={!ready} data-active={index === active} aria-pressed={index === active}
            aria-label={`${intervalTime(index)}–${intervalTime(index + 1)}${annotation}`}
            tabIndex={index === active ? 0 : -1} onClick={() => select(index)}
            onKeyDown={event => {
              if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
              event.preventDefault();
              const next = event.key === "Home" ? 0 : event.key === "End" ? last : index + (event.key === "ArrowRight" ? 1 : -1);
              if (next < 0 || next > last) return;
              const profile = event.currentTarget.parentElement;
              select(next);
              (profile?.children[next] as HTMLButtonElement | undefined)?.focus();
            }}>
            {chart === "supply" ? <><span aria-hidden="true" className={s.stack} style={{ height: `${100 * intervals[index].demand / peak}%` }}>
              {shares.map((value, source) => <i key={source} data-source={source} style={{ flexGrow: value }} />)}
            </span>
            <b aria-hidden="true" className={s.marker} style={{ insetBlockEnd: `${6 + 82 * item.stored / capacity}%` }} /></>
              : <span aria-hidden="true" className={s.signals}>
                <i data-source="5" style={{ height: `${100 * priceCents / highestPrice}%` }} />
                <i data-source="6" style={{ height: `${100 * carbonGrams / highestCarbon}%` }} />
              </span>}
          </button>;
        })}
      </div>
      <div className={s.axis} aria-hidden="true"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
      {chart === "supply" ? <ul className={s.legend} aria-label={zh ? "供电图图例" : "Dispatch chart legend"}>
        {(zh ? ["直用光伏", "电网直供", "放电", "缺口", "电池存量"] : ["Direct solar", "Grid to load", "Discharge", "Unserved", "Stored energy"])
          .map((label, index) => <li key={label}><i data-source={index} />{label}</li>)}
      </ul> : <ul className={s.legend} aria-label={zh ? "电价与碳强度图例" : "Price and carbon legend"}>
        <li><i data-source="5" />{zh ? "电价" : "Price"} · {money(highestPrice)} {zh ? "元/kWh 峰值" : "units/kWh peak"}</li>
        <li><i data-source="6" />{zh ? "碳强度" : "Carbon intensity"} · {highestCarbon} {zh ? "克 CO₂/kWh 峰值" : "g CO₂/kWh peak"}</li>
      </ul>}
      <div className={s.transport}>
        <button type="button" disabled={!ready} onClick={() => {
          if (active === last) setActive(0);
          setPlaying(!replaying);
        }}>{replaying ? (zh ? "暂停" : "Pause") : (zh ? "播放" : "Play")}</button>
        <label>{zh ? "回放时段" : "Replay interval"}
          <input aria-label={zh ? "回放时段" : "Replay interval"} type="range" value={active} min={0} max={last}
            aria-valuetext={intervalTime(active)} disabled={!ready} onChange={event => select(Number(event.target.value))} />
        </label>
      </div>
      <div className={s.interval}>
        <h4>{intervalTime(active)}–{intervalTime(active + 1)} {slot.importCap === 0 && <span>{zh ? "停供" : "Grid outage"}</span>}</h4>
        <dl>
          <div><dt>{zh ? "需求" : "Demand"}</dt><dd>{slot.demand} kWh</dd></div>
          <div><dt>{zh ? "光伏发电" : "Solar generation"}</dt><dd>{row.solar} kWh</dd></div>
          <div><dt>{zh ? "购电上限" : "Import limit"}</dt><dd>{slot.importCap} kWh</dd></div>
          <div><dt>{zh ? "购电量（含充电）" : "Import (incl. charging)"}</dt><dd>{row.gridLoad + row.gridCharge} kWh</dd></div>
          <div><dt>{zh ? "电池充入／输出" : "Battery charge / output"}</dt><dd>{row.charge} / {row.discharge} kWh</dd></div>
          <div><dt>{zh ? "时段结束存量" : "Stored at interval end"}</dt><dd>{row.stored} kWh</dd></div>
          <div><dt>{zh ? "电价" : "Import rate"}</dt><dd>{money(slot.priceCents)} {zh ? "元" : "units"}/kWh</dd></div>
          <div><dt>{zh ? "碳强度" : "Grid intensity"}</dt><dd>{slot.carbonGrams} g CO₂/kWh</dd></div>
          <div data-missing={row.missing > 0}><dt>{zh ? "供电缺口" : "Unserved"}</dt><dd>{row.missing} kWh</dd></div>
        </dl>
      </div>
      {isManual ? <div className={s.manual}>
        <label>{zh ? "本时段充放电" : "Dispatch for this interval"} <strong>{actionText(actions[active], locale)}</strong>
          <input aria-label={zh ? "本时段充放电" : "Dispatch for this interval"} type="range" min={-battery.maxDischarge} max={battery.maxCharge}
            value={actions[active]} aria-valuetext={actionText(actions[active], locale)} disabled={!ready} onChange={event => {
              setPlaying(false);
              update({ actions: actions.map((value, index) => index === active ? Number(event.target.value) : value) });
            }} />
        </label>
        <div className={s.actions}>
          <button type="button" disabled={!ready} onClick={() => update({ actions: intervals.map(() => 0) })}>{zh ? "全日待机" : "Set all intervals to idle"}</button>
          {result.actions[active] !== actions[active] && <span>{zh ? "实际执行" : "Applied"} · {actionText(result.actions[active], locale)}</span>}
        </div>
      </div> : <button type="button" disabled={!ready} onClick={() => {
        setPlaying(false);
        update({ mode: "manual", actions: result.actions });
      }}>{zh ? "用此方案改成手动" : "Edit this plan manually"}</button>}
    </section>
    <section aria-labelledby="grid-comparison">
      <h3 id="grid-comparison">{zh ? "方案对比" : "Compare plans"}</h3>
      <div className={s.comparison}>
        {(["idle", ...objectives, ...(isManual ? ["manual"] as const : [])] as const).map(key => {
          const candidate = key === "manual" ? result : alternatives[key];
          return <article key={key} data-active={key === mode}>
            <h4>{labels[key][locale]}</h4>
            <dl>
              <div><dt>{zh ? "电费" : "Import cost"}</dt><dd>{money(candidate.cost)} {zh ? "元" : "units"}</dd></div>
              <div><dt>{zh ? "碳排" : "Emissions"}</dt><dd>{carbon(candidate.carbon)} kg</dd></div>
              <div data-missing={candidate.missing > 0}><dt>{zh ? "缺口" : "Unserved"}</dt><dd>{candidate.missing} kWh</dd></div>
              <div><dt>{zh ? "日终存量" : "End of day"}</dt><dd>{candidate.stored} kWh</dd></div>
            </dl>
            {candidate.reserveGap > 0 && <p>{zh ? `次日预留少 ${candidate.reserveGap} kWh` : `Tomorrow's reserve is ${candidate.reserveGap} kWh short`}</p>}
          </article>;
        })}
      </div>
    </section>
    <section aria-label={zh ? "分享和导出" : "Share and export"} className={s.exports}>
      <div className={s.actions}>
        <button type="button" disabled={!ready} onClick={() => setShare(!share)} aria-expanded={share}>{zh ? "分享方案" : "Share plan"}</button>
        <button type="button" disabled={!ready} onClick={() => saveBrowserFile(gridCsv(intervals, result), "microgrid-dispatch.csv", "text/csv;charset=utf-8")}>{zh ? "导出调度 CSV" : "Download dispatch CSV"}</button>
      </div>
      {share && <label>{zh ? "方案链接" : "Plan link"}<input type="text" readOnly onFocus={event => event.currentTarget.select()}
        value={location.origin + prefix + gridPath + gridQuery(plan) + "#grid-desk"} /></label>}
    </section>
    <details className={s.rules}>
      <summary>{zh ? "模型规则与输入数据" : "Model rules and input data"}</summary>
      <p>{zh ? `六组虚构用电数据，每段 2 小时。初始存量为 ${battery.initial} kWh，充电效率 90%，放电效率约 89%，以整度计量。自动调度先补供电缺口，再满足次日预留，然后按目标优化。折中方案给每千克 CO₂ 计入 ${balancedCarbonCentsPerKg / 100} 元。`
        : `Six simulated load profiles, with two-hour intervals. The battery starts at ${battery.initial} kWh. Charging is 90% efficient and discharging is about 89%, rounded to whole kWh. Automatic plans minimise unserved energy first, then meet the reserve target where possible. The combined plan prices CO₂ at ${balancedCarbonCentsPerKg / 100} units per kg.`}</p>
      <p><a href={gridApi}>{zh ? "下载 72 个调度时段的原始数据" : "Download the 72 original dispatch intervals"}</a></p>
      <table><thead><tr><th scope="col">{zh ? "起始" : "Start"}</th><th scope="col">{zh ? "需求" : "Demand"}</th><th scope="col">{zh ? "光伏" : "Solar"}</th><th scope="col">{zh ? "购电上限" : "Import cap"}</th></tr></thead>
        <tbody>{intervals.map((interval, index) => <tr key={index}><th scope="row">{intervalTime(index)}</th><td>{interval.demand}</td><td>{interval.solar}</td><td>{interval.importCap}</td></tr>)}</tbody>
      </table>
      <p>{zh ? "表内电量单位为 kWh。" : "Energy figures are in kWh."}</p>
    </details>
  </section>;
}

function actionText(value: number, locale: Locale) {
  if (!value) return locale === "zh" ? "待机" : "Idle";
  const action = value > 0 ? (locale === "zh" ? "充电" : "Charge") : (locale === "zh" ? "放电" : "Discharge");
  return `${action} ${Math.abs(value)} kWh`;
}

function gridCsv(intervals: GridInterval[], result: GridResult) {
  return [
    csvRow(["interval_start", "demand_kwh", "solar_kwh", "grid_import_kwh", "battery_charge_kwh", "battery_discharge_kwh",
      "battery_stored_kwh", "unserved_kwh", "curtailed_kwh", "battery_loss_kwh", "cost_units", "carbon_g"]),
    ...intervals.map((interval, index) => {
      const row = result.rows[index];
      return csvRow([intervalTime(index), interval.demand, row.solar, row.gridLoad + row.gridCharge, row.charge, row.discharge,
        row.stored, row.missing, row.curtailment, row.loss, money(row.cost), row.carbon]);
    }),
  ].join("\r\n");
}
