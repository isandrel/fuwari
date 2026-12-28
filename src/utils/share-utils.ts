import type { CollectionEntry } from "astro:content";
import { siteConfig } from "@/config";
import { kindOf } from "@/plugins/visual-blocks/design";
import { design, postOptions } from "./design-utils";
import { url } from "./url-utils";

/** The picture that an app shows beside a link to a page. */
export type SharePicture = {
	src: string;
	alt: string;
	width?: number;
	height?: number;
};

/** What drawSharePicture needs for a post. */
export const postCard = (post: CollectionEntry<"posts">) => ({
	title: post.data.title,
	label: post.data.kind && kindOf(design, post.data.kind).label,
	options: postOptions(post, "share"),
});

/** For the pages that are no post. */
export const siteCard = () => ({
	title: siteConfig.subtitle || siteConfig.title,
	label: undefined,
	options: design.share,
});

const describe = (
	path: string,
	{ title, options }: ReturnType<typeof siteCard>,
): SharePicture | undefined =>
	options.enabled
		? {
				src: url(path),
				alt: `${title} (${siteConfig.title})`,
				width: options.width,
				height: options.height,
			}
		: undefined;

/** Drawn in src/pages/share/[...slug].png.ts. */
export const postPicture = (post: CollectionEntry<"posts">) =>
	describe(`/share/${post.slug}.png`, { ...postCard(post), label: undefined });

/** Drawn in src/pages/share.png.ts. */
export const sitePicture = () => describe("/share.png", siteCard());
