# Connected reading review record

Base: merged PR #16, main `e6f0bf16bd9069995f936b0cec0264a96da3f5b4`.

The batch extends the existing static Next.js/EdgeOne site. No hosting, dependency, paid service or original-asset publication change.

- Six concept definitions share exact localized passage links with the article disclosure cards. A static check resolves every linked section against the exported HTML and checks duplicate IDs.
- Two native reading routes contain three distinct articles each. They suggest a reading order without claiming completion or timing.
- The reading list validates explicit article IDs, persists on supported browsers and synchronizes between tabs. Denied storage is visibly described as page-session only. No history, timestamps, progress or network request is recorded by this feature.
- Concept state supports keyboard selection, browser Back, reload and interface-language switching. SVG is decorative; native links carry the complete meaning. Reduced motion disables line drawing. No-JavaScript retains every definition, passage link and route.
- New surfaces checked at 360, 390, 768, 1024 and 1440 px in both languages/themes, with expanded disclosures. Light/dark desktop and Chinese mobile screenshots of the graph, definitions, routes and list were reviewed.
- Targeted solid-background text contrast scan: 16 route/theme/language combinations, zero flagged values under 4.5:1 normal / 3:1 large text. Decorative SVG and disabled controls are outside this targeted scan; it is not a full accessibility certification.

Validation passed: repository formatting, lint, TypeScript, production static build, 33 static checks and all 112 Chromium tests (including 11 new connected-reading tests). External podcast playback remains the prior batch's network-dependent deployment check; this batch adds no third-party runtime request.
