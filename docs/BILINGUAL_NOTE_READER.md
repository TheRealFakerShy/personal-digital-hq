# Bilingual note reader / 25 October 2026

All sixteen public Life notes now have an optional paragraph-by-paragraph bilingual view. The existing authored editions are reused in full; no new personal event, translation or publication date is invented. The normal edition remains server-rendered with the same paragraph IDs. A native closed paragraph guide works without JavaScript. Desktop has two text columns; below 900px each translated paragraph follows its counterpart. The font-size preference applies to both. Related content stays in a centred reading measure.

`?edition=parallel` selects the comparison; copied article links and normal-click language switching retain this setting and a validated paragraph anchor. Other query parameters are excluded from copied links. Normal reading and existing manual markers/comments retain their canonical identity. Modified-click links keep standard browser semantics.

A single-note HTML reading copy reuses the existing anthology export with complete single- or dual-language prose, source links, export time and its script-free content security policy. This is a file snapshot, not offline interactive tools or cloud syncing. The original multi-note anthology is retained. Journal cards use the same actual-language reading estimate as their article.

## Pending KV

The owner reports the activation application is submitted and under review. No namespace has been bound. PR #65 is deployed (`6380bdd4391f`), but `/api/hq/status` returned 545 `Error return from script`. This batch replaces `Response.json` with the portable Response constructor, defaults absent context environment to an empty object, and supports Makers' documented global KV namespace binding as well as an injected environment binding. The enable flag remains explicit. These fixes address known compatibility gaps; the actual production error cannot be attributed without logs and a deployed smoke test.

Official KV example: https://pages.edgeone.ai/document/kv-storage (global `my_kv`, and `new Response`). Existing `/api/hq/*` and the HqKV contract are preserved for future provider adaptation. No resource provisioning, payment, account activation or DNS change occurs.

## Verification

Production export: 104 nonempty public pages. Static output checks: 116 passed. Targeted pure logic: 10 passed (reader completeness/link validation/offline exports/native runtime compatibility and the existing shared-services tests). TypeScript, ESLint, formatting and diff checks pass.

Managed-browser QA verified Chinese single/parallel mode, seven complete pairs, native paragraph contents, copy fallback retaining edition and paragraph, English navigation retaining `?edition=parallel#note-paragraph-3`, and the English offline-generation success message. Browser download-event capture timed out, so a real downloaded-file handoff was not verified; complete generated HTML for each note/language is covered by the logic tests. Desktop dark: 1348px client/scroll width. Mobile light harness: 390px frame, 375px client/scroll width, 125% root text, all seven pairs and wrapping controls. Both readings reuse the existing 125% text preference. Screenshot: `docs/images/note-reader66.jpg`.

Initial static preview directory redirects dropped query parameters; the isolated QA server was changed to use the repository's export-serving logic through the managed daemon. No preview helper, fixture or package change is part of the product diff. Full automated browser suite, physical devices and print output were not tested. Real cloud persistence remains unavailable until activation and binding.
