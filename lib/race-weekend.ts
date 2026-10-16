export type RaceSession = { name: string; start: string };
export type RaceEvent = { key: number; circuit: string; country: string; sessions: RaceSession[] };
export type RacePodium = { circuit: string; date: string; drivers: { position: number; name: string; code: string; team: string }[] };
export type RaceSnapshot = { checkedAt: string; source: "OpenF1"; upcoming: RaceEvent | null; recent: RacePodium | null };
type Session = { session_key: number; meeting_key: number; session_name: string; date_start: string; date_end: string; country_name: string; circuit_short_name: string; is_cancelled?: boolean };
const sessionNames = ["Practice 1", "Practice 2", "Practice 3", "Qualifying", "Sprint Qualifying", "Sprint", "Race"];
const text = (v: unknown, limit = 100): v is string => typeof v === "string" && v.length > 0 && v.length <= limit && !/[\u0000-\u001f]/.test(v);
const date = (v: unknown): v is string => text(v) && Number.isFinite(Date.parse(v)) && /^\d{4}-\d{2}-\d{2}T/.test(v);
const key = (v: unknown): v is number => Number.isSafeInteger(v) && Number(v) > 0;
export function parseSessions(value: unknown): Session[] {
  if (!Array.isArray(value) || value.length > 1000) throw new Error("sessions");
  const valid = value.filter((s): s is Session => !!s && key(s.session_key) && key(s.meeting_key) && sessionNames.includes(s.session_name) && date(s.date_start) && date(s.date_end) && text(s.country_name) && text(s.circuit_short_name) && Date.parse(s.date_end) >= Date.parse(s.date_start) && s.is_cancelled !== true);
  if (!valid.length) throw new Error("sessions");
  if (new Set(valid.map(s => s.session_key)).size !== valid.length) throw new Error("duplicate-sessions");
  return valid.sort((a, b) => Date.parse(a.date_start) - Date.parse(b.date_start));
}
export function raceSelection(sessions: Session[], now: number) {
  const races = sessions.filter(s => s.session_name === "Race");
  const next = races.find(s => Date.parse(s.date_end) > now);
  const previous = races.filter(s => Date.parse(s.date_end) < now - 30 * 60000).at(-1);
  const upcoming: RaceEvent | null = next ? { key: next.meeting_key, circuit: next.circuit_short_name, country: next.country_name, sessions: sessions.filter(s => s.meeting_key === next.meeting_key).map(s => ({ name: s.session_name, start: s.date_start })) } : null;
  return { upcoming, previous };
}
export function parsePodium(results: unknown, drivers: unknown, sessionKey: number): RacePodium["drivers"] {
  if (!Array.isArray(results) || !Array.isArray(drivers) || results.length > 100 || drivers.length > 100) throw new Error("results");
  const podium = [1, 2, 3].map(position => {
    const result = results.find(r => r?.position === position && r.session_key === sessionKey && key(r.driver_number) && r.dsq !== true);
    const driver = drivers.find(d => d?.driver_number === result?.driver_number && d.session_key === sessionKey && text(d.full_name) && text(d.name_acronym, 5) && text(d.team_name));
    if (!result || !driver) throw new Error("results");
    return { position, name: driver.full_name as string, code: driver.name_acronym as string, team: driver.team_name as string };
  });
  if (new Set(podium.map(d => d.code)).size !== 3) throw new Error("results");
  return podium;
}
export function validRaceSnapshot(value: unknown): value is RaceSnapshot {
  if (!value || typeof value !== "object") return false;
  const s = value as RaceSnapshot;
  try {
  return date(s.checkedAt) && s.source === "OpenF1" && (s.upcoming === null || (key(s.upcoming?.key) && text(s.upcoming?.circuit) && text(s.upcoming?.country) && Array.isArray(s.upcoming.sessions) && s.upcoming.sessions.length > 0 && s.upcoming.sessions.length <= 10 && s.upcoming.sessions.every(x => sessionNames.includes(x.name) && date(x.start)))) && (s.recent === null || (text(s.recent?.circuit) && date(s.recent?.date) && Array.isArray(s.recent?.drivers) && s.recent.drivers.length === 3 && s.recent.drivers.every((d, i) => d.position === i + 1 && text(d.name) && text(d.code, 5) && text(d.team))));
  } catch { return false; }
}
export async function fetchRaceSnapshot(now: number, signal: AbortSignal, request: typeof fetch = fetch): Promise<RaceSnapshot> {
  async function get(path: string) {
    const response = await request(`https://api.openf1.org/v1/${path}`, { signal, headers: { Accept: "application/json" }, referrerPolicy: "no-referrer" });
    if (!response.ok) throw new Error(response.status === 429 ? "rate-limit" : "network");
    const body = await response.text(); if (body.length > 500000) throw new Error("size"); return JSON.parse(body);
  }
  const sessions = parseSessions(await get(`sessions?year=${new Date(now).getUTCFullYear()}`));
  const { upcoming, previous } = raceSelection(sessions, now);
  let recent: RacePodium | null = null;
  if (previous) {
    const [results, drivers] = await Promise.all([get(`session_result?session_key=${previous.session_key}`), get(`drivers?session_key=${previous.session_key}`)]);
    recent = { circuit: previous.circuit_short_name, date: previous.date_start, drivers: parsePodium(results, drivers, previous.session_key) };
  }
  return { checkedAt: new Date(now).toISOString(), source: "OpenF1", upcoming, recent };
}
export const driverChinese: Record<string, string> = { TSU: "角田裕毅", VER: "维斯塔潘", LEC: "勒克莱尔", HAM: "汉密尔顿", NOR: "诺里斯", PIA: "皮亚斯特里", RUS: "拉塞尔", ANT: "安东内利", ALO: "阿隆索", STR: "斯特罗尔", GAS: "加斯利", OCO: "奥康", BEA: "贝尔曼", HAD: "哈贾尔", LAW: "劳森", ALB: "阿尔本", SAI: "塞恩斯", HUL: "霍肯伯格", BOR: "博托莱托", PER: "佩雷兹", BOT: "博塔斯", COL: "科拉平托", LIN: "林德布拉德" };
export const sessionChinese: Record<string, string> = { "Practice 1": "第一次练习赛", "Practice 2": "第二次练习赛", "Practice 3": "第三次练习赛", Qualifying: "排位赛", "Sprint Qualifying": "冲刺排位赛", Sprint: "冲刺赛", Race: "正赛" };
const escapeIcs = (s: string) => s.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");
function foldIcs(line: string) { let current = "", length = 0; const lines: string[] = []; for (const char of line) { const size = new TextEncoder().encode(char).length; if (length + size > 75) { lines.push(current); current = " "; length = 1; } current += char; length += size; } lines.push(current); return lines.join("\r\n"); }
export function weekendCalendar(event: RaceEvent, checkedAt: string) {
  const stamp = (value: string) => new Date(value).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ronaldo Li//Race Weekend//EN", "CALSCALE:GREGORIAN", ...event.sessions.flatMap(s => ["BEGIN:VEVENT", `UID:${event.key}-${s.name.replace(/[^a-z0-9]/gi, "-")}-${stamp(s.start)}@ronaldoli.com`, `DTSTAMP:${stamp(checkedAt)}`, `DTSTART:${stamp(s.start)}`, `SUMMARY:${escapeIcs(`${s.name} - ${event.circuit}`)}`, `DESCRIPTION:${escapeIcs("Start-time reminder from OpenF1. Times may change; check the official F1 calendar. No end time is inferred.")}`, "URL:https://www.formula1.com/en/racing/" + new Date(s.start).getUTCFullYear(), "END:VEVENT"]), "END:VCALENDAR"];
  return lines.map(foldIcs).join("\r\n") + "\r\n";
}
