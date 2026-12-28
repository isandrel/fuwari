# Share pictures

When someone puts a link to the blog into LinkedIn, Slack, WeChat or a chat app, the app can show a picture beside it. Each published post has one, drawn from its title when the site is built. There is nothing to do for a new post.

| Page | Picture |
| --- | --- |
| A post with an `image` in its front matter | That image |
| Any other post | `/share/my-post.png`: the title, the name of the site, and the kind of the post if it has one |
| The home page, the archive, About | `/share.png`: the subtitle and the name of the site |

A draft has none. Apps keep a picture for days, so a changed title shows late. LinkedIn asks again after its [Post Inspector](https://www.linkedin.com/post-inspector/) opened the address.

## Settings

`config/default/posts/share.toml` holds the size, the colors, the spacing and the fonts. Change them for the whole site in `config/site/posts/share.toml`, or for one post in its front matter:

```yaml
design:
  share:
    tone: violet
```

The picture has no dark mode, because an app does not say which one the reader uses.

The letters come from the font files that the page also uses, so the picture looks the same on every machine. These files hold Latin letters. For titles in another script, name a font that has it.

## How it works

| File | Does |
| --- | --- |
| `src/plugins/share-picture.ts` | Draws the picture with sharp |
| `src/utils/woff.ts`, `src/utils/oklch.ts` | Unpack the font and turn a color of the theme into one that sharp can read |
| `src/utils/share-utils.ts` | Says what goes on the picture and where it is |
| `src/pages/share/[...slug].png.ts`, `src/pages/share.png.ts` | Write the files |

These files of the theme were changed, each by a few lines: `src/layouts/Layout.astro` (the tags in the head), `src/layouts/MainGridLayout.astro` (hands the picture on), `src/pages/posts/[...slug].astro` (picks the image or the drawn picture).

The idea of a picture for each post came from [Firefly](https://github.com/CuteLeaf/Firefly), another fork of Fuwari. The code here is new.
