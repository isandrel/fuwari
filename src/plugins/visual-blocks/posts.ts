import { readFileSync } from "node:fs";
import { relative, sep } from "node:path";
import { parseFrontmatter } from "@astrojs/markdown-remark";
import { findFiles } from "./design";

const folder = "src/content/posts";

export type Post = {
	/** Such as `/posts/my-post/`. */
	address: string;
	title: string;
	description: string;
	published: string;
	draft: boolean;
	content: string;
};

/** Every post, drafts too, by its address. */
export function readPosts(): Map<string, Post> {
	const posts = new Map<string, Post>();
	for (const file of findFiles(folder, ".md")) {
		const { frontmatter, content } = parseFrontmatter(
			readFileSync(file, "utf8"),
		);
		const slug = relative(folder, file)
			.replaceAll(sep, "/")
			.replace(/(?:\/index)?\.md$/, "");
		const address = `/posts/${slug}/`;
		posts.set(address, {
			address,
			title: frontmatter.title,
			description: frontmatter.description ?? "",
			published: new Date(frontmatter.published).toISOString().slice(0, 10),
			draft: frontmatter.draft === true,
			content,
		});
	}
	return posts;
}

/** The address of the post that a link leads to, without its #section. */
export const postOf = (href: string): string | undefined =>
	href.match(/^\/posts\/[^?#]+/)?.[0].replace(/\/?$/, "/");

/** The posts that link to this one, the newest first. A draft only counts for a draft. */
export function mentionsOf(address: string, posts = readPosts()): Post[] {
	const shown = posts.get(address)?.draft === true;
	return [...posts.values()]
		.filter((post) => {
			if (post.address === address || (post.draft && !shown)) return false;
			const text = post.content.replace(/^(`{3,})[\s\S]*?^\1`*$/gm, "");
			return [...text.matchAll(/\]\((\/posts\/[^)\s]+)/g)].some(
				([, href]) => postOf(href) === address,
			);
		})
		.sort((a, b) => b.published.localeCompare(a.published));
}
