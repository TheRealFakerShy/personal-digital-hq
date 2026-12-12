# Night Lines / 夜行列车

A fictional night train connects four cities in Ronaldo’s life. Open `/life/night-lines` or `/zh/life/night-lines`. The home page, Explore directory, quick search, Life menu and Life page also lead here.

![Night Lines desktop view](images/night-lines.webp)

[English mobile view](images/night-phone.webp) · [About page](images/night-about.webp)

## From a window to a story

- Beijing pairs the rooflines, ring roads and changing light with air quality, finish timing and route planning.
- Bloomington links a tower behind the trees, a missing beat and a lit window to framing, rhythm and art direction.
- Ithaca uses a hill, a bridge and a return journey to revisit urban systems, sustainable education and earlier Cornell work.
- Singapore links the bay, a transfer and the first train to the Singapore chapter, transit modelling and the time bridge.

The twelve bilingual captions describe imagined scenes. The stylised vehicle, weather and music are composed for this site. They carry no timetable or live forecast claims.

## Playback and sharing

Choose a city and a time of day, then select clear skies, rain or meteors. The train starts parked. Playback and sound each require a gesture and both pause in a hidden tab. The scene runs at up to 24 fps. The cached sky, skyline, water and bridge only redraw when their inputs change. Speed cycles between 1×, 2× and 0.5×. A slider selects a still frame without playback.

The ticket hash has the form `#ride=city-light-weather-frame-seed`. City ranges from 0 to 3, light and weather from 0 to 2, frame from 0 to 100 and seed from 1 to 9999. The language switch carries the selected view. A shared link opens paused. A private caption is drawn only into the exported 2160 × 1260 PNG. Sound, speed and caption are excluded from the ticket.

Each city has its own tempo, melodic line and root note. A local renderer folds note tails across an eight-bar loop and produces 24 kHz, 16-bit mono PCM. Rain adds a deterministic noise layer and meteors add upper chimes. Changing city, light or weather stops the current score. The visitor can start the new arrangement or save a WAV.

`/api/night-lines.json` contains the four scores, scene links and bilingual onward reading. The interactive page uses the bundled data directly. No audio library, tile service or remote API is needed by the experience. The existing weather panel elsewhere on the site retains its own fallback.

## Personal pages and time

About and Contact have direct links into their content. Now uses four cards with an updated building note. The journal and project archive keep their standalone links. Field Archive offers two densities and preserves the current comparison, expansion state and filters during layout changes. With scripts off, Explore keeps its complete directory in a compact index.

The clock panel compares the visitor’s time with Beijing, Bloomington, Ithaca and Singapore. A one-hour step changes the instant and each city uses its own time zone rules. The calendar file is a private 30-minute event with UTC times and no attendees. The panel adds no saved state and does not request device location.

## Local checks

The table lists Chinese document scroll heights in CSS pixels in Chromium with scripts enabled, reduced motion, default type and a 900px viewport height. The comparison starts at `20c3bed`. Weather state, loaded fonts and presentation preferences can change the values.

| Page | Before 390 | After 390 | Before 1440 | After 1440 |
| --- | ---: | ---: | ---: | ---: |
| Home | 23144 | 21465 | 20345 | 18852 |
| About | 15104 | 13793 | 10817 | 9544 |
| Now | 4046 | 3548 | 3137 | 2458 |
| Contact | 6246 | 5616 | 4631 | 3883 |
| Field Archive | 28589 | 22259 | 17116 | 10717 |
| Explore | 26707 | 26625 | 17425 | 17480 |
| Life | 32897 | 32982 | 21916 | 22019 |

Use `node scripts/generate-night-lines.mjs` to rebuild the four local covers with Chromium. An installed browser can be selected with `CHROME_PATH`. After exporting the site, run `node --test tests/night-lines.test.mjs` and the Playwright suite in `tests/browser/night-lines.spec.ts`. The tests cover ticket bounds, WAV content, all twelve routes, language changes, real downloads, no-script use, compact archive controls and city time comparisons.
