# Mega navigation, Singapore 2026 and mainland account research

Batch 51, 2026-10-23. Base: PR #50 squash `7ffe0de35381805ed54e050062661b716f0a91f2`, tree `e93b6e80f4d47603f7b022fe10c7017adca46e1b`. Production build identity independently matched `7ffe0de35381` at the start of this batch. No production deployment or merge is performed here.

## What changes

- The seven primary destinations remain available. Work, F1, Gaming and Life gain four large native disclosure panels. Each contains two curated groups of three links, a featured illustrated/media destination and routes to the full section and Explore. About, Now and Contact keep direct links. Language, theme, account and social controls remain separate.
- Fine mouse pointers have a 160 ms opening delay and 280 ms leaving delay; click/touch can use each explicit chevron. ArrowDown enters the first panel link. Escape and close return focus; outside interaction closes panels. Shared header logic preserves a single active section/utility popover. Link navigation closes the current disclosure; a pathname effect also clears pending hover timers and open popovers after root/footer navigation. These are normal links and disclosures, not an ARIA menubar.
- At narrow widths, the brand mark keeps the home link and accessible name while the wordmark is condensed. All navigation destinations remain in a horizontally scrollable row. Expanded panels have an independent vertical scroll region and remain outside the row's clipping area. Initial QA exposed a 233 px mobile header; the corrected version measured 116 px at 375 px content width. Root document width equals viewport width in those checks.
- New bilingual `/life/singapore`: five illustrated scenes, four topic filters and onward paths into classroom, project, everyday-life and creative material. All scenes are in the static document; filtering becomes available after hydration. No remote service is added for these interactions.
- New bilingual `/work/negotiation`: El-Tek team exercise, BATNA, opening terms, price focus and the proposed package-based improvement. Reading-size controls, save-for-later, reading markers and shared bilingual discussion infrastructure are connected.
- New bilingual `/life/notes/bugis-beyond-the-price`: seven paragraphs in each language, an original bag/receipt SVG, links back to the classroom case and Singapore chapter. Authored 23 October; event date 5 March is separately explicit. Journal topic: learning. The Life index now has twelve notes; RSS, JSON feeds and offline anthology include the new entry.
- New feature entries on Work and Life; new routes join directory, quick navigation, reading catalogue, sitemap and discussion identities. Work's new menu says “three screens”, avoiding ambiguity between the 42-outlet dataset and the three selected outlet examples.
- New private research document `MAINLAND_ACCESS_AND_BEIJING_FILING.md`; the earlier account comparison and current roadmap explicitly point to its revised recommendation. No credentials, public backend, paid resource, DNS, official filing or external inquiry is created.

## Provenance and editorial decisions

### NUS team reflection

Read the complete current Library file `BMS5413_Intergroup Negotiation Analysis.pdf`, Library ID `libfile_4c7f0601da008191b6bb90cab15a4302`, file ID `file_00000000ab58722f95f723f9c56509d9` (the Library identity is the authoritative retrieval key), 97,443 bytes, four pages / 86 extracted lines. Source retrieval used full mode with images omitted; textual claims do not depend on an unread image. The personal-context search was used to identify the source, followed by reading the actual team paper.

The report identifies the 28 January 2026 exercise, Group 2's three-person Audio Components seller team and fictional Z-25 technology. It gives an approximately US$55m internal-production alternative, US$70m opening and strong restrictions. Its reflection discusses fixed-pie framing, concentrating on price/restrictions and not exploring the buyer's interests enough. Its proposed future change is earlier priority questions and several structured packages together.

The public page identifies the owner as a member of the seller team. It does not invent individual leadership, a final deal, buyer preferences, experimentally demonstrated success or a later real commercial transaction. Classmate names, raw private PDF and case instructions are not republished. Summary, shared reflection and current personal interpretation are distinguished once in the source note.

### Bugis user account

