# Decision Log

This file records durable product and technical decisions. New entries should include date, status, context, decision, and consequences.

## D-001 — Hybrid public identity

- **Date:** 2026-09-21
- **Status:** Accepted
- **Decision:** Use **Jinglin Li × LJL** as the public identity.
- **Consequences:** Full name supports clarity and searchability; LJL provides a compact personal mark. Brand work must keep them coherent rather than creating separate personas.

## D-002 — Four equal homepage dimensions

- **Date:** 2026-09-21
- **Status:** Accepted
- **Decision:** Career/projects, Formula 1, gaming, and life receive equal conceptual prominence in the homepage first screen.
- **Consequences:** The information architecture must prevent professional material from swallowing the personal dimensions while still serving recruiters and collaborators clearly.

## D-003 — Static-first architecture

- **Date:** 2026-09-21
- **Status:** Accepted
- **Decision:** Use static generation wherever practical and add runtime services only for a concrete requirement.
- **Consequences:** V1 can remain fast, portable, inexpensive, and easy to operate. Dynamic features require an explicit architecture decision.

## D-004 — GitHub is the source of truth

- **Date:** 2026-09-21
- **Status:** Accepted
- **Decision:** GitHub is the long-term source of truth for code, durable content, and project documentation.
- **Consequences:** Important decisions must not live only in chats or deployment dashboards. Secrets and private personal data remain outside Git.

## D-005 — Provisional implementation stack

- **Date:** 2026-09-21
- **Status:** Proposed
- **Decision:** Begin evaluation with Next.js, TypeScript, and MDX.
- **Consequences:** This is the working baseline, not an irreversible commitment. The first implementation spike must confirm static output, localization, content authoring, performance, and host compatibility.

## D-006 — Production hosting is not ChatGPT Sites by default

- **Date:** 2026-09-21
- **Status:** Accepted
- **Decision:** Do not assume ChatGPT Sites is the production environment.
- **Consequences:** Production deployment will be chosen through a China-aware evaluation. ChatGPT Sites may be used only if explicitly selected for a separate preview or experiment.

## D-007 — Mainland China access is a first-class deployment criterion

- **Date:** 2026-09-21
- **Status:** Accepted
- **Decision:** Production options must be evaluated with real mainland China accessibility and performance evidence.
- **Consequences:** No global hosting vendor is treated as a mainland China SLA by assumption. ICP filing, mainland infrastructure, Hong Kong/global regions, DNS, third-party assets, and compliance are evaluated before launch.

## D-008 — Control early operating cost

- **Date:** 2026-09-21
- **Status:** Accepted
- **Decision:** Prefer low fixed cost and low operational burden during the initial phases.
- **Consequences:** Avoid an always-on server, database, CMS, or paid SaaS until usage or features justify them. Cost control must not prevent future portability.

## D-009 — Preserve a path to dynamic features

- **Date:** 2026-09-21
- **Status:** Accepted
- **Decision:** The initial static architecture must allow later addition of accounts, comments, APIs, search, and other dynamic functions.
- **Consequences:** Stable content IDs and integration boundaries are required. No dynamic provider is selected yet.

## D-010 — Foundation before deployment

- **Date:** 2026-09-21
- **Status:** Accepted
- **Decision:** Complete repository verification and foundation documentation before scaffolding or deployment.
- **Consequences:** This initial repository state contains documentation only. There is no website deployment or ChatGPT Site.

## Open decisions

- primary domain and defensive registrations;
- final information architecture and route labels;
- visual direction and typography;
- framework confirmation;
- English/Chinese URL and fallback strategy;
- production hosting and DNS;
- analytics and privacy posture;
- contact mechanism;
- media storage;
- search implementation;
- conditions for accounts and comments.
