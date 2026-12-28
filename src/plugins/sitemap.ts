import { readFileSync } from "node:fs";
import { relative, sep } from "node:path";
import { parseFrontmatter } from "@astrojs/markdown-remark";
import type { SitemapOptions } from "@astrojs/sitemap";
import { type Design, findFiles } from "./visual-blocks/design";

const folder = "src/content/posts";

/** The day each published post last got new content, by the path of its page. */
function postDates(): Map<string, Date> {
	const dates = new Map<string, Date>();
	for (const file of findFiles(folder, ".md")) {
		const { frontmatter } = parseFrontmatter(readFileSync(file, "utf8"));
		if (frontmatter.draft) continue;
		const name = relative(folder, file)
			.split(sep)
			.join("/")
			.replace(/(?:\/index)?\.md$/, "");
		dates.set(`/posts/${name}/`, frontmatter.updated ?? frontmatter.published);
	}
	return dates;
}

/**
 * What goes into sitemap.xml. The dates come from the posts and not from the build:
 * search engines stop using dates that change when the page did not.
 */
export function sitemapOptions(search: Design["search"]): SitemapOptions {
	const dates = postDates();
	const newest = new Date(Math.max(...[...dates.values()].map(Number)));
	// These pages list the posts, so they change with the newest one.
	for (const list of ["/", "/archive/"]) dates.set(list, newest);
	return {
		filter: (page) =>
			search["list-pages"] || !/^\/\d+\/$/.test(new URL(page).pathname),
		serialize: (item) => {
			const date = search.dates && dates.get(new URL(item.url).pathname);
			return date ? { ...item, lastmod: date.toISOString() } : item;
		},
	};
}
