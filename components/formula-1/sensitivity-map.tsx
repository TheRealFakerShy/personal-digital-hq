"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { sensitivityPaces, sensitivityPits, strategyBreakEven, strategySensitivity, type StrategyInputs } from "@/lib/strategy-model";
import type { Locale } from "@/lib/site";

export function SensitivityMap({ inputs, onChoose, locale, ready }: { inputs: StrategyInputs; onChoose: (inputs: StrategyInputs) => void; locale: Locale; ready: boolean }) {
  const zh = locale === "zh";
  const cells = strategySensitivity(inputs);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [focus, setFocus] = useState<number | null>(null);
  const nearest = cells.reduce((best, cell, i) => Math.abs(cell.pit - inputs.pit) + Math.abs(cell.pace - inputs.pace) < Math.abs(cells[best].pit - inputs.pit) + Math.abs(cells[best].pace - inputs.pace) ? i : best, 0);
  const label = (pit: number, pace: number, gap: number) => zh ? `进站损失 ${pit} 秒，首圈优势 ${pace.toFixed(1)} 秒；终点${gap >= 0 ? "落后" : "时间领先"} ${Math.abs(gap).toFixed(1)} 秒` : `Pit loss ${pit} s, initial advantage ${pace.toFixed(1)} s; final projection ${Math.abs(gap).toFixed(1)} s ${gap >= 0 ? "behind" : "ahead"}`;
  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const row = Math.floor(index / 7), col = index % 7;
    const next = event.key === "ArrowRight" ? row * 7 + Math.min(6, col + 1) : event.key === "ArrowLeft" ? row * 7 + Math.max(0, col - 1) : event.key === "ArrowDown" ? Math.min(5, row + 1) * 7 + col : event.key === "ArrowUp" ? Math.max(0, row - 1) * 7 + col : event.key === "Home" ? row * 7 : event.key === "End" ? row * 7 + 6 : null;
    if (next !== null) { event.preventDefault(); setFocus(next); buttons.current[next]?.focus(); }
  }
  return <section className="sensitivity-map" aria-labelledby="sensitivity-title"><header><div><p className="eyebrow">{zh ? "敏感度地图 / 假设实验" : "Sensitivity map / A field of possibilities"}</p><h3 tabIndex={-1} data-reading-section="" id="sensitivity-title">{zh ? "决定，在什么地方改变？" : "Where does the decision change?"}</h3><p>{zh ? "横向改变首圈优势，纵向改变进站损失。差距、趋势、交通与剩余圈数沿用当前方案；每格显示终点时间差。" : "Across: first-lap pace advantage. Down: pit loss. Gap, trend, traffic and remaining laps follow the current scenario. Each cell shows the final projected gap."}</p></div><div className="sensitivity-threshold"><span>{zh ? "当前进站损失下的收支平衡首圈优势" : "Break-even first-lap advantage at the current pit loss"}</span><output>{strategyBreakEven(inputs).toFixed(2)} {zh ? "秒" : "s"}</output></div></header>
    <div className="sensitivity-key"><span>{zh ? "+ 仍需收回的时间" : "+ Time still to recover"}</span><span>{zh ? "− 超出追及时点的时间收益" : "− Time recovered beyond the catch threshold"}</span></div>
    <div className="sensitivity-scroll" role="region" tabIndex={0} aria-label={zh ? "可横向滚动的策略敏感度表" : "Horizontally scrollable strategy sensitivity table"}><table><caption>{zh ? "进站损失 ↓ / 首圈优势 →（秒）" : "Pit loss ↓ / first-lap advantage → (seconds)"}</caption><thead><tr><th scope="col">{zh ? "秒" : "s"}</th>{sensitivityPaces.map(pace => <th scope="col" key={pace}>{pace.toFixed(1)}</th>)}</tr></thead><tbody>{sensitivityPits.map((pit, row) => <tr key={pit}><th scope="row">{pit}</th>{sensitivityPaces.map((pace, col) => { const index = row * 7 + col; const cell = cells[index]; return <td key={pace}><button type="button" ref={element => { buttons.current[index] = element; }} disabled={!ready} tabIndex={(focus ?? nearest) === index ? 0 : -1} onFocus={() => setFocus(index)} onKeyDown={event => move(event, index)} onClick={() => onChoose({ ...inputs, pit, pace })} aria-label={label(pit, pace, cell.gap)} aria-pressed={inputs.pit === pit && inputs.pace === pace} data-gap={cell.gap >= 0 ? "behind" : "ahead"} title={label(pit, pace, cell.gap)}>{cell.gap > 0 ? "+" : cell.gap < 0 ? "−" : ""}{Math.abs(cell.gap).toFixed(1)}</button></td>; })}</tr>)}</tbody></table></div>
    <p className="sensitivity-help">{zh ? "选择一格，将参数应用到方案 B（未固定对照时为当前方案）。方向键检查，Enter 应用。这里投影时间差，不预测超车或胜率。" : "Choose a cell to apply its inputs to B, or the current scenario if no comparison is pinned. Arrow keys inspect; Enter applies. This projects relative time, not an overtake or win probability."}</p>
  </section>;
}
