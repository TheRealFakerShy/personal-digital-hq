import { test, expect } from './fixtures';
import { bikeScenarios, type BikeScenario } from '../../lib/bike-balance';
import { bikeBoundaryLabel, bikeObjective, bikeObjectiveCsv, bikeSensitivity, costBikePlan, defaultBikeCosts, validBikeCosts, type BikeCosts } from '../../lib/bike-objective';

// A separate count-based oracle: unmet requests come from stock/dock shortages, without calling the production evaluator.
function oracle(scenario: BikeScenario, costs: BikeCosts) {
  const answers: { id: string; moves: number; rental: number; returning: number; cost: number }[] = [];
  for (let a = 0; a <= 8; a++) for (let b = 0; b <= 8; b++) for (let c = 0; c <= 8; c++) {
    if (a + b + c !== 12) continue;
    const stock = [a, b, c]; let rental = 0, returning = 0, changed = 0;
    for (let i = 0; i < 3; i++) {
      rental += Math.max(0, scenario.rentals[i] - stock[i]);
      const remaining = Math.max(0, stock[i] - scenario.rentals[i]);
      returning += Math.max(0, scenario.returns[i] - (8 - remaining));
      changed += Math.abs(stock[i] - scenario.initial[i]);
    }
    const moves = changed / 2;
    answers.push({ id: stock.join('-'), moves, rental, returning, cost: moves * costs.move + rental * costs.rental + returning * costs.returning });
  }
  return answers;
}

test('@logic bike objective agrees with a separate inventory oracle, including zeros and tied optima', () => {
  for (const scenario of bikeScenarios) for (const move of [0, 1, 4, 8, 12, 100]) for (const rental of [0, 1, 4, 100]) for (const returning of [0, 2, 4, 100]) {
    const costs = { move, rental, returning }, expected = oracle(scenario, costs), min = Math.min(...expected.map(row => row.cost)), result = bikeObjective(scenario, costs);
    expect(result.plans).toHaveLength(61); expect(result.minimum).toBe(min);
    expect(result.optimal.map(plan => plan.id).sort()).toEqual(expected.filter(row => row.cost === min).map(row => row.id).sort());
    expect(result.plans.every(plan => plan.totalCost === expected.find(row => row.id === plan.id)!.cost)).toBe(true);
  }
  expect(bikeObjective(bikeScenarios[0], defaultBikeCosts).minimum).toBe(5);
  expect(bikeObjective(bikeScenarios[0], { move: 12, rental: 4, returning: 4 }).optimal[0].allocation).toEqual([7, 1, 4]);
  expect(bikeObjective(bikeScenarios[2], defaultBikeCosts).optimal[0]).toMatchObject({ moves: 0, rentalGap: 0, returnGap: 6, totalCost: 24 });
  expect(bikeObjective(bikeScenarios[0], { move: 0, rental: 0, returning: 0 }).optimal).toHaveLength(61);
  expect(costBikePlan([7, 1, 4], 2, bikeScenarios[0], defaultBikeCosts).totalCost).toBe(30); // two backtracking moves still cost two
  for (const bad of [-1, 1.5, 101, Infinity, NaN]) { const costs = { ...defaultBikeCosts, move: bad }; expect(validBikeCosts(costs)).toBe(false); expect(() => bikeObjective(bikeScenarios[0], costs)).toThrow(); }
});

test('@logic frontier keeps exactly the undominated cost/count points, including coincident allocations', () => {
  for (const scenario of bikeScenarios) for (const rental of [0, 1, 4, 11]) for (const returning of [0, 3, 4, 9]) {
    const costs = { move: 2, rental, returning }, result = bikeObjective(scenario, costs), expected = oracle(scenario, costs);
    const survivors = expected.filter(row => !expected.some(other => other.moves <= row.moves && other.rental * rental + other.returning * returning <= row.rental * rental + row.returning * returning && (other.moves < row.moves || other.rental * rental + other.returning * returning < row.rental * rental + row.returning * returning)));
    expect(result.points.flatMap(point => point.plans.map(plan => plan.id)).sort()).toEqual(survivors.map(row => row.id).sort());
    expect(new Set(result.points.map(point => `${point.moves},${point.serviceCost}`)).size).toBe(result.points.length);
    expect(result.points.every((point, i) => !i || point.moves > result.points[i - 1].moves && point.serviceCost < result.points[i - 1].serviceCost)).toBe(true);
  }
});

