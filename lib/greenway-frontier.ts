export const frontierOptions = [
  { id: "A", cost: 60, performance: 4 },
  { id: "B", cost: 72, performance: 5 },
  { id: "C", cost: 78, performance: 4 },
] as const;

export function shortlistFrontier(budget: number, minimum: number) {
  const feasible = frontierOptions.filter(option => option.cost <= budget && option.performance >= minimum);
  const frontier = feasible.filter(option => !feasible.some(other =>
    other.cost <= option.cost && other.performance >= option.performance &&
    (other.cost < option.cost || other.performance > option.performance)
  ));
  return { feasible, frontier };
}
