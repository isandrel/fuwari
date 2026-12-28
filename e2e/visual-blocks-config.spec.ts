import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { expect, test } from "@playwright/test";
import rehypeComponents from "rehype-components";
import remarkDirective from "remark-directive";
import { parseDirectiveNode } from "../src/plugins/remark-directive-rehype.js";
import { remarkBlockOptions, visualBlocks } from "../src/plugins/visual-blocks";
import {
	designToCss,
	loadDesign,
	readDesign,
} from "../src/plugins/visual-blocks/design";
import { rehypeLinks } from "../src/plugins/visual-blocks/links";
import { mentionsOf, type Post } from "../src/plugins/visual-blocks/posts";

/** Draws one block as a post would, from its Markdown. No page is opened. */
async function write(
	markdown: string,
	{ design = loadDesign(), frontmatter = {}, locale = "en" } = {},
) {
	const processor = await createMarkdownProcessor({
		syntaxHighlight: false,
		remarkPlugins: [
			remarkDirective,
			[remarkBlockOptions, { design }],
			parseDirectiveNode,
		],
		rehypePlugins: [
			[rehypeComponents, { components: visualBlocks(locale) }],
			[rehypeLinks, { design }],
		],
	});
	const fileURL = new URL("file:///posts/example.md");
	const { code } = await processor.render(markdown, { fileURL, frontmatter });
	return code;
}

const cards = (options = "") =>
	`:::cards${options}\n- **A** one\n- **B** two\n- **C** three\n:::`;
const table = (name: string, ...rows: string[]) =>
	`:::${name}\n| A | B |\n| - | - |\n${rows.map((row) => `| ${row} |`).join("\n")}\n:::`;
/** A layer over the defaults, as from a file in config/site. */
const withSite = (values: Record<string, unknown>) =>
	readDesign([...loadDesign().layers, { from: "config/site/x.toml", values }]);

test("a value comes from the block, the post, the site, then the defaults", async () => {
	const tones = (html: string) =>
		[...html.matchAll(/<li data-tone="(\w+)"/g)].map(([, tone]) => tone);
	const design = withSite({
		cards: { tones: ["rose"], columns: 3 },
		sizes: { radius: "0" },
	});
	const frontmatter = { design: { cards: { tones: ["violet"] } } };

	expect(tones(await write(cards()))).toEqual(["blue", "amber", "violet"]);
	const site = await write(cards(), { design });
	expect(tones(site)).toEqual(["rose", "rose", "rose"]);
	expect(site).toContain("--vb-columns:3");
	expect(designToCss(design)).toContain("--vb-radius:0;");
	expect(tones(await write(cards(), { design, frontmatter }))).toEqual([
		"violet",
		"violet",
		"violet",
	]);
	const block = await write(
		cards('{tone="amber blue" columns=1 radius="2rem"}'),
		{ design, frontmatter },
	);
	expect(tones(block)).toEqual(["amber", "blue", "amber"]);
	expect(block).toContain("--vb-columns:1");
	expect(block).toContain('style="--vb-radius:2rem"');
});

test("a table alone is drawn like :::table, and numbers stand on the right", async () => {
	const rows = [
		"| Item | Count | Size | Note |",
		"| - | - | - | :- |",
		"| A | 1,200 | 2.5 GB | 1 |",
		"| B | ~80 | — | 2 |",
	].join("\n");
	const alone = await write(rows);
	expect(alone).toContain('class="vb vb-table"');
	expect(alone.match(/class="vb-number"/g)).toHaveLength(6);
	expect(alone).not.toContain("data-sortable");
	const block = await write(
		`:::table[Files]{sortable=true pin=false}\n${rows}\n:::`,
	);
	expect(block).toContain("data-sortable");
	const folded = await write(`:::table[Files]{fold=true}\n${rows}\n:::`);
	expect(folded).toMatch(/<summary><span>Files<\/span><span[^>]*>\d+<\/span>/);
	expect(folded).not.toContain("vb-title");
	await expect(write(`:::table{fold=true}\n${rows}\n:::`)).rejects.toThrow(
		"needs a [Title] to fold under",
	);
	expect(block).not.toContain("data-pin");
	expect(block).toContain('<p class="vb-title">Files</p>');
	const bars = await write(table("bars", "A | 1"));
	expect(bars).not.toContain("vb-table");
});

test("a note takes its tone from the config or the post", async () => {
	expect(await write(":::warning\nText\n:::")).toContain('data-tone="amber"');
	const note = await write(':::note{tone="rose" radius="0.25rem"}\nText\n:::');
	expect(note).toContain('data-tone="rose"');
	expect(note).toContain("--vb-radius:0.25rem");
	await expect(write(":::note{color=red}\nText\n:::")).rejects.toThrow(
		"example.md:1: admonition.color: unknown key",
	);
	await expect(write('::github{repo="a/b" tone="red"}')).rejects.toThrow(
		'no tone is called "red"',
	);
});

