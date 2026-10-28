"use client";

import { useEffect } from "react";
import {motionPreference} from "@/lib/motion-preference";

const SIGNALS = ["work", "formula-1", "gaming", "life"] as const;
const C2_REGIONS = ["threads", "life", "now", "journey", "contact"] as const;
let activeController = 0;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function MotionController() {
  useEffect(() => {
    const controllerId = ++activeController;
    const root = document.documentElement;
    const header = document.querySelector<HTMLElement>(".site-header");
    const hero = document.querySelector<HTMLElement>(".hero");
    const engine = document.querySelector<HTMLElement>(".signal-engine");
    const stage = engine?.querySelector<HTMLElement>(".signal-stage");
    const instrumentIndex = stage?.querySelector<HTMLElement>(
      ".signal-instrument__index",
    );
    const instrumentName = stage?.querySelector<HTMLElement>(
      ".signal-instrument__name",
    );
    const stories = Array.from(
      engine?.querySelectorAll<HTMLElement>("[data-signal]") ?? [],
    );
    const c2Regions = C2_REGIONS.flatMap((name) => {
      const region = document.querySelector<HTMLElement>(
        `[data-c2-region="${name}"]`,
      );
      return region ? [region] : [];
    });
    const journey = document.querySelector<HTMLElement>("[data-c2-journey]");
    const milestones = Array.from(
      journey?.querySelectorAll<HTMLElement>("[data-c2-milestone]") ?? [],
    );
    const reducedMotion = motionPreference();
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let frame = 0;
    let pointerFrame = 0;
    let pointerX = 0;
    let pointerY = 0;
    let heroVisible = true;
    let engineVisible = false;
    const visibleC2 = new Set<HTMLElement>();

    root.dataset.motion = "enhanced";
    root.dataset.c2 = "enhanced";

    const setSignal = (signal: string) => {
      if (!engine || engine.dataset.activeSignal === signal) return;
      engine.dataset.activeSignal = signal;
      stage?.setAttribute("data-active-signal", signal);
      stories.forEach((story) => {
        if (story.dataset.signal === signal) {
          story.setAttribute("aria-current", "true");
          if (instrumentIndex)
            instrumentIndex.textContent = `${String(stories.indexOf(story) + 1).padStart(2, "0")} / 04`;
          if (instrumentName)
            instrumentName.textContent =
              story.querySelector("h3")?.textContent ?? signal;
        } else {
          story.removeAttribute("aria-current");
        }
      });
    };

    const updateScroll = () => {
      frame = 0;
      header?.classList.toggle("is-scrolled", window.scrollY > 24);
      if (hero && heroVisible && !(reducedMotion.matches || root.dataset.motionChoice === "reduced") && !document.hidden) {
        const rect = hero.getBoundingClientRect();
        hero.style.setProperty(
          "--hero-scroll",
          clamp(-rect.top / rect.height).toFixed(3),
        );
      }
      if (engineVisible && stories.length) {
        const positions = stories.map((story) => ({
          story,
          distance: Math.abs(
            story.getBoundingClientRect().top - window.innerHeight * 0.42,
          ),
        }));
        const active = positions.reduce((closest, item) =>
          item.distance < closest.distance ? item : closest,
        ).story;
        if (active.dataset.signal) setSignal(active.dataset.signal);
      }
      if (!(reducedMotion.matches || root.dataset.motionChoice === "reduced") && !document.hidden) {
        visibleC2.forEach((region) => {
          const rect = region.getBoundingClientRect();
          const progress = clamp(
            (window.innerHeight * 0.88 - rect.top) /
              (window.innerHeight * 0.76 + rect.height),
          );
          region.style.setProperty("--section-progress", progress.toFixed(3));
        });
        if (journey && visibleC2.has(journey.closest<HTMLElement>(".journey")!)) {
          const rect = journey.getBoundingClientRect();
          const progress = clamp(
            (window.innerHeight * 0.72 - rect.top) /
              Math.max(rect.height, window.innerHeight * 0.55),
          );
          journey.style.setProperty("--journey-progress", progress.toFixed(3));
          milestones.forEach((milestone, index) => {
            milestone.toggleAttribute(
              "data-resolved",
              progress >= (index + 0.35) / milestones.length,
            );
          });
        }
      }
    };

    const scheduleScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateScroll);
    };

    const regionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === hero) heroVisible = entry.isIntersecting;
          if (entry.target === engine) {
            engineVisible = entry.isIntersecting;
            engine?.classList.toggle(
              "is-in-view",
              entry.isIntersecting && !document.hidden,
            );
          }
          if (entry.target instanceof HTMLElement && c2Regions.includes(entry.target)) {
            entry.target.toggleAttribute("data-in-view", entry.isIntersecting);
            if (entry.isIntersecting) visibleC2.add(entry.target);
            else visibleC2.delete(entry.target);
          }
        });
        scheduleScroll();
      },
      { rootMargin: "15% 0px" },
    );

    if (hero) regionObserver.observe(hero);
    if (engine) regionObserver.observe(engine);
    c2Regions.forEach((region) => regionObserver.observe(region));

    const storyObserver = new IntersectionObserver(
      (entries) => {
        const active = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top - window.innerHeight * 0.46) -
              Math.abs(b.boundingClientRect.top - window.innerHeight * 0.46),
          )[0];
        if (active instanceof HTMLElement && active.dataset.signal) {
          setSignal(active.dataset.signal);
        }
      },
      { rootMargin: "-34% 0px -46%", threshold: 0.01 },
    );
    stories.forEach((story) => storyObserver.observe(story));
    setSignal(stories[0]?.dataset.signal ?? SIGNALS[0]);

    const onPointerMove = (event: PointerEvent) => {
      if (!hero || !heroVisible || !finePointer.matches || (reducedMotion.matches || root.dataset.motionChoice === "reduced"))
        return;
      const rect = hero.getBoundingClientRect();
      pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!pointerFrame) {
        pointerFrame = window.requestAnimationFrame(() => {
          pointerFrame = 0;
          if (!heroVisible || (reducedMotion.matches || root.dataset.motionChoice === "reduced") || document.hidden) return;
          hero.style.setProperty("--pointer-x", pointerX.toFixed(3));
          hero.style.setProperty("--pointer-y", pointerY.toFixed(3));
        });
      }
    };

    const onPointerLeave = () => {
      if (pointerFrame) window.cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
      hero?.style.setProperty("--pointer-x", "0");
      hero?.style.setProperty("--pointer-y", "0");
    };

    const onVisibilityChange = () => {
      engine?.classList.toggle("is-in-view", engineVisible && !document.hidden);
      if (!document.hidden) scheduleScroll();
    };
    const onMotionPreference = () => { hero?.style.removeProperty("--hero-scroll");onPointerLeave();scheduleScroll(); };

    window.addEventListener("scroll", scheduleScroll, { passive: true });
    hero?.addEventListener("pointermove", onPointerMove, { passive: true });
    hero?.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotion.addEventListener("change", onMotionPreference);
    window.addEventListener("ljl-display-change",onMotionPreference);
    updateScroll();

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      if (pointerFrame) window.cancelAnimationFrame(pointerFrame);
      regionObserver.disconnect();
      storyObserver.disconnect();
      window.removeEventListener("scroll", scheduleScroll);
      hero?.removeEventListener("pointermove", onPointerMove);
      hero?.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotion.removeEventListener("change", onMotionPreference);
      window.removeEventListener("ljl-display-change",onMotionPreference);
      if (controllerId === activeController) {
        hero?.style.removeProperty("--hero-scroll");
        hero?.style.removeProperty("--pointer-x");
        hero?.style.removeProperty("--pointer-y");
        engine?.classList.remove("is-in-view");
        c2Regions.forEach((region) => {
          region.removeAttribute("data-in-view");
          region.style.removeProperty("--section-progress");
        });
        journey?.style.removeProperty("--journey-progress");
        milestones.forEach((milestone) =>
          milestone.removeAttribute("data-resolved"),
        );
        delete root.dataset.motion;
        delete root.dataset.c2;
        header?.classList.remove("is-scrolled");
      }
    };
  }, []);

  return null;
}
