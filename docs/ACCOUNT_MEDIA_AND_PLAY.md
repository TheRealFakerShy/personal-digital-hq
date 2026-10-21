# Account organisation, companion media and original play — 22 October 2026

## Starting point

PR #43 was squash-merged at `27fa2c5480cb686fb45f46118ff5881a14a6e5bc`, tree `4fe090c2d520cdb20505ab1dec62a2315bd37ded`. Production build-info returned `27fa2c5480cb`. This checks the deployed revision, not page rendering or global connectivity.

The owner requested substantially richer content, better existing layouts, usable login/registration, an organised account page and more media/play. This batch implements native account forms against the prepared independent Waline service, reorganises the account interface, adds twelve sourced companions across four pillars, and adds a second local browser game. There is no new application dependency, video proxy, API key, paid resource or invented personal experience.

## Account interface

The first panel is now Account, with email login, registration and password-reset modes. Reading & drafts, Decision journal and Backup & transfer are separate keyboard-operable tabs. Left/right/Home/End move between tabs. Existing local panels remain exported but hidden until selected; their state is retained on switching. Incoming fragments reveal the correct panel before scrolling/focusing the target, including the existing `continue-reading`, `decision-journal` and `workspace-backup` links. Original export/import/merge and encrypted backup boundaries are preserved.

Collections have bilingual-title search, a pillar filter and six-at-a-time expansion; exports still contain the full saved ID list. Drafts live in a native disclosure. The hero is shorter, the decorative seal is smaller, and mobile tab descriptions collapse to keep sign-in near the top. No collection or backup form precedes sign-in.

### Real request contract

The front end uses the configured public `NEXT_PUBLIC_WALINE_SERVER_URL` only. There is no user-selectable credential destination or URL-fragment endpoint override. Requests use:

- registration: `POST /api/user`, whitelisted email/display name/password;
- sign-in: `POST /api/token`, email/password and optional six-digit two-factor code;
- session check: `GET /api/token` with the bearer token;
- reset request: `PUT /api/user/password`, email only.

The transport rejects unconfigured/malformed destinations before a request. Credentials are in the body/header, not the URL. Fetch omits cookies/referrers, disallows redirects, uses no-store and a bounded cancellable timeout. Passwords are uncontrolled form values, cleared after completed requests and on mode changes; they are excluded from session and workspace records. Registration requires matching 12–256-character passwords; existing shorter passwords remain accepted by the login form. CAPTCHA-enabled services can use the explicit native service-account page; this batch does not automate or bypass CAPTCHA.

A successful registration distinguishes the server's `verify` flag: where mail verification is required, the UI instructs the reader to verify before signing in. A reset success is shown only after an actual successful response. Missing SMTP and rejected requests remain failures. No email delivery has been demonstrated.

### Session and comments

A successful login is projected to object ID, display name, email and token. SQLite's numeric ID is normalised to a string; actual-service testing exposed this difference from the client type description. No server role, password or arbitrary response properties enter the saved session. A server binding accompanies Waline 3.16.1's `WALINE_USER` browser-storage key, allowing its existing comment client to read the same signed-in identity. A synthetic storage notification updates already-mounted client state; this is a pinned compatibility adapter, not a general Waline API promise. The compatibility check verifies the installed key; browser behaviour still needs integration QA.

On account-page restoration, the token is checked against the configured service before a signed-in view is shown. Invalid sessions are cleared; connectivity failures report that the state could not be checked. Storage failures keep the authenticated current-page state and warn that discussions may need a separate login. Sign-out removes this browser's session keys and informs the mounted comment client. It does not claim to revoke the bearer token globally or sign out other devices. Reading positions, drafts and backups stay local and are not account-synchronised.

### Public activation remains incomplete

The repository and production still have no configured independent public account-service URL. The default form is visibly pending and disabled, rather than generating local fake accounts. This PR therefore delivers working service integration and actual isolated API verification, **not publicly available registration**. Merging it alone will not create a database or mail service.

The remaining owner input is whether an existing Node-capable server is available and its hosting region; do not request credentials in chat. If available, use `deploy/waline/README.md`, provision the service privately, create the owner's first administrator before public registration, configure HTTPS/persistence/moderation and mail, then test proxy assets, browser account/comment flow and mainland/overseas reachability. Set the public service URL in EdgeOne and rebuild only after those checks. If no host exists, select a hosting option and its cost before creating a resource. No purchase, subscription, DNS or production environment change is made here.

## Companion media and content

Each pillar gains a three-item source shelf, an authored question per source, and a route back to its related case/tool. These are editorial reading paths, not new owner achievements or claims to have attended the external courses.

- Work: MIT system dynamics workshop; Cornell sustainable-design introduction; the already-published Kopi evidence and later decision theatre.
- F1: the official 2020 strategist feature (historical roles/procedures labelled); OpenF1 documentation; Jolpica documentation. The existing official podcast player also becomes available on the pillar.
- Gaming: existing MMW M9S and M10S guides and the fish-specific Skyfrond/Yugao entry, with role/party-convention/preparation questions. Existing raid-guide scope is preserved.
- Life: NParks' City in Nature film with a separate official background link; NASA Earth-at-night video; NEA haze information. No local air-quality values or personal trip claims are added.

