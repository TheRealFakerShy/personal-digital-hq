# Public content sources and attribution

## UpClose team concept — 29 October 2026

Source: the owner-supplied `BMS5513_Group_5_Final Report.pdf`, 32 pages, received 29 October Singapore time. The cover identifies Jinglin Li as one of seven team members. The case presents research and design as team work; it does not assign individual ownership to sections absent a contribution record. No student numbers, other team members' identities, respondent-level records or full PDF are published.

The report's fieldwork ran 19–24 October 2026. All 69 submissions were retained; the prior-first-hand-insight item had 68 valid answers because one response was blank (§1.2, Appendix 2.2, pp. 24–25). The sample contains six people aged 18–20, 58 aged 21–26 and five aged 27 or older, so it is not described as 69 respondents all within the proposed 16–26 target. Findings are exploratory convenience-sample descriptions, not population estimates or observed adoption.

Counts follow Appendix Tables A2.2–A2.7, pp. 26–31. In particular, six of 68 did not know whom to contact and three of 68 tried without a response: 8.8% and 4.4%. A body-text approximation of 4.3% is not reused. The report's broader 19.1% claim about never obtaining first-hand insight is not repeated because the underlying response categories include people who had not needed it. AI Comfortable is kept separate from Only with my approval. Multiple-response percentages retain their own denominators and are not normalized to 100%.

Programme durations follow §2.1, p. 10: Sprint 2 days × 3 hours; Deep Dive 3 weeks × 2 hours; Reform 12 weeks × 1 hour. Preferred-format counts follow Table A2.4, p. 28: 26, 30 and 13 respectively. Preference is not presented as measured effectiveness.

The six-stage illustration, evidence-reading interface and conversation brief are authored website extensions. The brief has no mentor, recruitment or submission backend; entered text stays on the current page until copied/downloaded and is cleared on refresh. The external MVP URL is the link supplied in the report; the research browser could not inspect it, so no current service or signup availability is claimed. The related Life note is a newly authored reflection on the report, dated 29 October, not an invented account of an interview, job offer or user study.

Reviewed: 15 October 2026. PR #9 is merged and its production routes were checked on 15 October. The next profile and Gaming batch remains a preview until merge.

## About

The user supplied English and Chinese CVs dated 6 August 2026. Public summaries use their education, role descriptions, and dates. The NUS degree remains expected December 2026. Four roles are selected rather than presented as an exhaustive CV.

The initial biography release omitted the PDFs, direct contact details and internal improvement estimates. On 16 October 2026 the owner explicitly authorized both complete 20260806 CVs for online reading. The public reader now includes their original experience and estimates, with their original qualifications (internal estimates / expected dates), and removes the contact line containing email and phone. The original PDFs are not served. See the public-reader source record below.

## Kopi & Co

Keep three sources distinct:

1. The user's personal prototype branch: fixed 504-row synthetic outlet-week dataset, analytical rule design, audits, bounded AI corrections, and presentation/prompt framing. These contribution statements come from the user's September prototype discussions and October portfolio review.
2. The eight-member Group 1 final submission: the final three-screen interface and presentation. This is shared team work.
3. The later managerial problem-solving reflection: retrospective analytical frameworks are not attributed to the original sprint without contemporaneous evidence.

The HTML supplied on 15 October was parsed directly: **3,024 records, 22 fields, 42 outlets, 12 weeks, six product categories**, with **28 Singapore, seven Johor Bahru, seven Kuala Lumpur** outlets. The product records repeat outlet-level totals; they are not 3,024 distinct outlet-week observations. Outlet IDs differ from the personal branch; the final dataset must not be described as a simple extension of the same CSV.

Screenshots are captured from the supplied final HTML. The HTML, original group presentation, full prompt log and AI declaration remain outside public assets. No client engagement, adoption, commercial return, or causal improvement is claimed.

## Now

The 15 October snapshot records the final regular semester at NUS, ongoing case documentation, Formula 1, and Final Fantasy XIV. It is a manually dated editorial snapshot, not live presence or location tracking.

## Efficient release workflow

Group closely related, verified changes into one preview release. Run the quality gate once, then repeat only checks affected by actual failures or subsequent edits. Keep production merge as the user's final release action. Record the exact reviewed commit and distinguish local browser validation from host-level deployment verification.

## Public profiles and About motion

