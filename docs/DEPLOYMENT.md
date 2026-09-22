# Deployment

## Status

No deployment has been created. This document defines evaluation rules and a future release process; it does not select a production host.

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

Per-change review environment when the selected host supports it. Preview URLs must not expose private draft content or secrets.

### Production

The public domain and approved runtime configuration. Production changes should come from reviewed commits and a reproducible build.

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

- [ ] Production provider selected through documented evidence.
- [ ] Mainland China and global tests completed.
- [ ] Domain, DNS, and TLS verified.
- [ ] Legal/compliance needs reviewed for the selected infrastructure and features.
- [ ] Secrets configured outside Git.
- [ ] Third-party fonts, scripts, embeds, and APIs tested from target regions.
- [ ] Accessibility and performance budgets pass.
- [ ] Privacy, attribution, and contact information are correct.
- [ ] Monitoring and rollback are tested.
- [ ] Source revision and deployment are traceable.

## Current decision gate

Do not deploy until:

1. information architecture and representative content exist;
2. the technical spike confirms the output mode;
3. production candidates have been tested for mainland China access;
4. cost, portability, and compliance tradeoffs are recorded in [DECISIONS.md](DECISIONS.md).

## Phase A boundary

The application is configured to produce an `out/` static artifact solely to verify portability. No hosting adapter, deployment workflow, provider account, DNS record, or domain purchase is configured. The canonical URL in metadata is descriptive and does not indicate that the site is live.