A focused Personal Context search returned the original user narration as `USER_FACT`, not a prior assistant-generated website suggestion. Event: 5 March 2026 after class, Bugis Market with a classmate; marked bag S$25; negotiations through S$23 and S$22; left and returned; proposal for two bags at S$20 each accepted; user checked POS S$20 before paying and described the receipt/item. The user actively bargained and was happy with a realistic 20% reduction.

The new note narrates these facts and adds a clearly present-day comparison to the classroom reflection. It does not invent dialogue, a merchant's motives, photos, brands or counterpart utility. S$5 / S$25 = 20% is a simple calculation from the stated numbers. The hub uses the same numbers and event date.

### Existing material and Chinese review

Kopi, the tower, walks, haze, kitchen and creative-image threads link to existing source-led site entries. “Projects / NUS” replaces a potentially stale “this semester” label. Changed Chinese is read independently, then compared with English. Examples: “买两个这个条件” replaces the awkward “两件购买这个条件”; BATNA gets a plain explanation at first use; the personal note keeps a small everyday purchase at its actual scale. Decorative English remains in editorial labels, while essential navigation, controls and source notes have Chinese copy.

## Validation

- Format, ESLint and TypeScript pass; `git diff --check` clean. Static build generates 90 targets and verifies 82 nonempty public-page exports (six new localized pages), plus 85 HTML files including errors.
- 100 applicable Node static checks pass. The existing brand-distribution check is excluded because this restored workspace lacks two owner-only design binaries; it is not modified or weakened, those files are retained in the remote base tree and no brand download is exposed.
- 94 selected Playwright logic/model checks pass. Two added logic checks cover scene partitioning, localised navigation, reading/discussion registration and the new note's topic/onward path. Added UI tests cover disclosure states/focus, mobile bounds, hover and no-script behaviour; the complete automated UI suite is **not run** in this environment.
- The first incremental build failed to locate the new negotiation modules. Preserved the old build folders and performed a fresh build; it passed. Subsequent incremental builds passed with the same six new routes and export guard. No generated page was manually copied into production output.
- Manual QA uses the Sites managed static preview of the completed export, not a second project or production deployment. QA-only flat-page/index aliases and responsive iframe harnesses live outside the repository.
- Desktop 1348 px: Chinese light Singapore hub; English dark Gaming panel; full illustrated section panels; both language routes remain on the same article. Theme/language actions close an open section. Work feature navigation reaches the new case and closes the menu. ArrowDown focuses the first link; Escape closes and returns focus to the matching summary. Topic filters return 1 making scene, 2 everyday scenes and all 5 scenes. Negotiation reading controls enlarge the paragraph from 18 px to 22.5 px / 45 px line-height at 125%.
- Responsive harness measurements: 375 px viewport/document, panel x9–366, header116; 753 px viewport/document, panel x17–736, header118; 2033 px viewport/document, panel x297.5–1735.5, header83. The hub also stays within 375/753 px. Measurements are observations in this browser, not real-device performance or mainland reachability results.
- Screenshots: `images/mega-navigation51.jpg` (Chinese dark panel) and `images/singapore-chapter51.jpg` (Chinese light hub), captured from that final preview. Browser extension metadata emitted one unrelated console error; no application error observed in that read.

## Limits and next work

Fine-pointer hover timing, no-JavaScript user interaction, browser-level text enlargement, reduced-motion media emulation and the complete language/theme/device matrix still need the authored automated UI tests or real-device validation. Static documents contain native disclosure destinations and full chapter copy, but static presence is not reported as a completed no-script browser test. Mainland multi-operator reachability, production registration mail, backend user isolation and any government pre-review remain unperformed. Account infrastructure stays inactive while the actual filing/service scope is established.

Next implementation should extend original-source-led project spreads, use further approved 2026 material in the hub, and maintain existing F1, fishing, local-record and accessibility quality. Account work can proceed independently with an isolated private-sync prototype once an appropriate region/provider and actual scope are established; public comments remain a distinct decision.
