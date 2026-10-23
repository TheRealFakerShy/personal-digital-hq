# The original-work exhibition — 24 October 2026

## Scope and content

The bilingual `/exhibition` adds a visual reading experience around nine already-public, approved images: three Kopi & Co group-prototype screens, three Greenway team-report figures and three AI-assisted FFXIV character studies. No new private submission, student identity, research outcome or personal event is inferred. There are no new raster assets, packages, visitor API requests or paid services; images reuse their existing public paths and intrinsic dimensions.

Each piece has two independently authored paragraphs per language, an observation question, source context and a complete-case link. The opening and colophon connect the Cornell, NUS and creative threads while retaining their different authorship and evidential status. The three rooms are:

- Interfaces: Monday decisions, drill-down and the rule panel. All images are from the group final, using synthetic academic data; the personal branch is described separately in the full case.
- Models: Figure 2.5 (p. 11), Figure 3.9 (image p. 34, caption p. 35), Figure 3.13 (p. 40), from the 17 May 2023 SYSEN 5400 team report. Generated architectures and simulated survey inputs remain explicit. Shared plate data moves unchanged into `lib/greenway-plates.ts`; the existing gallery imports it.
- Imagination: the Hrothgar lecturer, catfish mage and Manaward concept. Owner-authored briefs/revisions and AI-assisted image generation remain explicit. These are separate fan-art directions, with no claim that the sequence is a set of historical versions or literal encounter screenshots.

## Interaction and accessibility

Single-piece mode places an original beside its complete commentary. Room filtering, previous/next and an accessible piece rail navigate nine items; Left/Right/Home/End work only while a rail button has focus and preserve modified browser shortcuts. Side-by-side mode allows any two distinct pieces. Six symmetric room-pair readings provide tailored questions without claiming the works share a methodology.

Canonical hash links preserve both piece IDs and the selected view. The bounded parser rejects unknown pieces, duplicate/unknown keys, unsupported views and identical pair selections. Selecting the existing right-hand piece swaps the old left into the right slot. Restoring a shared view clears room filtering so the chosen piece remains discoverable. This state is held in the page and link, with no storage or account-sync claim.

Share immediately exposes a selectable URL before trying the Clipboard API. Manual inspection found the API could remain pending without a visible result. The same improvement is applied to Offer Studio link/record copying. Successful automatic copying clears the fallback normally.

The no-script export retains nine native disclosures, full text, image links and source cases. Editing controls are disabled. Images retain native original-file links before enhancement. Print rules retain the current selection/comparison and source notes, hiding navigation and controls. No auto-playing media, global arrow-key interception or scroll hijacking is introduced. A short contained image reveal respects reduced motion.

The shared original-image viewer now explicitly focuses Close, wraps Tab/Shift+Tab between its two controls, restores the trigger on close and locks background scroll while any of its dialogs is open. Native Escape still closes the dialog.

## Integration and existing editorial fixes

The exhibition is linked from About, Work (nineteen chapter destinations), Explore, Kopi, Greenway, the creative notebook, Singapore and the site atlas. Search, catalogue, saved-reading identity, discussion identity, sitemap and bilingual route switching include the new page. Ten guided trails remain intact.

Explore descriptions no longer hard-code the outdated eight-route count. The Chinese CUSD comparison now names community needs, building design, sustainability goals and budget concretely. The learning-network English title is simplified to “Follow an idea across disciplines.” Existing approved original CVs and owner-only branding files are unchanged.

## Release workflow

The owner continues to authorize verified squash merges. Their latest instruction leaves branch deletion to them; no branch cleanup or browser sign-in is needed for this release. Tencent EdgeOne deploys `main`; production revision is checked independently of GitHub merge status. The prior batch is confirmed in production at `6efd0a0d5b70`.

## Validation

Final production build exports 96 nonempty public pages. Formatting, ESLint and TypeScript pass; 108 static/export checks and 110 selected pure-logic checks pass. Logic checks cover every valid distinct image pair/view round-trip, parser rejection, immutable selection/swap behaviour, room-scoped wraparound and all six bilingual pair readings. Export checks retain nine native disclosures, valid image assets, source paths, canonical metadata, discovery and strict state-link validation. Browser regression cases are authored; the full automated UI suite was not executed here.

Manual cloud-browser observations: Chinese/dark and English/light; three-room filtering; a model/fan-art comparison; End-key navigation inside the filtered rail; immediate share fallback followed by successful automatic copying; actual settings-link restoration; original-viewer initial Close focus, forward/reverse focus wrap, Escape return and background scroll lock/release. At 390/768/2048 iframe widths, root client/scroll pairs were 375/375, 753/753 and 2033/2033. Both languages were checked at 390; the comparison stacks to one column. Explore's new entry retains a gutter (left 54.5px in the current desktop viewport). Screenshots: `docs/images/exhibition57-compare.jpg` and `docs/images/exhibition57-light.jpg`.

No disabled-JavaScript, print-preview, enlarged-browser-text, reduced-motion runtime or real-device session was performed. Those behaviours have source/export coverage where applicable; the authored UI tests remain for the supported automated environment. Full real-device and automated UI coverage remain separate from the selected logic and static export checks. The unchanged Waline native-runtime dependency limitation is not represented as passing service coverage.
