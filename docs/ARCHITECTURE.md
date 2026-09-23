# Architecture

## Status

Accepted Phase A and Phase B foundations, with Phase C and Phase D1 accepted and merged. Phase D2 is the current implementation milestone. This document records the implemented application shape and its intended evolution.

## Goals

- Give Ronaldo Li / Jinglin Li / 李京霖 and the LJL monogram a durable, owned home on the web.
- Present career/projects, Formula 1, gaming, and life as equal dimensions.
- Support bilingual content and future interactive work without forcing dynamic infrastructure into V1.
- Keep early operating cost and maintenance low.
- Preserve a clean path to accounts, comments, search, APIs, data tools, and other dynamic features.
- Keep source, durable content, and architectural decisions portable.

## Core principle

### Static-first, dynamic-on-demand

Use static generation for pages and content that change only through an editorial workflow. Add runtime services only when a user-facing requirement cannot be met well at build time.

A feature may become dynamic when it needs one or more of:

- authenticated or personalized state;
- user-generated content;
- private or frequently changing data;
- server-side secrets;
- transactional writes;
- freshness that cannot wait for a content build.

Dynamic features should be isolated behind explicit interfaces so the static site remains useful if a service is unavailable.

## Implemented baseline

- **Framework:** Next.js App Router with static export
- **Language:** TypeScript with strict checking
- **Content:** MDX plus validated front matter
- **Source control:** GitHub
- **Rendering:** static generation by default; server or edge rendering only by exception
- **Media:** repository assets initially; object storage when scale or editorial workflow requires it
- **Data:** files first; a managed database only when relational or transactional needs appear

The framework and content stack are accepted for Phase A. Hosting compatibility remains a separate decision and no provider-specific configuration is included.

## Logical layers

1. **Presentation** — routes, layouts, components, typography, themes, accessibility, and motion.
2. **Content** — bilingual MDX and typed metadata for projects, writing, interests, timeline entries, and `/now`.
3. **Domain** — shared TypeScript schemas, filtering, navigation, localization, and feature rules.
4. **Integrations** — analytics, email/contact, search, object storage, identity, comments, and databases.
5. **Delivery** — build, tests, deployment adapters, caching, redirects, observability, and rollback.

The presentation and content layers must not depend directly on a specific production host.

## Homepage boundaries

The homepage remains a React Server Component and has no client-side reveal dependency. Its responsibilities are split across:

- `lib/home-content.ts`: the typed English and Simplified Chinese homepage model, including signals, threads, the dated Now snapshot, journey, and contact copy;
- `components/home.tsx`: the canonical module order and locale-content orchestration;
- `components/home/`: focused server components for the hero and Signal Core, identity and thesis, signal stories, selected threads, field notes, Now snapshot, journey, and contact closing;
- `styles/globals.css`: responsive composition, visual states, progressive-enhancement transitions, and reduced-motion overrides;
- `components/site-header.tsx` and `components/site-footer.tsx`: global navigation, route-matched language switching, and identity closure.

Phase C uses one leaf client island, `components/home/motion-controller.tsx`. It renders no content and uses `IntersectionObserver`, scroll events gated through one shared `requestAnimationFrame`, media queries, pointer events, and the Page Visibility API to set enhancement state on server-rendered elements. All copy, links, landmarks, signal stories, lower-homepage modules, and initial current-state semantics remain in Server Components and generated HTML.

The enhancement boundary is deliberately CSS-variable driven: the controller supplies scroll progress, fine-pointer input, active-signal state, and header state; CSS owns presentation. Work is paused outside the relevant viewport or while the document is hidden. Without JavaScript, the page retains its complete document order and balanced static Signal Core. Reduced-motion CSS neutralizes spatial transforms and continuous instrumentation while preserving the active-state color treatment.

Phase C2 extends that same boundary from Selected Threads through Contact. Server components expose content-free `data-c2-*` hooks. The controller computes bounded progress only for intersecting regions, resolves journey milestones in document order, and writes controller-owned custom properties. Teardown disconnects both observers, cancels both possible animation frames, removes listeners, and—behind the controller-instance guard—removes every Phase C1/C2 attribute, class, and custom property it owns.

The lower arc moves from layered cool editorial plates through an intermediate four-signal-to-copper Life field, then into a present-position Now instrument, a progressively resolving Journey rail, and a settling contact aperture. Desktop retains the fullest depth; tablet shortens offsets and removes sticky lower-page requirements; mobile is a natural single-column flow. No JavaScript and reduced motion both retain the complete, warm static composition. Phase C uses no animation library, canvas, WebGL, video, external media, remote font, or scroll interception.

## Phase D1 pillar-page boundary

Phase D1 replaces the four pillar placeholders with substantial bilingual Server Component pages. `lib/pillar-content.ts` owns the typed, locale-specific model and stable `work`, `formula-1`, `gaming`, and `life` IDs. It contains only fields rendered now: identity and navigation labels, thesis and introduction, editorial lenses, one approved representative thread with an evidence or privacy note, related existing routes, localized metadata, and a stable composition variant. English and Chinese are authored counterparts with aligned facts rather than field-by-field machine translations.

