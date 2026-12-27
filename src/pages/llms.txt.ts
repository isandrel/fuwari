import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { getSortedPosts } from "@utils/content-utils";
import { getMarkdownUrl, markdownOptions } from "@utils/markdown-utils";
import type { APIRoute } from "astro";
import { siteConfig } from "@/config";

/** The posts by category, the newest first, as https://llmstxt.org describes. */
export const GET: APIRoute = async ({ site }) => {
	const sections = new Map<string, string[]>();
	for (const post of await getSortedPosts()) {
		if (!markdownOptions(post).enabled) continue;
		const { title, description, category } = post.data;
		const name = category || i18n(I18nKey.uncategorized);
		const address = new URL(getMarkdownUrl(post.slug), site).href;
		const line = `- [${title}](${address})${description ? `: ${description}` : ""}`;
		sections.set(name, [...(sections.get(name) ?? []), line]);
	}
	const text = [
		`# ${siteConfig.title}`,
		`> ${siteConfig.description ?? siteConfig.subtitle}`,
		...[...sections].map(
			([name, lines]) => `## ${name}\n\n${lines.join("\n")}`,
		),
	];
	return new Response(`${text.join("\n\n")}\n`, {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
};
