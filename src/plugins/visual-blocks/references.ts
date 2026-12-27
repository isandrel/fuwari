import { z } from "astro/zod";
import { h } from "hastscript";
import { defineBlock, isElement } from "./define";

/**
 * A bullet list of links, each with the title of its source. rehypeLinks numbers
 * them and leads from the text to the list and back.
 */
export const references = defineBlock({
	data: "ul",
	tagName: "section",
	ownTitle: true,
	options: {
		title: z.string(),
		more: z.string(),
		back: z.string(),
		open: z.boolean(),
	},
	draw({ title, data, caption, fail }, options) {
		if (caption.length > 0) fail("holds one list and nothing else");
		const count = data.children.filter((node) => isElement(node, "li")).length;
		return [
			h("details", { open: options.open }, [
				h("summary", [
					h("span", title ?? options.title),
					h("span", { class: "vb-count" }, String(count)),
				]),
				h("div", { "data-more": options.more, "data-back": options.back }, [
					data,
				]),
			]),
		];
	},
});
