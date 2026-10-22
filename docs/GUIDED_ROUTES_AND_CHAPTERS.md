# Guided routes, workbooks and pillar chapters

Batch 46 builds on PR #45, squash-merged at `a49ef88a44373e58c655310b2f2081380405bc53` (tree `45f77e832ecbc56356da1137b392ce79e4a07e20`). The GitHub merge was verified. Production retrieval was unavailable in this session, so the deployed production revision has not been independently confirmed.

## Reading content

The six existing `fieldReadingTrails` remain, now with a guide for each of their eighteen stops. Two new routes add six Gaming-related stops:

| Route | What it connects |
| --- | --- |
| Conditions | F1 scenario comparison → finite-crew delivery → the same instant in different cities |
| Handoff | Personal handoff note → requirements and acceptance → CUSD lifecycle material |
| Decision | Kopi decision episode → submitted prototype and case → rule-version comparison |
| City | Singapore walking note → greenway original-work discussion → city observatory |
| Interface | Siemens role → requirements case → repeated-use interface note |
| Evidence | Air-quality note → Honeywell estimates and comparison baseline → lap telemetry |
| Practice, new | Physical-ranged profile and FFLogs → CN raid preparation → next-pull note |
| Timing, new | Skyfrond story → fishing-session planner → service-delivery scheduling |

Each stop has three separately authored bilingual passages: what to inspect, a question, and an idea to take into the next setting. Each route has a concluding reflection prompt. These are present-day editorial questions grounded in existing published material. No new employment, course, raid-clear, catch-date or personal-life claims are added. F1 scenario prompts compare per-condition outcomes and maximum regret; the model does not provide an expected return without scenario probabilities. Fishing prompts preserve the distinction between an available window, an attempt and a successful catch.

Original materials, estimates, historical dates and source qualifications remain unchanged. Eight routes are registered in both quick navigation and the content directory; the existing reading catalogue therefore supports saving those guide entries as well as saving each route’s three stops. No new article path or discussion identity is required: the guides live on `/explore` and `/zh/explore`, and the original articles keep their shared discussion identities.

## Interaction

- Eight native `<details>` route cards retain the full guide text and source anchors in exported HTML. Opening a shared `#field-trail-ID` reveals and focuses the right summary after hydration, including repeated same-page links. Unknown or unrelated hashes cancel pending reveal work.
- Source links add `fieldtrail=ID&step=1..3`, preserving the destination’s native hash. A compact route panel above the article offers the current question, previous/next stop, return to the workbook and the matching-language stop. It appears only for a recognised route/step on the matching locale/path. Duplicate, malformed, oversized or unrelated query state is rejected. Existing personal tours are retained separately.
- Each route offers three 2,000-character notes and a 3,000-character reflection. `sessionStorage` keeps these **only in the current tab session**, across internal navigation and reload, using `ljl-route-workbooks-session-v1`. This is temporary writing, deliberately separate from long-term workspace backups and account data. Browser session restoration policies can affect its lifetime. The visible note recommends exporting for durable retention.
- Stored input is validated against the eight known route IDs, exact field shape, three bounded strings and a bounded reflection. Invalid data is ignored. If session storage is blocked, module memory preserves the current client visit and a status message tells the reader to export before leaving. Clear removes only the selected route’s temporary writing. No network request, account write or external API is involved.
- Share copies only the canonical route URL, with a selectable link if clipboard access fails. Notes never enter the share URL.
- Export produces a standalone HTML workbook in Chinese, English or both, containing the guide and the current writing. It escapes input, includes a restrictive content security policy, includes no scripts, forms, remote assets or embeds, and has source links, generation time, guide-edition date, light/dark and print styles. Personal notes retain their original language in both editions. The browser’s Print command can save PDF. The file freezes the exported text; sources and interactive tools still require the website.

## Layout and existing-content improvements

The four pillar pages replace the former three-link-only index with a compact complete chapter directory, retaining the original shortcuts. Work has sixteen sections; Formula 1 eight; Gaming and Life nine each: forty-two destinations per language. All destinations are native anchors, including case entries, project notes, tools, terms, media and related reading. A hydrated current-section label tracks document position without moving focus or scrolling on the reader’s behalf. The directory stays in normal flow; no additional sticky layer obscures the article.

The new layouts use existing theme tokens, readable body sizes, visible borders, focus outlines, wrapping controls and one-column small-screen layouts. The disclosure affordance has a short rotation disabled under reduced motion. Life’s game invitation and index now describe both original games rather than naming only One More Layer.

## Validation and remaining limits

Formatting (483 text files), ESLint, TypeScript and a clean production build (82 generated targets, including 77 HTML pages) passed. All 89 applicable Node/static checks passed, including the unchanged full native-link audit. The separate owner-only brand-distribution assertion requires two private binaries absent from this checkout; it was excluded, and direct public-export/21-binary hash checks passed. All 79 browser-free logic checks passed (including the existing isolated production account-adapter regression). Coverage includes route/locale/query resolution, malformed session records, HTML escaping and bounded workbook export; generated guides, chapter destinations and the unchanged full native-link audit; existing API/model logic. The new real-browser test is authored but has not run: the supported managed preview previously failed before serving this retained Next.js application, and no preview-infrastructure recovery is known. Device layout, keyboard flow, cross-page session behaviour, clipboard/download and printing still require supported browser verification. Automated checks do not establish visual quality or cross-region accessibility.

No dependency, backend, paid service or production setting is changed. Public account activation still needs the owner’s host/region, mail, persistent service deployment and real browser/mainland/overseas checks; `NEXT_PUBLIC_WALINE_SERVER_URL` remains empty. Existing standalone API and mail regressions are unchanged. Owner-only brand assets and all supplied CV/public binary assets are preserved.