The user explicitly supplied and authorized `https://www.linkedin.com/in/jinglin-ronaldo-li/` on 15 October. Home, About, and Contact share one typed public-profile configuration. LinkedIn is the professional-conversation route; GitHub is the projects-and-code route. The private website repository is not promoted as a contact destination.

LinkedIn returned HTTP 999 during review. No inaccessible profile fields, endorsements, employment updates, or inferred identity matches were copied. The existing uploaded CVs remain the source for biographical summaries. No LinkedIn SDK, tracking embed, scraping dependency, or new runtime service is added.

About section motion progressively enhances visible content and respects reduced motion, preference changes, and route cleanup.

## Gaming: windows and chance

The first bilingual Gaming detail is based on the user's prior first-person Chinese-server FFXIV account: 碧空之心 took at least five or six windows; the successful target catch came immediately after the prerequisite and intuition trigger. It does not publish a complete character history, account assets, housing location, or other players' identities.

The probability experiment is an illustrative constant-probability, independent-window model: `P(at least one success) = 1 - (1 - p)^n`. The initial 20% parameter is hypothetical, not a measured or inferred game catch rate. Percentile window counts are rounded up. A personal success story does not calibrate the model. The interface states these limits beside the controls and retains a labeled fixed example without JavaScript.

No game API, proprietary game imagery, additional dependency, backend, or paid service is introduced. Future game-mechanics guides or current patch-specific claims need separately verified sources.

## Brand, appearance, and visitor observatory — 16 October 2026

The user explicitly requested logo design, richer navigation, separate language selection, light/dark/automatic appearance, social icons, visitor/reference clocks, and optional location/weather. The logo is an original code-native vector construction using the established LJL identity. `lib/brand.ts` is the path source for the component, ink/paper/favicon assets, and presentation board.

No visitor location is inferred from a time-zone label. Singapore is an editorial reference, not a live owner feed. Browser time is not a trusted time service. Native Intl handles local calendar dates and current offsets; tests cover Singapore, Kathmandu, and New York summer/winter dates.

Technical sources checked on 15–16 October:

- MDN prefers-color-scheme: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme
- MDN Intl.DateTimeFormat: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat
- Open-Meteo forecast/current weather docs: https://open-meteo.com/en/docs
- Open-Meteo pricing and use limits: https://open-meteo.com/en/pricing and https://open-meteo.com/en/terms

Weather is labeled as modelled conditions and shows the provider's local update time. Attribution stays adjacent to the opt-in control. Browser tests simulate location and provider responses, never the reviewer's real position. The live API request timed out in the review environment; deployment-network connectivity remains a preview check. Denied permission, provider HTTP error, and no-JavaScript behavior are covered.

PR #10 is squash-merged and production Home, Gaming detail, and Chinese Contact returned HTTP 200 with the expected content before this batch. This brand/navigation batch remains subject to preview review and merge.

## Daylight, IP weather, public downloads, and contrast — 16 October 2026

This revision responds to the user's merged-PR #11 feedback. Production Home returned HTTP 200 with the LJL favicon and observatory before editing. Existing system preference behavior was verified against MDN; Apple's Auto appearance can follow Night Shift scheduling or sunrise/sunset, so device-following and location-based scheduling are related but distinct choices.

Additional technical sources:

- Apple Appearance settings: https://support.apple.com/en-au/guide/mac-help/mchlp1225/mac
- SunCalc API and civil-day/polar conventions: https://github.com/mourner/suncalc/blob/master/README.md
- ipwhois.io free endpoint/CORS/limits: https://ipwhois.io/documentation

Use SunCalc 2.1.1's typed API, with its redistribution notice retained. Browser tests cover the local 07:00 boundary, Singapore dawn before 07:00, polar summer/winter, manual priority, and a missing-city fallback. Sunlight is an astronomical estimate for the chosen coordinates, not a claim about clouds, terrain or observed brightness.

Both ipwho.is and Open-Meteo returned HTTP 200 with Access-Control-Allow-Origin: * during live HTTP checks using the production Origin header. Earlier timeouts were also observed, so the site retains loading/error states, timeouts, caching and rate-limit backoff. The free IP endpoint is quota-limited (including a shared website allowance for CORS traffic) and does not guarantee uptime. No account/key/payment is configured.

Public download archives include only existing public assets: the LJL brand files plus a bilingual README, and the three already-published Kopi screenshots plus source/attribution notes. The latter distinguishes team interface work, the user's analysis/testing/presentation, synthetic data, and the personal/final prototype branches. Original submitted HTML, declarations, prompt logs, full CVs and unrelated photos are excluded. Archive contents and integrity were inspected, and the browser download and case viewer were exercised.

