"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { displayEvent } from "@/lib/display-preferences";
import { motionPreference } from "@/lib/motion-preference";

export function ChromeMotion() {
  const progress = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    const bar = progress.current;
    const header = bar?.closest<HTMLElement>(".site-header");
    if (!bar || !header) return;
    const root = document.documentElement;
    const query = motionPreference();
    const nativeTimeline = CSS.supports("animation-timeline", "scroll(root block)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const documentLength = root.scrollHeight - root.clientHeight;
      if (!nativeTimeline && !query.matches && root.dataset.motionChoice !== "reduced") {
        const value = documentLength > 0 ? Math.max(0, Math.min(1, window.scrollY / documentLength)) : 0;
        bar.style.setProperty("--reading-progress", value.toFixed(4));
      }
      root.style.setProperty("--site-header-height", Math.ceil(header.getBoundingClientRect().height) + "px");
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(schedule);
    observer?.observe(header);
    if (!nativeTimeline) observer?.observe(document.body);
    update();
    if (!nativeTimeline) window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener(displayEvent, schedule);
    query.addEventListener("change", schedule);
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener(displayEvent, schedule);
      query.removeEventListener("change", schedule);
      root.style.removeProperty("--site-header-height");
      bar.style.removeProperty("--reading-progress");
    };
  }, [pathname]);
  return <span className="site-reading-line" ref={progress} aria-hidden="true" />;
}
