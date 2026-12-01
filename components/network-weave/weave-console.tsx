"use client";
import { useEffect, useRef, useState } from "react";
import { LanguageLink } from "@/components/language-preference";
import { saveBrowserFile } from "@/lib/browser-download";
import { analyseWeave, decodeWeave, encodeWeave, initialWeave, weaveCases, weavePath, type WeaveState } from "@/lib/network-weave";
import type { Locale } from "@/lib/site";
import styles from "./weave.module.css";
const points = [[48, 150], [200, 55], [200, 245], [390, 55], [390, 245], [550, 150]];
export function WeaveConsole({ locale }: {
    locale: Locale;
}) {
    const zh = locale === "zh", prefix = zh ? "/zh" : "";
    const [state, setState] = useState<WeaveState>(initialWeave);
    const [pinned, setPinned] = useState<WeaveState>(initialWeave);
    const [ready, setReady] = useState(false);
    const [moving, setMoving] = useState(false);
    const [message, setMessage] = useState("");
    const [share, setShare] = useState("");
    const canvas = useRef<HTMLCanvasElement>(null);
    const puzzle = weaveCases[state.scenario], result = analyseWeave(puzzle, state);
    const baseline = analyseWeave(weaveCases[pinned.scenario], pinned);
    const failures = puzzle.links.flatMap((edge, index) => {
        if (state.closed.includes(index))
            return [];
        const outcome = analyseWeave(puzzle, { ...state, closed: [...state.closed, index] });
        return [{ index, from: edge.from, to: edge.to, maximum: outcome.maximum, delay: outcome.delay }];
    }).sort((a, b) => a.maximum - b.maximum || a.index - b.index);
    const code = encodeWeave(state);
    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            const params = new URLSearchParams(location.search);
            let saved: WeaveState | null = null;
            try {
                saved = decodeWeave(localStorage.getItem("ronaldoli-network-weave-v1"));
            }
            catch { }
            const shared = decodeWeave(params.get("net"));
            const next = shared ?? saved ?? initialWeave;
            setState(next);
            setPinned({ scenario: next.scenario, closed: [], upgraded: [] });
            if (params.has("net") && !shared)
                setMessage(zh ? "链接配置无效，已恢复可用网络。" : "The link configuration was invalid. An available network has been restored.");
            setReady(true);
        });
        return () => cancelAnimationFrame(frame);
    }, [zh]);
    useEffect(() => {
        const element = canvas.current;
        const ctx = element?.getContext("2d");
        if (!element || !ctx)
            return;
        let frame = 0, active = true;
        const reduced = matchMedia("(prefers-reduced-motion: reduce)");
        const motionAllowed = () => moving && !reduced.matches && document.documentElement.dataset.motionChoice !== "reduced" && !document.hidden;
        const network = analyseWeave(weaveCases[state.scenario], state);
        function draw(time: number) {
            if (!ctx || !element || !active)
                return;
            ctx.clearRect(0, 0, 600, 300);
            network.edges.forEach((edge, index) => {
                const [x, y] = points[edge.from], [endX, endY] = points[edge.to];
                const reverse = network.edges.some(other => other.from === edge.to && other.to === edge.from);
                const offset = reverse ? 6 : 0;
                const dy = endY - y, dx = endX - x, length = Math.hypot(dx, dy);
                const aX = x - dy / length * offset, aY = y + dx / length * offset, bX = endX - dy / length * offset, bY = endY + dx / length * offset;
                ctx.strokeStyle = !edge.capacity ? "#56647b" : network.cut.includes(index) ? "#ffcb87" : network.route.includes(index) ? "#c0e9ff" : "#6b86a8";
                ctx.lineWidth = !edge.capacity ? 1 : 2 + network.flow[index] / 4;
                ctx.setLineDash(edge.capacity ? [] : [5, 5]);
                ctx.beginPath();
                ctx.moveTo(aX, aY);
                ctx.lineTo(bX, bY);
                ctx.stroke();
                ctx.setLineDash([]);
                const arrowX = aX + (bX - aX) * .66, arrowY = aY + (bY - aY) * .66, angle = Math.atan2(bY - aY, bX - aX);
                ctx.beginPath();
                ctx.moveTo(arrowX, arrowY);
                ctx.lineTo(arrowX - 8 * Math.cos(angle - .5), arrowY - 8 * Math.sin(angle - .5));
                ctx.moveTo(arrowX, arrowY);
                ctx.lineTo(arrowX - 8 * Math.cos(angle + .5), arrowY - 8 * Math.sin(angle + .5));
                ctx.stroke();
                if (network.flow[index] > 0) {
                    const phase = motionAllowed() ? ((time / 1800 + index * .13) % 1) : .45;
                    ctx.fillStyle = "#d9f3ff";
                    ctx.beginPath();
                    ctx.arc(aX + (bX - aX) * phase, aY + (bY - aY) * phase, 3.5, 0, Math.PI * 2);
                    ctx.fill();
                }
            });
            points.forEach(([x, y], index) => {
                ctx.fillStyle = "#132439";
                ctx.strokeStyle = index === 0 || index === 5 ? "#d2efac" : "#a9bfd8";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(x, y, 22, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = "#eaf2ff";
                ctx.font = "600 15px system-ui";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(String(index + 1), x, y);
            });
            if (motionAllowed())
                frame = requestAnimationFrame(draw);
        }
        function refresh() { cancelAnimationFrame(frame); draw(performance.now()); }
        draw(0);
        reduced.addEventListener("change", refresh);
        document.addEventListener("visibilitychange", refresh);
        const observer = new MutationObserver(refresh);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion-choice"] });
        return () => { active = false; cancelAnimationFrame(frame); reduced.removeEventListener("change", refresh); document.removeEventListener("visibilitychange", refresh); observer.disconnect(); };
    }, [state, moving]);
    function update(next: WeaveState) {
        setState(next);
        setMessage("");
        setShare("");
        try {
            localStorage.setItem("ronaldoli-network-weave-v1", encodeWeave(next));
        }
        catch {
            setMessage(zh ? "此浏览器无法保存，当前配置仍可分享或导出。" : "This browser cannot save. Share or export the current configuration to keep it.");
        }
        if (new URLSearchParams(location.search).has("net"))
            history.replaceState(history.state, "", location.pathname + location.hash);
    }
    function toggle(index: number, key: "closed" | "upgraded") {
        update({ ...state, [key]: state[key].includes(index) ? state[key].filter(i => i !== index) : [...state[key], index].sort((a, b) => a - b) });
    }
    async function shareNetwork() {
        const href = new URL(prefix + weavePath + "?net=" + code + "#weave-console", location.origin).href;
        setShare(href);
        try {
            await navigator.clipboard.writeText(href);
        }
        catch { }
    }
    const route = result.route.length ? [0, ...result.route.map(i => puzzle.links[i].to)].map(i => puzzle.nodes[i][locale]).join(" → ") : (zh ? "当前无法到达" : "No route available");
    return <section id="weave-console" className={styles.console} aria-labelledby="weave-console-title">
    <div className={styles.toolbar}><h2 id="weave-console-title">{zh ? "动手织一张网" : "Weave a route"}</h2><label>{zh ? "情境" : "Scenario"}<select disabled={!ready} value={state.scenario} onChange={e => {
            const next = { scenario: Number(e.target.value), closed: [], upgraded: [] };
            update(next);
            setPinned(next);
        }}>{weaveCases.map((item, index) => <option value={index} key={item.id}>{item.title[locale]}</option>)}</select></label></div>
    <p>{puzzle.brief[locale]}</p><p className={styles.question}>{puzzle.question[locale]}</p>
    <div className={styles.metrics} aria-live="polite">
      <div><span>{zh ? "最大吞吐量" : "Maximum throughput"}</span><strong>{result.maximum}</strong></div>
      <div><span>{zh ? "最快路径延迟" : "Shortest route delay"}</span><strong>{result.delay ?? "—"}</strong></div>
      <div><span>{zh ? "相对 A 的吞吐量" : "Throughput against A"}</span><strong>{result.maximum - baseline.maximum > 0 ? "+" : ""}{result.maximum - baseline.maximum}</strong></div>
      <div><span>{zh ? "A 的吞吐量 / 延迟" : "A throughput / delay"}</span><strong>{baseline.maximum} / {baseline.delay ?? "—"}</strong></div>
    </div>
    <div className={styles.workspace}>
      <div className={styles.plot}><canvas ref={canvas} width={600} height={300} aria-label={zh ? "有向网络图，编号对应下方节点，链路数据见右侧表格" : "Directed network, with numbered nodes listed below and links detailed in the table"} role="img"/><p>{zh ? "亮蓝为最快路线，金色为一个最小割中的链路。" : "Pale blue marks the fastest route. Gold marks links in one minimum cut."}</p><ol className={styles.nodeKey}>{puzzle.nodes.map((node, i) => <li key={i}>{node[locale]}</li>)}</ol><p><strong>{zh ? "最快路线" : "Fastest route"}</strong><br />{route}</p>
      <button type="button" disabled={!ready} onClick={() => setMoving(!moving)} aria-pressed={moving}>{moving ? (zh ? "暂停流向" : "Pause flow") : (zh ? "播放流向" : "Animate flow")}</button></div>
      <div className={styles.tableScroll} tabIndex={0} role="region" aria-label={zh ? "链路编辑表，可横向滚动" : "Link editor, horizontally scrollable"}><table>
        <caption>{zh ? "有向链路 · 容量与延迟采用统一模拟单位" : "Directed links · capacity and delay use consistent model units"}</caption>
        <thead><tr>{(zh ? ["链路", "流量 / 容量", "延迟", "关闭", "容量 ×2"] : ["Link", "Flow / capacity", "Delay", "Close", "Capacity ×2"]).map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
        <tbody>{result.edges.map((edge, index) => <tr key={index} data-cut={result.cut.includes(index)}>
          <th scope="row">{edge.from + 1} → {edge.to + 1}</th><td>{result.flow[index]} / {edge.capacity}</td><td>{edge.delay}</td>
          <td><input type="checkbox" disabled={!ready} aria-label={(zh ? "关闭链路 " : "Close link ") + (index + 1)} checked={state.closed.includes(index)} onChange={() => toggle(index, "closed")}/></td>
          <td><input type="checkbox" disabled={!ready} aria-label={(zh ? "升级链路 " : "Upgrade link ") + (index + 1)} checked={state.upgraded.includes(index)} onChange={() => toggle(index, "upgraded")}/></td>
        </tr>)}</tbody>
      </table></div>
    </div>
    <div className={styles.actions}>
      <button type="button" disabled={!ready} onClick={() => { setPinned({ ...state, closed: [...state.closed], upgraded: [...state.upgraded] }); setMessage(zh ? "已把当前配置设为 A。" : "Current configuration pinned as A."); }}>{zh ? "把当前配置设为 A" : "Pin current as A"}</button>
      <button type="button" disabled={!ready} onClick={() => update(pinned)}>{zh ? "恢复 A" : "Restore A"}</button>
      <button type="button" disabled={!ready} onClick={() => update({ scenario: state.scenario, closed: [], upgraded: [] })}>{zh ? "重置本关" : "Reset scenario"}</button>
      <button type="button" disabled={!ready} onClick={() => void shareNetwork()}>{zh ? "分享当前网络" : "Share network"}</button>
      <button type="button" disabled={!ready} onClick={() => saveBrowserFile(JSON.stringify({ version: 1, state, comparison: pinned, result }, null, 2), "network-weave.json", "application/json")}>{zh ? "导出 JSON" : "Export JSON"}</button>
      <button type="button" disabled={!ready} onClick={() => saveBrowserFile(["from,to,flow,capacity,delay,minimum_cut", ...result.edges.map((edge, i) => [edge.from + 1, edge.to + 1, result.flow[i], edge.capacity, edge.delay, result.cut.includes(i)].join(","))].join("\r\n"), "network-weave.csv", "text/csv;charset=utf-8")}>{zh ? "导出 CSV" : "Export CSV"}</button>
      <LanguageLink href={(zh ? "" : "/zh") + weavePath + "?net=" + code + "#weave-console"} zh={zh}>{zh ? "Continue in English" : "用中文继续"}</LanguageLink>
    </div>
    <p role="status">{message}</p>
    {share && <label className={styles.share}>{zh ? "网络链接" : "Network link"}<input readOnly value={share} onFocus={e => e.currentTarget.select()}/></label>}
    <details className={styles.explanation}><summary>{zh ? "逐条断链，找出影响最大的故障" : "Scan single-link failures"}</summary>
      <p>{zh ? "每一行都从当前网络出发，只额外关闭所选的一条链路。按剩余吞吐量从小到大排列。" : "Each row starts from the current network and closes one additional link. Results are sorted by remaining throughput."}</p>
      <div className={styles.tableScroll} tabIndex={0} role="region" aria-label={zh ? "单链路故障扫描" : "Single-link failure scan"}><table>
        <thead><tr>{(zh ? ["关闭链路", "剩余吞吐量", "最快延迟", "试一次"] : ["Close link", "Remaining flow", "Shortest delay", "Try it"]).map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
        <tbody>{failures.map(item => <tr key={item.index}><th scope="row">{item.from + 1} → {item.to + 1}</th><td>{item.maximum}</td><td>{item.delay ?? "—"}</td><td><button disabled={!ready} type="button" onClick={() => toggle(item.index, "closed")}>{zh ? "应用" : "Apply"} {item.index + 1}</button></td></tr>)}</tbody>
      </table></div>
      {!failures.length && <p>{zh ? "所有链路均已关闭，可以重置本关。" : "All links are closed. Reset the scenario to continue."}</p>}
    </details>
    <details className={styles.explanation}><summary>{zh ? "为什么继续升级也可能无效？" : "Why can an upgrade leave the result unchanged?"}</summary>
    <p>{zh ? "把起点和终点分开，必须切断至少一组链路。容量总和最小的那一组称为最小割，它的容量就是这张网的最大吞吐量。金色链路展示其中一组最小割，其他最小割也可能同时存在。" : "Separating the source from the destination requires cutting a set of links. A set with the smallest total capacity is a minimum cut. Its capacity equals the maximum throughput. Gold links show one such cut. Several minimum cuts may coexist."}</p>
    <p>{zh ? `当前这组割的容量为 ${result.maximum}。升级一条链路后，如果另一组割仍然卡住同样的容量，总吞吐量就不会提高。最快路线只比较可用链路的延迟之和，流量在各条路径之间怎样分配是另一个计算。` : `This cut has capacity ${result.maximum}. After an upgrade, another cut may still limit throughput to the same value. The fastest route minimises the sum of link delays. Flow allocation across routes is calculated separately.`}</p>
    <p>{zh ? "模型采用有向链路和稳定流量，节点自身不限制容量。路线延迟不包含排队等待。流向动画展示一种可行分配。" : "The model uses directed links and steady flow. Nodes have no separate capacity limit. Route delay excludes queueing. The animation displays one feasible flow allocation."}</p>
    </details>
  </section>;
}
