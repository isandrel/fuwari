import { z } from "astro/zod";
import { defineBlock, grid, gridOptions, readItems } from "./define";

/** A bullet list; the bold start of every item is shown as a large figure. */
export const stats = defineBlock({
	data: "ul",
	options: { ...gridOptions, count: z.boolean() },
	draw(context, options) {
		const list = grid(readItems(context), options);
		if (options.count) list.properties.dataCount = "";
		return [list];
	},
});
