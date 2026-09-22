# Ronaldo Li — Personal Digital HQ Execution Blueprint

Version: 0.2.0  
Date: 2026-09-22  
Owner: 李京霖 / Jinglin Li  
Public identity: Ronaldo Li  
Digital signature: LJL  
Gaming identity: TheFakerShy  
Primary domain: `ronaldoli.com` — selected; registration pending Tencent Cloud information-template approval

## 0. Current status

The project has moved beyond initial identity and visual exploration. The working direction is now stable enough to enter production engineering.

Completed:

- Selected `ronaldoli.com` as the primary domain.
- Selected Ronaldo Li as the public-facing name.
- Preserved Jinglin Li / 李京霖 as the formal identity.
- Preserved LJL as the monogram and visual signature.
- Preserved TheFakerShy as the gaming identity.
- Defined four equal editorial signals: Work & Learning, Formula 1, Gaming, and Life & Notes.
- Established a dark cinematic visual language with four stable signal colors.
- Completed visual studies V0.1–V0.5.
- Established the rule that content determines page length; empty space and motion must not be used to simulate sophistication.
- Established progressive enhancement: core content must remain readable if motion, JavaScript, external services, or optional APIs fail.

Next milestone:

> Build the production foundation and implement the complete responsive homepage without advanced scroll choreography. Advanced motion is added only after the static and responsive experience is correct.

## 1. Product definition

### 1.1 Purpose

Build a durable bilingual personal digital property that presents Ronaldo Li as a whole person rather than as a résumé with hobbies attached.

The site must connect four real dimensions of one identity:

1. Work & Learning — systems, management, decision design, education, and projects.
2. Formula 1 — analysis, strategy, pace, tyres, racecraft, championship context, and personal perspective.
3. Gaming — high-end PvE, deliberate mastery, MMORPG identity, action games, and virtual-world experiences.
4. Life & Notes — places, objects, food, technology, travel, relationships with places, and selected everyday observations.

### 1.2 Core proposition

**One mind. Four signals.**

Supporting identity statement:

> Systems show what connects. Strategy reveals where to move. Stories make the answer worth remembering.

### 1.3 Product qualities

The finished website should feel:

- Premium, cinematic, and technically precise.
- Personal rather than corporate.
- Rich without becoming cluttered.
- Expressive without sacrificing speed or accessibility.
- Visually ambitious on capable devices.
- Complete and coherent on mobile, reduced-motion, and lower-performance devices.

### 1.4 V1 exclusions

Do not include in V1:

- Public visitor accounts.
- Public comments.
- Payments, subscriptions, shop, or paywall.
- Expensive live sports feeds.
- Real-time telemetry.
- Large self-hosted video libraries.
- A general-purpose CMS requiring continuous maintenance.
- Decorative AI chatbots.

Private contact or feedback may be added later as an isolated feature.

## 2. Audience and journeys

### 2.1 Primary audiences

1. Professional visitors
   - Recruiters, colleagues, collaborators, classmates, and future employers.
   - Need credibility, education, work, projects, and clear contact paths.

2. Interest-based readers
   - F1, gaming, technology, and long-form analysis readers.
   - Need strong topic hubs, readable articles, and clear editorial identity.

3. Personal network
   - Friends, classmates, and people who know one part of Ronaldo Li but not the whole.
   - Need a coherent introduction across multiple identities.

### 2.2 Required homepage journeys

Within the first two meaningful sections, visitors must be able to answer:

- Who is Ronaldo Li?
- What are the four signals?
- Which signal should I follow?
- Where can I find professional credibility?
- Why is this site more than a portfolio?

Each signal must provide an obvious route into deeper content without requiring the visitor to read the full homepage.

## 3. Locked brand system

### 3.1 Naming hierarchy

| Role | Treatment |
| --- | --- |
| Primary public identity | Ronaldo Li |
| Formal English identity | Jinglin Li |
| Chinese identity | 李京霖 |
| Visual monogram | LJL |
| Gaming identity | TheFakerShy |
| Domain | ronaldoli.com |

Rules:

