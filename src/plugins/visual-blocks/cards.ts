import { z } from "astro/zod";
import {
	defineBlock,
	grid,
	gridOptions,
	isElement,
	isOnlyStrong,
	readItems,
} from "./define";

/**
 * A bullet list; every item becomes a card. Items can hold code blocks. A last
 * paragraph that is all bold is the point of the card and sits at its foot.
 */
export const cards = defineBlock({
	data: "ul",
	options: { ...gridOptions, "code-min-width": z.string() },
	draw(context, options) {
		const items = readItems(context);
		let hasCode = false;
		for (const { children } of items) {
			const body = children[1];
			if (!isElement(body, "div")) continue;
			hasCode ||= body.children.some((node) => !isElement(node, "p", "ul"));
			const last = body.children.at(-1);
			if (isElement(last, "p") && isOnlyStrong(last))
				last.properties.className = ["vb-point"];
		}
		const width = options[hasCode ? "code-min-width" : "min-width"];
		return [grid(items, { ...options, "min-width": width })];
	},
});
