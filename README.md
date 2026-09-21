# Personal Digital HQ

The long-term personal website and digital headquarters for **Jinglin Li × LJL**.

This repository is the source of truth for the site's code, content model, design system, architecture, and deployment decisions.

## Product direction

The homepage introduces four equal dimensions of the same person:

- Career & projects
- Formula 1
- Gaming
- Life

The site is not a conventional portfolio with personal interests hidden behind the professional profile. It is a coherent, layered home for work, writing, interests, experiments, and a long-term personal archive.

## Architecture principle

**Static-first, dynamic-on-demand.**

The initial site should be inexpensive and operationally simple. Content that can be built statically should remain static. Accounts, comments, databases, search services, APIs, and other dynamic systems are added only when a concrete product need justifies their cost and complexity.

## Proposed technical baseline

- Next.js
- TypeScript
- MDX
- GitHub as the long-term source of truth

The framework choice remains provisional until the first implementation milestone. Production hosting must be evaluated for real-world accessibility in mainland China; ChatGPT Sites is not the assumed production environment.

## Current phase

**Foundation only.** The repository currently contains planning and governance documents. No production deployment has been created.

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
