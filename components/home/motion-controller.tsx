"use client";

import { useEffect } from "react";

const SIGNALS = ["work", "formula-1", "gaming", "life"] as const;
let activeController = 0;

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
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let frame = 0;
    let pointerFrame = 0;
    let pointerX = 0;
    let pointerY = 0;
    let heroVisible = true;
    let engineVisible = false;

    root.dataset.motion = "enhanced";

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
      if (hero && heroVisible && !reducedMotion.matches && !document.hidden) {
        const rect = hero.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, -rect.top / rect.height));
        hero.style.setProperty("--hero-scroll", progress.toFixed(3));
      }
      if (engineVisible && stories.length) {
        const active = stories.reduce((closest, story) => {
          const distance = Math.abs(
            story.getBoundingClientRect().top - window.innerHeight * 0.42,
          );
          const closestDistance = Math.abs(
            closest.getBoundingClientRect().top - window.innerHeight * 0.42,
          );
          return distance < closestDistance ? story : closest;
        });
        if (active.dataset.signal) setSignal(active.dataset.signal);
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
        });
        scheduleScroll();
      },
      { rootMargin: "15% 0px" },
    );

    if (hero) regionObserver.observe(hero);
    if (engine) regionObserver.observe(engine);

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
      if (!hero || !heroVisible || !finePointer.matches || reducedMotion.matches)
        return;
      const rect = hero.getBoundingClientRect();
      pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!pointerFrame) {
        pointerFrame = window.requestAnimationFrame(() => {
          pointerFrame = 0;
          if (!heroVisible || reducedMotion.matches || document.hidden) return;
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

    window.addEventListener("scroll", scheduleScroll, { passive: true });
    hero?.addEventListener("pointermove", onPointerMove, { passive: true });
    hero?.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);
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
      hero?.style.removeProperty("--hero-scroll");
      hero?.style.removeProperty("--pointer-x");
      hero?.style.removeProperty("--pointer-y");
      engine?.classList.remove("is-in-view");
      if (controllerId === activeController) {
        delete root.dataset.motion;
        header?.classList.remove("is-scrolled");
      }
    };
  }, []);

  return null;
}
