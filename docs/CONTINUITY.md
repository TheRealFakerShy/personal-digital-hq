# Personal Website continuation

This file is the starting point when a conversation fills up.

## Source of truth

- Repository: https://github.com/TheRealFakerShy/personal-digital-hq
- Main branch: main. Read the latest remote head before continuing; do not reconstruct from an old chat summary.
- Production: https://www.ronaldoli.com
- Build identity: https://www.ronaldoli.com/build-info.json
- Canonical language routes: English at the root; Simplified Chinese under /zh.
- Public identity: Ronaldo Li; formal name Jinglin Li / 李京霖; monogram LJL.
- Hosting: existing EdgeOne deployment. Preserve this project and deployment route.

## Read before editing

1. AGENTS.md and docs/CONTENT_STYLE.md.
2. The applicable current package documentation under node_modules/next/dist/docs.
3. docs/CONTENT_SOURCES.md and the source notes for the area being changed.
4. Latest content batch: docs/UPCLOSE_CASE_20261029.md. Design foundation: docs/DESIGN_RESEARCH_20261029.md; earlier content delivery: docs/SINGAPORE_EDITORIAL_AND_EXHIBITION_REPAIRS.md.
5. The latest PR and review findings. An earlier merge is separate from a verified production deployment.

## Current batch status

The owner's latest instruction is **PR only**: implement, verify and create the PR; the owner performs squash merge and branch deletion. This supersedes earlier broad authorization to merge. Do not merge, deploy or delete the feature branch for the 29 October design batch.

PR #78 was squash-merged by the owner. Its automatic code review completed without findings. The UpClose batch starts from remote main `d440b3b103a08e86247eb65bc0d617855ca435b2`, tree `3e742de4664f28746672bab2c8c55074f8beef15`, on `codex/upclose-source-story-20261029`. Preserve the integrated PRISM XIV 0.5 workbench, `/prism/index.html`, both `/gaming/gear-lab` wrappers and its existing data and tests. Verify remote main again before the next batch; production deployment was not independently verified for this content batch.

Shell networking was unavailable in this environment. The local baseline was materialized from all changed remote files and verified against the exact remote Git tree. Its local snapshot commit is synthetic; remote design commits must use the actual remote main as parent, without replaying that synthetic baseline.

## Current content map

- Home / Now: lib/current-snapshot.ts, reviewed 27 October 2026.
- Life: lib/life-notes.ts, eighteen bilingual notes, including the new UpClose reflection in lib/upclose-note.ts.
- Singapore: lib/singapore-chapter.ts, twelve scenes and native jump navigation.
- UpClose: lib/upclose.ts and components/work/upclose-case.tsx; team survey and product concept, with a website-authored conversation brief. Attribution and denominator notes: docs/CONTENT_SOURCES.md.
- Gaming: existing FF14 tools and notebooks; simulation records plus the new lib/game-shelf.ts entries.
- Exhibition: nine originals, six annotated source images, eighteen detail readings.
- Work: retain the nine existing project routes, paired reading and original-material links.
- Supporting services: follow docs/ONLINE_SERVICES_AND_FILING_20261025.md; confirm actual availability before changing infrastructure.

## Continuing the owner's direction

Keep Work, Formula 1, Gaming and Life as equal parts of one person. Add substantial source-grounded material while refining existing pages. Use natural Chinese and independently written English. Preserve the distinction between the owner's contribution, team work and later website extensions. Keep ordinary personal moments ordinary.

Reuse previously supplied public originals where useful. Request specific new multimedia only when needed for the next concrete addition. Keep durable decisions and verification in this repository.

## Verify each batch

Run appropriate formatting, lint, type, production-build and static-output checks; use targeted browser coverage for changed interactions. Check both languages and themes at a narrow width with enlarged text. Report exactly what passed and any limits. Stop at the PR under the current workflow. After the owner merges, verify production independently if requested; preserve failed-deployment diagnostics and do not describe a PR or merge alone as a successful release.
