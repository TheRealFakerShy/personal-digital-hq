"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import {motionPreference} from "@/lib/motion-preference";
import { displayEvent } from "@/lib/display-preferences";

const surfaces = ".context-link,.atlas-card,[data-surface-motion]";

/** Event-driven choreography. Reading and controls never depend on animation. */
export function SceneMotion() {
  const pathname = usePathname();
  useEffect(() => {
    const root = document.getElementById("main-content");
    if (!root) return;
    const scenes = Array.from(root.querySelectorAll<HTMLElement>("[data-motion-scene]"));
    const reduced = motionPreference();
    const userReduced=()=>document.documentElement.dataset.motionChoice==="reduced";
    const pointer = matchMedia("(hover: hover) and (pointer: fine)");
    const visible = new Set<HTMLElement>();
    let frame = 0;
    let pointerFrame = 0;
    let focused: HTMLElement | undefined;
    let observer: IntersectionObserver | undefined;
    const clearSurface = () => {
      cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
      if (!focused) return;
      for (const name of ["--glint-x", "--glint-y", "--surface-x", "--surface-y"]) focused.style.removeProperty(name);
      focused = undefined;
    };
    const clear = () => {
      clearSurface();
      observer?.disconnect(); visible.clear(); cancelAnimationFrame(frame); frame = 0;
      scenes.forEach(scene => { scene.removeAttribute("data-scene-enhanced"); scene.removeAttribute("data-scene-entered"); scene.style.removeProperty("--scene-progress"); });
    };
    const measure = () => {
      frame = 0;
      if ((reduced.matches || userReduced()) || document.hidden) return;
      const updates = Array.from(visible, scene => {
        const rect = scene.getBoundingClientRect();
        return { scene, progress: Math.min(1, Math.max(0, (innerHeight - rect.top) / (innerHeight + rect.height))) };
      });
      updates.forEach(({ scene, progress }) => scene.style.setProperty("--scene-progress", progress.toFixed(4)));
    };
    const schedule = () => { if (!frame && !(reduced.matches || userReduced()) && !document.hidden) frame = requestAnimationFrame(measure); };
    const configure = () => {
      clear();
      if (!scenes.length || (reduced.matches || userReduced()) || !("IntersectionObserver" in window)) return;
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          const scene = entry.target as HTMLElement;
          if (entry.isIntersecting) { visible.add(scene); scene.dataset.sceneEntered = "true"; }
          else visible.delete(scene);
        }); schedule();
      }, { rootMargin: "80px 0px", threshold: 0 });
      scenes.forEach(scene => { scene.dataset.sceneEnhanced = "true"; observer?.observe(scene); });
      schedule();
    };
    const onPointer = (event: PointerEvent) => {
      if ((reduced.matches || userReduced()) || !pointer.matches || event.pointerType !== "mouse") return;
      const link = event.target instanceof Element ? event.target.closest<HTMLElement>(surfaces) : null;
      if (link !== focused) clearSurface();
      if (!link || !root.contains(link)) return;
      focused = link;
      if (pointerFrame) return;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        const bounds = link.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
        const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
        link.style.setProperty("--glint-x", `${x * 100}%`);
        link.style.setProperty("--glint-y", `${y * 100}%`);
        link.style.setProperty("--surface-x", `${(y - .5) * -7}deg`);
        link.style.setProperty("--surface-y", `${(x - .5) * 7}deg`);
      });
    };
    const resize = scenes.length && "ResizeObserver" in window ? new ResizeObserver(schedule) : undefined;
    resize?.observe(root);
    configure();
    window.addEventListener(displayEvent,configure);
    window.addEventListener("scroll", schedule, { passive: true }); window.addEventListener("resize", schedule);
    document.addEventListener("visibilitychange", schedule); reduced.addEventListener("change", configure);
    root.addEventListener("pointermove", onPointer, { passive: true });
    root.addEventListener("pointerleave", clearSurface);
    pointer.addEventListener("change", clearSurface);
    return () => {
      clear(); resize?.disconnect();window.removeEventListener(displayEvent,configure);
      window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", schedule); reduced.removeEventListener("change", configure); root.removeEventListener("pointermove", onPointer);
      root.removeEventListener("pointerleave", clearSurface);
      pointer.removeEventListener("change", clearSurface);
    };
  }, [pathname]);
  return null;
}
