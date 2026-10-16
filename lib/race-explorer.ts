import type { AnalysisLap } from "@/lib/race-analysis";
export type ExplorerSession = { session: number; event: string; country: string; year: number; date: string; end: string };
export type ExplorerDriver = Pick<AnalysisLap, "number" | "code" | "name" | "team">;
export type ExplorerLap = Pick<AnalysisLap, "number" | "lap" | "duration" | "start" | "sectors">;
export type ExplorerRace = ExplorerSession & { checkedAt: string; drivers: ExplorerDriver[]; laps: ExplorerLap[] };
const text = (value: unknown): value is string => typeof value === "string" && value.length > 0 && value.length <= 120 && !/[\u0000-\u001f]/.test(value);
const key = (value: unknown): value is number => Number.isSafeInteger(value) && Number(value) > 0;
const finite = (value: unknown, min: number, max: number): value is number => typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
const date = (value: unknown): value is string => text(value) && /^\d{4}-\d{2}-\d{2}T/.test(value) && Number.isFinite(Date.parse(value));
type Row = Record<string, unknown>;
function rows(value: unknown, limit: number): Row[] { if (!Array.isArray(value) || value.length > limit) throw new Error("data"); return value.filter((row): row is Row => !!row && typeof row === "object" && !Array.isArray(row)); }
export function explorerSessions(value: unknown, year: number, now: number): ExplorerSession[] {
  if (!Number.isSafeInteger(year) || year < 2023 || year > new Date(now).getUTCFullYear()) throw new Error("year");
  const sessions = rows(value, 1000).filter(row => key(row.session_key) && row.year === year && row.session_name === "Race" && row.is_cancelled !== true && text(row.circuit_short_name) && text(row.country_name) && date(row.date_start) && date(row.date_end) && Date.parse(row.date_start) < Date.parse(row.date_end) && Date.parse(row.date_end) < now - 6 * 3600000).map(row => ({ session:row.session_key as number,event:row.circuit_short_name as string,country:row.country_name as string,year,date:row.date_start as string,end:row.date_end as string }));
  if (!sessions.length || new Set(sessions.map(session => session.session)).size !== sessions.length) throw new Error("sessions");
  return sessions.sort((a,b) => Date.parse(b.date) - Date.parse(a.date));
}
export function explorerRace(session: ExplorerSession, driverData: unknown, lapData: unknown, now: number): ExplorerRace {
  const drivers = rows(driverData, 100).filter(row => row.session_key === session.session && key(row.driver_number) && text(row.name_acronym) && text(row.full_name) && text(row.team_name)).map(row => ({ number:row.driver_number as number,code:row.name_acronym as string,name:row.full_name as string,team:row.team_name as string }));
  if (!drivers.length || new Set(drivers.map(driver => driver.number)).size !== drivers.length) throw new Error("drivers");
  const laps = rows(lapData, 5000).filter(row => row.session_key === session.session && drivers.some(driver => driver.number === row.driver_number) && key(row.lap_number) && date(row.date_start) && Date.parse(row.date_start) >= Date.parse(session.date) - 60000 && Date.parse(row.date_start) < Date.parse(session.end) + 3 * 3600000 && finite(row.lap_duration, 30, 600) && row.is_pit_out_lap !== true && [row.duration_sector_1,row.duration_sector_2,row.duration_sector_3].every(sector => finite(sector, 1, 300)) && Math.abs(Number(row.duration_sector_1) + Number(row.duration_sector_2) + Number(row.duration_sector_3) - Number(row.lap_duration)) < .15).map(row => ({ number:row.driver_number as number,lap:row.lap_number as number,duration:row.lap_duration as number,start:row.date_start as string,sectors:[row.duration_sector_1,row.duration_sector_2,row.duration_sector_3] as number[] }));
  if (!laps.length || new Set(laps.map(lap => `${lap.number}-${lap.lap}`)).size !== laps.length) throw new Error("laps");
  return { ...session,checkedAt:new Date(now).toISOString(),drivers:drivers.filter(driver => laps.some(lap => lap.number === driver.number)),laps: laps.sort((a,b) => a.number - b.number || a.lap - b.lap) };
}
// Some observed feeds encode an asserted pedal channel as 104. Keep those samples;
// display throttle on a 0–100 scale and brake as a switch, as in the provider schema.
export const throttlePercent = (value: unknown): number | null => finite(value,0,104)?Math.min(value,100):null;
export const brakeState = (value: unknown): number | null => value===0?0:value===100||value===104?100:null;
export function normaliseLap<T extends {samples:number[][]}>(lap:T):T {
  return {...lap,samples:lap.samples.map(sample=>[sample[0],sample[1],throttlePercent(sample[2]) ?? sample[2],brakeState(sample[3]) ?? sample[3],sample[4]])};
}
export function explorerTelemetry(value: unknown, race: ExplorerRace, lap: ExplorerLap): AnalysisLap {
  const driver = race.drivers.find(driver => driver.number === lap.number); if (!driver) throw new Error("driver");
  const start = Date.parse(lap.start);
  const samples = rows(value, 10000).filter(row => row.session_key === race.session && row.driver_number === lap.number && date(row.date) && Date.parse(row.date) >= start && Date.parse(row.date) <= start + lap.duration * 1000 && finite(row.speed, 0, 400) && throttlePercent(row.throttle) !== null && brakeState(row.brake) !== null && Number.isSafeInteger(row.n_gear) && finite(row.n_gear, 0, 8)).map(row => [Math.round((Date.parse(row.date as string) - start) * 1000) / 1000000,row.speed as number,throttlePercent(row.throttle)!,brakeState(row.brake)!,row.n_gear as number]).sort((a,b) => a[0] - b[0]);
  const unique = samples.filter((sample,index) => !index || sample[0] !== samples[index-1][0]);
  if (unique.length < 20 || unique.at(-1)![0] - unique[0][0] < lap.duration * .8) throw new Error("telemetry");
  return { ...driver,...lap,samples:unique };
}
export const lapKey = (lap: Pick<ExplorerLap,"number"|"lap">) => `${lap.number}:${lap.lap}`;
export const circuitChinese: Record<string,string> = { Imola:"艾米利亚-罗马涅",Singapore:"新加坡",Hungaroring:"匈牙利",Melbourne:"澳大利亚",Shanghai:"中国",Suzuka:"日本",Sakhir:"巴林",Jeddah:"沙特阿拉伯",Miami:"迈阿密",Montreal:"加拿大",Monaco:"摩纳哥",Barcelona:"巴塞罗那",Spielberg:"奥地利",Silverstone:"英国","Spa-Francorchamps":"比利时",Zandvoort:"荷兰",Monza:"意大利",Madrid:"马德里",Baku:"阿塞拜疆",Austin:"美国",Mexico_City:"墨西哥城","Mexico City":"墨西哥城",Interlagos:"巴西","Las Vegas":"拉斯维加斯",Lusail:"卡塔尔","Yas Marina Circuit":"阿布扎比",Yas_Marina:"阿布扎比" };
