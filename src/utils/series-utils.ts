import type { CollectionEntry } from "astro:content";
import { getSortedPosts } from "./content-utils";
import { design, postOptions } from "./design-utils";

type Post = CollectionEntry<"posts">;

export type Series = {
	name: string;
	/** The posts in their order. */
	posts: Post[];
	/** The place of this post, from 1. */
	part: number;
};

function partOf({ id, data }: Post): number {
	if (data.part === undefined)
		throw new Error(`${id}: a post with a series needs a part, such as 2`);
	return data.part;
}

/** The series of a post, without posts that are hidden. One post alone is no series. */
export async function seriesOf(post: Post): Promise<Series | undefined> {
	const { series } = post.data;
	if (!series || !postOptions(post, "series").enabled) return undefined;
	const { names } = design.series;
	if (!Object.hasOwn(names, series))
		throw new Error(
			`${post.id}: no series is called "${series}"; there are ${Object.keys(names).join(", ")}`,
		);

	const posts = (await getSortedPosts())
		.filter(({ data }) => data.series === series)
		.sort((a, b) => partOf(a) - partOf(b));
	const twice = posts.find(
		(it, index) => index > 0 && partOf(it) === partOf(posts[index - 1]),
	);
	if (twice)
		throw new Error(`${twice.id}: another post is part ${partOf(twice)} too`);
	if (posts.length < 2) return undefined;
	return {
		name: names[series],
		posts,
		part: posts.findIndex(({ id }) => id === post.id) + 1,
	};
}

/** "Part 2 of 5", in the words of config/default/posts/series.toml. */
export const placeIn = ({ part, posts }: Series): string =>
	design.series["badge-text"]
		.replace("{part}", String(part))
		.replace("{all}", String(posts.length));
