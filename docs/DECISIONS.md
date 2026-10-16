# Decision Log

This file records durable product and technical decisions. New entries should include date, status, context, decision, and consequences.

## D-001 — Hybrid public identity

- **Date:** 2026-09-21
- **Status:** Superseded by D-011
- **Decision:** Use **Jinglin Li × LJL** as the public identity.
- **Consequences:** Full name supports clarity and searchability; LJL provides a compact personal mark. Brand work must keep them coherent rather than creating separate personas.

## D-002 — Four equal homepage dimensions

- **Date:** 2026-09-21
- **Status:** Superseded by D-013
- **Decision:** Career/projects, Formula 1, gaming, and life receive equal conceptual prominence in the homepage first screen.
- **Consequences:** The information architecture must prevent professional material from swallowing the personal dimensions while still serving recruiters and collaborators clearly.

## D-003 — Static-first architecture

- **Date:** 2026-09-21
- **Status:** Accepted
- **Decision:** Use static generation wherever practical and add runtime services only for a concrete requirement.
- **Consequences:** V1 can remain fast, portable, inexpensive, and easy to operate. Dynamic features require an explicit architecture decision.

## D-004 — GitHub is the source of truth

- **Date:** 2026-09-21
- **Status:** Accepted
- **Decision:** GitHub is the long-term source of truth for code, durable content, and project documentation.
- **Consequences:** Important decisions must not live only in chats or deployment dashboards. Secrets and private personal data remain outside Git.

## D-005 — Implementation stack

- **Date:** 2026-09-21
- **Status:** Accepted
- **Decision:** Use the Next.js App Router, strict TypeScript, static export, and file-based MDX. Keep pages server-first and avoid an animation runtime until a concrete interaction requires one.
- **Consequences:** The initial site is configured to emit portable static files, supports explicit English and Simplified Chinese URLs, and keeps the shell server-first. Successful output and hosting compatibility must be demonstrated by the quality gates rather than assumed.

## D-006 — Production hosting is not ChatGPT Sites by default

- **Date:** 2026-09-21
- **Status:** Accepted
- **Decision:** Do not assume ChatGPT Sites is the production environment.
- **Consequences:** Production deployment will be chosen through a China-aware evaluation. ChatGPT Sites may be used only if explicitly selected for a separate preview or experiment.

## D-007 — Mainland China access is a first-class deployment criterion

- **Date:** 2026-09-21
- **Status:** Accepted
- **Decision:** Production options must be evaluated with real mainland China accessibility and performance evidence.
- **Consequences:** No global hosting vendor is treated as a mainland China SLA by assumption. ICP filing, mainland infrastructure, Hong Kong/global regions, DNS, third-party assets, and compliance are evaluated before launch.

## D-008 — Control early operating cost

- **Date:** 2026-09-21
- **Status:** Accepted
- **Decision:** Prefer low fixed cost and low operational burden during the initial phases.
- **Consequences:** Avoid an always-on server, database, CMS, or paid SaaS until usage or features justify them. Cost control must not prevent future portability.

## D-009 — Preserve a path to dynamic features

- **Date:** 2026-09-21
- **Status:** Accepted
- **Decision:** The initial static architecture must allow later addition of accounts, comments, APIs, search, and other dynamic functions.
- **Consequences:** Stable content IDs and integration boundaries are required. No dynamic provider is selected yet.

## D-010 — Foundation before deployment

- **Date:** 2026-09-21
- **Status:** Accepted
- **Decision:** Complete repository verification and foundation documentation before scaffolding or deployment.
- **Consequences:** This initial repository state contains documentation only. There is no website deployment or ChatGPT Site.

## Open decisions

- defensive domain registrations;
- final information architecture and route labels;
- visual direction and typography;
- production hosting and DNS;
- analytics and privacy posture;
- contact mechanism;
- media storage;
- search implementation;
- conditions for accounts and comments.

## D-011 — Public identity and domain

- **Date:** 2026-09-22
- **Status:** Accepted
- **Decision:** Use Ronaldo Li as the primary public identity, Jinglin Li / 李京霖 as the formal identity, LJL as the visual monogram, TheFakerShy as the gaming identity, and `ronaldoli.com` as the canonical domain.
- **Consequences:** Metadata and interface copy use this hierarchy. Domain registration, DNS, and deployment remain outside Phase A.

## D-012 — Bilingual URL model

- **Date:** 2026-09-22
- **Status:** Accepted
- **Decision:** English occupies unprefixed canonical routes and Simplified Chinese occupies matching `/zh/` routes.
- **Consequences:** Each language is directly linkable and indexable. Initial route content has a complete counterpart rather than silently mixing locales.

## D-013 — Four signal system

- **Date:** 2026-09-22
- **Status:** Accepted
- **Decision:** Use Work & Learning, Formula 1, Gaming, and Life & Notes as equal editorial signals with the approved color tokens.
- **Consequences:** Navigation and the homepage preserve equal prominence. Color supports labels and structure but never carries meaning alone.

