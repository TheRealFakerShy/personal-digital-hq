# Inquiry and public signals release

Base: merged PR #18, main `e04a576499c2ff8e863cd0eef9d4a8f54a351066`.

## What ships

- Contact gains a bilingual inquiry desk with topic, name, reply email, message, complete email preview, native email entry and copy fallback. The public recipient was verified against both user-supplied CV editions. The user's current request authorizes publishing an email contact route; phone details remain excluded.
- The default mode prepares a mail draft. It does not claim to send a message, create a ticket or persist visitor text. Longer drafts use copy/paste to avoid mail-client URL truncation. Without JavaScript, the native email link remains available.
- An optional Formspree endpoint enables actual form submission after explicit processing disclosure. Native validation, a basic bot field, a 12-second timeout, duplicate-click prevention, abort cleanup and preserved input on failure are implemented. Only an HTTP success with `{ "ok": true }` produces a submitted acknowledgement. This does not establish inbox delivery. The default release contains no configured endpoint.
- Formula 1 gains a dated OpenF1 schedule and post-race podium snapshot, explicit refresh, UTC/device/UTC+8 time zones, start-only calendar reminders and spoiler disclosure. A request uses session metadata, then the latest race completed more than 30 minutes earlier. Results are matched to drivers by session identity and driver number.
- Updates are optional, deduplicated, validated and cached for 15 minutes in the tab, with an in-memory fallback when storage is denied. Failures retain the prior snapshot and impose a short retry cooldown. There is no polling, key, paid live feed or server proxy. Dates and source remain visible; an expired stored weekend is identified after hydration.
- Work gains a requirements-to-acceptance notebook grounded in the public CV's requirements role. Its threshold and request inputs are explicitly fictional, independently reconstructed examples. They are not employer policy, deployed screens or business outcomes. Informatics, systems engineering and management are connected through an authored learning network with institutional links.
- Home and quick navigation link directly to the new experiences. The single manually maintained Now snapshot is reviewed on 16 October 2026. Chinese game references add the national-service official site and a Chinese Fisher guide while preserving international references.

## Receive inquiries

Current default: email drafts go through the visitor's own mail application. No message is automatically uploaded.

For direct submission, create a Formspree form linked to the intended recipient, verify the receiving address and provide its public endpoint, such as `https://formspree.io/f/abcdefgh`. Set `NEXT_PUBLIC_CONTACT_ENDPOINT` in the preview/production build environment and rebuild. The endpoint ID is public configuration; the website needs no mailbox credential or secret API key. Domain restrictions and the provider's spam settings should be configured in its dashboard. Test on the owner's intended networks before relying on it for important inquiries.

| Option | Reception | Cost/limits checked 16 October 2026 | Fit |
| --- | --- | --- | --- |
| Email draft | Visitor confirms and sends through their mail service | No added website service charge | Available now, with copy fallback |
| Formspree | Email forwarding and provider submission dashboard | Free tier: 50 submissions/month, 30-day archive | Recommended first direct-submission step |
| FormSubmit | Email forwarding after address activation | Advertises unlimited forms/submissions; default Google reCAPTCHA | No account setup, but activation and regional CAPTCHA behaviour require evaluation |
| Own edge endpoint + mail API | Custom reception and retention | Depends on chosen services and quotas | Consider when volume or workflow justifies server-side validation, abuse controls and maintenance |

Official references: [Formspree plans](https://formspree.io/plans), [Formspree AJAX guide](https://formspree.io/blog/ajax-contact-forms/), [FormSubmit documentation](https://formsubmit.co/documentation), [FormSubmit activation](https://formsubmit.co/help).

The optional configured mode was built and tested with an intercepted dummy endpoint: successful acceptance and provider rate-limit failure both passed. No test email or real inquiry was sent. The normal build then clears the endpoint before all static/browser checks.

## Data and external material

The committed snapshot was retrieved directly from OpenF1 on 16 October 2026. Upcoming Austin session starts and the Singapore podium were checked against the independent Jolpica responses; the official F1 calendar confirms the weekend. The data is factual, attributed community material, not official live timing. No article body, broadcast, headshot, track image or third-party logo is copied.

Maintainers can refresh the fallback with Node 22.18+ / Node 24:

```bash
node --experimental-strip-types scripts/update-race-snapshot.mjs --check
node --experimental-strip-types scripts/update-race-snapshot.mjs
```

The script reuses the same parser as the browser, identifies the client and replaces the JSON only after successful validation. It is not part of the build and has no scheduled billing or credential requirement. A failed source request leaves the prior file in place.

Sources: [OpenF1 documentation](https://openf1.org/docs/), [OpenF1 access model](https://openf1.org/), [official F1 calendar](https://www.formula1.com/en/racing/2026), [Jolpica next race](https://api.jolpi.ca/ergast/f1/current/next.json), [Jolpica last result](https://api.jolpi.ca/ergast/f1/current/last/results.json), [NUS curriculum](https://mim.nus.edu.sg/academics/programme-structure-and-curriculum/), [Cornell programme](https://courses.cornell.edu/programs/systems-engineering-meng/), [IU Informatics](https://luddy.iu.edu/academics/undergraduate/bs-informatics.html), [NUS BizBeat](https://bizbeat.nus.edu.sg/), [Chinese Fisher wiki](https://ff14.huijiwiki.com/wiki/捕鱼人), [national-service official site](https://ff.web.sdo.com/).

News entries lead to the publisher rather than copying feeds or articles. LinkedIn's official help supports a public-profile badge, but this release retains the native profile cards and links: [LinkedIn help](https://www.linkedin.com/help/linkedin/answer/a517984?query=badge). A future opt-in badge or selected public post can be considered separately after checking its actual embed behaviour. No claim of guaranteed access from every region is made.

Retrieved coursework that had an anonymous-assessment requirement remains unpublished in this batch. No submitted essay, AI log, unique case dataset, private project draft or personal photograph is added. Further substantial cases should use final approved artifacts with clear individual/team attribution; an original Life feature needs a specifically selected public-safe photo or story.

## Validation

Passed: formatting, lint, TypeScript, the production static build, 35 static tests and all 137 main Chromium tests. A separately configured build passed two additional intercepted-provider tests. The snapshot updater also passed a real-source dry run without modifying the committed snapshot. Desktop and Chinese mobile screenshots were reviewed; 20 targeted text-contrast combinations returned zero flags at 4.5:1 normal / 3:1 large text. Initial-script gzip sizes increased by 548 bytes on Home and 11,802 bytes on the generic section routes, with no new runtime dependency or media asset. These are build artifact sizes, not measured real-user loading times. Scope includes both languages/themes, 360/390/768/1024/1440 px, no JavaScript, keyboard, clipboard denial, failed network/service responses, storage/cache behaviour, source identity, time zones and calendar encoding. The text-contrast audit is targeted, not a full accessibility certification.
