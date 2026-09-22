# Motion

Motion is progressive enhancement. Content stays visible without JavaScript, `prefers-reduced-motion` produces a deliberate static composition, and normal scrolling remains authoritative.

## Phase C1 boundary

- `components/home/motion-controller.tsx` is the only motion client island. It renders no meaningful content.
- Server Components provide the entire bilingual page, including the initial Work current state.
- The controller writes CSS custom properties and state attributes using native browser APIs; no animation dependency is present.
- Fine-pointer input is conditional. Tablet and mobile use a simplified, non-sticky natural flow at 900px and below.
- Intersection and visibility state gate the small continuous instrumentation effects. Scroll updates are coalesced with `requestAnimationFrame`.
- No CSS enhancement rule hides primary copy, so failure to hydrate leaves the accepted Phase B page intact.

Phase C2 remains pending. It will own the warm Life transition and any lower-homepage choreography.
