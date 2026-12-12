# Reading edition

## Front page and sections

The four cover tabs keep keyboard navigation and a native destination. Four links under the cover lead to the latest additions, interests, the reading desk and the education timeline. The first three studios share a spread. The other eight use a native accordion with a side preview on wide screens.

![Chinese home at 1440 CSS pixels](images/edition-home.webp)

[Open the 390 px mobile view](images/edition-phone.webp)

Explore places the directory first. The four pillars put their chapter guides below the opening artwork. Gaming and Life move the ten studio invitations below their own material. Work pairs the cases and Formula 1 pairs the interactive tools. The journal defaults to summaries and also offers titles and a gallery. Filtering and order survive view changes.

## Page map

Open the bookmark ring in the shared header or press Alt+J. The ring tracks page progress. The map reads visible headings from the reading root each time it opens. Studio summaries and the reading desk also register as destinations. Search accepts multiple keywords and Enter follows the first match. A jump moves focus, opens the selected disclosure when applicable and keeps one previous scroll position for the same path. Escape closes the dialog.

![Searching the English home page](images/edition-map.webp)

## Paired passages

Open `/life#reading-pairs` or `/zh/life#reading-pairs`. Each of the 48 notes links to one of 24 bilingual pairings. A reader can also choose both notes, languages and paragraphs independently. The bilingual button uses the other published edition of A, with the paragraph number bounded to the available text. Paragraph numbers indicate position. They do not guarantee sentence-level alignment.

![Comparing two accounts of a race finish](images/edition-pairs.webp)

The share link carries two `slug.locale.zeroBasedParagraph` values separated by `~`. Parsing checks length, identifiers, locale and bounds against the published inventory. Each source link uses a one-based `#note-paragraph-N` anchor. Markdown export includes both source URLs. Up to eight pairs can be saved under `ljl-reading-pairs-v1` in local storage. With storage blocked, links and download still work. Without JavaScript the original notes, initial excerpts, chapter links and studio previews remain available.

`/api/reading-pairs.json` is generated during export. Each language contains a theme list with reading links and a note index with paragraph counts. The desk itself requires no network request to this endpoint. Future notes can be added to `lib/reading-pairs.ts` in pairs. Keep published slugs stable and check the coverage assertion when expanding the collection.

## Layout measurements

Local Chromium, Chinese pages, default text size, reduced motion, 900 px tall viewport. Each value is the document scroll height in CSS pixels after fonts settle, with default controls. Base commit `562f1aa`. Results vary with fonts and content.

| Page | 390 px before | 390 px after | 1440 px before | 1440 px after |
| --- | ---: | ---: | ---: | ---: |
| Home | 24589 | 23144 | 21801 | 20345 |
| Work | 30212 | 28981 | 21782 | 19774 |
| Formula 1 | 17474 | 16452 | 13342 | 12129 |
| Gaming | 32554 | 28465 | 23064 | 18182 |
| Life | 51739 | 32897 | 30512 | 21916 |
| Explore | 28216 | 26707 | 18924 | 17425 |

Run `node --test tests/reading-pairs.test.mjs tests/guided-reading.test.mjs tests/routes.test.mjs` against the built export. Browser coverage lives in `tests/browser/edition.spec.ts` alongside the existing editorial, chapter, journal and navigation tests.