`components/pillar-page.tsx` owns semantic shared structure: one page heading, hero, lenses, representative thread, disclosure note, and related-path navigation. CSS keyed by the stable variant supplies materially different rooms: Work uses a measured decision grid; Formula 1 uses directional timing lines; Gaming reverses the hero and layers encounter loops; Life uses warm, organic field-note geometry. Meaningful content does not depend on JavaScript, and no new client boundary was added. Desktop retains asymmetry, tablet simplifies geometry, and mobile follows semantic single-column order while preserving each room's distinct signal field. Reduced motion is a complete static composition.

The public-fact boundary remains strict. Work distinguishes the Kopi & Co academic prototype from commercial outcomes; Formula 1 separates fact, observation, evidence-backed judgment, and interpretation; Gaming uses only the approved TheFakerShy and Final Fantasy XIV high-end PvE frame without game assets; Life names Singapore only at city level and excludes residential or relationship detail. No employer, client, metric, award, private contact, invented publication, or fabricated media claim is introduced. Representative threads are semantic previews, not fake links or publication records.

D1 advances parts of the original broad Phase 1 information architecture and Phase 4 content-site outcomes, but neither broad phase is complete. It is accepted and merged. Representative case-study, race-analysis, gaming, and life detail routes remain D3 work until approved material exists; this avoids empty collections and dead routes.

## Phase D2 profile-page boundary

Phase D2 replaces the About, Now, and Contact placeholders with three bilingual Server Component experiences. `lib/profile-content.ts` uses focused About, Now, and Contact types in a discriminated union; both locale collections independently satisfy the complete contract. `components/profile-page.tsx` shares the hero and related-route semantics while delegating to materially different identity-map, temporal-ledger, and quiet-threshold compositions. Components render supplied labels and never branch on locale copy.

`lib/current-snapshot.ts` is the single authority for the overlapping homepage and Now facts. Its explicit ISO review date and four localized threads feed both surfaces; no browser, build, or deployment clock derives the date. Now is a manually reviewed static snapshot, not live presence, telemetry, an availability state, or a promised update schedule.

The public-fact boundary is limited to identities, institutions, pillars, principles, and current threads already approved in the repository. GitHub’s `TheRealFakerShy` profile is the only published contact channel and is described as public context, not private messaging. D2 adds no form, email address, response promise, dynamic service, private detail, or unsupported outcome. English and Chinese are independently authored, use stable IDs, and have no runtime fallback.

All meaningful content is present in generated HTML. Desktop permits page-specific asymmetry, tablet simplifies grids, and mobile follows natural single-column DOM order while retaining distinct treatments. Focus styles, skip navigation, semantic headings and time markup, no-JavaScript output, and reduced-motion static composition remain first-class constraints.

## Initial route model

The information architecture is not final, but implementation should be able to support:

- `/` — four-dimension introduction and primary navigation
- `/work` — career, projects, case studies, and CV entry points
- `/formula-1` — Formula 1 writing, analysis, data, and experiments
- `/gaming` — games, reflections, guides, and projects
- `/life` — personal writing, travel, photography, and current interests
- `/about` — identity and timeline
- `/now` — current focus
- `/contact` — intentionally non-transactional contact entry point
- `/zh/...` — Simplified Chinese counterparts for every public route

These routes form the initial public skeleton. Writing, lab, archive, and detail routes should be added only when representative content justifies them.

## Suggested repository shape

~~~text
app/                  Next.js routes and layouts
components/           shared UI components
content/
  en/                 English MDX
  zh/                 Chinese MDX
lib/                  typed site data, schemas, loaders, utilities
motion/               progressive-enhancement motion policy and utilities
metadata/             metadata policy and future editorial helpers
public/               stable public assets
styles/               global styles and design tokens
docs/                 durable project decisions
tests/                automated checks
~~~

Directories contain an implementation, content sample, or an explicit boundary document rather than empty scaffolding.

## Localization

- English and Chinese are first-class content variants.
- Locale selection must be explicit and reversible.
- Routes should remain indexable and shareable per language.
- Content relationships should use stable IDs rather than translated titles.
- Missing translations must have a deliberate fallback policy; silent partial translation is discouraged.

## Data and integration boundaries

- Validate content metadata during build.
- Keep provider-specific code behind small adapters.
- Never commit credentials, tokens, private analytics data, or personal records.
- Treat public contact forms as abuse-prone from the first implementation.
- Prefer privacy-respecting analytics and collect only data that supports a stated decision.
- Back up data outside any single dynamic vendor before that data becomes important.

## Quality gates

Before merging implementation work:

- type checking and linting pass;
- content schemas validate;
- critical routes build successfully;
- responsive layouts are checked;
- keyboard navigation and focus states are checked;
- color contrast and reduced-motion behavior are checked;
- broken internal links are detected;
- bundle and media size regressions are visible.

## Non-goals for the foundation phase

- production deployment;
- user accounts;
- comments;
- commerce or payments;
- a CMS or database;
- a public API;
- choosing a permanent cloud vendor.

## Evolution rule

When adding a dynamic capability, document:

1. the user need;
2. why a static solution is insufficient;
3. the data involved and its sensitivity;
4. cost and operational ownership;
5. provider portability and export;
6. failure and rollback behavior;
7. the decision in [DECISIONS.md](DECISIONS.md).
