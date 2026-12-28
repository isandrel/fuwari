---
name: write-post
description: Write, revise, check and publish a post on Isandrel's Blog (this repository). Use when asked to write, draft, edit, update, unpublish or publish a blog post or guide here, to turn notes or a finished project into a post, or to hide or restore a post.
---

# Write and publish a post

## 1. Agree on the topic

Use the topic and angle the owner gives, in the sense the owner gave them. Most posts explain something or show how to do it, and need no opinion. Two kinds have a layout of their own. Use one only where it fits:

| Kind | Write it when | Front matter | Copy the order from |
|---|---|---|---|
| Explainer or guide | The reader wants to understand something, follow steps or look something up | none | an existing guide |
| Reading notes | The post is about one text or a few, and what the owner takes from them | `kind: reading` | `src/content/posts/example-reading-notes.md` |
| My take | The owner has said a view and wants to argue for it | `kind: idea` | `src/content/posts/example-my-take.md` |

Before you draft the post, send the owner its title and one sentence on what it says, with an exact Chinese translation. Both are theirs to accept or change.

Read [references/editorial.md](references/editorial.md) first: it holds the reader, what a post contains and the checks before publishing, and wins over the general advice below.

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
image: ""            # or ./cover.jpg, with the post in its own folder as index.md. Links show it, or else a card with the title
tags: [Cloudflare Workers, Self-Hosting]
category: "Development"
kind: reading        # or idea; leave the line out for an explainer or a guide
series: my-series    # with part: 2, only when the post belongs to one (docs/post-series.md)
design:              # only in a setup guide: a line warns the reader when it gets old (docs/outdated-note.md)
  outdated:
    enabled: true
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
- Never mention the author's employer, or whether the author has one. Describe products by public facts, with a source, and not as recommendations.
- Name sources as described in "Sources and other posts" below.

### Titles and headings

A reader who sees only the title knows what the post is about.

- Name the subject and what the post does with it: "How ChatGPT's New Interface Works", "What to Put in AGENTS.md". The name of the product, tool or study belongs in it.
- No riddle, slogan, metaphor or clever contrast that makes sense only after the post: not "Your AI Product Gets One Surprise".
- No verdict such as right, wrong or best on something that has none. A design has reasons and costs; say those.
- Headings follow the same rules. Read the title and the headings alone: they must tell what the post covers.
- Test it: ask someone who has not read the post, or a fresh agent with only the title, what it is about. Change the title when the answer is wrong or vague.

### Whose view it is

A post needs no opinion. A clear explanation is enough reason to publish.

- Write an opinion only where the owner has said it. Do not make one up to give the post an edge, and do not turn a plain topic into a claim.
- Before you write, look for what the owner has already said about the subject. A post never argues against it. When a source does, show the source to the owner first. Example: the owner's view on AGENTS.md is that shorter is better.
- Keep what a source says apart from what the owner thinks, so that a reader can tell which is which.
- Never invent experience, numbers or feelings for the owner. Write "I think" only for what the owner has accepted.
- Do not only reword a source either. Explain it better: a drawing, an example, a test that was really run, two sources side by side, or a prompt to copy.
- When a study supports a rule, read its detailed tables for the cases that go against the rule, and say so in the post.
- Explain one process in one form: a drawing, a list of steps or prose, not two of them.

**Reading notes (`kind: reading`)**

1. One paragraph of one or two sentences says what the post covers. Do not open with a list or a card of what was read: the reader wants the point first. Name each source where its finding comes up, and put author and date in `:::references`.
2. `:::takeaways[My reading]` says what the owner makes of it. When the owner has given no view, write `:::takeaways[In short]` with what the source shows.
3. The rest explains the source: what it shows, what it does not show, and what a reader can do with it.
4. `:::references` at the end, each entry with author and date: `- [Title](https://…), Author, January 31, 2026`.

**My take (`kind: idea`)**

1. `:::claim` holds the owner's view in one plain sentence, as the owner said it.
2. Then the argument, an example or a drawing, and the strongest objection with an honest answer: `:::cards{columns=1}`, with the objection as the bold name and the answer under it.
3. Sources are evidence, linked in the sentence that needs them. There is no list at the end.

### Show it instead of describing it

Text alone is hard to read. Let a visual carry every comparison, flow and set of numbers, and use the text for what it means. Then cut the sentences that only repeat it. Aim for one visual in each main section, and none that only decorates.

