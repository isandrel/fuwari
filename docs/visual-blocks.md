# Visual blocks

Charts, cards and steps for posts, written as plain Markdown. They are drawn when the site is built, read the same without JavaScript, and follow the theme's color and dark mode. Their colors, sizes and limits are in the `config` folder.

## Write one

Put a table or a list between `:::name[Title]` and `:::`. This works in any post, with nothing to import:

```markdown
:::funnel[Few visits end in an order]
| Step | Count |
| --- | --- |
| Visits to the shop | 10,000 |
| Put something in the cart | 1,300 |
| Finished the order | 65 |

A paragraph after the data is the caption. Name the source here.
:::
```

| Block | Shows | Holds |
| --- | --- | --- |
| `claim` | The one sentence that a post argues for, at its top | One paragraph |
| `takeaways` | The few points to leave with. Needs a title | `- One point` |
| `stats` | Two to four separate findings | `- **40% lower** what it means` |
| `bars` | Amounts to compare, with a range if known. A row without a value starts a group, so pairs stand together | `\| Label \| Value \|`, and optionally `\| Low \| High \|`. Also `Kind`, `Note` and `Detail`: see [Bars with a legend and details](#bars-with-a-legend-and-details) |
| `split` | The parts of one whole. A part in bold comes forward, and its note points at it from above the bar | `\| Part \| Share \|`, and optionally `\| Note \|` |
| `funnel` | How many are left after each step | `\| Step \| Count \|` |
| `cards` | Two to four things side by side, or code before and after | `- **Name** what it is` |
| `compare` | Two things, row by row. The first row becomes the large figures | `\| \| One \| Other \|` |
| `trend` | One value over time, in equal steps, with one event | `\| Time \| Value \|`, and optionally `\| Note \|` |
| `steps` | A short procedure | `1. **Do this** why or how` |
| `references` | The sources of the post, at its end. See [Sources and links between posts](#sources-and-links-between-posts) | `- [Title of the source](https://…)` |

Bold in the title of a block colors the figure that the title is about: `:::bars[Two of six queues hold **71%** of the open items]`.

Tables need a header row. Wrong data, such as mixed units or shares that miss 100%, stops the build and says why. The RSS feed and the [Markdown of the post](markdown-for-ai.md) get the same data as ordinary tables and lists.

Every block with its full Markdown is in [`src/content/posts/visual-blocks.md`](../src/content/posts/visual-blocks.md). That post is a draft: run the development server and open `/posts/visual-blocks/` to see it.

## Bars with a legend and details

`bars` knows three more columns by their names. They can stand in any place, and each works without the others:

```markdown
:::bars[Two of six queues hold **71%** of the open items]
| Queue | Open items | Kind | Note | Detail |
| --- | --- | --- | --- | --- |
| Reviews | 214 | People | 2.4 for each reviewer | Half of them have waited for more than a day. |
| Test runs | 62 | Machines | 8 at a time | A run takes 12 minutes and waits for 31. |
:::
```

| Column | What it does |
| --- | --- |
| `Kind` | Gives each bar the color of its kind, and the chart a legend. A press on a name shows its bars alone, and a second press all of them. Every bar needs one, and there are as many kinds as tones at most |
| `Note` | A few words under the label, such as a difference that the reader would work out otherwise |
| `Detail` | One or two sentences in a card at the bar. It opens under the pointer, with a tap and with the Tab key. It cannot hold a link |

A detail is an extra. The chart must be complete without it, because most readers will not open one. Without JavaScript the legend names the colors and the cards still open. On paper, and with `{hover=false}`, the details stand under their bars.

A post in another language, or a table that uses one of these names for something else, can rename the columns: `{note-column="Remarque"}`.

The legend is made in `src/plugins/visual-blocks/bars.ts`, and `src/scripts/bar-filter.ts` turns its names into buttons.

## Change a value

Every color, size and limit is in the `config` folder. Four layers, and the later one wins:

| Layer | Where | For |
| --- | --- | --- |
| 1 | `config/default/` | The values that come with the blocks. Leave these alone |
| 2 | `config/site/` | This site's own values. Mirror the folders of `config/default` and write only what differs |
| 3 | `design` in the front matter of a post | One post |
| 4 | `{key=value}` after the title of a block | One block |

The name of a file is the name of its section, and a new file is found by itself:

| File in `config/default` | Holds |
| --- | --- |
| `theme/tones.toml` | The colors. One table for each |
| `theme/colors.toml` | How strong a color is in a fill, a figure, a line, in light and in dark mode |
| `theme/sizes.toml` | Spacing, corners, height of bars, size of text |
| `theme/motion.toml` | What moves, and how fast |
| `blocks/<name>.toml` | One file for each block: the tones it takes, its limits, and its own sizes |
| `posts/kinds.toml` | The kinds of post: name, icon and color, and the blocks it needs or goes without |
| `posts/markdown.toml` | Posts as Markdown. See [Markdown for AI tools](markdown-for-ai.md) |
| `posts/series.toml` | Posts that belong together. See [Post series](post-series.md) |
| `posts/outdated.toml` | The line over a guide that may be out of date. See [Outdated note](outdated-note.md) |
| `posts/share.toml` | The picture beside a link to a post. See [Share pictures](share-pictures.md) |
| `elements/diagram.toml` | Diagrams: size of text, room between boxes, a tone for each shape, the full screen |
| `elements/table.toml` | Every table of a post |
| `elements/admonition.toml` | Notes: a tone for each type |
| `elements/github.toml` | The card of a repository |
| `elements/link.toml` | The card over a link, and the posts that link to a post |
| `elements/code.toml` | Code blocks: corners, size of text, colors of the panel, the words and marked lines |
| `search/search.toml` | What search engines read. See [Search engines](search-engines.md) |

### For the whole site

`config/site/theme/sizes.toml`:

```toml
radius = "0.5rem"
```

`config/site/theme/tones.toml` adds a color, and `config/site/blocks/cards.toml` uses it:

```toml
[indigo]
hue = 30
light = 0.5
dark = 0.6
```

```toml
tones = ["indigo", "amber"]
```

### For one post

```yaml
design:
  sizes:
    space: 2.5rem
  cards:
    tones: [violet, rose]
```

This takes every section except `tones`, `colors`, `code` and `kinds`, which are for the whole site.

### For one block

```markdown
:::cards[Two plans]{tone="violet" columns=1}
```

`tone` takes one color for the whole block, or a list with one for each item: `{tone="rose blue"}`. Every other key is written as in the TOML files. Put quotes around a value with a space or a dot.

An unknown key, a wrong type or an unknown color stops the build and names the file, or the post and the line.

### Every key

`theme/sizes.toml`. The file of a block and a post can set these again for one block:

| Key | Default | What it does |
| --- | --- | --- |
| `space` | `"1.75rem"` | Above and below a block |
| `padding` | `"1.125rem 1.25rem"` | Inside a panel or card |
| `gap` | `"0.75rem"` | Between cards |
| `radius` | `"1rem"` | Corners of panels and cards |
| `bar` | `"1rem"` | Height of a bar |
| `bar-radius` | `"0.25rem"` | Corners of a bar |
| `name` | `"1rem"` | Text: name of a card or step |
| `body` | `"0.9375rem"` | Text: under a name |
| `caption` | `"0.875rem"` | Text: caption, and range beside a value |

`theme/motion.toml`, which a block and a post can set again too:

| Key | Default | What it does |
| --- | --- | --- |
| `enter` | `true` | Bars grow and a line draws once, when they come into view |
| `hover` | `true` | What is under the pointer, a finger or the keyboard stands out, and the points of a trend can be read one by one |
| `duration` | `"700ms"` | Time for `enter`. A hover takes a quarter of it |

`blocks/*.toml`:

| Block | Key | Default | What it does |
| --- | --- | --- | --- |
| `bars` | `tones` | `["blue", "amber", "violet", "rose"]` | One for each kind or group, or the first for all |
| `bars` | `range-separator` | `"–"` | Between low and high |
| `bars` | `kind-column`, `note-column`, `detail-column` | `"Kind"`, `"Note"`, `"Detail"` | The names of the columns above. Upper and lower case are the same |
| `bars` | `filter` | `true` | A press on a name in the legend shows its bars alone |
| `bars` | `faded` | `0.3` | How much is left of the other bars then |
| `bars` | `filter-hint` | `"Press a name to see it alone."` | Beside the legend. `""` leaves it out |
| `bars` | `detail-hint` | `"Point at a bar or tap it for details."` | The same, when a bar has a detail |
| `cards` | `tones` | `["blue", "amber", "violet", "rose"]` | Colors in order |
| `cards` | `name` | `"1.0625rem"` | Overrides the size above |
| `cards` | `padding` | `"1rem 1.125rem"` | Overrides the size above |
| `cards` | `min-width` | `"13rem"` | Narrowest card before the row breaks |
| `cards` | `code-min-width` | `"18rem"` | The same when a card holds code |
| `cards` | `columns` | `0` | Cards in a row when there is room. `0` fits as many as the width allows, and four go two by two |
| `claim` | `tones` | `["blue"]` | Not visible: the sentence has the color of a heading |
| `claim` | `name` | `"1.375rem"` | Overrides the size above |
| `compare` | `tones` | `["blue", "amber"]` | One for each column |
| `compare` | `name` | `"1.0625rem"` | Overrides the size above |
| `compare` | `figure` | `"1.875rem"` | Text: the values of the first row |
| `compare` | `padding` | `"1rem 1.125rem"` | Overrides the size above |
| `funnel` | `tones` | `["blue"]` | Colors in order |
| `funnel` | `bar` | `"1.25rem"` | Overrides the size above |
| `funnel` | `share-digits` | `2` | Significant digits of the share between two steps. The number format follows `siteConfig.lang` |
| `funnel` | `share-prefix` | `"↓ "` | Before that share |
| `references` | `tones` | `["blue"]` | Under the pointer |
| `references` | `title` | `"References"` | When the block has no title of its own |
| `references` | `more` | `"Further reading"` | Over the sources that the text does not link |
| `references` | `back` | `"↑"` | Leads from a source to its place in the text |
| `references` | `open` | `false` | Whether the list starts open |
| `references` | `body` | `"0.875rem"` | Overrides the size above |
| `split` | `tones` | `["blue", "amber", "violet", "rose"]` | One for each part, so their number is also the most parts |
| `split` | `bar` | `"1.5rem"` | Overrides the size above |
| `split` | `tolerance` | `2` | How many points the shares may miss 100% by, because published shares are rounded |
| `stats` | `tones` | `["blue", "amber", "violet", "rose"]` | Colors in order |
| `stats` | `name` | `"1.875rem"` | Overrides the size above |
| `stats` | `padding` | `"1rem 1.125rem"` | Overrides the size above |
| `stats` | `min-width` | `"13rem"` | Narrowest card before the row breaks |
| `stats` | `columns` | `0` | Cards in a row when there is room. `0` fits as many as the width allows, and four go two by two |
| `stats` | `count` | `true` | Figures count up once, when they come into view |
| `steps` | `tones` | `["blue", "amber", "violet", "rose"]` | Colors in order |
| `steps` | `marker` | `"1.875rem"` | Circle around the number |
| `takeaways` | `tones` | `["blue"]` | Colors in order |
| `trend` | `tones` | `["blue"]` | Colors in order |
| `trend` | `height` | `"10rem"` | Height of the chart |
| `trend` | `lines` | `3` | Faint lines across, about this many |
| `trend` | `zero` | `true` | Start at zero. `false` starts near the smallest value |

`elements/*.toml`, for what the theme draws from plain Markdown. `theme/sizes.toml` applies to all but `code`, and a post can set their keys again:

| Element | Key | Default | What it does |
| --- | --- | --- | --- |
| `table` | `tones` | `["blue"]` | Behind the row under the pointer |
| `table` | `padding` | `"0.625rem 0.875rem"` | Inside a cell |
| `table` | `pin` | `true` | The first column stays while a wide table scrolls |
| `table` | `sortable` | `false` | A press on a column name sorts the rows |
| `table` | `fold` | `false` | Closed under its title, with the count of its rows. Needs a title |
| `admonition` | `types` | `note` blue, `tip` cyan, `important` violet, `warning` amber, `caution` rose | The tone of each type |
| `admonition` | `padding` | `"0.875rem 1.125rem 0.875rem 1.5rem"` | Inside a note |
| `github` | `tones` | `["blue"]` | Color of the card |
| `github` | `padding` | `"1.125rem 1.375rem"` | Inside the card |
| `link` | `tones` | `["blue"]` | Edge of the card |
| `link` | `preview` | `true` | A card opens over the number of a source and over a link to another post |
| `link` | `delay` | `150` | Milliseconds the pointer rests on a link before the card opens |
| `link` | `width` | `"20rem"` | Widest card |
| `link` | `all` | `"All references"` | The way to the list, in the card of a source |
| `link` | `mentions` | `true` | The posts that link to a post are listed at its end |
| `link` | `mentions-title` | `"Mentioned in"` | Over them |
| `code` | `radius`, `font-size`, `line-height` | `"1rem"`, `"0.875rem"`, `"1.5rem"` | Code blocks, for the whole site only |
| `code` | `narrow` | `"30rem"` | A code block narrower than this goes without the language badge |
| `code` | `inside-block.line-numbers` | `false` | Line numbers in code inside a visual block, such as a card |
| `code` | `prompt.tone` | `"amber"` | A part of a prompt that the reader fills in |
| `code` | `light`, `dark` | `surface`, `bar`, `edge`, `text`, `quiet`, `word`, `mark`, `mark-edge` | How light each part is and how much color it has. The hue is the theme color |
| `code` | `syntax.<kind>` | `tone`, `scopes`, `style` | A kind of word, such as `keyword`: its tone, the names it has in the grammars, and `italic` or `bold` |
| `code` | `marks` | `del` 0, `ins` 210, `mark` 290 | Hue of marked lines |
| `code` | `terminal` | `red` 25, `green` 150 and so on | Hue of colored output in an `ansi` fence |

`posts/kinds.toml` has one table for each kind, by the name that the front matter uses:

| Key | `reading` | `idea` | What it does |
| --- | --- | --- | --- |
| `label` | `"Reading notes"` | `"My take"` | The words beside the length of the post |
| `icon` | `"menu-book-outline-rounded"` | `"lightbulb-outline-rounded"` | A name from [Material Symbols](https://icon-sets.iconify.design/material-symbols/) |
| `tone` | `"blue"` | `"amber"` | Color of both |
| `opens` | | `"claim"` | The block at the very top, if the kind needs one |
| `without` | `["claim"]` | `["references"]` | Blocks that stop the build |

Colors in `theme/tones.toml` have a `hue` in degrees from the theme color, so a new `siteConfig.themeColor.hue` moves them all, and the lightness of a bar in `light` and `dark` mode. The four that blocks use are far enough apart for color-blind readers on a white and on a dark card. Keep a clear step in lightness between neighbors when you change them, `light` at 0.66 or less, and `dark` at 0.55 or more.

## How motion is used

Every value can be read without it, so a block is complete without JavaScript, on paper and in a feed. A hover also works as a tap, and the points of a trend with the arrow keys. Nothing moves for a reader who asks the device for less motion. To switch an effect off everywhere, write it in `config/site/theme/motion.toml`; for one block, `{enter=false hover=false}`.

## How color is used

Every item keeps its own color, and the words say the same without it. Color goes in the fill, the figure or the point of a card. Do not add a colored strip to the edge of a card, a box or a table, a colored band behind the column names, a gradient border or a glow: they carry no meaning and make a page look generated. `e2e/strips.ts` finds strips and bands in every published post, and the tests fail. A mock-up in `:::embed` is exempt: see [Embed a sample in HTML](#embed-a-sample-in-html).

The tests measure the contrast of all this text in both modes and fail below 4.5:1.

What stays in [`src/styles/visual-blocks.css`](../src/styles/visual-blocks.css) is structure: which part stands where, the small gaps inside a block, and the widths at which a layout changes, because CSS cannot read those from a variable.

## Tables, notes, repository cards and code

They need no change in a post. A plain table is drawn as if `:::table` stood around it, so write that only for a title, a caption or another value:

```markdown
:::table[Files in each folder]{sortable=true}
| Folder | Files |
| --- | --- |
| Archive | 1,204 |
:::
```

A column that holds only numbers is set on the right, unless the Markdown says where it stands (`:-`). A note takes the same options: `:::note[Title]{tone="violet"}`, and so does `::github{repo="owner/name" tone="violet"}`. Quotes keep the look of the theme.

A code block looks the same in a card as anywhere else: the same panel, corners, colors and copy button. It has no second style for cards. What a small place needs is part of the code block itself and set in `config/default/elements/code.toml`: below the width `narrow` it goes without the language badge, and inside a visual block without line numbers. A fence can ask for them with `showLineNumbers`. To change the look of code, change it for all code, in that file or in `src/plugins/expressive-code/`, and not in the styles of a block.

Code follows the theme color and the light or dark mode, the words in it too. The theme that `src/plugins/expressive-code/colors.ts` builds holds only names of variables, and `config/default/elements/code.toml` their values. To give functions another color and to color parameters as well, write this in `config/site/elements/code.toml`:

```toml
[syntax.function]
tone = "violet"

[syntax.parameter]
tone = "amber"
scopes = ["variable.parameter"]
```

These touch files of the theme, so look here after an update from upstream Fuwari:

| File | Change | Why |
| --- | --- | --- |
| `src/plugins/rehype-component-admonition.mjs` | Passes `dataTone` and `style` on | Tone and overrides |
| `src/plugins/rehype-component-github-card.mjs` | The same | Tone and overrides |
| `astro.config.mjs` | Code blocks take `codeTheme` and `codeStyle` in place of a theme and colors; `remarkBlockOptions`, `visualBlocks` and `rehypeLinks` are added | Values from the config folder |
| `src/pages/posts/[...slug].astro` | `PostMentions` after the text of the post | The posts that link here |
| `astro.config.mjs` | `remarkEmbeds` and `EmbedComponent` are added | Samples in HTML |
| `src/config.ts`, `src/types/config.ts`, `src/utils/setting-utils.ts` | `expressiveCodeConfig` and `data-theme` are gone | Code has one theme for both modes, from the config folder |
| `src/styles/variables.styl` | `--codeblock-bg` points to `--vb-code-surface`; the two other `--codeblock-` variables are gone | One place for the colors of code |
| `src/styles/markdown.css`, `src/plugins/expressive-code/language-badge.ts` | Copy button and badge use `--vb-code-` variables. The button stays on touch screens and fits a title bar, and the badge goes by the width of the code block | One code block for every place |

All other styles are in `src/styles/visual-blocks.css`.

## Kinds of post

`kind` in the front matter says what a post is. Its name shows beside the length of the post, on the post and in the lists, and as an icon in the archive.

| | `kind: reading` | `kind: idea` |
| --- | --- | --- |
| For | Notes on one text or a few | A view of my own that I argue for |
| Opens with | One or two sentences on what the post covers | `:::claim`: the sentence I argue for |
| Then | `:::takeaways[My reading]`, or `[In short]` without a view of my own, then the post | Argument, example, drawing, objection |
| Sources | Named in the sentence that uses them. `:::references` at the end, with author and date | Few, linked in the sentence. No list |
| Example | `src/content/posts/example-reading-notes.md` | `src/content/posts/example-my-take.md` |

Most posts, such as explainers and guides, need no `kind` and look as before. The build stops when a post does not open with the block that its kind needs. A new kind needs only a table in `config/site/posts/kinds.toml`.

`src/components/PostKind.astro` draws the label. These files of the theme show it: `src/components/PostCard.astro`, `src/components/ArchivePanel.svelte`, `src/pages/archive.astro` and `src/pages/posts/[...slug].astro`.

## Sources and links between posts

Link the words of the text to the source, and put one list at the end:

```markdown
Most of the waiting came from [handovers](https://example.com/study).

:::references
- [Example Study: Where the Waiting Comes From](https://example.com/study)
- [Example Handbook](https://example.com/handbook)
:::
```

The rest happens at build time. Every link to a listed source gets a small number, in the order of the text, and the list follows that order. A source that the text does not link stands under "Further reading". A link to a section (`…/study#method`) counts for its page when the section is not listed itself. A link to a site that is not listed stays an ordinary link.

| Reader | Number in the text | Link to another post |
| --- | --- | --- |
| Pointer | Rest on it for the card, press to keep it open | Rest on it for the card, press to go there |
| Finger | Tap for the card, tap beside it to close | Tap to go there |
| Keyboard | Enter for the card, Tab into it, Escape to close | The card shows while the link has the focus |
| No JavaScript | Leads to the source in the list | An ordinary link |

A link to another post is `/posts/my-post/`, and to a section of the same post `#its-heading`. The build stops at an item without a link, a source listed twice, a second list, and at a link to a post, a draft or a section that is not there.

With `mentions`, a post lists the posts that link to it. Nothing is written for this in the post.

The files are `references.ts` (the list), `links.ts` (numbers, checks and the card) and `posts.ts` (titles, and who links to whom) in `src/plugins/visual-blocks`, `src/scripts/link-cards.ts` and `src/components/PostMentions.astro`.

## Prompts to copy

A `prompt` fence holds a prompt or a checklist that the reader copies. Lines wrap to the width of the screen, the copy button returns them as they were written, and `<angle brackets>` mark what the reader fills in.

````markdown
```prompt title="Prompt: find the stale rules"
Read AGENTS.md in <your repository>. For each rule, name the file that proves it is still true.
```
````

The color of the blanks is `prompt.tone` in `config/default/elements/code.toml`. `collapse={8-20}` folds lines of a very long one. The code is in `src/plugins/expressive-code/prompt.ts`.

## Diagrams

A `mermaid` fence becomes a diagram in the same palette:

````markdown
```mermaid
flowchart TB
    accTitle: How an item moves
    accDescr: The checks run, and a person accepts or returns the item.
    Work[Do the work] --> Checks{Do the checks pass?}
    Checks -->|yes| Store[(Database)]
    Checks -->|no| Work
```
````

[Pele](https://pele.run) draws it twice: at build time, so the post has its diagrams without JavaScript and a mistake stops the build, and in the browser, so it fits the screen and follows a turn of the phone. The script loads only on pages with a diagram. `accTitle` and `accDescr` are read by screen readers.

The shape sets the color, so the color never says something on its own: `[a box]` takes the first color of the palette, `{a decision}` or `(a rounded box)` the second, and `[(stored data)]` the third.

A press on a diagram, or on the small button in its corner, opens it on the full screen. There it can be zoomed with two fingers, the wheel, a double press, the buttons or `+` and `-`, and moved by dragging or with the arrow keys. `Esc` and `0` show all of it again, and `Esc` closes. Without JavaScript there is no button. The code is in `src/scripts/diagram-view.ts`, and the zoom itself comes with Pele. The idea came from [Firefly](https://github.com/CuteLeaf/Firefly), another fork of Fuwari.

`config/default/elements/diagram.toml` holds these tones, the text size, the room between boxes and, under `[view]`, the full screen. To leave it out of one post:

```yaml
design:
  diagram:
    view:
      enabled: false
```

## Embed a sample in HTML

For a drawing that only one post needs, such as a mock-up of a screen, write an HTML file instead of a block. Put it in `src/embeds`, in a folder with the name of the post, and name it in the post:

```markdown
:::embed[A lamp with two states]{src="example.html"}
The caption. Say here that it is a mock-up, and what to try.
:::
```

The title is required, and screen readers read it as the name of the figure. The file goes into the page when the site is built, in a [declarative shadow root](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/template#shadowrootmode). Compared with an `iframe`, it is as tall as its content from the start, follows the light and dark mode without a script, loads nothing extra and works without JavaScript. Its styles stay inside, and those of the blog stay outside, so class names and ids can be short.

- A mock-up of another product looks like the original, with its colors and its strips, also where this blog would do it differently. Add nothing that the original does not have. Its look stays in its file: never take it into a block or `src/styles/`.
- Start from [`src/embeds/example.html`](../src/embeds/example.html): a `<style>` and one `<div class="frame">`. `src/embeds/base.css` comes before every sample and holds the colors (`--ink`, `--muted`, `--line`, `--surface`, `--tint`, `--accent`), the frame, a row of choices (`.switch`), two things side by side (`.columns`) and small drawings with names (`.gallery`).
- A sample has no script. Radio buttons and checkboxes with `:has(:checked)` show and hide its parts, so touch and keyboard work by themselves. Write each selector in full: Safari does not notice a change under a rule that is nested in `:has()`. When the parts differ in height, use `visibility: hidden` and not `display: none`, so the text below does not jump. When one part is much taller, as a narrow view beside a wide one, `display: none` is better than a large empty space.
- Follow the width of the sample, not of the window: `@container (min-width: 32rem)`.
- Put `data-scrolls` and `tabindex="0"` on a strip that scrolls sideways. Everything else has to fit, and the tests check it.
- Scripts, pictures, frames and addresses of other sites stop the build.
- The feed gets the title and the caption.

`src/plugins/embeds.ts` reads the files, and `src/scripts/embeds.ts` opens them after a change of page without a reload.

## Add or remove a block

To add one:

1. Write `src/plugins/visual-blocks/<name>.ts` with `defineBlock`: what it is written around, its own keys, and a function that draws it. The title, caption, tones and messages come from the shared code.
2. Add it to `blocks` in `src/plugins/visual-blocks/blocks.ts`. The key is the name used in posts.
3. Give its keys a value in `config/default/blocks/<name>.toml`.
4. Style `.vb-<name>` in `src/styles/visual-blocks.css`, and add an example to `src/content/posts/visual-blocks.md`. The end-to-end tests look there for every block.

To remove one, delete the same things. A post that still uses the name then shows its content as plain text and tables.

A new color needs only its table in a `tones.toml`.

## Use them in another Astro site

Copy the `config` folder, `src/plugins/visual-blocks`, the stylesheet, and from `astro.config.mjs` the lines with `loadDesign`, `remarkBlockOptions`, `visualBlocks` and `rehypeLinks`, with the three plugins they rely on: `remark-directive`, `src/plugins/remark-directive-rehype.js` and `rehype-components`. Put `designToCss(loadDesign())` in a `<style>` in the head, as in `src/layouts/Layout.astro`. The packages are `smol-toml` and, for diagrams, `pele`. The stylesheet expects the theme's color variables (`--hue`, `--card-bg`, `--line-divider`) and headings color (`--tw-prose-headings`, from Tailwind Typography), and a `custom-md` class around the post.
