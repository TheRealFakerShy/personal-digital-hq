# Website content and localisation

Read this guide before adding or editing user-facing content. The owner's direction is to keep both languages natural, precise and individually well written, and to explain every batch of additions and edits in the delivery note.

## Chinese

- Write for a native Chinese reader. Preserve the meaning, evidence and qualifications; choose Chinese sentence order and idioms rather than translating English structure word for word.
- Use concrete verbs and identify the actor. Prefer “协调可持续发展组与建筑组” to “可持续性与建筑整合”, and “预计完赛时间差” to “终点时间差投影”.
- Keep appropriate professional terms, with a short explanation at first use. Do not replace a precise term with a broader claim merely to simplify the prose.
- Use established Chinese names for people, institutions and game terminology when verified. Retain the original for brands, code, data fields and names without a verified translation. In FF14, use Chinese-server terminology.
- Localise the complete experience: title, deck, controls, accessible names, metadata, search, directory entries and links to the same content. Decorative English can stay when it serves the design; essential instructions must be readable in Chinese.
- Avoid abstract noun stacks, machine-like disclaimers and repeated framing. Explain a boundary when it affects interpretation, with one concise note in the relevant place.
- Preserve a personal voice in field notes. Do not turn a small everyday observation into an invented achievement or a generic management lesson.

## CUSD terminology

| English | Chinese usage |
| --- | --- |
| Cornell University Sustainable Design (CUSD) | 康奈尔大学可持续设计团队（CUSD）; descriptive Chinese rendering |
| Sustainable Education project | 可持续教育项目 |
| Community team lead | 社区组负责人 |
| Sustainability team / Building team | 可持续发展组 / 建筑组 |
| Integrator | 跨团队协调; use a verb describing the actual coordination |
| Configuration management | 配置管理; explain design versions, changes and consistency |
| Verification & validation | 验证与确认; check conformance to design requirements and fitness for actual needs |

## Evidence and source fidelity

- Distinguish the owner's individual contribution, team deliverables and later reconstruction.
- Preserve dates, numbers, source versions and qualifiers such as estimated, generated, hypothetical or historical. A school concept is not a claim that a school was built.
- Use the supplied original CV and submission materials for factual claims. A public organisation page gives context; it does not prove the owner's individual work.
- Preserve original CV layout assets and wording. The browser's text view may repair extraction whitespace and separate bullets, without changing words, punctuation or numbers.
- New narrative connections are editorial interpretation. Ground them in the linked material and avoid inventing decisions, outcomes, personal incidents or empirical results.

## Review and delivery

1. Read each changed passage as standalone Chinese; then compare its meaning against the English and the factual source.
2. Check the same labels in page content, metadata, search and related links.
3. Check wrapping, contrast and navigation in both themes and at small widths with enlarged text. Maintain keyboard access, reduced-motion behaviour and no-script reading.
4. Run checks appropriate to the affected functionality. Do not add brittle exact-text tests merely to freeze editable prose.
5. In the final delivery, list affected areas, separate new functionality from editorial changes, give useful before/after examples and state the validation outcome. Record fuller change details in the PR description.

## Article continuity

New Life notes inherit comments and manual reading markers through `lifeNotes`. Register any other new long-form article/tool path in `lib/community.ts` so both language editions share the same discussion and saved-position identity. Check the content directory, source links, language route, no-script reading and backup schema together. Never imply that local records are account-synchronised or publicly published.

## Personal-site voice (owner direction, 25 October 2026)

Remove generic position disclaimers, repeated “X is not Y” warnings and explanations addressed to an internal reviewer. State what a diagram, experiment or record shows in plain positive language. Keep source authorship, dates and meaningful “example / simulated / estimated” labels, preferably in one source or settings area; they prevent factual misrepresentation without interrupting the personal narrative. Actual account/storage availability and submission failures must remain clear.

## Visitor-facing copy

Keep the visible interface focused on the visitor's task: play, explore, choose, save or continue. Put implementation architecture, deployment constraints, validation commentary and reviewer explanations in development documentation and PRs. Explain a limitation in the interface only when it changes a concrete user choice or resolves an actual failure. Prefer short action labels and useful content over repeated contrastive disclaimers. Apply this rule to every future addition and edit.