## D-014 — Canonical Formula 1 route

- **Date:** 2026-09-22
- **Status:** Accepted
- **Decision:** Use `/formula-1` and `/zh/formula-1` as the public Formula 1 routes; do not expose `/f1` as a second canonical route.
- **Consequences:** Navigation, metadata, the sitemap, documentation, and tests use the descriptive route consistently.

## D-015 — Static profile pages and public contact boundary

- **Date:** 2026-09-23
- **Status:** Accepted for Phase D2
- **Decision:** About is an identity-and-method map, Now is an explicitly dated and manually reviewed static snapshot, and Contact uses the public GitHub profile `TheRealFakerShy` as its only channel.
- **Consequences:** One typed localized snapshot feeds both homepage and Now. No live status, form, private contact detail, availability claim, response promise, or runtime locale fallback is introduced. D3 detail content remains deferred until truthful, privacy-reviewed representative material exists.


## D-016 — Public profile routes and an illustrative static tool

- **Date:** 2026-10-15
- **Status:** Accepted for the profile/Gaming review batch
- **Decision:** Extend D-015's public-channel boundary with the user's explicitly supplied LinkedIn URL. Reuse authored public-profile links across Home, About, and Contact; retain the uploaded CVs as the source of existing biography. Add a local, illustrative probability experiment to the first Gaming article.
- **Consequences:** LinkedIn and GitHub have distinct visitor purposes. No private contact details, public CV download, embedded social SDK, live game data, backend, or operating cost is introduced. The probability model must remain explicitly hypothetical and useful without JavaScript. This supersedes the GitHub-only channel choice in D-015, while preserving its other boundaries.

## D-017 — Brand frame, local appearance, and visitor observatory

- **Date:** 2026-10-16 (Singapore)
- **Status:** Accepted for the brand/navigation review batch
- **Decision:** Use an original vector LJL mark and a shared floating navigation frame. Keep language, appearance, and public social links independently discoverable. Offer Light mode / Dark mode / Auto, localized as 浅色模式 / 深色模式 / 自动. Auto follows the device's color-scheme preference, including a device-managed schedule; it does not guess sunrise or ask for location.
- **Consequences:** A small head initializer resolves appearance before paint. Manual preference is browser-local, with storage-denied and cross-tab handling. Static CSS supplies automatic appearance without JavaScript. All existing content and canonical routes remain available.
- **Visitor clock:** Read the browser's IANA time zone and clock locally. Compare with the explicitly configured `Asia/Singapore` reference zone, not the owner's live position or presence. Compute current offsets with Intl for DST and fractional-hour zones. No external request or geolocation is needed for clocks.
- **Weather:** Only an explicit visitor button requests browser geolocation. Send coordinates rounded to two decimal places directly to Open-Meteo, without credentials/referrer. Keep results in component memory; no location enters site storage or a site backend. One successful request per mounted component, no polling, bounded location/network timeouts, denied/unavailable states, and visible attribution. No API key, subscription, database, or paid service is added.
- **Operating boundary:** Open-Meteo's free endpoint is for non-commercial use and is quota-limited without an uptime guarantee. Review before introducing commercial services or substantial traffic. Weather failure does not affect the static site, clocks, navigation, or appearance.

## D-018 — Separate automatic appearance sources and default IP weather

- **Date:** 2026-10-16 (Singapore)
- **Status:** Accepted for the daylight/contrast review batch
- **Decision:** Preserve Light/Dark/Auto and expose three explicit Auto sources: system preference, browser-local 07:00–19:00 schedule, and calculated sunrise/sunset. New visitors default to the local schedule. Manual themes always win; preferences persist and synchronize across tabs. Unknown solar location falls back to the named local schedule.
- **Sun calculation:** Pin SunCalc 2.1.1, calculate locally with an explicit civil-day UTC offset, and handle polar day/night. IP-estimated coordinates or the visitor's permitted device location determine sunlight; a time-zone identifier alone does not determine geographic sunrise. No additional solar API, server, key, or subscription is needed. Include the package's BSD notice in public/licenses/suncalc.txt.
- **IP weather:** The user explicitly requested default IP-based city/weather. A browser GET to ipwho.is estimates the city, then Open-Meteo supplies modelled weather for rounded coordinates. Display city plus IP-estimate provenance; do not retain or display the raw IP. Requests omit credentials/referrer. Share and deduplicate work across header/footer, cache only coarse IP city and weather in sessionStorage for 30 minutes, and apply a five-minute failed-IP cooldown. Weather 403/429 responses get a five-minute backoff.
- **Device override:** Keep explicit browser geolocation. Denial preserves any IP estimate, including a lookup still pending. Device coordinates are rounded before weather use and never written to the site cache. Changing location invalidates stale requests. This supersedes D-017's opt-in-only weather rule and its no-location-storage statement specifically for coarse IP estimates.
- **Wording:** Use Your time / Ronaldo’s time and 你的时间 / Ronaldo 的时间. The owner's configured zone remains Asia/Singapore; this is not a live location feed.