- Ronaldo Li leads the homepage and public editorial experience.
- Jinglin Li / 李京霖 appears in identity, education, formal biography, metadata where appropriate, and the footer.
- LJL is a visual signature, not a replacement for the public name.
- TheFakerShy belongs primarily to Gaming, while remaining discoverable in the global identity system.

### 3.2 Signal colors

| Signal | Working color | Meaning |
| --- | --- | --- |
| Work & Learning | Acid green `#C8FF4A` | clarity, systems, action |
| Formula 1 | Coral red `#FF705E` | pace, consequence, pressure |
| Gaming | Soft violet `#B99CFF` | mastery, virtual worlds, iteration |
| Life & Notes | Clear blue `#58C9FF` | presence, place, observation |

Color rules:

- Signal colors identify sections, states, and selected details.
- Large background areas remain neutral.
- Color must never be the only indicator of meaning.
- The same signal must use the same color everywhere.

### 3.3 Visual character

- Base world: near-black, mineral grey, warm off-white, restrained metallic highlights.
- Visual motifs: orbital rings, lens/aperture geometry, grids, signal traces, coordinates, timing marks, and controlled telemetry references.
- Avoid literal racing flags, game HUD imitation, corporate dashboard clichés, and Apple asset imitation.
- Photography and personal media will later provide warmth and specificity.

## 4. Information architecture

### 4.1 V1 route map

```text
/
├── /work
│   ├── /work/kopi-and-co
│   └── /work/[project-slug]
├── /formula-1
│   └── /formula-1/[article-slug]
├── /gaming
│   └── /gaming/[article-slug]
├── /life
│   └── /life/[note-slug]
├── /about
├── /now
└── /contact
```

### 4.2 Route responsibilities

#### Home `/`

Introduce one identity, reveal four signals, feature selected current work, and route visitors deeper.

#### Work `/work`

Professional and academic identity: systems engineering, management, decision design, selected projects, education, and working principles.

#### Kopi & Co `/work/kopi-and-co`

Flagship case study. Explain the management problem, fixed dataset, rule design, three-screen prototype, decisions, constraints, AI use, and lessons without presenting synthetic results as real business outcomes.

#### Formula 1 `/formula-1`

An editorial lab for weekend debriefs, strategy, pace, tyre analysis, championship implications, historical essays, and probability-based interpretation.

#### Gaming `/gaming`

TheFakerShy identity, Final Fantasy XIV, high-end PvE, performance optimisation, fishing, FromSoftware/action games, and selected game essays.

#### Life `/life`

Field notes across places, cooking, technology, objects, travel, and everyday observations. Public boundaries must be intentional.

#### About `/about`

Coherent biography, multiple names, values, education journey, current direction, and downloadable résumé only if later approved.

#### Now `/now`

A dated, frequently replaceable snapshot of current learning, building, following, playing, and location context suitable for public sharing.

#### Contact `/contact`

Email or private contact route, GitHub, and selected public profiles. No public comment wall in V1.

## 5. Homepage production blueprint

### 5.1 Exact module order

1. Global Navigation
2. Cinematic Hero
3. Identity Strip
4. Connecting Thesis
5. Four Signals Story Engine
6. Selected Threads
7. Life Field Notes transition
8. Now
9. Personal Journey
10. Contact and Footer

### 5.2 Module contract

#### 1. Global Navigation

Content:

- LJL monogram.
- Work, Formula 1, Gaming, Life, About.
- Language switch.

Behaviour:

- Visible and legible from first render.
- May condense after scrolling on desktop.
- Becomes a simple accessible menu on narrow screens.
- No essential destination hidden behind hover.

#### 2. Cinematic Hero

Required content:

- Ronaldo Li.
- One mind. Four signals.
- One short supporting sentence.
- Entry links to the signal system and About.
- Formal identity present but secondary.

Visual:

- Signal core / orbital lens as the main signature object.
- Pointer or scroll response on capable desktop devices.
- No autoplay video required.
- No empty full-screen spacer before content.

Fallback:

- Static high-quality composition.
- Complete text and navigation without JavaScript.

