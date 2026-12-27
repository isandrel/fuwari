# Markdown for AI tools

Every published post is also there as Markdown, for AI tools and for readers who paste it into one. It is made when the site is built, from the same file as the page.

| What | Where | For |
| --- | --- | --- |
| "Copy as Markdown" | After the length of a post | Readers. Chat assistants read the page as HTML, so a paste gives them the clean text |
| The Markdown of a post | `/posts/my-post/index.md` | Tools and people who have the address |
| The same address | `/posts/my-post/` with `Accept: text/markdown` | Coding agents that ask for Markdown, such as Claude Code, Cursor and OpenCode |
| A list of all posts | `/llms.txt`, as [llmstxt.org](https://llmstxt.org/) describes | Tools that look for an index |

Each page names its Markdown and the list in its `<head>`. The Markdown names the page as its source, in its front matter and in a `Link` header, so search engines keep to the page.

A draft has none of this.

## What the text looks like

| In the post | In the Markdown |
| --- | --- |
| `:::bars`, `:::cards` and the other blocks | The title in bold, then the table or list, then the caption |
| `:::references` | A list under its title |
| `:::note` and `> [!NOTE]` | A quote with its title in bold |
| `:::embed` and a picture from the post's own folder | The title or description, with a link to the page. The caption stays |
| `::github{repo="owner/name"}` | A link |
| Code | Unchanged. A title stands above it in bold |
| Diagrams | The Mermaid source, with its description |
| Links to this site, or to a section | Full addresses |

The RSS feed uses the same text.

## Settings

`config/default/posts/markdown.toml` holds the defaults. Change them for the whole site in `config/site/posts/markdown.toml`, or for one post in its front matter:

```yaml
design:
  markdown:
    button: false
```

| Key | Default | What it does |
| --- | --- | --- |
| `enabled` | `true` | Whether a post has Markdown at all |
| `button` | `true` | Whether the button shows |
| `label` | `"Copy as Markdown"` | On the button |
| `done` | `"Copied"` | On the button, for a moment after a copy |
| `icon` | `"content-copy-outline-rounded"` | A name from [Material Symbols](https://icon-sets.iconify.design/material-symbols/) |
| `event` | `"copy-markdown"` | The name under which Umami counts a copy. `""` counts nothing |
| `on-page` | `"drawn on the page"` | The link beside something that Markdown cannot show |

## How it works

| File | Does |
| --- | --- |
| `src/plugins/plain-markdown.ts` | Turns the Markdown of a post into plain Markdown |
| `src/utils/markdown-utils.ts` | Adds the facts of the post, and reads the settings |
| `src/pages/posts/[...slug]/index.md.ts`, `src/pages/llms.txt.ts` | Write the files |
| `src/components/PostMarkdown.astro`, `src/scripts/copy-markdown.ts` | The button. Without JavaScript, or when the browser refuses the copy, it opens the Markdown |
| `functions/posts/_middleware.ts`, `public/_routes.json` | The answer to `Accept: text/markdown` on Cloudflare Pages |
| `public/_headers` | `Vary` and the source of the Markdown |

A new visual block needs nothing here: its name comes from `src/plugins/visual-blocks/blocks.ts`.

The function runs only for `/posts/*`, not for the `.md` files, pictures or other pages. Each run counts toward the [daily limit of Workers](https://developers.cloudflare.com/pages/functions/pricing/) on the free plan, which all Workers of an account share. After each deploy, `scripts/check-cache.mjs` asks the live site for a post with that header and without it. On another host, leave `functions/` and `public/_routes.json` out: everything but the third row of the first table still works.

These files of the theme were changed, each by a few lines: `src/pages/posts/[...slug].astro` (the button and the link in the head), `src/layouts/Layout.astro` (the script and the link to the list), `src/pages/rss.xml.ts` (the same text for the feed), `src/content/config.ts` (`design` in the front matter), `src/global.d.ts` (a type).

## What was left out

- `llms-full.txt`, all posts in one file: no sign that anyone needs it, and it only grows.
- "Open in ChatGPT" and similar links: a service can change its address at any time, and the copy works for all of them.
- Hidden hints for agents in the page: [one blog that counted](https://evilmartians.com/chronicles/which-ai-actually-reads-your-site-two-months-of-llm-traffic-measured) saw none of them followed.
