"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import {motionPreference} from "@/lib/motion-preference";

/** Event-driven choreography. Reading and controls never depend on animation. */
export function SceneMotion() {
  const pathname = usePathname();
  useEffect(() => {
    const root = document.getElementById("main-content");
    if (!root) return;
    const scenes = Array.from(root.querySelectorAll<HTMLElement>("[data-motion-scene]"));
    if (!scenes.length) return;
    const reduced = motionPreference();
    const userReduced=()=>document.documentElement.dataset.motionChoice==="reduced";
    const pointer = matchMedia("(hover: hover) and (pointer: fine)");
    const visible = new Set<HTMLElement>();
    let frame = 0;
    let observer: IntersectionObserver | undefined;
    const clear = () => {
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
      if ((reduced.matches || userReduced()) || !("IntersectionObserver" in window)) return;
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
      if ((reduced.matches || userReduced()) || !pointer.matches) return;
      const link = (event.target as Element).closest<HTMLElement>(".context-link,.atlas-card");
      if (!link || !root.contains(link)) return;
      const rect = link.getBoundingClientRect();
      link.style.setProperty("--glint-x", `${(event.clientX - rect.left) / rect.width * 100}%`);
      link.style.setProperty("--glint-y", `${(event.clientY - rect.top) / rect.height * 100}%`);
    };
    const resize = new ResizeObserver(schedule); resize.observe(root);
    configure();
    window.addEventListener("ljl-display-change",configure);
    window.addEventListener("scroll", schedule, { passive: true }); window.addEventListener("resize", schedule);
    document.addEventListener("visibilitychange", schedule); reduced.addEventListener("change", configure);
    root.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      clear(); resize.disconnect();window.removeEventListener("ljl-display-change",configure);
      window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", schedule); reduced.removeEventListener("change", configure); root.removeEventListener("pointermove", onPointer);
      root.querySelectorAll<HTMLElement>(".context-link,.atlas-card").forEach(link => { link.style.removeProperty("--glint-x"); link.style.removeProperty("--glint-y"); });
    };
  }, [pathname]);
  return null;
}
