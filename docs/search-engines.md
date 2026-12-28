# Search engines

What the site tells Google and other search engines, and what is left to do by hand.

## The sitemap needs no work

Every build writes `/sitemap.xml` again, and every merge to `main` builds and deploys. `/robots.txt` names the sitemap, so search engines find it and read it again on their own schedule.

- **A new post**: nothing to do.
- **A changed post**: set `updated:` in its front matter. That day becomes the date in the sitemap.
- **A hidden post**: set `draft: true`. It leaves the sitemap with the next build.

Submit the sitemap once in Search Console, to see there when Google last read it. Google asks for a new submission only after [big changes](https://support.google.com/webmasters/answer/7451001), such as a new address for the site.

## What it holds

| Page | Date in the sitemap |
| --- | --- |
| A post | `updated`, or else `published` |
| The home page and the archive | The newest date of any post |
| About | None, because nothing records when it changed |
| `/2/`, `/3/` and so on | Not in the sitemap. They only list posts, and search engines reach them through links |

The dates never come from the build. Google [uses them only while they are right](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), and it ignores `priority` and `changefreq`, so the sitemap has neither.

## Settings

`config/default/search/search.toml` holds the defaults. Change them in `config/site/search/search.toml`:

| Key | Default | What it does |
| --- | --- | --- |
| `dates` | `true` | Whether the sitemap gives dates |
| `list-pages` | `false` | Whether `/2/`, `/3/` and so on are in the sitemap |
| `image-preview` | `"large"` | The [largest picture](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag) that a search result may show: `"none"`, `"standard"` or `"large"` |

## On the pages

- The home page names the site as [`WebSite`](https://developers.google.com/search/docs/appearance/site-names), from `title` in `src/config.ts`. Search results take the name of the site from there.
- Each post describes itself as `BlogPosting`, with its dates, author and picture.
- The archive links every post in its HTML, so a crawler that runs no JavaScript finds them all.

`scripts/check-seo.mjs` checks all of this after each build, and stops the deploy when something is missing.

## Changed files of the theme

`src/layouts/Layout.astro` (the size of pictures), `src/pages/[...page].astro` (the name of the site), `src/pages/archive.astro` and `src/components/ArchivePanel.svelte` (the list is in the HTML), `astro.config.mjs` (the options of the sitemap).
