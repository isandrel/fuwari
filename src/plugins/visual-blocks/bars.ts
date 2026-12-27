import { z } from "astro/zod";
import type { Element } from "hast";
import { h } from "hastscript";
import { toString as textOf } from "mdast-util-to-string";
import {
	type Amount,
	defineBlock,
	isOnlyStrong,
	percent,
	readAmount,
	readRows,
	requireOneUnit,
} from "./define";

type Row = { label: Element; value?: Amount; low?: Amount; high?: Amount };

/**
 * `| Label | Value |`, or `| Label | Value | Low | High |` to draw a range.
 * A label in bold brings its bar forward. A row without a value starts a group
 * with a tone of its own.
 */
export const bars = defineBlock({
	data: "table",
	options: { "range-separator": z.string() },
	draw(context, options) {
		const { fail, paint } = context;
		const isFilled = (cell?: Element) => cell && textOf(cell).trim() !== "";
		const rows = readRows(context, [2, 4]).map(
			([label, value, low, high]): Row => {
				if (!isFilled(value)) return { label };
				const amount = readAmount(context, value);
				if (!isFilled(low) && !isFilled(high)) return { label, value: amount };
				const range = [low, high].map((cell) => readAmount(context, cell));
				if (range[0].value > amount.value || range[1].value < amount.value)
					fail(`has a value outside its range: "${textOf(label)}"`);
				return { label, value: amount, low: range[0], high: range[1] };
			},
		);
		const amounts = rows
			.flatMap(({ value, low, high }) => [value, low, high])
			.filter((amount) => amount !== undefined);
		requireOneUnit(context, amounts);
		const largest = Math.max(...amounts.map(({ value }) => value));
		if (!(largest > 0)) fail("needs a value above zero");

		const hasFocus = ({ label, value }: Row) =>
			value !== undefined && isOnlyStrong(label);
		const classes = [
			rows.some(({ low }) => low) ? "vb-ranged" : "",
			rows.some(hasFocus) ? "vb-focused" : "",
		].filter(Boolean);

		let group = -1;
		const items = rows.map((row) => {
			const { label, value, low, high } = row;
			if (!value) {
				group += 1;
				return h("li", { class: "vb-group" }, label.children);
			}
			const range =
				low && high
					? {
							text: h(
								"span",
								{ class: "vb-low-high" },
								`${low.text}${options["range-separator"]}${high.text}`,
							),
							mark: h("span", {
								class: "vb-range",
								style: `left:${percent(low.value, largest)};width:${percent(high.value - low.value, largest)}`,
							}),
						}
					: undefined;
			return paint(
				h("li", { class: hasFocus(row) ? "vb-focus" : undefined }, [
					h("span", { class: "vb-label" }, label.children),
					" ",
					h("span", { class: "vb-value" }, value.text),
					" ",
					range?.text,
					h("span", { class: "vb-track", "aria-hidden": "true" }, [
						h("span", {
							class: "vb-fill",
							style: `width:${percent(value.value, largest)}`,
						}),
						range?.mark,
					]),
				]),
				Math.max(group, 0),
			);
		});
		return [h("ul", { class: classes }, items)];
	},
});
