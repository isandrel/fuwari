import { z } from "astro/zod";
import type { Element } from "hast";
import { h } from "hastscript";
import { toString as textOf } from "mdast-util-to-string";
import { visit } from "unist-util-visit";
import {
	type Amount,
	type Context,
	defineBlock,
	isFilled,
	isOnlyStrong,
	percent,
	readAmount,
	readRows,
	requireOneUnit,
	takeColumns,
} from "./define";

type Row = {
	label: Element;
	value?: Amount;
	low?: Amount;
	high?: Amount;
	kind?: string;
	note?: Element;
	detail?: Element;
};

/** The kinds in the order of the rows. Every bar has one, or none has. */
function readKinds({ fail }: Context, rows: Row[], tones: string[]): string[] {
	const bars = rows.filter(({ value }) => value);
	const kinds = [...new Set(bars.flatMap(({ kind }) => kind ?? []))];
	if (kinds.length === 0) return kinds;
	const without = bars.find(({ kind }) => !kind);
	if (without) fail(`has a bar without a kind: "${textOf(without.label)}"`);
	if (kinds.length > tones.length)
		fail(`holds up to ${tones.length} kinds, one for each tone`);
	return kinds;
}

/** What a color means. src/scripts/bar-filter.ts turns the names into buttons. */
function drawLegend(
	{ paint }: Context,
	kinds: string[],
	hints: { filter?: string; detail?: string },
): Element | null {
	const words = [
		hints.filter ? h("span", { class: "vb-filter-hint" }, hints.filter) : null,
		hints.filter && hints.detail ? " " : null,
		hints.detail || null,
	];
	const names = kinds.map((kind, index) =>
		paint(
			h("span", { class: "vb-key" }, [
				h("span", { class: "vb-swatch", "aria-hidden": "true" }),
				kind,
			]),
			index,
		),
	);
	if (names.length === 0 && !hints.detail) return null;
	const canFilter = kinds.length > 1 && hints.filter !== undefined;
	return h(
		"div",
		{ class: "vb-legend", "data-filter": canFilter ? "" : undefined },
		[
			...names,
			words.some((part) => part)
				? h("span", { class: "vb-hint" }, words)
				: null,
		],
	);
}

/**
 * `| Label | Value |`, or `| Label | Value | Low | High |` to draw a range.
 * A label in bold brings its bar forward. A row without a value starts a group
 * with a tone of its own. Three more columns are known by their names: Kind gives a
 * bar its color and a legend, Note stands under the label, and Detail opens in a card.
 */
export const bars = defineBlock({
	data: "table",
	options: {
		"range-separator": z.string(),
		"kind-column": z.string(),
		"note-column": z.string(),
		"detail-column": z.string(),
		filter: z.boolean(),
		faded: z.number().min(0).max(1),
		"filter-hint": z.string(),
		"detail-hint": z.string(),
	},
	draw(context, options) {
		const { fail, paint } = context;
		const extras = takeColumns(context, {
			kind: options["kind-column"],
			note: options["note-column"],
			detail: options["detail-column"],
		});
		const rows = readRows(context, [2, 4]).map(
			([label, value, low, high], index): Row => {
				const { kind, note, detail } = extras[index];
				if (!isFilled(value)) return { label };
				const amount = readAmount(context, value);
				const row: Row = {
					label,
					value: amount,
					kind: kind && textOf(kind).trim(),
					note: isFilled(note) ? note : undefined,
					detail: isFilled(detail) ? detail : undefined,
				};
				if (!isFilled(low) && !isFilled(high)) return row;
				const range = [low, high].map((cell) => readAmount(context, cell));
				if (range[0].value > amount.value || range[1].value < amount.value)
					fail(`has a value outside its range: "${textOf(label)}"`);
				return { ...row, low: range[0], high: range[1] };
			},
		);
		const amounts = rows
			.flatMap(({ value, low, high }) => [value, low, high])
			.filter((amount) => amount !== undefined);
		requireOneUnit(context, amounts);
		const largest = Math.max(...amounts.map(({ value }) => value));
		if (!(largest > 0)) fail("needs a value above zero");
		const kinds = readKinds(context, rows, options.tones);
		const details = rows.flatMap(({ detail }) => detail ?? []);
		for (const detail of details)
			visit(detail, "element", ({ tagName }) => {
				// The card closes when the pointer leaves its bar.
				if (tagName === "a") fail("cannot hold a link in a detail");
			});

		const hasFocus = ({ label, value }: Row) =>
			value !== undefined && isOnlyStrong(label);
		const classes = [
			rows.some(({ low }) => low) ? "vb-ranged" : "",
			rows.some(hasFocus) ? "vb-focused" : "",
		].filter(Boolean);

		let group = -1;
		const items = rows.map((row) => {
			const { label, value, low, high, kind, note, detail } = row;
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
				h(
					"li",
					{
						class: hasFocus(row) ? "vb-focus" : undefined,
						"data-kind": kind || undefined,
						// Opens the card with the Tab key, and with a tap before any script.
						tabindex: detail && options.hover ? 0 : undefined,
					},
					[
						h("span", { class: "vb-label" }, [
							...label.children,
							note
								? h("span", { class: "vb-side" }, [" ", ...note.children])
								: null,
						]),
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
						detail
							? h("div", { class: "vb-detail" }, [
									h("p", { class: "vb-detail-head", "aria-hidden": "true" }, [
										h("strong", textOf(label)),
										" ",
										h("span", value.text),
									]),
									h("p", detail.children),
								])
							: null,
					],
				),
				kind ? kinds.indexOf(kind) : Math.max(group, 0),
			);
		});
		return [
			drawLegend(context, kinds, {
				filter: options.filter ? options["filter-hint"] : undefined,
				detail:
					details.length > 0 && options.hover
						? options["detail-hint"]
						: undefined,
			}),
			h("ul", { class: classes, style: `--vb-faded:${options.faded}` }, items),
		];
	},
});