| The reader needs | Write | One line |
|---|---|---|
| The sentence that the post argues for, at the top of a take | `:::claim` | One paragraph |
| The few points to leave with, at the top | `:::takeaways[Title]` | `- One point` |
| Two to four separate findings | `:::stats[Title]` | `- **40% lower** what it means` |
| Amounts to compare, with a range if known | `:::bars[Title]` | `\| Tokens \| +77% \| 60% \| 96% \|` |
| Many amounts of two to four kinds, with a legend that filters and a card for each bar | `:::bars[Title]` with columns named `Kind`, `Note`, `Detail` | `\| Builds \| 48 \| Machines \| 8 at a time \| A sentence more \|` |
| The parts of one whole, up to four | `:::split[Title]` | `\| Still open \| 57% \| A note \|` |
| One part of the whole that matters most | the same, with that part in bold | `\| **Unclear request** \| 10% \| The note points at it \|` |
| How many are left after each step | `:::funnel[Title]` | `\| Read the comment \| 1,300 \|` |
| Two to four things side by side in words, or code before and after | `:::cards[Title]` | `- **Name** what it is` |
| Two things, row by row | `:::compare[Title]` | `\| Time to merge \| 2.5 h \| 21 h \|` |
| One value over time, with one event | `:::trend[Title]` | `\| Week 3 \| 24 h \| A limit on open items \|` |
| A short procedure at a glance | `:::steps[Title]` | `1. **Do this** why or how` |
| A flow with branches or a loop | a `mermaid` fence with `accTitle` and `accDescr` | |
| A prompt or checklist to copy | a `prompt` fence | `Read <the file> …` |
| Many facts about many things | an ordinary table | |
| Something only this post draws, such as a mock-up of a screen or a small thing to try | `:::embed[Title]{src="my-post/sample.html"}`, with the file in `src/embeds/` | |
| Where the claims come from, at the end | `:::references` | `- [Title of the source](https://…)` |

`src/content/posts/visual-blocks.md` shows each block with its full Markdown. Copy from there. It is a draft, so open it in `bun run dev`.

- Close every block with `:::`. Tables need a header row.
- Copy each value exactly as the source gives it. All values in one block share a unit.
- The title of a chart says what it shows, as a sentence. Bold colors its one figure: `[Two queues hold **71%** of the open items]`.
- A paragraph after the table or list becomes the caption. Name the source with a link there. Say when a figure is an estimate, a correlation, or the author's own arithmetic, and what a range line stands for.
- A block keeps its defaults unless the content asks for something else. Then change that block, not the CSS: `:::cards[Title]{tone="violet" columns=1}`, or `design:` in the front matter for the whole post. All keys: `docs/visual-blocks.md`. A value for the whole site goes in `config/site/`, never in `config/default/`.
- Blocks move a little when they come into view and answer to the pointer, a tap and the keyboard. The text must not depend on it. To keep one still: `{enter=false hover=false}`.
- Plain tables, notes and `::github` cards have the same look without a block. Put `:::table[Title]{sortable=true}` around a long table that readers will want to sort, and nothing around the others. `{fold=true}` closes a long table under its title.
- A count in a post comes with its full table: "31 of 132" needs the 132, folded, so that a reader can check it.
- The blocks bring their own colors: a soft fill, with the figure or the point in the same color. Never add a strip of color, gray included, to the edge of a card, a box or a table, a colored band behind column names, a gradient border or a glow. The tests fail on strips and bands.
- A sample for `:::embed` is one HTML file with its own CSS and no script. It needs no component, and the caption says that it is a mock-up. Start from `src/embeds/example.html`; the rules are in `docs/visual-blocks.md`.
- Keep two looks apart. A mock-up of another product shows the original as it is, with its colors and strips, and nothing that you added; compare it with the real thing before you publish. The blog's own blocks and tables follow the owner's look, as above. Never restyle a mock-up to the owner's taste, and never take the look of a mock-up into a block.
- In a diagram, `{a decision}` and `[(stored data)]` get a color of their own, so use the shape that fits. Keep the words in a box short, and draw from top to bottom (`TB`).
- Labels and numbers are drawn as text, so they need no separate description. Wrong data stops the build with the reason.

### When no block fits

Go through the table above for every post, before you force content into the nearest block or fall back to prose. Then one of these is true:

- A block fits. Use it, and change its look with its own keys.
- A block almost fits. Give it the missing key or column for every post, not a special case for this one.
- A new block is needed. Two posts could use it, and it shows something that the others cannot.

A change to a block is its own pull request, merged before the post: generic, with every value in `config/default/`, overrides in `config/site/`, the front matter and `{}`, an example in `src/content/posts/visual-blocks.md`, tests in `e2e/`, and its rows in `docs/visual-blocks.md` and the table above. `docs/visual-blocks.md` ("Add or remove a block") has the steps. When other posts are being written at the same time, first ask whether someone is already building it.

### Give the reader something to use

Where the topic allows it, a post holds one or two short prompts, or a checklist, that the reader can copy and use right away. Leave them out where they would be forced: an opinion on a study may need none.

- Write them in our own words, for the reader's own project: name the goal, the limits, and what a finished answer looks like. Put a part to fill in between `<angle brackets>`.
- Run each one before publishing, as it stands in the post, and say in the report on what and with what result. Change the text and run it again when the result is not what the post says. Run it on a case where nothing is wrong, too: it must not invent a problem. A prompt that was not run does not go in. A result that goes against the claim of the post is reported in the post.
- Put it where the reader needs it, with a sentence before it on when to use it. Up to about 15 lines; a longer one is usually two prompts.
- Use a `prompt` fence, which wraps on a phone, has a copy button and marks the parts in `<angle brackets>`. The title says what it is for:

  ````markdown
  ```prompt title="Prompt: find the stale rules"
  Read AGENTS.md in <your repository>. For each rule, name the file that proves it is still true.
  ```
  ````

