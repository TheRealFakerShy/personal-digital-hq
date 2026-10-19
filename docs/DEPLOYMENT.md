# Deployment

## Status

The initial production release is live on Tencent Cloud EdgeOne Makers in the global availability zone excluding mainland China. `www.ronaldoli.com` is the canonical host; `ronaldoli.com` redirects permanently to it. Both custom domains have managed HTTPS certificates. Production and preview environments are separated, and a second global project that includes mainland China is reserved but has no public-domain traffic until filing and migration decisions are complete.

## Objectives

- Reliable access for the intended mainland China and global audiences.
- Low initial fixed cost and operational burden.
- Portable source, content, domain, and data.
- Predictable builds and reversible releases.
- Secure secret handling.
- A clear path from a static V1 to optional dynamic services.

## Non-assumptions

- ChatGPT Sites is not the default production environment.
- A globally popular host is not automatically reliable in mainland China.
- A CDN name alone does not prove mainland performance.
- Hong Kong hosting does not guarantee mainland latency or availability.
- Mainland infrastructure may require ICP filing and other compliance work.
- A self-managed VPS is not necessary merely because dynamic features may exist later.

## Candidate deployment patterns

### Global static/edge platform

Best for a low-cost MVP and global audience. Must be tested from mainland China and must avoid critical third-party resources that are inaccessible or slow there.

### Hong Kong or nearby regional hosting

May provide a practical unfiled intermediate option, but cross-border quality must be measured across networks and times. Operational burden varies by provider.

### Mainland China hosting

Potentially best for mainland performance, but domain filing, identity/entity requirements, provider rules, content obligations, and operational scope must be understood before commitment.

### Dual-region architecture

A later option if audience and traffic justify separate mainland and global delivery. It introduces synchronization, routing, compliance, observability, and incident complexity and is not a V1 default.

## Evaluation matrix

Before selection, score each candidate on:

- mainland reachability across major networks;
- mainland and global latency;
- build support for the confirmed Next.js output mode;
- custom domains, TLS, IPv4/IPv6, and DNS control;
- cache behavior and invalidation;
- preview environments;
- deployment and rollback reliability;
- third-party asset dependencies;
- logs and monitoring;
- security and secret management;
- data location and compliance;
- monthly fixed cost and usage-based cost;
- export, migration, and vendor lock-in;
- support quality and operational workload.

Testing must use representative pages and assets, not an empty hello-world page.

## Application constraints

- Prefer static output for V1.
- Self-host fonts and critical front-end assets when licensing permits.
- Avoid runtime calls to services that may be blocked or unreliable for the target audience.
- Keep host-specific adapters separate from domain and content code.
- Do not put secrets in Git, client bundles, MDX, build logs, or screenshots.
- Use environment-specific configuration for local, preview, and production.
- Maintain a content and data export path.

## Environments

### Local

Developer machine, fixture data, and no production credentials.

### Preview

EdgeOne Makers preview environment connected to the preview branch. Preview URLs must not expose private draft content or secrets.

### Production

The `main` production environment serves `https://www.ronaldoli.com`. Production changes should come from reviewed commits and a reproducible build.

## Future release flow

1. Merge a reviewed change to the release branch.
2. Run type, lint, content, link, accessibility, and build checks.
3. Produce an immutable build artifact where supported.
4. Deploy to preview or staging.
5. Run smoke tests from relevant regions.
6. Promote the same tested revision to production.
7. Verify domain, TLS, critical routes, media, metadata, and monitoring.
8. Roll back to the previous known-good revision if validation fails.

The exact branch and promotion strategy will be chosen after the host and CI system are selected.

## Dynamic services

Accounts, comments, search, APIs, databases, analytics, or object storage may be deployed independently of the static front end. For each service, document:

- purpose and owner;
- data classification and location;
- authentication and authorization;
- abuse, spam, and moderation controls;
- backups and restore tests;
- retention and deletion;
- monitoring and incident response;
- cost limits;
- export and replacement path.

## Launch checklist

- [x] Initial production provider and non-mainland acceleration region selected.
- [ ] Mainland China and global tests completed.
- [x] Canonical domain, redirect, DNS, and managed TLS verified.
- [ ] Legal/compliance needs reviewed for the selected infrastructure and features.
- [ ] Secrets configured outside Git.
- [ ] Third-party fonts, scripts, embeds, and APIs tested from target regions.
- [ ] Accessibility and performance budgets pass.
- [ ] Privacy, attribution, and contact information are correct.
- [ ] Monitoring and rollback are tested.
- [ ] Source revision and deployment are traceable.

## Current decision gate

The non-mainland production release is intentionally reversible. Do not route the public domain through mainland China nodes until:

1. an ICP filing is complete and accepted for the intended site scope;
2. the same source revision passes preview validation in the mainland-capable project;
3. mainland and global tests show a material benefit;
4. API, data-location, privacy, moderation, cost, and rollback implications are recorded in [DECISIONS.md](DECISIONS.md).

## Current hosting boundary

The application produces a portable `out/` static artifact and is currently deployed through EdgeOne Makers. The repository remains the source of truth. Hosting-specific behavior is limited to `edgeone.json`, environment bindings, managed certificates, and DNS; content and domain ownership are not coupled to the provider.


## Optional browser weather integration

The brand/navigation batch remains a static export. Its only optional runtime data request is a visitor-initiated HTTPS GET to `api.open-meteo.com`, after browser geolocation permission. Do not add an API key or site-side location logging. If introducing Content-Security-Policy, account for this optional connect-src and the small pre-paint theme initializer. If introducing Permissions-Policy, allow same-origin geolocation where intended. Denied permission or an unavailable provider must retain the fallback UI.

Before commercializing the site or materially increasing weather traffic, re-evaluate the free endpoint's non-commercial terms and quota. No automatic paid upgrade is configured.

## Default city/weather refinement

D-018 adds default browser requests to https://ipwho.is/ and https://api.open-meteo.com/. No backend or EdgeOne billing feature is introduced. A future CSP must allow these connect-src destinations; preserve the head appearance initializer and same-origin device geolocation where intended. Device location is optional, while default city estimates are sourced from the requesting browser's network IP rather than an IP guessed by site JavaScript.

Coarse IP estimates/weather are cached in the current browser session for 30 minutes. Failures back off instead of repeated automatic retries. Confirm both providers from the production network; quotas or regional connectivity failures should leave clocks, theme fallbacks, reading, and downloads working. Free quotas are not a commitment to unlimited service and no paid fallback is configured.

## Account and comment service foundation — 19 October 2026

The client now bundles `@waline/client@3.16.1` and requires Node 22+. `edgeone.json` pins supported build runtime 24.18.0. Public comments remain closed unless `NEXT_PUBLIC_WALINE_SERVER_URL` is configured at build time. That value contains only the public HTTPS service URL; all database, JWT and SMTP credentials belong exclusively to the independent service. See [COMMUNITY_AND_RAID_DESK.md](COMMUNITY_AND_RAID_DESK.md) for the activation and validation sequence. No live backend has been provisioned.

## Prepared independent service package

`deploy/waline/` is a separate optional Node service with its own pinned package and lockfile. The EdgeOne static build does not install or run it. Its source preparation does not activate accounts or public comments. Select a host and complete its documented runtime, mail, persistence, moderation and connectivity checks before setting the static site public service URL.
