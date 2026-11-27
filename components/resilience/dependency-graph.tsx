"use client";

import { useEffect, useRef } from "react";
import { studies, type NodeState } from "@/lib/resilience";
import type { Locale } from "@/lib/site";
import styles from "./resilience.module.css";

type Study = (typeof studies)[number];

export const statusLabels: Record<NodeState, Record<Locale, string>> = {
  up: { en: "Available", zh: "可用" },
  direct: { en: "Direct fault", zh: "故障点" },
  blocked: { en: "Blocked upstream", zh: "上游中断" },
  standby: { en: "Inactive backup", zh: "备用未启用" },
};

export function DependencyGraph({ study, states, selected, select, interactive, locale }: {
  study: Study; states: Record<string, NodeState>; selected: string; select: (id: string) => void; interactive: boolean; locale: Locale;
}) {
  const graph = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const headings = locale === "zh" ? ["主系统", "备用方案", "中间环节", "服务结果"] : ["Primary inputs", "Backup routes", "Dependencies", "Outcomes"];

  useEffect(() => {
    const area = graph.current;
    const surface = canvas.current;
    const context = surface?.getContext("2d");
    if (!area || !surface || !context) return;
    const elements = Array.from(area.querySelectorAll<HTMLButtonElement>("button[data-node]"));
    let animation = 0;

    function draw() {
      if (!area || !surface || !context) return;
      const bounds = area.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      surface.width = Math.round(bounds.width * scale);
      surface.height = Math.round(bounds.height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      const nodes = new Map(elements.map(element => [element.dataset.node, element.getBoundingClientRect()]));
      const horizontal = getComputedStyle(area).getPropertyValue("--graph-direction").trim() === "horizontal";

      for (const target of study.rows.flat()) {
        for (const id of target.needs.flat()) {
          const a = nodes.get(id);
          const b = nodes.get(target.id);
          if (!a || !b) continue;
          const x1 = (horizontal ? a.right : a.left + a.width / 2) - bounds.left;
          const x2 = (horizontal ? b.left : b.left + b.width / 2) - bounds.left;
          const y1 = (horizontal ? a.top + a.height / 2 : a.bottom) - bounds.top;
          const y2 = (horizontal ? b.top + b.height / 2 : b.top) - bounds.top;
          const mx = horizontal ? (x1 + x2) / 2 : x1;
          const my = horizontal ? y1 : (y1 + y2) / 2;
          const highlighted = target.id === selected || id === selected;
          const available = states[id] === "up";
          context.beginPath();
          context.strokeStyle = available ? "#69e7c6" : states[id] === "standby" ? "#a59cce" : "#fca5a5";
          context.lineWidth = highlighted ? 2.4 : 1.15;
          context.globalAlpha = highlighted ? 0.92 : 0.3;
          context.setLineDash(available ? [] : [4, 4]);
          context.moveTo(x1, y1);
          context.bezierCurveTo(mx, my, horizontal ? mx : x2, horizontal ? y2 : my, x2, y2);
          context.stroke();
        }
      }
    }

    function schedule() {
      cancelAnimationFrame(animation);
      animation = requestAnimationFrame(draw);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(area);
    elements.forEach(element => observer.observe(element));
    schedule();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(animation);
    };
  }, [selected, states, study]);

  return <div className={styles.graph} ref={graph}>
    <canvas ref={canvas} aria-hidden="true"/>
    {study.rows.map((row, index) => <div key={headings[index]} className={styles.track}>
      <h4>{headings[index]}</h4>
      <div className={styles.nodes}>
        {row.map(item => <button type="button" key={item.id} id={`resilience-node-${item.id}`} data-node={item.id} data-state={states[item.id]}
          aria-pressed={item.id === selected} disabled={!interactive} onClick={() => select(item.id)}>
          <strong>{item.label[locale]}</strong>
          <span>{statusLabels[states[item.id]][locale]}{item.value ? locale === "zh" ? ` · ${item.value} 分` : ` · ${item.value} pt` : ""}</span>
        </button>)}
      </div>
    </div>)}
  </div>;
}
