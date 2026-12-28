# Outdated note

A setup guide goes out of date when a product changes its menus, prices or commands. A line over the guide tells the reader so once nobody has updated it for 180 days: "This guide was last updated 8 months ago. Some steps may have changed since."

## Turn it on for a guide

It is off, because most posts explain something or argue for a view and do not expire. Each setup guide turns it on in its front matter:

```yaml
design:
  outdated:
    enabled: true
```

A guide about something that changes fast can warn sooner, for example with `after: 90` beside `enabled`.

The days count from `updated`, or from `published` without it. After you have checked a guide, set `updated` to that day and the line goes away.

## Settings

`config/default/posts/outdated.toml` holds the days, the words, the color and the icon. Change them for the whole site in `config/site/posts/outdated.toml`.

## How it works

The site is built once and read for months, so the browser counts the days (`src/scripts/post-age.ts`). Without JavaScript, the line stays hidden. The [Markdown of the post](markdown-for-ai.md) already holds both dates.

These files of the theme were changed, each by a line or two: `src/layouts/Layout.astro` and `src/pages/posts/[...slug].astro`.

The idea came from [Firefly](https://github.com/CuteLeaf/Firefly), another fork of Fuwari. The code here is new.