Five video items use provider iframes: three YouTube and two Bilibili. An iframe is absent until explicit Load video; only one shelf video is mounted at once. Closing or switching removes it. Autoplay is off; Bilibili danmaku is off. Source links and text remain available without requesting a player. The official podcast retains its own explicit load/close control. The source cards and page index provide alternatives to scrolling every section in sequence.

The site does not fetch, cache, relay or rehost video files, and does not call a video data API. Playback is delivered by the third-party provider; its network/region/account/embedding restrictions still apply. A provider iframe is not a guarantee of free hosting forever or worldwide playback. No region restriction is bypassed. The NParks official text, MIT course page, NASA source and existing raid documents provide additional routes where available.

## Signal Circuit

The existing bilingual `/life/play` route now has a second game after One More Layer, with top-of-page game links and directory/quick-navigation discovery. No new route or discussion identity is introduced. The existing stacking game is preserved.

A four-by-four toggle puzzle flips the chosen cell and orthogonal neighbours. The goal is all lights off. Repeating a press cancels; presses commute. A deterministic UTC-date seed generates a reachable nonzero board. The initial date is a labelled fixed 22 October 2026 example; Use today changes it explicitly. There is no timer, external API, persistent scoreboard or background polling. Undo, restart, keyboard arrows/Home/End/Tab and touch are supported. The solved board remains focusable with disabled actions announced via ARIA.

Hints enumerate all 65,536 press subsets and return a minimum-press completion with a stable tie break. The interface highlights one move and reports how many remain, without applying it. An independent breadth-first search over all 4,096 reachable states supplies shortest distances; 28 dated puzzles agree and solve to zero. Double-toggle, commutativity, invalid dates/indices and the solved board are checked.

## Sources checked

- Waline public API: https://waline.js.org/api/ ; pinned installed server/core and client sources are also inspected. `PUT /api/user/password` behaviour is checked directly in pinned controller/core.
- YouTube iframe parameters: https://developers.google.com/youtube/player_parameters
- Bilibili official external-player parameters: https://player.bilibili.com/
- MIT original course/embedded video: https://ocw.mit.edu/courses/res-15-004-system-dynamics-systems-thinking-and-modeling-for-a-complex-world-january-iap-2020/resources/systems-thinking-and-modeling-for-a-complex-world-iap-2020/ (video `o-Yp8A7BPE8`; Fishbanks omission retained).
- Cornell original: https://vod.video.cornell.edu/media/DEA%3A%2BExploring%2BSustainable%2BDesign/1_dr9z93sn
- F1 original: https://www.formula1.com/en/latest/article/watch-the-insiders-guide-to-f1-strategists.6VT3445ugVd0bh85Pw5slO
- Provider documentation: https://openf1.org/ ; https://github.com/jolpica/jolpica-f1/blob/main/docs/README.md
- MMW video IDs and scope are retained from the existing source registry in `COMMUNITY_AND_RAID_DESK.md`. Direct Bilibili retrieval returned HTTP 412 in this environment; no fresh playback verification is claimed.
- NParks official background: https://www.nparks.gov.sg/who-we-are/city-in-nature-key-strategies ; original NParksSG film https://www.youtube.com/watch?v=uta4HenSRzQ
- NASA original/embedded video: https://science.nasa.gov/resource/video-lights-of-human-activity-shine-in-nasas-image-of-earth-at-night/ (`2TKuumpbcXc`).
- NEA original: https://www.haze.gov.sg/

## Verification

Formatting, lint, type checking, a fresh static export, original native-link audits and affected logic/API checks are required before delivery. The account model test calls the actual production request adapter against the real pinned Waline process using temporary SQLite and `.invalid` fixture identities, with no production `.env` or SMTP. It exercises registration, login, token validation, wrong-password rejection and missing-SMTP failure alongside the existing moderation/restart/restore checks. Tokens/passwords are not printed. The optional callback in the existing isolated runner preserves its original standalone twelve-check mode.

The supported Sites browser preview was attempted. Its supervisor appended Vite-style `--host`/`--strictPort` options to this Next.js project's dev script, and the process exited before health. `sites-preview status` confirmed it stopped. Per the preview troubleshooting instructions, no alternate server, browser installation or working-app configuration change is used to compensate. Thus visual/responsive browser checks, live account/comment browser interoperability, external video playback and real mail delivery remain unverified. Browser scenarios are included but unrun. Existing private-brand content assertions remain subject to the earlier missing-local-binary boundary; all remote binary identities must be preserved.

Completed checks: formatting (464 text files), ESLint without warnings, TypeScript, a fresh 82-target production export, 81 applicable Node/static checks and 73 browser-free logic checks passed. The actual-service adapter check was repeated after removing token-bearing assertion diagnostics. The original full native-link audit passes unchanged. All 21 public binary identities remain unchanged; the two missing owner-only binaries retain their baseline Git identities. No public account service is activated.