test("each effect can be switched off", async () => {
	expect(await write(cards())).toMatch(/data-enter="" data-hover=""/);
	const still = await write(cards("{enter=false hover=false}"));
	expect(still).not.toMatch(/data-enter|data-hover/);
	const stats = (options: string) =>
		write(`:::stats${options}\n- **5** a\n:::`);
	expect(await stats("")).toContain("data-count");
	expect(await stats("{count=false}")).not.toContain("data-count");
});

test("the number format follows the language", async () => {
	const markdown = table("funnel{share-digits=1}", "A | 80", "B | 10");
	expect(await write(markdown, { locale: "tr" })).toContain("↓ %10");
});

test("a wrong setting stops the build and says where", async () => {
	expect(() => withSite({ cards: { colour: "red" } })).toThrow(
		"config/site/x.toml: cards.colour: unknown key",
	);
	expect(() => withSite({ split: { tolerance: "2" } })).toThrow(
		"config/site/x.toml: split.tolerance: Expected number, received string",
	);
	expect(() => withSite({ steps: { tones: ["green"] } })).toThrow(
		'no tone is called "green"; there are blue, cyan, amber, violet, rose',
	);
	await expect(write(`Text.\n\n${cards("{colums=2}")}`)).rejects.toThrow(
		"posts/example.md:3: cards.colums: unknown key",
	);
	await expect(write(cards("{columns=two}"))).rejects.toThrow(
		"posts/example.md:1: cards.columns: Expected number",
	);
	await expect(
		write(cards(), { frontmatter: { design: { cards: { tone: "red" } } } }),
	).rejects.toThrow("posts/example.md, design in the front matter: cards.tone");
	await expect(
		write(cards(), { frontmatter: { design: { tones: {} } } }),
	).rejects.toThrow("tones: only for the whole site");
});

test("wrong data stops the build with a reason", async () => {
	for (const [markdown, problem] of [
		[table("bars", "A | many"), "cannot read"],
		[table("bars", "A | -5%"), "cannot read"],
		[table("bars", "A | 5%", "B | 5 s"), "mixes units"],
		[
			":::bars\n| A | B | C | D |\n| - | - | - | - |\n| A | 5 | 6 | 7 |\n:::",
			"outside its range",
		],
		[table("split", "A | 50%", "B | 20%"), "adds up to 70%"],
		[table("split", "**A** | 50%", "**B** | 50%"), "one part forward"],
		[table('split{tone="blue"}', "A | 50%", "B | 50%"), "up to 1 parts"],
		[table("funnel", "A | 5", "B | 6"), "goes up"],
		[table("trend", "A | 5", "B | 6"), "at least three points"],
		[
			":::trend\n| A | B | C |\n| - | - | - |\n| A | 5 | x |\n| B | 6 | y |\n| C | 7 | |\n:::",
			"holds one note",
		],
		[table("compare", "A | 5"), "needs 3 columns"],
		[
			":::compare\n| | A | |\n| - | - | - |\n| x | 5 | 6 |\n:::",
			"a name over each",
		],
		[":::bars\n- A\n:::", "must start with a <table>"],
		[":::cards\n- No bold name\n:::", "bold name"],
		[":::takeaways\n- A\n:::", "needs a title"],
		[":::references\n- No link\n:::", "an item without a link"],
		[
			":::references\n- [A](https://a.example)\n- [B](https://a.example/)\n:::",
			"a source twice",
		],
		[
			":::references\n- [A](https://a.example)\n:::\n\n:::references\n- [B](https://b.example)\n:::",
			"more than one :::references",
		],
		[":::claim\nOne.\n\nTwo.\n:::", "one paragraph"],
		["[A](/posts/no-such-post/)", "is not a post"],
		["[A](/posts/visual-blocks/)", "is a draft"],
		["[A](#no-such-section)", "is not in this post"],
	])
		await expect(write(markdown), markdown).rejects.toThrow(problem);
});

test("sources are numbered in the order of the text", async () => {
	const post = `First [b](https://b.example/page#part), then [a](https://a.example).

## [B](https://b.example/page) again

And [b](https://b.example/page/), beside [another site](https://c.example).

:::references
- [Title A](https://a.example)
- [Never linked](https://d.example)
- [Title B](https://b.example/page)
:::`;
	const html = await write(post);
	const all = (pattern: RegExp) =>
		[...html.matchAll(pattern)].map(([, found]) => found);
	expect(all(/id="(cite-[\d-]+)"/g)).toEqual([
		"cite-1-1",
		"cite-2-1",
		"cite-1-2",
	]);
	expect(
		all(/href="#ref-\d" role="doc-biblioref" aria-label="([^"]+)"/g),
	).toEqual([
		"Reference 1: Title B",
		"Reference 2: Title A",
		"Reference 1: Title B",
	]);
	expect(all(/<li id="(ref-\d)"/g)).toEqual(["ref-1", "ref-2"]);
	expect(html).toMatch(/id="ref-1"><a href="https:\/\/b\.example\/page"/);
	expect(html).toMatch(
		/Further reading<\/p><ul><li><a href="https:\/\/d\.example"/,
	);
	expect(html).toContain('aria-label="References"');
	expect(html).toContain('class="vb-peek"');

	const still = await write(post, {
		frontmatter: { design: { link: { preview: false } } },
	});
	expect(still).not.toContain('class="vb-peek"');
	const open = await write(
		post.replace(":::references", ":::references[Sources]{open=true}"),
	);
	expect(open).toMatch(/<details[^>]* open><summary><span>Sources<\/span>/);
});

