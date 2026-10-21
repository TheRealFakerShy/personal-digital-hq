# Reading companions, project reviews and mail-path verification — 22 October 2026

## Baseline

PR #44 is squash-merged at `fc070ff258d3140562aaebf82147ac0033ef87af`, tree `ebb489f15e8f9c30d69e06a570f17b995a8942aa`. Production build-info returned `fc070ff258d3`; this verifies the baseline revision, not rendering or reachability in every region. This batch continues the existing programme: enrich source-to-tool reading, improve account navigation and prepare the independent account service. It creates no public backend, real mailbox, DNS record, paid resource or new application dependency.

## Twelve reading companions

Work, F1, Gaming and Life each gain three bilingual entries inside a native disclosure, below their main content and before companion media. Every entry has a short definition, a site-specific example, a question, a local route and an external or original implementation source. This is an authored reading aid, not a replacement for the linked original material.

- Work: baselines; critical path/total float; verification and validation.
- F1: undercut; total pit loss; time/distance references in telemetry.
- Gaming: environmental windows; Fisher's Intuition prerequisites; independent attempts and fixed-probability models.
- Life: PM2.5 concentration versus PSI; UTC/named time zones; local records versus account identity.

No new race result, catch probability, patch-specific fish rule, personal achievement or outing is inferred. The probability expression explicitly requires independent, constant-probability attempts. The timing entry describes the site's existing catalogue model; target-specific bait and prerequisite details stay in the linked fish guide. The air entry explains quantities and time windows, with no new live readings or health recommendation.

Search matches Chinese/English definitions, original names and keywords within the current pillar. It uses NFKC normalisation, case folding, a 120-character bound and all-token matching; it makes no request. Native disclosures and the complete three entries remain readable without JavaScript. The quick navigator registers all twelve stable term anchors. An incoming or repeated same-page term link clears a stale search, opens the folder and entry, then focuses the summary. Unrelated fragments cancel queued term navigation.

Sources:

- The site's original service-plan reader and its PV/EV/AC explanation.
- PMI: https://www.pmi.org/learning/library/critical-path-method-calculations-scheduling-8040
- NASA: https://swehb.nasa.gov/spaces/7150/pages/16450576/SWE-028%2B-%2BVerification%2BPlanning
- F1 historical undercut analysis (2019): https://www.formula1.com/en/latest/article/jolyon-palmers-analysis-singapore-and-the-art-of-undercutting.1NgVyVsZnHTDEA9wi0s5lW (official indexed description reviewed; direct retrieval timed out).
- F1 pit-stop explanation: https://www.formula1.com/en/latest/article/anatomy-of-a-pit-stop-how-do-f1-teams-service-their-cars-in-less-than-two.5p9LNdd8XJdvP4mRsXoGsB
- OpenF1: https://openf1.org/docs/
- Existing local forecast/catalogue and its retained source guides.
- Official Fisher guide: https://na.finalfantasyxiv.com/crafting_gathering_guide/fisher/ (general status context, not a claim that international patch-specific actions match the Chinese server).
- NIST: https://www.itl.nist.gov/div898/handbook/eda/section3/eda366i.htm
- NEA: https://www.haze.gov.sg/docs/default-source/posters/haze-pm-psi-guide-a4-english.pdf
- MDN: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat
- Existing account/workspace implementation and its documented local-storage boundaries.

## Seven project reviews

Each existing short project/role archive gains a present-day review proposal and three concrete checks. These are editorial reflections grounded in the existing CV and source notes, not claims of additional historical tests or delivered results.

- Greenway: separate generated inputs from observations and identify the most useful missing measurement.
- Service planning: follow an activity through predecessors, crew assignment and completion evidence; revisit capacity in the existing solver.
- Citi Bike: hand-check bikes/docks and rental/return shortfalls before extending the incomplete implementation.
- Cherry Street: join visitor navigation to information ownership and correction of stale items.
- Zhonghuan: align the meaning/date of a status, the next responsible role and the follow-up evidence.
- Honeywell: design a comparable baseline for the CV's estimated benefits, keeping workload, time categories and utilisation definitions explicit.
- Siemens: follow a revised requirement through affected screens, product statements, acceptance and delivery consequences.

