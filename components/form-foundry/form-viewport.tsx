"use client";

import { useEffect, useImperativeHandle, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { formWireSVG, foundryPalettes, projectForm, type FormMesh, type FoundryView } from "@/lib/form-foundry";
import { createFormRenderer, type FormRenderer } from "@/lib/form-foundry-renderer";
import type { Locale } from "@/lib/site";
import styles from "./foundry.module.css";

export type FormViewportHandle = { png: () => Promise<Blob> };
export function FormViewport({ mesh, view, fitRadius, locale, label, onView, apiRef }: {
  mesh: FormMesh; view: FoundryView; fitRadius: number; locale: Locale; label: string;
  onView: (view: FoundryView) => void; apiRef?: RefObject<FormViewportHandle | null>;
}) {
  const zh = locale === "zh", canvas = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDivElement>(null);
  const renderer = useRef<FormRenderer | null>(null), current = useRef({ view, fitRadius });
  const pointer = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
  const [backend, setBackend] = useState<"webgl" | "wire">("wire"), [version, setVersion] = useState(0);
  const points = backend === "wire" ? projectForm(mesh, view, 640, 480, fitRadius) : null;
  const wirePath = points ? mesh.edges.map(([a, b]) => `M${points[a][0].toFixed(2)},${points[a][1].toFixed(2)}L${points[b][0].toFixed(2)},${points[b][1].toFixed(2)}`).join("") : "";
  useEffect(() => {
    current.current = { view, fitRadius };
    const rect = box.current?.getBoundingClientRect(), ratio = Math.min(2, devicePixelRatio || 1);
    if (rect) renderer.current?.draw(view, fitRadius, Math.max(1, Math.round(rect.width * ratio)), Math.max(1, Math.round(rect.height * ratio)));
  }, [view, fitRadius]);
  useEffect(() => {
    const element = canvas.current, container = box.current; if (!element || !container) return;
    const next = createFormRenderer(element, mesh); renderer.current = next;
    const draw = () => { const rect = container.getBoundingClientRect(), ratio = Math.min(2, devicePixelRatio || 1); next?.draw(current.current.view, current.current.fitRadius, Math.max(1, Math.round(rect.width * ratio)), Math.max(1, Math.round(rect.height * ratio))); };
    const id = requestAnimationFrame(() => { setBackend(next ? "webgl" : "wire"); draw(); });
    const observer = new ResizeObserver(draw); observer.observe(container);
    const lost = (event: Event) => { event.preventDefault(); next?.dispose(); renderer.current = null; setBackend("wire"); };
    const restored = () => setVersion(value => value + 1);
    element.addEventListener("webglcontextlost", lost); element.addEventListener("webglcontextrestored", restored);
    return () => { cancelAnimationFrame(id); observer.disconnect(); element.removeEventListener("webglcontextlost", lost); element.removeEventListener("webglcontextrestored", restored); next?.dispose(); renderer.current = null; };
  }, [mesh, version]);
  useImperativeHandle(apiRef, () => ({
    async png() {
      if (backend === "webgl" && canvas.current && box.current) {
        const rect = box.current.getBoundingClientRect(); renderer.current?.draw(view, fitRadius, Math.max(1, Math.round(rect.width * 2)), Math.max(1, Math.round(rect.height * 2)));
        const blob = await new Promise<Blob | null>(resolve => canvas.current!.toBlob(resolve, "image/png"));
        if (blob) return blob;
      }
      const url = URL.createObjectURL(new Blob([formWireSVG(mesh, view, 1200, 900, fitRadius)], { type: "image/svg+xml" }));
      try {
        const image = new Image(); image.src = url; await image.decode();
        const output = document.createElement("canvas"); output.width = 1200; output.height = 900;
        const ctx = output.getContext("2d"); if (!ctx) throw new Error("Canvas unavailable"); ctx.drawImage(image, 0, 0);
        const blob = await new Promise<Blob | null>(resolve => output.toBlob(resolve, "image/png")); if (!blob) throw new Error("PNG unavailable"); return blob;
      } finally { URL.revokeObjectURL(url); }
    },
  }), [backend, fitRadius, mesh, view]);
  function down(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    event.currentTarget.focus(); event.currentTarget.setPointerCapture(event.pointerId);
    pointer.current = { x: event.clientX, y: event.clientY, yaw: view.yaw, pitch: view.pitch };
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    if (!pointer.current) return;
    const yaw = (Math.round(pointer.current.yaw + (event.clientX - pointer.current.x) * .5) % 360 + 360) % 360;
    const pitch = Math.max(-75, Math.min(75, Math.round(pointer.current.pitch + (event.clientY - pointer.current.y) * .4)));
    onView({ ...view, yaw, pitch });
  }
  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    const rotations: Record<string, [number, number]> = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] };
    const step = rotations[event.key];
    if (step) { event.preventDefault(); onView({ ...view, yaw: (view.yaw + step[0] + 360) % 360, pitch: Math.max(-75, Math.min(75, view.pitch + step[1])) }); }
    else if (["+", "=", "-"].includes(event.key)) { event.preventDefault(); onView({ ...view, zoom: Math.max(60, Math.min(180, view.zoom + (event.key === "-" ? -5 : 5))) }); }
  }
  return <figure className={styles.viewport} data-renderer={backend}>
    <figcaption><b>{label}</b><span>{backend === "webgl" ? (zh ? "三维着色" : "Shaded 3D") : (zh ? "线框预览" : "Wireframe preview")}</span><small>{mesh.faces.length.toLocaleString(locale === "zh" ? "zh-CN" : "en-US")} {zh ? "三角面" : "triangles"}</small></figcaption>
    <div className={styles.viewbox} ref={box} tabIndex={0} role="application" aria-label={zh ? `${label} 三维观察区` : `${label} 3D view`} aria-describedby="foundry-keyboard" onKeyDown={keyboard} onPointerDown={down} onPointerMove={move} onPointerUp={() => { pointer.current = null; }} onPointerCancel={() => { pointer.current = null; }} onLostPointerCapture={() => { pointer.current = null; }}>
      {backend === "wire" && <svg viewBox="0 0 640 480" className={styles.fallback} aria-hidden="true"><rect width="640" height="480" fill="#10232c"/><path d={wirePath} fill="none" stroke={foundryPalettes[view.palette].hex} strokeWidth=".65" opacity=".7"/></svg>}
      <canvas ref={canvas} width="640" height="480" hidden={backend !== "webgl"} aria-hidden="true"/>
    </div>
    {backend === "wire" && <p className={styles.fallbackNote}>{zh ? "当前采用线框预览。模型参数与文件导出仍可使用；剖切仅在三维着色预览中显示。" : "Wireframe preview is active. Parameters and file exports remain available; section cuts appear in shaded 3D."}</p>}
  </figure>;
}
