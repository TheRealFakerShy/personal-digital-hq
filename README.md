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

The initial production release is hosted on Tencent Cloud EdgeOne Makers in the global availability zone excluding mainland China. Source and content remain portable static output; mainland reachability is being measured before any ICP-backed expansion.

## Current phase

Phases A through D2 are accepted and merged. The initial custom-domain release is live on EdgeOne Makers’ global availability zone excluding mainland China, with separate production and preview environments. Launch hardening and measured mainland/global validation now precede Phase D3 representative detail content.

## Local development

Install the exact dependency tree:

~~~sh
npm ci
~~~

Install Playwright's Chromium browser once per development environment:

~~~sh
npm run browser:install
~~~

Linux CI or a fresh Linux container can install Chromium and its system packages together with `npx playwright install --with-deps chromium`. The ordinary command above avoids attempting to install Linux packages on macOS.

Start local development with:

~~~sh
npm run dev
~~~

Run the complete quality gate with `npm run check`. It performs one production build, generated-output tests, and browser tests. A successful build writes a portable static site to `out/`.

Run browser QA independently from a clean checkout or clean build state with `npm run test:browser`; that command creates the production export before starting Playwright.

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
5. Continue testing mainland China and global access before expanding to mainland infrastructure.


## Verify the deployed version

`npm run build` also writes `out/build-info.json` with the build timestamp and Git revision when available. It contains no environment variables, branch names or repository URLs.

After the hosting deployment finishes, run:

```sh
npm run check:deployment -- https://www.ronaldoli.com
```

The check reads that build identity and probes the Work case and project fieldbook as well as the Life, game, note, exhibit and directory pages for their expected content. A successful GitHub merge is separate from a successful hosting deployment; a missing page or old build should be checked in the Tencent Cloud deployment logs.
