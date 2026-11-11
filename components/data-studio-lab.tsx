"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import { saveBrowserFile } from "@/lib/browser-download";
import {
  buildDataChart, dataColumns, dataFilterValues, dataFormat, dataPageSize, dataStudioLimit,
  filterData, filteredDataCsv, readDataTable, type ChartKind, type DataChart,
  type DataResult, type DataSettings, type DataTable,
} from "@/lib/data-studio";
import type { DataExample } from "@/lib/data-studio-examples";
import { dataChartPng, paintDataChart, plotArea, plotColours, type PlotLabels } from "@/lib/data-studio-plot";
import { readDataTransfer } from "@/lib/data-studio-transfer";
import type { Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import s from "./data-studio.module.css";

function DataPlot({ chart, kind, labels, selected, onSelect }: {
  chart: DataChart;
  kind: ChartKind;
  labels: PlotLabels;
  selected: number;
  onSelect: (index: number) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    function paint() {
      if (!element) return;
      const width = Math.round(element.clientWidth);
      const height = Math.round(element.clientHeight);
      const ratio = Math.min(devicePixelRatio || 1, 2);
      if (!width || !height) return;
      element.width = Math.round(width * ratio);
      element.height = Math.round(height * ratio);
      const context = element.getContext("2d");
      if (!context) return;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      paintDataChart(context, width, height, chart, kind, labels, selected);
    }
    paint();
    const resize = new ResizeObserver(paint);
    resize.observe(element);
    return () => resize.disconnect();
  }, [chart, kind, labels, selected]);

  function select(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || event.button !== 0 || !chart.stats.some(stat => stat.count)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const { left, right, top, bottom } = plotArea(box.width, box.height);
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    if (x < left || x > right || y < top || y > bottom) return;
    const fraction = (x - left) / (right - left);
    if (kind === "histogram") {
      onSelect(Math.min(chart.bins.length - 1, Math.floor(fraction * chart.bins.length)));
      return;
    }
    const min = chart.points[0].x;
    const max = chart.points.at(-1)!.x;
    const target = min + (max - min) * fraction;
    let closest = 0;
    for (let index = 1; index < chart.points.length; index++) {
      if (Math.abs(chart.points[index].x - target) < Math.abs(chart.points[closest].x - target)) closest = index;
    }
    onSelect(closest);
  }
  return <canvas ref={canvas} className={s.canvas} role="img" aria-label={labels.title} onPointerDown={select} data-testid="data-plot" />;
}

function projectSettings(table: DataTable): DataSettings {
  const numeric = dataColumns(table).filter(column => column.numeric);
  return { kind: "line", x: numeric.length > 1 ? numeric[0].index : -1, y: numeric.at(-1)?.index ?? -1, compare: -1, bins: 12, filter: null };
}

