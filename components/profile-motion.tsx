"use client";

import { useEffect } from "react";

export function ProfileMotion() {
  useEffect(() => {
    const profile = document.querySelector<HTMLElement>(".profile--about");
    if (!profile) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sections = Array.from(profile.querySelectorAll<HTMLElement>(".about-identities, .about-background, .about-pillars, .about-method, .about-journey"));
    let observer: IntersectionObserver | undefined;
    const reset = () => {
      observer?.disconnect();
      profile.removeAttribute("data-profile-motion");
      sections.forEach(section => section.removeAttribute("data-profile-active"));
      if (reduced.matches || !("IntersectionObserver" in window)) return;
      profile.dataset.profileMotion = "enhanced";
      observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.setAttribute("data-profile-active", "true");
      }), { threshold: .08 });
      sections.forEach(section => observer?.observe(section));
    };
    reset();
    reduced.addEventListener("change", reset);
    return () => {
      observer?.disconnect();
      reduced.removeEventListener("change", reset);
      profile.removeAttribute("data-profile-motion");
      sections.forEach(section => section.removeAttribute("data-profile-active"));
    };
  }, []);
  return null;
}
