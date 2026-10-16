# City observatory

`/life/city-observatory` and `/zh/life/city-observatory` are static-export routes. Six public city-centre coordinates connect the tool to existing education, work and life stories; they are not residence coordinates. No visitor geolocation is requested.

## Data and cost

- Weather: Open-Meteo forecast API, temperature and precipitation probability.
- Air: Open-Meteo air-quality API with `domains=cams_global`, PM₂.₅, PM₁₀, ozone and nitrogen dioxide. These are model forecasts, not station observations. The global air model is approximately 45 km / three-hour native resolution, interpolated hourly by the API.
- Each request covers one city, one provider and 24 hours, using UTC Unix seconds. Updating a pair makes at most four calls. No automatic refresh, API keys, account, subscription or paid fallback is configured.
- Successful datasets are cached in module memory for 30 minutes during the visit. Cache entries are also rejected if their final forecast hour has passed. A 429 response puts further updates into a 60-second cooldown; there is no retry loop. Requests time out after ten seconds and are cancelled on city changes or unmount.
- The free service currently permits non-commercial use, including personal sites without advertising/subscriptions. Published limits are 600 calls/minute, 5,000/hour, 10,000/day and 300,000/month. Direct browser requests do not impose a server-side global quota; these controls reduce calls per visit. Reassess provider terms if the site is monetised or usage grows. No uptime or mainland-China reachability is promised.

Official references: [weather docs](https://open-meteo.com/en/docs), [air docs and CAMS attribution](https://open-meteo.com/en/docs/air-quality-api), [terms](https://open-meteo.com/en/terms), [pricing](https://open-meteo.com/en/pricing). Data is attributed to Open-Meteo / CAMS under CC BY 4.0; the UI and CSV identify sources and the modifications (selection and plotting).

## Saved fallback

`lib/city-forecast-snapshot.json` was fetched from the public endpoints on 16 October 2026 at approximately 21:56 UTC. Every provider/city has its own retrieval time, full request URL, returned model coordinates, units and 24-hour array. The snapshot period begins at 21:00 UTC on 16 October. It is deliberately dated, never presented as an indefinitely current observation. The browser marks ended periods. Build and normal page rendering make no external calls.

To refresh the snapshot, request `forecastUrl(city, provider)` for all six `cities` and both providers, then replace each `{fetchedAt,url,data}` record with the actual response and capture time. Run the strict parser and browser tests before publishing. Do not substitute generated numbers when a provider is unavailable.

## Reading and interaction

- Compare matching UTC instants only; local date/time and daylight-saving offsets use IANA time zones. Sunrise/sunset use the existing local SunCalc calculation. No key or external feed is needed for those calculations.
- Metric units and hourly lengths are validated, with finite bounded values or explicit nulls. Missing values remain gaps in curves and empty cells in CSV. Partial provider failures retain the relevant previous dataset and report the city/provider.
- Provider retrieval times, model-grid coordinates and saved/live provenance follow each displayed metric. CSV includes UTC, both local times, units, sources and retrieval times.
- Native selects, range input, previous/next buttons, a scrollable data table and descriptive chart labels support keyboard use. The saved initial comparison and native details/table remain readable without JavaScript. Decorative motion respects reduced-motion settings.

## Editorial expansion in this batch

Four notes have been expanded in both languages: Singapore walking/food choices, kitchen planning, interface design and the grey-sky question. The coconut drink is now described as a comparison considered in conversation, rather than an established habit. Kitchen passages remain meal plans, not claims of completed cooking. The English tower note no longer repeats its opening thought.

The game shelf adds the original Neurax run’s 69% cure progress and three-biohazard score, the 25 September Necroa/community-guide reflection, a qualitative Simian Flu success after multiple attempts, and a fuller CatLife reflection. The CatLife snapshot date/counts remain unchanged. Additional Simian statistics were not added without the original evidence.