#### 3. Identity Strip

Compact identity markers:

- Jinglin Li / 李京霖.
- Systems / Strategy / Stories.
- ronaldoli.com.
- TheFakerShy.

#### 4. Connecting Thesis

Purpose:

- Explain why the four signals belong together.
- Prevent the site from feeling like four unrelated microsites.

Copy direction:

> Systems show what connects. Strategy reveals where to move. Stories make the answer worth remembering.

#### 5. Four Signals Story Engine

Each signal receives:

- A distinct color.
- A concise thesis.
- One personal proof point.
- One path to deeper content.
- One stage transformation.

Required proof points:

- Work: Cornell MEng, NUS MiM, Kopi & Co.
- F1: pace, strategy, championship context, evidence versus interpretation.
- Gaming: Final Fantasy XIV, high-end PvE, iteration, TheFakerShy.
- Life: Singapore/current chapter, technology and objects, meals/streets/conversations.

Desktop enhanced behaviour:

- A persistent visual stage changes geometry, orientation, signal color, and label as the active story changes.
- Scroll controls chapter progression, but visible buttons also allow direct selection.

Mobile behaviour:

- The four signals remain sequential and readable.
- The stage becomes smaller or appears once per signal.
- No long pinned section that traps scrolling.

Fallback:

- All four stories are visible in document order.
- Inactive content is never hidden or reduced below comfortable contrast.

#### 6. Selected Threads

Initial items:

1. Kopi & Co — Three outlets. One Monday decision.
2. Formula 1 — The result is only the beginning.
3. Gaming — From first clear to understanding.

The module must use real content summaries rather than generic placeholder cards.

#### 7. Life Field Notes transition

Purpose:

- Introduce warmth and a clear visual rhythm change.
- Demonstrate that personal life is a first-class signal.

Working categories:

- Places.
- Objects.
- Moments.

#### 8. Now

Initial fields:

- Learning — Management at NUS.
- Building — A personal home on the web.
- Following — Formula 1, on track and beyond.
- Playing — Final Fantasy XIV and selected current games.

The date must be visible. Stale content must be easy to update.

#### 9. Personal Journey

Initial journey:

- Moreau Catholic — California.
- Indiana University — Bloomington.
- Cornell University — Ithaca.
- National University of Singapore — Singapore.

The journey should support a wider-lens narrative rather than reproduce a résumé timeline.

#### 10. Contact and Footer

Include:

- Clear contact invitation.
- GitHub / TheRealFakerShy.
- Email when approved for publication.
- Ronaldo Li / Jinglin Li / 李京霖.
- Language and legal/privacy links when needed.

## 6. Component map

### 6.1 Global components

- `SiteHeader`
- `SiteFooter`
- `LanguageSwitch`
- `MobileNavigation`
- `SignalMark`
- `SectionHeading`
- `TextLink`
- `MediaFrame`
- `ArticleCard`
- `ProjectCard`
- `MotionBoundary`
- `ReducedMotionProvider`

### 6.2 Homepage components

- `HeroScene`
- `SignalCore`
- `IdentityStrip`
- `ConnectingThesis`
- `SignalStory`
- `SignalStage`
- `SelectedThreads`
- `FieldNotesPreview`
- `NowSnapshot`
- `JourneyTimeline`
- `ContactClosing`

### 6.3 Editorial components

- `ArticleHeader`
- `ArticleBody`
- `ArticleMetadata`
- `EvidenceLabel`
- `Callout`
- `Figure`
- `DataTable`
- `RelatedContent`
- `ShareMetadata`

Formula 1 articles require explicit semantic labels for:

- Confirmed fact.
- Data-backed judgment.
- Probability-based interpretation.

## 7. Design-system contract

### 7.1 Typography

Requirements:

- One primary sans-serif family with strong Latin and Chinese coverage or a deliberate Latin/Chinese pairing.
- One monospaced family for coordinates, labels, telemetry references, and metadata.
- Local or privacy-conscious font delivery preferred.
- Headings use controlled tight spacing; body text prioritises long-form readability.
- No essential label below 11 CSS pixels.

