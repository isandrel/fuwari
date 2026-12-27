import { defineBlock, grid, gridOptions, readItems } from "./define";

/** A bullet list; the bold start of every item is shown as a large figure. */
export const stats = defineBlock({
	data: "ul",
	options: gridOptions,
	draw: (context, options) => [grid(readItems(context), options)],
});
