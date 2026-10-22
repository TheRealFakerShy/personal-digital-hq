import { enumerateBikePlans, evaluateBikePlan, type BikeAllocation, type BikeScenario } from "./bike-balance";

export type BikeCosts = { move: number; rental: number; returning: number };
export const defaultBikeCosts: BikeCosts = { move: 1, rental: 4, returning: 4 };
export const bikeCostFields = ["move", "rental", "returning"] as const;
export type CostedBikePlan = ReturnType<typeof enumerateBikePlans>[number] & { id: string; serviceCost: number; moveCost: number; totalCost: number };
const near = (a: number, b: number) => Math.abs(a - b) < 1e-8;
const order = (a: CostedBikePlan, b: CostedBikePlan) => a.moves - b.moves || a.gap - b.gap || a.allocation[0] - b.allocation[0] || a.allocation[1] - b.allocation[1];

export function validBikeCosts(costs: BikeCosts) {
  return bikeCostFields.every(key => Number.isInteger(costs[key]) && costs[key] >= 0 && costs[key] <= 100);
}
export function costBikePlan(allocation: BikeAllocation, moves: number, scenario: BikeScenario, costs: BikeCosts) {
  const result = evaluateBikePlan(allocation, scenario);
  const serviceCost = result.rentalGap * costs.rental + result.returnGap * costs.returning;
  return { serviceCost, moveCost: moves * costs.move, totalCost: serviceCost + moves * costs.move };
}
export function bikeObjective(scenario: BikeScenario, costs: BikeCosts) {
  if (!validBikeCosts(costs)) throw new RangeError("Costs must be whole units from 0 to 100.");
  const plans: CostedBikePlan[] = enumerateBikePlans(scenario).map(plan => ({ ...plan, id: plan.allocation.join("-"), ...costBikePlan(plan.allocation, plan.moves, scenario, costs) }));
  const minimum = Math.min(...plans.map(plan => plan.totalCost));
  const optimal = plans.filter(plan => near(plan.totalCost, minimum)).sort(order);
  // Dominance uses relocation count and weighted service penalty, not the selected relocation price.
  const frontier = plans.filter(plan => !plans.some(other => other.moves <= plan.moves && other.serviceCost <= plan.serviceCost && (other.moves < plan.moves || other.serviceCost < plan.serviceCost))).sort(order);
  const points: { moves: number; serviceCost: number; plans: CostedBikePlan[] }[] = [];
  for (const plan of frontier) {
    const point = points.find(item => item.moves === plan.moves && item.serviceCost === plan.serviceCost);
    if (point) point.plans.push(plan); else points.push({ moves: plan.moves, serviceCost: plan.serviceCost, plans: [plan] });
  }
  return { plans, optimal, minimum, points };
}

// Exact lower-envelope breakpoints of integer-intercept cost lines on the bounded 0–20 price range.
// Midpoints select the winning line on open intervals. Boundary ties are evaluated separately.
export function bikeSensitivity(plans: CostedBikePlan[]) {
  if (!plans.length) return { intervals: [], boundaries: [] };
  const lines = [...new Set(plans.map(plan => plan.moves))].map(moves => {
    const same = plans.filter(plan => plan.moves === moves);
    return { moves, serviceCost: Math.min(...same.map(plan => plan.serviceCost)) };
  });
  const cuts = [0, 20];
  for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) {
    const cross = (lines[j].serviceCost - lines[i].serviceCost) / (lines[i].moves - lines[j].moves);
    if (cross > 0 && cross < 20 && !cuts.some(value => near(value, cross))) cuts.push(cross);
  }
  cuts.sort((a, b) => a - b);
  function winners(price: number) {
    const min = Math.min(...plans.map(plan => plan.moves * price + plan.serviceCost));
    return plans.filter(plan => near(plan.moves * price + plan.serviceCost, min)).sort(order);
  }
  const intervals: { from: number; to: number; plan: CostedBikePlan; ties: number }[] = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const optimal = winners((cuts[i] + cuts[i + 1]) / 2), previous = intervals.at(-1);
    if (previous?.plan.id === optimal[0].id) previous.to = cuts[i + 1];
    else intervals.push({ from: cuts[i], to: cuts[i + 1], plan: optimal[0], ties: optimal.length });
  }
  const edges = [0, ...intervals.map(interval => interval.to)];
  return { intervals, boundaries: edges.map(price => ({ price, plans: winners(price) })) };
}

export function bikeBoundaryLabel(value: number) {
  for (let denominator = 1; denominator <= 12; denominator++) if (near(value * denominator, Math.round(value * denominator))) {
    const numerator = Math.round(value * denominator);
    return denominator === 1 ? String(numerator) : `${numerator}/${denominator}`;
  }
  return value.toFixed(3);
}

export function bikeObjectiveCsv(scenario: BikeScenario, costs: BikeCosts) {
  const result = bikeObjective(scenario, costs), optimal = new Set(result.optimal.map(plan => plan.id));
  const rows = [
    ["scenario", "A", "B", "C", "minimum_moves", "unmet_rentals", "unmet_returns", "move_unit_cost", "rental_unit_penalty", "return_unit_penalty", "move_cost", "service_penalty", "total_cost", "optimal"],
    ...result.plans.map(plan => [scenario.id, ...plan.allocation, plan.moves, plan.rentalGap, plan.returnGap, costs.move, costs.rental, costs.returning, plan.moveCost, plan.serviceCost, plan.totalCost, optimal.has(plan.id)]),
  ];
  return rows.map(row => row.join(",")).join("\r\n") + "\r\n";
}
