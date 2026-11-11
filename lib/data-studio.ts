import { csvRow } from "./csv-row";

export const dataStudioLimit = 2_000_000;
export const dataPageSize = 20;
const rowLimit = 20_000;
const columnLimit = 40;
const cellLimit = 400_000;

export type DataTable = { headers: string[]; rows: string[][] };
export type DataError = "empty" | "size" | "shape" | "quotes" | "headers" | "limits";
export type DataResult = { table: DataTable; error?: never } | { table?: never; error: DataError; row?: number };

function delimiterFor(text: string) {
  let quoted = false;
  let commas = 0;
  let tabs = 0;
  for (const char of text) {
    if (char === '"') quoted = !quoted;
    if (quoted) continue;
    if (char === "\n" || char === "\r") break;
    if (char === ",") commas++;
    if (char === "\t") tabs++;
  }
  return tabs > commas ? "\t" : ",";
}

export function readDataTable(raw: string): DataResult {
  if (raw.length > dataStudioLimit) return { error: "size" };
  const text = raw.replace(/^\uFEFF/, "").replace(/^(?:[ \t]*(?:\r\n|\n|\r))+/, "");
  if (!text.trim()) return { error: "empty" };
  const delimiter = delimiterFor(text);
  const records: string[][] = [];
  let record: string[] = [];
  let cell = "";
  let state: "plain" | "quoted" | "closed" = "plain";

  function finishCell() {
    record.push(cell);
    cell = "";
    state = "plain";
  }
  function finishRecord(): DataResult | null {
    const blank = state === "plain" && !cell && record.length === 0;
    finishCell();
    if (blank) {
      record = [];
      return null;
    }
    if (record.length > columnLimit || records.length > rowLimit || record.length * (records.length + 1) > cellLimit) {
      return { error: "limits", row: records.length + 1 };
    }
    if (records.length > 0 && record.length !== records[0].length) return { error: "shape", row: records.length + 1 };
    records.push(record);
    record = [];
    return null;
  }
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (state === "quoted") {
      if (char === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; }
        else state = "closed";
      } else {
        cell += char;
      }
    } else if (char === delimiter) {
      finishCell();
      if (record.length >= columnLimit) return { error: "limits", row: records.length + 1 };
    } else if (char === "\n" || char === "\r") {
      const result = finishRecord();
      if (result) return result;
      if (char === "\r" && text[i + 1] === "\n") i++;
    } else if (char === '"' && state === "plain" && !cell) {
      state = "quoted";
    } else if (state === "closed" || char === '"') {
      return { error: "quotes", row: records.length + 1 };
    } else {
      cell += char;
    }
    if (cell.length > 2048) return { error: "limits", row: records.length + 1 };
  }
  if (state === "quoted") return { error: "quotes", row: records.length + 1 };
  if (cell || record.length || state === "closed") {
    const result = finishRecord();
    if (result) return result;
  }
  const headers = records[0]?.map(header => header.trim()) ?? [];
  if (headers.length < 1 || headers.some(header => !header || header.length > 96) || new Set(headers).size !== headers.length) {
    return { error: "headers" };
  }
  if (records.length < 2) return { error: "empty" };
  return { table: { headers, rows: records.slice(1) } };
}

export function dataNumber(cell: string): number | null {
  const value = cell.trim();
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value)) return null;
  const number = Number(value);
  return Number.isFinite(number) && Math.abs(number) <= 1e15 ? number : null;
}

export type DataRow = { cells: string[]; index: number };
export type DataFilter = { column: number; value: string };
export type ChartKind = "line" | "scatter" | "histogram";
export type DataSettings = { kind: ChartKind; x: number; y: number; compare: number; bins: number; filter: DataFilter | null };

export function filterData(table: DataTable, filter: DataFilter | null): DataRow[] {
  return table.rows.flatMap((cells, index) =>
    !filter || cells[filter.column] === filter.value ? [{ cells, index }] : []);
}

export function dataColumns(table: DataTable) {
  return table.headers.map((header, index) => ({
    header, index, numeric: table.rows.some(row => dataNumber(row[index]) !== null),
  }));
}

export function dataFilterValues(table: DataTable, column: number): string[] | null {
  const values = new Set<string>();
  for (const row of table.rows) {
    values.add(row[column]);
    if (values.size > 100) return null;
  }
  return [...values].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

export type DataPoint = { x: number; values: (number | null)[]; row: DataRow };
export type DataBin = { from: number; to: number; counts: number[] };
export type DataStats = { count: number; mean: number | null; median: number | null; min: number | null; max: number | null };

function summarize(values: number[]): DataStats {
  if (!values.length) return { count: 0, mean: null, median: null, min: null, max: null };
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return {
    count: values.length,
    mean: values.reduce((sum, value) => sum + value, 0) / values.length,
    median: sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2,
    min: sorted[0],
    max: sorted.at(-1)!,
  };
}

export function buildDataChart(rows: DataRow[], settings: DataSettings) {
  const series = [settings.y, settings.compare].filter((column, i) => column >= 0 && (i === 0 || column !== settings.y));
  const points: DataPoint[] = [];
  for (const row of rows) {
    const x = settings.kind === "histogram" || settings.x === -1 ? row.index + 1 : dataNumber(row.cells[settings.x]);
    if (x === null) continue;
    points.push({ x, values: series.map(column => dataNumber(row.cells[column])), row });
  }
  if (settings.kind !== "histogram") points.sort((a, b) => a.x - b.x || a.row.index - b.row.index);
  const values = series.map((_, i) => points.flatMap(point => point.values[i] === null ? [] : [point.values[i]]));
  const stats = values.map(summarize);
  const bins: DataBin[] = [];
  if (settings.kind === "histogram" && stats.some(stat => stat.count)) {
    const min = Math.min(...stats.map(stat => stat.min ?? Infinity));
    const max = Math.max(...stats.map(stat => stat.max ?? -Infinity));
    const count = (max - min) / settings.bins === 0 ? 1 : settings.bins;
    const width = (max - min) / count;
    for (let i = 0; i < count; i++) {
      bins.push({ from: min + width * i, to: i === count - 1 ? max : min + width * (i + 1), counts: series.map(() => 0) });
    }
    values.forEach((column, i) => {
      for (const value of column) bins[width === 0 ? 0 : Math.min(count - 1, Math.floor((value - min) / width))].counts[i]++;
    });
  }
  return { points, bins, stats, series, skippedX: rows.length - points.length };
}

export type DataChart = ReturnType<typeof buildDataChart>;
export const dataFormat = (value: number | null, locale: "en" | "zh") => value === null ? "—" :
  new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en", { maximumSignificantDigits: 6 }).format(value);

export function filteredDataCsv(headers: string[], rows: DataRow[]) {
  const records = rows.map(row => row.cells.map(value =>
    dataNumber(value) === null ? csvRow([value]) : '"' + value + '"').join(","));
  return [csvRow(headers), ...records].join("\r\n");
}
