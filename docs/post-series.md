# Post series

Posts that a reader should take in an order can form a series. Each one then shows its place after its length, such as "Part 2 of 5", and the whole list at its end.

## Put a post into one

Give the series a name in `config/site/posts/series.toml`:

```toml
[names]
my-series = "The Name That Readers See"
```

Then name it in the front matter of each post, with its place:

```yaml
series: my-series
part: 2
```

- The parts set the order. The numbers that a reader sees always run from 1, so a gap is fine.
- A draft is left out until it is published. A series with only one published post shows nothing.
- An unknown series, a post without a part, and two posts with the same part stop the build.

The series is also in the [Markdown of the post](markdown-for-ai.md) and in the data for search engines.

## Settings

`config/default/posts/series.toml` holds the words, the icon and the switches. Change them for the whole site in `config/site/posts/series.toml`, or for one post in its front matter:

```yaml
design:
  series:
    badge: false
```

## How it works

`src/utils/series-utils.ts` finds the posts, and `src/components/PostSeries.astro` lists them. These files of the theme were changed, each by a few lines: `src/content/config.ts` (the two fields) and `src/pages/posts/[...slug].astro` (the place and the list).

The idea came from [Firefly](https://github.com/CuteLeaf/Firefly), another fork of Fuwari. The code here is new.
