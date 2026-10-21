# Fishing sessions and offline reading editions — 21 October 2026

## Baseline and scope

PR #42 was squash-merged at `3d41ebf1f1959425b716b22bfe294cd2bbae9864` (tree `801a0b2f4e809009949fef348c17252c6e5dc0b0`). The production build-info endpoint returned revision `3d41ebf1f195`. This verifies the baseline revision, not all visual or network behaviour. There were no inline comments on PR #42.

This batch adds two uses for existing public content/data: a bounded local fishing-session planner and a self-contained Life-note reading edition. It does not add new claims about catches, raid clears, coursework or personal events. No API, application dependency, paid service, account backend or public deployment is provisioned.

## Gaming: one session across several windows

The bilingual fish-watch page now begins with `/gaming/fish-watch#fishing-session-title`. The existing full catalogue, countdowns, favourites, individual-window calendar, source guides and notebook remain below it.

Visitors choose 1–8 targets, a UTC start minute, a 2/4/6/12-hour session, 1–60 minutes per target and 0–30 minutes before every attempt. The buffer covers both preparation and travel, including the first target; it is user-supplied, not geographic routing. A target can be required explicitly. Results display in UTC, the device time zone or China Standard Time; the input remains UTC to avoid ambiguous or nonexistent local times around seasonal clock changes.

The initial result is a fixed example at 00:00 UTC on 21 October 2026, prominently labelled **not live**. “Start next minute” changes the input only; Apply replaces the result. Invalid input keeps the previous result. Unapplied changes remain separate from share/export settings. Time passing does not silently reschedule the trip. Only the count of unstarted calendar slots updates against the device clock.

### Environmental and practical boundaries

The planner accepts the 35 catalogue entries with timed body rules. The three entries whose displayed timing is only a key prerequisite are visible but disabled in the picker. It does not turn a single prerequisite window into a complete intuition or body opportunity. The existing watch remains the route to their complete guide.

Even for a timed body, intuition prerequisites, prior catches, bait, mooch chains, bite/slip rates and skill cycles are not simulated. An attempt slot must fit entirely inside a body environmental window. The user still checks the guide and whether the chosen buffer is sufficient. The new field-guide paragraph explains that several schedulable windows do not imply several successful catches.

Data and the forecast formula reuse the existing pinned local fish dataset and its retained MIT attribution. No new game patch or mechanic is inferred. Owner-target presets use the existing **dated** public four-target record, not an automatically refreshed account inventory.

### Solver and completeness

Window generation covers the selected session, including active windows cropped to its boundary. The existing provider returns at most ten windows per call; the wrapper continues from the last closing time so a longer session cannot lose later occurrences. A synthetic 12-hour test with eleven windows exercises this continuation, and real targets are compared with successive single-window retrieval.

The objective is lexicographic: maximise distinct targets, then finish earlier, then use a deterministic ID-order tie break. Each target appears at most once. A subset dynamic programme retains the earliest finish for each visited-target mask (at most 256 masks). A transition reserves the common buffer and the earliest continuous attempt in that target's windows. Earlier finish dominates later finish for the same visited set because future feasibility depends only on that set and finish, with a target-independent buffer. A required target restricts the eligible final subsets; an infeasible required target has an explicit result.

An independent exhaustive search explores visit orders and every candidate window without memoising subsets. Twenty-four varied duration/buffer/required-target fixtures agree on feasibility, target count and finish. A broad-window/two-tight-window counterexample checks that taking the first target greedily can lose a target. Additional checks cover adjacent boundaries, first-target preparation, one-visit-per-target and malformed candidate sets.

The output includes chosen preparation/attempt times, the within-session environmental interval, a proportional timeline and reasons why other targets were omitted. “Fits alone but omitted” is distinguished from no window or insufficient duration; the optimiser does not call every omitted target impossible.

### Sharing, CSV and calendar

A strict version-1 `#trip=` fragment contains the UTC start, duration, attempts, buffer, selected IDs and required ID. Unknown, duplicate, partial and invalid settings are rejected. Only explicit copying shares this configuration; it does not write notebook records or change the browser watchlist. Valid restoration replaces pending inputs and focuses the section after rendering. The existing fish-anchor handler cancels queued restores before unrelated fragments. Planner guide buttons send a validated local fish-ID request that reveals the catalogue row, opens its details and focuses the heading without replacing the session hash. Direct fish-specific Yugao links remain available without JavaScript. The native-link audit exposed the initial pagination/anchor mismatch; the implementation was corrected rather than weakening that audit.

