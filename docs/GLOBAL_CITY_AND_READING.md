# Global city search, language and reading expansion

## Worldwide city picker

The observatory keeps its six dated fallback cities, while both city fields are now editable comboboxes. Focus or open the arrow for familiar choices; type Chinese, English or another indexed place name to search Open-Meteo’s GeoNames-based geocoder. Returned country, administrative area, time zone and coordinates disambiguate names. The API supports exact two-character queries and prefix matching from three characters; this is place-name matching rather than semantic web search.

Typing is debounced for 500 ms and paused during IME composition. Chinese queries also use an alternate character form where relevant, at most two geocoding calls per query. OpenCC’s character dictionary is used for query expansion; its phrase-aware traditional-to-simplified converter formats Chinese result labels. Only those modules are loaded on demand, rather than the full conversion bundle. They are served from this site; there is no translation service or paid API. Upstream licences are included at `/licenses/opencc-js.txt`.

Queries are cached in visit memory for 24 hours, bounded to 24 query entries. Aborted or partial results are not cached; partial success is identified in the UI. A 429 starts a 60-second cooldown, requests have a ten-second timeout, and changing a keyword aborts the previous request. API responses are validated for city type, coordinates, ID, name bounds and a usable time zone. Distinct GeoNames IDs remain separate even when names match.

A searched city initially has no forecast: the card says so, values remain missing, and CSV is disabled until both selected providers are available. The update button fetches the existing weather and CAMS forecast endpoints for the pair. Forecast caches are now coordinate-specific and bounded to 48 provider entries. Failed providers retain their previous data. Model coordinates are checked with longitude wrapping around the date line. Missing solar events are represented as null, including polar conditions.

The CSV includes region/country in dynamic city headings and neutralises spreadsheet-formula prefixes in text without changing negative numeric readings. The six stored fallback cities remain available without a geocoding connection. Global data coverage does not imply guaranteed reachability from every region or network.

Official references: [Open-Meteo geocoding](https://open-meteo.com/en/docs/geocoding-api), [OpenCC JavaScript](https://github.com/nk2028/opencc-js), [GeoNames](https://www.geonames.org/). Existing forecast-source, licensing and cost details remain in [CITY_OBSERVATORY.md](CITY_OBSERVATORY.md).

## Language choice

The neutral home URL `/` negotiates on a new page load: an explicit `lang=en|zh` query wins, then a saved manual language, then the browser’s primary language. Chinese language variants select the Chinese site; other languages select English. The script runs before normal page rendering. Explicit `/zh` and deep article URLs keep their language, query and fragment.

Manual language links save `ronaldo-language-v1`; the menu also offers Auto / 跟随浏览器. Auto removes a one-use `lang` override, follows the browser and preserves the current article, query and fragment. If storage is denied, a manual English home choice uses `/?lang=en` to avoid being redirected back to Chinese. No language API or location lookup is used.

## Reading and projects

The reading catalogue now contains 28 items: the existing 21 directory entries plus seven individual project entries. The original three IDs (`work`, `formula-1`, `gaming`) remain canonical, and directory aliases map to them. Existing v1 lists and cross-tab updates continue to work. Unrecognised IDs are rejected.

The collection starts with three recommendations plus saved items; visitors can reveal all 28. Directory cards, individual notes, project details and the observatory have save controls. Three new thematic routes connect cities/greenways, requirements/interfaces and evidence/data. Saving a route adds its valid items atomically without removing earlier saves.

Project fragments reveal and open the requested entry even if a previous filter hid it, including repeated jumps to the same fragment.

The project fieldbook adds Chengdu Zhonghuan, grounded in the original bilingual August 2026 CV: three fiscal years of operating information, warehouse/material planning, manufacturing coordination and customer/project follow-up. All seven entries gain retrospective process commentary; the source-supported contribution and later reflection remain distinct. Existing estimated-benefit qualifiers and generated-data descriptions remain.

The previous city card incorrectly associated Chengdu with Siemens. It now links Chengdu Zhonghuan to the background section. Siemens remains Shanghai in the CV and project fieldbook. Original CV source text and images are unchanged.

## F1 live-data options — checked 17 October 2026 (Singapore)

| Option | Verified capability and cost | Decision for this batch |
| --- | --- | --- |
| OpenF1 Community | Historical sessions from 2023, free without authentication; 3 requests/second and 30/minute. | Existing historical tools stay available. |
| OpenF1 Sponsor | €9.90/month for personal historical + live access; REST/MQTT/WebSocket, 6 requests/second and 60/minute. Provider describes about 3 seconds of upstream delay. Its live window runs from 30 minutes before to 30 minutes after a session. | Strongest next candidate for timing, gaps, laps and tyres. No subscription purchased. Public-site usage terms, protected server-side credentials, shared caching and hosting quotas need review before connection. |
| API-Sports Formula-1 | Official page offers 100 requests/day free, with larger paid quotas. A key/account is required for integration. | A candidate for trial and low-frequency data. Live coverage, delay and public redistribution suitability have not been verified; 100/day is too small for unrestricted high-frequency use. |
| Official F1 App / F1 TV | Official consumer live timing, telemetry, tyre and driver-map features; subscription and availability vary by region. | Linked as an external viewing service, not treated as a public embedding API. |

Primary sources: [OpenF1 access/pricing](https://openf1.org/), [OpenF1 docs](https://openf1.org/docs/), [API-Sports Formula-1](https://api-sports.io/sports/formula-1), [F1 subscription comparison](https://f1help.formula1.com/article/F1-TV-subscription-comparison).

This batch adds a local, minute-resolution schedule countdown using the already-retrieved session start times. It makes no extra background API calls and does not infer red flags, actual starts or live positions from a clock. The official-service and historical-explorer links provide separate paths for live viewing and post-session study. No paid accounts, credentials or polling services have been added.

## Deferred ideas

Keep LinkedIn and GitHub as the current social links. Additional public handles can be added when the owner chooses to provide them; Instagram is not being added. Further ideas include shareable city comparisons and a historical F1 playback, using already available data before considering paid live feeds.
