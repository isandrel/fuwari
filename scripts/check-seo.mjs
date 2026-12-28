import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { draftPaths } from "./drafts.mjs";

const origin = "https://blog.isandrel.com";
const output = path.resolve("dist");
const read = (file) => readFile(path.join(output, file), "utf8");
const locations = (xml) =>
	[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const decode = (value) =>
	value
		.replace(/&quot;/g, '"')
		.replace(/&#39;|&#x27;/g, "'")
		.replace(/&amp;/g, "&");
const attributes = (tag) =>
	Object.fromEntries(
		[...tag.matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/g)].map((match) => [
			match[1],
			decode(match[3]),
		]),
	);
const tags = (html, name) =>
	[...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map((match) =>
		attributes(match[0]),
	);

const sitemap = await read("sitemap.xml");
const urls = [];
if (sitemap.includes("<sitemapindex")) {
	const sitemaps = locations(sitemap);
	assert.ok(sitemaps.length, "Sitemap index must contain a sitemap");
	for (const child of sitemaps) {
		assert.equal(
			new URL(child).origin,
			origin,
			"Sitemap index must use the blog host",
		);
		urls.push(...locations(await read(new URL(child).pathname.slice(1))));
	}
} else {
	assert.ok(
		sitemap.includes("<urlset"),
		"sitemap.xml must contain a URL list or index",
	);
	urls.push(...locations(sitemap));
}
assert.ok(urls.length, "Sitemap must contain pages");
assert.equal(new Set(urls).size, urls.length, "Sitemap must not repeat URLs");

const day = (date) => date?.slice(0, 10);
/** The day of the last change that the sitemap gives for each page. */
const changed = new Map(
	[...sitemap.matchAll(/<url>.*?<\/url>/gs)].map(([entry]) => [
		locations(entry)[0],
		day(entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]),
	]),
);
const archive = await read("archive/index.html");
const structuredData = (html) =>
	[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
		.filter((match) => attributes(match[1]).type === "application/ld+json")
		.map((match) => JSON.parse(match[2]));
const site = structuredData(await read("index.html")).find(
	(block) => block["@type"] === "WebSite",
);
assert.equal(site?.url, `${origin}/`, "The home page must name the site");
assert.ok(site.name, "The home page must name the site");

const index = await read("llms.txt");
const titles = new Set();
let articles = 0;
for (const address of urls) {
	const url = new URL(address);
	assert.equal(url.origin, origin, `Unexpected sitemap host: ${address}`);
	assert.equal(
		url.search,
		"",
		`Sitemap must not contain filtered URLs: ${address}`,
	);
	const html = await read(
		path.join(decodeURIComponent(url.pathname), "index.html"),
	);
	const links = tags(html, "link");
	assert.equal(
		links.find((tag) => tag.rel === "sitemap")?.href,
		`${origin}/sitemap.xml`,
		`Incorrect sitemap discovery link: ${address}`,
	);
	const canonicals = links.filter((tag) => tag.rel === "canonical");
	assert.equal(canonicals.length, 1, `Expected one canonical: ${address}`);
	assert.equal(
		canonicals[0].href,
		address,
		`Canonical must match sitemap URL: ${address}`,
	);
	const meta = tags(html, "meta");
	assert.equal(
		meta.find((tag) => tag.property === "og:url")?.content,
		address,
		`Incorrect Open Graph URL: ${address}`,
	);
	assert.equal(
		meta.find((tag) => tag.property === "twitter:url")?.content,
		address,
		`Incorrect Twitter URL: ${address}`,
	);
	assert.ok(
		meta.find((tag) => tag.name === "description")?.content,
		`Missing description: ${address}`,
	);
	assert.ok(
		!meta.some(
			(tag) =>
				/^(robots|googlebot)$/i.test(tag.name || "") &&
				/noindex/i.test(tag.content || ""),
		),
		`Indexable page has noindex: ${address}`,
	);
	const picture = meta.find((tag) => tag.property === "og:image")?.content;
	assert.ok(picture, `Missing share picture: ${address}`);
	if (new URL(picture).origin === origin) {
		const file = await readFile(
			path.join(output, decodeURIComponent(new URL(picture).pathname)),
		);
		const width = meta.find((tag) => tag.property === "og:image:width");
		// A PNG holds its width at byte 16.
		if (width)
			assert.equal(
				file.readUInt32BE(16),
				Number(width.content),
				`Share picture has another size than the page says: ${address}`,
			);
	}
	const title = html.match(/<title[^>]*>(.*?)<\/title>/s)?.[1];
	assert.ok(title, `Missing title: ${address}`);
	assert.ok(!titles.has(title), `Duplicate title: ${address}`);
	titles.add(title);
	assert.equal(
		tags(html, "script").find((tag) => tag["data-website-id"])?.[
			"data-domains"
		],
		url.hostname,
		`Analytics domain must match the blog: ${address}`,
	);
	if (url.pathname.startsWith("/posts/")) {
		articles++;
		assert.equal(
			tags(html, "h1").filter((tag) => tag["data-pagefind-meta"] === "title")
				.length,
			1,
			`Article must have one main title heading: ${address}`,
		);
		const article = structuredData(html).find(
			(block) => block["@type"] === "BlogPosting",
		);
		assert.ok(article, `Missing BlogPosting metadata: ${address}`);
		assert.equal(article.url, address, `Incorrect article URL: ${address}`);
		assert.equal(
			article.mainEntityOfPage?.["@id"],
			address,
			`Incorrect article canonical: ${address}`,
		);
		assert.equal(
			article.author?.url,
			`${origin}/about/`,
			`Incorrect author URL: ${address}`,
		);
		assert.ok(article.datePublished, `Missing publication date: ${address}`);
		assert.equal(
			changed.get(address),
			day(article.dateModified ?? article.datePublished),
			`The sitemap and the page give different dates: ${address}`,
		);
		assert.ok(
			archive.includes(`href="${url.pathname}"`),
			`The archive has no link without JavaScript: ${address}`,
		);
		// A post can go without Markdown, but then nothing may lead to it.
		const markdown = links.find((tag) => tag.type === "text/markdown")?.href;
		assert.equal(
			index.includes(`(${address}index.md)`),
			markdown !== undefined,
			`llms.txt and the page disagree about the Markdown: ${address}`,
		);
		if (markdown) {
			assert.equal(markdown, `${address}index.md`);
			const text = await read(new URL(markdown).pathname);
			assert.ok(
				text.includes(`\nurl: "${address}"\n`),
				`Markdown must name its page: ${address}`,
			);
		}
		for (const image of article.image || []) {
			const imageUrl = new URL(image);
			if (imageUrl.origin === origin) await read(imageUrl.pathname.slice(1));
		}
	}
}

const newest = [...changed]
	.filter(([address]) => address.startsWith(`${origin}/posts/`))
	.map(([, date]) => date)
	.sort()
	.at(-1);
for (const list of ["/", "/archive/"])
	assert.equal(
		changed.get(`${origin}${list}`),
		newest,
		`The sitemap must give ${list} the date of the newest post`,
	);

const robots = await read("robots.txt");
assert.ok(
	robots.includes(`Sitemap: ${origin}/sitemap.xml`),
	"robots.txt must advertise the blog sitemap",
);
assert.ok(
	!/^Disallow:\s*\/(?:_astro\/)?\s*$/m.test(robots),
	"robots.txt must allow page rendering resources",
);
const rss = await read("rss.xml");
assert.ok(
	(await read("_redirects")).includes("/sitemap-index.xml /sitemap.xml 301"),
	"Old sitemap address must redirect to sitemap.xml",
);
assert.ok(rss.includes(`${origin}/`), "RSS must use the blog host");
for (const match of rss.matchAll(/<link>([^<]+)<\/link>/g)) {
	assert.equal(
		new URL(decode(match[1])).origin,
		origin,
		"RSS page links must use the blog host",
	);
}
const feed = decode(rss);
const redirects = await read("_redirects");
const drafts = await draftPaths();
for (const draft of drafts) {
	const address = `${origin}${draft}`;
	assert.ok(!urls.includes(address), `Draft is in the sitemap: ${draft}`);
	assert.ok(!feed.includes(address), `Draft is in the RSS feed: ${draft}`);
	assert.ok(!index.includes(address), `Draft is in llms.txt: ${draft}`);
	assert.ok(
		redirects.includes(`\n${draft} / 302\n`),
		`Draft address must redirect to the home page: ${draft}`,
	);
	await assert.rejects(
		read(path.join(draft, "index.html")),
		{ code: "ENOENT" },
		`Draft has a public page: ${draft}`,
	);
	await assert.rejects(
		read(path.join(draft, "index.md")),
		{ code: "ENOENT" },
		`Draft has public Markdown: ${draft}`,
	);
	await assert.rejects(
		read(`${draft.slice(0, -1).replace("/posts/", "share/")}.png`),
		{ code: "ENOENT" },
		`Draft has a public share picture: ${draft}`,
	);
}
for (const slug of [
	"rclone-google-drive-setup",
	"cloudflare-526-ssl-error-on-github-pages",
	"deploy-cloudflare-temp-email-with-github-actions",
	"setting-up-nodewarden-on-cloudflare-workers",
]) {
	assert.ok(
		urls.includes(`${origin}/posts/${slug}/`),
		`Important article missing from sitemap: ${slug}`,
	);
}
console.log(
	`SEO checks passed for ${urls.length} pages and ${articles} articles, with ${drafts.length} drafts hidden, including sitemap, canonical URLs, metadata, robots.txt, RSS, and local article images.`,
);
