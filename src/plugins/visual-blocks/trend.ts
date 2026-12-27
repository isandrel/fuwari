import { z } from "astro/zod";
import { h, s } from "hastscript";
import { toString as textOf } from "mdast-util-to-string";
import {
	defineBlock,
	percent,
	readAmount,
	readRows,
	requireOneUnit,
} from "./define";

/** Round numbers from below the smallest value to above the largest. */
function scale(low: number, high: number, lines: number): number[] {
	const rough = (high - low || high || 1) / lines;
	const power = 10 ** Math.floor(Math.log10(rough));
	const step =
		[1, 2, 5, 10].map((digit) => digit * power).find((size) => size >= rough) ??
		rough;
	const marks: number[] = [];
	for (let at = Math.floor(low / step); ; at += 1) {
		// Rounds away what adding decimals leaves, as in 0.30000000000000004.
		marks.push(Number((at * step).toPrecision(12)));
		if (at * step >= high) return marks;
	}
}

/**
 * `| Time | Value |` or `| Time | Value | Note |`: a line through equal steps in
 * time. One note marks what happened at that point.
 */
export const trend = defineBlock({
	data: "table",
	options: {
		height: z.string(),
		lines: z.number().int().min(1),
		zero: z.boolean(),
	},
	draw(context, { height, lines, zero, hover }) {
		const { fail, locale } = context;
		const points = readRows(context, [2, 3]).map(([time, value, note]) => ({
			time,
			value: readAmount(context, value),
			note: note && textOf(note).trim() ? note : undefined,
		}));
		if (points.length < 3) fail("needs at least three points");
		const amounts = points.map(({ value }) => value);
		requireOneUnit(context, amounts);
		const notes = points.filter(({ note }) => note);
		if (notes.length > 1) fail("holds one note");

		const values = amounts.map(({ value }) => value);
		const marks = scale(
			zero ? 0 : Math.min(...values),
			Math.max(...values),
			lines,
		);
		const bottom = marks[0];
		const range = marks[marks.length - 1] - bottom;
		const x = (index: number) =>
			Number(((index / (points.length - 1)) * 100).toFixed(2));
		const y = (value: number) =>
			Number((100 - ((value - bottom) / range) * 100).toFixed(2));
		const line = values.map((value, index) => `${x(index)},${y(value)}`);
		const format = new Intl.NumberFormat(locale);

		return [
			h(
				"div",
				{
					class: "vb-plot",
					style: `--vb-height:${height};--vb-step:${percent(1, points.length - 1)}`,
				},
				[
					h(
						"div",
						{ class: "vb-marks", "aria-hidden": "true" },
						marks.map((mark) =>
							h("span", { style: `top:${y(mark)}%` }, format.format(mark)),
						),
					),
					h("div", { class: "vb-area" }, [
						s(
							"svg",
							{
								viewBox: "0 0 100 100",
								preserveAspectRatio: "none",
								"aria-hidden": "true",
							},
							[
								s("polygon", { points: `0,100 ${line.join(" ")} 100,100` }),
								s("polyline", { points: line.join(" ") }),
							],
						),
						h(
							"ol",
							points.map(({ time, value, note }, index) =>
								h(
									"li",
									{
										class: [
											note ? "vb-noted" : "",
											x(index) > 50 ? "vb-right" : "",
										].filter(Boolean),
										style: `--x:${x(index)}%;--y:${y(value.value)}%`,
										// A tap opens any point. Tab stops once, at the last one,
										// and the arrow keys go on from there.
										tabindex: hover
											? index === points.length - 1
												? 0
												: -1
											: undefined,
									},
									[
										h("span", { class: "vb-dot", "aria-hidden": "true" }),
										note
											? h("span", { class: "vb-note" }, note.children)
											: null,
										" ",
										h("span", { class: "vb-point-text" }, [
											h("span", { class: "vb-label" }, time.children),
											" ",
											h("span", { class: "vb-value" }, value.text),
										]),
									],
								),
							),
						),
					]),
				],
			),
		];
	},
});
