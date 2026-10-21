# Independent comment service — prepared, not deployed

This directory is a separate optional Node service. The static EdgeOne build does not install or run it. No public host, DNS record, certificate, administrator or SMTP account has been created. Temporary databases and fixture accounts have been exercised locally. Direct dependencies are pinned to Waline server 1.43.4 and admin 0.36.0, checked against npm metadata on 19 October 2026. Preserve their upstream licences.

## Prepare on the chosen server

1. Use Node 22+ and copy this directory to the installation directory (the Nginx example uses `/opt/ronaldo-community`). Run `npm ci` after reviewing the included lockfile. SQLite uses a native module; install the compiler/Python prerequisites if no matching prebuilt binary is available.
2. Copy `.env.example` to a private `.env`. Set the actual service hostname, secure domains and a randomly generated JWT secret of at least 32 characters. Keep `LOGIN=force`, moderation and the posting interval enabled.
3. Run `npm run check`. It checks configuration shape and field relationships, never prints the secret values, and does not claim network or database verification.
4. Run `npm run init` once. It downloads the upstream initial SQLite file from an exact pinned commit, checks its Git blob SHA and SQLite header, and creates a new database exclusively. An existing database is never replaced. The pinned schema commit is a source snapshot, not a claim of a server release tag; the isolated API check below has passed against this pinned server/schema combination.
5. Run `npm start` under the chosen process manager. The upstream default listens on port 8360. Keep that port private and publish only through the HTTPS proxy. Adapt certificate and installation paths in `nginx.example.conf`.
6. The proxy serves the locally installed admin bundle under `/admin/`; the configured URL points to that file instead of upstream unpkg. Check its CSS/assets and the complete login UI in the selected environment.

Before public registration, create the owner's administrator at `/ui/register` while access is restricted. The upstream first registered user becomes administrator. Decide and configure SMTP privately before relying on address verification, reset messages or notifications. Unconfigured SMTP is not a working mail integration.

## Isolated runtime regression

After installing dependencies, provide a local copy of the exact upstream SQLite file identified in `init-sqlite.mjs`:

```sh
npm run test:runtime -- --schema /absolute/path/to/waline.sqlite
```

The runner verifies its Git blob SHA/header/size before use. It starts the actual installed server on loopback, creates disposable admin/reader fixtures in temporary copies, checks 12 API behaviours and removes the processes/data afterwards. It uses a curated environment rather than `.env`, does not print tokens or credentials, and configures no SMTP. This is API and persistence verification, not a browser UI, proxy, mail or public-network test. Do not point it at a production database: it accepts the unchanged pinned initial file only.

Default startup provides an empty local OAuth-service manifest through a JSON data URL. The pinned middleware otherwise fetches a remote social-provider registry on every request, including native email login. Native email/password remains available with the local manifest. Set `OAUTH_URL` explicitly only when configuring a trusted social-provider registry. The fixture worker rejects external calls made through global fetch; it is not a general network sandbox.

## Activate the website after runtime verification

- Check `/api/comment` read access, denial of unauthenticated posting, registration/login/logout, moderation, approval, reply and deletion. Restart the service and verify an approved comment survives.
- Back up the persistent SQLite file using SQLite's supported backup facility or a consistent stopped-service copy; test restoration on a separate instance. Never run `init` over an existing database or rely on copying a live file without its state.
- Test mainland and overseas reachability of the service, login/admin assets and required mail flow. Self-hosting removes a required admin CDN, not the need to test actual connectivity.
- Then set the static site's public `NEXT_PUBLIC_WALINE_SERVER_URL` to the real HTTPS address and rebuild. Database, JWT and SMTP secrets stay exclusively here.

Leave the public URL empty until these checks pass. An isolated loopback API test has passed; a publicly deployed service and the remaining production checks have not been verified. Hosting cost depends on the selected host; no paid resource or automatic paid upgrade is provisioned.

Official references:

- https://waline.js.org/en/guide/deploy/vps.html
- https://waline.js.org/reference/server/env.html
- https://waline.js.org/en/guide/get-started/

## Mail-path regression and eventual public probes — 22 October

`npm run test:mail -- --schema /absolute/path/to/the/pinned/waline.sqlite` checks registration email verification and the password-reset/change sequence using the actual pinned service and a disposable loopback SMTP receiver. Seven checks pass. It sends no external mail and uses no operator credentials. This does not verify a real mailbox provider, browser flow, global token revocation or public deliverability.

After the real host/proxy is prepared, run:

```sh
npm run check:public -- --server https://comments.your-domain.tld --site https://www.your-domain.tld
```

This reads the API, CORS preflight, native account page and pinned local JavaScript asset. It neither creates an account nor sends a message. Failed rows identify a layer to inspect; passing rows do not replace browser sign-in, mail, moderation, backup and mainland/overseas checks. The command has fixture-transport coverage but has not been run against an owner public service. Keep the site's public URL empty until the complete activation sequence above is satisfied.
