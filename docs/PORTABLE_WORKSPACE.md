# Portable local workspace and reading continuity — 19 October 2026

## Delivered

The bilingual account space now brings together manual reading positions, encrypted workspace transfer, the existing reading collection and comment drafts. Existing content and tool exports remain available. No cloud account, public comment service or automatic browsing history is introduced.

### Manual reading markers

Registered articles, notes and tools get a fixed bottom-corner native details control. The reader can save a position while partway through the article, then resume from the account space or the current page in either language. A marker records the canonical article path, visible section/paragraph ID, approximate percentage, locale and explicit-save timestamp. No visit or scroll event automatically writes a history record. Each article has one replaceable position. Removing a marker does not remove the saved article itself.

The percentage is an approximate location within the article, not a measured reading-completion score. Anchors are chosen from visible local headings and note paragraphs, bounded and syntax-validated. A later content revision may move or remove a stored anchor. The article remains available at the same base route.

### Encrypted workspace transfer

Six explicit scopes are supported: reading IDs, reading positions, raid preparation, fishing notebook, decision journal and comment drafts. Decision reasons and drafts are unchecked by default on export and restore. The decision scope was added on 20 October; existing five-scope files remain valid. See [the journal and feed update](DECISION_JOURNAL_AND_FEEDS.md). Only the known local storage keys are read; account tokens, credentials, preferences and unrelated storage are excluded. Unsaved/session-only tool edits must first be saved or exported from their original tool.

The backup uses the browser's native Web Crypto implementation: AES-256-GCM with a 128-bit tag, a new 12-byte IV and 16-byte salt per file, and PBKDF2-SHA-256 at 250,000 iterations. Additional authenticated data binds the version and algorithm choices. Keys are non-extractable; passwords are never written by this feature to local storage or the file. Password input is bounded to 12–256 UTF-16 units. This is an implemented encrypted file format, not an external security audit or an assurance against a weak password or a compromised device.

The envelope and payload are versioned. Files are bounded to 4 MB and decrypted payloads to 2 MB. The decoder validates algorithm parameters before deriving a key, validates base64 and lengths, authenticates the ciphertext, decodes strict UTF-8 and validates the complete domain schema before offering a merge. Wrong passwords, modified ciphertext and incompatible files never reach the write phase. There is no server recovery for a lost password.

Import is preview then explicit confirmation. Each selected scope shows local/file/new/conflicting counts. The current local record wins a collision; incoming raid-guide metadata is not treated as authoritative. Fishing merges retain the existing 200-record limit. Invalid data or excess capacity fails before writes. The preview snapshots raw local values, and confirmation refuses to write if they changed in the meantime.

Local storage has no multi-key transaction. On a synchronous write failure, the implementation attempts to restore every attempted key, including the failing write. A fully restored failure and an incomplete recovery have distinct user messages. This does not establish crash atomicity or eliminate writes from other browser processes during the brief commit; preserve a backup and avoid concurrent edits during migration. Successful merges notify affected local stores without resetting unrelated session fallbacks.

### Existing tool improvements

Raid preparation JSON now supports preview and explicit loading into the matching encounter's editor. Loading can replace that encounter's unsaved inputs, which is explained before confirmation; the stored version changes only after Save. The importer accepts only the versioned preparation shape, strips unknown metadata and validates the encounter-specific choices. Other encounters remain separate.

Reading lists, comment drafts, reading positions, raid plans and the fishing notebook respond to a targeted restore event. The reading-list decoder's old 2 KB ceiling is enlarged to 12 KB for a growing catalogue. Existing data-key names and standalone exports stay compatible.

## Content and discovery

Two original bilingual field notes have seven paragraphs per language:

- `/life/notes/the-next-pull`: three physical-ranged jobs, Logs and practice; the M9S/M10S example is dated to the supplied early-October update. No new clear or log result is invented.
- `/life/notes/what-a-handoff-needs`: reflects on already-public Huizhi requirements work, the CUSD original materials and maintaining this website. It does not disclose new employer documents or unfinished coursework.

Both have original native SVG artwork, native paragraph links, saved-reading support, shared-language comments and reading markers. Related links lead to the raid desk, Logs context, requirements checks, lifecycle report, Kopi episode and workspace backup. A fifth curated trail connects the handoff note, acceptance case and school project. Life search, topic classification, directory, quick navigation and sitemap include the additions; Home discovers the new dated notes through the existing list.

The next decision episode and larger exhibit programme remain in the roadmap. These local capabilities support using and revisiting that work, while existing writing, sources, navigation and visual quality continue to improve.

## Independent comment service package

`deploy/waline/` is an optional separate Node service package with pinned direct dependencies and a lockfile, private environment template, configuration checks, a no-clobber SQLite initialiser, startup script and HTTPS reverse-proxy example. Its admin bundle is prepared for serving on the same service hostname. See its README for configuration and activation.

The initial database source is an exact upstream Git commit and Git blob, recorded in the script. It is not represented as the server release tag. Configuration and initialiser safety checks are tested offline; at that stage the service had not been run. The 20 October update now verifies schema compatibility, isolated API registration/login, moderation and database restart/restore; browser UI, SMTP and mainland/overseas connectivity remain untested. No DNS, host, certificate, administrator, database or paid resource is provisioned by this batch. The website's public service URL remains empty.

## Verification

Run format/lint/TypeScript, production static export, all applicable static checks and browser-free logic regressions. Tests exercise actual native encryption/decryption, tamper rejection, schema validation, selected-key capture, conflict retention, stale-preview refusal, capacity limits, rollback outcomes, raid-report import and reading identifiers. Server-side unit checks validate required policy fields, pinned initial schema integrity and preservation of an existing database without a download.

Browser scenarios cover mid-article markers, other-language resume, explicit merge, cancellation, raid import and enlarged-text layouts in both themes. The managed browser capability is unavailable; those scenarios are added but not counted as executed. No visual or complete UI pass is claimed.

As in the prior batch, the unrelated legacy check requiring a locally unavailable private brand ZIP remains excluded after checkout recovery. Public boundary checks are performed separately, and the original private remote blobs and public binary assets are preserved.

Technical sources:

- https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/deriveKey
- https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/encrypt
- https://www.w3.org/TR/WebCryptoAPI/
- https://waline.js.org/en/guide/deploy/vps.html
- https://waline.js.org/reference/server/env.html

## Subsequent maintenance — 20 October 2026

Reading controls now use the route-wide content root, and fish headings support restoration across filters and languages. New registered content enters existing portable reading/marker records without adding a storage category. See `ADVANCED_DESKS.md`.