CSV records every chosen slot in UTC with its assumptions. iCalendar export uses UTC instants, deterministic slot UIDs, CRLF, escaped text and UTF-8-aware 75-octet folding. It includes preparation through attempt end, rather than an entire fish window. Only slots whose preparation has not started are exported; filtering is repeated at the moment of download. No VALARM is included. Client notification defaults, calendar import behaviour and actual game timing still require user/device verification. Imported files are snapshots and do not update automatically.

Format reference: RFC 5545, https://www.rfc-editor.org/rfc/rfc5545 . This batch tests generated format, Unicode folding, stable UIDs and exclusion of started slots; it does not claim a real calendar-client integration test.

## Life: a selected offline reading edition

The Life page adds a composer at `/life#note-anthology-title`, also reachable from account-space collections. A visitor selects from all ten existing public notes, changes their order and chooses Chinese, English or parallel editions. An explicit button can use the locally saved note IDs; unrelated collection entries are excluded. No new local-storage key, account synchronisation or automatic visit history is introduced.

Download produces one UTF-8 HTML file with a cover, contents links, ordered chapters, full selected text, dates, facts, takeaways and canonical original links. Parallel editions pair Chinese and English within each chapter. There are no scripts, third-party assets, fonts, frames, network requests needed to read the body or copies of interactive tools. Original/related links need a connection. The fixed stylesheet follows light/dark system preference, stacks at narrow widths and provides a print layout for native browser Print / Save as PDF. There is no PDF-generation service or fee.

The exporter escapes all text and validates chapter identities/paths. A restrictive meta CSP disallows content loads and scripts while permitting the embedded stylesheet. Tests parse the actual generated HTML with a standard HTML parser, verify ordered chapters and every selected paragraph, and confirm there are no script or external asset elements. Parallel-edition coverage includes all ten published notes. Hostile text is rendered literally rather than becoming script/image markup. This is output validation, not an external security audit or a claim to prevent copying.

The file labels both the original authored note dates and its separate UTC export time. It keeps the text as exported. A versioned `#reader=` link shares public selection/order/edition, not an immutable content revision: reopening uses the site's current text. Invalid/unknown/duplicate selections preserve the current choices. Native subscriptions and original notes remain available without JavaScript; composing a custom file requires it.

## Content, discovery and presentation

The fish field guide gains a practical paragraph on connecting setup, travel and attempts. Work's finite-crew exercise links to the fishing session as a different time-constrained problem. Account-space collections link to the offline-note composer. Directory text, localized fish-page metadata and quick navigation discover both tools. Stable heading IDs and the existing fish-watch reading/discussion identity are retained; no new article route or invented personal story is added.

Dedicated CSS uses existing theme tokens, readable text, visible keyboard focus, labelled controls and static charts. Both new sections keep complete fixed examples/instructions in the exported first render. Reduced-motion use does not depend on animation or canvas. The private brand Kit and CV reading controls are untouched; this new download contains public Life notes only.

## Verification boundary

Run formatting, ESLint, TypeScript, production static export, applicable Node/static tests and browser-free logic checks. Browser scenarios are included for applied-versus-pending session settings and anthology download, but have not been executed: supported browser control is unavailable. No preview server/browser is started or installed. Visual/device QA, real calendar import/notification behaviour and opening/printing the downloaded file in a desktop browser remain unverified.

Existing public binary assets and the owner-only brand boundary are checked before PR submission. Public accounts/comments remain closed pending the already-documented host, proxy, browser-login, SMTP and real-network decisions. The existing Work/F1 experiments, evidence programme and ongoing bilingual refinement continue alongside this batch.


Completed checks: formatting, ESLint with no warnings, TypeScript, 82 static prerender targets, 78 applicable Node/static checks and 67 browser-free logic checks. The affected seven-test export/model suite was rerun after expanding parallel-edition coverage to all ten notes. Existing weather vectors, catalogue coverage, notebook validation and the older individual-window calendar checks are included. The inherited private-brand archive assertion is excluded because its two private binaries are absent locally; their Git identities are preserved.

During local verification, an incremental export still contained earlier planner anchor links despite the source correction. Generated directories were retained outside the checkout and rebuilt from scratch. The resulting English export contains all 38 on-site-guide controls and zero former planner fish-anchor links; the full native-link audit then passed unchanged. This is an observed local build/output issue, not a production configuration change.
