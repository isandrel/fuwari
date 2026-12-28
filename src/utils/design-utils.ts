import type { CollectionEntry } from "astro:content";
import {
	type Design,
	loadDesign,
	readDesign,
} from "@/plugins/visual-blocks/design";

/** config/default, then config/site. */
export const design = loadDesign();

/** One section of the config folder, after the front matter of a post has its say. */
export const postOptions = <Name extends keyof Design>(
	{ id, data }: CollectionEntry<"posts">,
	name: Name,
): Design[Name] =>
	readDesign([
		...design.layers,
		{
			from: `${id}, design in the front matter`,
			values: { [name]: data.design?.[name] ?? {} },
		},
	])[name];