A focused Library/history lookup did not identify a definite group photograph for this website. No substitute group image was invented or published. A concrete photo/file selection can be integrated later under the user's new media-publication direction.

Contrast refinements retain the palette but strengthen functional outlines, muted copy, metadata sizing, chart bars, orbital strokes, and active navigation. Life's atmospheric gradient now sits behind stable reading surfaces; Kopi's paper labels and dark-background evidence label use separate appropriate accents. Rendered text contrast is inspected after transition settling, with responsive visual checks; this is not a blanket accessibility certification.

Final rendered-text spot audit: 40 page/theme combinations (ten surfaces, both languages, both materials) were scanned after transition settling, with no remaining flagged text/background pairs under the audit's 4.5:1 normal-text and 3:1 large-text thresholds. The audit composites solid ancestor backgrounds and is supplemented by visual review for gradients, so it is deliberately narrower than an automated WCAG conformance claim.

## Hungary 2019 study, strategy desk, and brand boundary — 16 October 2026

Primary sources read for this batch (both published 4 August 2019):

1. FIA race report: https://www.fia.com/news/f1-hamilton-defeats-verstappen-tight-strategic-battle-hungary — Verstappen's lap-25 hard-tyre stop, Hamilton's lap-31 first stop, lap-48 second stop for mediums and approximately 19-second rejoin gap, lap-67 pass and eventual win.
2. Formula 1 driver account: https://www.formula1.com/en/latest/article/i-was-on-the-limit-all-the-way-says-hamilton-after-thrilling-hungarian-gp.3Dm7RunbvvpnUJM6Z17gz9 — Hamilton's account of brake cooling and passing difficulty.

The article paraphrases a small set of facts with numbered source links; it does not reproduce photographs, timing datasets, quotations or team graphics. Its interpretation is original editorial reasoning. Defaults are explicitly synthetic assumptions, not fitted race data: initial gap 2 s, pit loss 20 s, first-lap advantage 0.7 s, advantage growth 0.04 s per elapsed lap, 22 remaining laps, no traffic cost. The model has no connection to the actual 2019 lap times, despite the article's historical inspiration. Negative projected gaps continue relative-time arithmetic and do not predict overtaking.

The owner's new instruction supersedes the earlier public brand archive decision. Distribution files were moved from `public/` to private-repository `design/brand/`; export checks verify absence of the old endpoints. The site mark/favicon and the already-authorized Kopi archive remain. No private biography, location, or unpublished project submission was added.

Validation: build, TypeScript, ESLint, formatting, 25 static checks and 68 Playwright checks passed. New checks cover the strategy arithmetic, hostile/partial shared inputs, current-parameter CSV export, restored scenario links, keyboard controls, manual replay, reduced motion, no-JavaScript results/table, brand endpoint removal, localized reading paths, and 360–1440 px layouts in both materials. A settled-text contrast spot audit of 16 page/theme combinations (F1, About, Kopi and Gaming in both languages and themes) reported no flagged pairs; solid-background compositing is not a full accessibility certification. Desktop/light/dark and Chinese mobile screenshots were reviewed.

## Reading, comparison and sharing — 16 October 2026

PR #13 was confirmed squash-merged before this batch; its tree is the source baseline. No new biography, race facts, user photo or external dataset was introduced. The existing approved Kopi, F1 and Gaming texts supply the guide labels and card copy. Their publication and attribution boundaries remain in force.

The strategy model itself is unchanged. Comparison makes the initial deficit and lap horizon common and retains the pinned performance assumptions. Share links carry numerical inputs only, in the URL fragment; reading position is transient and never written to storage. Existing v1 links remain supported. Six share-card PNGs are generated offline from original HTML/SVG geometry and the public favicon, without third-party photos or game artwork. CJK fonts are used by the authoring environment and are not redistributed.

Validation for this batch: formatting, ESLint, TypeScript and static export passed; 27 static checks and the final full 79-test Playwright suite passed. Checks include chapter-target clearance and keyboard jumps, scroll-state/route cleanup, no-JavaScript navigation, reduced motion, shared-horizon comparison arithmetic, v1/v2 restoration, native-fragment state preservation, dual CSV export, and responsive layouts from 360 to 1440 px in both languages/materials. A timing race in the existing pointer test was fixed by waiting for the motion controller's advertised ready state before sending the pointer event. Six actual PNGs were inspected and their dimensions, localized metadata and exported availability verified. The settled solid-background text spot audit reported no flagged pairs across 16 page/theme combinations with a pinned comparison visible; this is not a complete accessibility certification.