## D-019 — Owner-only identity assets and a portable strategy desk

- **Date:** 2026-10-16 (Singapore)
- **Status:** Accepted for the strategy review batch
- **Decision:** Remove public LJL kit, standalone mark, and brand-board downloads at the owner's request. Preserve originals in `design/brand/` in the private repository; retain the inline site mark and public favicon. Keep Kopi evidence downloads available.
- **Strategy:** Publish a bilingual Hungary 2019 study grounded in FIA/F1 reports. Keep documented history separate from the deterministic teaching model. Its equal-pace stay-out baseline, linear advantage trend, constant traffic cost, and omitted race factors must remain visible. A crossing is a time catch, never a promised pass or win.
- **Portability:** The desk runs entirely in the browser with no additional dependency, backend, paid service, telemetry feed, or social embed. Versioned URL fragments encode only validated numerical inputs. CSV export includes assumptions and model boundaries. Static content, default results and the lap table survive without JavaScript.

## D-020 — Progressive reading guides and comparable strategy scenarios

- **Date:** 2026-10-16 (Singapore)
- **Decision:** Add native chapter links to the three published details. Browser enhancement adds scroll-position progress and the current section, with requestAnimationFrame-coalesced measurements and ResizeObserver cleanup. Progress describes page position, not proof of reading. Without JavaScript, links remain available and the indicator says INDEX.
- **Comparison:** Pin the current strategy as A and continue exploring B. Initial gap and remaining laps are always common to both; A retains its pit, pace, trend and traffic assumptions. The two curves use one scale and distinct patterns as well as colors. A relative-time gain is not an overtaking or win probability.
- **State:** v1 scenario links remain valid; v2 links carry both full inputs. Native chapter fragments preserve the latest valid scenario and local edits. Invalid, duplicate, partial, nonfinite or off-step numeric inputs are rejected. CSV exports include both sets of assumptions and comparable rows when a reference is pinned.
- **Sharing:** Six committed 1200 × 630 article cards provide bilingual Open Graph and Twitter large-image metadata. An optional Playwright authoring script renders original code-native artwork and the existing LJL mark. Hosting does not require a browser, font service, paid API or runtime image generator.

## D-021 — Curated context exits, a signal atlas, and event-driven motion

- **Date:** 2026-10-16 (Singapore)
- **Decision:** Localize the fish name as Skyfrond in English and 碧空之心 in Chinese. Provide a direct named-item link and a curated context dock, separating item identity, a community tracker, Chinese resources and an official introductory guide. F1 gets a historical source and an official pit-lane explainer. Links open a separate tab, disclose that behavior, and never load third-party scripts or embeds on this site.
- **Discovery:** `/explore` and `/zh/explore` share one published-content inventory with related reading. Only the three published stories are included; filters do not imply unpublished case studies. Existing approved share images are reused locally.
- **Experiment:** Add a 6 × 7 pit-loss/initial-pace sensitivity table, retaining current initial gap, trend, traffic and horizon. Cells display final relative-time projection and can apply two inputs to the current/B scenario. Fixed A remains intact. A break-even calculation exposes the model's threshold; none of this estimates win probability or calibrated telemetry.
- **Motion:** Native scrolling remains in control. Visible scenes receive scroll-coalesced progress values and ornamental depth; headings remain readable, and essential content is never gated on reveal. IntersectionObserver/ResizeObserver and listeners are cleaned on route changes; hidden pages stop updating and reduced motion removes enhancement state. Existing homepage/About controllers keep their ownership.
- **Cost:** No new dependency, paid service, live data feed or runtime external-content request is added.


## D-022 — Public CV reading and purposeful interaction (16 October 2026)

- **Decision:** Honor the owner's explicit authorization of both 20260806 CVs through four statically exported edition/interface routes and About entry cards. Use sanitized local page previews plus full extracted text, find/highlight, internal page navigation, bounded zoom and native/fullscreen fallback. No direct CV download control or original PDF endpoint.
- **Consequences:** This supersedes the earlier CV-not-public boundary for the two named documents only. Personal email/phone are omitted; claims and expected dates retain original wording and source-date disclosure. Preview/text remain saveable, with no DRM promise. Eight page assets total about 2.1 MB; only the first page is eager. No PDF SDK, backend, account or service fee.
- **Editorial rule:** On Chinese surfaces, use confirmed/common Chinese names first and optional English at first mention; expand unfamiliar acronyms in context. Preserve brand/product originals when no reliable localized name is established. Treat primary-source naming as a source check rather than inventing transliterations.
- **Interaction rule:** Extend existing teaching content through explicit choices and inspectable assumptions. The decision room compares three authored stress conditions with no probabilities, and transfers exact assumptions to the existing desk. Official third-party audio is opt-in and always accompanied by a persistent external path. Brand-kit distribution remains owner-only.