test('@logic exact sensitivity partitions the whole domain and preserves ties at each boundary', () => {
  for (const scenario of bikeScenarios) for (const rental of [0, 1, 4, 11]) for (const returning of [0, 2, 4, 9]) {
    const result = bikeObjective(scenario, { move: 1, rental, returning }), sensitivity = bikeSensitivity(result.plans), expected = oracle(scenario, { move: 0, rental, returning });
    expect(sensitivity.intervals[0].from).toBe(0); expect(sensitivity.intervals.at(-1)!.to).toBe(20);
    for (const [i, interval] of sensitivity.intervals.entries()) {
      expect(interval.from).toBeLessThan(interval.to); if (i) expect(interval.from).toBe(sensitivity.intervals[i - 1].to);
      for (const fraction of [.001, .25, .5, .75, .999]) {
        const price = interval.from + (interval.to - interval.from) * fraction;
        const scores = expected.map(row => row.moves * price + row.rental * rental + row.returning * returning);
        expect(interval.plan.moves * price + interval.plan.serviceCost).toBeCloseTo(Math.min(...scores), 7);
      }
    }
    for (const boundary of sensitivity.boundaries) {
      const scores = expected.map(row => row.moves * boundary.price + row.rental * rental + row.returning * returning), min = Math.min(...scores);
      expect(boundary.plans.map(plan => plan.id).sort()).toEqual(expected.filter((_, i) => Math.abs(scores[i] - min) < 1e-8).map(row => row.id).sort());
      const text = bikeBoundaryLabel(boundary.price), [n, d = '1'] = text.split('/'); expect(+n / +d).toBeCloseTo(boundary.price, 8);
    }
  }
  const morning = bikeSensitivity(bikeObjective(bikeScenarios[0], defaultBikeCosts).plans);
  expect(morning.intervals.map(row => [row.from, row.to, row.plan.moves])).toEqual([[0, 4, 5], [4, 8, 2], [8, 20, 0]]);
  expect(bikeBoundaryLabel(4 / 3)).toBe('4/3'); expect(bikeSensitivity([])).toEqual({ intervals: [], boundaries: [] });
});

test('@logic CSV contains every allocation, applied prices, cost components and every optimal flag', () => {
  for (const scenario of bikeScenarios) {
    const lines = bikeObjectiveCsv(scenario, defaultBikeCosts).trim().split('\r\n'), records = lines.slice(1).map(line => line.split(','));
    expect(lines).toHaveLength(62); expect(records.every(row => row.length === 14)).toBe(true);
    expect(new Set(records.map(row => row.slice(1, 4).join('-'))).size).toBe(61);
    expect(records.every(row => row[0] === scenario.id && row[7] === '1' && row[8] === '4' && row[9] === '4' && +row[10] + +row[11] === +row[12])).toBe(true);
    expect(records.filter(row => row[13] === 'true').length).toBe(bikeObjective(scenario, defaultBikeCosts).optimal.length);
  }
});

for (const prefix of ['', '/zh']) test(`Cost editing, error retention, load-back and CSV ${prefix || 'en'}`, async ({ page }) => {
  await page.goto(`${prefix}/work/urban-systems#bike-objective-title`); const desk = page.locator('.bike-objective'), minimum = desk.locator('[data-recommended] h4 strong');
  await expect(minimum).toHaveText('5'); await desk.getByLabel(prefix ? '每调 1 辆的成本' : 'Cost per bike moved', { exact: true }).fill('-1');
  await expect(desk.locator('button[type=submit]')).toBeDisabled(); await expect(minimum).toHaveText('5');
  await desk.getByRole('button', { name: prefix ? '调车较贵：12 / 4 / 4' : 'Costly moves: 12 / 4 / 4', exact: true }).click(); await expect(minimum).toHaveText('28');
  await desk.getByRole('button', { name: prefix ? '服务优先：1 / 4 / 4' : 'Service first: 1 / 4 / 4', exact: true }).click();
  await desk.getByRole('button', { name: prefix ? '把这份最优分配载入站点' : 'Load this optimal allocation', exact: false }).click();
  await expect(page.locator('.bike-station header>strong')).toHaveText(['2/ 8', '6/ 8', '4/ 8']);
  await expect(desk.locator('.bike-objective-cards article').last().locator('h4 strong')).toHaveText('5');
  await desk.locator('details').last().locator('summary').click(); await expect(desk.locator('.bike-all-plans tbody tr')).toHaveCount(61);
  const downloaded = page.waitForEvent('download'); await desk.getByRole('button', { name: /CSV/ }).click(); expect((await downloaded).suggestedFilename()).toBe('bike-objective-morning.csv');
});
