import { z } from "astro/zod";
import { h } from "hastscript";
import { toString as textOf } from "mdast-util-to-string";
import {
	defineBlock,
	isFilled,
	isOnlyStrong,
	percent,
	readAmount,
	readRows,
	requireOneUnit,
} from "./define";

/**
 * `| Part | Share |` or `| Part | Share | Note |`: one bar for the whole. A part in
 * bold comes forward, and its note stands over the bar and points at it.
 */
export const split = defineBlock({
	data: "table",
	options: { tolerance: z.number().min(0) },
	draw(context, { tones, tolerance }) {
		const { fail, paint } = context;
		const parts = readRows(context, [2, 3]).map(([label, share, note]) => ({
			label,
			share: readAmount(context, share),
			note: isFilled(note) ? note : undefined,
			hasFocus: isOnlyStrong(label),
		}));
		if (parts.length > tones.length)
			fail(`holds up to ${tones.length} parts, one for each tone`);
		if (parts.filter(({ hasFocus }) => hasFocus).length > 1)
			fail("brings one part forward, not more");
		const shares = parts.map(({ share }) => share);
		requireOneUnit(context, shares);
		const total = shares.reduce((sum, { value }) => sum + value, 0);
		if (shares[0].unit === "%" && Math.abs(total - 100) > tolerance)
			fail(`adds up to ${total}%, not 100%`);

		// Each part of the bar sits in the item that explains it, so both stand out
		// together.
		let start = 0;
		let pointer = null;
		const items = parts.map(({ label, share, note, hasFocus }, index) => {
			const place = `left:${percent(start, total)};width:${percent(share.value, total)}`;
			if (hasFocus && note)
				pointer = paint(
					h(
						"div",
						{
							class: "vb-pointer",
							style: `--vb-at:${(((start + share.value / 2) / total) * 100).toFixed(2)}`,
						},
						h("p", [h("strong", textOf(label)), " ", ...note.children]),
					),
					index,
				);
			start += share.value;
			return paint(
				h("li", { class: hasFocus ? "vb-focus" : undefined }, [
					h("span", { class: "vb-part", style: place, "aria-hidden": "true" }),
					h("span", { class: "vb-swatch", "aria-hidden": "true" }),
					h("span", { class: "vb-value" }, share.text),
					" ",
					h("span", { class: "vb-label" }, label.children),
					" ",
					note && !hasFocus
						? h("div", { class: "vb-body" }, note.children)
						: null,
				]),
				index,
			);
		});
		const isFocused = parts.some(({ hasFocus }) => hasFocus);
		return [
			pointer,
			h("ul", { class: isFocused ? "vb-focused" : undefined }, items),
		];
	},
});