test("a post knows the posts that link to it", async () => {
	const post = (address: string, content: string, draft = false): Post => ({
		address,
		title: address,
		description: "",
		published: "2026-01-01",
		draft,
		content,
	});
	const posts = new Map(
		[
			post("/posts/target/", "[self](/posts/target/)"),
			post("/posts/one/", "[a](/posts/target/#part) and [b](/posts/target)"),
			post("/posts/longer/", "[a](/posts/target-two/)"),
			post("/posts/code/", "```md\n[a](/posts/target/)\n```"),
			post("/posts/draft/", "[a](/posts/target/)", true),
		].map((entry) => [entry.address, entry]),
	);
	const found = mentionsOf("/posts/target/", posts);
	expect(found.map(({ address }) => address)).toEqual(["/posts/one/"]);
});

test("code takes its colors from the config", () => {
	const css = (code: Record<string, unknown>) =>
		designToCss(withSite({ code }));
	expect(css({})).toContain(
		"--vb-code-syntax-string:oklch(var(--vb-code-word-is) calc(var(--hue) + -35))",
	);
	expect(
		css({ syntax: { string: { tone: "rose" } }, dark: { surface: [0.2, 0] } }),
	).toMatch(
		/syntax-string:[^;]*\+ 110\)[\s\S]*:root\.dark\{--vb-code-surface-is:0\.2 0;/,
	);
	expect(css({ syntax: { name: { scopes: ["variable"] } } })).toContain(
		"--vb-code-syntax-name:",
	);
	expect(() => css({ syntax: { string: { tone: "teal" } } })).toThrow(
		'code.syntax.string.tone: no tone is called "teal"',
	);
	expect(() => css({ light: { surface: [97, 0] } })).toThrow(
		"config/site/x.toml: code.light.surface.0",
	);
});

test("bars know the columns for kind, note and detail by their names", async () => {
	const chart = (options: string, ...rows: string[]) =>
		`:::bars${options}\n| Item | KIND | Hours | Detail | Note |\n| - | - | - | - | - |\n${rows.map((row) => `| ${row} |`).join("\n")}\n:::`;
	const rows = ["A | Old | 4 | Why | aside", "B | New | 2 | | "];

	const all = await write(chart("", ...rows));
	expect([...all.matchAll(/<li data-kind="(\w+)"/g)].map(([, k]) => k)).toEqual(
		["Old", "New"],
	);
	expect(all).toContain('<span class="vb-side"> aside</span>');
	expect(all.match(/class="vb-detail"/g)).toHaveLength(1);
	expect(all).toContain('data-filter=""');

	const still = await write(chart("{filter=false hover=false}", ...rows));
	expect(still).not.toContain("data-filter");
	expect(still).not.toContain("vb-hint");
	expect(still).not.toContain("tabindex");

	// Another language, or a table that has a column called Kind for something else
	const design = withSite({
		bars: { "note-column": "Remarque", "detail-hint": "" },
	});
	await expect(write(chart("", ...rows), { design })).rejects.toThrow(
		"needs 2 or 4 columns, not 3",
	);
	expect(
		await write(chart("", ...rows).replace("Note", "remarque"), { design }),
	).toContain("aside");

	for (const [row, problem] of [
		["B | | 2 | | ", 'has a bar without a kind: "B"'],
		["B | New | 2 | [x](https://x.example) | ", "cannot hold a link"],
	])
		await expect(write(chart("", rows[0], row))).rejects.toThrow(problem);
	await expect(write(chart('{tone="blue"}', ...rows))).rejects.toThrow(
		"up to 1 kinds",
	);
});

test("a kind of post holds the blocks that belong to it", async () => {
	const claim = ":::claim\nOne thing.\n:::";
	const references = ":::references\n- [A](https://a.example)\n:::";
	const as = (kind: string, ...parts: string[]) =>
		write(parts.join("\n\n"), { frontmatter: { kind } });

	expect(await as("idea", "<!-- note -->", claim, "Text")).toContain(
		"vb-claim",
	);
	expect(await as("reading", "What this covers.", references)).toContain(
		"What this covers",
	);
	await expect(as("reading", "Text", claim)).rejects.toThrow(
		'"reading" goes without :::claim',
	);
	await expect(as("idea", "Text", claim)).rejects.toThrow(
		'"idea" opens with :::claim',
	);
	await expect(as("idea", claim, references)).rejects.toThrow(
		'"idea" goes without :::references',
	);
	await expect(as("essay", "Text")).rejects.toThrow("there are reading, idea");
});