Final visual follow-up: scoped the reading navigation's flex order so the global compact-header nav rule cannot move its back-to-start control before the chapter list. Added a direct geometry assertion at every tested width and rebuilt/reran all nine reading/comparison checks successfully. This final CSS change is scoped to the reading guide; the full-suite result above preceded it.

## Skyfrond identity and external exploration — 16 October 2026

PR #14 is squash-merged. The live English Gaming route returned HTTP 200 and contained its reading-guide markup before editing. Main's tree matches the delivered reading/comparison batch.

The user explicitly supplied `https://fish.ffmomola.com/#/wiki/fishing/spot/315/fish/52009`. Retain this exact deep link. The English community item page `https://ffxiv.consolegameswiki.com/wiki/Skyfrond` was read and identifies Skyfrond. Independently, the Fish Tracker's own public application data (`js/app/data.js?7.55_20260908_0153` and `js/app/fish_info_data.js?7.55_20260728_0944`) contains item ID 52009, `name_en: Skyfrond`, and location 315. This connects the provided item/spot to the English identity without inferring a translation from a similar fish name.

The Chinese wiki's indexed fishing log includes 碧空之心. Automated direct reads of its named-item page and the fish.ffmomola.com app returned 403 in this environment. The former is linked as the named community item page and the latter is retained as the user's exact supplied route; no unseen wiki text or current fishing-window rate is reproduced. The tracker is linked at its verified homepage with an explicit instruction to search Skyfrond; no unverified query-parameter deep link is invented.

Official newcomer background was read at `https://na.finalfantasyxiv.com/crafting_gathering_guide/fisher/`. F1's additional context comes from the official 15 November 2024 F1 Explains article with Bernie Collins: `https://www.formula1.com/en/latest/article/f1-explains-what-goes-on-inside-an-f1-pit-lane-with-strategy-guru-bernie.6w7WwASefNkk5nZ2IIDqLG`. Existing FIA/F1 race sources remain attached to the historical case. External source labels describe the destination rather than implying endorsement or a live guarantee.

No new personal facts, project hosting claims, private submissions, game assets or photographs are published. LJL distribution files remain outside the static export. The atlas reuses existing approved share cards; all sensitivity inputs remain illustrative.

Validation: formatting, ESLint, TypeScript, static export and 30 static checks passed. The 91-check browser suite passed 90 checks initially; its sole failure was the existing assertion that the last Gaming chapter was still the learning section. The chapter list now ends at the new field guide; that expectation was updated and its focused rerun passed. New checks cover localized fish links/new-tab labeling, atlas filtering and locale transitions, map arithmetic/keyboard application with fixed-A preservation, scene progress/route cleanup/reduced motion, no-JavaScript content and 360–1440 px layouts in both languages/themes. Desktop and mobile screenshots were reviewed. A settled solid-background text audit of 24 page/theme combinations reported zero flagged pairs; gradient/transform visuals were additionally reviewed, and this is not a blanket accessibility certification.


## Public CV reading editions — 16 October 2026

Explicit owner request: publish both previously supplied CVs for reading, preferably without a simple download control. Exact originals were retrieved by filename, materialized, extracted, and visually inspected (four pages per language):

- `Jinglin_Li_CV_20260806.pdf` SHA-256 `107599479a3cdf69749b8e3d5e64e94a87ecdd325330a333fe4914c913fedcf3`.
- `李京霖_中文简历_20260806.pdf` SHA-256 `d2583f775465046dc508a04aa821c0e5e4eee6cc97cee9ddb54c3308a5545085`.

`public/cv/` contains eight locally rendered WebP pages, not the originals. `lib/cv-pages.json` contains text extracted from the same clean derivative. Both remove the complete direct-contact line; the name, LinkedIn, experience, claims and source dates remain. The edition date is visible on all reader routes; the original expected NUS completion date is not silently changed. No new autobiographical material was inferred from other conversations. Full original PDFs and intermediate derivatives remain outside the repository. `scripts/prepare-cv-preview.py` fails closed if the expected contact-line/page structure changes; regeneration requires the original files and a fresh visual/privacy check. PyMuPDF/Pillow are authoring tools, not site runtime dependencies.