export function DataStudioLab({ locale, examples }: { locale: Locale; examples: DataExample[] }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const ready = useHydrated();
  const [dataset, setDataset] = useState(examples[0]);
  const [settings, setSettings] = useState(examples[0].settings);
  const [filterColumn, setFilterColumn] = useState(-1);
  const [selected, setSelected] = useState(0);
  const [page, setPage] = useState(0);
  const [paste, setPaste] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const generation = useRef(0);
  const tableRegion = useRef<HTMLDivElement>(null);
  const { table } = dataset;
  const columns = useMemo(() => dataColumns(table), [table]);
  const numeric = columns.filter(column => column.numeric);
  const categories = useMemo(() => columns.flatMap(({ header, index }) => {
    const values = dataFilterValues(table, index);
    return values ? [{ header, index, values }] : [];
  }), [table, columns]);
  const values = categories.find(column => column.index === filterColumn)?.values ?? [];
  const rows = useMemo(() => filterData(table, settings.filter), [table, settings.filter]);
  const chart = useMemo(() => buildDataChart(rows, settings), [rows, settings]);
  const histogram = settings.kind === "histogram";
  const chartCount = histogram ? chart.bins.length : chart.points.length;
  const point = chart.points[selected];
  const bin = chart.bins[selected];
  const chartHasValues = chart.stats.some(stat => stat.count);
  const number = (value: number | null) => dataFormat(value, locale);
  const rowLabel = zh ? "原表行号" : "Source row";
  const plotLabels = useMemo<PlotLabels>(() => ({
    title: dataset.name,
    x: histogram ? (zh ? "数值区间" : "Value interval") : (table.headers[settings.x] ?? rowLabel),
    series: chart.series.map(column => table.headers[column]),
    count: zh ? "记录数" : "Count",
    empty: zh ? "所选列没有可绘制的数值。" : "No numeric values in the selected columns.",
    locale,
  }), [dataset.name, histogram, zh, table.headers, settings.x, rowLabel, chart.series, locale]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get("transfer");
    const example = examples.find(item => item.id === params.get("sample"));
    const frame = requestAnimationFrame(() => {
      if (id) {
        const transfer = readDataTransfer(id);
        const parsed = transfer ? readDataTable(transfer.csv) : null;
        const source = examples.find(item => item.id === transfer?.source);
        const headers = parsed?.table?.headers;
        const matches = transfer?.source === "replay"
          ? headers?.[0] === "time_s" && headers[1] === "car" && headers[4] === "speed_kmh"
          : source?.table.headers.every((header, index) => header === headers?.[index]);
        if (!transfer || !parsed?.table || !source || !matches) {
          setStatus(zh ? "未能载入传送的数据，可在这里导入 CSV。" : "Unable to load the transfer. Import its CSV here.");
          return;
        }
        const table = parsed.table;
        let settings = { ...source.settings };
        if (transfer.source === "replay") {
          const car = String(transfer.car ?? 1);
          const filter = dataFilterValues(table, 1)?.includes(car) ? { column: 1, value: car } : null;
          settings = { ...settings, y: 4, compare: -1, filter };
        }
        setDataset({ ...source, id: "transferred", name: transfer.name, table, settings });
        setSettings(settings);
        setFilterColumn(settings.filter?.column ?? -1);
        setStatus(zh ? `已载入 ${table.rows.length} 条记录。` : `Loaded ${table.rows.length} records.`);
        return;
      }
      if (!example) return;
      setDataset(example);
      setSettings(example.settings);
    });
    function invalidate() { generation.current++; }
    return () => { cancelAnimationFrame(frame); invalidate(); };
  }, [examples, zh]);

  function resetFeedback() {
    generation.current++;
    setStatus("");
    setBusy(false);
  }

  function load(next: DataExample) {
    resetFeedback();
    setDataset(next);
    setSettings(next.settings);
    setFilterColumn(-1);
    setSelected(0);
    setPage(0);
  }

  function change(update: Partial<DataSettings>) {
    resetFeedback();
    setSettings(current => ({ ...current, ...update }));
    setSelected(0);
    if ("filter" in update) setPage(0);
  }

  function showError(result: Exclude<DataResult, { table: DataTable }>) {
    const messages = zh ? {
      empty: "表格需要表头和至少一条记录。",
      size: "请选择 2 MB 以内的文件。",
      shape: "这一条记录的列数与表头不同。",
      quotes: "检查引号是否成对，单元格内的引号需写成两个。",
      headers: "表头需要非空且互不相同的列名，每列最多 96 个字符。",
      limits: "表格超出可载入范围，请减少行列或拆分长单元格。",
    } : {
      empty: "Include a header and at least one record.",
      size: "Choose a file up to 2 MB.",
      shape: "This record has a different number of cells from the header.",
      quotes: "Close quoted cells and double any quotes inside them.",
      headers: "Use unique, nonempty column names up to 96 characters.",
      limits: "Reduce the number of rows or columns, or split long cells.",
    };
    const where = result.row ? (zh ? `第 ${result.row} 条记录。 ` : `Record ${result.row}. `) : "";
    setStatus(where + messages[result.error]);
  }

  function importText(raw: string, name: string) {
    const result = readDataTable(raw);
    if (!result.table) { showError(result); return; }
    load({ id: "imported", name, source: "", table: result.table, settings: projectSettings(result.table) });
    setStatus(zh ? `已载入 ${result.table.rows.length} 条记录。` : `Loaded ${result.table.rows.length} records.`);
  }

  async function importFile(file?: File) {
    if (!file) return;
    resetFeedback();
    const version = generation.current;
    if (file.size > dataStudioLimit) { showError({ error: "size" }); return; }
    try {
      const raw = await file.text();
      if (version === generation.current) importText(raw, file.name.slice(0, 100));
    } catch {
      if (version === generation.current) setStatus(zh ? "文件读取失败。" : "Unable to read the file.");
    }
  }

  function downloadCsv() {
    resetFeedback();
    try {
      saveBrowserFile("\uFEFF" + filteredDataCsv(table.headers, rows), "ljl-data-selection.csv", "text/csv;charset=utf-8");
    } catch {
      setStatus(zh ? "CSV 下载失败，请重试。" : "CSV download failed. Try again.");
    }
  }

  async function downloadPng() {
    resetFeedback();
    setBusy(true);
    const version = generation.current;
    try {
      const blob = await dataChartPng(chart, settings.kind, plotLabels);
      if (generation.current !== version) return;
      const url = URL.createObjectURL(blob);
      try {
        const link = document.createElement("a");
        link.href = url;
        link.download = "ljl-data-chart.png";
        link.click();
      } finally {
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch {
      if (generation.current === version) setStatus(zh ? "PNG 导出失败，请重试。" : "PNG export failed. Try again.");
    } finally {
      if (generation.current === version) setBusy(false);
    }
  }

  const pageCount = Math.max(1, Math.ceil(rows.length / dataPageSize));

  function showSelectedRow() {
    if (!point) return;
    const row = rows.findIndex(item => item.index === point.row.index);
    if (row < 0) return;
    flushSync(() => setPage(Math.floor(row / dataPageSize)));
    tableRegion.current?.querySelector('tr[data-current="true"]')?.scrollIntoView({ block: "center", behavior: "instant" });
    tableRegion.current?.focus({ preventScroll: true });
  }

  return <div className={s.lab} data-testid="data-studio">
    <fieldset className={s.examples} disabled={!ready}>
      <legend>{zh ? "站内数据示例" : "Site datasets"}</legend>
      {examples.map(example => <button key={example.id} type="button" aria-pressed={dataset.id === example.id} onClick={() => load(example)}>
        {example.name}
      </button>)}
    </fieldset>
    <details className={s.import}>
      <summary>{zh ? "导入自己的表格" : "Import a table"}</summary>
      <fieldset disabled={!ready}>
        <label className={s.field}>{zh ? "上传 CSV 或 TSV" : "Upload CSV or TSV"}
          <input type="file" accept=".csv,.tsv,text/csv,text/tab-separated-values,text/plain" onChange={event => {
            void importFile(event.currentTarget.files?.[0]);
            event.currentTarget.value = "";
          }} />
        </label>
        <label className={s.field}>{zh ? "粘贴含表头的数据" : "Paste data with a header row"}
          <textarea rows={4} maxLength={dataStudioLimit} value={paste} onChange={event => setPaste(event.target.value)} />
        </label>
        <button type="button" disabled={!paste.trim()} onClick={() => {
          resetFeedback();
          importText(paste, zh ? "粘贴的数据" : "Pasted data");
        }}>{zh ? "载入表格" : "Load table"}</button>
      </fieldset>
    </details>
    <div className={s.workspace}>
      <div className={s.stage}>
        <DataPlot chart={chart} kind={settings.kind} labels={plotLabels} selected={selected} onSelect={setSelected} />
        {chartCount && chartHasValues ? <div className={s.inspect}>
          <label className={s.field}>
            {histogram ? (zh ? "查看区间" : "Inspect interval") : (zh ? "查看数据点" : "Inspect point")}
            <input type="range" min="0" max={chartCount - 1} value={selected} disabled={!ready || chartCount < 2}
              onChange={event => setSelected(Number(event.target.value))} />
          </label>
          <output className={s.point}>
            {histogram && bin ? <>
              <strong>{number(bin.from)} – {number(bin.to)}</strong>
              {bin.counts.map((count, index) => <span key={index}>{plotLabels.series[index]} · {number(count)}</span>)}
            </> : point ? <>
              <strong>{rowLabel} {point.row.index + 1}</strong><span>{plotLabels.x} · {number(point.x)}</span>
              {point.values.map((value, index) => <span key={index}>{plotLabels.series[index]} · {number(value)}</span>)}
            </> : null}
          </output>
          {!histogram && point ? <button type="button" disabled={!ready} onClick={showSelectedRow}>
            {zh ? "在表中查看这行" : "Show this row in the table"}
          </button> : null}
        </div> : null}
      </div>
      <fieldset className={s.settings} disabled={!ready}>
        <legend>{zh ? "图表设置" : "Chart settings"}</legend>
        <label className={s.field}>{zh ? "图表类型" : "Chart type"}
          <select value={settings.kind} onChange={event => change({ kind: event.target.value as ChartKind })}>
            <option value="line">{zh ? "折线图" : "Line"}</option>
            <option value="scatter">{zh ? "散点图" : "Scatter"}</option>
            <option value="histogram">{zh ? "直方图" : "Histogram"}</option>
          </select>
        </label>
        {histogram ? <label className={s.field}>{zh ? "区间数" : "Intervals"}
          <select value={settings.bins} onChange={event => change({ bins: Number(event.target.value) })}>
            {[6, 8, 12, 16, 24].map(bins => <option key={bins}>{bins}</option>)}
          </select>
        </label> : <label className={s.field}>{zh ? "横轴" : "X axis"}
          <select value={settings.x} onChange={event => change({ x: Number(event.target.value) })}>
            <option value="-1">{rowLabel}</option>
            {numeric.map(column => <option key={column.index} value={column.index}>{column.header}</option>)}
          </select>
        </label>}
        <label className={s.field}>{zh ? "主数值列" : "Value column"}
          <select value={settings.y} onChange={event => {
            const y = Number(event.target.value);
            change({ y, compare: y === settings.compare ? -1 : settings.compare });
          }}>
            {!numeric.length ? <option value="-1">{zh ? "无数值列" : "No numeric column"}</option> : null}
            {numeric.map(column => <option key={column.index} value={column.index}>{column.header}</option>)}
          </select>
        </label>
        <label className={s.field}>{zh ? "对比数值列" : "Compare column"}
          <select value={settings.compare} onChange={event => change({ compare: Number(event.target.value) })}>
            <option value="-1">{zh ? "无" : "None"}</option>
            {numeric.filter(column => column.index !== settings.y).map(column =>
              <option key={column.index} value={column.index}>{column.header}</option>)}
          </select>
        </label>
        <label className={s.field}>{zh ? "筛选字段" : "Filter column"}
          <select value={filterColumn} onChange={event => { setFilterColumn(Number(event.target.value)); change({ filter: null }); }}>
            <option value="-1">{zh ? "不筛选" : "No filter"}</option>
            {categories.map(column => <option key={column.index} value={column.index}>{column.header}</option>)}
          </select>
        </label>
        {filterColumn >= 0 ? <label className={s.field}>{zh ? "筛选值" : "Filter value"}
          <select value={settings.filter ? values.indexOf(settings.filter.value) + 1 : 0} onChange={event => {
            const option = Number(event.target.value);
            change({ filter: option ? { column: filterColumn, value: values[option - 1] } : null });
          }}>
            <option value="0">{zh ? "全部值" : "All values"}</option>
            {values.map((value, index) => <option key={index} value={index + 1}>{value || (zh ? "空白" : "Blank")}</option>)}
          </select>
        </label> : null}
      </fieldset>
    </div>
    <div className={s.actions}>
      <strong data-testid="data-row-count">{zh ? `${rows.length} / ${table.rows.length} 条记录` : `${rows.length} of ${table.rows.length} records`}</strong>
      {chart.skippedX ? <span>{zh ? `${chart.skippedX} 条记录缺少数值横坐标` : `${chart.skippedX} records have no numeric X value`}</span> : null}
      {dataset.source ? <Link href={prefix + dataset.source}>{zh ? "打开数据来源" : "Open data source"} ↗</Link> : null}
      <button type="button" disabled={!ready || !rows.length} onClick={downloadCsv}>{zh ? "导出当前 CSV" : "Export current CSV"}</button>
      <button type="button" disabled={!ready || !chartHasValues || busy} onClick={downloadPng}>
        {busy ? (zh ? "生成图像中" : "Preparing image") : (zh ? "导出图表 PNG" : "Export chart PNG")}
      </button>
    </div>
    <p className={s.status} role="status">{status}</p>
    {chart.stats.length ? <section aria-label={zh ? "数值摘要" : "Numeric summary"} className={s.stats}>
      {chart.stats.map((stat, index) => <div key={chart.series[index]}>
        <strong><i style={{ background: plotColours[index] }} />{plotLabels.series[index]}</strong>
        <dl>
          {([
            [zh ? "有效" : "Valid", stat.count], [zh ? "空白或非数值" : "Blank or nonnumeric", chart.points.length - stat.count],
            [zh ? "平均" : "Mean", stat.mean], [zh ? "中位数" : "Median", stat.median],
            [zh ? "最小" : "Min", stat.min], [zh ? "最大" : "Max", stat.max],
          ] as const).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{number(value)}</dd></div>)}
        </dl>
      </div>)}
    </section> : null}
    <section aria-labelledby="data-table-title">
      <div className={s.tableHead}>
        <h3 id="data-table-title">{zh ? "数据表" : "Data table"}</h3>
        <div className={s.actions}>
          <button type="button" disabled={!ready || page === 0} onClick={() => setPage(page - 1)}>{zh ? "上一页" : "Previous page"}</button>
          <output>{page + 1} / {pageCount}</output>
          <button type="button" disabled={!ready || page + 1 >= pageCount} onClick={() => setPage(page + 1)}>{zh ? "下一页" : "Next page"}</button>
        </div>
      </div>
      <div ref={tableRegion} className={s.tableScroll} tabIndex={0} role="region" aria-label={zh ? "可横向滚动的数据表" : "Scrollable data table"}>
        <table>
          <thead><tr><th scope="col">{rowLabel}</th>{table.headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
          <tbody>{rows.slice(page * dataPageSize, (page + 1) * dataPageSize).map(row =>
            <tr key={row.index} data-current={!histogram && point?.row.index === row.index}>
              <th scope="row">{row.index + 1}</th>{row.cells.map((value, index) => <td key={index}>{value}</td>)}
            </tr>
          )}</tbody>
        </table>
      </div>
    </section>
  </div>;
}