### Sources and other posts

1. Link the source on the words that name it or its finding, at the first place that rests on it: `[a study of 24 tasks](https://…)`. The sentence must make sense without opening the link. Link it again only where a reader would ask for it again.
2. End the post with one list, but for a take, each link titled with the source's own title:

   ```markdown
   :::references
   - [Agent Distraction](https://developers.googleblog.com/agent-distraction/)
   :::
   ```

   Numbers, order, the way back and the closed list come from the block. Write no numbers, no `## References` heading and no groups inside it. The address must be the same as in the text.
3. List what the text rests on. A product's home page or a command's manual that is only a convenience stays a link in the text. Keep an entry that the text does not link only when it is worth reading on its own.
4. Look for posts here on the same subject (`rg -il "agents.md" src/content/posts`) and link one where it carries the point further, in a sentence that says what the reader finds there: `/posts/agent-distraction/`. One or two are enough. Never add a list of related posts; add a link from the older post when it helps its reader.
5. Point to another part of the same post with `#its-heading` instead of "see below".

The build stops at a link to a post, a draft or a section that does not exist.

Other Markdown extras, each with a full example in this repository:

| Need | Write | Example |
|---|---|---|
| Callout | `:::note`, `:::tip`, `:::important`, `:::warning`, `:::caution`, closed by `:::` | `src/content/posts/markdown-extended.md` |
| Repository card | `::github{repo="owner/name"}` | `src/content/posts/markdown-extended.md` |
| Code with a title, marks or folds | fence options | `src/content/posts/expressive-code.md` |
| Diagram | a `mermaid` fence | `src/content/posts/software-factory-ai-coding-agents.md` |
| Video | the site's embed code | `src/content/posts/video.md` |

### What AI tools get

Every post also exists as Markdown, for the "Copy as Markdown" button and for tools that ask for it: `/posts/my-post/index.md`. Blocks become titles, tables and lists there by themselves. An `:::embed` only leaves its title and caption, so the caption or the text must say what the sample shows. To leave a post out, or to hide only the button, see `docs/markdown-for-ai.md`.

## 4. Check

1. Read it in `bun run dev` at phone, tablet and desktop width, light and dark: visual blocks, diagrams, tables, long code lines, links, cover. `e2e/views.spec.ts` checks every published post on an iPhone, an iPad, an Android phone and a desktop, and keeps pictures of the whole page: look at them.
2. Read it once more as a reader, from the title to the end, on a phone-sized screen, before anyone else sees it:
   - Cut what says the same thing twice, in the text or beside a visual. Cut a sentence that the reader would not miss.
   - Split a paragraph of more than four sentences, and a card that needs a second reading.
   - Cover the text around each visual: its title, labels and caption must be enough to understand it.
   - Follow every number in the text to its source, and every link to another post.
   - Do it again after a change. Say in the report what you cut and why.
3. Go through both lists in [references/editorial.md](references/editorial.md): "Before publishing" and "Confidentiality check".
4. Set `draft: false`, then run `bun run check`, `bun run build` and `bun run test:e2e`. A draft is left out of the build, so a build with `draft: true` proves nothing about the post.

Without a local install, push the branch and let the pull request run them.

## 5. Publish

Merging publishes. One post, one pull request:

1. Open it with the post file only and `draft: false`, so it can be merged as it stands. The pull request is the preview; do not build a preview page anywhere else.
2. In the chat, send the owner the link, what changed, anything outdated or wrong you found but left alone, and an exact Chinese translation of every new sentence. Report posts that are ready at about the same time together.
3. Merge when the checks pass and the owner has said yes to that post. The owner may also merge it. A request to write a post is not approval to publish it.

Never open a new post's address, in a browser or with a fetch, before the "Deploy to Cloudflare Pages" run for its merge has finished. Until then the address shows the home page, and Cloudflare can keep that copy there for up to a week. After the deploy, look first with a query added, such as `?check=1`, then open the live address and check that the post is on the home page, in the archive and in `/rss.xml`.

## Keep old posts true

What to do depends on what the reader came for:

| Post | When a fact is out of date |
|---|---|
| A guide or a list of tools | Correct the post itself and keep its address. Set `updated:`, and end the post with one short line in italics: what changed, and when |
| A dated opinion or a report | Leave it as it was written. Correct only what was wrong, and say so in a line. A new view is a new post, and each links the other |
| A post that another one replaces | Keep it, with a `:::note` at the top that links the new one |

- `updated:` is for new content. The sitemap gives it to search engines as the day of the last change. Leave it alone for a typo, a new look or another layout.
- Check each new fact at its official source on that day, and link it where it stands.
- One post, one pull request, as above. Show the owner every new sentence with an exact Chinese translation before it is published.

## Hide or restore a post

Set `draft: true` or `draft: false` and merge. Keep the file. Before hiding, search the repository for links to the post and fix them.
