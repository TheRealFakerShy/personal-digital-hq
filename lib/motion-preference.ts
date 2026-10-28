let reducedMotionQuery: MediaQueryList | undefined;

// Keep one live system preference for every choreography controller. A shared
// query also keeps its change notification consistent across scrolling regions.
// Called from client effects only, so server rendering never reads window.
export function motionPreference() {
  return reducedMotionQuery ??= window.matchMedia("(prefers-reduced-motion: reduce)");
}
