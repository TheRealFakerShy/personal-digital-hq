# Account entrance, article discussions and CN raid desk

## Delivered in this batch

The bilingual `/account` route provides a comment-account entrance, the existing local reading collection, an explicit export and two-step merge import, and a list of local comment drafts. Header and reading-list links make it discoverable. It does not claim an authenticated site session or account synchronisation.

All Life notes and the registered long-form cases, articles and tools receive an article discussion section. `lib/community.ts` is the explicit registry. Canonical English paths are stable thread IDs; `/zh` shares the same thread. Reading progress or fragment links do not create new discussions. CVs and home/pillar pages are excluded.

Comments have three distinct states:

1. **Unconfigured (current default):** public comments and sign-in are clearly not open. A reader can save, restore, copy or clear a local draft, or open the existing contact page.
2. **Configured, not connected:** the page names the service boundary and waits for an explicit connection click. No comment-service request is made merely by visiting an article.
3. **Connected:** the locally bundled, pinned `@waline/client@3.16.1` mounts the real service UI. Login is required in the client; the server must enforce the same policy. Loading failures retain the draft and give a retry. Component teardown destroys the instance and guards late imports.

No passwords, fictitious users, demo comments or fake “published” events are stored by this site. The 22 October account update adds native email registration/login/reset forms and a pinned browser-session bridge; see `ACCOUNT_MEDIA_AND_PLAY.md`. The native service account UI remains an alternative for CAPTCHA/profile flows. Public activation, cloud reading lists and cloud draft sync still require the separate service work described below.

Draft text is plain text, at most 1,600 UTF-16 code units, saved only after an explicit action. Drafts are separated by canonical article path. Writes report whether they persisted; storage failure uses page-session memory. Shared-device copy and deletion limitations are stated where they matter. A clipboard failure exposes a manual-copy field. Editing invalidates stale clipboard feedback.

Reading-list files are versioned and size-bounded. An import first previews recognised and unavailable IDs, then explicitly merges with existing items. Invalid files do not change the list. Only reading IDs are exported, not drafts or login data.

## Waline activation and operating choice

No backend, database, domain binding, email account, purchase or cloud resource has been created. The default front end is safe to deploy before activation. Set the public build variable `NEXT_PUBLIC_WALINE_SERVER_URL` only after a service is ready. It must be an HTTPS URL without credentials/query/fragment; malformed non-empty configuration fails the build. Rebuild after changing it. This variable is public and must never contain a credential.

The recommended next deployment is a small independent Waline service under an owner-controlled HTTPS hostname. If an existing server is available, Docker/Node with SQLite keeps the data portable and can avoid a second database subscription. On-demand managed hosting with a database is an alternative when avoiding maintenance matters more. Official CloudBase support exists, but pricing, quotas and actual mainland/global reachability must be evaluated for the chosen region and account. Free tiers do not establish unlimited or globally reliable service. The static site itself remains on EdgeOne.

Before opening the service:

- Use the official current server release and its supported database; initialise and back up persistent data. The SQLite file requires the official initial schema, rather than an empty file.
- Configure HTTPS, `SITE_URL`, `SERVER_URL`, `SITE_NAME`, server `LOGIN=force`, `COMMENT_AUDIT=true`, `IPQPS=60`, and explicit `SECURE_DOMAINS` containing both the site and service hostname. Keep database and JWT secrets server-side. Client-only login is not server authorisation.
- Register the owner's first administrator before allowing public registration. The first registered user becomes administrator according to the official setup guide.
- Configure a locally served Waline admin bundle with `WALINE_ADMIN_MODULE_ASSET_URL`; the upstream default uses unpkg. Test the complete sign-in/register/reset path from mainland and overseas networks. The site's bundled comment client alone does not make the independent login/admin assets globally reachable.
- Review avatar/OAuth dependencies, moderation, deletion and notification behaviour. Disable UA/region display if unnecessary. SMTP remains a server-side configuration; no mailbox password belongs in this repository or public build variables.
- Validate unapproved comments remain hidden, unauthenticated POSTs are rejected, sign-out works, an approved reply survives restart and a backup can be restored. Then configure the site's public service URL and rebuild.

