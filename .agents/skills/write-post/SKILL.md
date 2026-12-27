---
name: write-post
description: Write, revise, check and publish a post on Isandrel's Blog (this repository). Use when asked to write, draft, edit, update, unpublish or publish a blog post or guide here, to turn notes or a finished project into a post, or to hide or restore a post.
---

# Write and publish a post

## 1. Agree on the topic

Use the topic and angle the owner gives. Read [references/editorial.md](references/editorial.md) first: it holds the reader, the two kinds of post and the checks before publishing, and wins over the general advice below.

Search `src/content/posts/` for the subject. Update an existing post (set `updated:`) instead of writing a second one on the same thing.

## 2. Create the file

```bash
bun run new-post my-post-slug
```

The slug becomes the permanent address, so make it short, lowercase and hyphenated, with no date. Then set the front matter:

```yaml
---
title: "Setting Up Example on Cloudflare Workers"
published: 2026-01-31
description: "One sentence on what the reader gets. Search results and link previews show it."
image: ""            # or ./cover.jpg, with the post in its own folder as index.md
tags: [Cloudflare Workers, Self-Hosting]
category: "Development"
draft: true          # until the owner approves it
lang: "en"
---
```

Reuse existing tags and categories, with the same spelling:

```bash
grep -rhE '^(tags|category):' src/content/posts | sort | uniq -c
```

## 3. Write

- Open with what this is and who it helps, in one short paragraph. No warm-up.
- Start headings at `##`. The page title is the only level 1 heading, and the table of contents shows two levels.
- Write from work that was really done: the problem, the choice and its cost, the result, what broke. Never invent experience, numbers or quotes.
- Check every version, price, command and limit against its official source on the day of writing. Name the source of any figure, and say when it is the vendor's own claim.
- Run the commands you publish, or say that they were not run.
- Replace real domains, account IDs, tokens and paths with obvious placeholders.
- End with `## References`: links titled with the source's own title.

Markdown extras, each with a full example in this repository:

| Need | Write | Example |
|---|---|---|
| Callout | `:::note`, `:::tip`, `:::important`, `:::warning`, `:::caution`, closed by `:::` | `src/content/posts/markdown-extended.md` |
| Repository card | `::github{repo="owner/name"}` | `src/content/posts/markdown-extended.md` |
| Code with a title, marks or folds | fence options | `src/content/posts/expressive-code.md` |
| Diagram | a `mermaid` fence with `accTitle` and `accDescr` | `src/content/posts/software-factory-ai-coding-agents.md` |
| Video | the site's embed code | `src/content/posts/video.md` |

## 4. Check

1. Read it in `bun run dev` at phone and desktop width, light and dark: diagrams, tables, long code lines, links, cover.
2. Go through both lists in [references/editorial.md](references/editorial.md): "Before publishing" and "Confidentiality check".
3. Set `draft: false`, then run `bun run check`, `bun run build` and `bun run test:e2e`. A draft is left out of the build, so a build with `draft: true` proves nothing about the post.

Without a local install, push the branch and let the pull request run them.

## 5. Publish

Merging publishes. Open a pull request, show the owner the full text and where it will appear, and merge only after they approve that text. A request to write a post is not approval to publish it.

After the deploy, open the live address and check that the post is on the home page, in the archive and in `/rss.xml`.

## Hide or restore a post

Set `draft: true` or `draft: false` and merge. Keep the file. Before hiding, search the repository for links to the post and fix them.
