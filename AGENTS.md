# AGENTS.md

Isandrel's Blog, live at <https://blog.isandrel.com>. A static [Astro](https://astro.build) site and a fork of the [Fuwari](https://github.com/saicaca/fuwari) theme.

## Map

| Path | Holds |
|---|---|
| `src/content/posts/` | Posts. The file or folder name is the address: `posts/my-post.md` becomes `/posts/my-post/` |
| `src/content/spec/about.md` | The About page |
| `src/config.ts` | Site title, profile, navigation, analytics |
| `config/` | Colors, sizes and limits of the visual blocks and diagrams, in TOML. `default/` comes with them, `site/` holds what this site changes |
| `astro.config.mjs` | The site address (`site`) and Markdown plugins |
| `src/plugins/` | Markdown extensions, such as the visual blocks, sources and links between posts (`visual-blocks/`, styled in `src/styles/visual-blocks.css`, guide in `docs/visual-blocks.md`) |
| `functions/` | Runs on Cloudflare Pages, only for `/posts/*` (`public/_routes.json`): gives a post as Markdown to tools that ask for it. Guide: `docs/markdown-for-ai.md` |
| `src/plugins/sitemap.ts` | The dates in `sitemap.xml`, from the front matter of the posts. Guide: `docs/search-engines.md` |
| `src/pages/share/` | The picture that apps show beside a link, drawn from the title of a post. Guide: `docs/share-pictures.md` |
| `src/embeds/` | Samples that a post shows with `:::embed`: plain HTML and CSS, one file each. Drawn by `src/plugins/embeds.ts` |
| `scripts/` | `new-post.js`, build checks (`check-seo.mjs`), live check (`check-analytics.mjs`) |
| `e2e/` | Playwright tests for the built site, and for drafts on the development server |
| `.agents/skills/` | Workflows: `write-post`, `check-analytics`. `.claude/skills` links here |

## Commands

```bash
bun install --frozen-lockfile
bun run dev              # drafts are visible here
bun run check            # types
bunx biome ci ./src      # format and lint
bun run build            # also runs scripts/check-seo.mjs
bun run test:e2e         # needs a finished build; first time: bunx playwright install chromium webkit
bun run check:analytics  # reads the live site, adds no visit
```

**Keep the runs few.** GitHub paused this fork's workflows on December 28, 2026, after about 550 runs in total, and then nothing could be tested or deployed. Run the types, lint and build commands above before you push, and push once for a round of changes. Open a pull request as a draft while you work on it: a draft gets every check except the browser tests, which take about 15 minutes. Mark it ready when it is finished.

Pull requests run the same checks and keep pictures of the home page and of every published post, in light and dark, in the `page-pictures` artifact. The sizes are an iPhone and an iPad (both ways up) on WebKit, the engine of Safari, and an Android phone and a desktop on Chromium. `e2e/views.spec.ts` fails when a post scrolls sideways, cuts text off or overlaps it, hides code under the language badge, shrinks a diagram until it cannot be read, or keeps its old colors after a switch between light and dark. Look at the pictures too. A merge to `main` deploys to Cloudflare Pages, then checks that the counters accept the blog and that browsers ask for each page again (`public/_headers`). Cloudflare stops CI runners as bots on some addresses, so look at the live page as well.

## Rules

- Everything here is public. Sign as "Isandrel". No real name, private e-mail, home path, account ID or token, in files, commits, pull requests or pictures.
- Keep changes to theme files small, so upstream updates still merge.
- `draft: true` hides a post from the live site: lists, tags, categories, search, RSS, sitemap, `/llms.txt`, its Markdown, its share picture and its own address, which redirects to the home page. The build fails if a draft leaks.
- The theme's example posts (`category: Examples`) are hidden this way on purpose. They stay as the reference for Markdown features. Set `draft: false` to bring one back.
- The site address is also set in the `umami-proxy` Worker. Change both together; see `check-analytics`.
- Use Conventional Commits with an emoji prefix, for example `📝 docs: add rclone guide`.
