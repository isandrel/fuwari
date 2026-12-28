import { getSortedPosts } from "@utils/content-utils";
import { design } from "@utils/design-utils";
import { postCard } from "@utils/share-utils";
import type { APIRoute, InferGetStaticPropsType } from "astro";
import { drawSharePicture } from "@/plugins/share-picture";

export async function getStaticPaths() {
	const posts = await getSortedPosts();
	return posts
		.map((post) => ({
			params: { slug: post.slug },
			props: { card: postCard(post) },
		}))
		.filter(({ props }) => props.card.options.enabled);
}

export const GET: APIRoute<
	InferGetStaticPropsType<typeof getStaticPaths>
> = async ({ props }) =>
	new Response(
		new Uint8Array(await drawSharePicture(props.card, design.tones)),
		{ headers: { "Content-Type": "image/png" } },
	);