Final font files remain open until licensing, Chinese rendering, performance, and visual testing are complete.

### 7.2 Spacing and density

- Use an 8-point base rhythm with optically adjusted exceptions.
- Section height follows content and narrative purpose.
- A cinematic scene may be tall only when its scroll distance produces meaningful change.
- Avoid consecutive low-information dark sections.
- Alternate visual density, contrast, and media placement to maintain rhythm.

### 7.3 Surface hierarchy

1. Base page surface.
2. Alternate dark surface.
3. Warm light editorial surface.
4. Elevated media or interactive surface.
5. Signal-color state.

Avoid excessive cards, rounded rectangles, and dashboard-like containment.

## 8. Motion system

### 8.1 Motion levels

| Level | Purpose | Examples |
| --- | --- | --- |
| 0 — Essential state | Communicate navigation or selection | menu open, selected signal |
| 1 — Micro interaction | Confirm user action | underline, subtle shift, focus state |
| 2 — Section transition | Establish rhythm and hierarchy | stage color/geometry change |
| 3 — Hero choreography | Deliver a signature moment | signal-core rotation, lens opening, camera-like viewpoint shift |

### 8.2 Motion rules

- Motion must reveal state, relationship, or progression.
- No looping decorative animation that continuously consumes attention or battery.
- Avoid motion on every element.
- Use CSS transitions for Level 0–1.
- Use a dedicated scroll-animation layer only for Level 2–3.
- Scroll scenes must use transform and opacity where practical.
- Animation code must not be required to reveal essential content.
- Layout must remain stable before motion initialises.
- Respect `prefers-reduced-motion`.
- Reduce complexity for coarse pointers, narrow screens, low-power modes, and devices that fail capability checks.

### 8.3 Proposed signature scenes

1. Hero Signal Core
   - Controlled rotation and viewpoint shift.
   - Responds subtly to pointer position on desktop.
   - Static on reduced motion.

2. Four Signals Lens
   - Geometry, orientation, color, coordinate label, and supporting copy change by signal.
   - Scroll and direct controls stay synchronized.

3. Section Navigation State
   - Compact header state reflects the active signal.
   - Never becomes a distracting color show.

4. Light-surface transition
   - The Life section shifts from instrument-like dark space into a warmer editorial field.
   - Transition must be short and content-led.

## 9. Responsive behaviour

### 9.1 Desktop

- Full cinematic hero.
- Two-column signal story with persistent visual stage.
- Richer pointer response and section transitions.
- Maximum reading width preserved for body text.

### 9.2 Tablet

- Reduced stage scale.
- Shorter pinned durations.
- Touch-accessible direct signal controls.
- Grid compositions collapse before text becomes cramped.

### 9.3 Mobile

- Content-first single-column reading order.
- No scroll trapping.
- No essential hover states.
- Reduced geometry and shadow complexity.
- High-end feeling comes from typography, proportion, color, and transitions—not desktop effects compressed into a phone.

### 9.4 Reduced motion and failure mode

- All text and links visible by default.
- No initial `opacity: 0` for essential sections.
- Sticky scenes become normal-flow sections if the motion layer is unavailable.
- Selection controls continue to work without scroll choreography where feasible.
- External media failure does not create blank sections.

## 10. Content model

### 10.1 Shared editorial fields

```yaml
title:
slug:
summary:
signal: work | formula-1 | gaming | life
language: en | zh-CN
translationKey:
publishedAt:
updatedAt:
status: draft | published | archived
featured: true | false
heroMedia:
seoTitle:
seoDescription:
```

### 10.2 Project fields

```yaml
role:
context:
problem:
constraints:
method:
decisions:
outcome:
limitations:
tools:
collaborators:
```

### 10.3 Formula 1 fields

```yaml
event:
season:
sessionScope:
factStatus:
dataSources:
analysisCutoff:
championshipContext:
```

### 10.4 Gaming fields

```yaml
game:
platform:
region:
contentType:
progressState:
spoilerLevel:
```

### 10.5 Life fields

```yaml
place:
privacyLevel: public | limited | private
peopleReferencesApproved: true | false
```

