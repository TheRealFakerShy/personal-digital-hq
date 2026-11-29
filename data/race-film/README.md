# Race Film archive

These three normalized session snapshots contain historical timing, stops and results retrieved from the [Jolpica-F1 contributors](https://github.com/jolpica/jolpica-f1) via their Ergast-compatible API on 2026-11-29. The data in this directory and the derived downloadable JSON/CSV are licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). [Provider terms](https://github.com/jolpica/jolpica-f1/blob/main/TERMS.md).

The import compacts timing rows, converts durations to integer milliseconds, joins records on the source driver ID and stores race numbers in the rows. The site computes aligned deltas from the normalized archive. The lap rank is the reported position on that numbered lap, with classification stored separately.

Source URL pattern: `https://api.jolpi.ca/ergast/f1/{year}/{round}/{laps|pitstops|results}/?limit=100&offset={offset}`. Keep every page of each endpoint as `{year}-{round}-{endpoint}-{offset}.json` and run `node scripts/import-race-film.mjs <folder>` from the project root. The regular build uses the committed snapshots. See the provider's [rate limits](https://github.com/jolpica/jolpica-f1/blob/main/docs/rate_limits.md) for refreshes.
