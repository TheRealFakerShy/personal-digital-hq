import type { Locale } from './site';
export const weavePath = '/explore/network-weave';
export const weaveTitle = { en: 'Network Weave', zh: '网络织图台' };
export const weaveDescription = { en: 'Close a link, add capacity and trace what gets through. Explore routes, flow and bottlenecks in six original networks.', zh: '关闭一条链路，扩充一段容量，看看还有多少流量能通过。在六组原创网络里追踪路线与瓶颈。' };
type Copy = Record<Locale, string>;
export type WeaveLink = {
    from: number;
    to: number;
    capacity: number;
    delay: number;
};
export type WeaveCase = {
    id: string;
    title: Copy;
    brief: Copy;
    question: Copy;
    nodes: Copy[];
    links: WeaveLink[];
};
const copy = (en: string, zh: string): Copy => ({ en, zh });
const link = (from: number, to: number, capacity: number, delay: number): WeaveLink => ({ from, to, capacity, delay });
const nodes = [copy('Source', '起点'), copy('North relay', '北侧中继'), copy('South relay', '南侧中继'), copy('Upper gate', '上闸口'), copy('Lower gate', '下闸口'), copy('Destination', '终点')];
export const weaveCases: WeaveCase[] = [
    { id: 'island', title: copy('Two ways off the island', '离岛的两条路'), brief: copy('Two relays reach two gates. A short cross-link lets spare capacity change sides.', '两处中继连接两道闸口。一条短接线让多余容量有机会转到另一侧。'), question: copy('Does doubling the cross-link increase the total flow?', '把横向接线扩成两倍，整体流量会增加吗？'), nodes, links: [link(0, 1, 8, 2), link(0, 2, 6, 3), link(1, 3, 5, 2), link(1, 4, 3, 4), link(2, 4, 7, 2), link(3, 5, 6, 2), link(4, 5, 6, 3), link(2, 1, 2, 1)] },
    { id: 'pit', title: copy('From sensor to pit wall', '从传感器到维修墙'), brief: copy('Two paths bring a simulated sensor stream to the engineers. A quick radio route carries less than the slower relay.', '两条路径把模拟传感器数据送到工程师面前。快的电台通路，容量比慢的中继通路小。'), question: copy('Can the fastest route survive losing its first link?', '最快路径的第一段断开后，还能怎样到达？'), nodes, links: [link(0, 1, 3, 1), link(0, 2, 9, 3), link(1, 3, 3, 1), link(2, 3, 5, 2), link(2, 4, 4, 2), link(3, 5, 7, 1), link(4, 5, 5, 2), link(1, 4, 2, 3)] },
    { id: 'metro', title: copy('An interchange at closing time', '临近关站的换乘'), brief: copy('The two corridors share a final exit. Extra space upstream may simply move the queue.', '两条通道共用最后一处出口。前段加宽以后，队伍可能只是换了位置。'), question: copy('Which single upgrade actually widens the exit?', '升级哪一段，才能真正扩大出口流量？'), nodes, links: [link(0, 1, 10, 2), link(0, 2, 8, 2), link(1, 3, 8, 3), link(2, 4, 8, 3), link(3, 4, 5, 1), link(3, 5, 2, 4), link(4, 5, 5, 2), link(2, 3, 3, 2)] },
    { id: 'studio', title: copy('The overnight render', '通宵渲染'), brief: copy('A small preview travels quickly. The bulk transfer has more capacity through a second gate.', '小预览图可以走近路。整批素材经由第二道闸口，能够传得更多。'), question: copy('Can you improve flow without changing the shortest delay?', '怎样提高吞吐量，同时保留当前最快路径？'), nodes, links: [link(0, 1, 4, 1), link(0, 2, 12, 4), link(1, 3, 4, 1), link(2, 4, 12, 3), link(1, 4, 2, 5), link(3, 5, 4, 1), link(4, 5, 9, 3), link(3, 4, 2, 1)] },
    { id: 'festival', title: copy('One stage, two entrances', '一个舞台，两处入口'), brief: copy('Two entrances feed a pair of lanes. Losing a gate changes which entrance can still be useful.', '两处入口汇入两条通道。关闭一道闸口后，另一处入口的作用也会改变。'), question: copy('After closing the upper exit, which links still carry flow?', '上侧出口关闭以后，哪些链路仍能输送流量？'), nodes, links: [link(0, 1, 7, 2), link(0, 2, 7, 2), link(1, 3, 6, 2), link(2, 4, 6, 2), link(1, 4, 3, 3), link(2, 3, 3, 3), link(3, 5, 7, 2), link(4, 5, 7, 2)] },
    { id: 'archive', title: copy('The distributed archive', '分布式档案'), brief: copy('Two relays exchange work before sending it through two gates. A resilient plan needs room after the detour.', '两处中继互相转送任务，再经两道闸口到达终点。绕路成功以后，下游还得有余量。'), question: copy('Find a two-link outage that isolates the destination.', '找到两条链路，让它们同时断开时终点无法接收。'), nodes, links: [link(0, 1, 8, 2), link(0, 2, 8, 3), link(1, 2, 4, 1), link(2, 1, 4, 1), link(1, 3, 7, 2), link(2, 4, 7, 2), link(3, 4, 3, 1), link(4, 3, 3, 1), link(3, 5, 8, 2), link(4, 5, 8, 3)] },
];
export type WeaveState = {
    scenario: number;
    closed: number[];
    upgraded: number[];
};
export const initialWeave: WeaveState = { scenario: 0, closed: [], upgraded: [] };
export function encodeWeave(state: WeaveState) { return ['1', state.scenario, state.closed.join('-') || 'x', state.upgraded.join('-') || 'x'].join('.'); }
export function decodeWeave(value: string | null): WeaveState | null {
    if (!value || value.length > 150)
        return null;
    const fields = value.split('.');
    if (fields.length !== 4 || fields[0] !== '1' || !/^[0-5]$/.test(fields[1]))
        return null;
    const scenario = Number(fields[1]), count = weaveCases[scenario].links.length;
    const lists = fields.slice(2).map(field => field === 'x' ? [] : /^\d(?:-\d)*$/.test(field) ? field.split('-').map(Number) : null);
    if (lists.some(items => items === null || new Set(items).size !== items.length || items.some(i => i >= count)))
        return null;
    return { scenario, closed: lists[0]!, upgraded: lists[1]! };
}
export function analyseWeave(puzzle: WeaveCase, state: WeaveState) {
    const count = puzzle.nodes.length, sink = count - 1;
    const edges = puzzle.links.map((edge, index) => ({ ...edge, capacity: state.closed.includes(index) ? 0 : edge.capacity * (state.upgraded.includes(index) ? 2 : 1) }));
    const residual = Array.from({ length: count }, () => Array<number>(count).fill(0));
    for (const edge of edges)
        residual[edge.from][edge.to] += edge.capacity;
    let maximum = 0;
    while (true) {
        const parent = Array<number>(count).fill(-1), queue = [0];
        parent[0] = 0;
        for (const node of queue)
            for (let next = 0; next < count; next++) {
                if (parent[next] === -1 && residual[node][next] > 0) {
                    parent[next] = node;
                    queue.push(next);
                }
            }
        if (parent[sink] === -1)
            break;
        let amount = Infinity;
        for (let v = sink; v !== 0; v = parent[v])
            amount = Math.min(amount, residual[parent[v]][v]);
        for (let v = sink; v !== 0; v = parent[v]) {
            residual[parent[v]][v] -= amount;
            residual[v][parent[v]] += amount;
        }
        maximum += amount;
    }
    const reachable = new Set([0]), queue = [0];
    for (const node of queue)
        for (let next = 0; next < count; next++) {
            if (residual[node][next] > 0 && !reachable.has(next)) {
                reachable.add(next);
                queue.push(next);
            }
        }
    const cut = edges.flatMap((edge, index) => edge.capacity > 0 && reachable.has(edge.from) && !reachable.has(edge.to) ? [index] : []);
    const flow = edges.map(edge => Math.max(0, edge.capacity - residual[edge.from][edge.to]));
    const distances = Array<number>(count).fill(Infinity), visited = new Set<number>(), previous = Array<number>(count).fill(-1);
    distances[0] = 0;
    for (let step = 0; step < count; step++) {
        let pick = -1;
        for (let i = 0; i < count; i++)
            if (!visited.has(i) && (pick < 0 || distances[i] < distances[pick]))
                pick = i;
        if (pick < 0 || distances[pick] === Infinity)
            break;
        visited.add(pick);
        edges.forEach((edge, index) => { if (edge.from === pick && edge.capacity > 0 && distances[pick] + edge.delay < distances[edge.to]) {
            distances[edge.to] = distances[pick] + edge.delay;
            previous[edge.to] = index;
        } });
    }
    const route: number[] = [];
    if (distances[sink] !== Infinity)
        for (let v = sink; v !== 0;) {
            const index = previous[v];
            route.unshift(index);
            v = edges[index].from;
        }
    return { maximum, cut, flow, route, delay: Number.isFinite(distances[sink]) ? distances[sink] : null, edges, reachable: [...reachable] };
}
