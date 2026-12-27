---
name: check-analytics
description: Check and repair the page view (PV) and unique visitor (UV) counters on Isandrel's Blog, which use Umami through the umami-proxy Cloudflare Worker. Use when the counters show dashes, stay at the same number or look wrong, when the deploy step "Check the live visitor counters" fails, or before and after changing the blog's address, the Umami site or the Worker.
---

# Check the visitor counters

## How it works

```text
reader's browser on the blog
  ├─ /script.js      tracking script ─┐
  ├─ /api/send       counts a visit   ├─ umami-proxy Worker ─ Umami Cloud
  └─ /public-stats   PV and UV        ┘
```

- The blog side is `umamiConfig` in `src/config.ts`, the tracking tag in `src/layouts/Layout.astro`, and `src/scripts/umami-stats.ts`, which fills in the numbers.
- The Worker is a separate repository, `umami-proxy`. Its `ALLOWED_ORIGIN` must equal the origin of `site` in `astro.config.mjs`. Merging there deploys it.
- The Worker keeps each result for 5 minutes, so a new visit does not show at once.

## Check

```bash
bun run check:analytics
```

It reads the live site and adds no visit. The deploy workflow runs it after every deploy. From CI and other data centers, Cloudflare answers some requests with its bot page. The script then names what it could not check: look at those on the blog in an ordinary browser, and never try to get past the bot page.

`/public-stats` opened directly sends no origin, so it can show numbers while the blog itself is refused. Always check from the blog's own page too.

## Find the cause

| What you see | Likely cause | Fix |
|---|---|---|
| Dashes everywhere, `/public-stats` works when opened directly | `ALLOWED_ORIGIN` is not the blog's address | Change it in `umami-proxy` |
| Dashes everywhere, `/public-stats` returns 502 | The Umami share link was removed or changed, or Umami is down | Compare the Worker's `UMAMI_SHARE_ID` secret with the share link in Umami; the owner does this |
| Numbers show but never rise | `/api/send` is refused, `data-domains` is not the blog's host, or the visitor is not counted | See below |
| One post shows dashes | Its slug has characters that `POST_PATH_PATTERN` in the Worker refuses | Rename the slug before publishing, or widen the pattern |

A visit may be missing on purpose: Umami skips automated browsers, ad blockers can stop the script, and `umami.disabled` in local storage turns it off. Test with an ordinary browser: open one page, wait 5 minutes, reload, and expect one more page view.

Visits that were refused while something was broken cannot be recovered. Say from which day the numbers are incomplete.

## When the blog's address changes

Change these together, Worker first: `ALLOWED_ORIGIN` and the test address in `umami-proxy`, then `site` in `astro.config.mjs` and `origin` in `scripts/check-seo.mjs`. Then run the check.
