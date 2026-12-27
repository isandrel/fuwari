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

/** `| Step | Count |`, from the largest count to the smallest. */
export const funnel = defineBlock({
	data: "table",
	options: {
		"share-digits": z.number().int().min(1),
		"share-prefix": z.string(),
	},
	draw(context, options) {
		const { fail, locale } = context;
		const shareFormat = new Intl.NumberFormat(locale, {
			style: "percent",
			maximumSignificantDigits: options["share-digits"],
		});
		const steps = readRows(context, [2]).map(([label, count]) => ({
			label,
			count: readAmount(context, count),
		}));
		requireOneUnit(
			context,
			steps.map(({ count }) => count),
		);
		if (steps.some(({ count }) => count.value === 0))
			fail("cannot hold a step of zero");
		const whole = steps[0].count.value;

		const items = steps.map(({ label, count }, index) => {
			const above = steps[index - 1]?.count.value;
			if (count.value > above)
				fail(`goes up at "${textOf(label)}"; a step can only shrink`);
			const width = percent(count.value, whole);
			return h("li", [
				index > 0
					? h(
							"span",
							{
								class: "vb-share",
								style: `--from:${percent(above, whole)};--to:${width}`,
							},
							h(
								"span",
								`${options["share-prefix"]}${shareFormat.format(count.value / above)}`,
							),
						)
					: null,
				" ",
				h("span", { class: "vb-label" }, label.children),
				" ",
				h("span", { class: "vb-value" }, count.text),
				h("span", { class: "vb-track", "aria-hidden": "true" }, [
					h("span", { class: "vb-fill", style: `width:${width}` }),
				]),
			]);
		});
		return [h("ol", items)];
	},
});