## 11. Bilingual strategy

- English is the default public route for V1 unless later changed.
- Chinese is a first-class authored variant, not machine-translated at request time.
- Shared `translationKey` connects language variants.
- Navigation, metadata, accessibility labels, dates, and structured data must localise correctly.
- Missing translations must fall back deliberately and visibly in the owner workflow, not silently publish mixed-language pages.
- URLs should remain stable and readable; the exact locale URL pattern will be fixed during engineering bootstrap.

## 12. Technical architecture

### 12.1 Recommended production approach

- Next.js App Router.
- TypeScript with strict checking.
- Static generation for public content.
- MDX for articles and case studies.
- CSS custom properties and scoped component styles for the design system.
- CSS transitions for micro-interactions.
- GSAP ScrollTrigger or an equivalent dedicated layer only for approved signature scroll scenes.
- GitHub repository as the source of truth.
- Managed edge hosting for initial deployment, selected only after current mainland-China accessibility, pricing, custom-domain, and migration constraints are verified.

Exact framework and package versions must be verified and pinned during bootstrap rather than assumed in this blueprint.

### 12.2 Suggested repository structure

```text
personal-digital-hq/
├── app/
│   ├── [locale]/
│   │   ├── page.tsx
│   │   ├── work/
│   │   ├── formula-1/
│   │   ├── gaming/
│   │   ├── life/
│   │   ├── about/
│   │   ├── now/
│   │   └── contact/
│   ├── sitemap.ts
│   └── robots.ts
├── components/
│   ├── global/
│   ├── home/
│   ├── editorial/
│   └── motion/
├── content/
│   ├── en/
│   └── zh-CN/
├── lib/
│   ├── content/
│   ├── i18n/
│   ├── metadata/
│   └── motion/
├── public/
│   ├── images/
│   ├── fonts/
│   └── social/
├── styles/
│   ├── tokens.css
│   ├── globals.css
│   └── motion.css
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DESIGN_SYSTEM.md
│   ├── CONTENT_MODEL.md
│   ├── DECISIONS.md
│   ├── ROADMAP.md
│   └── DEPLOYMENT.md
└── tests/
```

### 12.3 Dependency discipline

- Prefer platform APIs and CSS before adding libraries.
- Do not install overlapping animation libraries.
- Do not add a client-side state library without demonstrated need.
- Keep content and public pages server-rendered or statically generated where practical.
- Isolate client components to interactive areas.
- Document why every substantial dependency exists.

## 13. Performance and quality budgets

Working targets for representative production pages:

- No blank first render.
- No layout shift caused by late motion initialisation.
- LCP target: 2.5 seconds or better at the 75th percentile under the selected measurement profile.
- INP target: 200 milliseconds or better at the 75th percentile.
- CLS target: 0.1 or lower at the 75th percentile.
- Homepage JavaScript must be budgeted by feature; scroll choreography cannot justify unrestricted bundle growth.
- Images require responsive dimensions, modern formats, and reserved aspect ratios.
- Initial hero should not require video.
- Keyboard, touch, and reduced-motion testing are release requirements.

Final budgets will be measured in the production environment rather than declared successful from local tests alone.

## 14. Privacy, analytics, and resilience

- Do not publish private contact information without explicit approval.
- Do not publish partner, family, or friend information by inference.
- Life content requires an intentional privacy review.
- Use privacy-conscious analytics only after the owner understands data collection, retention, and cookie implications.
- Optional analytics, contact, weather, F1 data, or reaction services must fail independently.
- API keys and administrative secrets never enter client bundles.
- Rate limiting and abuse protection are required before accepting public submissions.

## 15. SEO and sharing

Each public page should support:

- Unique title and description.
- Canonical URL.
- Language alternates.
- Open Graph and social preview metadata.
- Structured article or profile data where appropriate.
- XML sitemap and robots rules.
- Consistent author identity across Ronaldo Li, Jinglin Li, and 李京霖 without confusing search engines or visitors.

The homepage should establish Ronaldo Li as the primary public entity while explaining the formal identity naturally.

