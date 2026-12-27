import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const posts = path.resolve("src/content/posts");

/** Addresses of every post with this draft state, such as `/posts/my-post/`. */
async function postPaths({ draft }) {
	const found = [];
	for (const file of await readdir(posts, { recursive: true })) {
		if (!file.endsWith(".md")) continue;
		const source = await readFile(path.join(posts, file), "utf8");
		const frontmatter = source.split(/^---$/m)[1];
		if (/^draft:\s*true\s*$/m.test(frontmatter) !== draft) continue;
		found.push(`/posts/${file.replace(/(?:\/index)?\.md$/, "")}/`);
	}
	return found.sort();
}

export const draftPaths = () => postPaths({ draft: true });
export const publishedPaths = () => postPaths({ draft: false });
