# One Move / 一步之差

The interactive portfolio lives at `/work/reel` and `/zh/work/reel`. The six scenes are short simulations designed for the site. Each links to its full project. The cases, commentary and default inputs are available at `/api/reel.json`.

![Chinese desktop player](images/one-move-cafe.webp)

[English mobile player](images/one-move-duet.webp) · [Work in the light theme](images/one-move-work.webp)

## Try it

- Compare five arrivals per minute with four, keeping two baristas. A backlog of ten becomes zero after ten minutes.
- Run two simultaneous loops at five and eight beats. Save the result, then change five to six. With the tempo at 120 BPM, the next shared accent moves from 20 to 12 seconds. Audio starts on demand and ends at the next shared accent. Editing either loop or leaving the page stops it.
- At an eight millisecond finish gap, compare 124 and 125 fps. The decision uses the unrounded interval.
- The three double bills each open a new tab with four takes. The original selection stays in the first tab.

## State and access

The URL fragment holds a current shot followed by up to six saved shots in order. Each shot contains a zero-based scene ID and two bounded integers. No free text, personal data or account storage is needed. A shared link restores both the active scene and saved shots. The booklet is a standalone HTML document with the selected settings and results, source links and a return link. External links need connectivity.

Generated SVG illustrations and local WebP previews, integer inputs, Web Audio and a static JSON endpoint keep the scenes independent of hosted media or third-party API calls. Each scene has a text description and an example that works without scripts. The hint function prefers a one-dial solution, then minimises the sum of slider travel normalised by range. The scenes illustrate simplified assumptions. They do not ingest race timing, utility, or transport records.

## Finding sections

Home, Explore, Work, Formula 1, Gaming and Life retain the complete reading order by default. Each page has four shorter views. A filter changes visibility while keeping controls mounted. A link to a hidden anchor restores the full page, as does opening the page map. Section markers are empty template elements, so these pages require no client-side reparenting. When adding another section, keep it inside its topic or precede it with a `data-slice` marker. The topic labels live in `components/section-filter.tsx`.

## Local measurements

Chinese pages, 390 × 900 CSS pixels, reduced motion, Chrome. Measurements include the header and footer. The middle column is the full new page. The right column measures a selected topic.

| Page | Before | Full page | Selected topic |
| --- | ---: | ---: | ---: |
| Work | 28,631 | 27,999 | 5,086 · 互动推演 |
| Gaming | 28,115 | 27,424 | 8,598 · 试玩与创作 |
| Formula 1 | 16,102 | 15,849 | 6,670 · 赛事数据 |
| Life | 32,982 | 32,741 | 3,927 · 城市生活 |
| Home | 21,465 | 22,174 | 4,858 · 新作 |
| Explore | 26,625 | 27,296 | 7,506 · 全站索引 |

The additional illustrated entrance makes Home and Explore longer in full view. Topic filters shorten the reading path and leave the full static content available. These measurements describe scrolling distance, not network performance.
