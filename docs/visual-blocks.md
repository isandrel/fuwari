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
| `split.shades` | `[100, 60, 35, 18]` | The strength of the color for each part, in percent. The number of shades is the most parts a split can have |
| `split.tolerance` | `2` | How many points the shares may miss 100% by, because published shares are rounded |
| `funnel.shareDigits` | `2` | Significant digits of the share between two steps |

The number format of that share follows `siteConfig.lang`.

## Change the look

The blocks use the theme color, so `siteConfig.themeColor.hue` already changes them. For more, edit the variables at the top of [`src/styles/visual-blocks.css`](../src/styles/visual-blocks.css):

| Variable | Used for |
| --- | --- |
| `--vb-mark` | Bars, the first part of a split, the top edge of cards |
| `--vb-mark-soft` | Bars beside one that is brought forward |
| `--vb-tint` | Behind takeaways, and between the steps of a funnel |
| `--vb-ink` | Titles, labels and numbers |
| `--vb-line`, `--vb-radius` | Outlines and corners |
| `--vb-space` | Space above and below a block |
| `--vb-card`, `--vb-card-wide` | The narrowest card before a row breaks |

To change one block only, or dark mode only, set the variable again lower in the same file:

```css
.custom-md .vb-funnel {
    --vb-mark: var(--primary);
}

.dark .custom-md .vb {
    --vb-line: rgb(255 255 255 / 30%);
}
```

## Add or remove a block

To add one:

1. Write a function in [`src/plugins/rehype-component-visual-blocks.mjs`](../src/plugins/rehype-component-visual-blocks.mjs). `readBlock` gives it the title, the table or list, and the caption; `frame` puts the result in the shared outline.
2. Add it to `blocks` in the same file. The key is the name used in posts.
3. Style `.vb-<name>` in `src/styles/visual-blocks.css`.
4. Add an example to `src/content/posts/visual-blocks.md`. The end-to-end tests look there for every block in `blocks`.

To remove one, delete the same four things. A post that still uses the name then shows its content as plain text and tables.

## Use them in another Astro site

Copy the plugin, the stylesheet, `visualBlocksConfig` with its type, and the `visualBlocks({ ... })` lines in `astro.config.mjs` with the three plugins they rely on: `remark-directive`, `src/plugins/remark-directive-rehype.js` and `rehype-components`. The stylesheet expects the theme's color variables (`--btn-content`, `--card-bg`, `--line-divider`, `--btn-regular-bg`) and headings color (`--tw-prose-headings`, from Tailwind Typography), and a `custom-md` class around the post.
