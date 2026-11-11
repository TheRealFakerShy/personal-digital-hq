import { csvRow } from "./csv-row";
import { dataStudioLimit } from "./data-studio";
import type { CircuitReference } from "./circuit-workshop";

const key = "ljl-data-studio-transfer-v1";
const sources = ["queues", "stints", "replay", "circuit", "fishing"] as const;
export type DataTransfer = { source: typeof sources[number]; name: string; csv: string; car?: number };

export function writeDataTransfer(transfer: DataTransfer) {
  if (transfer.csv.length > dataStudioLimit) throw Error("Dataset too large");
  const id = crypto.randomUUID();
  sessionStorage.setItem(key, JSON.stringify({ id, ...transfer }));
  return id;
}

export function readDataTransfer(id: string): DataTransfer | null {
  if (!/^[a-f0-9-]{36}$/.test(id)) return null;
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw || raw.length > dataStudioLimit * 2 + 1024) return null;
    const value = JSON.parse(raw) as DataTransfer & { id: string };
    if (!value || value.id !== id || !sources.includes(value.source) ||
        typeof value.name !== "string" || value.name.length > 100 ||
        typeof value.csv !== "string" || value.csv.length > dataStudioLimit) return null;
    return value;
  } catch {
    return null;
  }
}

export function circuitReferenceCsv(reference: CircuitReference) {
  return [
    csvRow(["distance_m", "speed_kmh", "time_s"]),
    ...reference.trace.map(point => csvRow([
      point.distance.toFixed(2), (point.speed * 3.6).toFixed(2), point.time.toFixed(3),
    ])),
  ].join("\r\n");
}