Reading previews are not DRM: visible images and text can be saved technically. No native PDF browser toolbar, PDF SDK, Adobe account, obvious CV download action or additional runtime provider is introduced. Layout mode retains the original typography on white paper in both themes; text mode follows the site theme, supports find/highlight and screen readers. All four pages and full text survive without JavaScript.

## Chinese names and F1 companion — 16 October 2026

University names across Chinese Home, Work, About, Now and the Kopi introduction use the owner-supplied Chinese CV names (康奈尔大学、新加坡国立大学、印第安纳大学伯明顿分校); English remains unchanged. Moreau Catholic retains its original name rather than inventing an unverified Chinese school name.

Chinese race prose uses 维斯塔潘 and 汉密尔顿; first mention pairs the full Chinese name with English. Verified against Honda China's own F1 history (`https://www.honda.com.cn/F1-history.html`) and its Max Verstappen announcement (`https://www.honda.com.cn/news/20221010_1.html`); the official F1 Store also uses 刘易斯·汉密尔顿 / 马克斯·维斯塔潘. FIA and DRS are expanded in the Chinese article. Bernie Collins has no newly asserted Chinese transliteration; her former Aston Martin strategy role is explained.

The official F1 article already linked in the context dock identifies the 15 November 2024 F1 Explains episode with Bernie Collins. Episode identity is independently matched on its publisher feed and Apple Podcasts:

- `https://audioboom.com/posts/8607911-inside-the-f1-pit-lane-with-bernie-collins`
- `https://podcasts.apple.com/us/podcast/inside-the-f1-pit-lane-with-bernie-collins/id1683133020?i=1000677022318`
- Apple's embed documentation: `https://podcasters.apple.com/support/5619-apple-podcasts-embed-player`.

The player is requested only after a visitor clicks, has no autoplay permission, can be removed to stop it, and has a persistent external episode link. The research fetcher could not load the embed endpoint itself; real playback and regional availability remain a deployment/browser check, not a claimed test result. The authored copy is a brief contextual introduction, not an episode transcript or downloaded audio.

The decision room shares the existing deterministic strategy model. Three conditions have explicit assumptions and no assigned probabilities. No real race telemetry, win likelihood or unseen author experience is fabricated.


## OCBC transformation case and two-site rehearsal — 7 November 2026

Primary source: owner-supplied `OCBC_Group1_Final.pdf` (18 slides, supplied 2 November 2026). The PDF, not the earlier draft modules or interactive HTML, governs this edition. Slide 2 credits the owner and two teammates jointly with Initiative 1 (slides 3–7). The full original, contribution table and teammate identities are not published. BMS5121 course context was supplied by the owner. This remains a course proposal, without claimed implementation, grade or bank endorsement.

Bilingual `/work/ocbc` gives a selective reading: three initiative mechanisms (4, 9, 13), five branch-site tests and service workflow (5), annual model/proxy/conditional values and separate disposal cash (4, 6), staged funding and month-17 conditions (7), plus wider team context (8–18). S$136m pricing, S$0.47m branch proxy and S$66m conditional credit effects retain distinct bases. S$25.94m disposal scenario excludes tax and is never added to recurring contribution. Quoted pricing/credit operating costs are already deducted. No new external claim about current bank performance or legal requirements is asserted.

Website additions: native process illustration; simplified constant-rate operating model; invented loss/service/retention inputs; three hypothetical presets; five review checks; 36-month trajectory; simple undiscounted payback; pinned in-page A/B comparison and Markdown export. The first preset borrows only S$470k annual expense proxy (4–6) and S$1,500k transition allowance (7). Other inputs are invented. Annual contribution = avoided expenses − lost customer contribution − added recurring service costs. Transition is paid at month 0. Tax, discounting, working capital, phasing and disposal cash are excluded. Retention ≥95%, stable service and positive contribution come from slide 7, with one year of evidence reviewed made explicit. Passing this exercise does not authorise a real investment. Pinned state lasts on the page and has a complete assumption readout/export; no new local-storage schema.

Integrated with Work entry/chapter index, mega menu, command search, Explore directory/reading catalogue, bilingual metadata, sitemap and shared discussion/reading-position identity. Original English and Chinese copy are written for each edition. Default model results and full case remain readable without scripts.


## Service Flow Lab — 7 November 2026

Original bilingual systems experiment at `/work/service-flow`, connecting the website’s OCBC service mechanism (final deck slide 5: resolved requests across teams, including repeat contacts), UpClose’s separate pilot stages and Bon Appétit’s scheduling/finite-crew discussion. These case connections are editorial interpretation. The simulation is a new fictional website extension, with no real client data, bank outcomes or claim that these parameters describe the original projects.

