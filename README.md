# Personal Digital HQ

The long-term personal website and digital headquarters for **Ronaldo Li** (formally Jinglin Li / 李京霖), with the **LJL** monogram.

This repository is the source of truth for the site's code, content model, design system, architecture, and deployment decisions.

## Product direction

The homepage introduces four equal dimensions of the same person:

- Work & learning
- Formula 1
- Gaming
- Life

The site is not a conventional portfolio with personal interests hidden behind the professional profile. It is a coherent, layered home for work, writing, interests, experiments, and a long-term personal archive.

## Architecture principle

**Static-first, dynamic-on-demand.**

The initial site should be inexpensive and operationally simple. Content that can be built statically should remain static. Accounts, comments, databases, search services, APIs, and other dynamic systems are added only when a concrete product need justifies their cost and complexity.

## Technical baseline

- Next.js App Router with static export
- TypeScript in strict mode
- File-based bilingual MDX
- Scoped React components and global design tokens
- GitHub as the long-term source of truth

The Phase A implementation confirms this baseline without selecting a production host. Production hosting must be evaluated for real-world accessibility in mainland China; no DNS or deployment work is part of this phase.

## Current phase

**Production engineering foundation.** The repository contains a static-first application shell, bilingual route skeleton, initial MDX content structure, tests, and governance documents. No production deployment has been created.

## Local development

~~~sh
npm install
npm run dev
~~~

Run all quality gates with `npm run check`. A successful build writes a portable static site to `out/`.

Canonical section routes are `/work`, `/formula-1`, `/gaming`, `/life`, `/about`, `/now`, and `/contact`. Simplified Chinese counterparts use the `/zh/` prefix.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [Content model](docs/CONTENT_MODEL.md)
- [Decisions](docs/DECISIONS.md)
- [Roadmap](docs/ROADMAP.md)
- [Deployment](docs/DEPLOYMENT.md)

## Working rules

1. Keep durable decisions in the repository.
2. Prefer portable, standards-based content and infrastructure.
3. Avoid introducing a service before its value is clear.
4. Keep private information and secrets out of Git.
5. Test mainland China and global access before selecting production hosting.
