# Visual blocks

Charts, cards and steps for posts, written as plain Markdown. They are drawn when the site is built, need no JavaScript, and follow the theme's color and dark mode.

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
| `takeaways` | The few points to leave with. Needs a title | `- One point` |
| `stats` | Two to four separate findings | `- **40% lower** what it means` |
| `bars` | Amounts to compare, with a range if known | `\| Label \| Value \|`, and optionally `\| Low \| High \|` |
| `split` | The parts of one whole | `\| Part \| Share \|`, and optionally `\| Note \|` |
| `funnel` | How many are left after each step | `\| Step \| Count \|` |
| `cards` | Two to four things side by side, or code before and after | `- **Name** what it is` |
| `steps` | A short procedure | `1. **Do this** why or how` |

Tables need a header row. Wrong data, such as mixed units or shares that miss 100%, stops the build and says why. The RSS feed gets the same data as ordinary tables and lists.

Every block with its full Markdown is in [`src/content/posts/visual-blocks.md`](../src/content/posts/visual-blocks.md). That post is a draft: run the development server and open `/posts/visual-blocks/` to see it.

## Change the settings

`visualBlocksConfig` in [`src/config.ts`](../src/config.ts):

| Setting | Default | What it does |
| --- | --- | --- |
| `colors` | Four: blue, amber, violet, rose | The palette, taken in this order. See below |
| `split.tolerance` | `2` | How many points the shares may miss 100% by, because published shares are rounded |
| `funnel.shareDigits` | `2` | Significant digits of the share between two steps |

The number format of that share follows `siteConfig.lang`.

### The palette

Cards, stats and steps take one color each, in the order of `colors`, and start again after the last. In `bars` every group has a color, and in `split` every part, so the number of colors is also the most parts a split can have. A chart that shows one series, such as a funnel, keeps to the first color.

| Field | What it does |
| --- | --- |
| `hue` | Degrees from the theme color. `0` is the theme color, so a new `siteConfig.themeColor.hue` moves the whole palette |
| `light`, `dark` | How light the bars are in each mode, from 0 to 1 |

Every item keeps its own color, and the words say the same without it. Color goes in the fill, the figure or the name. Do not add a colored strip or bar to the edge of a card, a gradient border or a glow: they carry no meaning and make a page look generated. The four defaults are far enough apart for color-blind readers on a white and on a dark card. Keep a clear step in lightness between neighbors when you change them, and `light` at 0.66 or less, `dark` at 0.55 or more, so that bars stand out from the page.

## Change the look

For corners, spacing and the strength of the tints, edit the variables at the top of [`src/styles/visual-blocks.css`](../src/styles/visual-blocks.css):

| Variable | Used for |
| --- | --- |
| `--vb-mark` | Bars and the parts of a split |
| `--vb-mark-soft` | Bars beside one that is brought forward |
| `--vb-accent` | Large figures, names of cards, numbers of steps |
| `--vb-tint` | Behind cards and takeaways, and between the steps of a funnel |
| `--vb-edge` | Outlines of cards, and the line between steps |
| `--vb-ink` | Titles, labels and values |
| `--vb-line`, `--vb-radius` | Outlines of charts, and corners |
| `--vb-space` | Space above and below a block |
| `--vb-card`, `--vb-card-wide` | The narrowest card before a row breaks |

The tests measure the contrast of all this text in both modes and fail below 4.5:1.

To change one block only, or dark mode only, set the variable again lower in the same file:

```css
.custom-md .vb-funnel {
    --vb-radius: 0;
}

.dark .custom-md .vb {
    --vb-line: rgb(255 255 255 / 30%);
}
```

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

[Pele](https://pele.run) draws it twice: at build time, so the post has its diagrams without JavaScript and a mistake stops the build, and in the browser, so it fits the screen, follows a turn of the phone and can be zoomed when it is wide. The script loads only on pages with a diagram. `accTitle` and `accDescr` are read by screen readers.

The shape sets the color, so the color never says something on its own: `[a box]` takes the first color of the palette, `{a decision}` or `(a rounded box)` the second, and `[(stored data)]` the third.

`diagramOptions` in `src/config.ts` holds the text size and the room between boxes, with [any other option of Pele](https://pele.run/api). The colors are under "Diagrams" in `src/styles/visual-blocks.css`.

## Add or remove a block

To add one:

1. Write a function in [`src/plugins/rehype-component-visual-blocks.mjs`](../src/plugins/rehype-component-visual-blocks.mjs). `readBlock` gives it the title, the table or list, and the caption; `frame` puts the result in the shared outline.
2. Add it to `blocks` in the same file. The key is the name used in posts.
3. Style `.vb-<name>` in `src/styles/visual-blocks.css`.
4. Add an example to `src/content/posts/visual-blocks.md`. The end-to-end tests look there for every block in `blocks`.

To remove one, delete the same four things. A post that still uses the name then shows its content as plain text and tables.

## Use them in another Astro site

Copy the plugin, the stylesheet, `visualBlocksConfig` with its type, and the `visualBlocks({ ... })` lines in `astro.config.mjs` with the three plugins they rely on: `remark-directive`, `src/plugins/remark-directive-rehype.js` and `rehype-components`. The stylesheet expects the theme's color variables (`--hue`, `--card-bg`, `--line-divider`) and headings color (`--tw-prose-headings`, from Tailwind Typography), and a `custom-md` class around the post.
