import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const folder = process.argv[2];
if (!folder) throw Error("Pass the folder containing Jolpica JSON responses.");
const names = await readdir(folder);
const races = [["hungary-2019", 2019, 12], ["singapore-2023", 2023, 15], ["britain-2024", 2024, 12]];

function milliseconds(time) {
  const match = /^(?:(\d+):)?(\d+)\.(\d{3})$/.exec(time ?? "");
  return match ? Number(match[1] ?? 0) * 60000 + Number(match[2]) * 1000 + Number(match[3]) : null;
}

async function pages(season, round, endpoint, key) {
  const prefix = `${season}-${round}-${endpoint}-`;
  const files = names.filter(name => name.startsWith(prefix) && name.endsWith(".json"));
  const records = (await Promise.all(files.map(async name => {
    const { MRData } = JSON.parse(await readFile(path.join(folder, name), "utf8"));
    return MRData;
  }))).sort((a, b) => Number(a.offset) - Number(b.offset));
  if (!records.length) throw Error(`Missing ${prefix}`);
  const first = records[0].RaceTable.Races[0];
  let seen = 0;
  const entries = [];
  for (const response of records) {
    const race = response.RaceTable.Races[0];
    if (+response.offset !== seen || +race.season !== season || +race.round !== round) throw Error(`Invalid page in ${prefix}`);
    entries.push(...race[key]);
    seen += endpoint === "laps" ? race[key].reduce((n, lap) => n + lap.Timings.length, 0) : race[key].length;
  }
  if (seen !== +records[0].total) throw Error(`Incomplete ${prefix}: ${seen} rows`);
  return { first, entries };
}

for (const [id, year, round] of races) {
  const [classification, timing, stops] = await Promise.all([
    pages(year, round, "results", "Results"), pages(year, round, "laps", "Laps"), pages(year, round, "pitstops", "PitStops"),
  ]);
  const numbers = new Map();
  const drivers = classification.entries.map(result => {
    const driver = result.Driver;
    const number = +result.number;
    numbers.set(driver.driverId, number);
    return { number, code: driver.code, name: `${driver.givenName} ${driver.familyName}`, team: result.Constructor.name,
      grid: +result.grid, finish: +result.position, completed: +result.laps, status: result.positionText };
  });
  const last = Math.max(...drivers.map(driver => driver.completed));
  const laps = Array.from({ length: last }, () => []);
  for (const lap of timing.entries) for (const item of lap.Timings) {
    const number = numbers.get(item.driverId), duration = milliseconds(item.time);
    const row = laps[+lap.number - 1];
    if (!number || !duration || !row || row.some(existing => existing[0] === number || existing[1] === +item.position)) {
      throw Error(`Invalid timing in ${id} lap ${lap.number}`);
    }
    row.push([number, +item.position, duration]);
  }
  if (laps.some(lap => !lap.length)) throw Error(`Missing full lap in ${id}`);
  laps.forEach(lap => lap.sort((a, b) => a[1] - b[1]));
  const pits = stops.entries.map(stop => {
    const number = numbers.get(stop.driverId);
    if (!number) throw Error(`Unknown pit driver in ${id}`);
    return [number, +stop.lap, +stop.stop, milliseconds(stop.duration)];
  }).sort((a, b) => a[1] - b[1]);
  const input = classification.first;
  const race = { id, year, round, date: input.date, name: input.raceName, circuit: input.Circuit.circuitName };
  const attributes = [
    ...Object.entries(race).map(([key, value]) => `  "${key}": ${JSON.stringify(value)}`),
    ...Object.entries({ drivers, laps, pits }).map(([key, rows]) =>
      `  "${key}": [\n${rows.map(row => "    " + JSON.stringify(row)).join(",\n")}\n  ]`),
  ];
  await writeFile(`data/race-film/${id}.json`, "{\n" + attributes.join(",\n") + "\n}\n");
  console.log(id, `${laps.length} laps, ${drivers.length} drivers, ${timing.entries.reduce((n, lap) => n + lap.Timings.length, 0)} timings, ${pits.length} pit records`);
}
