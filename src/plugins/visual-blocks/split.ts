import { z } from "astro/zod";
import { h } from "hastscript";
import { toString as textOf } from "mdast-util-to-string";
import {
	defineBlock,
	percent,
	readAmount,
	readRows,
	requireOneUnit,
} from "./define";

/** `| Part | Share |` or `| Part | Share | Note |`: one bar for the whole. */
export const split = defineBlock({
	data: "table",
	options: { tolerance: z.number().min(0) },
	draw(context, { tones, tolerance }) {
		const { fail, paint } = context;
		const parts = readRows(context, [2, 3]).map(([label, share, note]) => ({
			label,
			share: readAmount(context, share),
			note,
		}));
		if (parts.length > tones.length)
			fail(`holds up to ${tones.length} parts, one for each tone`);
		const shares = parts.map(({ share }) => share);
		requireOneUnit(context, shares);
		const total = shares.reduce((sum, { value }) => sum + value, 0);
		if (shares[0].unit === "%" && Math.abs(total - 100) > tolerance)
			fail(`adds up to ${total}%, not 100%`);

		// Each part of the bar sits in the item that explains it, so both stand out
		// together.
		let start = 0;
		const items = parts.map(({ label, share, note }, index) => {
			const place = `left:${percent(start, total)};width:${percent(share.value, total)}`;
			start += share.value;
			return paint(
				h("li", [
					h("span", { class: "vb-part", style: place, "aria-hidden": "true" }),
					h("span", { class: "vb-swatch", "aria-hidden": "true" }),
					h("span", { class: "vb-value" }, share.text),
					" ",
					h("span", { class: "vb-label" }, label.children),
					" ",
					note && textOf(note).trim()
						? h("div", { class: "vb-body" }, note.children)
						: null,
				]),
				index,
			);
		});
		return [h("ul", items)];
	},
});
