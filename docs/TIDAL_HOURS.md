# Tidal Hours / 潮汐手记

An original fishing game and an illustrated, bilingual field guide. Open `/gaming/tideglass` or `/zh/gaming/tideglass`.

![Lantern Bay in the Chinese edition](images/tide-bay.webp)

## One cast

1. Choose a shore, tide and lure. The target updates before casting. The four shores each contain four fictional species. Every combination is playable at any hour.
2. In real time, wait for the float to dip. Strike with the main button or Space while it has focus. Hold to reel and let go to release. Staying inside the line's bright band while reeling earns progress. A prolonged excursion costs the catch. Switching away pauses active real-time play.
3. Turns remove both timing windows. Cast, strike, then alternate Reel and Release. The same tension rules apply one step at a time.
4. Save a catch card as a 1200 × 788 PNG. Open the aquarium for a 1200 × 675 wallpaper. It starts with four sample fish and switches to one of each species in the local guide after the first catch. Change the light or pause on a favourite arrangement.

![Aquarium with its preview school](images/tide-aquarium.webp)

## Guide, links and data

- `lib/tideglass.ts` defines the catalogue, game transitions, save validation and three daily targets. The day changes at midnight UTC+8 based on the device clock. Each target links to a setup. There is no location or weather lookup.
- `#cast=0` through `#cast=15` represent `shore * 4 + tide * 2 + lure`. A language switch carries this selection. Sharing sends only its URL. Changing a setup starts fresh at the chosen spot.
- `/api/tideglass.json` is a static version 1 catalogue of fictional waters, species, notes and setup fragments. Keep IDs stable across editions. The SVG guide and canvas aquarium use shapes from `lib/tide-specimens.ts`. The shores use `lib/tide-art.ts` and four local WebP previews.
- `rl-tidal-hours-v1` holds `{version:1,fish:[…]}`, with 16 nulls or `{count,best}` pairs. Best lengths are integer centimetres. Backups are standalone JSON files up to 4096 bytes. Import validates the whole file then takes the higher count and longest fish per species. Repeated imports do not add duplicate catches. Separate device totals are not summed.
- Daily marks use `rl-tidal-hours-v1-day` and stay on that browser. No account sync. When storage is unavailable the page keeps records in memory and offers JSON export. Both languages share the discussion and reading-position identity.
- Controls include opt-in sound, still water, motion preferences, pause and keyboard play. Without scripts the notes, illustrated guide, related reading and catalogue remain available.

<img src="images/tide-rain.webp" width="330" alt="Rain Harbour on a phone">

## Navigation and page layout

The four chapter menus now match bilingual titles, descriptions and paths. Enter opens the first match in the current language. Home and Explore share a poster shelf for Tidal Hours, One Move and Night Lines. The six One Move scenes remain individually accessible. Gaming has a separate entrance.

![New releases on the Chinese home page](images/tide-home.webp)

Chinese page heights in CSS pixels at 390 × 900 with reduced motion, using the previous export and this revision on the same browser setup.

| View | Before | After |
| --- | ---: | ---: |
| Home, new work | 4,858 | 4,475 |
| Explore, recent work | 7,018 | 6,635 |
| Gaming, play and create | 8,598 | 8,966 |

## Rechecking the release

Run `node --test tests/tideglass.test.mjs` for the engine and data contracts. Build the static export, then run `tests/browser/tideglass.spec.ts` and `tests/browser/mega-singapore.spec.ts` against it. Check normal motion, reduced motion, both language editions and no-script reading. The local Chrome sweep covered 300 public HTML pages at 390 and 1440 pixels with scripting disabled. The interactive checks used a local replay that blocks off-origin requests. These checks do not measure regional DNS, CDN or ISP reachability.
