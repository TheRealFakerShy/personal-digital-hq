export type BikeAllocation = readonly [number, number, number];
export type BikeScenario = { id: string; initial: BikeAllocation; capacity: BikeAllocation; rentals: BikeAllocation; returns: BikeAllocation; en: [string, string]; zh: [string, string] };
export const bikeScenarios: readonly BikeScenario[] = [
  { id: "morning", initial: [7, 1, 4], capacity: [8, 8, 8], rentals: [1, 6, 2], returns: [4, 0, 2], en: ["Morning departures", "B needs bikes, while A needs room for incoming returns."], zh: ["早间借车", "B 站需要更多车，A 站也要为还车留出空位。"] },
  { id: "evening", initial: [1, 7, 4], capacity: [8, 8, 8], rentals: [2, 1, 1], returns: [0, 5, 2], en: ["Evening arrivals", "B expects more returns. Moving bikes out can make space and help A."], zh: ["晚间还车", "B 站将迎来较多还车。提前调出车辆，也能补充 A 站的供给。"] },
  { id: "capacity", initial: [4, 4, 4], capacity: [8, 8, 8], rentals: [1, 1, 1], returns: [7, 7, 7], en: ["Capacity under pressure", "All three stations expect many returns. Reallocation leaves the total capacity unchanged."], zh: ["总容量吃紧", "三个站点都将迎来较多还车。调来调去，站点的总容量仍然不变。"] },
];
export function evaluateBikePlan(allocation: BikeAllocation, scenario: BikeScenario) {
  const rented = allocation.map((n, i) => Math.min(n, scenario.rentals[i])) as unknown as BikeAllocation;
  const afterRentals = allocation.map((n, i) => n - rented[i]) as unknown as BikeAllocation;
  const accepted = afterRentals.map((n, i) => Math.min(scenario.capacity[i] - n, scenario.returns[i])) as unknown as BikeAllocation;
  const afterReturns = afterRentals.map((n, i) => n + accepted[i]) as unknown as BikeAllocation;
  const rentalGaps = rented.map((n, i) => scenario.rentals[i] - n) as unknown as BikeAllocation;
  const returnGaps = accepted.map((n, i) => scenario.returns[i] - n) as unknown as BikeAllocation;
  const rentalGap = rentalGaps.reduce((n, x) => n + x, 0), returnGap = returnGaps.reduce((n, x) => n + x, 0);
  return { rented, accepted, afterRentals, afterReturns, rentalGaps, returnGaps, rentalGap, returnGap, gap: rentalGap + returnGap };
}
export function moveBike(allocation: BikeAllocation, capacity: BikeAllocation, from: number, to: number): BikeAllocation | null {
  if (![from, to].every(n => Number.isInteger(n) && n >= 0 && n < 3) || from === to || allocation[from] <= 0 || allocation[to] >= capacity[to]) return null;
  return allocation.map((n, i) => n + (i === to ? 1 : i === from ? -1 : 0)) as unknown as BikeAllocation;
}
export function minimumBikeMoves(initial: BikeAllocation, target: BikeAllocation) {
  return initial.reduce((sum, n, i) => sum + Math.max(0, n - target[i]), 0);
}
export function enumerateBikePlans(scenario: BikeScenario) {
  const total = scenario.initial.reduce((n, x) => n + x, 0), plans = [];
  for (let a = 0; a <= scenario.capacity[0]; a++) for (let b = 0; b <= scenario.capacity[1]; b++) {
    const c = total - a - b; if (c < 0 || c > scenario.capacity[2]) continue;
    const allocation: BikeAllocation = [a, b, c], result = evaluateBikePlan(allocation, scenario);
    plans.push({ allocation, gap: result.gap, rentalGap: result.rentalGap, returnGap: result.returnGap, moves: minimumBikeMoves(scenario.initial, allocation) });
  }
  return plans.sort((a, b) => a.gap - b.gap || a.moves - b.moves);
}
