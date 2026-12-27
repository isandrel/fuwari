import { z } from "astro/zod";
import { h } from "hastscript";
import { toString as textOf } from "mdast-util-to-string";
import { defineBlock, isElement, readItems } from "./define";

/**
 * A bullet list of what the post responds to: **[Title](address)**, author and date,
 * then their point in a sentence or two. What stands in this card is theirs, and
 * the rest of the post is not.
 */
export const read = defineBlock({
	data: "ul",
	tagName: "aside",
	ownTitle: true,
	options: { title: z.string() },
	draw(context, options) {
		const items = readItems(context);
		for (const { children } of items) {
			const [name, body] = children;
			if (
				!isElement(name, "p") ||
				!name.children.some((n) => isElement(n, "a"))
			)
				context.fail(`items must open with a bold link: "${textOf(name)}"`);
			// A list without empty lines has no paragraphs around its text.
			if (
				isElement(body, "div") &&
				!body.children.some((node) => isElement(node, "p"))
			)
				body.children = [h("p", body.children)];
			const byline = isElement(body, "div") ? body.children[0] : undefined;
			if (!isElement(byline, "p"))
				return context.fail(`needs the author and the date: "${textOf(name)}"`);
			byline.properties.className = ["vb-byline"];
		}
		return [
			h("p", { class: "vb-read-title" }, context.title ?? options.title),
			h("ul", items),
		];
	},
});