Original contribution text, numerical qualifications, source notes, the incomplete Citi Bike status and collections remain unchanged. Links continue into the existing cases, experiments and the new V&V term. The added content stays inside the existing folded project cards.

## Account navigation repair

The account page now also handles repeated same-page fragment clicks, not just an initial fragment or hashchange. A destination inside the drafts disclosure opens that disclosure before scrolling/focus. Switching account tabs cancels pending anchor movement; unrelated fragment changes also clear a queued destination. This preserves original deep links after the preceding tab reorganisation. No credential/session transport or account synchronisation is added in this batch.

## Actual mail-path regression

`deploy/waline/mail-runtime-check.mjs` starts the real pinned Waline server against a temporary copy of the verified initial SQLite schema, plus a test-only SMTP receiver bound to loopback. It uses curated environment values and reserved `.invalid` identities, never the operator's `.env`. It sends no mail to an external provider, does not provision an account host and prints no password, token or mail-link values. Child processes, sockets and temporary databases are cleaned up.

Seven checks pass:

1. A non-admin registration requires verification and sends a message to the loopback receiver.
2. The unverified reader cannot sign in.
3. An invalid verification link is rejected.
4. The actual delivered link confirms the account and enables sign-in.
5. Reusing the confirmation link cannot confirm it again.
6. Password reset sends a same-service profile link through the configured SMTP transport.
7. The link's token authorises the password change; the old password fails and the new password signs in.

The first fixture registration is the administrator and is created before the reader, consistent with the existing private-bootstrap requirement. Link origins/paths and recipients are checked before use. The receiver's permissive authentication is solely a disposable fixture; it is not production SMTP software. The regression follows the pinned upstream reset-token behaviour. It does not prove token expiry, global session revocation, public-provider delivery or browser UI behaviour.

Run from the service directory after its pinned dependencies are installed:

```sh
npm run test:mail -- --schema /absolute/path/to/the/pinned/waline.sqlite
```

The existing twelve-check standalone runtime test and production-adapter callback remain unchanged and are rerun through the browser-free logic suite.

## Public-service read-only probe

`deploy/waline/check-public.mjs` and `npm run check:public` prepare an operator check for the eventual public service. They validate HTTPS root URL shape without credentials, query or fragment, perform no sign-in or account/comment write, omit cookies, reject redirects and bound each request to ten seconds.

Four probes inspect the public API read response, sign-in CORS preflight including JSON/Authorization headers, the native login page's same-service admin reference, and the corresponding JavaScript asset's HTTP/content type. Asset URLs are pinned to the configured origin and path; an external script is never followed or executed. The CLI reports pass/fail names rather than response bodies or service records. A passing probe is explicitly **not** full activation certification: authentication, moderation, real mail, browser assets and cross-region access still need their own checks.

The probe has passed mock transport tests for success, unsafe destinations, missing auth CORS permission, external admin references, wrong MIME types and unavailable services. It has not been run against a public owner service because none is configured. It does not set EdgeOne variables or open registration.

```sh
npm run check:public -- --server https://comments.your-domain.tld --site https://www.your-domain.tld
```

## Validation boundary

Run formatting, lint, TypeScript, a fresh static export, full native-link audits and affected logic/probe/mail regressions. Browser scenarios for filtered/repeated term anchors and folded account drafts are included but unrun. The previously confirmed managed preview incompatibility remains unresolved; this batch does not start an alternative preview or change the working Next.js application to compensate. Visual/device QA and actual public email/registration remain outstanding.

Preserve all original public binary identities and the existing owner-only brand boundary. The inherited local-private-archive assertion remains excluded because the two private files are absent in this recovered checkout, with their original remote Git identities retained.

Completed verification: formatting (474 text files), ESLint without warnings, TypeScript, a fresh 82-target production export, 87 applicable Node/static checks, 75 browser-free logic checks and seven actual loopback SMTP checks passed. The full native-link audit passes unchanged. All 21 public binary identities are preserved and the private brand downloads remain absent. No public account service or real mailbox was activated.