A custom deterministic discrete-event model implements two FIFO, non-preemptive teams: preparation then receiving; assigned requests repeat both stages exactly once. The day ends at minute 480; fixed arrivals occupy the first 420 minutes. The early-burst variant places approximately half the arrivals in the first 90 minutes. Repeat assignment is evenly spread with floor(N × percentage /100), without independent random trials. At the same timestamp all completions precede arrivals, then request IDs break ties; previously queued work retains its place. Lowest-numbered available workers take the next task. The schedule continues past closing only to show projected clearance at constant staffing.

Same-day completions and labour utilisation stop at minute 480. Completed-sample mean elapsed time is paired with unfinished counts and mean unfinished age. Fictional hourly rates: preparation S$35, receiving S$55; full-day cost = 8 × (35 × preparation staff + 55 × receiving staff). Cost per completion divides the entire planned day’s staffing cost by completions before/at closing. No after-closing costs, breaks, skills, absences, abandonment, priorities, equipment, premises or overhead are modelled. Lower rework is an external assumption; its implementation cost is not included.

Features: six controls and two arrival patterns; four paired presets; explicit-play 15-minute replay with reduced-motion stepping; exact-event cumulative-completion step chart and hourly table; keyboard request selector, focused trace on selection and complete per-request trace; parameter-preserving language switch; closing-time comparison with all pinned inputs; validated versioned parameter links; Markdown notes with pinned scenario and CSV with every current-scenario visit; copyable fallback for clipboard/download failure. Pinned state is page-local and no new backup/storage schema is added. Default results, event trace, method and cross-project reading remain server-rendered without scripts.

Integrated into Work’s OCBC entry, the three related case pages, mega navigation, command search, Explore/reading catalogue, shared discussion/reading-position identity, bilingual metadata and sitemap.


## Cross-city time workspace — 7 November 2026

Original bilingual tool at `/life/time-bridge`, connected to Life, the Singapore chapter and the City Observatory. City choices draw on the already-published Beijing/Singapore/Ithaca/Bloomington context; additional world cities illustrate time-zone comparisons. Example dates and daily availability are fictional, editable scheduling inputs, with no claim about the owner's appointments or other people's calendars.

Two to four unique cities use named IANA zones through runtime `Intl.DateTimeFormat`. A 24-elapsed-hour scan starts at Singapore midnight on the reference date. Dates are validated within 2020–2040. Starts, windows and durations use 15-minute boundaries; every occupied cell of the complete interval must be available. Local windows repeat every day, including weekends/holidays; an earlier end wraps midnight, equal endpoints mean no availability. Candidate count refers to start times, so adjacent candidates overlap. Selected endpoints retain dates and UTC offsets. Runtime time-zone data can differ by device; the tool does not claim a particular installed tzdb version.

Four presets: familiar cities; Delhi/Kathmandu/Adelaide fractional offsets; New York spring 8 March 2026 (01:30 −05:00 → 03:30 −04:00); New York autumn 1 November 2026 (01:30 −04:00 → 01:30 −05:00), each with 60 elapsed minutes. These demonstrate conversion rules, not scheduled real meetings. UTC conversion/formatting is checked with the named-zone runtime and boundary tests, including an interval whose endpoints fit but intermediate repeated-hour cells fail availability.

Calendar exports follow RFC 5545: UTC DTSTART/DTEND, UID and DTSTAMP, escaped TEXT, CRLF and byte-aware folding at 75 octets without splitting UTF-8 code points. It is a standalone event file with no attendee/organiser data. A custom title is page-local and included in downloads only, never in parameter links. Markdown carries full windows and UTC/local comparisons; CSV lists every candidate. Parameter links are versioned, validated and preserve settings across language switches. Clipboard/download failure exposes copyable content. No calendar provider access or new local backup schema.

Primary method references checked 7 November 2026: `https://www.iana.org/time-zones`; `https://tc39.es/ecma402/#datetimeformat-objects`; `https://www.rfc-editor.org/rfc/rfc5545` (§3.1 folding, §3.3.5 UTC date-time, §3.3.11 TEXT escaping). Server-rendered default comparisons and all prose remain readable without scripts. The Life chapter index gains one destination (10 Life / 49 overall); discovery, reading identity, metadata and sitemap are integrated.
