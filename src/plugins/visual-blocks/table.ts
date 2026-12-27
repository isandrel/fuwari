import { z } from "astro/zod";
import type { Element, ElementContent } from "hast";
import { h } from "hastscript";
import { toString as textOf } from "mdast-util-to-string";
import { defineBlock, foldable, isElement } from "./define";

/** "14", "$1,000", "2.5 s", "~40%". A dash or nothing may stand for a missing one. */
const AMOUNT =
	/^[~≈<>+−-]?\s?[$€£]?\d[\d,]*(?:\.\d+)?\s?(?:%|×|[a-zA-Z]{1,3})?$/;
const MISSING = /^[-–—]?$/;

/** Every table of a post, with or without `:::table` around it. */
export const table = defineBlock({
	data: "table",
	options: { pin: z.boolean(), sortable: z.boolean(), fold: z.boolean() },
	ownTitle: ({ fold }) => fold,
	draw({ title, data, fail }, { pin, sortable, fold }) {
		const rows: Element[] = [];
		const collect = (nodes: ElementContent[]) => {
			for (const node of nodes)
				if (isElement(node, "thead", "tbody")) collect(node.children);
				else if (isElement(node, "tr")) rows.push(node as Element);
		};
		collect(data.children);
		const cells = rows.map((row) =>
			row.children.filter((node): node is Element =>
				isElement(node, "th", "td"),
			),
		);
		const [heads, ...body] = cells;
		// Amounts line up at their last digit, unless the post says how a column stands.
		heads.forEach((head, index) => {
			const texts = body.map((row) => textOf(row[index]).trim());
			const found = texts.filter((text) => !MISSING.test(text));
			if (
				index === 0 ||
				head.properties.align ||
				found.length === 0 ||
				!found.every((text) => AMOUNT.test(text))
			)
				return;
			for (const row of cells) row[index].properties.className = ["vb-number"];
		});
		const content = h(
			"div",
			{
				class: "vb-scroll",
				"data-pin": pin ? "" : undefined,
				"data-sortable": sortable ? "" : undefined,
			},
			data,
		);
		if (!fold) return [content];
		if (!title) return fail("needs a [Title] to fold under");
		return [foldable(title, body.length, false, content)];
	},
});
