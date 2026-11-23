import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

async function load(file, imports = {}) {
  const source = await readFile(file, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  new Function("exports", "require", outputText)(exports, importPath => imports[importPath]);
  return exports;
}

const networkData = await load("lib/transit-network.ts");
const { networks, service, transitStudies } = networkData;
const { chooseJourney, departureSweep, makeTimetable, readTransitPlan, routeTransit, transitQuery } =
  await load("lib/transit-routing.ts", { "./transit-network": networkData });

test("a pause makes a transfer beat the direct train, while normal service restores it", () => {
  const plan = readTransitPlan("?study=harbour-ferry");
  const network = networks.singapore;
  const journeys = routeTransit(makeTimetable(network, plan.study.incident), plan);
  assert.equal(chooseJourney(journeys, "simple").arrive, 1095);
  assert.equal(chooseJourney(journeys, "fast").arrive, 1087);
  assert.equal(journeys.at(-1).rides[1].stops[0].station, "junction");
  assert.equal(routeTransit(makeTimetable(network), plan).at(-1).arrive, 1075);
});

test("closed step-free connections cannot be used to transfer but can be passed on board", () => {
  const plan = readTransitPlan("?study=drum-lift");
  const timetable = makeTimetable(networks.beijing, plan.study.incident);
  const base = routeTransit(timetable, plan).at(-1);
  const accessible = routeTransit(timetable, { ...plan, stepFree: true }).at(-1);
  assert.equal(base.rides[1].stops[0].station, "drum");
  assert.equal(base.arrive, 583);
  assert.equal(accessible.rides.length, 1);
  assert.equal(accessible.arrive, 594);
  const passing = routeTransit(timetable, { ...plan, origin: "quay", stepFree: true }).at(-1);
  assert.equal(passing.rides[0].stops[2].station, "drum");
});

test("a minute later can miss the connection and change both route and deadline outcome", () => {
  const plan = readTransitPlan("?study=two-minutes");
  const timetable = makeTimetable(networks.beijing, plan.study.incident);
  const results = departureSweep(timetable, plan);
  assert.equal(results.length, 31);
  assert.deepEqual(results.findLast(item => item.arrive <= plan.study.deadline), { minute: 1074, arrive: 1087 });
  assert.deepEqual(results.find(item => item.minute === 1075), { minute: 1075, arrive: 1090 });
});

test("all eight studies compose feasible, nondominated journeys and round-trip share settings", () => {
  assert.equal(transitStudies.length, 8);
  for (const study of transitStudies) {
    const network = networks[study.network];
    for (const disrupted of [true, false]) {
      for (const stepFree of [true, false]) {
        const plan = { ...readTransitPlan("?study=" + study.id), disrupted, stepFree, start: study.start + 1, recommendation: "simple" };
        assert.deepEqual(readTransitPlan(transitQuery(plan)), plan);
        const timetable = makeTimetable(network, disrupted ? study.incident : undefined);
        const journeys = routeTransit(timetable, plan);
        assert.ok(journeys.length > 0, study.id);
        journeys.forEach((journey, index) => {
          if (index) {
            assert.ok(journeys[index - 1].arrive > journey.arrive, study.id);
            assert.ok(journeys[index - 1].rides.length < journey.rides.length, study.id);
          }
          assert.equal(journey.rides[0].stops[0].station, study.origin);
          assert.equal(journey.rides.at(-1).stops.at(-1).station, study.destination);
          let previous = plan.start;
          journey.rides.forEach((ride, leg) => {
            const station = network.stations.find(item => item.id === ride.stops[0].station);
            const walk = leg ? (stepFree ? station.stepFreeTransfer : station.transfer) : 0;
            assert.notEqual(walk, null);
            assert.ok(ride.board >= previous + walk);
            previous = ride.arrive;
          });
        });
      }
    }
  }
  const invalid = readTransitPlan("?study=drum-lift&from=grove&start=9999");
  assert.equal(invalid.origin, "garden");
  assert.equal(invalid.start, service.latestEntry);
});