The integration disables automatic pageview/comment counters, reactions, emoji feeds, GIF search, image uploads, TeX and highlighting. Client JS and CSS ship with this site; optional comment requests still depend on the chosen service. The client package's installed licence is MIT; dependency licences remain retained by the package manager.

The current client package requires Node 22+. `package.json` documents that minimum, and `edgeone.json` pins the officially supported build runtime `24.18.0`. Current local validation uses Node 24.19.0. No production environment has been changed outside the proposed PR.

## Heavyweight preparation and review

`/gaming/raid-desk` and its Chinese edition cover M9S, M10S, M11S, M12S door boss and M12S second half as five separate entries. The guide reader is server-rendered. The optional video iframe is created only after clicking; switching encounters or closing it removes it.

MMW original videos and their linked documents are the principal sources. A separate CN party-finder walkthrough supplies named variants. This is a preparation notebook, not a new full mechanics guide or a claim that every party uses one strategy. M12S door-boss document is the NO CCHH / 盗火 / MDY combined guide, distinct from the MMW video. The M12S second-half video only covers the fourth sequence (灰九式), explicitly labelled.

The notebook records a role, optional job, next-pull target, actual party variant choices, four preparation checks and a 600-unit note. All choices start unconfirmed. Counts organise outstanding questions and do not certify readiness. Working notes are retained separately across encounter selection. Saving is explicit and local; restore is explicit to avoid overwriting work in progress. Copy and JSON export include source scope and unresolved questions. Clearing affects the current encounter only. Account synchronisation and importing preparation JSON are not delivered in this batch.

The personal paragraph dates the owner's supplied update to early October and retains the M9S first-pull clear and M10S progress after the second surfing sequence. It does not add M11S/M12S clears or unverifiable log statistics. The existing FFLogs character ID stays `21150331`.

## Source register — retrieved 19 October 2026

Primary MMW videos:

- M9S: https://www.bilibili.com/video/BV1T1ZUBFEQX/
- M10S: https://www.bilibili.com/video/BV1rUwvzsEr3/
- M11S: https://www.bilibili.com/video/BV11j9NBsEDG/
- M12S first half: https://www.bilibili.com/video/BV18C6DB4EGx/
- M12S second half, fourth sequence only: https://www.bilibili.com/video/BV14PkKBAEUx/

The exact document URLs and variant-walkthrough URLs are recorded in `lib/raid-desk.ts`. Some documents were unavailable to direct retrieval; their URLs and descriptions are checked against author publication metadata, without claiming their full contents were reviewed. Images, macros and video files are not rehosted.

Technical references:

- https://waline.js.org/en/guide/get-started/
- https://waline.js.org/en/reference/client/props.html
- https://waline.js.org/en/reference/client/api.html
- https://waline.js.org/guide/get-started/server.html
- https://waline.js.org/reference/server/env.html
- https://waline.js.org/en/guide/features/safety.html
- https://waline.js.org/en/guide/deploy/vps.html
- https://pages.edgeone.ai/document/build-guide
- https://pages.edgeone.ai/document/edgeone-json

## Verification boundary

Run lint, TypeScript, formatting, production export, static routes/thread coverage and browser-free logic regressions. Browser scenarios should cover draft isolation/restoration/blocked storage, import preview and cancellation, independent raid records, role selection, copy fallback, video consent/removal and both themes at small widths. The required managed browser is unavailable in this environment; do not count those UI checks as executed. No live authentication, moderation, database durability or global connectivity has been verified because a service is not configured.

The unrelated legacy test requiring the local private brand ZIP remains excluded after earlier checkout recovery. Keep its remote entries unchanged and separately check the public brand boundary.

## Subsequent deepening — portable workspace

The next batch adds manual reading positions, scoped encrypted backups and previewed merges, raid preparation JSON import, and a separately prepared service package under `deploy/waline/`. See `PORTABLE_WORKSPACE.md` for delivered behaviour and the remaining runtime/service verification boundary.

The next batch fixes reading markers on nested fish pages and normal shutdown reporting in the prepared service wrapper. See `ADVANCED_DESKS.md`; real service activation remains separate.
