# Singapore editorial update and exhibition repairs

Date: 27 October 2026 (Asia/Singapore).

## Reader-visible changes

- Life gains a seven-paragraph reflection in each language, “Choose the problem before building the answer.” / “先选清问题，再动手做。” It connects the current NUS project stage with the existing Kopi evidence question. The published journal, homepage selection, search directory, feeds, offline anthology, discussion identity and reading tools inherit it through the existing note model.
- Singapore gains its eleventh scene and a native chapter index. The index follows the selected topic; every scene offers a return to the index. Chapter destinations can receive keyboard focus. All eleven scenes and links remain in the server-rendered edition.
- Gaming gains four bilingual shelf entries for F1 25, Cyberpunk 2077, GTA V, and the earlier FIFA / NBA 2K series. A native disclosure keeps them compact; original line illustrations, existing simulation records and reciprocal reading links form one game cabinet. Gaming introduction, metadata and directory keywords now describe the wider interests.
- Home and Now share the 27 October snapshot, with concrete updates to projects, site work and games.
- Exhibition enlargements clip the full image to the selected source rectangle, so a mismatched viewport ratio cannot reveal areas outside the outline. Each mounted image has a distinct, hydration-stable clip ID.
- Exhibition history now restores the original selection when Back reaches an entry without a hash. Valid shared selections and Forward remain supported.

## Examples

Before: Gaming introduced FF14 and two simulation records. Now: the same records remain, followed by racing, open worlds and earlier sports games.

Before: the Singapore chapter required scrolling through ten long scenes. Now: eleven scenes have a topic-aware jump index and return links.

Before: a wide Greenway detail could show surrounding material in its SVG letterbox. Now: the enlargement paints only the selected rectangle.

## Sources and editorial choices

The new personal prose uses the owner's 27 October continuation request, known recent NUS project discussions and existing published Kopi case. It does not quote an unfinished group submission. The wider shelf follows the owner's stated game history; it makes no new claim about scores, completion, play time, patch contents or game purchases.

The English and Chinese editions were authored and reread separately for natural phrasing and corresponding meaning. Existing originals and dated game-achievement records retain their source dates.

## Validation

- Next.js 16.3.5 production build and TypeScript: passed; 106 nonempty public pages independently verified.
- Complete static/export suite: 118 tests, 116 passed, 2 POSIX signal integration cases explicitly skipped on Windows, zero failures.
- Targeted Playwright coverage: 28 browser and logic cases passed across the initial run and one targeted retry after making the existing no-script menu test wait for its CSS arrival animation. This is not a claim that the complete browser suite ran.
- The new regressions check Back/Forward from the initial hashless exhibition in both languages, and the actual SVG viewports/clip rectangles for all eighteen details in both editions.
- Scripted visual QA used local Chrome: 390px viewport, 125% root text, both language editions and both themes. Gaming and Singapore had 390px client/scroll width in all eight page/theme combinations. Native collapse/reopen, chapter jumps and seven new-note paragraphs were checked; no page errors were observed.
- Desktop screenshots were visually inspected. New mobile layout and native no-script navigation were inspected; physical-device and print output were not verified.
- ESLint, formatting and whitespace checks passed.

## Development portability

The Windows build exposed two small path assumptions: build verification now converts a file URL with fileURLToPath; preview packaging identifies index.html by basename. The RSS test invokes Python in UTF-8 mode; the symlink rejection fixture uses an unprivileged junction on Windows. Snapshot dates, journal counts and older-note feed presence are checked against the actual content instead of frozen publication positions.

A fresh Windows checkout was normalized back to the repository's LF text for source-hash fidelity. Dependency versions and lockfiles did not change. Browser QA used the installed Chrome executable through an untracked local configuration; it did not change the repository's standard browser setup.

## Save and publication status

The complete batch is saved in the local feature branch codex/singapore-editorial-and-exhibition-fixes-20261027. GitHub create-tree writes were rejected twice by automatic approval review. The reviewer requested explicit authorization in the current conversation for this exact repository, despite read-only verification of ownership and recovered prior workflow authorization. No remote tree, commit, branch, PR or production change was created by those rejected calls.

The owner then explicitly re-authorized all operations for the existing repository, including PRs, squash merges and deployment, on 27 October 2026. The release proceeds through the existing feature-branch workflow. Production identity before this release was 8f221fb1979d; the merged PR and production build-info provide the final publication identity.