## 16. Production implementation sequence

### Phase A — Engineering foundation

Deliverables:

- Repository-connected application.
- Framework, TypeScript, linting, formatting, and test baseline.
- Route skeleton.
- Design tokens.
- Global typography and responsive shell.
- Initial English and Chinese content loaders.
- Canonical documentation.

Acceptance:

- Development server runs cleanly.
- Production build succeeds.
- All routes return intentional pages.
- No advanced motion yet.

### Phase B — Static responsive homepage

Deliverables:

- All ten homepage modules.
- Real initial copy.
- Desktop, tablet, and mobile layouts.
- Static signal-core art.
- Accessible navigation and language controls.

Acceptance:

- Complete without JavaScript-driven reveals.
- No unnecessary black or empty regions.
- Content order works on mobile.
- Visual hierarchy matches the approved direction.

### Phase C — Signature motion

Deliverables:

- Hero Signal Core choreography.
- Four Signals Lens transitions.
- Navigation state changes.
- Reduced-motion and capability fallbacks.

Acceptance:

- Motion communicates progression.
- No scroll trapping.
- No content disappearance.
- Performance remains within budget.

### Phase D — Rich topic pages

Order:

1. Work hub and Kopi & Co case study.
2. Formula 1 hub and article template.
3. Gaming hub and article template.
4. Life hub and note template.
5. About, Now, and Contact.

### Phase E — Launch preparation

- Content review.
- Privacy review.
- Metadata and social previews.
- Accessibility and device QA.
- Hosting selection.
- Custom-domain connection.
- HTTPS, DNS, monitoring, and rollback instructions.

## 17. Acceptance criteria for V1

V1 is ready to launch when:

- Ronaldo Li is clearly established as the public identity.
- Jinglin Li / 李京霖 and TheFakerShy are correctly contextualised.
- All four signals have meaningful first-class content.
- Homepage and core routes work on current desktop and mobile browsers.
- Reduced-motion users receive a complete experience.
- Core content works without optional APIs.
- No known blank-screen or hidden-content failure remains.
- English and Chinese navigation and metadata are coherent.
- Production build, linting, type checking, and core tests pass.
- Privacy-sensitive information has been reviewed.
- Domain, HTTPS, canonical metadata, and rollback path are verified.

## 18. Decision log update

### 2026-09-22

- Changed the primary public identity from the provisional Jinglin Li × LJL direction to Ronaldo Li, while preserving Jinglin Li / 李京霖 as the formal identity and LJL as the visual signature.
- Selected `ronaldoli.com` as the primary domain; purchase remains pending information-template approval.
- Confirmed four stable signal colors.
- Approved the V0.5 content-led visual direction as the production reference.
- Rejected artificial page length, empty black regions, and motion-dependent content visibility.
- Confirmed progressive enhancement and reduced-motion support as production requirements.
- Confirmed that advanced motion will follow, not precede, a complete static responsive homepage.
- Confirmed that the next implementation milestone is the production engineering foundation.

## 19. Immediate next action

Start Phase A — Engineering foundation.

Before writing application code:

1. Confirm or regain access to the private repository `TheRealFakerShy/personal-digital-hq` in the active workspace.
2. Inspect the repository rather than assuming it is empty.
3. Preserve any existing user work.
4. Verify current framework and package versions from official sources.
5. Initialise only the agreed production structure.
6. Add the canonical documentation derived from this blueprint.
7. Run the development server, production build, linting, and type checking.

If repository access is unavailable, do not create a competing source of truth. Prepare a clearly separated bootstrap package and reconnect it to the canonical repository before continuing substantive implementation.

## 20. Model and effort policy for upcoming work

- Blueprint and architecture: GPT-5.6 Sol High.
- Routine implementation and refactoring: GPT-5.6 Sol High; Medium for small mechanical edits.
- Complex cross-browser motion debugging: GPT-5.6 Sol High.
- One concentrated visual-direction review after the production homepage is running: GPT-6 Astra High.
- Avoid spending Astra usage on repetitive coding, package setup, or routine fixes.

