import type { CollectionEntry } from "astro:content";
import { licenseConfig, profileConfig } from "@/config";
import { toPlainMarkdown } from "@/plugins/plain-markdown";
import { blocks } from "@/plugins/visual-blocks/blocks";
import { sectionOf } from "@/plugins/visual-blocks/design";
import { formatDateToYYYYMMDD } from "./date-utils";
import { design, postOptions } from "./design-utils";
import { placeIn, seriesOf } from "./series-utils";
import { getPostUrlBySlug } from "./url-utils";

type Post = CollectionEntry<"posts">;

const names = Object.fromEntries(
	Object.keys(blocks).map((name) => [
		name,
		sectionOf(design, name).title as string | undefined,
	]),
);

/** config/default/posts/markdown.toml, after config/site and the front matter of the post. */
export const markdownOptions = (post: Post) => postOptions(post, "markdown");

/** Where the Markdown of a post is, below the address of its page. */
export const getMarkdownUrl = (slug: string) =>
	`${getPostUrlBySlug(slug)}index.md`;

const addressOf = ({ slug }: Post) =>
	new URL(getPostUrlBySlug(slug), import.meta.env.SITE).href;

/** The text of a post, without its title. */
export const bodyToMarkdown = (post: Post) =>
	toPlainMarkdown(post.body, {
		address: addressOf(post),
		blocks: names,
		notes: Object.keys(design.admonition.types),
		onPage: markdownOptions(post)["on-page"],
	});

/** A post with what a reader needs to name it as a source. */
export async function postToMarkdown(post: Post): Promise<string> {
	const { title, description, published, updated, tags } = post.data;
	const series = await seriesOf(post);
	const facts = {
		title,
		description,
		url: addressOf(post),
		author: profileConfig.name,
		published: formatDateToYYYYMMDD(published),
		updated: updated && formatDateToYYYYMMDD(updated),
		tags,
		series: series && `${series.name}, ${placeIn(series).toLowerCase()}`,
		license: licenseConfig.enable ? licenseConfig.name : undefined,
	};
	// JSON is also YAML, so no title can break the front matter.
	const lines = Object.entries(facts)
		.filter(([, value]) => value?.length)
		.map(([key, value]) => `${key}: ${JSON.stringify(value)}`);
	return `---\n${lines.join("\n")}\n---\n\n# ${title}\n\n${bodyToMarkdown(post)}\n`;
}
