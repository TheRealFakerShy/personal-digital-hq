# Motion

Motion is progressive enhancement. Content stays visible without JavaScript, `prefers-reduced-motion` produces a deliberate static composition, and normal scrolling remains authoritative.

## Phase C1 and C2 boundary

- `components/home/motion-controller.tsx` is the only motion client island. It renders no meaningful content.
- Server Components provide the entire bilingual page, including the initial Work current state.
- The controller writes CSS custom properties and state attributes using native browser APIs; no animation dependency is present.
- Fine-pointer input is conditional. Tablet and mobile use a simplified, non-sticky natural flow at 900px and below.
- Intersection and visibility state gate the small continuous instrumentation effects and lower-homepage progress work. Hero, signal, Threads, Life, Now, Journey, and Contact reads share one coalesced scroll `requestAnimationFrame`.
- No CSS enhancement rule hides primary copy, so failure to hydrate leaves the accepted Phase B page intact.

## Phase C2 ownership

- Server components add only content-free `data-c2-region`, thread, note, Now-item, journey, and milestone hooks; bilingual copy stays in the typed server content model.
- CSS owns the layered thread plates, cool-to-warm Life environment, Now rail, Journey progress rail, and contact aperture. None hides meaningful content.
- The controller calculates bounded `--section-progress` and `--journey-progress` values only while regions intersect. It does not create a continuous loop.
- At 900px and below, travel is reduced; at 600px and below, thread travel is removed and the page is a natural single-column flow.
- Reduced motion leaves a composed static warm arc, removes C2 transforms and progressive drawing, and retains all content and navigation.
- Teardown cancels scroll and pointer frames, disconnects both observers, removes every listener, and clears all controller-owned Phase C1/C2 state only when the instance is still current.
