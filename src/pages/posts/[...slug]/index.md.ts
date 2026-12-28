import { getSortedPosts } from "@utils/content-utils";
import { markdownOptions, postToMarkdown } from "@utils/markdown-utils";
import type { APIRoute, InferGetStaticPropsType } from "astro";

export async function getStaticPaths() {
	const posts = await getSortedPosts();
	return posts
		.filter((post) => markdownOptions(post).enabled)
		.map((post) => ({ params: { slug: post.slug }, props: { post } }));
}

export const GET: APIRoute<
	InferGetStaticPropsType<typeof getStaticPaths>
> = async ({ props }) =>
	new Response(await postToMarkdown(props.post), {
		headers: { "Content-Type": "text/markdown; charset=utf-8" },
	});
