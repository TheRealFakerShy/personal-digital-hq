# Content Model

## Status

Foundation model for a file-based MDX system. Fields may change after real content samples are tested.

## Principles

- Content remains portable and reviewable in Git.
- Stable IDs connect translations, tags, series, and related material.
- Presentation choices stay out of prose where possible.
- Public and private information are explicitly separated.
- New content types are introduced only when existing types cannot express the need clearly.

## Shared fields

Every publishable item should support:

| Field | Purpose |
| --- | --- |
| `id` | Stable, locale-independent identifier |
| `title` | Display title |
| `slug` | URL segment within its collection |
| `locale` | `en` or `zh` |
| `status` | `draft`, `unlisted`, or `published` |
| `summary` | Short description for cards and metadata |
| `publishedAt` | Original publication date |
| `updatedAt` | Meaningful content update date |
| `tags` | Controlled discovery terms |
| `hero` | Optional media reference |
| `seo` | Optional metadata overrides |

Dates should use ISO 8601. File names and IDs should use stable ASCII slugs.

## Primary entities

### Site profile

Canonical identity and site-wide metadata:

- public name: Ronaldo Li;
- formal name: Jinglin Li / 李京霖;
- compact mark: LJL;
- gaming identity: TheFakerShy;
- short and long biographies by locale;
- location wording suitable for public display;
- approved public links;
- contact channels;
- availability/status;
- default social and search metadata.

Sensitive contact details and private records do not belong in the public repository.

### Pillar

The four top-level dimensions:

- `work`
- `formula-1`
- `gaming`
- `life`

A pillar contains a stable ID, localized label and description, accent token, primary destinations, and optional featured content. Ordering should preserve equal homepage prominence.

### Project / case study

For professional, academic, personal, or experimental work:

- role and collaborators;
- time range;
- problem and context;
- constraints;
- decisions and approach;
- outcome or evidence;
- lessons;
- technologies;
- public links and media;
- visibility and disclosure notes.

Claims must distinguish measured outcomes from interpretation.

### Writing

Long-form or short-form publication:

- kind: article, note, essay, review, guide, or analysis;
- pillar;
- optional series;
- reading time generated at build time;
- sources/references;
- content warnings where appropriate;
- related projects or posts.

### Timeline entry

A dated event in education, career, projects, places, or personal milestones. It may link to a project or piece of writing but should not duplicate its full content.

### Now entry

A periodically updated snapshot of what Jinglin is studying, building, reading, playing, and following. Prior snapshots should remain archivable.

### Lab item

An interactive experiment or tool:

- problem and intended audience;
- lifecycle: concept, prototype, active, paused, or archived;
- input/output description;
- data sources;
- privacy and external-service notes;
- repository or demo link;
- fallback content when the interactive feature is unavailable.

### Media asset

Metadata for an image, audio item, video, PDF, or downloadable file:

- stable asset ID;
- file or provider location;
- media type;
- dimensions/duration when relevant;
- alt text;
- caption and credit;
- licensing and usage rights;
- focal point/crop hints;
- locale-specific text when needed.

## Example MDX front matter

~~~yaml
id: race-strategy-explorer
title: Race Strategy Explorer
slug: race-strategy-explorer
locale: en
status: draft
summary: An interactive exploration of Formula 1 race strategy.
pillar: formula-1
kind: lab
publishedAt: 2026-09-21
updatedAt: 2026-09-21
tags:
  - formula-1
  - data-visualization
~~~

## Localization relationships

Translated versions share the same `id` and use separate locale files. A translation is not assumed to be identical in tone or examples, but facts and publication status must not silently diverge.

Implemented file organization:

~~~text
content/
  en/
    now/
  zh/
    now/
~~~

Collections are added with representative content, not as empty folders. English uses canonical unprefixed routes; Simplified Chinese uses the `/zh` route prefix. Every public route has an explicit counterpart, so there is no silent per-field fallback.

The internal locale key `zh` maps to Simplified Chinese. Public document language and hreflang metadata use the more specific `zh-CN` value; `zh` is not emitted as the HTML language identifier.

## Taxonomy

Keep tags controlled and relatively small. Pillars are navigation concepts; tags are cross-cutting discovery terms. Do not create a new tag for every proper noun.

## Publishing workflow

1. Create or update the content file.
2. Validate required fields and relationships.
3. Preview both mobile and desktop presentation.
4. Review public/privacy implications and media rights.
5. Merge through Git review.
6. Build and publish through the eventual deployment pipeline.

## Future dynamic extensions

Accounts, comments, reactions, saved items, and private areas must live outside MDX and reference content through stable IDs. User-generated data needs moderation, deletion, export, abuse protection, and privacy policies before launch.
